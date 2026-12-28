import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { LonLat } from '../../core/config.ts';
import type { Streets } from '../../core/dataset.ts';
import { createLookup } from '../../core/streets.ts';
import { smallDataset, smallStreets } from '../../core/testing/fixtures.ts';
import { App, Explorer } from './App.tsx';
import { type City, defaultSet, type NearbyPlace, prepareCity, spotAt } from './data.ts';
import type { MapProblem } from './map/MapView.tsx';
import { en, type Text } from './text/en.ts';
import { TextContext } from './text/index.ts';

/** jsdom cannot draw maps, so stand in a list of what the map was told, and show the open label. */
const map = vi.hoisted(() => ({ props: {} as Record<string, unknown> }));
vi.mock('./map/MapView.tsx', () => ({
  MapView: (props: Record<string, unknown>) => {
    map.props = props;
    return props['label'] as ReactNode;
  },
}));
const pick = (at: LonLat) => (map.props['onSelect'] as (at: LonLat) => void)(at);

const city = (): City => prepareCity(smallDataset(), { id: 'test', label: 'Test', types: ['groceries', 'park'], default: true });
const GOOD: LonLat = [0.0005, 0.0005];
const POOR: LonLat = [0.0015, 0.0005];
const UNSCORED: LonLat = [0.0025, 0.0005];
const OUTSIDE: LonLat = [1, 1];

