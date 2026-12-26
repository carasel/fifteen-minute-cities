import { type FormEvent, useId, useState } from 'react';
import type { LonLat } from '../../../core/config.ts';
import type { createSearch, Match } from '../search/search.ts';
import { useText } from '../text/index.ts';

interface Props {
  area: string;
  search: ReturnType<typeof createSearch>;
  onFound(at: LonLat): void;
}

export function SearchBox({ area, search, onFound }: Props) {
  const text = useText();
  const id = useId();
  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [matches, setMatches] = useState<Match[]>([]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy || !query.trim()) return;
    setBusy(true);
    setMatches([]);
    setMessage(text.search.searching);
    const result = await search(query);
    setBusy(false);
    if (result.kind === 'found') {
      const [first] = result.matches;
      if (result.matches.length === 1 && first) {
        setMessage(first.label);
        onFound(first.at);
      } else {
        setMessage(text.search.choose);
        setMatches(result.matches);
      }
    } else setMessage(result.kind === 'outside' ? text.search.outside(area) : text.search[result.kind]);
  }

  return (
    <form className="search" role="search" onSubmit={(event) => void submit(event)}>
      <label htmlFor={id}>{text.search.label}</label>
      <div className="search-row">
        <input
          id={id}
          type="search"
          value={query}
          placeholder={text.search.placeholder}
          autoComplete="off"
          aria-describedby={`${id}-privacy`}
          onChange={(event) => setQuery(event.target.value)}
        />
        <button type="submit" disabled={busy}>
          {text.search.button}
        </button>
      </div>
      <p className="message" role="status">
        {message}
      </p>
      {matches.length > 0 && (
        <ul className="matches">
          {matches.map((match) => (
            <li key={match.label}>
              <button
                type="button"
                onClick={() => {
                  setMatches([]);
                  setMessage(match.label);
                  onFound(match.at);
                }}
              >
                {match.label}
              </button>
            </li>
          ))}
        </ul>
      )}
      <p className="hint" id={`${id}-privacy`}>
        {text.search.privacy}
      </p>
    </form>
  );
}
