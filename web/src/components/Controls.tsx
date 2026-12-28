import { useId } from 'react';
import { MAX_CHOICE, MIN_CHOICE } from '../../../core/scoring.ts';
import { colourAt, css, MAP_OPACITY, type ScoreKind } from '../colours.ts';
import { useText } from '../text/index.ts';

interface Props {
  kind: ScoreKind;
  limit: number;
  types: number;
  /** Whether squares away from homes are left uncoloured. */
  onlyHomes: boolean;
  onKind(kind: ScoreKind): void;
  onLimit(limit: number): void;
  /** Opens the full list of cautions. */
  onCautions(): void;
}

export function Controls({ kind, limit, types, onlyHomes, onKind, onLimit, onCautions }: Props) {
  const text = useText();
  const id = useId();
  return (
    <section className="controls" aria-labelledby={`${id}-heading`}>
      <h2 id={`${id}-heading`}>{text.score.heading}</h2>
      <div>
        <div className="row">
          <label htmlFor={id}>{text.time.label}</label>
          <output htmlFor={id}>{text.time.value(limit)}</output>
        </div>
        <div className="row slider">
          <span aria-hidden="true">{MIN_CHOICE}</span>
          <input
            id={id}
            type="range"
            min={MIN_CHOICE}
            max={MAX_CHOICE}
            step={1}
            value={limit}
            aria-valuetext={text.time.value(limit)}
            onChange={(event) => onLimit(Number(event.target.value))}
          />
          <span aria-hidden="true">{MAX_CHOICE}</span>
        </div>
      </div>
      <fieldset>
        <legend className="unseen">{text.score.label}</legend>
        <div className="switch">
          {(['reach', 'closeness'] as const).map((option) => (
            <label key={option}>
              <input type="radio" name={`${id}-score`} checked={kind === option} onChange={() => onKind(option)} />
              <span>{text.score[option]}</span>
            </label>
          ))}
        </div>
        <p className="hint">{kind === 'reach' ? text.score.reachHint(types, limit) : text.score.closenessHint} {onlyHomes ? text.legend.notScoredHomes : text.legend.notScored}</p>
      </fieldset>
      <p className="caution">
        {text.caution.short}{' '}
        <button type="button" className="link" onClick={onCautions}>
          {text.caution.more}
        </button>
      </p>
    </section>
  );
}

/** Sits beside the map, not with the controls, so that it is always in view. */
export function Legend({ kind, limit, types, onlyHomes }: { kind: ScoreKind; limit: number; types: number; onlyHomes: boolean }) {
  const text = useText();
  const steps = kind === 'reach' ? types : 10;
  const values = Array.from({ length: steps + 1 }, (_, i) => i);
  return (
    <figure className="legend">
      <figcaption>{kind === 'reach' ? text.legend.reach(limit) : text.legend.closeness}</figcaption>
      <ol>
        {values.map((value) => (
          <li key={value}>
            <i>
              <b style={{ background: css(colourAt(value / steps)), opacity: MAP_OPACITY }} />
            </i>
            <span>{kind === 'reach' ? value : value * 10}</span>
          </li>
        ))}
      </ol>
      <p className="blank">
        <i /> {onlyHomes ? text.legend.blankHomes : text.legend.blank}
      </p>
    </figure>
  );
}