beforeEach(() => {
  HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  HTMLDialogElement.prototype.close = function () { this.open = false; };
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
const slide = (minutes: number) => {
  fireEvent.change(screen.getByRole('slider'), { target: { value: String(minutes) } });
};

test('looks up scored, unscored and outside spots', () => {
  const look = (at: LonLat) => spotAt(city(), createLookup(smallDataset(), null), at);
  expect(look(GOOD)).toMatchObject({ kind: 'scored', times: [3, 15], street: null });
  expect(look(UNSCORED).kind).toBe('not-scored');
  expect(look(OUTSIDE).kind).toBe('outside');
});

test('the default set is the agreed everyday eight', () => {
  expect(defaultSet().types).toHaveLength(8);
});

test('refuses a set the dataset has no times for', () => {
  expect(() => prepareCity(smallDataset(), defaultSet())).toThrow('primary-school');
});

test('opens on places in reach at 15 minutes', () => {
  render(<Explorer city={city()} />);
  expect(map.props).toMatchObject({ kind: 'reach', limit: 15 });
  expect(screen.getByText('15 minutes')).toBeTruthy();
});

test('changing the time updates the map, legend and open details together, but not closeness', async () => {
  render(<Explorer city={city()} />);
  await waitFor(() => pick(GOOD));
  expect(await screen.findByText('2 of 2')).toBeTruthy();
  const closeness = screen.getByText(/out of 100/).textContent;
  slide(14);
  expect(screen.getByText('1 of 2')).toBeTruthy();
  expect(screen.getByText('Types of place within 14 minutes')).toBeTruthy();
  expect(map.props['limit']).toBe(14);
  expect(screen.getByText(/out of 100/).textContent).toBe(closeness);
});

test('the slider covers every whole minute from 5 to 60', () => {
  render(<Explorer city={city()} />);
  expect(screen.getByRole('slider')).toMatchObject({ min: '5', max: '60', step: '1' });
});

test('the legend explains what no colour means', () => {
  render(<Explorer city={city()} />);
  expect(within(document.querySelector('.legend') as HTMLElement).getByText('No street nearby')).toBeTruthy();
});

test('switching score changes the map and legend', async () => {
  render(<Explorer city={city()} />);
  await userEvent.click(screen.getByRole('radio', { name: 'Closeness' }));
  expect(map.props['kind']).toBe('closeness');
  expect(screen.getByText('Closeness score')).toBeTruthy();
});

test('details name each place and say whether it is in reach', async () => {
  render(<Explorer city={city()} />);
  await waitFor(() => pick(POOR));
  await screen.findByText('18 min');
  const [shop, park] = within(document.querySelector('.places') as HTMLElement).getAllByRole('listitem');
  expect(shop!.textContent).toContain('18 min');
  expect(within(shop!).getByRole('img').getAttribute('aria-label')).toBe('Out of reach');
  expect(park!.textContent).toContain('Over 60 min');
  expect(screen.getByText(/as it was on 26 December 2026/)).toBeTruthy();
});

test('marks the nearest places of the selected spot only', async () => {
  render(<Explorer city={city()} />);
  const marked = () => (map.props['nearby'] as NearbyPlace[]).map((it) => [it.type, it.minutes]);
  expect(marked()).toEqual([]);
  await waitFor(() => pick(GOOD));
  await waitFor(() => expect(marked()).toEqual([['groceries', 3], ['park', 15]]));
  await waitFor(() => pick(POOR));
  await waitFor(() => expect(marked()).toEqual([['groceries', 18]]));
  await userEvent.click(screen.getByRole('button', { name: 'Close details' }));
  expect(marked()).toEqual([]);
});

test('a place in the list opens its label by keyboard, and focus returns when it closes', async () => {
  render(<Explorer city={city()} />);
  await waitFor(() => pick(GOOD));
  const button = await screen.findByRole('button', { name: 'Show Corner Shop on the map' });
  button.focus();
  await userEvent.keyboard('{Enter}');
  const label = screen.getByRole('dialog', { name: 'Corner Shop' });
  expect(document.activeElement).toBe(label);
  for (const words of ['Groceries', '1 High Street, CF10 1AA', '3 minutes’ walk']) expect(label.textContent).toContain(words);
  expect(within(label).getByRole('link').getAttribute('href')).toBe('https://www.openstreetmap.org/node/1');
  expect(map.props).toMatchObject({ selected: GOOD, open: { type: 'groceries', fit: true } });
  await userEvent.keyboard('{Escape}');
  expect(screen.queryByRole('dialog', { name: 'Corner Shop' })).toBeNull();
  expect(document.activeElement).toBe(button);
});

test('an icon opens its label without moving the map or the spot, and a missing address is left out', async () => {
  render(<Explorer city={city()} />);
  await waitFor(() => pick(GOOD));
  await screen.findByText('2 of 2');
  await waitFor(() => (map.props['onOpen'] as (type: string) => void)('park'));
  const label = await screen.findByRole('dialog', { name: 'Name not recorded' });
  expect(map.props).toMatchObject({ selected: GOOD, open: { type: 'park', fit: false } });
  expect(label.querySelectorAll('p')).toHaveLength(2);
  await waitFor(() => pick(POOR));
  await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Name not recorded' })).toBeNull());
});

test('without a map, places in the list link to OpenStreetMap instead', async () => {
  render(<Explorer city={city()} />);
  await waitFor(() => pick(GOOD));
  await waitFor(() => (map.props['onProblem'] as (problem: MapProblem) => void)('map'));
  expect((await screen.findByRole('link', { name: 'Corner Shop on OpenStreetMap' })).getAttribute('href')).toContain('node/1');
});

test('uses the square until street times arrive, then names the street', async () => {
  let arrive = (() => {}) as (streets: Streets) => void;
  const waiting = { ...city(), loadStreets: () => new Promise<Streets>((done) => (arrive = done)) };
  render(<Explorer city={waiting} />);
  await waitFor(() => pick(GOOD));
  expect(await screen.findByText(/typical for the 100-metre square/)).toBeTruthy();
  expect(screen.getByText('3 min')).toBeTruthy();
  arrive(smallStreets());
  expect(await screen.findByText('Walking from High Street')).toBeTruthy();
  expect(screen.getByText('2 min')).toBeTruthy();
});

test('keeps working from squares if street times fail to load', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  render(<Explorer city={{ ...city(), loadStreets: () => Promise.reject(new Error('offline')) }} />);
  await waitFor(() => pick(GOOD));
  expect(await screen.findByText(/typical for the 100-metre square/)).toBeTruthy();
  expect(screen.getByText('2 of 2')).toBeTruthy();
});

test('spots without a score are explained, never shown as zero', async () => {
  render(<Explorer city={city()} />);
  await waitFor(() => pick(UNSCORED));
  expect(await screen.findByText(/no public street or path/)).toBeTruthy();
  await waitFor(() => pick(OUTSIDE));
  expect(await screen.findByText(/outside Testville, so/)).toBeTruthy();
  expect(screen.queryByText(/of 2$/)).toBeNull();
});

test('sends nothing while typing, then finds a postcode by keyboard alone', async () => {
  const fetch = vi.fn(async () => Response.json({ result: { postcode: 'CF10 1EP', longitude: GOOD[0], latitude: GOOD[1] } }));
  vi.stubGlobal('fetch', fetch);
  render(<Explorer city={city()} />);
  await userEvent.tab();
  await userEvent.keyboard('cf101ep');
  expect(fetch).not.toHaveBeenCalled();
  await userEvent.keyboard('{Enter}');
  expect(await screen.findByText('2 of 2')).toBeTruthy();
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(map.props['selected']).toEqual(GOOD);
});

test('explains what a search sends before anything can be sent', async () => {
  const fetch = vi.fn();
  vi.stubGlobal('fetch', fetch);
  render(<Explorer city={city()} />);
  expect(screen.queryByText(/outside services/)).toBeNull();
  await userEvent.tab();
  expect(screen.getByText(/outside services/)).toBeTruthy();
  await userEvent.tab(); // The search button.
  await userEvent.tab();
  await userEvent.keyboard('{Enter}');
  expect(screen.getByText(/postcodes.io or OpenStreetMap’s Nominatim/)).toBeTruthy();
  expect(fetch).not.toHaveBeenCalled();
});

test('selecting on the map clears the last search, and sends nothing', async () => {
  const fetch = vi.fn(async () => Response.json({ result: { postcode: 'CF10 1EP', longitude: GOOD[0], latitude: GOOD[1] } }));
  vi.stubGlobal('fetch', fetch);
  render(<Explorer city={city()} />);
  await userEvent.type(screen.getByRole('searchbox'), 'cf10 1ep{Enter}');
  expect(await screen.findByText('CF10 1EP')).toBeTruthy();
  await waitFor(() => pick(POOR));
  await waitFor(() => expect(screen.queryByText('CF10 1EP')).toBeNull());
  expect(screen.getByRole<HTMLInputElement>('searchbox').value).toBe('');
  expect(screen.queryByText(/outside services/)).toBeNull();
  expect(map.props['selected']).toEqual(POOR);
  expect(fetch).toHaveBeenCalledTimes(1);
});

test('a slow search does not replace a spot selected since', async () => {
  let answer = (() => {}) as (response: Response) => void;
  vi.stubGlobal('fetch', () => new Promise<Response>((done) => (answer = done)));
  render(<Explorer city={city()} />);
  await userEvent.type(screen.getByRole('searchbox'), 'cf10 1ep{Enter}');
  await waitFor(() => pick(POOR));
  await screen.findByText('18 min');
  answer(Response.json({ result: { postcode: 'CF10 1EP', longitude: GOOD[0], latitude: GOOD[1] } }));
  await new Promise((done) => setTimeout(done, 50));
  expect(map.props['selected']).toEqual(POOR);
  expect(screen.queryByText('CF10 1EP')).toBeNull();
});

test('offers a choice of several addresses', async () => {
  const place = (display_name: string, [lon, lat]: LonLat) => ({ display_name, lon: String(lon), lat: String(lat) });
  vi.stubGlobal('fetch', async () => Response.json([place('One Road', GOOD), place('Two Road', POOR)]));
  render(<Explorer city={city()} />);
  await userEvent.type(screen.getByRole('searchbox'), 'road{Enter}');
  await userEvent.click(await screen.findByRole('button', { name: 'Two Road' }));
  expect(map.props['selected']).toEqual(POOR);
});

test('a failed search is explained and the map carries on', async () => {
  vi.stubGlobal('fetch', async () => Promise.reject(new Error('offline')));
  render(<Explorer city={city()} />);
  await userEvent.type(screen.getByRole('searchbox'), 'cf10 1ep{Enter}');
  expect(await screen.findByText(/Search isn’t available/)).toBeTruthy();
  await waitFor(() => pick(GOOD));
  expect(await screen.findByText('2 of 2')).toBeTruthy();
});

test('says when the background map or the whole map is missing', async () => {
  render(<Explorer city={city()} />);
  const report = map.props['onProblem'] as (problem: MapProblem) => void;
  await waitFor(() => report('background'));
  expect((await screen.findByRole('alert')).textContent).toContain('results and search still work');
});

test('explains results that cannot be loaded or read', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.stubGlobal('fetch', async () => new Response('', { status: 500 }));
  render(<App />);
  expect((await screen.findByRole('alert')).textContent).toContain('Check your connection');
  cleanup();
  vi.stubGlobal('fetch', async () => Response.json({ formatVersion: 99, datasets: [] }));
  render(<App />);
  expect((await screen.findByRole('alert')).textContent).toContain('out of date');
});

