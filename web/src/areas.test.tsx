import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { LonLat } from '../../core/config.ts';
import { type Dataset, packDataset } from '../../core/dataset.ts';
import { createLookup } from '../../core/streets.ts';
import { smallDataset, smallStreets } from '../../core/testing/fixtures.ts';
import { App, Explorer } from './App.tsx';
import { type AreaEntry, canCompare, defaultSet, prepareCity, spotAt } from './data.ts';
import { en } from './text/en.ts';

const map = vi.hoisted(() => ({ props: {} as Record<string, unknown> }));
vi.mock('./map/MapView.tsx', () => ({
  MapView: (props: Record<string, unknown>) => {
    map.props = props;
    return props['label'] as ReactNode;
  },
}));

const GOOD: LonLat = [0.0005, 0.0005];
const types = defaultSet().types;
const homes = { metres: 50, buildings: [{ tags: { building: ['house'] }, unless: [] }], streets: [{ highway: ['residential'] }] };

/** A dataset with every everyday type, so that the real set can read it. */
const datasetFor = (id: string, label: string): Dataset => {
  const small = smallDataset();
  return {
    ...small,
    area: { ...small.area, id, label },
    types,
    rules: { ...small.rules, homes, types: types.map((type) => ({ id: type, label: type, categories: [{ shop: [type] }], include: [], exclude: [] })) },
    cells: [[0, 0, types.map(() => 3), types.map(() => 0)]],
  };
};
const entry = (area: string, label: string, rules = 'same'): AreaEntry => ({
  area, label, rules, profile: 'walk-average', sourceDate: '2026-12-28', path: `${area}.json`,
});
const CARDIFF = entry('cardiff', 'Cardiff');
const VALE = entry('vale-of-glamorgan', 'Vale of Glamorgan');

