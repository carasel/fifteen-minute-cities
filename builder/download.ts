import { createHash } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { AreaData } from '../core/calculate.ts';
import type { AmenityType, Area, Correction, Profile, TagRule } from '../core/config.ts';
import { MAX_MINUTES } from '../core/dataset.ts';
import { projectionAround } from '../core/geometry.ts';
import { metresPerSecond } from '../core/network.ts';
import { type OsmElement, osmRef, outlineOf } from '../core/osm.ts';

const ENDPOINT = 'https://overpass-api.de/api/interpreter';
const USER_AGENT = 'fifteen-minute-cities/0.1';
const DAY = 24 * 60 * 60 * 1000;
const RETRY_STATUS = new Set([429, 502, 503, 504]);

interface Reply {
  elements: OsmElement[];
  remark?: string;
  osm3s: { timestamp_osm_base: string };
}

export interface DownloadOptions {
  cacheFolder: string;
  /** Ignore saved downloads. */
  refresh?: boolean;
  fetch?: typeof globalThis.fetch;
  wait?: (milliseconds: number) => Promise<void>;
  log?: (message: string) => void;
}

const quote = (text: string) => `"${text.replace(/["\\]/g, '\\$&')}"`;
const escapeRegex = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** The searches needed to find every place that could count. The exact rules are applied later. */
export function amenitySelectors(types: readonly AmenityType[]): string[] {
  const wanted = new Map<string, Set<string>>();
  const add = (rule: TagRule) => {
    const [key, values] = Object.entries(rule)[0] as [string, string[]];
    const set = wanted.get(key) ?? new Set();
    for (const value of values) set.add(value);
    wanted.set(key, set);
  };
  for (const type of types) {
    type.categories.forEach(add);
    type.include.forEach((rule) => rule.tags && add(rule.tags));
  }
  return [...wanted].map(([key, values]) =>
    values.has('*')
      ? `nwr[${quote(key)}]`
      : // Allows for lists such as "convenience;alcohol".
        `nwr[${quote(key)}~${quote(`(^|;) *(${[...values].map(escapeRegex).join('|')}) *(;|$)`)}]`,
  );
}

/** Corrected places are fetched by number, as the point may be that their category is wrong. */
export function correctionSelectors(corrections: readonly Correction[]): string[] {
  const ids = new Map<string, Set<string>>();
  for (const { place } of corrections) {
    const [kind, number] = place.split('/') as [string, string];
    ids.set(kind, (ids.get(kind) ?? new Set()).add(number));
  }
  return [...ids].map(([kind, numbers]) => `${kind === 'relation' ? 'rel' : kind}(id:${[...numbers].sort().join(',')})`);
}

async function ask(query: string, options: DownloadOptions): Promise<Reply> {
  const { cacheFolder, refresh, fetch = globalThis.fetch, log = () => {} } = options;
  const wait = options.wait ?? ((ms) => new Promise((done) => setTimeout(done, ms)));
  const file = join(cacheFolder, `${createHash('sha256').update(query).digest('hex').slice(0, 24)}.json`);
  if (!refresh) {
    try {
      const saved = JSON.parse(await readFile(file, 'utf8')) as Reply;
      if (Date.now() - Date.parse(saved.osm3s.timestamp_osm_base) < DAY) {
        log('  using a download from the last day');
        return saved;
      }
    } catch {
      // Nothing usable is saved, so download it.
    }
  }
  let problem = '';
  for (let attempt = 1; attempt <= 4; attempt++) {
    if (attempt > 1) {
      log(`  ${problem}; trying again`);
      await wait(5000 * 2 ** (attempt - 2));
    }
    let response: Response;
    try {
      response = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'User-Agent': USER_AGENT, 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ data: query }),
        signal: AbortSignal.timeout(240_000),
      });
    } catch (error) {
      problem = `the map data service could not be reached (${(error as Error).message})`;
      continue;
    }
    if (!response.ok) {
      problem = `the map data service answered with error ${response.status}`;
      if (RETRY_STATUS.has(response.status)) continue;
      break;
    }
    let reply: Reply;
    try {
      reply = (await response.json()) as Reply;
    } catch {
      problem = 'the map data service sent an incomplete reply';
      continue;
    }
    // Overpass reports running out of time or memory in a remark, with partial results.
    if (reply.remark || !Array.isArray(reply.elements) || !reply.osm3s?.timestamp_osm_base) {
      problem = `the map data service sent an incomplete reply${reply.remark ? ` (${reply.remark})` : ''}`;
      continue;
    }
    await mkdir(cacheFolder, { recursive: true });
    await writeFile(`${file}.tmp`, JSON.stringify(reply));
    await rename(`${file}.tmp`, file);
    return reply;
  }
  throw new Error(`Download failed: ${problem}.`);
}

/** The area's extent plus everything a traveller could reach from its edge. */
export function searchBox(boundary: OsmElement, profile: Profile): [south: number, west: number, north: number, east: number] {
  const points = outlineOf(boundary).flat();
  if (points.length === 0) throw new Error('The area has no boundary in OpenStreetMap.');
  const lons = points.map((p) => p[0]);
  const lats = points.map((p) => p[1]);
  const [west, east] = [Math.min(...lons), Math.max(...lons)];
  const [south, north] = [Math.min(...lats), Math.max(...lats)];
  const reach = (MAX_MINUTES + 1) * 60 * metresPerSecond(profile);
  const [perLon, perLat] = projectionAround([(west + east) / 2, (south + north) / 2]).degreesPerMetre;
  const round = (value: number) => Number(value.toFixed(5));
  return [
    round(south - reach * perLat),
    round(west - reach * perLon),
    round(north + reach * perLat),
    round(east + reach * perLon),
  ];
}

export async function downloadArea(
  area: Area,
  types: readonly AmenityType[],
  corrections: readonly Correction[],
  profile: Profile,
  options: DownloadOptions,
): Promise<AreaData> {
  const log = options.log ?? (() => {});
  log('Downloading the boundary');
  const outline = await ask(`[out:json][timeout:60];rel(${area.osmRelation});out body geom;`, options);
  const boundary = outline.elements[0];
  if (!boundary) throw new Error(`OpenStreetMap has no area numbered ${area.osmRelation}.`);

  const settings = `[out:json][timeout:200][maxsize:1073741824][bbox:${searchBox(boundary, profile).join(',')}];`;
  const highways = [...profile.highways, ...profile.restrictedHighways].map(escapeRegex).join('|');
  log('Downloading streets and paths');
  const streets = await ask(`${settings}way["highway"~"^(${highways})$"];out body geom;`, options);
  log('Downloading amenities');
  const amenities = await ask(`${settings}(${[...amenitySelectors(types), ...correctionSelectors(corrections)].join(';')};);out body geom;`, options);

  if (streets.elements.length === 0) throw new Error('No streets were found, so nothing can be calculated.');
  const found = new Set(amenities.elements.map(osmRef));
  const gone = corrections.filter((c) => !found.has(c.place));
  if (gone.length > 0)
    log(`  these corrections match nothing in OpenStreetMap, so may be out of date: ${gone.map((c) => `${c.name} (${c.place})`).join(', ')}`);
  const dates = [outline, streets, amenities].map((reply) => reply.osm3s.timestamp_osm_base.slice(0, 10)).sort();
  return {
    boundary,
    streets: streets.elements,
    amenities: amenities.elements,
    // The oldest part decides the date, so it never looks fresher than it is.
    sourceDate: dates[0] as string,
  };
}