test('the method covers every point it must', async () => {
  render(<Explorer city={city()} />);
  await userEvent.click(screen.getByRole('button', { name: 'How this works' }));
  const words = screen.getByRole('dialog').textContent!;
  for (const point of ['4.8 km/h', 'Any supermarket', 'Public parks', 'Places in reach counts', 'Closeness runs from 0 to 100', 'Hills are ignored'])
    expect(words).toContain(point);
});

test('another language replaces every word of the interface', async () => {
  const translate = (value: unknown): unknown =>
    typeof value === 'string' ? `§${value}§`
      : typeof value === 'function' ? (...args: unknown[]) => `§${(value as (...a: unknown[]) => string)(...args)}§`
      : Array.isArray(value) ? value.map(translate)
      : Object.fromEntries(Object.entries(value as object).map(([k, v]) => [k, translate(v)]));
  render(
    <TextContext.Provider value={translate(en) as Text}>
      <Explorer
        city={{ ...city(), dataset: { ...smallDataset(), area: { ...smallDataset().area, id: 'cardiff' } } }}
        areas={['cardiff', 'vale-of-glamorgan'].map((area) => ({ area, profile: 'walk', sourceDate: '2026-12-28', path: '' }))}
        chosen="vale-of-glamorgan"
        failed="vale-of-glamorgan"
      />
    </TextContext.Provider>,
  );
  await waitFor(() => pick(GOOD));
  await screen.findByText(/§2 of 2§/);
  await userEvent.click(screen.getByRole('button', { name: /Corner Shop/ }));
  await userEvent.click(screen.getByRole('searchbox'));
  await userEvent.click(screen.getByRole('button', { name: '§Details§' }));
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const untranslated: string[] = [];
  while (walker.nextNode()) {
    const words = walker.currentNode.textContent!.trim();
    if (/\p{L}/u.test(words) && !words.includes('§') && !['Corner Shop', '1 High Street, CF10 1AA'].includes(words)) untranslated.push(words);
  }
  for (const element of document.querySelectorAll('[aria-label],[placeholder],[aria-valuetext]'))
    for (const name of ['aria-label', 'placeholder', 'aria-valuetext']) {
      const words = element.getAttribute(name);
      if (words && !words.includes('§') && words !== 'Corner Shop') untranslated.push(words);
    }
  expect(untranslated).toEqual([]);
});
