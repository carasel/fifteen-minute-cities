import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { smallDataset } from '../../../core/testing/fixtures.ts';
import { addresses, createSearch, type Match, postcodes, tidyPostcode } from './search.ts';

const area = smallDataset().area;
const inside: Match = { label: 'Inside', at: [0.001, 0.0005] };
const far: Match = { label: 'Far', at: [5, 5] };
const giving = (...matches: Match[]) => vi.fn(async () => matches);

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

test.each([
  ['cf101ep', 'CF10 1EP'],
  ['  Cf10   1eP ', 'CF10 1EP'],
  ['cf5 5bq', 'CF5 5BQ'],
  ['W1A 1AA', 'W1A 1AA'],
])('tidies %j', (raw, tidy) => expect(tidyPostcode(raw)).toBe(tidy));

test.each(['CF10', 'Albany Road', '10 Downing Street', ''])('%j is not a full postcode', (text) =>
  expect(tidyPostcode(text)).toBeNull(),
);

test('sends postcodes and addresses to the right service', async () => {
  const providers = { postcodes: giving(inside), addresses: giving(inside) };
  const search = createSearch(area, providers);
  await search('cf101ep');
  expect(providers.postcodes).toHaveBeenCalledWith('CF10 1EP', expect.anything());
  await search('albany  road');
  expect(providers.addresses).toHaveBeenCalledWith('albany road', expect.anything());
});

test('tells apart found, not found, outside and unavailable', async () => {
  const run = (addresses: () => Promise<Match[]>) => createSearch(area, { postcodes, addresses })('somewhere');
  expect(await run(giving(far, inside))).toEqual({ kind: 'found', matches: [inside] });
  expect(await run(giving())).toEqual({ kind: 'none' });
  expect(await run(giving(far))).toEqual({ kind: 'outside' });
  expect(await run(async () => Promise.reject(new Error('down')))).toEqual({ kind: 'unavailable' });
});

test('remembers answers but not failures', async () => {
  const ask = vi.fn<() => Promise<Match[]>>().mockRejectedValueOnce(new Error('down')).mockResolvedValue([inside]);
  const search = createSearch(area, { postcodes, addresses: ask });
  await search('albany road');
  await search('albany road');
  await search('Albany Road');
  expect(ask).toHaveBeenCalledTimes(2);
});

test('an unknown postcode is no match, not a failure', async () => {
  vi.stubGlobal('fetch', async () => new Response('{}', { status: 404 }));
  expect(await postcodes('CF99 9ZZ', [0, 0, 1, 1])).toEqual([]);
});

test('address requests are at least a second apart', async () => {
  vi.useFakeTimers();
  const sent: number[] = [];
  vi.stubGlobal('fetch', async () => {
    sent.push(Date.now());
    return Response.json([]);
  });
  const all = Promise.all(['a', 'b', 'c'].map((text) => addresses(text, [0, 0, 1, 1])));
  await vi.runAllTimersAsync();
  await all;
  expect(sent[1]! - sent[0]!).toBeGreaterThanOrEqual(1000);
  expect(sent[2]! - sent[1]!).toBeGreaterThanOrEqual(1000);
});

beforeEach(() => vi.unstubAllGlobals());
