import { copyFile, mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { type Dataset, type DatasetIndex, emptyIndex, packDataset, packStreets, parseIndex, type Streets } from '../core/dataset.ts';

/** Writes beside the target and then swaps, so a crash never leaves half a file. */
async function replaceFile(path: string, text: string) {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(`${path}.tmp`, text);
  await swap(`${path}.tmp`, path);
}

/**
 * Windows won't replace a file that another program has open, and the website
 * keeps these open while it runs. Try again shortly, then write into the file instead.
 */
async function swap(from: string, to: string, triesLeft = 5): Promise<void> {
  try {
    await rename(from, to);
  } catch (error) {
    const busy = ['EPERM', 'EACCES', 'EBUSY'].includes((error as NodeJS.ErrnoException).code ?? '');
    if (!busy) throw error;
    if (triesLeft === 0) {
      await copyFile(from, to);
      await rm(from);
      return;
    }
    await new Promise((done) => setTimeout(done, 100));
    await swap(from, to, triesLeft - 1);
  }
}

async function readIndex(path: string): Promise<DatasetIndex> {
  let text: string;
  try {
    text = await readFile(path, 'utf8');
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return emptyIndex();
    throw error;
  }
  return parseIndex(JSON.parse(text));
}

/**
 * Saves a checked dataset next to earlier ones and lists it in the index.
 * The index comes last, so nothing points to files that are not there. If a
 * rebuild stops between the two files, the map notices and uses only the dataset.
 */
export async function publish(dataset: Dataset, streets: Streets, folder: string): Promise<{ path: string; bytes: number }> {
  const indexFile = join(folder, 'index.json');
  const index = await readIndex(indexFile);
  const { area, profile, sourceDate } = dataset;
  const path = `${area.id}/${profile.id}/${sourceDate}.json`;
  const streetsPath = `${area.id}/${profile.id}/${sourceDate}.streets.json`;
  const text = JSON.stringify(packDataset(dataset));
  const streetsText = JSON.stringify(packStreets(streets, dataset.types.length));
  await replaceFile(join(folder, streetsPath), streetsText);
  await replaceFile(join(folder, path), text);
  const datasets = [
    ...index.datasets.filter((d) => d.path !== path),
    { area: area.id, profile: profile.id, sourceDate, path, streets: streetsPath, label: area.label, rules: dataset.rules.fingerprint },
  ].sort((a, b) => a.path.localeCompare(b.path));
  await replaceFile(indexFile, `${JSON.stringify({ ...index, datasets }, null, 2)}\n`);
  return { path, bytes: Buffer.byteLength(text) + Buffer.byteLength(streetsText) };
}
