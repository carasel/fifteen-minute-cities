import type { Area, Config, LonLat, Profile } from './config.ts';
import { type Cell, type Dataset, FORMAT_VERSION, MAX_MINUTES } from './dataset.ts';
import { distanceToSegment, isInside, joinRings, type Point, projectionAround, type Projection, type Segment, segmentsOf } from './geometry.ts';
import { displayName, matchPlaces } from './matching.ts';
import { type Arrival, findNearest, type NearestResult } from './nearest.ts';
import { buildNetwork, costFor, metresPerSecond, type Network } from './network.ts';
import { type OsmElement, osmRef, outlineOf, positionOf } from './osm.ts';

/** Small enough that neighbouring cul-de-sacs, minutes apart on foot, rarely share a cell. */
export const CELL_METRES = 50;
/** A cell further than this from any usable street is not scored. */
export const JOIN_METRES = 150;
/** Reaching a street this close to the edge of a park counts as arriving. */
export const EDGE_METRES = 30;
/** A place further than this from any usable street cannot be reached. */
const PLACE_METRES = 250;

export interface AreaData {
  boundary: OsmElement;
  streets: OsmElement[];
  amenities: OsmElement[];
  sourceDate: string;
}

export interface Report {
  /** How many places counted for each type. */
  counts: Record<string, number>;
  /** Places needing a human decision, by type. */
  unclear: { type: string; place: string; name: string | null }[];
  /** Places that count but are too far from any street. */
  unreachable: { type: string; place: string; name: string | null }[];
  unscoredCells: number;
}

/** Points of the network at which someone has arrived at a place, and how long the last few steps take. */
export function arrivalsAt(
  element: OsmElement,
  place: number,
  network: Network,
  projection: Projection,
  speed: number,
): Arrival[] {
  // Open ground can be entered from any side. A building can't, so a street behind it doesn't count.
  const grounds = element.tags?.['building'] === undefined;
  const outline: Segment[] = !grounds ? [] : outlineOf(element).flatMap((line) => segmentsOf(line.map(projection.toMetres)));
  const arrivals: Arrival[] = [];
  if (outline.length > 0) {
    let box: [number, number, number, number] = [Infinity, Infinity, -Infinity, -Infinity];
    for (const [x, y] of outline.flat())
      box = [Math.min(box[0], x), Math.min(box[1], y), Math.max(box[2], x), Math.max(box[3], y)];
    const e = EDGE_METRES;
    for (const point of network.index.inBox([box[0] - e, box[1] - e, box[2] + e, box[3] + e])) {
      const at = network.points[point] as Point;
      const gap = isInside(at, outline) ? 0 : Math.min(...outline.map((s) => distanceToSegment(at, s)));
      if (gap <= e) arrivals.push({ point, place, seconds: gap / speed });
    }
    if (arrivals.length > 0) return arrivals;
  }
  const position = positionOf(element);
  const joined = position && network.index.nearest(projection.toMetres(position), PLACE_METRES);
  return joined ? [{ point: joined.index, place, seconds: joined.metres / speed }] : [];
}

/**
 * Where people in a cell set off from: every street point inside it, or the
 * nearest one if it has none. Using only the point nearest the middle would let
 * one side street stand in for a whole cell, which goes wrong around cul-de-sacs.
 */
function startsIn(centre: Point, network: Network, speed: number, cellMetres: number): { point: number; seconds: number }[] {
  const half = cellMetres / 2;
  const [x, y] = centre;
  const inside = [...network.index.inBox([x - half, y - half, x + half, y + half])];
  if (inside.length > 0) return inside.map((point) => ({ point, seconds: 0 }));
  const joined = network.index.nearest(centre, JOIN_METRES);
  return joined ? [{ point: joined.index, seconds: joined.metres / speed }] : [];
}

/** The middle (median) trip from a cell, which keeps the time and the place it leads to together. */
function typicalTrip(starts: { point: number; seconds: number }[], result: NearestResult) {
  const trips = starts
    .map(({ point, seconds }) => ({
      seconds: seconds + (result.seconds[point] as number),
      place: result.place[point] as number,
    }))
    .sort((a, b) => (a.seconds === b.seconds ? 0 : a.seconds - b.seconds));
  return trips[Math.floor((trips.length - 1) / 2)] as { seconds: number; place: number };
}

