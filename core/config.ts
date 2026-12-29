import { z } from 'zod';

const id = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'use lower-case words joined by hyphens');

/** OpenStreetMap tags that must all match. Each lists its accepted values; "*" accepts any. */
const tagRule = z
  .record(z.string(), z.array(z.string()).min(1))
  .refine((rule) => Object.keys(rule).length > 0, 'list at least one tag');

/** Matches a brand or name: `names` in full, `contains` anywhere. Capitals are ignored. */
const nameRule = z
  .strictObject({
    names: z.array(z.string()).optional(),
    contains: z.array(z.string()).optional(),
    tags: tagRule.optional(),
  })
  .refine((rule) => rule.names?.length || rule.contains?.length, 'list some names or contains');

const amenityType = z.strictObject({
  id,
  /** Used when a language has no text of its own for this type. */
  label: z.string().min(1),
  /** A picture in web/src/icons, without ".svg". Types without one get a plain dot. */
  icon: id.optional(),
  /** Layer 1: a place counts if it matches any of these. */
  categories: z.array(tagRule).min(1),
  /** Layer 2: brands or names to add. Tags are needed so we know what to download. */
  include: z.array(nameRule.refine((rule) => rule.tags, 'an include rule needs tags')).default([]),
  /** Layer 2: brands or names to leave out. These beat includes. */
  exclude: z.array(nameRule).default([]),
  /**
   * For categories too broad to trust, such as "school". A place must show it
   * qualifies; one that shows neither is left out and reported for review.
   */
  qualify: z
    .strictObject({
      yesTags: z.array(tagRule).default([]),
      noTags: z.array(tagRule).default([]),
      yesNames: z.array(z.string()).default([]),
      noNames: z.array(z.string()).default([]),
    })
    .optional(),
});

const amenitySet = z.strictObject({
  id,
  label: z.string().min(1),
  types: z.array(id).min(1),
  default: z.boolean().default(false),
});

const profile = z.strictObject({
  id,
  label: z.string().min(1),
  speedKmh: z.number().positive(),
  /** Values of the OSM "highway" tag this traveller may use. */
  highways: z.array(z.string()).min(1),
  /** Roads used only when one of `permittedBy` matches, such as busy trunk roads. */
  restrictedHighways: z.array(z.string()).default([]),
  permittedBy: z.array(tagRule).default([]),
  /** Tags that close a street, unless `reopenedBy` matches. */
  closedBy: z.array(tagRule).default([]),
  reopenedBy: z.array(tagRule).default([]),
});

const longitudeLatitude = z.tuple([z.number().min(-180).max(180), z.number().min(-90).max(90)]);

const area = z.strictObject({
  id,
  label: z.string().min(1),
  osmRelation: z.number().int().positive(),
  /** Trims the boundary to a box, for areas whose legal limits run far out to sea. */
  within: z
    .strictObject({ west: z.number(), south: z.number(), east: z.number(), north: z.number() })
    .refine((box) => box.west < box.east && box.south < box.north, 'west must be less than east, and south less than north')
    .optional(),
  /** Places whose results we know. A build that contradicts one fails. */
  checks: z
    .array(
      z.strictObject({
        name: z.string().min(1),
        point: longitudeLatitude,
        type: id,
        minMinutes: z.number().optional(),
        maxMinutes: z.number().optional(),
      }),
    )
    .default([]),
});

const correction = z.strictObject({
  /** For example "node/123". */
  place: z.string().regex(/^(node|way|relation)\/\d+$/),
  /** Only to make this file readable. */
  name: z.string(),
  type: id,
  counts: z.boolean(),
  reason: z.string().min(1),
  source: z.string().min(1),
});

