import { mkdir, mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, expect, test } from 'vitest';
import type { Config } from '../core/config.ts';
import { latestDataset, parseDataset, parseIndex, parseStreets } from '../core/dataset.ts';
import { node, squareBoundary, way } from '../core/testing/fixtures.ts';
import { buildArea } from './build-area.ts';
import { amenitySelectors, correctionSelectors, downloadArea, searchBox } from './download.ts';
import { fingerprint, loadConfig } from './load-config.ts';

let folder: string;
beforeEach(async () => void (folder = await mkdtemp(join(tmpdir(), 'fmc-'))));
afterEach(() => rm(folder, { recursive: true, force: true }));

const real = await loadConfig(fileURLToPath(new URL('../config', import.meta.url)));
const config = (): Config => ({
  ...structuredClone(real),
  types: [
    { id: 'shop', label: 'Shop', categories: [{ shop: ['convenience'] }], include: [], exclude: [] },
  ],
  areas: [{ id: 'town', label: 'Town', osmRelation: 1, checks: [] }],
  corrections: {},
});

/** Pretends to be the map data service. */
const service = (date = '2026-12-26', over: { amenities?: unknown[]; reply?: (call: number) => Response | undefined } = {}) => {
  const queries: string[] = [];
  const fetch = (async (_url, init) => {
    const query = (init!.body as URLSearchParams).get('data')!;
    queries.push(query);
    const special = over.reply?.(queries.length);
    if (special) return special;
    const elements = query.includes('rel(')
      ? [squareBoundary(0, 0, 1000, 1000)]
      : query.includes('highway')
        ? [way([[-500, 50], [1500, 50]], { highway: 'residential' })]
        : (over.amenities ?? [node(100, 50, { shop: 'convenience', name: 'Shop' })]);
    return Response.json({ osm3s: { timestamp_osm_base: `${date}T10:00:00Z` }, elements });
  }) as typeof globalThis.fetch;
  return { fetch, queries };
};
const options = (fetch: typeof globalThis.fetch) => ({
  cacheFolder: join(folder, 'cache'), dataFolder: join(folder, 'data'), refresh: true, fetch, wait: async () => {},
});
const readIndex = async () => parseIndex(JSON.parse(await readFile(join(folder, 'data/index.json'), 'utf8')));

test('the real configuration is valid and has the agreed everyday set', () => {
  expect(real.sets.find((s) => s.default)).toMatchObject({
    id: 'everyday',
    types: ['groceries', 'primary-school', 'gp', 'pharmacy', 'park', 'transit-stop', 'eating-out', 'library'],
  });
  expect(real.profiles[0]).toMatchObject({ id: 'walk-average', speedKmh: 4.8 });
  expect(real.areas.map((a) => a.id)).toContain('cardiff');
});

test('searches at least an hour beyond the boundary', () => {
  const [south, west, north, east] = searchBox(squareBoundary(0, 0, 1000, 1000), real.profiles[0]!);
  const metres = 111_195;
  expect(west * metres).toBeLessThan(-4800);
  expect(south * metres).toBeLessThan(-4800);
  expect(east * metres).toBeGreaterThan(5800);
  expect(north * metres).toBeGreaterThan(5800);
});

test('asks for every category and listed brand', () => {
  const text = amenitySelectors(real.types).join();
  for (const word of ['frozen_food', 'variety_store', 'bus_stop', 'station', 'doctors', 'library', 'park'])
    expect(text).toContain(word);
});

test('fetches corrected places even when their category would not match', () => {
  const fix = (place: string) => ({ place, name: '', type: 'library', counts: true, reason: 'r', source: 's' });
  expect(correctionSelectors([fix('way/2'), fix('node/1'), fix('way/3')])).toEqual(['way(id:2,3)', 'node(id:1)']);
});

test('retries when the service is busy or the reply is incomplete', async () => {
  const incomplete = { osm3s: { timestamp_osm_base: '2026-12-26T10:00:00Z' }, elements: [], remark: 'runtime error: Query timed out' };
  const { fetch, queries } = service(undefined, {
    reply: (call) =>
      call === 1 ? new Response('', { status: 429 }) : call === 2 ? Response.json(incomplete) : call === 3 ? new Response('{"elem') : undefined,
  });
  const data = await downloadArea(config().areas[0]!, config().types, [], real.profiles[0]!, options(fetch));
  expect(data.streets).toHaveLength(1);
  expect(queries).toHaveLength(6);
});

