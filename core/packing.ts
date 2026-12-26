/**
 * Neighbouring squares and street points usually have the same times and places,
 * so files store each type's values as runs: [value, how many times, value, ...].
 * This makes them several times smaller than one entry per square.
 */
export type Entry = [x: number, y: number, minutes: (number | null)[], nearest: (number | null)[]];

export interface PackedTimes {
  /** One list of runs for each amenity type. */
  minutes: (number | null)[][];
  nearest: (number | null)[][];
}

function toRuns(values: Iterable<number | null>): (number | null)[] {
  const runs: (number | null)[] = [];
  let count = 0;
  let current: number | null | undefined;
  for (const value of values) {
    if (value === current) count++;
    else {
      if (current !== undefined) runs.push(current, count);
      current = value;
      count = 1;
    }
  }
  if (current !== undefined) runs.push(current, count);
  return runs;
}

function* fromRuns(runs: readonly (number | null)[]): Generator<number | null, undefined> {
  for (let i = 0; i < runs.length; i += 2) for (let n = runs[i + 1] ?? 0; n > 0; n--) yield runs[i] as number | null;
}

export function packTimes(entries: readonly Entry[], types: number): PackedTimes {
  const column = (part: 2 | 3, type: number) => toRuns(entries.map((entry) => entry[part][type] as number | null));
  const each = Array.from({ length: types }, (_, type) => type);
  return { minutes: each.map((type) => column(2, type)), nearest: each.map((type) => column(3, type)) };
}

/** Puts times back beside their positions. Returns null if the numbers don't line up. */
export function unpackTimes(positions: readonly (readonly [number, number])[], packed: PackedTimes, types: number): Entry[] | null {
  if (packed.minutes.length !== types || packed.nearest.length !== types) return null;
  const readers = [packed.minutes, packed.nearest].map((lists) => lists.map(fromRuns)) as [
    Generator<number | null, undefined>[],
    Generator<number | null, undefined>[],
  ];
  const next = (reader: Generator<number | null, undefined>) => reader.next().value;
  const entries: Entry[] = [];
  let last: Entry | undefined;
  for (const [x, y] of positions) {
    let minutes = readers[0].map(next);
    let nearest = readers[1].map(next);
    if ([...minutes, ...nearest].includes(undefined)) return null;
    // Neighbours with the same results share one list, which saves memory on phones.
    if (last && last[2].every((m, i) => m === minutes[i])) minutes = last[2];
    if (last && last[3].every((p, i) => p === nearest[i])) nearest = last[3];
    last = [x, y, minutes as (number | null)[], nearest as (number | null)[]];
    entries.push(last);
  }
  return readers.flat().every((reader) => reader.next().done) ? entries : null;
}

/** Stores each number as its difference from the one before, which is usually small. */
export const toSteps = (values: readonly number[]) => values.map((value, i) => value - (i > 0 ? (values[i - 1] as number) : 0));

export function fromSteps(steps: readonly number[]): number[] {
  let value = 0;
  return steps.map((step) => (value += step));
}
