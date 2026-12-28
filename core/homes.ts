import type { Homes } from './config.ts';
import { distance, type Point, PointIndex, type Projection } from './geometry.ts';
import { tagsMatch } from './matching.ts';
import { type OsmElement, outlineOf, positionOf } from './osm.ts';

/** Streets are checked at points this far apart, which is accurate to well under a metre. */
const STREET_STEP = 10;

export const isHome = ({ tags = {} }: OsmElement, homes: Homes) =>
  homes.buildings.some((rule) => tagsMatch(tags, rule.tags) && !rule.unless.some((other) => tagsMatch(tags, other)));

/** Makes a test for whether people live near a position, given in metres. */
export function nearHomes(
  buildings: readonly OsmElement[],
  streets: readonly OsmElement[],
  homes: Homes,
  projection: Projection,
): (at: Point) => boolean {
  const points: Point[] = [];
  for (const building of buildings) {
    const at = isHome(building, homes) ? positionOf(building) : null;
    if (at) points.push(projection.toMetres(at));
  }
  for (const street of streets) {
    if (!homes.streets.some((rule) => tagsMatch(street.tags ?? {}, rule))) continue;
    for (const line of outlineOf(street)) {
      const corners = line.map(projection.toMetres);
      corners.forEach((to, i) => {
        const from = corners[i - 1] ?? to;
        const steps = Math.max(1, Math.ceil(distance(from, to) / STREET_STEP));
        for (let step = 1; step <= steps; step++)
          points.push([from[0] + ((to[0] - from[0]) * step) / steps, from[1] + ((to[1] - from[1]) * step) / steps]);
      });
    }
  }
  const index = new PointIndex(points);
  return (at) => index.nearest(at, homes.metres) !== null;
}