/** Serves the given areas. `hold` keeps a file waiting until it is released, and `broken` files fail. */
function serve({ datasets = [CARDIFF, VALE], broken = new Set<string>() } = {}) {
  const held = new Map<string, () => void>();
  const hold = new Set<string>();
  const fetch = vi.fn(async (url: string) => {
    const file = url.replace(/^.*\//, '');
    if (hold.has(file)) await new Promise<void>((done) => held.set(file, done));
    if (broken.has(file)) return new Response('', { status: 500 });
    if (file === 'index.json') return Response.json({ formatVersion: 1, datasets });
    const found = datasets.find((d) => d.path === file)!;
    return Response.json(packDataset(datasetFor(found.area, found.label!)));
  });
  vi.stubGlobal('fetch', fetch);
  return { fetch, hold, broken, release: (file: string) => held.get(file)?.() };
}
const choice = () => screen.getByRole<HTMLSelectElement>('combobox', { name: 'Area' });
const heading = (name: string) => screen.findByRole('heading', { level: 1, name });
const CARDIFF_TITLE = 'How walkable is Cardiff?';
const VALE_TITLE = 'How walkable is the Vale of Glamorgan?';

beforeEach(() => {
  history.replaceState(null, '', '/');
  HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  HTMLDialogElement.prototype.close = function () { this.open = false; };
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

test('opens on Cardiff, and switching changes the title, wording and address', async () => {
  serve();
  render(<App />);
  await heading(CARDIFF_TITLE);
  expect(within(choice()).getAllByRole('option').map((option) => option.textContent)).toEqual(['Cardiff', 'Vale of Glamorgan']);
  await userEvent.selectOptions(choice(), 'Vale of Glamorgan');
  await heading(VALE_TITLE);
  expect(document.title).toBe(VALE_TITLE);
  expect(screen.getByText(/any spot in the Vale of Glamorgan/)).toBeTruthy();
  expect(location.search).toBe('?area=vale-of-glamorgan');
});

test('the address chooses the area, and an unknown one shows the default', async () => {
  serve();
  history.replaceState(null, '', '/?area=vale-of-glamorgan');
  render(<App />);
  await heading(VALE_TITLE);
  cleanup();
  history.replaceState(null, '', '/?area=atlantis');
  render(<App />);
  await heading(CARDIFF_TITLE);
  expect(screen.queryByRole('alert')).toBeNull();
});

test('the back button returns to the earlier area, without loading it again', async () => {
  const { fetch } = serve();
  render(<App />);
  await heading(CARDIFF_TITLE);
  await userEvent.selectOptions(choice(), 'Vale of Glamorgan');
  await heading(VALE_TITLE);
  const before = fetch.mock.calls.length;
  history.back();
  await heading(CARDIFF_TITLE);
  expect(choice().value).toBe('cardiff');
  expect(fetch.mock.calls.length).toBe(before);
});

test('switching keeps the time and score, but clears the spot and search', async () => {
  serve();
  render(<App />);
  await heading(CARDIFF_TITLE);
  fireEvent.change(screen.getByRole('slider'), { target: { value: '20' } });
  await userEvent.click(screen.getByRole('radio', { name: 'Closeness' }));
  await userEvent.type(screen.getByRole('searchbox'), 'somewhere');
  await waitFor(() => (map.props['onSelect'] as (at: LonLat) => void)(GOOD));
  await screen.findByText('8 of 8');
  await userEvent.type(screen.getByRole('searchbox'), 'elsewhere');
  await userEvent.selectOptions(choice(), 'Vale of Glamorgan');
  await heading(VALE_TITLE);
  expect(map.props).toMatchObject({ kind: 'closeness', limit: 20, selected: null, spot: null });
  expect(screen.queryByText('8 of 8')).toBeNull();
  expect(screen.getByRole<HTMLInputElement>('searchbox').value).toBe('');
});

test('selecting a spot in another area opens it, as choosing it does', async () => {
  const { hold, release } = serve({ datasets: [CARDIFF, { ...VALE, outline: [[[1, 1], [2, 1], [2, 2], [1, 2], [1, 1]]] }] });
  render(<App />);
  await heading(CARDIFF_TITLE);
  const select = (at: LonLat) => waitFor(() => (map.props['onSelect'] as (at: LonLat) => void)(at));
  await select(GOOD);
  await screen.findByText('8 of 8');
  hold.add('vale-of-glamorgan.json');
  const before = history.length;
  await select([1.5, 1.5]);
  expect(await screen.findByText('Loading the Vale of Glamorgan…')).toBeTruthy();
  await select([1.6, 1.6]); // An impatient second try.
  expect(history.length).toBe(before + 1);
  release('vale-of-glamorgan.json');
  await heading(VALE_TITLE);
  expect(location.search).toBe('?area=vale-of-glamorgan');
  expect(choice().value).toBe('vale-of-glamorgan');
  expect(map.props).toMatchObject({ selected: null, spot: null });
});

test('a spot in no area, or in both, stays with the area on the page', async () => {
  serve({ datasets: [CARDIFF, { ...VALE, outline: [[[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]]] }] });
  render(<App />);
  await heading(CARDIFF_TITLE);
  await waitFor(() => (map.props['onSelect'] as (at: LonLat) => void)(GOOD));
  expect(await screen.findByText('8 of 8')).toBeTruthy();
  await waitFor(() => (map.props['onSelect'] as (at: LonLat) => void)([3, 3]));
  expect(await screen.findByText(/outside Cardiff, so/)).toBeTruthy();
  expect(location.search).toBe('');
});

test('works by keyboard, and focus stays on the choice', async () => {
  serve();
  render(<App />);
  await heading(CARDIFF_TITLE);
  await userEvent.tab();
  expect(document.activeElement).toBe(choice());
  // jsdom doesn't move through options with the arrow keys as browsers do, so make the change itself.
  fireEvent.change(choice(), { target: { value: 'vale-of-glamorgan' } });
  await heading(VALE_TITLE);
  expect(document.activeElement).toBe(choice());
});

test('while an area loads, the earlier one stays and says so', async () => {
  const { hold, release } = serve();
  render(<App />);
  await heading(CARDIFF_TITLE);
  hold.add('vale-of-glamorgan.json');
  await userEvent.selectOptions(choice(), 'Vale of Glamorgan');
  expect(await screen.findByText('Loading the Vale of Glamorgan…')).toBeTruthy();
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(CARDIFF_TITLE);
  release('vale-of-glamorgan.json');
  await heading(VALE_TITLE);
  expect(screen.queryByText(/Loading/)).toBeNull();
});

test('a slow area does not appear after going back to another', async () => {
  const { hold, release } = serve();
  render(<App />);
  await heading(CARDIFF_TITLE);
  hold.add('vale-of-glamorgan.json');
  await userEvent.selectOptions(choice(), 'Vale of Glamorgan');
  await userEvent.selectOptions(choice(), 'Cardiff');
  release('vale-of-glamorgan.json');
  await new Promise((done) => setTimeout(done, 50));
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(CARDIFF_TITLE);
  expect(choice().value).toBe('cardiff');
});

test('a search from the earlier area cannot select a spot in the next one', async () => {
  serve();
  render(<App />);
  await heading(CARDIFF_TITLE);
  const normal = globalThis.fetch;
  let answer = (() => {}) as (response: Response) => void;
  vi.stubGlobal('fetch', (url: string) => (url.includes('postcodes.io') ? new Promise<Response>((done) => (answer = done)) : normal(url)));
  await userEvent.type(screen.getByRole('searchbox'), 'cf10 1ep{Enter}');
  await userEvent.selectOptions(choice(), 'Vale of Glamorgan');
  await heading(VALE_TITLE);
  answer(Response.json({ result: { postcode: 'CF10 1EP', longitude: GOOD[0], latitude: GOOD[1] } }));
  await new Promise((done) => setTimeout(done, 50));
  expect(map.props['selected']).toBeNull();
});

test('an area that fails to load is explained, leaves the earlier one, and can be tried again', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  const { broken } = serve({ broken: new Set(['vale-of-glamorgan.json']) });
  render(<App />);
  await heading(CARDIFF_TITLE);
  await userEvent.selectOptions(choice(), 'Vale of Glamorgan');
  expect((await screen.findByRole('alert')).textContent).toContain('results for the Vale of Glamorgan couldn’t be loaded, so this is still Cardiff');
  expect(choice().value).toBe('cardiff');
  await waitFor(() => expect(location.search).toBe('?area=cardiff'));
  broken.clear();
  await userEvent.selectOptions(choice(), 'Vale of Glamorgan');
  await heading(VALE_TITLE);
  expect(screen.queryByRole('alert')).toBeNull();
});

test('areas can only be compared when their rules are known to match', () => {
  const unknown: AreaEntry = { area: VALE.area, profile: VALE.profile, sourceDate: VALE.sourceDate, path: VALE.path };
  expect(canCompare([CARDIFF, VALE])).toBe(true);
  expect(canCompare([CARDIFF, { ...VALE, rules: 'other' }])).toBe(false);
  expect(canCompare([CARDIFF, unknown])).toBe(false);
  expect(canCompare([unknown, unknown])).toBe(false);
  expect(canCompare([unknown])).toBe(true);
});

test('says so when areas were built with different rules', async () => {
  serve({ datasets: [CARDIFF, { ...VALE, rules: 'other' }] });
  render(<App />);
  await heading(CARDIFF_TITLE);
  expect(screen.getByText(/don’t compare their scores directly/)).toBeTruthy();
  cleanup();
  serve();
  render(<App />);
  await heading(CARDIFF_TITLE);
  expect(screen.queryByText(/don’t compare/)).toBeNull();
});

test.each([['cardiff', CARDIFF_TITLE], ['vale-of-glamorgan', VALE_TITLE]])('shows the cautions in %s', async (area, title) => {
  serve();
  history.replaceState(null, '', `/?area=${area}`);
  render(<App />);
  await heading(title);
  // Visible without opening anything.
  expect(screen.getByText(/Take care when comparing town and countryside/)).toBeTruthy();
  await waitFor(() => (map.props['onSelect'] as (at: LonLat) => void)(GOOD));
  const results = within(document.querySelector('.places') as HTMLElement).getAllByRole('listitem');
  const result = (type: string) => results[types.indexOf(type)]!.textContent;
  expect(result('park')).toContain('not footpaths, beaches or open countryside');
  expect(result('transit-stop')).toContain('how often it runs');
  expect(result('gp')).not.toContain('Only');
  await userEvent.click(screen.getByRole('button', { name: 'Where scores could mislead' }));
  const method = screen.getByRole('dialog');
  expect(document.activeElement?.textContent).toBe('Where scores could mislead');
  expect(en.method.cautions).toHaveLength(5);
  for (const words of ['Only mapped parks', 'how often services run', 'without a pavement', 'one mistake in the map data', 'not how many people'])
    expect(method.textContent).toContain(words);
});

test('a search outside the area names the others', async () => {
  serve();
  render(<App />);
  await heading(CARDIFF_TITLE);
  vi.stubGlobal('fetch', async () => Response.json({ result: { postcode: 'SA1 3SN', longitude: 1, latitude: 1 } }));
  await userEvent.type(screen.getByRole('searchbox'), 'sa1 3sn{Enter}');
  expect(await screen.findByText('That place is outside Cardiff. You can also choose the Vale of Glamorgan at the top of the page.')).toBeTruthy();
});

test('a path away from homes has times, and the reason it is not coloured', async () => {
  const dataset = { ...smallDataset(), rules: { ...smallDataset().rules, homes } };
  dataset.cells = dataset.cells.slice(0, 1); // The second square is away from homes.
  const set = { id: 'test', label: 'Test', types: ['groceries', 'park'], default: true };
  const city = { ...prepareCity(dataset, set), loadStreets: async () => smallStreets() };
  const field: LonLat = [0.0015, 0.0005];
  const lookUp = createLookup(dataset, smallStreets());
  expect(spotAt(city, lookUp, field)).toMatchObject({ kind: 'scored', awayFromHomes: true });
  expect(spotAt(city, lookUp, GOOD)).toMatchObject({ kind: 'scored', awayFromHomes: false });

  render(<Explorer city={city} />);
  expect(screen.getByText(/no homes or no street nearby/)).toBeTruthy();
  await waitFor(() => (map.props['onSelect'] as (at: LonLat) => void)(field));
  expect(await screen.findByText(/leaves this square uncoloured/)).toBeTruthy();
  expect(screen.getByText('18 min')).toBeTruthy();
});

test('results from before the homes rule are described as they were', async () => {
  const city = prepareCity(smallDataset(), { id: 'test', label: 'Test', types: ['groceries', 'park'], default: true });
  render(<Explorer city={city} />);
  expect(screen.getByText(/No colour means no street or path nearby/)).toBeTruthy();
  expect(screen.queryByText(/no homes/)).toBeNull();
  expect(spotAt(city, createLookup(city.dataset, smallStreets()), [0.0015, 0.0005])).toMatchObject({ awayFromHomes: false });
});

test('no wording assumes a city or a single area', () => {
  const words: string[] = [];
  const collect = (value: unknown): void => {
    if (typeof value === 'string') words.push(value);
    else if (typeof value === 'function') words.push(String(value));
    else if (value && typeof value === 'object') Object.values(value).forEach(collect);
  };
  collect(en);
  expect(words.filter((text) => /\bcity\b|only area/i.test(text))).toEqual([]);
});
