import type { Area, LonLat } from './config.ts';
import { clipRing, joinRings } from './geometry.ts';

/** The parts of an OpenStreetMap (Overpass) reply that we use. */
export interface OsmElement {
  type: 'node' | 'way' | 'relation';
  id: number;
  tags?: Record<string, string>;
  lat?: number;
  lon?: number;
  /** Given instead of an outline when only a rough position was asked for. */
  center?: { lat: number; lon: number };
  /** Way only: node ids, matching `geometry` one for one. */
  nodes?: number[];
  geometry?: ({ lat: number; lon: number } | null)[];
  members?: { type: string; role: string; geometry?: ({ lat: number; lon: number } | null)[] }[];
}

export const osmRef = (element: OsmElement) => `${element.type}/${element.id}`;

const line = (geometry: OsmElement['geometry']): LonLat[] =>
  (geometry ?? []).flatMap((p) => (p ? [[p.lon, p.lat] as LonLat] : []));

/** The lines that make up an element's outline: none for a node, several for some relations. */
export function outlineOf(element: OsmElement): LonLat[][] {
  if (element.type === 'way') return [line(element.geometry)].filter((l) => l.length > 1);
  if (element.type === 'relation')
    return (element.members ?? [])
      .filter((m) => m.type === 'way' && (m.role === 'outer' || m.role === 'inner' || m.role === ''))
      .map((m) => line(m.geometry))
      .filter((l) => l.length > 1);
  return [];
}

/** The closed rings around an area, trimmed if its settings ask for that. */
export function boundaryOf(element: OsmElement, { label, within }: Pick<Area, 'label' | 'within'>): LonLat[][] {
  const rings = joinRings(outlineOf(element));
  if (rings.length === 0) throw new Error(`No boundary was found for ${label}.`);
  if (!within) return rings;
  const trimmed = rings.map((ring) => clipRing(ring, within)).filter((ring) => ring.length > 0);
  if (trimmed.length === 0) throw new Error(`The "within" box for ${label} doesn't overlap its boundary.`);
  return trimmed;
}

/** One representative position, or null if the element has none. */
export function positionOf(element: OsmElement): LonLat | null {
  if (element.lon !== undefined && element.lat !== undefined) return [element.lon, element.lat];
  if (element.center) return [element.center.lon, element.center.lat];
  const points = outlineOf(element).flat();
  if (points.length === 0) return null;
  const lons = points.map((p) => p[0]);
  const lats = points.map((p) => p[1]);
  return [(Math.min(...lons) + Math.max(...lons)) / 2, (Math.min(...lats) + Math.max(...lats)) / 2];
}
