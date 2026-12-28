import { createHash } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { allCorrections, type Config, parseConfig, type Profile } from '../core/config.ts';

const readJson = async (path: string): Promise<unknown> => {
  const text = await readFile(path, 'utf8');
  try {
    return JSON.parse(text);
  } catch (error) {
    throw new Error(`${path} is not valid JSON: ${(error as Error).message}`);
  }
};

const jsonFiles = async (folder: string) => (await readdir(folder)).filter((f) => f.endsWith('.json')).sort();

export async function loadConfig(folder: string): Promise<Config> {
  const areas = await jsonFiles(join(folder, 'areas'));
  const corrections = await jsonFiles(join(folder, 'corrections'));
  return parseConfig({
    types: await readJson(join(folder, 'amenity-types.json')),
    sets: await readJson(join(folder, 'amenity-sets.json')),
    profiles: await readJson(join(folder, 'profiles.json')),
    homes: await readJson(join(folder, 'homes.json')),
    areas: await Promise.all(areas.map((file) => readJson(join(folder, 'areas', file)))),
    corrections: Object.fromEntries(
      await Promise.all(
        corrections.map(async (file) => [basename(file, '.json'), await readJson(join(folder, 'corrections', file))]),
      ),
    ),
  });
}

/** Changes whenever anything that affects the results changes. It is the same for every area, so areas can be compared. */
export const fingerprint = (config: Pick<Config, 'types' | 'corrections' | 'homes'>, profile: Profile) =>
  createHash('sha256').update(JSON.stringify([config.types, allCorrections(config), profile, config.homes])).digest('hex').slice(0, 16);
