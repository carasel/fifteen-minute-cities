import { calculateArea, type Report } from '../core/calculate.ts';
import type { Config } from '../core/config.ts';
import type { Dataset, Streets } from '../core/dataset.ts';
import { findProblems } from './checks.ts';
import { downloadArea, type DownloadOptions } from './download.ts';
import { fingerprint } from './load-config.ts';
import { publish } from './publish.ts';

export interface BuildOptions extends DownloadOptions {
  dataFolder: string;
  profileId?: string;
}

export async function buildArea(
  config: Config,
  areaId: string,
  options: BuildOptions,
): Promise<{ dataset: Dataset; streets: Streets; report: Report; path: string; bytes: number }> {
  const log = options.log ?? (() => {});
  const area = config.areas.find((a) => a.id === areaId);
  if (!area) throw new Error(`Unknown area "${areaId}". Choose from: ${config.areas.map((a) => a.id).join(', ')}.`);
  const profile = options.profileId ? config.profiles.find((p) => p.id === options.profileId) : config.profiles[0];
  if (!profile)
    throw new Error(`Unknown profile "${options.profileId}". Choose from: ${config.profiles.map((p) => p.id).join(', ')}.`);

  const corrections = config.corrections[area.id] ?? [];
  const data = await downloadArea(area, config.types, corrections, profile, options);
  log('Calculating travel times');
  const now = new Date().toISOString();
  const { dataset, streets, report } = calculateArea(data, config, area, profile, {
    buildDate: now.slice(0, 10),
    buildId: now,
    rulesFingerprint: fingerprint(config.types, corrections, profile),
  });
  const problems = findProblems(dataset, streets, report, area);
  if (problems.length > 0)
    throw new Error(`The results failed their checks, so nothing was published:\n- ${problems.join('\n- ')}`);
  return { dataset, streets, report, ...(await publish(dataset, streets, options.dataFolder)) };
}
