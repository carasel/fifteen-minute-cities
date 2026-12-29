import { z } from 'zod';
import { amenityTypeSchema, correctionSchema, homesSchema, type LonLat } from './config.ts';
import { type Entry, fromSteps, packTimes, toSteps, unpackTimes } from './packing.ts';

/**
 * Raise this whenever the format changes in a way that older readers would misread.
 * Version 2 added a separate file of street-level times, and stores times as runs
 * (see packing.ts). Version 1 can still be read.
 */
export const FORMAT_VERSION = 2;
const READABLE_VERSIONS: readonly number[] = [1, 2];
const INDEX_VERSION = 1;
/** Travel times are kept up to this limit. Anything further is stored as null. */
export const MAX_MINUTES = 60;

const lonLat = z.tuple([z.number(), z.number()]);
const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

const whole = z.number().int();
const packedTimes = { minutes: z.array(z.array(whole.min(0).nullable())), nearest: z.array(z.array(whole.min(0).nullable())) };

/** What every version has in common. */
const common = z.object({
  area: z.object({
    id: z.string(),
    label: z.string(),
    /** Rings of [longitude, latitude]. A point inside an odd number of them is in the area. */
    boundary: z.array(z.array(lonLat).min(4)).min(1),
  }),
  profile: z.object({ id: z.string(), label: z.string(), speedKmh: z.number().positive() }),
  sourceDate: day,
  buildDate: day,
  sources: z.array(z.object({ name: z.string(), url: z.string() })).min(1),
  attribution: z.string().min(1),
  /** The amenity definitions used, so a changed rule is not mistaken for a changed city. */
  rules: z.object({
    fingerprint: z.string().min(1),
    types: z.array(amenityTypeSchema).min(1),
    corrections: z.array(correctionSchema),
    /** Present if only cells near homes are scored. Earlier datasets scored every cell near a street. */
    homes: homesSchema.optional(),
  }),
  /** Cell centres are origin + [column * step[0], row * step[1]]. */
  grid: z.object({
    shape: z.literal('square'),
    sizeMetres: z.number().positive(),
    origin: lonLat,
    step: z.tuple([z.number().positive(), z.number().positive()]),
  }),
  /** The order of amenity types in every cell. */
  types: z.array(z.string()).min(1),
  places: z.array(z.object({ osm: z.string(), name: z.string().nullable(), at: lonLat, address: z.string().optional() })),
});

/** [column, row, minutes per type, index in `places` per type]. Null means beyond the limit. */
const version1 = common.extend({
  formatVersion: z.literal(1),
  cells: z.array(
    z.tuple([whole, whole, z.array(whole.min(0).max(MAX_MINUTES).nullable()), z.array(whole.min(0).nullable())]),
  ),
});

const version2 = common.extend({
  formatVersion: z.literal(2),
  buildId: z.string().min(1),
  /** Scored cells as strips: [row, first column, how many]. Times follow in the same order. */
  strips: z.array(z.tuple([whole, whole, whole.min(1)])),
  ...packedTimes,
});

/** Whether an entry has a time and a known place for the same types, and covers every type. */
function linesUp(
  [, , minutes, nearest]: Entry,
  { types, places }: { types: readonly unknown[]; places: readonly unknown[] },
): boolean {
  return (
    minutes.length === types.length &&
    nearest.length === types.length &&
    minutes.every((m, i) => (m === null) === (nearest[i] === null) && (m === null || m <= MAX_MINUTES)) &&
    nearest.every((p) => p === null || p < places.length)
  );
}

/** Times along every street, kept apart from the dataset so that the overview can load first. */
const streetsSchema = z.object({
  formatVersion: z.literal(FORMAT_VERSION),
  buildId: z.string().min(1),
  /** Each street's name and number of points. The name is null for unnamed paths and service roads. */
  streets: z.array(z.tuple([z.string().nullable(), whole.min(1)])),
  /** Metres east and north of the grid's origin, each as the change from the point before. */
  east: z.array(whole),
  north: z.array(whole),
  ...packedTimes,
});

/** A dataset once loaded. Files store the cells more compactly. */
export type Dataset = z.infer<typeof common> & {
  formatVersion: 1 | 2;
  /** Shared by the files of one build, so that they are never mixed up. */
  buildId?: string;
  cells: Entry[];
};
export type Cell = Entry;

export interface Streets {
  formatVersion: 2;
  buildId: string;
  /** Points are [metres east, metres north, minutes per type, index in `places` per type]. */
  streets: { name: string | null; points: Entry[] }[];
}

const indexSchema = z.object({
  formatVersion: z.literal(INDEX_VERSION),
  datasets: z.array(
    z.object({
      area: z.string(),
      profile: z.string(),
      sourceDate: day,
      path: z.string(),
      /** Street-level times, which datasets in format 1 do not have. */
      streets: z.string().optional(),
      /** The area's name, for lists. */
      label: z.string().optional(),
      /** The rules' fingerprint. Datasets with the same one can be compared. */
      rules: z.string().optional(),
      /** Roughly where the area is, so that a spot can be matched to an area before its results are loaded. */
      outline: z.array(z.array(lonLat).min(4)).optional(),
    }),
  ),
});
export type DatasetIndex = z.infer<typeof indexSchema>;

