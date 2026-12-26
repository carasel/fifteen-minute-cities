import { describe, expect, test } from 'vitest';
import rawTypes from '../config/amenity-types.json';
import rawProfiles from '../config/profiles.json';
import rawSets from '../config/amenity-sets.json';
import { type AmenityType, type Correction, parseConfig } from './config.ts';
import { judge } from './matching.ts';
import { node } from './testing/fixtures.ts';

const config = parseConfig({
  types: rawTypes,
  sets: rawSets,
  profiles: rawProfiles,
  areas: [{ id: 'a', label: 'A', osmRelation: 1 }],
  corrections: {},
});
const type = (id: string) => config.types.find((t) => t.id === id) as AmenityType;
const verdict = (id: string, tags: Record<string, string>, corrections: Correction[] = []) =>
  judge(node(0, 0, tags, 7), type(id), corrections);
const fix = (id: string, counts: boolean): Correction => ({
  place: 'node/7', name: '', type: id, counts, reason: 'test', source: 'test',
});

test.each([
  ['groceries', { shop: 'supermarket', name: 'Lidl' }],
  ['groceries', { shop: 'convenience', name: 'Tesco Express' }],
  ['groceries', { shop: 'greengrocer', name: 'Pippins' }],
  ['groceries', { shop: 'frozen_food', name: 'Iceland' }],
  ['groceries', { shop: 'variety_store', name: 'Home Bargains' }],
  ['primary-school', { amenity: 'school', name: 'Albany Primary School' }],
  ['gp', { amenity: 'doctors', name: 'North Road Medical Practice' }],
  ['gp', { amenity: 'clinic', name: 'Radyr Health Centre' }],
  ['pharmacy', { amenity: 'pharmacy' }],
  ['pharmacy', { shop: 'chemist', name: 'Llanishen Pharmacy' }],
  ['pharmacy', { shop: 'chemist', name: 'Boots' }],
  ['park', { leisure: 'park' }],
  ['transit-stop', { highway: 'bus_stop' }],
  ['transit-stop', { railway: 'station' }],
  ['eating-out', { amenity: 'cafe' }],
  ['eating-out', { amenity: 'pub' }],
  ['eating-out', { amenity: 'restaurant' }],
  ['library', { amenity: 'library' }],
])('%s counts %j', (id, tags) => expect(verdict(id, tags)).toBe('counts'));

test.each([
  ['groceries', { shop: 'variety_store', name: 'Rainbow Bargain' }],
  ['groceries', { shop: 'clothes' }],
  ['gp', { amenity: 'doctors', name: 'Carrington Chiropody' }],
  ['gp', { amenity: 'clinic', name: 'Cardiff Treatment Rooms' }],
  ['pharmacy', { shop: 'chemist', name: 'Savers' }],
  ['park', { leisure: 'park', access: 'private' }],
  ['library', { amenity: 'library', access: 'no' }],
])('%s does not count %j', (id, tags) => expect(verdict(id, tags)).toBe('does-not-count'));

test('reads lists of values in one tag', () => {
  expect(verdict('groceries', { shop: 'convenience;alcohol' })).toBe('counts');
});

describe.each(config.types.map((t) => t.id))('%s can be changed through data alone', (id) => {
  const base = type(id);
  const counting = Object.fromEntries(Object.entries(base.categories[0]!).map(([key, values]) => [key, values[0]!]));
  const named = { ...counting, name: 'Primary Example' };
  test('by category', () => {
    const changed = { ...base, categories: [...base.categories, { leisure: ['test_category'] }], qualify: undefined };
    expect(judge(node(0, 0, { leisure: 'test_category' }), base, [])).toBe('does-not-count');
    expect(judge(node(0, 0, { leisure: 'test_category' }), changed, [])).toBe('counts');
  });
  test('by brand or name', () => {
    expect(judge(node(0, 0, named), { ...base, exclude: [{ names: ['primary example'] }] }, [])).toBe('does-not-count');
    const include = [{ names: ['Oddity'], tags: { shop: ['test'] } }];
    expect(judge(node(0, 0, { shop: 'test', name: 'Oddity' }), { ...base, include }, [])).toBe('counts');
    expect(judge(node(0, 0, { shop: 'test', name: 'Other' }), { ...base, include }, [])).toBe('does-not-count');
  });
  test('by single place', () => {
    expect(verdict(id, named)).toBe('counts');
    expect(verdict(id, named, [fix(id, false)])).toBe('does-not-count');
    expect(verdict(id, {}, [fix(id, true)])).toBe('counts');
  });
});

describe('school levels', () => {
  const school = (name: string, more = {}) => verdict('primary-school', { amenity: 'school', name, ...more });
  test('English and Welsh names', () => {
    expect(school('Whitchurch Primary School')).toBe('counts');
    expect(school('Ysgol Gynradd Radnor')).toBe('counts');
    expect(school('Ysgol X', { 'name:en': 'X Primary School' })).toBe('counts');
    expect(school('Cardiff High School')).toBe('does-not-count');
    expect(school('Ysgol Gyfun Gymraeg Glantaf')).toBe('does-not-count');
  });
  test('explicit level beats the name', () => {
    expect(school('Old Primary Buildings', { school: 'secondary' })).toBe('does-not-count');
  });
  test('uncertain schools are reported, not guessed', () => {
    expect(school('Ysgol Pencae')).toBe('unclear');
  });
  test('a correction beats everything', () => {
    const tags = { amenity: 'school', name: 'Cardiff High School', school: 'secondary' };
    expect(verdict('primary-school', tags, [fix('primary-school', true)])).toBe('counts');
  });
  test('corrections only affect their own type', () => {
    expect(verdict('park', { leisure: 'park' }, [fix('library', false)])).toBe('counts');
  });
});
