import { type CanvasSource, Map as MapLibre, Marker, NavigationControl, setWorkerUrl, type StyleSpecification } from 'maplibre-gl';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import 'maplibre-gl/dist/maplibre-gl.css';
import { useEffect, useRef, useState } from 'react';
import type { LonLat } from '../../../core/config.ts';
import { MAP_OPACITY, type ScoreKind } from '../colours.ts';
import type { City } from '../data.ts';
import { settings } from '../settings.ts';
import { useText } from '../text/index.ts';
import { createOverlay } from './overlay.ts';

// MapLibre does its heavy work in the background, and Vite needs to be told where that code is.
setWorkerUrl(workerUrl);

export type MapProblem = 'background' | 'map';

interface Props {
  city: City;
  kind: ScoreKind;
  limit: number;
  selected: LonLat | null;
  onSelect(at: LonLat): void;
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

export function MapView({ city, kind, limit, selected, onSelect, onProblem }: Props) {
  const text = useText();
  const box = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<MapLibre | null>(null);
  const latest = useRef({ onSelect, onProblem });
  useEffect(() => void (latest.current = { onSelect, onProblem }));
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
          style: style ?? plainStyle,
          // Leave out open sea: fit the scored cells, not the legal boundary.
          bounds,
          fitBoundsOptions: { padding: 12 },
          maxBounds: [[bounds[0][0] - 0.3, bounds[0][1] - 0.2], [bounds[1][0] + 0.3, bounds[1][1] + 0.2]],
          attributionControl: { customAttribution: city.dataset.attribution },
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
  }, [city, overlay]);

  useEffect(() => {
    overlay.paint(kind, limit);
    const source = map?.getSource<CanvasSource>('results');
    if (!map || !source) return;
    // A still canvas is only read again while it is "playing".
    source.play();
    const rest = () => source.pause();
    map.once('render', rest);
    map.triggerRepaint();
    return () => void map.off('render', rest);
  }, [map, overlay, kind, limit]);

  useEffect(() => {
    if (!map || !selected) return;
    const marker = new Marker({ color: '#b3361b' }).setLngLat(selected).addTo(map);
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    map.easeTo({ center: selected, zoom: Math.max(map.getZoom(), 13.5), duration: calm ? 0 : 600 });
    return () => void marker.remove();
  }, [map, selected]);

  return (
    <div className="map">
      <div ref={box} className="map-canvas" role="region" aria-label={text.mapLabel(city.dataset.area.label)} />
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
