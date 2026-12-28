import { useCallback, useEffect, useMemo, useState } from 'react';
import type { LonLat } from '../../core/config.ts';
import { UnsupportedFormatError } from '../../core/dataset.ts';
import { DEFAULT_MINUTES } from '../../core/scoring.ts';
import { createLookup } from '../../core/streets.ts';
import type { ScoreKind } from './colours.ts';
import { Controls, Legend } from './components/Controls.tsx';
import { Method } from './components/Method.tsx';
import { PlaceLabel } from './components/PlaceLabel.tsx';
import { SearchBox } from './components/SearchBox.tsx';
import { SpotDetails } from './components/SpotDetails.tsx';
import { type City, loadCity, nearbyPlaces, spotAt } from './data.ts';
import { type MapProblem, MapView } from './map/MapView.tsx';
import { createSearch } from './search/search.ts';
import { settings } from './settings.ts';
import { amenityName, useText } from './text/index.ts';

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
  const nearby = useMemo(() => nearbyPlaces(city, spot), [city, spot]);
  /** The place whose label is open. `fit` moves the map to show it along with the spot. */
  const [open, setOpen] = useState<{ type: string; fit: boolean } | null>(null);
  const opened = nearby.find((it) => it.type === open?.type);
  /** Changing this empties the search box, so that it never describes a different spot. */
  const [searches, setSearches] = useState(0);
  const select = (at: LonLat | null) => {
    setSelected(at);
    setOpen(null);
  };
  const selectWithoutSearch = (at: LonLat | null) => {
    select(at);
    setSearches((n) => n + 1);
  };
  const typeName = useCallback(
    (type: string) => amenityName(text, type, city.dataset.rules.types.find((t) => t.id === type)?.label),
    [text, city],
  );
  const types = city.set.types.length;
  const title = text.title(area.label);
  useEffect(() => void (document.title = title), [title]);

  return (
    <main className={spot ? 'app has-spot' : 'app'}>
      <div className="side">
        <header>
          <h1>{title}</h1>
          <p>{text.intro(area.label)}</p>
          <SearchBox key={searches} area={area.label} search={search} onFound={select} />
        </header>
        <Controls kind={kind} limit={limit} types={types} onKind={setKind} onLimit={setLimit} />
        <div className="panel">
          <SpotDetails
            city={city}
            spot={spot}
            limit={limit}
            onPlace={mapProblem === 'map' ? undefined : (type) => setOpen({ type, fit: true })}
            onClose={() => selectWithoutSearch(null)}
          />
          <Method city={city} />
        </div>
      </div>
      <div className="map-area">
        {mapProblem && (
          <p className="map-problem" role="alert">
            {text.problems[mapProblem]}
          </p>
        )}
        {mapProblem !== 'map' && (
          <MapView
            city={city}
            kind={kind}
            limit={limit}
            selected={selected}
            spot={spot}
            nearby={nearby}
            typeName={typeName}
            open={opened && open ? { at: opened.place.at, type: open.type, fit: open.fit } : null}
            label={
              opened && <PlaceLabel key={opened.place.osm} nearby={opened} typeName={typeName(opened.type)} onClose={() => setOpen(null)} />
            }
            onSelect={selectWithoutSearch}
            onOpen={(type) => setOpen({ type, fit: false })}
            onProblem={setMapProblem}
          />
        )}
        <Legend kind={kind} limit={limit} types={types} />
      </div>
    </main>
  );
}
