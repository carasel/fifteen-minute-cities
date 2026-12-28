import type { AmenitySet, LonLat } from '../../core/config.ts';
import { amenitySetSchema } from '../../core/config.ts';
import { type Cell, type Dataset, latestDataset, parseDataset, parseIndex, parseStreets, type Streets } from '../../core/dataset.ts';
import type { Minutes } from '../../core/scoring.ts';
import type { SpotLookup } from '../../core/streets.ts';
import rawSets from '../../config/amenity-sets.json';

/** A dataset, and how the active set of amenities reads it. */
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

async function read(path: string, signal?: AbortSignal): Promise<unknown> {
  const response = await fetch(`${import.meta.env.BASE_URL}${path}`, { signal });
  if (!response.ok) throw new Error(`${path} could not be loaded (${response.status}).`);
  return response.json();
}

export async function loadCity(area: string, profile: string, signal?: AbortSignal): Promise<City> {
  const entry = latestDataset(parseIndex(await read('index.json', signal)), area, profile);
  if (!entry) throw new Error(`There are no results for ${area} yet.`);
  const city = prepareCity(parseDataset(await read(entry.path, signal)), defaultSet());
  const { streets } = entry;
  if (streets) city.loadStreets = async (stop) => parseStreets(await read(streets, stop), city.dataset);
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
    }
  | { kind: 'not-scored' | 'outside'; at: LonLat };

export function spotAt({ dataset, columns }: City, lookUp: SpotLookup, at: LonLat): Spot {
  const found = lookUp(at);
  if (typeof found === 'string') return { kind: found, at };
  const places = columns.map((i) => {
    const place = found.nearest[i];
    return place === null || place === undefined ? null : (dataset.places[place] ?? null);
  });
  return { kind: 'scored', at, times: columns.map((i) => found.minutes[i] ?? null), places, street: found.street };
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
