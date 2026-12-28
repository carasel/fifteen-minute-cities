import { useEffect, useRef } from 'react';
import { MAX_MINUTES } from '../../../core/dataset.ts';
import { closenessScore, isWithin, reachScore } from '../../../core/scoring.ts';
import type { City, Spot } from '../data.ts';
import { amenityName, areaName, useText } from '../text/index.ts';
import { Icon } from './Icon.tsx';

interface Props {
  city: City;
  spot: Spot | null;
  limit: number;
  /** Shows a type's nearest place on the map. Missing when there is no map, so names link out instead. */
  onPlace: ((type: string) => void) | undefined;
  onClose(): void;
}

export function SpotDetails({ city, spot, limit, onPlace, onClose }: Props) {
  const text = useText();
  const { dataset, set } = city;
  const section = useRef<HTMLElement>(null);
  const at = spot?.at;
  useEffect(() => {
    // Start each spot from the top, which names its street. On a phone this also brings it up to the map.
    if (at) section.current?.scrollIntoView?.({ block: 'start' });
  }, [at]);

  if (!spot) return <p className="empty">{text.spot.hint}</p>;
  return (
    <section ref={section} className="spot" aria-live="polite">
      <div className="row">
        <h2>{text.spot.heading}</h2>
        <button type="button" className="close" aria-label={text.spot.close} onClick={onClose}>
          ×
        </button>
      </div>
      {spot.kind !== 'scored' ? (
        <p>
          {spot.kind === 'outside'
            ? text.spot.outside(areaName(text, dataset.area.id, dataset.area.label).inSentence)
            : dataset.rules.homes
              ? text.spot.notScoredHomes
              : text.spot.notScored}
        </p>
      ) : (
        <>
          <p className="street">
            {spot.street ? text.spot.street(spot.street.name) : text.spot.typical(dataset.grid.sizeMetres)}
          </p>
          {spot.awayFromHomes && <p className="hint">{text.spot.awayFromHomes}</p>}
          <div className="scores">
            <p>
              <strong>{text.spot.reach(reachScore(spot.times, limit), spot.times.length)}</strong> {text.spot.reachLabel(limit)}
            </p>
            <p>
              <strong>{text.spot.closeness(closenessScore(spot.times))}</strong> {text.spot.closenessLabel}
            </p>
          </div>
          <ul className="places">
            {set.types.map((type, i) => {
              const minutes = spot.times[i] ?? null;
              const place = spot.places[i];
              const within = isWithin(minutes, limit);
              const name = place?.name ?? text.spot.unnamed;
              const rules = dataset.rules.types.find((t) => t.id === type);
              return (
                <li key={type} className={within ? 'within' : 'beyond'}>
                  <span className="mark" role="img" aria-label={within ? text.spot.within : text.spot.outOfReach}>
                    {within ? '✓' : '–'}
                  </span>
                  <Icon name={rules?.icon} />
                  <span className="what">
                    {amenityName(text, type, rules?.label)}
                    {place && onPlace && (
                      <button type="button" className="link" aria-label={text.spot.showPlace(name)} onClick={() => onPlace(type)}>
                        {name}
                      </button>
                    )}
                    {place && !onPlace && (
                      <a href={`https://www.openstreetmap.org/${place.osm}`} target="_blank" rel="noreferrer" aria-label={text.spot.openPlace(name)}>
                        {name}
                      </a>
                    )}
                    {text.spot.notes[type] && <small>{text.spot.notes[type]}</small>}
                  </span>
                  <span className="minutes">{minutes === null ? text.spot.beyond(MAX_MINUTES) : text.spot.minutes(minutes)}</span>
                </li>
              );
            })}
          </ul>
          {spot.street && <p className="hint">{text.spot.otherStreet}</p>}
          <details>
            <summary>{text.spot.wrong}</summary>
            <p>
              {text.spot.wrongHelp(text.date(dataset.sourceDate))}{' '}
              <a href={`https://www.openstreetmap.org/#map=18/${spot.at[1].toFixed(5)}/${spot.at[0].toFixed(5)}`} target="_blank" rel="noreferrer">
                {text.spot.wrongLink}
              </a>
              . {text.spot.wrongAfter}
            </p>
          </details>
        </>
      )}
    </section>
  );
}
