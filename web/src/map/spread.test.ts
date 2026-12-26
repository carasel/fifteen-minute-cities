import { expect, test } from 'vitest';
import { type Pixels, spread } from './spread.ts';

const after = (points: Pixels[], moves: Pixels[]) => points.map(([x, y], i): Pixels => [x + moves[i]![0], y + moves[i]![1]]);
const closest = (points: Pixels[]) =>
  Math.min(...points.flatMap((a, i) => points.slice(i + 1).map((b) => Math.hypot(a[0] - b[0], a[1] - b[1]))));

test('leaves icons alone when there is room', () => {
  expect(spread([[0, 0], [100, 0]], 34)).toEqual([[0, 0], [0, 0]]);
});

test('separates icons at the same position', () => {
  const points: Pixels[] = [[50, 50], [50, 50]];
  expect(closest(after(points, spread(points, 34)))).toBeGreaterThan(32);
});

test('separates all eight when zoomed far out, and keeps them off the pin', () => {
  const points = Array.from({ length: 8 }, (_, i): Pixels => [i % 3, i % 2]);
  const placed = after(points, spread(points, 34, [[0, 0]]));
  expect(closest([...placed, [0, 0]])).toBeGreaterThan(28);
});
