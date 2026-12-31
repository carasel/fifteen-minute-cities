import { type CanvasSource, Map as MapLibre, Marker, NavigationControl, Popup, setWorkerUrl, type StyleSpecification } from 'maplibre-gl';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import 'maplibre-gl/dist/maplibre-gl.css';
import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { LonLat } from '../../../core/config.ts';
import { MAP_OPACITY, type ScoreKind } from '../colours.ts';
import { isWithin } from '../../../core/scoring.ts';
import { iconSvg } from '../components/Icon.tsx';
import type { City, NearbyPlace, Spot } from '../data.ts';
import { settings } from '../settings.ts';
import { areaName, creditFor, useText } from '../text/index.ts';
import { outlineNames } from './names.ts';
import { createOverlay } from './overlay.ts';
import { type Pixels, spread } from './spread.ts';

// MapLibre does its heavy work in the background, and Vite needs to be told where that code is.
setWorkerUrl(workerUrl);

export type MapProblem = 'background' | 'map';

interface Props {
  city: City;
  kind: ScoreKind;
  limit: number;
  selected: LonLat | null;
  /** What was found at `selected`. */
  spot: Spot | null;
  nearby: readonly NearbyPlace[];
  typeName(type: string): string;
  /** The place whose label is open. */
  open: { type: string; at: LonLat; fit: boolean } | null;
  label: ReactNode;
  onSelect(at: LonLat): void;
  onOpen(type: string): void;
  onProblem(problem: MapProblem): void;
}

const plainStyle: StyleSpecification = {
  version: 8,
  sources: {},
  layers: [{ id: 'background', type: 'background', paint: { 'background-color': '#f4f3ef' } }],
};

async function backgroundStyle(signal: AbortSignal): Promise<StyleSpecification | null> {
  try {
    const response = await fetch(settings.backgroundStyle, { signal: AbortSignal.any([signal, AbortSignal.timeout(8000)]) });
    return response.ok ? ((await response.json()) as StyleSpecification) : null;
  } catch {
    return null;
  }
}

/** Icons are at least this far apart, in pixels. */
const ICON_GAP = 34;

/** Keeps a label clear of its icon, wherever the icon has been nudged to and whichever side the label is on. */
function labelOffset([x, y]: Pixels) {
  const [near, corner] = [20, 14];
  return {
    center: [x, y] as Pixels,
    top: [x, y + near] as Pixels,
    bottom: [x, y - near] as Pixels,
    left: [x + near, y] as Pixels,
    right: [x - near, y] as Pixels,
    'top-left': [x + corner, y + corner] as Pixels,
    'top-right': [x - corner, y + corner] as Pixels,
    'bottom-left': [x + corner, y - corner] as Pixels,
    'bottom-right': [x - corner, y - corner] as Pixels,
  };
}

