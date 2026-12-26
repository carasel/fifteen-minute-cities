import type { LonLat } from '../../../core/config.ts';
import { colourAt, type ScoreKind, shareFor } from '../colours.ts';
import { type City, timesIn } from '../data.ts';

/**
 * The results are drawn as one picture with a few pixels per cell, not thousands
 * of shapes. Recolouring is then quick on phones, however small the cells are.
 */
const PIXELS = 2;

const mercator = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
const unmercator = (y: number) => (Math.atan(Math.exp(y)) * 360) / Math.PI - 90;

export interface Overlay {
  canvas: HTMLCanvasElement;
  /** Top left, top right, bottom right, bottom left. */
  corners: [LonLat, LonLat, LonLat, LonLat];
  paint(kind: ScoreKind, limit: number): void;
}

export function createOverlay(city: City): Overlay {
  const { grid, cells } = city.dataset;
  // Not Math.max(...cells), which overflows with a whole city of cells.
  const columns = cells.reduce((most, cell) => Math.max(most, cell[0]), 0) + 1;
  const rows = cells.reduce((most, cell) => Math.max(most, cell[1]), 0) + 1;
  const [west, south] = [grid.origin[0] - grid.step[0] / 2, grid.origin[1] - grid.step[1] / 2];
  const [east, north] = [west + columns * grid.step[0], south + rows * grid.step[1]];

  const canvas = document.createElement('canvas');
  canvas.width = columns * PIXELS;
  canvas.height = rows * PIXELS;
  const context = canvas.getContext('2d');
  // Web maps stretch towards the poles, so find the grid row behind each line of pixels.
  const rowAt = Array.from({ length: canvas.height }, (_, y) => {
    const t = (y + 0.5) / canvas.height;
    const lat = unmercator(mercator(north) + (mercator(south) - mercator(north)) * t);
    return Math.min(rows - 1, Math.max(0, Math.floor((lat - south) / grid.step[1])));
  });
  const scored = cells.map((cell) => ({ index: cell[1] * columns + cell[0], times: timesIn(city, cell) }));

  return {
    canvas,
    corners: [[west, north], [east, north], [east, south], [west, south]],
    paint(kind, limit) {
      if (!context) return;
      const colours = new Uint32Array(columns * rows); // 0 is see-through.
      const known = new Map<number, number>(); // There are only a few different scores.
      for (const { index, times } of scored) {
        const share = shareFor(kind, times, limit);
        let colour = known.get(share);
        if (colour === undefined) {
          const [r, g, b] = colourAt(share);
          colour = ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
          known.set(share, colour);
        }
        colours[index] = colour;
      }
      const image = context.createImageData(canvas.width, canvas.height);
      const pixels = new Uint32Array(image.data.buffer);
      for (let y = 0; y < canvas.height; y++) {
        const start = y * canvas.width;
        if (y > 0 && rowAt[y] === rowAt[y - 1]) {
          pixels.copyWithin(start, start - canvas.width, start);
          continue;
        }
        const row = (rowAt[y] as number) * columns;
        for (let column = 0; column < columns; column++)
          pixels.fill(colours[row + column] as number, start + column * PIXELS, start + (column + 1) * PIXELS);
      }
      context.putImageData(image, 0, 0);
    },
  };
}
