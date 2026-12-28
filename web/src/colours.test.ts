import { expect, test } from 'vitest';
import { colourAt, MAP_OPACITY } from './colours.ts';

/** The usual colour of blank land on the background map. */
const BLANK = [242, 243, 240];
const onMap = (share: number) => colourAt(share).map((c, i) => c * MAP_OPACITY + (BLANK[i] as number) * (1 - MAP_OPACITY));
const brightness = (rgb: number[]) => {
  const [r, g, b] = rgb.map((c) => (c / 255) ** 2.2) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

test.each([8, 10])('every one of %i steps is darker than the one before', (steps) => {
  const shades = Array.from({ length: steps + 1 }, (_, i) => brightness(onMap(i / steps)));
  for (let i = 1; i < shades.length; i++) expect(shades[i]).toBeLessThan(shades[i - 1] as number);
});

test('the lowest score is not mistaken for a place with no score', () => {
  const apart = Math.max(...onMap(0).map((c, i) => Math.abs(c - (BLANK[i] as number))));
  expect(apart).toBeGreaterThan(100);
});
