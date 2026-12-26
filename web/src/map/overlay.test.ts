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
