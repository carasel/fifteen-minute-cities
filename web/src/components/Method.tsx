import type { RefObject } from 'react';
import { CLOSENESS } from '../../../core/scoring.ts';
import type { City } from '../data.ts';
import { amenityName, useText } from '../text/index.ts';

interface Props {
  city: City;
  dialog: RefObject<HTMLDialogElement | null>;
  /** The heading above the cautions, so that they can be opened directly. */
  cautions: RefObject<HTMLHeadingElement | null>;
}

export function Method({ city, dialog, cautions }: Props) {
  const text = useText();
  const { dataset, set } = city;
  const m = text.method;
  return (
    <>
      <button type="button" className="link" onClick={() => dialog.current?.showModal()}>
        {m.open}
      </button>
      <dialog ref={dialog} className="method" aria-label={m.title}>
        <div className="row">
          <h2>{m.title}</h2>
          <button type="button" onClick={() => dialog.current?.close()}>
            {m.close}
          </button>
        </div>
        <h3>{m.walkingTitle}</h3>
        <p>{m.walking(dataset.profile.speedKmh, dataset.grid.sizeMetres)}</p>
        <h3>{m.countsTitle}</h3>
        <dl>
          {set.types.map((type) => (
            <div key={type}>
              <dt>{amenityName(text, type, dataset.rules.types.find((t) => t.id === type)?.label)}</dt>
              <dd>{m.counts[type]}</dd>
            </div>
          ))}
        </dl>
        <h3>{m.scoresTitle}</h3>
        <p>{m.reach(set.types.length)}</p>
        <p>{m.closeness(CLOSENESS.full, CLOSENESS.none)}</p>
        <h3 ref={cautions} tabIndex={-1}>
          {m.cautionsTitle}
        </h3>
        <p>{m.cautionsIntro}</p>
        <dl>
          {m.cautions.map(({ title, text: words }) => (
            <div key={title}>
              <dt>{title}</dt>
              <dd>{words}</dd>
            </div>
          ))}
        </dl>
        <h3>{m.limitsTitle}</h3>
        <ul>
          {m.limits.map((limit) => (
            <li key={limit}>{limit}</li>
          ))}
        </ul>
        <h3>{m.sourceTitle}</h3>
        <p>{m.source(`${dataset.sources.map((s) => s.name).join(', ')} (${text.date(dataset.sourceDate)})`, text.date(dataset.buildDate))}</p>
      </dialog>
    </>
  );
}