export function MapView({ city, kind, limit, selected, spot, nearby, typeName, open, label, onSelect, onOpen, onProblem }: Props) {
  const text = useText();
  const box = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<MapLibre | null>(null);
  const latest = useRef({ onSelect, onOpen, onProblem });
  useEffect(() => void (latest.current = { onSelect, onOpen, onProblem }));
  const [overlay] = useState(() => createOverlay(city));

  useEffect(() => {
    const stop = new AbortController();
    let created: MapLibre | undefined;
    void backgroundStyle(stop.signal).then((style) => {
      if (stop.signal.aborted || !box.current) return;
      if (!style) latest.current.onProblem('background');
      const [topLeft, , bottomRight] = overlay.corners;
      const bounds: [LonLat, LonLat] = [[topLeft[0], bottomRight[1]], [bottomRight[0], topLeft[1]]];
      try {
        created = new MapLibre({
          container: box.current,
          style: style ? outlineNames(style) : plainStyle,
          // Leave out open sea: fit the scored cells, not the legal boundary.
          bounds,
          fitBoundsOptions: { padding: 12 },
          maxBounds: [[bounds[0][0] - 0.3, bounds[0][1] - 0.2], [bounds[1][0] + 0.3, bounds[1][1] + 0.2]],
          attributionControl: { customAttribution: creditFor(text, city.dataset) },
          locale: {
            'Map.Title': text.mapParts.map,
            'Marker.Title': text.mapParts.pin,
            'NavigationControl.ZoomIn': text.mapParts.zoomIn,
            'NavigationControl.ZoomOut': text.mapParts.zoomOut,
            'AttributionControl.ToggleAttribution': text.mapParts.credits,
          },
          dragRotate: false,
          pitchWithRotate: false,
          touchPitch: false,
        });
      } catch {
        latest.current.onProblem('map');
        return;
      }
      const it = created;
      it.touchZoomRotate.disableRotation();
      it.addControl(new NavigationControl({ showCompass: false }), 'top-right');
      let warned = !style;
      it.on('error', () => {
        if (!warned) latest.current.onProblem('background');
        warned = true;
      });
      it.on('click', (event) => latest.current.onSelect([event.lngLat.lng, event.lngLat.lat]));
      it.once('style.load', () => {
        const layers = it.getStyle().layers;
        const firstLabel = layers.find((layer) => layer.type === 'symbol')?.id;
        // Beneath the streets and their names, so people can find their way around.
        const firstStreet = layers.find((layer) => 'source-layer' in layer && layer['source-layer'] === 'transportation')?.id;
        it.addSource('results', { type: 'canvas', canvas: overlay.canvas, animate: false, coordinates: overlay.corners });
        it.addLayer(
          {
            id: 'results',
            type: 'raster',
            source: 'results',
            paint: { 'raster-opacity': MAP_OPACITY, 'raster-resampling': 'nearest', 'raster-fade-duration': 0 },
          },
          firstStreet ?? firstLabel,
        );
        it.addSource('area', {
          type: 'geojson',
          data: { type: 'Feature', properties: {}, geometry: { type: 'MultiLineString', coordinates: city.dataset.area.boundary } },
        });
        it.addLayer(
          { id: 'area', type: 'line', source: 'area', paint: { 'line-color': '#3d4b52', 'line-width': 1.2, 'line-opacity': 0.6 } },
          firstLabel,
        );
        setMap(it);
      });
    });
    return () => {
      stop.abort();
      created?.remove();
      setMap(null);
    };
  }, [city, overlay, text]);

  useEffect(() => overlay.paint(kind, limit), [overlay, kind, limit]);
  useEffect(() => overlay.select(spot?.kind === 'scored' && !spot.awayFromHomes ? spot : null), [overlay, spot]);
  useEffect(() => {
    const source = map?.getSource<CanvasSource>('results');
    if (!map || !source) return;
    // A still canvas is only read again while it is "playing".
    source.play();
    const rest = () => source.pause();
    map.once('render', rest);
    map.triggerRepaint();
    return () => void map.off('render', rest);
  }, [map, overlay, kind, limit, spot]);

  useEffect(() => {
    if (!map || !selected) return;
    // On small maps the credits start open and cover the icons. The ⓘ button still shows them.
    const credits = map.getContainer().querySelector('.maplibregl-ctrl-attrib.maplibregl-compact');
    credits?.classList.remove('maplibregl-compact-show');
    credits?.removeAttribute('open');
    const marker = new Marker({ color: '#b3361b' }).setLngLat(selected).addTo(map);
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    map.easeTo({ center: selected, zoom: Math.max(map.getZoom(), 13.5), duration: calm ? 0 : 600 });
    return () => void marker.remove();
  }, [map, selected]);

  const [labelBox] = useState(() => document.createElement('div'));
  const popup = useRef<Popup | null>(null);
  const nudges = useRef(new Map<string, Pixels>());

  // Real buttons, so that touch, keyboards and screen readers all work.
  useEffect(() => {
    if (!map || !selected) return;
    const markers = nearby.map(({ type, icon, place, minutes }) => {
      const within = isWithin(minutes, limit);
      const button = document.createElement('button');
      button.type = 'button';
      button.className = within ? 'place-icon' : 'place-icon beyond';
      const name = place.name ?? text.spot.unnamed;
      button.setAttribute(
        'aria-label',
        text.place.icon(typeName(type), name, text.spot.minutes(minutes), within ? text.spot.within : text.spot.outOfReach),
      );
      button.innerHTML = iconSvg(icon);
      button.addEventListener('click', (event) => {
        event.stopPropagation(); // Otherwise the map would also select a new spot here.
        latest.current.onOpen(type);
      });
      return { type, at: place.at, marker: new Marker({ element: button }).setLngLat(place.at).addTo(map) };
    });
    const arrange = () => {
      const pixels = (at: LonLat): Pixels => {
        const { x, y } = map.project(at);
        return [x, y];
      };
      const [x, y] = pixels(selected);
      // The pin stands above its spot, so keep clear of its middle.
      const moves = spread(markers.map(({ at }) => pixels(at)), ICON_GAP, [[x, y - 14]]);
      markers.forEach(({ type, marker }, i) => {
        const move = moves[i] as Pixels;
        marker.setOffset(move);
        nudges.current.set(type, move);
      });
      const shown = popup.current;
      if (shown) shown.setOffset(labelOffset(nudges.current.get(labelBox.dataset['type'] ?? '') ?? [0, 0]));
    };
    arrange();
    map.on('zoom', arrange);
    return () => {
      map.off('zoom', arrange);
      markers.forEach(({ marker }) => marker.remove());
    };
  }, [map, nearby, selected, limit, text, typeName, labelBox]);

  const [type, lon, lat, fit] = [open?.type, open?.at[0], open?.at[1], open?.fit];
  // Before other effects, as the label moves focus to itself and must be on the page by then.
  useLayoutEffect(() => {
    if (!map || type === undefined || lon === undefined || lat === undefined) return;
    labelBox.dataset['type'] = type;
    const shown = new Popup({ closeButton: false, closeOnClick: false, focusAfterOpen: false, maxWidth: '17rem' })
      .setLngLat([lon, lat])
      .setOffset(labelOffset(nudges.current.get(type) ?? [0, 0]))
      .setDOMContent(labelBox)
      .addTo(map);
    popup.current = shown;
    const reveal = () => {
      const [inner, outer] = [labelBox.getBoundingClientRect(), map.getContainer().getBoundingClientRect()];
      const past = (start: number, end: number) => (start < 0 ? start : Math.max(0, end));
      const x = past(inner.left - outer.left - 8, inner.right - outer.right + 8);
      const y = past(inner.top - outer.top - 8, inner.bottom - outer.bottom + 8);
      if (x || y) map.panBy([x, y], { duration: 200 });
    };
    // After choosing from the list the map moves first, so wait for that.
    const settle = fit ? 0 : requestAnimationFrame(reveal);
    if (fit) map.once('moveend', reveal);
    return () => {
      cancelAnimationFrame(settle);
      map.off('moveend', reveal);
      popup.current = null;
      shown.remove();
    };
  }, [map, type, lon, lat, fit, labelBox]);

  // Someone who chose from the list hasn't seen where the place is, so show it along with their spot.
  useEffect(() => {
    if (!map || !fit || !selected || lon === undefined || lat === undefined) return;
    const { clientWidth: width, clientHeight: height } = map.getContainer();
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    map.fitBounds(
      [[Math.min(lon, selected[0]), Math.min(lat, selected[1])], [Math.max(lon, selected[0]), Math.max(lat, selected[1])]],
      {
        // Room for the label above the place, even on a small phone.
        padding: { top: Math.min(175, height - 65), bottom: Math.min(60, height * 0.1), left: width * 0.2, right: width * 0.2 },
        maxZoom: 16,
        duration: calm ? 0 : 600,
      },
    );
  }, [map, fit, selected, lon, lat]);

  return (
    <div className="map">
      {createPortal(label, labelBox)}
      <div ref={box} className="map-canvas" role="region" aria-label={text.mapLabel(areaName(text, city.dataset.area.id, city.dataset.area.label).inSentence)} />
      {map && (
        <button
          type="button"
          className="check-centre"
          onClick={() => {
            const { lng, lat } = map.getCenter();
            onSelect([lng, lat]);
          }}
        >
          {text.spot.checkCentre}
        </button>
      )}
    </div>
  );
}