/** Turns raw map data into a dataset. Uses no files or network, so it can run in a browser. */
export function calculateArea(
  data: AreaData,
  config: Pick<Config, 'types' | 'corrections'>,
  area: Area,
  profile: Profile,
  details: { buildDate: string; rulesFingerprint: string; cellMetres?: number },
): { dataset: Dataset; report: Report } {
  const rings = joinRings(outlineOf(data.boundary));
  if (rings.length === 0) throw new Error(`No boundary was found for ${area.label}.`);
  const all = rings.flat();
  const west = Math.min(...all.map((p) => p[0]));
  const east = Math.max(...all.map((p) => p[0]));
  const south = Math.min(...all.map((p) => p[1]));
  const north = Math.max(...all.map((p) => p[1]));
  const projection = projectionAround([(west + east) / 2, (south + north) / 2]);
  const speed = metresPerSecond(profile);
  const network = buildNetwork(data.streets, projection, costFor(profile));
  const corrections = config.corrections[area.id] ?? [];

  const boundary = rings.flatMap((ring) => segmentsOf(ring.map(projection.toMetres)));
  const reach = MAX_MINUTES * 60 * speed;
  const amenities = data.amenities.filter((element) =>
    [positionOf(element), ...outlineOf(element).flat()].some((position) => {
      if (!position) return false;
      const at = projection.toMetres(position);
      return isInside(at, boundary) || boundary.some((edge) => distanceToSegment(at, edge) <= reach);
    }),
  );

  // Rounding happens once, at the end, so search a little beyond the limit.
  const maxSeconds = (MAX_MINUTES + 0.5) * 60;
  const report: Report = { counts: {}, unclear: [], unreachable: [], unscoredCells: 0 };
  const places: Dataset['places'] = [];
  const results = config.types.map((type) => {
    const { counted, unclear } = matchPlaces(amenities, type, corrections);
    report.counts[type.id] = counted.length;
    const describe = (e: OsmElement) => ({ type: type.id, place: osmRef(e), name: displayName(e) });
    report.unclear.push(...unclear.map(describe));
    const arrivals: Arrival[] = [];
    for (const element of counted) {
      const at = positionOf(element);
      const found = at ? arrivalsAt(element, places.length, network, projection, speed) : [];
      if (!at || found.length === 0) {
        report.unreachable.push(describe(element));
        continue;
      }
      places.push({ osm: osmRef(element), name: displayName(element), at: at.map(round6) as LonLat });
      for (const arrival of found) arrivals.push(arrival);
    }
    return findNearest(network, arrivals, maxSeconds);
  });

  const cellMetres = details.cellMetres ?? CELL_METRES;
  const step = projection.degreesPerMetre.map((d) => d * cellMetres) as LonLat;
  const origin: LonLat = [west + step[0] / 2, south + step[1] / 2];
  const cells: Cell[] = [];
  for (let row = 0; origin[1] + row * step[1] <= north; row++)
    for (let column = 0; origin[0] + column * step[0] <= east; column++) {
      const centre = projection.toMetres([origin[0] + column * step[0], origin[1] + row * step[1]]);
      if (!isInside(centre, boundary)) continue;
      const starts = startsIn(centre, network, speed, cellMetres);
      if (starts.length === 0) {
        report.unscoredCells++;
        continue;
      }
      const typical = results.map((result) => typicalTrip(starts, result));
      const minutes = typical.map(({ seconds }) => {
        const total = Math.round(seconds / 60);
        return total <= MAX_MINUTES ? total : null;
      });
      const nearest = typical.map(({ place }, i) => (minutes[i] === null ? null : place));
      cells.push([column, row, minutes, nearest]);
    }

  // Keep only the places that some cell refers to.
  const used = [...new Set(cells.flatMap(([, , , nearest]) => nearest.filter((p) => p !== null)))].sort((a, b) => a - b);
  const renumbered = new Map(used.map((place, i) => [place, i]));
  for (const cell of cells) cell[3] = cell[3].map((p) => (p === null ? null : (renumbered.get(p) as number)));

  return {
    report,
    dataset: {
      formatVersion: FORMAT_VERSION,
      area: { id: area.id, label: area.label, boundary: rings.map((ring) => ring.map((p) => p.map(round6) as LonLat)) },
      profile: { id: profile.id, label: profile.label, speedKmh: profile.speedKmh },
      sourceDate: data.sourceDate,
      buildDate: details.buildDate,
      sources: [{ name: 'OpenStreetMap', url: 'https://www.openstreetmap.org/copyright' }],
      attribution: '© OpenStreetMap contributors, available under the Open Database Licence',
      rules: { fingerprint: details.rulesFingerprint, types: config.types, corrections },
      grid: { shape: 'square', sizeMetres: cellMetres, origin, step },
      types: config.types.map((type) => type.id),
      places: used.map((place) => places[place] as Dataset['places'][number]),
      cells,
    },
  };
}

const round6 = (value: number) => Math.round(value * 1e6) / 1e6;