/** What shows that people live nearby. Only cells close to one of these are scored. */
const homes = z.strictObject({
  /** How close a cell's middle must be to a home or street. */
  metres: z.number().positive(),
  /** Buildings that count as homes, unless their other tags show another use. */
  buildings: z.array(z.strictObject({ tags: tagRule, unless: z.array(tagRule).default([]) })).min(1),
  /** Streets where people live, which cover new estates whose houses are not mapped yet. */
  streets: z.array(tagRule).default([]),
});

const configSchema = z
  .strictObject({
    types: z.array(amenityType).min(1),
    sets: z.array(amenitySet).min(1),
    profiles: z.array(profile).min(1),
    areas: z.array(area).min(1),
    corrections: z.record(z.string(), z.array(correction)),
    /** Without this, every cell near a street is scored. */
    homes: homes.optional(),
  })
  .superRefine((config, ctx) => {
    const fail = (message: string) => ctx.addIssue({ code: 'custom', message });
    const types = new Set(config.types.map((type) => type.id));
    for (const [what, list] of Object.entries({
      'amenity type': config.types,
      'amenity set': config.sets,
      profile: config.profiles,
      area: config.areas,
    })) {
      const seen = new Set<string>();
      for (const item of list) {
        if (seen.has(item.id)) fail(`There are two entries for ${what} "${item.id}".`);
        seen.add(item.id);
      }
    }
    for (const set of config.sets)
      for (const type of set.types)
        if (!types.has(type)) fail(`Amenity set "${set.id}" uses unknown type "${type}".`);
    const defaults = config.sets.filter((set) => set.default).length;
    if (defaults !== 1) fail(`Exactly one amenity set must be the default, but ${defaults} are.`);
    for (const a of config.areas)
      for (const check of a.checks)
        if (!types.has(check.type)) fail(`Check "${check.name}" uses unknown type "${check.type}".`);
    for (const [areaId, list] of Object.entries(config.corrections)) {
      if (!config.areas.some((a) => a.id === areaId)) fail(`Corrections exist for unknown area "${areaId}".`);
      for (const item of list)
        if (!types.has(item.type)) fail(`The correction for "${item.name}" uses unknown type "${item.type}".`);
    }
    const verdicts = new Map<string, boolean>();
    for (const item of Object.values(config.corrections).flat()) {
      const key = `${item.place} ${item.type}`;
      if ((verdicts.get(key) ?? item.counts) !== item.counts)
        fail(`Corrections disagree about whether "${item.name}" (${item.place}) counts as "${item.type}".`);
      verdicts.set(key, item.counts);
    }
  });

export type TagRule = z.infer<typeof tagRule>;
export type NameRule = z.infer<typeof nameRule>;
export type AmenityType = z.infer<typeof amenityType>;
export type AmenitySet = z.infer<typeof amenitySet>;
export type Profile = z.infer<typeof profile>;
export type Area = z.infer<typeof area>;
export type Box = NonNullable<Area['within']>;
export type Correction = z.infer<typeof correction>;
export type Homes = z.infer<typeof homes>;
export type Config = z.infer<typeof configSchema>;
export type LonLat = [longitude: number, latitude: number];

export { amenityType as amenityTypeSchema, amenitySet as amenitySetSchema, correction as correctionSchema, homes as homesSchema };

/** Every area's corrections as one list. A place has the same reference everywhere, so a correction does too. */
export function allCorrections({ corrections }: Pick<Config, 'corrections'>): Correction[] {
  const seen = new Map<string, Correction>();
  for (const item of Object.values(corrections).flat()) {
    const key = `${item.place} ${item.type}`;
    if (!seen.has(key)) seen.set(key, item);
  }
  return [...seen.values()];
}

export function parseConfig(raw: unknown): Config {
  const result = configSchema.safeParse(raw);
  if (result.success) return result.data;
  const problems = result.error.issues.map((issue) =>
    issue.path.length ? `${issue.path.join('.')}: ${issue.message}` : issue.message,
  );
  throw new Error(`The configuration has problems:\n- ${problems.join('\n- ')}`);
}
