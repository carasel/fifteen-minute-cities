import type { AmenityType, Correction, NameRule, TagRule } from './config.ts';
import { osmRef, type OsmElement } from './osm.ts';

type Tags = Record<string, string>;

/** OSM allows several values in one tag, separated by semicolons. */
export const tagsMatch = (tags: Tags, rule: TagRule) =>
  Object.entries(rule).every(([key, accepted]) => {
    const values = tags[key]?.split(';').map((value) => value.trim());
    return values !== undefined && (accepted.includes('*') || values.some((value) => accepted.includes(value)));
  });

const NAME_TAGS = ['name', 'name:en', 'name:cy', 'official_name', 'alt_name', 'brand', 'operator:brand'];
/** Treats typographic and plain apostrophes alike, and ignores capitals. */
const simplify = (text: string) => text.toLowerCase().replaceAll('’', "'").trim();
const namesOf = (tags: Tags) => NAME_TAGS.flatMap((key) => (tags[key] ? [simplify(tags[key])] : []));

/** True if any name contains the words, ignoring matches inside a longer word. */
const mentions = (names: string[], words: string) => {
  const pattern = simplify(words).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(?<![\\p{L}\\p{N}])${pattern}(?![\\p{L}\\p{N}])`, 'u');
  return names.some((name) => regex.test(name));
};

const nameMatches = (tags: Tags, rule: NameRule) => {
  if (rule.tags && !tagsMatch(tags, rule.tags)) return false;
  const names = namesOf(tags);
  return (
    (rule.names ?? []).some((name) => names.includes(simplify(name))) ||
    (rule.contains ?? []).some((words) => mentions(names, words))
  );
};

const isPrivate = (tags: Tags) => tagsMatch(tags, { access: ['private', 'no'] });
const isClosed = (tags: Tags) => tags['disused'] === 'yes' || tags['abandoned'] === 'yes';

export type Verdict = 'counts' | 'does-not-count' | 'unclear';

/** The one matcher behind every amenity type. Later layers override earlier ones. */
export function judge(element: OsmElement, type: AmenityType, corrections: readonly Correction[]): Verdict {
  // Layer 3: a reviewed correction for this exact place settles it.
  const correction = corrections.find((c) => c.type === type.id && c.place === osmRef(element));
  if (correction) return correction.counts ? 'counts' : 'does-not-count';

  const tags = element.tags ?? {};
  if (isPrivate(tags) || isClosed(tags)) return 'does-not-count';

  // Layer 2: brands and names.
  if (type.exclude.some((rule) => nameMatches(tags, rule))) return 'does-not-count';
  if (type.include.some((rule) => nameMatches(tags, rule))) return 'counts';

  // Layer 1: categories.
  if (!type.categories.some((rule) => tagsMatch(tags, rule))) return 'does-not-count';
  if (!type.qualify) return 'counts';

  const { yesTags, noTags, yesNames, noNames } = type.qualify;
  if (yesTags.some((rule) => tagsMatch(tags, rule))) return 'counts';
  if (noTags.some((rule) => tagsMatch(tags, rule))) return 'does-not-count';
  const names = namesOf(tags);
  if (yesNames.some((words) => mentions(names, words))) return 'counts';
  if (noNames.some((words) => mentions(names, words))) return 'does-not-count';
  return 'unclear';
}

export function matchPlaces(elements: readonly OsmElement[], type: AmenityType, corrections: readonly Correction[]) {
  const counted: OsmElement[] = [];
  const unclear: OsmElement[] = [];
  for (const element of elements) {
    const verdict = judge(element, type, corrections);
    if (verdict === 'counts') counted.push(element);
    if (verdict === 'unclear') unclear.push(element);
  }
  return { counted, unclear };
}

export const displayName = (element: OsmElement) =>
  element.tags?.['name'] ?? element.tags?.['name:en'] ?? element.tags?.['brand'] ?? null;

/** The parts of an address that are recorded, or undefined if there are none. */
export function addressOf({ tags = {} }: OsmElement): string | undefined {
  const street = tags['addr:street'] ?? tags['addr:place'];
  const number = tags['addr:housenumber'];
  // A number means nothing without its street.
  const line = street && number ? `${number} ${street}` : street;
  const parts = [tags['addr:housename'], line, tags['addr:postcode']].filter(Boolean);
  return parts.length > 0 ? parts.join(', ') : undefined;
}
