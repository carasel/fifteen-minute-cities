import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { buildArea } from './build-area.ts';
import { loadConfig } from './load-config.ts';

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url));

try {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { refresh: { type: 'boolean', default: false }, profile: { type: 'string' } },
  });
  const [areaId] = positionals;
  if (!areaId || positionals.length > 1)
    throw new Error('Say which area to build, for example: npm run build-area -- cardiff');

  const started = performance.now();
  const { dataset, report, path, bytes } = await buildArea(await loadConfig(here('../config')), areaId, {
    cacheFolder: here('../.cache'),
    dataFolder: here('../data'),
    refresh: values.refresh,
    profileId: values.profile,
    log: console.log,
  });

  console.log('\nPlaces counted');
  for (const [type, count] of Object.entries(report.counts)) console.log(`  ${type}: ${count}`);
  const list = (title: string, items: typeof report.unclear) => {
    if (items.length === 0) return;
    console.log(`\n${title}`);
    for (const item of items) console.log(`  ${item.type}: ${item.name ?? '(no name)'} https://www.openstreetmap.org/${item.place}`);
  };
  list('Not counted because it is unclear whether they qualify. Add a correction for each:', report.unclear);
  list('Not reachable from any street:', report.unreachable);
  console.log(`\n${dataset.cells.length} cells scored, ${report.awayFromHomes} left out as away from homes, ${report.unscoredCells} away from any street`);
  console.log(`Saved data/${path} (${(bytes / 1e6).toFixed(1)} MB) in ${((performance.now() - started) / 1000).toFixed(0)} seconds`);
} catch (error) {
  console.error(`\n${(error as Error).message}`);
  process.exitCode = 1;
}
