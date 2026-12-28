import { expect, test, vi } from 'vitest';
import type { Cell } from '../../../core/dataset.ts';
import { smallDataset } from '../../../core/testing/fixtures.ts';
import { prepareCity } from '../data.ts';
import { createOverlay } from './overlay.ts';

test('copes with as many squares as a whole city', () => {
  // jsdom cannot draw, and says so noisily. Only the size matters here.
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  const cells = Array.from({ length: 250_000 }, (_, i): Cell => [i % 500, Math.floor(i / 500), [3, 15], [0, 1]]);
  const set = { id: 'test', label: 'Test', types: ['groceries', 'park'], default: true };
  const { canvas } = createOverlay(prepareCity({ ...smallDataset(), cells }, set));
  expect([canvas.width / canvas.height, canvas.width % 500]).toEqual([1, 0]);
});

/** Enough of a canvas to read back what was drawn. */
function fakeCanvas() {
  const drawn = new Map<string, number>();
  const context = {
    createImageData: (width: number, height: number) => ({ width, height, data: new Uint8ClampedArray(width * height * 4) }),
    putImageData: ({ width, data }: ImageData, left: number, top: number) =>
      new Uint32Array(data.buffer).forEach((colour, i) => drawn.set(`${left + (i % width)},${top + Math.floor(i / width)}`, colour)),
  };
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context as unknown as CanvasRenderingContext2D);
  return () => [...drawn].sort(([a], [b]) => (a < b ? -1 : 1));
}

test('the selected square takes the colour of the result in the details, and goes back afterwards', () => {
  const drawn = fakeCanvas();
  const set = { id: 'test', label: 'Test', types: ['groceries', 'park'], default: true };
  const dataset = smallDataset();
  // Two squares side by side: both types are within 15 minutes, but a spot in the first is 16 from a park.
  const cells: Cell[] = [[0, 0, [3, 15], [0, 1]], [1, 0, [3, 15], [0, 1]]];
  const overlay = createOverlay(prepareCity({ ...dataset, cells }, set));
  overlay.paint('reach', 15);
  const usual = drawn();
  const [colour] = usual.map(([, c]) => c);

  overlay.select({ at: dataset.grid.origin, times: [3, 16] });
  const changed = drawn().filter(([, c]) => c !== colour);
  expect(changed.map(([at]) => at)).toEqual(['0,0', '0,1', '1,0', '1,1']);

  // It follows the slider: at 16 minutes the spot and its square agree again.
  overlay.paint('reach', 16);
  expect(new Set(drawn().map(([, c]) => c)).size).toBe(1);
  overlay.paint('reach', 15);
  expect(drawn().filter(([, c]) => c !== colour)).toEqual(changed);

  overlay.select(null);
  expect(drawn()).toEqual(usual);
});
