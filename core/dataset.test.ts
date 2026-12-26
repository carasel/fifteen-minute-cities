import { expect, test } from 'vitest';
import { cellAt, cellCentre, latestDataset, packDataset, parseDataset, parseIndex, UnsupportedFormatError } from './dataset.ts';
import { smallDataset } from './testing/fixtures.ts';

test('accepts a valid dataset', () => {
  expect(parseDataset(JSON.parse(JSON.stringify(packDataset(smallDataset()))))).toEqual(smallDataset());
});

test('rejects missing details', () => {
  for (const field of ['area', 'profile', 'sourceDate', 'buildDate', 'sources', 'attribution', 'rules', 'types', 'strips', 'minutes', 'nearest']) {
    const raw = { ...(packDataset(smallDataset()) as Record<string, unknown>) };
    delete raw[field];
    expect(() => parseDataset(raw), field).toThrow('not valid');
  }
});

test('still reads format 1, which had no street-level times', () => {
  const earlier = { ...smallDataset(), formatVersion: 1, buildId: undefined };
  expect(parseDataset(earlier).cells).toEqual(smallDataset().cells);
});

test('rejects a format it does not know', () => {
  expect(() => parseDataset({ ...smallDataset(), formatVersion: 99 })).toThrow(UnsupportedFormatError);
  expect(() => parseIndex({ formatVersion: 99, datasets: [] })).toThrow(UnsupportedFormatError);
});

test('rejects cells that do not line up with the types or places', () => {
  const short = smallDataset();
  short.cells[0]![2].pop();
  expect(() => parseDataset(packDataset(short))).toThrow('not valid');
  const dangling = smallDataset();
  dangling.cells[1]![3][0] = 7;
  expect(() => parseDataset(packDataset(dangling))).toThrow('Cell 1');
});

test('rejects files that were cut short', () => {
  const packed = packDataset(smallDataset()) as { strips: number[][] };
  packed.strips.push([5, 0, 1]);
  expect(() => parseDataset(packed)).toThrow('do not match its cells');
});

test('finds the cell at a position, and its centre', () => {
  const { grid } = smallDataset();
  expect(cellAt(grid, [0.00199, 0.00001])).toEqual([1, 0]);
  expect(cellCentre(grid, 1, 0)).toEqual([0.0015, 0.0005]);
});

test('picks the newest dataset for an area and profile', () => {
  const entry = (sourceDate: string, area = 'a') => ({ area, profile: 'walk', sourceDate, path: sourceDate });
  const index = { formatVersion: 1 as const, datasets: [entry('2026-01-02'), entry('2027-03-01'), entry('2028-01-01', 'b')] };
  expect(latestDataset(index, 'a', 'walk')?.sourceDate).toBe('2027-03-01');
  expect(latestDataset(index, 'c', 'walk')).toBeUndefined();
});
