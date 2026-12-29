import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { LonLat } from '../../core/config.ts';
import type { Streets } from '../../core/dataset.ts';
import { DEFAULT_MINUTES } from '../../core/scoring.ts';
import { createLookup } from '../../core/streets.ts';
import { useAreas } from './areas.ts';
import type { ScoreKind } from './colours.ts';
import { AreaChoice } from './components/AreaChoice.tsx';
import { Controls, Legend } from './components/Controls.tsx';
import { Method } from './components/Method.tsx';
import { PlaceLabel } from './components/PlaceLabel.tsx';
import { SearchBox } from './components/SearchBox.tsx';
import { SpotDetails } from './components/SpotDetails.tsx';
import { type AreaEntry, type City, nearbyPlaces, otherAreaAt, spotAt } from './data.ts';
import { type MapProblem, MapView } from './map/MapView.tsx';
import { createSearch } from './search/search.ts';
import { amenityName, areaName, useText } from './text/index.ts';

export function App() {
  const text = useText();
  const { areas, chosen, city, problem, choose } = useAreas();
  if (problem && !city)
    return (
      <main className="notice" role="alert">
        <h1>{text.problems.title}</h1>
        <p>{text.problems[problem.kind]}</p>
        <button type="button" onClick={() => location.reload()}>
          {text.problems.reload}
        </button>
      </main>
    );
  if (!city) return <main className="notice">{text.loading}</main>;
  return <Explorer city={city} areas={areas} chosen={chosen} failed={problem?.area ?? null} onArea={choose} />;
}

interface ExplorerProps {
  city: City;
  /** Everything there is to choose from. */
  areas?: readonly AreaEntry[];
  /** The area asked for, if it is still loading. */
  chosen?: string | null;
  failed?: string | null;
  onArea?(area: string): void;
}

const noAreas: readonly AreaEntry[] = [];

export function Explorer({ city, areas = noAreas, chosen = null, failed = null, onArea = () => {} }: ExplorerProps) {
  const text = useText();
  const { area } = city.dataset;
  const [kind, setKind] = useState<ScoreKind>('reach');
  const [limit, setLimit] = useState(DEFAULT_MINUTES);
  const [selected, setSelected] = useState<LonLat | null>(null);
  const [mapProblem, setMapProblem] = useState<MapProblem | null>(null);
  const search = useMemo(() => createSearch(area), [area]);
  const [arrived, setArrived] = useState<{ city: City; streets: Streets } | null>(null);
  const lookUp = useMemo(() => createLookup(city.dataset, arrived?.city === city ? arrived.streets : null), [city, arrived]);
  const spot = useMemo(() => (selected ? spotAt(city, lookUp, selected) : null), [city, lookUp, selected]);
  useEffect(() => {
    const stop = new AbortController();
    // Until these arrive, or if they never do, spots use the times of their square and say so.
    city.loadStreets?.(stop.signal).then(
      (streets) => {
        if (!stop.signal.aborted) setArrived({ city, streets });
      },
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
  /** Selecting a spot in another area opens that area, as choosing it from the list does. */
  const selectOnMap = (at: LonLat) => {
    const other = otherAreaAt(areas, city.dataset, at);
    if (!other) selectWithoutSearch(at);
    else if (other !== chosen) onArea(other); // Otherwise it is already on its way.
  };
  // A new area starts afresh, but keeps the chosen time and score.
  const [shown, setShown] = useState(city);
  if (shown !== city) {
    setShown(city);
    setMapProblem(null);
    selectWithoutSearch(null);
  }
  const typeName = useCallback(
    (type: string) => amenityName(text, type, city.dataset.rules.types.find((t) => t.id === type)?.label),
    [text, city],
  );
  const types = city.set.types.length;
  const name = areaName(text, area.id, area.label).inSentence;
  const others = areas.filter((entry) => entry.area !== area.id).map((entry) => areaName(text, entry.area, entry.label).inSentence);
  const title = text.title(name);
  const method = useRef<HTMLDialogElement>(null);
  const cautions = useRef<HTMLHeadingElement>(null);
  const openCautions = () => {
    method.current?.showModal();
    cautions.current?.focus({ preventScroll: true });
    cautions.current?.scrollIntoView?.({ block: 'start' });
  };
  useEffect(() => void (document.title = title), [title]);

  return (
    <main className={spot ? 'app has-spot' : 'app'}>
      <div className="side">
        <header>
          <h1>{title}</h1>
          <p>{text.intro(name)}</p>
          <AreaChoice areas={areas} shown={area.id} chosen={chosen ?? area.id} failed={failed} onChoose={onArea} />
          <SearchBox key={searches} area={name} others={others} search={search} onFound={select} />
        </header>
        <Controls
          kind={kind}
          limit={limit}
          types={types}
          onlyHomes={city.dataset.rules.homes !== undefined}
          onKind={setKind}
          onLimit={setLimit}
          onCautions={openCautions}
        />
        <div className="panel">
          <SpotDetails
            city={city}
            spot={spot}
            limit={limit}
            onPlace={mapProblem === 'map' ? undefined : (type) => setOpen({ type, fit: true })}
            onClose={() => selectWithoutSearch(null)}
          />
          <Method city={city} dialog={method} cautions={cautions} />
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
            key={area.id}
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
            onSelect={selectOnMap}
            onOpen={(type) => setOpen({ type, fit: false })}
            onProblem={setMapProblem}
          />
        )}
        <Legend kind={kind} limit={limit} types={types} onlyHomes={city.dataset.rules.homes !== undefined} />
      </div>
    </main>
  );
}
