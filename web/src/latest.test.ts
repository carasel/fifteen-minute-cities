import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { reloadIfOutdated } from './latest.ts';

const page = (version: string) =>
  `<html><head><script type="module" src="./assets/index-${version}.js"></script><link rel="stylesheet" href="./assets/index.css"></head><body></body></html>`;
const published = (version: string) => {
  const fetch = vi.fn(async () => new Response(page(version)));
  vi.stubGlobal('fetch', fetch);
  return fetch;
};

beforeEach(() => {
  sessionStorage.clear();
  document.head.innerHTML = '<script type="text/plain" src="./assets/index-old.js"></script><link rel="stylesheet" href="./assets/index.css">';
});
afterEach(() => {
  vi.unstubAllGlobals();
  document.head.innerHTML = '';
});

test('reloads once for a newer version, asking past the saved copy', async () => {
  const fetch = published('new');
  const reload = vi.fn();
  await reloadIfOutdated(reload);
  expect(fetch).toHaveBeenCalledWith(location.href, expect.objectContaining({ cache: 'no-cache' }));
  expect(reload).toHaveBeenCalledTimes(1);
  await reloadIfOutdated(reload);
  expect(reload).toHaveBeenCalledTimes(1);
  published('newer');
  await reloadIfOutdated(reload);
  expect(reload).toHaveBeenCalledTimes(2);
});

test('leaves the page alone if it is current, or the check fails', async () => {
  const reload = vi.fn();
  published('old');
  await reloadIfOutdated(reload);
  vi.stubGlobal('fetch', async () => new Response(page('new'), { status: 500 }));
  await reloadIfOutdated(reload);
  vi.stubGlobal('fetch', async () => new Response('<p>Sign in to the wifi</p>'));
  await reloadIfOutdated(reload);
  vi.stubGlobal('fetch', async () => Promise.reject(new Error('offline')));
  await reloadIfOutdated(reload);
  expect(reload).not.toHaveBeenCalled();
});
