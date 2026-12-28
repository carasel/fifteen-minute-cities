import { useId } from 'react';
import { type AreaEntry, canCompare } from '../data.ts';
import { areaName, useText } from '../text/index.ts';

export interface AreaChoiceProps {
  areas: readonly AreaEntry[];
  /** The area on the page. */
  shown: string;
  /** The area asked for, which differs from `shown` while it loads. */
  chosen: string;
  /** An area that could not be loaded. */
  failed: string | null;
  onChoose(area: string): void;
}

export function AreaChoice({ areas, shown, chosen, failed, onChoose }: AreaChoiceProps) {
  const text = useText();
  const id = useId();
  const nameOf = (area: string) => areaName(text, area, areas.find((entry) => entry.area === area)?.label);
  if (areas.length < 2) return null;
  return (
    <div className="area">
      <label htmlFor={id}>{text.area.label}</label>
      <select id={id} value={chosen} onChange={(event) => onChoose(event.target.value)}>
        {areas.map(({ area }) => (
          <option key={area} value={area}>
            {nameOf(area).name}
          </option>
        ))}
      </select>
      <p role="status">{chosen === shown ? '' : text.area.loading(nameOf(chosen).inSentence)}</p>
      {failed !== null && <p role="alert">{text.area.failed(nameOf(failed).inSentence, nameOf(shown).inSentence)}</p>}
      {!canCompare(areas) && <p>{text.area.notComparable}</p>}
    </div>
  );
}
