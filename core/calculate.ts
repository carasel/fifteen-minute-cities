import { allCorrections, type Area, type Config, type LonLat, type Profile } from './config.ts';
import { type Cell, type Dataset, FORMAT_VERSION, MAX_MINUTES, type Streets } from './dataset.ts';
import { crossingsAt, distance, distanceToSegment, isInside, joinRings, type Point, PointIndex, projectionAround, type Projection, type Segment, segmentsOf } from './geometry.ts';
import { nearHomes } from './homes.ts';
import { addressOf, displayName, matchPlaces } from './matching.ts';
import { type Arrival, findNearest, type NearestResult } from './nearest.ts';
import { buildNetwork, costFor, MAX_LINK_METRES, metresPerSecond, type Network } from './network.ts';
import { type OsmElement, osmRef, outlineOf, positionOf } from './osm.ts';
import { JOIN_METRES, nearestStreet } from './streets.ts';

/** Small enough that parallel streets rarely share a cell on the overview. */
export const CELL_METRES = 25;
/** Reaching a street this close to the edge of a park counts as arriving. */
export const EDGE_METRES = 30;
/** A place further than this from any usable street cannot be reached. */
const PLACE_METRES = 250;

export interface AreaData {
  boundary: OsmElement;
  streets: OsmElement[];
  amenities: OsmElement[];
  /** Buildings that could be homes. */
  homes: OsmElement[];
  sourceDate: string;
}

