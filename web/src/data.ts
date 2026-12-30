import type { AmenitySet, LonLat } from '../../core/config.ts';
import { amenitySetSchema } from '../../core/config.ts';
import { type Cell, cellAt, type Dataset, type DatasetIndex, latestOfEach, parseDataset, parseIndex, parseStreets, type Streets } from '../../core/dataset.ts';
import { isInsideRings } from '../../core/geometry.ts';
import type { Minutes } from '../../core/scoring.ts';
import type { SpotLookup } from '../../core/streets.ts';
import { fetchOrSaved, keepOnly } from './saved.ts';
import rawSets from '../../config/amenity-sets.json';

/** One area's dataset, and how the active set of amenities reads it. */
export interface City {
  dataset: Dataset;
  set: AmenitySet;
  /** Where each amenity type of the active set sits in the dataset's lists. */
  columns: number[];
  /** Fetches street-level times, which arrive after the overview. Missing for datasets without them. */
  loadStreets?: (signal: AbortSignal) => Promise<Streets>;
}

export function prepareCity(dataset: Dataset, set: AmenitySet): City {
  const columns = set.types.map((type) => dataset.types.indexOf(type));
  const missing = set.types.filter((_, i) => columns[i] === -1);
  if (missing.length > 0) throw new Error(`The dataset has no times for: ${missing.join(', ')}.`);
  return { dataset, set, columns };
}

export const defaultSet = (): AmenitySet => {
  const sets = rawSets.map((set) => amenitySetSchema.parse(set));
  return sets.find((set) => set.default) as AmenitySet;
};

const addressOf = (path: string) => `${import.meta.env.BASE_URL}${path}`;
const read = async (path: string, signal?: AbortSignal): Promise<unknown> => (await fetchOrSaved(addressOf(path), signal)).json();

/** The newest results for one area, as listed in the index. */
export type AreaEntry = DatasetIndex['datasets'][number];

/** Every area that has results. */
export async function loadAreas(profile: string, signal?: AbortSignal): Promise<AreaEntry[]> {
  const areas = latestOfEach(parseIndex(await read('index.json', signal)), profile);
  void keepOnly(['index.json', ...areas.flatMap(({ path, streets }) => (streets ? [path, streets] : [path]))].map(addressOf));
  return areas;
}

/** Results can only be compared if every area is known to have been built with the same rules. */
export const canCompare = (areas: readonly AreaEntry[]) =>
  areas.length < 2 || (areas[0]?.rules !== undefined && areas.every((area) => area.rules === areas[0]?.rules));

/** Which other area a spot outside this one is in, if any. */
export const otherAreaAt = (areas: readonly AreaEntry[], { area }: Dataset, at: LonLat): string | null =>
  isInsideRings(at, area.boundary)
    ? null
    : (areas.find((entry) => entry.area !== area.id && entry.outline && isInsideRings(at, entry.outline))?.area ?? null);

export async function loadCity({ path, streets }: AreaEntry, signal?: AbortSignal): Promise<City> {
  const city = prepareCity(parseDataset(await read(path, signal)), defaultSet());
  let loaded: Streets | undefined;
  if (streets) city.loadStreets = async (stop) => (loaded ??= parseStreets(await read(streets, stop), city.dataset));
  return city;
}

export const timesIn = (city: City, cell: Cell): Minutes[] => city.columns.map((i) => cell[2][i] ?? null);

export type Spot =
  | {
      kind: 'scored';
      at: LonLat;
      times: Minutes[];
      places: (Dataset['places'][number] | null)[];
      /** The street the times are for, or null if they are typical of the square. */
      street: { name: string | null } | null;
      /** True if the map leaves this square uncoloured, because no one seems to live nearby. */
      awayFromHomes: boolean;
    }
  | { kind: 'not-scored' | 'outside'; at: LonLat };

export function spotAt({ dataset, columns }: City, lookUp: SpotLookup, at: LonLat): Spot {
  const found = lookUp(at);
  if (typeof found === 'string') return { kind: found, at };
  const places = columns.map((i) => {
    const place = found.nearest[i];
    return place === null || place === undefined ? null : (dataset.places[place] ?? null);
  });
  const [column, row] = cellAt(dataset.grid, at);
  const awayFromHomes = dataset.rules.homes !== undefined && !dataset.cells.some((cell) => cell[0] === column && cell[1] === row);
  return { kind: 'scored', at, times: columns.map((i) => found.minutes[i] ?? null), places, street: found.street, awayFromHomes };
}

/** The nearest place of one type, ready to mark on the map. */
export interface NearbyPlace {
  type: string;
  icon: string | undefined;
  place: Dataset['places'][number];
  minutes: number;
}

export function nearbyPlaces({ dataset, set }: City, spot: Spot | null): NearbyPlace[] {
  if (spot?.kind !== 'scored') return [];
  return set.types.flatMap((type, i) => {
    const [place, minutes] = [spot.places[i], spot.times[i]];
    if (!place || minutes === null || minutes === undefined) return [];
    return [{ type, icon: dataset.rules.types.find((t) => t.id === type)?.icon, place, minutes }];
  });
}
