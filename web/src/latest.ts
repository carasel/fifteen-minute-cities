const TRIED = 'reloaded-for';
/** After this long, someone may be using the page, so leave it alone. */
const PATIENCE = 3000;

/** The code and styles a page asks for. Their names change whenever their contents do. */
const filesOf = (page: Document) =>
  [...page.querySelectorAll('script[src], link[rel="stylesheet"]')]
    .map((element) => element.getAttribute('src') ?? element.getAttribute('href'))
    .sort()
    .join(' ');

/**
 * Reloads the page if a newer version has been published. The host lets browsers
 * reuse a page for ten minutes without asking, and that can't be changed there.
 */
export async function reloadIfOutdated(reload = () => location.reload()): Promise<void> {
  const current = filesOf(document);
  try {
    const response = await fetch(location.href, { cache: 'no-cache', signal: AbortSignal.timeout(PATIENCE) });
    if (!response.ok) return;
    const latest = filesOf(new DOMParser().parseFromString(await response.text(), 'text/html'));
    // Try each version only once, in case the reload brings back the old page.
    if (!latest || latest === current || sessionStorage.getItem(TRIED) === latest) return;
    sessionStorage.setItem(TRIED, latest);
    reload();
  } catch {
    // Offline, slow or storage is blocked. The page still works as it is.
  }
}