export interface Report {
  /** How many places counted for each type. */
  counts: Record<string, number>;
  /** Places needing a human decision, by type. */
  unclear: { type: string; place: string; name: string | null }[];
  /** Places that count but are too far from any street. */
  unreachable: { type: string; place: string; name: string | null }[];
  /** Cells with no street or path nearby. */
  unscoredCells: number;
  /** Cells left out because no one seems to live nearby. */
  awayFromHomes: number;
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

/** Points about every 15 metres along each street. Bends have many points close together, so skip most of those. */
function thin(points: readonly number[], network: Network): number[] {
  const at = (i: number) => network.points[points[i] as number] as Point;
  const kept: number[] = [];
  let last = 0;
  points.forEach((point, i) => {
    const isEnd = i === 0 || i === points.length - 1;
    if (!isEnd && distance(at(last), at(i + 1)) <= MAX_LINK_METRES) return;
    kept.push(point);
    last = i;
  });
  return kept;
}

/** The middle (median) trip from a cell, which keeps the time and the place it leads to together. */
function typicalTrip(starts: readonly number[], seconds: number, result: NearestResult) {
  const sorted = [...starts].sort((a, b) => {
    const [first, second] = [result.seconds[a] as number, result.seconds[b] as number];
    return first === second ? 0 : first - second;
  });
  const middle = sorted[Math.floor((sorted.length - 1) / 2)] as number;
  return toMinutes(seconds + (result.seconds[middle] as number), result.place[middle] as number);
}

/** Rounds once, here, so that every score and label agrees. */
function toMinutes(seconds: number, place: number): { minutes: number | null; place: number | null } {
  const minutes = Math.round(seconds / 60);
  return minutes <= MAX_MINUTES ? { minutes, place } : { minutes: null, place: null };
}

/** Turns raw map data into a dataset. Uses no files or network, so it can run in a browser. */
export function calculateArea(
  data: AreaData,
  config: Pick<Config, 'types' | 'corrections' | 'homes'>,
  area: Area,
  profile: Profile,
  details: { buildDate: string; buildId: string; rulesFingerprint: string; cellMetres?: number },
): { dataset: Dataset; streets: Streets; report: Report } {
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
  const corrections = allCorrections(config);
  const isLivedIn = config.homes ? nearHomes(data.homes, data.streets, config.homes, projection) : () => true;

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
  const report: Report = { counts: {}, unclear: [], unreachable: [], unscoredCells: 0, awayFromHomes: 0 };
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
      const address = addressOf(element);
      places.push({ osm: osmRef(element), name: displayName(element), at: at.map(round6) as LonLat, ...(address && { address }) });
      for (const arrival of found) arrivals.push(arrival);
    }
    return findNearest(network, arrivals, maxSeconds);
  });

  const cellMetres = details.cellMetres ?? CELL_METRES;
  const step = projection.degreesPerMetre.map((d) => d * cellMetres) as LonLat;
  const origin: LonLat = [west + step[0] / 2, south + step[1] / 2];
  const originMetres = projection.toMetres(origin);

  // Every street as a list of evenly spaced points, all in one list so that they can be searched.
  const along: { point: number; street: number }[] = network.streets.flatMap(({ points }, street) =>
    thin(points, network).map((point) => ({ point, street })),
  );
  const positions = along.map(({ point }) => network.points[point] as Point);
  const isNamed = (i: number) => network.streets[along[i]?.street as number]?.name !== null;
  const index = new PointIndex(positions);

  const cellOf = ([x, y]: Point): [number, number] => [
    Math.round((x - originMetres[0]) / cellMetres),
    Math.round((y - originMetres[1]) / cellMetres),
  ];
  const inCell = new Map<string, number[]>();
  positions.forEach((position, i) => {
    const key = cellOf(position).join(',');
    const list = inCell.get(key);
    if (list) list.push(i);
    else inCell.set(key, [i]);
  });

  const cells: Cell[] = [];
  /** Blocks 150 metres across that touch the area, for deciding which streets are worth keeping. */
  const nearArea = new Set<string>();
  const block = (metres: number) => Math.floor(metres / JOIN_METRES);
  for (let row = 0; origin[1] + row * step[1] <= north; row++) {
    const y = originMetres[1] + row * cellMetres;
    const crossings = crossingsAt(y, boundary);
    for (let column = 0; origin[0] + column * step[0] <= east; column++) {
      const x = originMetres[0] + column * cellMetres;
      if (crossings.filter((crossing) => crossing <= x).length % 2 === 0) continue;
      nearArea.add(`${block(x)},${block(y)}`);
      if (!isLivedIn([x, y])) {
        report.awayFromHomes++;
        continue;
      }
      let starts = inCell.get(`${column},${row}`) ?? [];
      let seconds = 0;
      if (starts.length === 0) {
        const joined = nearestStreet([x, y], positions, index, isNamed);
        if (!joined) {
          report.unscoredCells++;
          continue;
        }
        starts = [joined.index];
        seconds = joined.metres / speed;
      }
      const named = starts.filter(isNamed);
      const from = (named.length > 0 ? named : starts).map((i) => along[i]?.point as number);
      const typical = results.map((result) => typicalTrip(from, seconds, result));
      cells.push([column, row, typical.map((t) => t.minutes), typical.map((t) => t.place)]);
    }
  }

  // Streets just outside still matter, as they can be the nearest to a spot inside.
  const isNearArea = ([x, y]: Point) =>
    [-1, 0, 1].some((i) => [-1, 0, 1].some((j) => nearArea.has(`${block(x) + i},${block(y) + j}`)));
  const byName = new Map<string | null, Streets['streets'][number]['points']>();
  along.forEach(({ point, street }, i) => {
    const [x, y] = positions[i] as Point;
    if (!isNearArea([x, y])) return;
    const trips = results.map((result) => toMinutes(result.seconds[point] as number, result.place[point] as number));
    const name = network.streets[street]?.name ?? null;
    if (!byName.has(name)) byName.set(name, []);
    byName.get(name)?.push([
      Math.round(x - originMetres[0]),
      Math.round(y - originMetres[1]),
      trips.map((t) => t.minutes),
      trips.map((t) => t.place),
    ]);
  });
  const streets = [...byName].map(([name, points]) => ({ name, points }));

  // Keep only the places that some cell or street refers to.
  const entries = [...cells, ...streets.flatMap((street) => street.points)];
  const used = [...new Set(entries.flatMap(([, , , nearest]) => nearest.filter((p) => p !== null)))].sort((a, b) => a - b);
  const renumbered = new Map(used.map((place, i) => [place, i]));
  for (const entry of entries) entry[3] = entry[3].map((p) => (p === null ? null : (renumbered.get(p) as number)));

  return {
    report,
    streets: { formatVersion: FORMAT_VERSION, buildId: details.buildId, streets },
    dataset: {
      formatVersion: FORMAT_VERSION,
      buildId: details.buildId,
      area: { id: area.id, label: area.label, boundary: rings.map((ring) => ring.map((p) => p.map(round6) as LonLat)) },
      profile: { id: profile.id, label: profile.label, speedKmh: profile.speedKmh },
      sourceDate: data.sourceDate,
      buildDate: details.buildDate,
      sources: [{ name: 'OpenStreetMap', url: 'https://www.openstreetmap.org/copyright' }],
      attribution: '© OpenStreetMap contributors, available under the Open Database Licence',
      rules: { fingerprint: details.rulesFingerprint, types: config.types, corrections, ...(config.homes && { homes: config.homes }) },
      grid: { shape: 'square', sizeMetres: cellMetres, origin, step },
      types: config.types.map((type) => type.id),
      places: used.map((place) => places[place] as Dataset['places'][number]),
      cells,
    },
  };
}

const round6 = (value: number) => Math.round(value * 1e6) / 1e6;
