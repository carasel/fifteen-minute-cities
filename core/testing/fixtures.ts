import type { Dataset } from '../dataset.ts';
import type { OsmElement } from '../osm.ts';

/** Metres to degrees near 0,0, where a degree is the same size in both directions. */
export const deg = (metres: number) => metres / 111_195.08;

let nextId = 1;
export const way = (
  points: [x: number, y: number][],
  tags: Record<string, string>,
  nodes = points.map(() => nextId++),
): OsmElement => ({
  type: 'way',
  id: nextId++,
  tags,
  nodes,
  geometry: points.map(([x, y]) => ({ lon: deg(x), lat: deg(y) })),
});

export const node = (x: number, y: number, tags: Record<string, string>, id = nextId++): OsmElement => ({
  type: 'node',
  id,
  lon: deg(x),
  lat: deg(y),
  tags,
});

/** A square area boundary, as OSM would describe it. */
export const squareBoundary = (x0: number, y0: number, x1: number, y1: number): OsmElement => ({
  type: 'relation',
  id: 1,
  tags: {},
  members: [
    {
      type: 'way',
      role: 'outer',
      geometry: ([[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]] as const).map(([x, y]) => ({ lon: deg(x), lat: deg(y) })),
    },
  ],
});

/** Two cells side by side. The first is well served and the second is not. */
export const smallDataset = (): Dataset => ({
  formatVersion: 1,
  area: { id: 'testville', label: 'Testville', boundary: [[[0, 0], [0.003, 0], [0.003, 0.001], [0, 0.001], [0, 0]]] },
  profile: { id: 'walk-average', label: 'Average walking pace', speedKmh: 4.8 },
  sourceDate: '2026-12-26',
  buildDate: '2026-12-27',
  sources: [{ name: 'OpenStreetMap', url: 'https://www.openstreetmap.org/copyright' }],
  attribution: '© OpenStreetMap contributors',
  rules: {
    fingerprint: 'abc',
    types: [
      { id: 'groceries', label: 'Groceries', categories: [{ shop: ['convenience'] }], include: [], exclude: [] },
      { id: 'park', label: 'Park', categories: [{ leisure: ['park'] }], include: [], exclude: [] },
    ],
    corrections: [],
  },
  grid: { shape: 'square', sizeMetres: 100, origin: [0.0005, 0.0005], step: [0.001, 0.001] },
  types: ['groceries', 'park'],
  places: [
    { osm: 'node/1', name: 'Corner Shop', at: [0.0004, 0.0004] },
    { osm: 'way/2', name: null, at: [0.0006, 0.0006] },
  ],
  cells: [
    [0, 0, [3, 15], [0, 1]],
    [1, 0, [18, null], [0, null]],
  ],
});
