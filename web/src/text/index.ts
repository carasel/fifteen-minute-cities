import { createContext, useContext } from 'react';
import { en, type Text } from './en.ts';

export const languages: Record<string, Text> = { en };
export const TextContext = createContext<Text>(en);
export const useText = () => useContext(TextContext);

/** An area's name in a list, and within a sentence. Areas without words of their own use their label for both. */
export const areaName = (text: Text, id: string, label = id) => text.areas[id] ?? { name: label, inSentence: label };

/** Uses the language's own word for an amenity, or the dataset's label if it has none. */
export const amenityName = (text: Text, id: string, label = id) => text.amenities[id] ?? label;
