import type { Box, LonLat } from './config.ts';

export type Point = [x: number, y: number];
export type Segment = [from: Point, to: Point];

const METRES_PER_DEGREE = (Math.PI / 180) * 6_371_008.8;

/** A flat metre grid around a central point. Accurate enough across a city. */
export interface Projection {
  toMetres(position: LonLat): Point;
  /** Size of one metre, in degrees of [longitude, latitude]. */
  degreesPerMetre: [number, number];
}

export function projectionAround([lon0, lat0]: LonLat): Projection {
  const perLon = METRES_PER_DEGREE * Math.cos((lat0 * Math.PI) / 180);
  return {
    toMetres: ([lon, lat]) => [(lon - lon0) * perLon, (lat - lat0) * METRES_PER_DEGREE],
    degreesPerMetre: [1 / perLon, 1 / METRES_PER_DEGREE],
  };
}

export const distance = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);

export function distanceToSegment(p: Point, [a, b]: Segment): number {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const lengthSquared = dx * dx + dy * dy;
  const t = lengthSquared === 0 ? 0 : ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / lengthSquared;
  const c = Math.min(1, Math.max(0, t));
  return Math.hypot(p[0] - a[0] - c * dx, p[1] - a[1] - c * dy);
}

export const segmentsOf = (line: readonly Point[]): Segment[] =>
  line.slice(1).map((to, i) => [line[i] as Point, to]);

/** True inside an outline. Holes work, because crossing a second edge steps back outside. */
export function isInside([x, y]: Point, outline: readonly Segment[]): boolean {
  let inside = false;
  for (const [[ax, ay], [bx, by]] of outline)
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside;
  return inside;
}

/**
 * Where a horizontal line crosses an outline, from west to east. Points between the
 * first and second crossing are inside, and so on. Much quicker than testing each point.
 */
export const crossingsAt = (y: number, outline: readonly Segment[]): number[] =>
  outline
    .filter(([[, ay], [, by]]) => ay > y !== by > y)
    .map(([[ax, ay], [bx, by]]) => ((bx - ax) * (y - ay)) / (by - ay) + ax)
    .sort((a, b) => a - b);

export const isInsideRings = (position: LonLat, rings: readonly (readonly LonLat[])[]) =>
  isInside(position, rings.flatMap((ring) => segmentsOf(ring)));

/** Leaves out points that would move a line by less than the given distance. */
export function simplify(line: readonly LonLat[], metres: number): LonLat[] {
  const { toMetres } = projectionAround(line[0] as LonLat);
  const points = line.map(toMetres);
  const keep = new Set([0, line.length - 1]);
  const spans: [from: number, to: number][] = [[0, line.length - 1]];
  for (let span = spans.pop(); span; span = spans.pop()) {
    const [from, to] = span;
    const straight: Segment = [points[from] as Point, points[to] as Point];
    let [furthest, most] = [-1, metres];
    for (let i = from + 1; i < to; i++) {
      const away = distanceToSegment(points[i] as Point, straight);
      if (away > most) [furthest, most] = [i, away];
    }
    if (furthest < 0) continue;
    keep.add(furthest);
    spans.push([from, furthest], [furthest, to]);
  }
  return line.filter((_, i) => keep.has(i));
}

/** Joins boundary pieces, which arrive in any order and direction, into closed rings. */
export function joinRings(lines: readonly (readonly LonLat[])[]): LonLat[][] {
  const same = (a: LonLat, b: LonLat) => a[0] === b[0] && a[1] === b[1];
  const left = lines.filter((line) => line.length > 1).map((line) => [...line]);
  const rings: LonLat[][] = [];
  while (left.length) {
    const ring = left.pop() as LonLat[];
    while (!same(ring[0] as LonLat, ring.at(-1) as LonLat)) {
      const end = ring.at(-1) as LonLat;
      const next = left.findIndex((line) => same(line[0] as LonLat, end) || same(line.at(-1) as LonLat, end));
      if (next < 0) throw new Error('The area boundary has a gap, so it cannot be used.');
      const line = left.splice(next, 1)[0] as LonLat[];
      if (!same(line[0] as LonLat, end)) line.reverse();
      ring.push(...line.slice(1));
    }
    if (ring.length >= 4) rings.push(ring);
  }
  return rings;
}

/** Trims a closed ring to a box. Returns an empty list if they don't overlap. */
export function clipRing(ring: readonly LonLat[], box: Box): LonLat[] {
  const sides = [
    { axis: 0, limit: box.west, keep: 1 },
    { axis: 0, limit: box.east, keep: -1 },
    { axis: 1, limit: box.south, keep: 1 },
    { axis: 1, limit: box.north, keep: -1 },
  ] as const;
  let points = ring.slice(0, -1);
  for (const { axis, limit, keep } of sides) {
    const isIn = (p: LonLat) => (p[axis] - limit) * keep >= 0;
    points = points.flatMap((b, i) => {
      const a = points.at(i - 1) as LonLat;
      if (isIn(a) === isIn(b)) return isIn(b) ? [b] : [];
      const t = (limit - a[axis]) / (b[axis] - a[axis]);
      const crossing: LonLat = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      return isIn(b) ? [crossing, b] : [crossing];
    });
  }
  return points.length < 3 ? [] : [...points, points[0] as LonLat];
}

/** Finds nearby points quickly by sorting them into squares. */
export class PointIndex {
  private readonly squares = new Map<string, number[]>();
  private readonly points: readonly Point[];
  private readonly size: number;

  constructor(points: readonly Point[], size = 100) {
    this.points = points;
    this.size = size;
    points.forEach(([x, y], i) => {
      const key = `${Math.floor(x / size)},${Math.floor(y / size)}`;
      const square = this.squares.get(key);
      if (square) square.push(i);
      else this.squares.set(key, [i]);
    });
  }

  /** Every point in the box, given as [minX, minY, maxX, maxY]. */
  *inBox([x0, y0, x1, y1]: [number, number, number, number]): Generator<number> {
    for (let sx = Math.floor(x0 / this.size); sx <= Math.floor(x1 / this.size); sx++)
      for (let sy = Math.floor(y0 / this.size); sy <= Math.floor(y1 / this.size); sy++)
        for (const i of this.squares.get(`${sx},${sy}`) ?? []) {
          const [x, y] = this.points[i] as Point;
          if (x >= x0 && x <= x1 && y >= y0 && y <= y1) yield i;
        }
  }

  nearest(p: Point, within: number): { index: number; metres: number } | null {
    let best: { index: number; metres: number } | null = null;
    for (const index of this.inBox([p[0] - within, p[1] - within, p[0] + within, p[1] + within])) {
      const metres = distance(p, this.points[index] as Point);
      if (metres <= within && (!best || metres < best.metres)) best = { index, metres };
    }
    return best;
  }
}
