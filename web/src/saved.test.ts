import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { fetchOrSaved, keepOnly, PATIENCE } from './saved.ts';

const href = (url: string) => new URL(url, location.href).href;
const files = new Map<string, Response>();
const online = (words: string) => vi.stubGlobal('fetch', async () => new Response(words));
const read = async (url = '/index.json') => (await fetchOrSaved(url)).text();

beforeEach(() => {
  files.clear();
  const store = {
    match: async (url: string) => files.get(href(url))?.clone(),
    put: async (url: string, response: Response) => {
      const words = await response.text();
      await new Promise((done) => setImmediate(done)); // Real storage takes a moment.
      files.set(href(url), new Response(words));
    },
    keys: async () => [...files.keys()].map((url) => ({ url })),
    delete: async ({ url }: { url: string }) => files.delete(url),
  };
  vi.stubGlobal('caches', { open: async () => store });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

test('uses the newest file, and the saved one if the check fails', async () => {
  online('old');
  await read();
  online('new');
  expect(await read()).toBe('new');
  vi.stubGlobal('fetch', async () => Promise.reject(new TypeError('offline')));
  expect(await read()).toBe('new');
  vi.stubGlobal('fetch', async () => new Response('', { status: 500 }));
  expect(await read()).toBe('new');
});

test('has finished saving by the time the file is handed over', async () => {
  online('words');
  await fetchOrSaved('/index.json');
  expect(files.has(href('/index.json'))).toBe(true);
});

test('uses the saved file if the check is slow, but waits if there is none', async () => {
  online('saved');
  await read();
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  let answer = (() => {}) as (response: Response) => void;
  vi.stubGlobal('fetch', () => new Promise<Response>((done) => (answer = done)));
  const slow = read();
  await vi.advanceTimersByTimeAsync(PATIENCE);
  expect(await slow).toBe('saved');
  const unsaved = read('/other.json');
  await vi.advanceTimersByTimeAsync(PATIENCE * 2);
  answer(new Response('late'));
  expect(await unsaved).toBe('late');
});

test('reports a failure when nothing is saved, or storage is blocked', async () => {
  vi.stubGlobal('fetch', async () => new Response('', { status: 500 }));
  await expect(read()).rejects.toThrow('500');
  vi.stubGlobal('caches', { open: async () => Promise.reject(new Error('blocked')) });
  await expect(read()).rejects.toThrow('500');
  online('fine');
  expect(await read()).toBe('fine');
});

test('forgets files no longer in use', async () => {
  online('words');
  await read('/index.json');
  await read('/old.json');
  await keepOnly(['/index.json']);
  expect([...files.keys()]).toEqual([href('/index.json')]);
});
