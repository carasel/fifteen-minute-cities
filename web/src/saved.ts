/** How long to wait for an answer before using a saved copy instead. */
export const PATIENCE = 5000;
const STORE = 'results';

/**
 * Fetches a file, or falls back to the copy saved on an earlier visit if that fails or
 * is slow. The app keeps its own copies, as browsers can drop theirs at any time.
 */
export async function fetchOrSaved(url: string, signal?: AbortSignal): Promise<Response> {
  // Always ask whether the file has changed. If it hasn't, it isn't sent again.
  const request = fetch(url, { signal, cache: 'no-cache' }).then((response) => {
    if (!response.ok) throw new Error(`${url} could not be loaded (${response.status}).`);
    return response;
  });
  let timer: ReturnType<typeof setTimeout> | undefined;
  const slow = new Promise<void>((done) => (timer = setTimeout(done, PATIENCE)));
  const answered = await Promise.race([request.then(() => true, () => false), slow]);
  clearTimeout(timer);
  const saved = answered ? undefined : await find(url);
  if (saved) {
    // A late answer is still worth keeping for the next visit.
    void request.then((response) => save(url, response), () => {});
    return saved;
  }
  // With nothing saved, keep waiting for the request, or report why it failed.
  const response = await request;
  // Finish saving first, as the caller may cancel the request once it has what it needs.
  await save(url, response.clone());
  return response;
}

/** Forgets saved files that are no longer in use, so that old results don't pile up. */
export async function keepOnly(urls: readonly string[]): Promise<void> {
  const wanted = new Set(urls.map((url) => new URL(url, location.href).href));
  await attempt(async () => {
    const store = await caches.open(STORE);
    for (const request of await store.keys()) if (!wanted.has(request.url)) await store.delete(request);
  });
}

const find = (url: string) => attempt(async () => (await caches.open(STORE)).match(url));
const save = (url: string, response: Response) => attempt(async () => (await caches.open(STORE)).put(url, response));

/** Storage can be full, blocked or missing. The map works without it. */
async function attempt<T>(action: () => Promise<T>): Promise<T | undefined> {
  try {
    return await action();
  } catch {
    return undefined;
  }
}
