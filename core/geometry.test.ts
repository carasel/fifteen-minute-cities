import { expect, test } from 'vitest';
import type { LonLat } from './config.ts';
import { clipRing, distanceToSegment, isInsideRings, joinRings, PointIndex, projectionAround, simplify } from './geometry.ts';

test('joins pieces given in any order and direction', () => {
  const rings = joinRings([[[0, 0], [1, 0]], [[0, 1], [1, 1]], [[1, 0], [1, 1]], [[0, 0], [0, 1]]]);
  expect(rings).toHaveLength(1);
  expect(rings[0]).toHaveLength(5);
});

test('refuses a boundary with a gap', () => {
  expect(() => joinRings([[[0, 0], [1, 0]], [[1, 1], [0, 1]]])).toThrow('gap');
});

test('holes are outside', () => {
  const square = (a: number, b: number): LonLat[] => [[a, a], [b, a], [b, b], [a, b], [a, a]];
  const rings = [square(0, 10), square(4, 6)];
  expect(isInsideRings([1, 1], rings)).toBe(true);
  expect(isInsideRings([5, 5], rings)).toBe(false);
  expect(isInsideRings([11, 5], rings)).toBe(false);
});

test('trims a ring to a box', () => {
  const box = { west: 0, south: 0, east: 2, north: 2 };
  const trimmed = clipRing([[-5, 1], [1, 1], [1, 5], [-5, 5], [-5, 1]], box);
  expect(trimmed[0]).toEqual(trimmed.at(-1));
  expect(isInsideRings([0.5, 1.5], [trimmed])).toBe(true);
  for (const outside of [[-1, 1.5], [0.5, 2.5], [1.5, 1.5]] as LonLat[]) expect(isInsideRings(outside, [trimmed])).toBe(false);
  expect(clipRing([[5, 5], [6, 5], [6, 6], [5, 5]], box)).toEqual([]);
});

test('measures to the nearest part of a line', () => {
  expect(distanceToSegment([5, 3], [[0, 0], [10, 0]])).toBe(3);
  expect(distanceToSegment([13, 4], [[0, 0], [10, 0]])).toBe(5);
});

test('a degree north is about 111 km', () => {
  expect(projectionAround([-3.2, 51.5]).toMetres([-3.2, 52.5])[1]).toBeCloseTo(111_195, -1);
});

test('finds the nearest point within a limit', () => {
  const index = new PointIndex([[0, 0], [250, 0], [-120, -5]]);
  expect(index.nearest([200, 0], 100)).toEqual({ index: 1, metres: 50 });
  expect(index.nearest([-119, -5], 100)?.index).toBe(2);
  expect(index.nearest([1000, 1000], 100)).toBeNull();
});

test('simplifying drops small wobbles, but keeps corners and the closing point', () => {
  const ring: [number, number][] = [[0, 0], [0.005, 0.00001], [0.01, 0], [0.01, 0.01], [0, 0.01], [0, 0]];
  expect(simplify(ring, 10)).toEqual([[0, 0], [0.01, 0], [0.01, 0.01], [0, 0.01], [0, 0]]);
  expect(simplify(ring, 0.5)).toEqual(ring);
});
