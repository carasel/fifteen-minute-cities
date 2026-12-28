import { expect, test } from 'vitest';
import { outlineNames } from './names.ts';

test('outlines names and leaves everything else alone', () => {
  const road = { id: 'road', type: 'line' as const, source: 'map' };
  const name = { id: 'name', type: 'symbol' as const, source: 'map', paint: { 'text-opacity': 0.9 } };
  const { layers } = outlineNames({ version: 8, sources: {}, layers: [road, name] });
  expect(layers[0]).toBe(road);
  expect(layers[1]).toMatchObject({ paint: { 'text-opacity': 0.9, 'text-halo-color': '#fff', 'text-halo-width': 2 } });
});
