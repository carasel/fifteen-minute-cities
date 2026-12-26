import { closenessScore, type Minutes, reachScore } from '../../core/scoring.ts';

export type ScoreKind = 'reach' | 'closeness';

/** One hue from light to dark, so the order survives colour blindness and greyscale. */
const RAMP = ['#e4eef2', '#bcd9e1', '#8dc0ce', '#5ba3b8', '#35839d', '#1f6380', '#14455f', '#0b2a40'];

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
