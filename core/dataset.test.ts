import { expect, test } from 'vitest';
import { cellAt, cellCentre, latestDataset, parseDataset, parseIndex, UnsupportedFormatError } from './dataset.ts';
import { smallDataset } from './testing/fixtures.ts';

test('accepts a valid dataset', () => {
  expect(parseDataset(JSON.parse(JSON.stringify(smallDataset())))).toEqual(smallDataset());
});

test('rejects missing details', () => {
  for (const field of ['area', 'profile', 'sourceDate', 'buildDate', 'sources', 'attribution', 'rules', 'types']) {
    const raw: Record<string, unknown> = { ...smallDataset() };
    delete raw[field];
    expect(() => parseDataset(raw), field).toThrow('not valid');
  }
});

test('rejects a format it does not know', () => {
  expect(() => parseDataset({ ...smallDataset(), formatVersion: 99 })).toThrow(UnsupportedFormatError);
  expect(() => parseIndex({ formatVersion: 99, datasets: [] })).toThrow(UnsupportedFormatError);
});

test('rejects cells that do not line up with the types or places', () => {
  const short = smallDataset();
  short.cells[0]![2].pop();
  expect(() => parseDataset(short)).toThrow('Cell 0');
  const dangling = smallDataset();
  dangling.cells[1]![3][0] = 7;
  expect(() => parseDataset(dangling)).toThrow('Cell 1');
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
