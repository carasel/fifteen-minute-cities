import type { Report } from '../core/calculate.ts';
import type { Area } from '../core/config.ts';
import { cellAt, type Dataset, parseDataset } from '../core/dataset.ts';

/** Reasons not to publish a dataset. An empty list means it is fine. */
export function findProblems(dataset: Dataset, report: Report, area: Area): string[] {
  const problems: string[] = [];
  try {
    parseDataset(dataset);
  } catch (error) {
    return [(error as Error).message];
  }
  if (dataset.cells.length === 0) problems.push('No part of the area could be scored.');
  dataset.types.forEach((type, i) => {
    if (!report.counts[type]) problems.push(`No places were found for "${type}".`);
    else if (!dataset.cells.some(([, , minutes]) => minutes[i] !== null))
      problems.push(`No part of the area can reach "${type}".`);
  });
  for (const check of area.checks) {
    const [column, row] = cellAt(dataset.grid, check.point);
    const cell = dataset.cells.find(([c, r]) => c === column && r === row);
    const minutes = cell?.[2][dataset.types.indexOf(check.type)];
    const { minMinutes = 0, maxMinutes = Infinity } = check;
    if (minutes === undefined) problems.push(`Known place "${check.name}" is not scored.`);
    else if ((minutes ?? Infinity) < minMinutes || (minutes ?? Infinity) > maxMinutes) {
      const wanted = [
        check.minMinutes !== undefined && `at least ${minMinutes}`,
        check.maxMinutes !== undefined && `at most ${maxMinutes}`,
      ];
      problems.push(
        `Known place "${check.name}" is ${minutes ?? 'over 60'} minutes from ${check.type}, but should be ${wanted.filter(Boolean).join(' and ')}.`,
      );
    }
  }
  return problems;
}