export class UnsupportedFormatError extends Error {}

function parse<T>(schema: z.ZodType<T>, raw: unknown, what: string, readable: readonly number[]): T {
  const version = (raw as { formatVersion?: unknown } | null)?.formatVersion;
  if (typeof version === 'number' && !readable.includes(version))
    throw new UnsupportedFormatError(`This ${what} uses format ${version}, but only ${readable.join(' and ')} can be read.`);
  const result = schema.safeParse(raw);
  if (result.success) return result.data;
  const issue = result.error.issues[0];
  throw new Error(`This ${what} is not valid. ${issue?.path.join('.')}: ${issue?.message}`);
}

export function parseDataset(raw: unknown): Dataset {
  if ((raw as { formatVersion?: unknown } | null)?.formatVersion === 1)
    return checkCells(parse(version1, raw, 'dataset', READABLE_VERSIONS));
  const { strips, minutes, nearest, ...rest } = parse(version2, raw, 'dataset', READABLE_VERSIONS);
  const positions = strips.flatMap(([row, first, count]) =>
    Array.from({ length: count }, (_, i): [number, number] => [first + i, row]),
  );
  const cells = unpackTimes(positions, { minutes, nearest }, rest.types.length);
  if (!cells) throw new Error('This dataset is not valid. Its times do not match its cells or types.');
  return checkCells({ ...rest, cells });
}

function checkCells(dataset: Dataset): Dataset {
  const bad = dataset.cells.findIndex((cell) => !linesUp(cell, dataset));
  if (bad >= 0) throw new Error(`This dataset is not valid. Cell ${bad} does not match the types or places.`);
  return dataset;
}

/** The form in which a dataset is saved. */
export function packDataset({ cells, ...rest }: Dataset): unknown {
  const strips: [row: number, first: number, count: number][] = [];
  for (const [column, row] of cells) {
    const last = strips.at(-1);
    if (last && last[0] === row && last[1] + last[2] === column) last[2]++;
    else strips.push([row, column, 1]);
  }
  return { ...rest, strips, ...packTimes(cells, rest.types.length) };
}

export const parseIndex = (raw: unknown): DatasetIndex => parse(indexSchema, raw, 'dataset index', [INDEX_VERSION]);
export const emptyIndex = (): DatasetIndex => ({ formatVersion: INDEX_VERSION, datasets: [] });

/** Checks street-level times, including that they come from the same build as the dataset. */
export function parseStreets(raw: unknown, dataset: Dataset): Streets {
  const { streets, east, north, minutes, nearest, buildId, formatVersion } = parse(streetsSchema, raw, 'street file', [FORMAT_VERSION]);
  if (buildId !== dataset.buildId) throw new Error('This street file belongs to a different build of the dataset.');
  const xs = fromSteps(east);
  const ys = fromSteps(north);
  const positions = xs.map((x, i): [number, number] => [x, ys[i] as number]);
  const points = unpackTimes(positions, { minutes, nearest }, dataset.types.length);
  const expected = streets.reduce((total, [, count]) => total + count, 0);
  if (!points || xs.length !== ys.length || points.length !== expected || !points.every((point) => linesUp(point, dataset)))
    throw new Error('This street file does not match the types or places of the dataset.');
  let start = 0;
  return {
    formatVersion,
    buildId,
    streets: streets.map(([name, count]) => ({ name, points: points.slice(start, (start += count)) })),
  };
}

export function latestDataset(index: DatasetIndex, area: string, profile: string) {
  return index.datasets
    .filter((d) => d.area === area && d.profile === profile)
    .sort((a, b) => b.sourceDate.localeCompare(a.sourceDate))[0];
}

/** The newest dataset of every area. */
export const latestOfEach = (index: DatasetIndex, profile: string) =>
  [...new Set(index.datasets.map((d) => d.area))].flatMap((area) => latestDataset(index, area, profile) ?? []);

export function cellCentre(grid: Dataset['grid'], column: number, row: number): LonLat {
  return [grid.origin[0] + column * grid.step[0], grid.origin[1] + row * grid.step[1]];
}

/** The column and row containing a position, whether or not that cell is scored. */
export function cellAt(grid: Dataset['grid'], [lon, lat]: LonLat): [column: number, row: number] {
  // Adding 0 turns JavaScript's "-0" into a plain 0, so that columns and rows compare cleanly.
  return [Math.round((lon - grid.origin[0]) / grid.step[0]) + 0, Math.round((lat - grid.origin[1]) / grid.step[1]) + 0];
}

/** The form in which street-level times are saved. */
export function packStreets({ streets, ...rest }: Streets, types: number): unknown {
  const points = streets.flatMap((street) => street.points);
  return {
    ...rest,
    streets: streets.map(({ name, points: own }) => [name, own.length]),
    east: toSteps(points.map((point) => point[0])),
    north: toSteps(points.map((point) => point[1])),
    ...packTimes(points, types),
  };
}