test('gives up with a clear message', async () => {
  const { fetch } = service(undefined, { reply: () => new Response('', { status: 504 }) });
  await expect(buildArea(config(), 'town', options(fetch))).rejects.toThrow('Download failed: the map data service answered with error 504');
});

test('reuses a recent download', async () => {
  const first = service(new Date().toISOString().slice(0, 10));
  await buildArea(config(), 'town', options(first.fetch));
  const second = service();
  // The stand-in's timestamp is 10:00 today, so it is always under a day old.
  await buildArea(config(), 'town', { ...options(second.fetch), refresh: false });
  expect(second.queries).toHaveLength(0);
});

test('keeps earlier dates and marks the newest', async () => {
  await buildArea(config(), 'town', options(service('2026-12-26').fetch));
  await buildArea(config(), 'town', options(service('2027-06-01').fetch));
  const index = await readIndex();
  expect(index.datasets).toHaveLength(2);
  expect(latestDataset(index, 'town', 'walk-average')?.sourceDate).toBe('2027-06-01');
  for (const { path } of index.datasets) await readFile(join(folder, 'data', path));
});

test('a rebuild that stops part-way leaves the current results usable', async () => {
  await buildArea(config(), 'town', options(service('2026-12-26').fetch));
  const before = await readIndex();
  const { path, streets } = before.datasets[0]!;
  const read = async (file: string) => JSON.parse(await readFile(join(folder, 'data', file), 'utf8'));
  const dataset = parseDataset(await read(path));
  expect(parseStreets(await read(streets!), dataset).streets).not.toHaveLength(0);
  // A folder in the way makes saving the dataset fail, after its streets were saved.
  await mkdir(join(folder, 'data/town/walk-average/2027-06-01.json/x'), { recursive: true });
  await expect(buildArea(config(), 'town', options(service('2027-06-01').fetch))).rejects.toThrow();
  expect(await readIndex()).toEqual(before);
});

test('a failed build changes nothing', async () => {
  await buildArea(config(), 'town', options(service().fetch));
  const before = await readIndex();
  const path = join(folder, 'data', before.datasets[0]!.path);
  const contents = await readFile(path, 'utf8');
  const noShops = service('2026-12-26', { amenities: [] });
  await expect(buildArea(config(), 'town', options(noShops.fetch))).rejects.toThrow('No places were found for "shop"');
  expect(await readIndex()).toEqual(before);
  expect(await readFile(path, 'utf8')).toBe(contents);
});

test('a known place with the wrong result stops the build', async () => {
  const wrong = config();
  wrong.areas[0]!.checks = [{ name: 'Far corner', point: [0.0085, 0.0005], type: 'shop', maxMinutes: 5 }];
  await expect(buildArea(wrong, 'town', options(service().fetch))).rejects.toThrow('"Far corner" is 11 minutes from shop, but should be at most 5');
  wrong.areas[0]!.checks = [{ name: 'Near corner', point: [0.0005, 0.0005], type: 'shop', minMinutes: 8 }];
  await expect(buildArea(wrong, 'town', options(service().fetch))).rejects.toThrow('should be at least 8');
});

test('any area can be built, and unknown ones are explained', async () => {
  await expect(buildArea(config(), 'mars', options(service().fetch))).rejects.toThrow('Unknown area "mars". Choose from: town');
});

test('the fingerprint changes with each layer of the rules', () => {
  const profile = real.profiles[0]!;
  const original = fingerprint(real.types, [], profile);
  const seen = new Set([original]);
  real.types.forEach((type, i) => {
    const change = (over: object) => real.types.map((t, j) => (i === j ? { ...type, ...over } : t));
    seen.add(fingerprint(change({ categories: [...type.categories, { x: ['y'] }] }), [], profile));
    seen.add(fingerprint(change({ exclude: [{ names: ['Z'] }] }), [], profile));
    seen.add(fingerprint(real.types, [{ place: 'node/1', name: '', type: type.id, counts: false, reason: 'r', source: 's' }], profile));
  });
  expect(seen.size).toBe(1 + 3 * real.types.length);
});
