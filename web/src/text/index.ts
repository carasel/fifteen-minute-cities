import { createContext, useContext } from 'react';
import { en, type Text } from './en.ts';

/** Every language on offer, by its code, such as `cy` for Welsh. */
export const languages: Record<string, Text> = { en };

/** The language in the page's address, such as `?lang=cy`, or else the first of the browser's that we have. */
export function chooseLanguage(address = location.search, preferred: readonly string[] = navigator.languages): string {
  const wanted = [new URLSearchParams(address).get('lang') ?? '', ...preferred];
  // Regional kinds, such as "cy-GB", use the general one.
  return wanted.map((code) => code.toLowerCase().split('-')[0] as string).find((code) => Object.hasOwn(languages, code)) ?? 'en';
}

export const TextContext = createContext<Text>(en);
export const useText = () => useContext(TextContext);

/** An area's name in a list, and within a sentence. Areas without words of their own use their label for both. */
export const areaName = (text: Text, id: string, label = id) => text.areas[id] ?? { name: label, inSentence: label };

/** The credit for a dataset's sources. Falls back to the dataset's own words if the language lacks any of them. */
export function creditFor(text: Text, { sources, attribution }: { sources: readonly { name: string }[]; attribution: string }) {
  const credits = sources.map(({ name }) => text.credits[name]);
  return credits.every((credit) => credit !== undefined) ? credits.join(' | ') : attribution;
}

/** Uses the language's own word for an amenity, or the dataset's label if it has none. */
export const amenityName = (text: Text, id: string, label = id) => text.amenities[id] ?? label;
