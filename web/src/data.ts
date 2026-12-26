import type { AmenitySet, LonLat } from '../../core/config.ts';
import { amenitySetSchema } from '../../core/config.ts';
import { type Cell, cellAt, type Dataset, latestDataset, parseDataset, parseIndex } from '../../core/dataset.ts';
import { isInsideRings } from '../../core/geometry.ts';
import type { Minutes } from '../../core/scoring.ts';
import rawSets from '../../config/amenity-sets.json';

/** A dataset together with quick ways to look things up in it. */
export interface City {
  dataset: Dataset;
  set: AmenitySet;
  /** Where each amenity type of the active set sits in the dataset's lists. */
  columns: number[];
  cells: Map<string, Cell>;
}

const key = (column: number, row: number) => `${column},${row}`;

export function prepareCity(dataset: Dataset, set: AmenitySet): City {
  const columns = set.types.map((type) => dataset.types.indexOf(type));
  const missing = set.types.filter((_, i) => columns[i] === -1);
  if (missing.length > 0) throw new Error(`The dataset has no times for: ${missing.join(', ')}.`);
  return { dataset, set, columns, cells: new Map(dataset.cells.map((cell) => [key(cell[0], cell[1]), cell])) };
}

export const defaultSet = (): AmenitySet => {
  const sets = rawSets.map((set) => amenitySetSchema.parse(set));
  return sets.find((set) => set.default) as AmenitySet;
};

export async function loadCity(area: string, profile: string, signal?: AbortSignal): Promise<City> {
  const read = async (path: string): Promise<unknown> => {
    const response = await fetch(`${import.meta.env.BASE_URL}${path}`, { signal });
    if (!response.ok) throw new Error(`${path} could not be loaded (${response.status}).`);
    return response.json();
  };
  const entry = latestDataset(parseIndex(await read('index.json')), area, profile);
  if (!entry) throw new Error(`There are no results for ${area} yet.`);
  return prepareCity(parseDataset(await read(entry.path)), defaultSet());
}

export const timesIn = (city: City, cell: Cell): Minutes[] => city.columns.map((i) => cell[2][i] ?? null);

export type Spot =
  | { kind: 'scored'; at: LonLat; times: Minutes[]; places: (Dataset['places'][number] | null)[] }
  | { kind: 'not-scored' | 'outside'; at: LonLat };

export function lookUp(city: City, at: LonLat): Spot {
  const { dataset, columns, cells } = city;
  const cell = cells.get(key(...cellAt(dataset.grid, at)));
  if (!cell) return { kind: isInsideRings(at, dataset.area.boundary) ? 'not-scored' : 'outside', at };
  const places = columns.map((i) => {
    const place = cell[3][i];
    return place === null || place === undefined ? null : (dataset.places[place] ?? null);
  });
  return { kind: 'scored', at, times: timesIn(city, cell), places };
}
