import { useEffect, useReducer } from 'react';
import { UnsupportedFormatError } from '../../core/dataset.ts';
import { type AreaEntry, type City, loadAreas, loadCity } from './data.ts';
import { settings } from './settings.ts';

type Problem = 'results' | 'format';

interface State {
  /** Every area with results, once known. */
  areas: AreaEntry[] | null;
  /** The area asked for. It may still be loading, or may not exist. */
  wanted: string | null;
  loaded: Readonly<Record<string, City>>;
  /** The area on the page, which stays there while the next one loads. */
  shown: string | null;
  problem: { area: string | null; kind: Problem } | null;
}

type Action =
  | { type: 'listed'; areas: AreaEntry[] }
  | { type: 'wanted'; area: string | null }
  | { type: 'loaded'; area: string; city: City }
  | { type: 'failed'; area: string | null; kind: Problem };

/** The area to show for what was asked. An area without results becomes the default. */
const chosenFrom = ({ areas, wanted }: State): string | null => {
  const known = (id: string | null) => areas?.find((entry) => entry.area === id)?.area;
  return known(wanted) ?? known(settings.area) ?? areas?.[0]?.area ?? null;
};

function change(state: State, action: Action): State {
  if (action.type === 'failed')
    // Go back to the area on the page, so that choosing the other one again tries again.
    return { ...state, wanted: state.shown ?? state.wanted, problem: { area: action.area, kind: action.kind } };
  const next: State =
    action.type === 'listed' ? { ...state, areas: action.areas }
    : action.type === 'wanted' ? { ...state, wanted: action.area, problem: null }
    : { ...state, loaded: { ...state.loaded, [action.area]: action.city } };
  const chosen = chosenFrom(next);
  return chosen && next.loaded[chosen] ? { ...next, shown: chosen } : next;
}

const fromAddress = () => new URLSearchParams(location.search).get('area');
const addressOf = (area: string) => {
  const url = new URL(location.href);
  url.searchParams.set('area', area);
  return url;
};

/** Which area is shown. It is kept in the page's address, so reloading, sharing and the back button work. */
export function useAreas() {
  const [state, send] = useReducer(change, null, (): State => ({ areas: null, wanted: fromAddress(), loaded: {}, shown: null, problem: null }));
  const { areas, loaded, shown, problem } = state;
  const chosen = chosenFrom(state);
  const toLoad = problem || !chosen || loaded[chosen] ? undefined : areas?.find((entry) => entry.area === chosen);

  useEffect(() => {
    const stop = new AbortController();
    loadAreas(settings.profile, stop.signal)
      .then((found) => {
        if (found.length === 0) throw new Error('There are no results yet.');
        if (!stop.signal.aborted) send({ type: 'listed', areas: found });
      })
      .catch((error: unknown) => {
        if (!stop.signal.aborted) send(failure(null, error));
      });
    return () => stop.abort();
  }, []);

  useEffect(() => {
    if (!toLoad) return;
    const stop = new AbortController();
    const { area } = toLoad;
    loadCity(toLoad, stop.signal).then(
      (city) => {
        // Someone may have chosen another area since.
        if (!stop.signal.aborted) send({ type: 'loaded', area, city });
      },
      (error: unknown) => {
        if (stop.signal.aborted) return;
        send(failure(area, error));
      },
    );
    return () => stop.abort();
  }, [toLoad]);

  useEffect(() => {
    const back = () => send({ type: 'wanted', area: fromAddress() });
    addEventListener('popstate', back);
    return () => removeEventListener('popstate', back);
  }, []);

  useEffect(() => {
    if (problem && shown) history.replaceState(null, '', addressOf(shown));
  }, [problem, shown]);

  return {
    areas: areas ?? [],
    chosen,
    city: shown === null ? null : (loaded[shown] ?? null),
    problem,
    choose: (area: string) => {
      history.pushState(null, '', addressOf(area));
      send({ type: 'wanted', area });
    },
  };
}

function failure(area: string | null, error: unknown): Action {
  console.error(error);
  return { type: 'failed', area, kind: error instanceof UnsupportedFormatError ? 'format' : 'results' };
}
