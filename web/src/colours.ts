import { closenessScore, type Minutes, reachScore } from '../../core/scoring.ts';

export type ScoreKind = 'reach' | 'closeness';

/**
 * Yellow, green, then navy. It gets steadily darker, so the order survives colour blindness and greyscale,
 * and starts bright, so that the lowest score isn't mistaken for a place with no score.
 */
const RAMP = ['#f9c635', '#b7bd38', '#6dae5e', '#299775', '#06797e', '#075b7b', '#123d70', '#1c2450'];

/** How solid the colours are on the map. The legend uses it too, so that they match. */
export const MAP_OPACITY = 0.82;

const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** The colour part-way along the scale, from 0 (lowest) to 1 (highest). */
export function colourAt(share: number): [number, number, number] {
  const position = Math.min(1, Math.max(0, share)) * (RAMP.length - 1);
  const i = Math.min(RAMP.length - 2, Math.floor(position));
  const [from, to] = [channels(RAMP[i] as string), channels(RAMP[i + 1] as string)];
  return from.map((c, j) => Math.round(c + ((to[j] as number) - c) * (position - i))) as [number, number, number];
}

export const css = (rgb: readonly number[]) => `rgb(${rgb.join(' ')})`;

/** Closeness is grouped into tens, so neighbouring shades can be told apart. */
export const shareFor = (kind: ScoreKind, times: readonly Minutes[], limit: number) =>
  kind === 'reach' ? reachScore(times, limit) / times.length : Math.round(closenessScore(times) / 10) / 10;
