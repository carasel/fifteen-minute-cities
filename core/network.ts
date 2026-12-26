import type { LonLat, Profile } from './config.ts';
import { distance, type Point, PointIndex, type Projection } from './geometry.ts';
import { tagsMatch } from './matching.ts';
import type { OsmElement } from './osm.ts';

/**
 * Seconds to travel along a street in one direction, or null if that is not
 * allowed. Directions are separate so that hills and one-way streets can differ.
 */
export type TravelCost = (tags: Record<string, string>, metres: number, direction: 'forward' | 'backward') => number | null;

export const metresPerSecond = (profile: Profile) => profile.speedKmh / 3.6;

export function mayUse(profile: Profile, tags: Record<string, string>): boolean {
  const highway = tags['highway'] ?? '';
  const any = (rules: Profile['closedBy']) => rules.some((rule) => tagsMatch(tags, rule));
  const usable =
    profile.highways.includes(highway) || (profile.restrictedHighways.includes(highway) && any(profile.permittedBy));
  return usable && (!any(profile.closedBy) || any(profile.reopenedBy));
}

export const costFor =
  (profile: Profile): TravelCost =>
  (tags, metres) =>
    mayUse(profile, tags) ? metres / metresPerSecond(profile) : null;

/**
 * Streets as points and links. Links are stored backwards (by where they lead),
 * because searches start at amenities and work out towards people.
 */
export interface Network {
  points: Point[];
  /** Links arriving at point i are entries linkStart[i] up to linkStart[i + 1]. */
  linkStart: Uint32Array;
  linkFrom: Uint32Array;
  linkSeconds: Float32Array;
  index: PointIndex;
  /** Each usable street as the points along it, in order. */
  streets: { name: string | null; points: number[] }[];
}

/** Long streets are split so that people can join them partway along. */
export const MAX_LINK_METRES = 15;
/** Separate scraps of path smaller than this share of the network are dropped, such as islands. */
const MIN_SHARE = 0.01;

export function buildNetwork(ways: readonly OsmElement[], projection: Projection, cost: TravelCost): Network {
  const ids = new Map<number, number>();
  const points: Point[] = [];
  const links: { from: number; to: number; seconds: number }[] = [];
  const streets: Network['streets'] = [];
  const link = (from: number, to: number, seconds: number | null) => {
    if (seconds !== null) links.push({ from, to, seconds });
  };

  for (const way of ways) {
    if (way.type !== 'way' || !way.nodes || !way.geometry) continue;
    const tags = way.tags ?? {};
    if (cost(tags, 1, 'forward') === null && cost(tags, 1, 'backward') === null) continue;
    const name = tags['name'] ?? null;
    let street: number[] = [];
    streets.push({ name, points: street });
    let previous: number | null = null;
    way.nodes.forEach((node, i) => {
      const position = way.geometry?.[i];
      if (!position) {
        previous = null;
        street = [];
        streets.push({ name, points: street });
        return;
      }
      let here = ids.get(node);
      if (here === undefined) {
        here = points.push(projection.toMetres([position.lon, position.lat] as LonLat)) - 1;
        ids.set(node, here);
      }
      if (previous !== null && previous !== here) {
        const a = points[previous] as Point;
        const b = points[here] as Point;
        const metres = distance(a, b);
        const pieces = Math.max(1, Math.ceil(metres / MAX_LINK_METRES));
        const forward = cost(tags, metres / pieces, 'forward');
        const backward = cost(tags, metres / pieces, 'backward');
        let from = previous;
        for (let piece = 1; piece <= pieces; piece++) {
          const t = piece / pieces;
          const to = piece === pieces ? here : points.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]) - 1;
          link(from, to, forward);
          link(to, from, backward);
          street.push(to);
          from = to;
        }
      } else if (previous === null) street.push(here);
      previous = here;
    });
  }
  return pack(points, links, streets);
}

function pack(
  allPoints: Point[],
  allLinks: { from: number; to: number; seconds: number }[],
  allStreets: Network['streets'],
): Network {
  // Group connected points, so that isolated scraps can be dropped.
  const group = Uint32Array.from(allPoints, (_, i) => i);
  const root = (i: number): number => {
    while (group[i] !== i) {
      group[i] = group[group[i] as number] as number;
      i = group[i] as number;
    }
    return i;
  };
  for (const { from, to } of allLinks) group[root(from)] = root(to);
  const sizes = new Map<number, number>();
  allPoints.forEach((_, i) => sizes.set(root(i), (sizes.get(root(i)) ?? 0) + 1));
  const smallest = allPoints.length * MIN_SHARE;

  const renumbered = new Int32Array(allPoints.length).fill(-1);
  const points: Point[] = [];
  allPoints.forEach((point, i) => {
    if ((sizes.get(root(i)) as number) >= smallest) renumbered[i] = points.push(point) - 1;
  });
  const links = allLinks.filter((l) => renumbered[l.from] !== -1);

  const linkStart = new Uint32Array(points.length + 1);
  for (const { to } of links) {
    const slot = (renumbered[to] as number) + 1;
    linkStart[slot] = (linkStart[slot] as number) + 1;
  }
  for (let i = 0; i < points.length; i++) linkStart[i + 1] = (linkStart[i + 1] as number) + (linkStart[i] as number);
  const next = linkStart.slice();
  const linkFrom = new Uint32Array(links.length);
  const linkSeconds = new Float32Array(links.length);
  for (const { from, to, seconds } of links) {
    const slot = next[renumbered[to] as number] as number;
    next[renumbered[to] as number] = slot + 1;
    linkFrom[slot] = renumbered[from] as number;
    linkSeconds[slot] = seconds;
  }
  // A street's points are all connected, so either all of them were kept or none.
  const streets = allStreets
    .map(({ name, points: along }) => ({ name, points: along.map((i) => renumbered[i] as number).filter((i) => i !== -1) }))
    .filter((street) => street.points.length > 0);
  return { points, linkStart, linkFrom, linkSeconds, index: new PointIndex(points), streets };
}
