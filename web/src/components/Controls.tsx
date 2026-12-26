import { useId } from 'react';
import { MAX_CHOICE, MIN_CHOICE } from '../../../core/scoring.ts';
import { colourAt, css, MAP_OPACITY, type ScoreKind } from '../colours.ts';
import { useText } from '../text/index.ts';

interface Props {
  kind: ScoreKind;
  limit: number;
  types: number;
  onKind(kind: ScoreKind): void;
  onLimit(limit: number): void;
}

export function Controls({ kind, limit, types, onKind, onLimit }: Props) {
  const text = useText();
  const id = useId();
  return (
    <section className="controls">
      <div>
        <div className="row">
          <label htmlFor={id}>{text.time.label}</label>
          <output htmlFor={id}>{text.time.value(limit)}</output>
        </div>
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
        <div className="row ends" aria-hidden="true">
          <span>{MIN_CHOICE}</span>
          <span>{MAX_CHOICE}</span>
        </div>
      </div>
      <fieldset>
        <legend>{text.score.label}</legend>
        <div className="switch">
          {(['reach', 'closeness'] as const).map((option) => (
            <label key={option}>
              <input type="radio" name={`${id}-score`} checked={kind === option} onChange={() => onKind(option)} />
              <span>{text.score[option]}</span>
            </label>
          ))}
        </div>
        <p className="hint">{kind === 'reach' ? text.score.reachHint(types, limit) : text.score.closenessHint}</p>
      </fieldset>
      <Legend kind={kind} limit={limit} types={types} />
    </section>
  );
}

function Legend({ kind, limit, types }: { kind: ScoreKind; limit: number; types: number }) {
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
      <p className="hint">{text.legend.notScored}</p>
    </figure>
  );
}
