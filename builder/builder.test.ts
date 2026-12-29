import { mkdir, mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, expect, test } from 'vitest';
import type { Config } from '../core/config.ts';
import { latestDataset, latestOfEach, parseDataset, parseIndex, parseStreets } from '../core/dataset.ts';
import { isInsideRings } from '../core/geometry.ts';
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
  homes: { metres: 1100, buildings: [{ tags: { building: ['house'] }, unless: [] }], streets: [] },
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
        : query.includes('"building"')
          ? [node(500, 50, { building: 'house' })]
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
  const [south, west, north, east] = searchBox(squareBoundary(0, 0, 1000, 1000), { label: 'Test' }, real.profiles[0]!);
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
  const data = await downloadArea(config().areas[0]!, config(), real.profiles[0]!, options(fetch));
  expect(data.streets).toHaveLength(1);
  expect(queries).toHaveLength(7);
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
  const print = (over: Partial<Config>) => fingerprint({ ...real, corrections: {}, ...over }, profile);
  const original = print({});
  const seen = new Set([original]);
  real.types.forEach((type, i) => {
    const change = (over: object) => real.types.map((t, j) => (i === j ? { ...type, ...over } : t));
    seen.add(print({ types: change({ categories: [...type.categories, { x: ['y'] }] }) }));
    seen.add(print({ types: change({ exclude: [{ names: ['Z'] }] }) }));
    seen.add(print({ corrections: { cardiff: [{ place: 'node/1', name: '', type: type.id, counts: false, reason: 'r', source: 's' }] } }));
  });
  seen.add(print({ homes: { ...real.homes!, metres: 60 } }));
  expect(seen.size).toBe(2 + 3 * real.types.length);
});

test('one area uses the corrections of another, but only warns about its own', async () => {
  const two = config();
  const fix = (place: string, name: string) => ({ place, name, type: 'shop', counts: false, reason: 'r', source: 's' });
  two.areas.push({ id: 'next-door', label: 'Next door', osmRelation: 2, checks: [] });
  two.corrections = { town: [fix('node/901', 'Gone')], 'next-door': [fix('node/900', 'Closed'), fix('node/902', 'Far away')] };
  const shop = (x: number, name: string, id: number) => node(x, 50, { shop: 'convenience', name }, id);
  const log: string[] = [];
  const { fetch } = service(undefined, { amenities: [shop(100, 'Closed', 900), shop(900, 'Open', 903)] });
  const { dataset } = await buildArea(two, 'town', { ...options(fetch), log: (line) => void log.push(line) });
  expect(dataset.places.map((p) => p.name)).toEqual(['Open']);
  expect(log.join()).toContain('Gone (node/901)');
  expect(log.join()).not.toContain('Far away');
});

test('the index names each area and shows which were built with the same rules', async () => {
  const two = config();
  two.areas.push({ id: 'next-door', label: 'Next door', osmRelation: 2, checks: [] });
  two.corrections = { town: [{ place: 'node/901', name: '', type: 'shop', counts: false, reason: 'r', source: 's' }] };
  for (const id of ['town', 'next-door']) await buildArea(two, id, options(service().fetch));
  const [a, b] = latestOfEach(await readIndex(), 'walk-average');
  expect([a?.label, b?.label]).toEqual(['Next door', 'Town']);
  expect(a?.rules).toBeTruthy();
  expect(a?.rules).toBe(b?.rules);
  // So that a spot can be matched to an area before its results are loaded.
  expect(isInsideRings([0.004, 0.004], a?.outline ?? [])).toBe(true);
  expect(isInsideRings([0.02, 0.004], a?.outline ?? [])).toBe(false);
});

test('stops if no homes are found', async () => {
  const { fetch } = service(undefined, {
    reply: (call) => (call === 4 ? Response.json({ osm3s: { timestamp_osm_base: '2026-12-26T10:00:00Z' }, elements: [] }) : undefined),
  });
  await expect(buildArea(config(), 'town', options(fetch))).rejects.toThrow('No homes were found');
});
