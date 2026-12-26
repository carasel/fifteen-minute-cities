import { z } from 'zod';
import { amenityTypeSchema, correctionSchema, type LonLat } from './config.ts';

/** Raise this whenever the format changes in a way that older readers would misread. */
export const FORMAT_VERSION = 1;
/** Travel times are kept up to this limit. Anything further is stored as null. */
export const MAX_MINUTES = 60;

const lonLat = z.tuple([z.number(), z.number()]);
const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

const datasetSchema = z
  .object({
    formatVersion: z.literal(FORMAT_VERSION),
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
    places: z.array(z.object({ osm: z.string(), name: z.string().nullable(), at: lonLat })),
    /** [column, row, minutes per type, index in `places` per type]. Null means beyond the limit. */
    cells: z.array(
      z.tuple([
        z.number().int(),
        z.number().int(),
        z.array(z.number().int().min(0).max(MAX_MINUTES).nullable()),
        z.array(z.number().int().min(0).nullable()),
      ]),
    ),
  })
  .superRefine((data, ctx) => {
    const n = data.types.length;
    const bad = data.cells.findIndex(
      ([, , minutes, nearest]) =>
        minutes.length !== n ||
        nearest.length !== n ||
        minutes.some((m, i) => (m === null) !== (nearest[i] === null)) ||
        nearest.some((p) => p !== null && p >= data.places.length),
    );
    if (bad >= 0) ctx.addIssue({ code: 'custom', message: `Cell ${bad} does not match the types or places.` });
  });

export type Dataset = z.infer<typeof datasetSchema>;
export type Cell = Dataset['cells'][number];

const indexSchema = z.object({
  formatVersion: z.literal(FORMAT_VERSION),
  datasets: z.array(z.object({ area: z.string(), profile: z.string(), sourceDate: day, path: z.string() })),
});
export type DatasetIndex = z.infer<typeof indexSchema>;

export class UnsupportedFormatError extends Error {}

function parse<T>(schema: z.ZodType<T>, raw: unknown, what: string): T {
  const version = (raw as { formatVersion?: unknown } | null)?.formatVersion;
  if (typeof version === 'number' && version !== FORMAT_VERSION)
    throw new UnsupportedFormatError(`This ${what} uses format ${version}, but only ${FORMAT_VERSION} is supported.`);
  const result = schema.safeParse(raw);
  if (result.success) return result.data;
  const issue = result.error.issues[0];
  throw new Error(`This ${what} is not valid. ${issue?.path.join('.')}: ${issue?.message}`);
}

export const parseDataset = (raw: unknown): Dataset => parse(datasetSchema, raw, 'dataset');
export const parseIndex = (raw: unknown): DatasetIndex => parse(indexSchema, raw, 'dataset index');

export function latestDataset(index: DatasetIndex, area: string, profile: string) {
  return index.datasets
    .filter((d) => d.area === area && d.profile === profile)
    .sort((a, b) => b.sourceDate.localeCompare(a.sourceDate))[0];
}

export function cellCentre(grid: Dataset['grid'], column: number, row: number): LonLat {
  return [grid.origin[0] + column * grid.step[0], grid.origin[1] + row * grid.step[1]];
}

/** The column and row containing a position, whether or not that cell is scored. */
export function cellAt(grid: Dataset['grid'], [lon, lat]: LonLat): [column: number, row: number] {
  // Adding 0 turns JavaScript's "-0" into a plain 0, so that columns and rows compare cleanly.
  return [Math.round((lon - grid.origin[0]) / grid.step[0]) + 0, Math.round((lat - grid.origin[1]) / grid.step[1]) + 0];
}
