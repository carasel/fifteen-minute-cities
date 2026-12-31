import { afterEach, expect, test } from 'vitest';
import { en } from './en.ts';
import { chooseLanguage, creditFor, languages } from './index.ts';

afterEach(() => void delete languages['cy']);

test('a listed language is used if the address or the browser asks for it', () => {
  expect(chooseLanguage('', ['cy-GB', 'en-GB'])).toBe('en');
  languages['cy'] = en;
  expect(chooseLanguage('', ['cy-GB', 'en-GB'])).toBe('cy');
  expect(chooseLanguage('', ['en-GB', 'cy'])).toBe('en');
  expect(chooseLanguage('?area=cardiff&lang=cy', ['en-GB'])).toBe('cy');
  expect(chooseLanguage('?lang=xx', ['cy'])).toBe('cy');
  expect(chooseLanguage('?lang=constructor', [])).toBe('en');
});

test('credits are translated, but never lost', () => {
  const dataset = { sources: [{ name: 'OpenStreetMap' }], attribution: 'As the dataset says' };
  expect(creditFor({ ...en, credits: { OpenStreetMap: 'Diolch' } }, dataset)).toBe('Diolch');
  expect(creditFor(en, { ...dataset, sources: [...dataset.sources, { name: 'New source' }] })).toBe('As the dataset says');
});
