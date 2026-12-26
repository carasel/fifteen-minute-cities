import type { LonLat } from '../../../core/config.ts';
import type { Dataset } from '../../../core/dataset.ts';
import { isInsideRings } from '../../../core/geometry.ts';

export interface Match {
  label: string;
  at: LonLat;
}
export type SearchResult = { kind: 'found'; matches: Match[] } | { kind: 'none' | 'outside' | 'unavailable' };

/** Finds places for some text. Throws if the service cannot answer. */
export type Provider = (text: string, near: Bounds) => Promise<Match[]>;
export type Bounds = [west: number, south: number, east: number, north: number];

const POSTCODE = /^([a-z]{1,2}\d[a-z\d]?)(\d[a-z]{2})$/i;

/** Tidies a full UK postcode, or returns null if the text isn't one. */
export function tidyPostcode(text: string): string | null {
  const parts = POSTCODE.exec(text.replace(/\s+/g, ''));
  return parts ? `${parts[1]} ${parts[2]}`.toUpperCase() : null;
}

const get = (url: string) => fetch(url, { signal: AbortSignal.timeout(10_000) });

export const postcodes: Provider = async (postcode) => {
  const response = await get(`https://api.postcodes.io/postcodes/${encodeURIComponent(postcode)}`);
  if (response.status === 404) return [];
  if (!response.ok) throw new Error(`postcodes.io answered ${response.status}`);
  const { result } = (await response.json()) as { result: { postcode: string; longitude: number | null; latitude: number | null } };
  return result.longitude === null || result.latitude === null
    ? []
    : [{ label: result.postcode, at: [result.longitude, result.latitude] }];
};

/**
 * Nominatim's policy (operations.osmfoundation.org/policies/nominatim) allows at
 * most one request a second across ALL visitors, and forbids search-as-you-type.
 * This spaces out one visitor's requests. Review the provider before public launch.
 */
const SPACING = 1100;
let nextSlot = 0;

export const addresses: Provider = async (text, near) => {
  const now = Date.now();
  const slot = Math.max(now, nextSlot);
  nextSlot = slot + SPACING;
  if (slot > now) await new Promise((done) => setTimeout(done, slot - now));
  const query = new URLSearchParams({ q: text, format: 'jsonv2', limit: '8', viewbox: near.join(',') });
  const response = await get(`https://nominatim.openstreetmap.org/search?${query}`);
  if (!response.ok) throw new Error(`Nominatim answered ${response.status}`);
  const found = (await response.json()) as { display_name: string; lon: string; lat: string }[];
  return found.map((place) => ({ label: place.display_name, at: [Number(place.lon), Number(place.lat)] }));
};

export function createSearch(area: Dataset['area'], providers = { postcodes, addresses }) {
  const points = area.boundary.flat();
  const lons = points.map((p) => p[0]);
  const lats = points.map((p) => p[1]);
  const near: Bounds = [Math.min(...lons), Math.min(...lats), Math.max(...lons), Math.max(...lats)];
  const remembered = new Map<string, SearchResult>();

  return async (raw: string): Promise<SearchResult> => {
    const postcode = tidyPostcode(raw);
    const text = postcode ?? raw.trim().replace(/\s+/g, ' ');
    if (!text) return { kind: 'none' };
    const known = remembered.get(text.toLowerCase());
    if (known) return known;
    let all: Match[];
    try {
      all = await (postcode ? providers.postcodes : providers.addresses)(text, near);
    } catch {
      return { kind: 'unavailable' }; // Not remembered, so that trying again works.
    }
    const inside = all
      .filter((match) => isInsideRings(match.at, area.boundary))
      .filter((match, i, list) => list.findIndex((other) => other.label === match.label) === i);
    const result: SearchResult =
      inside.length > 0 ? { kind: 'found', matches: inside } : { kind: all.length > 0 ? 'outside' : 'none' };
    remembered.set(text.toLowerCase(), result);
    return result;
  };
}
