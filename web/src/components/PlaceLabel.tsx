import { useEffect, useRef } from 'react';
import type { NearbyPlace } from '../data.ts';
import { useText } from '../text/index.ts';

/** What a marked place is. Focus moves here when it opens, and back again when it closes. */
export function PlaceLabel({ nearby, typeName, onClose }: { nearby: NearbyPlace; typeName: string; onClose(): void }) {
  const text = useText();
  const box = useRef<HTMLDivElement>(null);
  const { place, minutes } = nearby;
  const name = place.name ?? text.spot.unnamed;
  useEffect(() => {
    const before = document.activeElement;
    box.current?.focus({ preventScroll: true });
    return () => {
      if (before instanceof HTMLElement && before.isConnected) before.focus({ preventScroll: true });
    };
  }, []);
  return (
    <div
      ref={box}
      className="place-label"
      role="dialog"
      aria-label={name}
      tabIndex={-1}
      onKeyDown={(event) => {
        if (event.key === 'Escape') onClose();
      }}
    >
      <button type="button" className="close" aria-label={text.place.close} onClick={onClose}>
        ×
      </button>
      <p className="hint">{typeName}</p>
      <h3>{name}</h3>
      {place.address && <p>{place.address}</p>}
      <p>{text.place.walk(minutes)}</p>
      <a href={`https://www.openstreetmap.org/${place.osm}`} target="_blank" rel="noreferrer" aria-label={text.spot.openPlace(name)}>
        {text.place.entry}
      </a>
    </div>
  );
}
