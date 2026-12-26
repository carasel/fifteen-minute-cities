import { useEffect, useMemo, useState } from 'react';
import type { LonLat } from '../../core/config.ts';
import { UnsupportedFormatError } from '../../core/dataset.ts';
import { DEFAULT_MINUTES } from '../../core/scoring.ts';
import { createLookup } from '../../core/streets.ts';
import type { ScoreKind } from './colours.ts';
import { Controls } from './components/Controls.tsx';
import { Method } from './components/Method.tsx';
import { SearchBox } from './components/SearchBox.tsx';
import { SpotDetails } from './components/SpotDetails.tsx';
import { type City, loadCity, spotAt } from './data.ts';
import { type MapProblem, MapView } from './map/MapView.tsx';
import { createSearch } from './search/search.ts';
import { settings } from './settings.ts';
import { useText } from './text/index.ts';

export function App() {
  const text = useText();
  const [city, setCity] = useState<City | null>(null);
  const [problem, setProblem] = useState<'results' | 'format' | null>(null);

  useEffect(() => {
    const stop = new AbortController();
    loadCity(settings.area, settings.profile, stop.signal).then(setCity, (error: unknown) => {
      if (stop.signal.aborted) return;
      console.error(error);
      setProblem(error instanceof UnsupportedFormatError ? 'format' : 'results');
    });
    return () => stop.abort();
  }, []);

  if (problem)
    return (
      <main className="notice" role="alert">
        <h1>{text.problems.title}</h1>
        <p>{text.problems[problem]}</p>
        <button type="button" onClick={() => location.reload()}>
          {text.problems.reload}
        </button>
      </main>
    );
  if (!city) return <main className="notice">{text.loading}</main>;
  return <Explorer city={city} />;
}

export function Explorer({ city }: { city: City }) {
  const text = useText();
  const { area } = city.dataset;
  const [kind, setKind] = useState<ScoreKind>('reach');
  const [limit, setLimit] = useState(DEFAULT_MINUTES);
  const [selected, setSelected] = useState<LonLat | null>(null);
  const [mapProblem, setMapProblem] = useState<MapProblem | null>(null);
  const search = useMemo(() => createSearch(area), [area]);
  const [lookUp, setLookUp] = useState(() => createLookup(city.dataset, null));
  const spot = useMemo(() => (selected ? spotAt(city, lookUp, selected) : null), [city, lookUp, selected]);
  useEffect(() => {
    const stop = new AbortController();
    // Until these arrive, or if they never do, spots use the times of their square and say so.
    city.loadStreets?.(stop.signal).then(
      (streets) => setLookUp(() => createLookup(city.dataset, streets)),
      (error: unknown) => {
        if (!stop.signal.aborted) console.error(error);
      },
    );
    return () => stop.abort();
  }, [city]);
  const title = text.title(area.label);
  useEffect(() => void (document.title = title), [title]);

  return (
    <main className="app">
      <header>
        <h1>{title}</h1>
        <p>{text.intro(area.label)}</p>
        <SearchBox area={area.label} search={search} onFound={setSelected} />
      </header>
      <div className="map-area">
        {mapProblem && (
          <p className="map-problem" role="alert">
            {text.problems[mapProblem]}
          </p>
        )}
        {mapProblem !== 'map' && (
          <MapView city={city} kind={kind} limit={limit} selected={selected} onSelect={setSelected} onProblem={setMapProblem} />
        )}
      </div>
      <div className="panel">
        <Controls kind={kind} limit={limit} types={city.set.types.length} onKind={setKind} onLimit={setLimit} />
        <SpotDetails city={city} spot={spot} limit={limit} onClose={() => setSelected(null)} />
        <Method city={city} />
      </div>
    </main>
  );
}
