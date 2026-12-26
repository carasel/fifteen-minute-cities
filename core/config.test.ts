import { expect, test } from 'vitest';
import { parseConfig } from './config.ts';

const valid = () => ({
  types: [{ id: 'park', label: 'Park', categories: [{ leisure: ['park'] }] }] as Record<string, unknown>[],
  sets: [{ id: 'everyday', label: 'Everyday', types: ['park'], default: true }],
  profiles: [{ id: 'walk', label: 'Walk', speedKmh: 4.8, highways: ['footway'] }],
  areas: [{ id: 'cardiff', label: 'Cardiff', osmRelation: 1 }],
  corrections: { cardiff: [] as Record<string, unknown>[] },
});

test('accepts category, brand and single-place rules', () => {
  const raw = valid();
  raw.types[0]!['include'] = [{ names: ['Big Park'], tags: { leisure: ['garden'] } }];
  raw.types[0]!['exclude'] = [{ contains: ['car park'] }];
  raw.corrections.cardiff.push({ place: 'way/5', name: 'X', type: 'park', counts: false, reason: 'r', source: 's' });
  expect(parseConfig(raw).types[0]?.include).toHaveLength(1);
});

test('names the set and the missing type', () => {
  const raw = valid();
  raw.sets[0]!.types.push('zoo');
  expect(() => parseConfig(raw)).toThrow('Amenity set "everyday" uses unknown type "zoo"');
});

test('needs exactly one default set', () => {
  const two = valid();
  two.sets.push({ id: 'other', label: 'Other', types: ['park'], default: true });
  expect(() => parseConfig(two)).toThrow('Exactly one amenity set must be the default, but 2 are');
  const none = valid();
  none.sets[0]!.default = false;
  expect(() => parseConfig(none)).toThrow('but 0 are');
});

test('rejects misspelt settings, duplicates and corrections for unknown types or areas', () => {
  const misspelt = valid();
  misspelt.types[0]!['exlude'] = [];
  expect(() => parseConfig(misspelt)).toThrow('exlude');
  const twice = valid();
  twice.types.push({ ...twice.types[0]! });
  expect(() => parseConfig(twice)).toThrow('two entries for amenity type "park"');
  const wrong = valid();
  wrong.corrections.cardiff.push({ place: 'way/5', name: 'X', type: 'zoo', counts: true, reason: 'r', source: 's' });
  expect(() => parseConfig(wrong)).toThrow('unknown type "zoo"');
  expect(() => parseConfig({ ...valid(), corrections: { atlantis: [] } })).toThrow('unknown area "atlantis"');
});
