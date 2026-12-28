import { type FormEvent, useEffect, useId, useRef, useState } from 'react';
import type { LonLat } from '../../../core/config.ts';
import type { createSearch, Match } from '../search/search.ts';
import { useText } from '../text/index.ts';

interface Props {
  area: string;
  /** Other areas people can choose, named as in a sentence. */
  others: string[];
  search: ReturnType<typeof createSearch>;
  onFound(at: LonLat): void;
}

/**
 * One row until it is used. To clear it, give it a new `key`: this also makes it
 * ignore a search that is still running.
 */
export function SearchBox({ area, others, search, onFound }: Props) {
  const text = useText();
  const id = useId();
  const [used, setUsed] = useState(false);
  const [explained, setExplained] = useState(false);
  const present = useRef(false);
  useEffect(() => {
    present.current = true;
    return () => void (present.current = false);
  }, []);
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
    if (!present.current) return;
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
    } else setMessage(result.kind === 'outside' ? text.search.outside(area, others) : text.search[result.kind]);
  }

  return (
    <form className="search" role="search" onSubmit={(event) => void submit(event)}>
      <div className="search-row">
        <input
          id={id}
          type="search"
          aria-label={text.search.label}
          value={query}
          placeholder={text.search.placeholder}
          autoComplete="off"
          aria-describedby={used ? `${id}-notice` : undefined}
          onFocus={() => setUsed(true)}
          onChange={(event) => setQuery(event.target.value)}
        />
        <button type="submit" disabled={busy}>
          {text.search.button}
        </button>
      </div>
      {used && (
        <div className="search-notice hint">
          <p id={`${id}-notice`}>
            {text.search.notice}{' '}
            <button type="button" className="link" aria-expanded={explained} onClick={() => setExplained(!explained)}>
              {text.search.noticeMore}
            </button>
          </p>
          {explained && <p>{text.search.privacy}</p>}
        </div>
      )}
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
    </form>
  );
}
