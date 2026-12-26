export const DEFAULT_MINUTES = 15;
export const MIN_CHOICE = 5;
export const MAX_CHOICE = 60;

/** The closeness score gives full marks up to `full` minutes, falling evenly to nothing at `none`. */
export const CLOSENESS = { full: 5, none: 30 } as const;

/** Whole minutes to the nearest place, or null when it is beyond the dataset's limit. */
export type Minutes = number | null;

export const isWithin = (minutes: Minutes, limit: number) => minutes !== null && minutes <= limit;

/** How many amenity types are within the chosen time. */
export function reachScore(times: readonly Minutes[], limit: number): number {
  let score = 0; // A plain loop, as the map does this for every cell each time the slider moves.
  for (const minutes of times) if (isWithin(minutes, limit)) score++;
  return score;
}

/** 0 to 100, averaged equally across types. The chosen time plays no part, on purpose. */
export function closenessScore(times: readonly Minutes[]): number {
  if (times.length === 0) return 0;
  const { full, none } = CLOSENESS;
  const total = times.reduce<number>((sum, minutes) => {
    if (minutes === null) return sum;
    return sum + Math.min(1, Math.max(0, (none - minutes) / (none - full)));
  }, 0);
  return Math.round((100 * total) / times.length);
}
