import { type LonLat } from './config.ts';
import { cellAt, type Dataset, MAX_MINUTES, type Streets } from './dataset.ts';
import { isInsideRings, type Point, PointIndex } from './geometry.ts';

/** A spot further than this from any usable street is not scored. */
export const JOIN_METRES = 150;
/** An unnamed path counts as this much further away than it is, because homes are usually on a named street. */
export const UNNAMED_PENALTY_METRES = 15;

/** Finds the street someone at a position is most likely to mean. */
export function nearestStreet(
  at: Point,
  points: readonly Point[],
  index: PointIndex,
  isNamed: (i: number) => boolean,
): { index: number; metres: number } | null {
  let best: { index: number; metres: number } | null = null;
  let bestScore = Infinity;
  for (const i of index.inBox([at[0] - JOIN_METRES, at[1] - JOIN_METRES, at[0] + JOIN_METRES, at[1] + JOIN_METRES])) {
    const [x, y] = points[i] as Point;
    const metres = Math.hypot(at[0] - x, at[1] - y);
    const score = metres + (isNamed(i) ? 0 : UNNAMED_PENALTY_METRES);
    if (metres <= JOIN_METRES && score < bestScore) {
      best = { index: i, metres };
      bestScore = score;
    }
  }
  return best;
}

export interface SpotTimes {
  /** Minutes to the nearest place of each type in `dataset.types`. */
  minutes: (number | null)[];
  /** Which place that is, as an index in `dataset.places`. */
  nearest: (number | null)[];
  /** The street the times are for. Null when they are typical of the cell instead. */
  street: { name: string | null } | null;
}

export type SpotLookup = (at: LonLat) => SpotTimes | 'not-scored' | 'outside';

/** Makes the one lookup that the map and the build's checks both use. Without `streets` it falls back to cells. */
export function createLookup(dataset: Dataset, streets: Streets | null): SpotLookup {
  const { grid, area, profile } = dataset;
  const metresPerMinute = (profile.speedKmh * 1000) / 60;
  let cells: Map<string, Dataset['cells'][number]> | undefined;
  const entries = streets ? streets.streets.flatMap(({ name, points }) => points.map((point) => ({ name, point }))) : [];
  const positions = entries.map(({ point }): Point => [point[0], point[1]]);
  const index = new PointIndex(positions);

  return (at) => {
    if (!isInsideRings(at, area.boundary)) return 'outside';
    if (!streets) {
      cells ??= new Map(dataset.cells.map((cell) => [`${cell[0]},${cell[1]}`, cell]));
      const cell = cells.get(cellAt(grid, at).join(','));
      return cell ? { minutes: cell[2], nearest: cell[3], street: null } : 'not-scored';
    }
    const here = toGridMetres(grid, at);
    const found = nearestStreet(here, positions, index, (i) => entries[i]?.name !== null);
    if (!found) return 'not-scored';
    const { name, point } = entries[found.index] as (typeof entries)[number];
    const extra = found.metres / metresPerMinute;
    const minutes = point[2].map((m) => {
      const total = m === null ? Infinity : Math.round(m + extra);
      return total <= MAX_MINUTES ? total : null;
    });
    return { minutes, nearest: point[3].map((place, i) => (minutes[i] === null ? null : place)), street: { name } };
  };
}

/** Metres east and north of the middle of the first cell, which is how street points are stored. */
export function toGridMetres(grid: Dataset['grid'], [lon, lat]: LonLat): Point {
  return [
    ((lon - grid.origin[0]) / grid.step[0]) * grid.sizeMetres,
    ((lat - grid.origin[1]) / grid.step[1]) * grid.sizeMetres,
  ];
}
