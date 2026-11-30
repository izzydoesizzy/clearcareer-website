/**
 * One door's card: header, steps, tools, rating and Mark as done.
 * The calendar shows it in the modal; the hidden team page stacks all 24 of them.
 */
import type { CSSProperties } from 'react';
import { useEffect, useState } from 'react';
import { ADVENT_STORAGE, adventChallenges, adventWeekday } from '../../data/advent';
import type { AdventChallenge } from '../../data/advent';
import { AdventIconSvg } from './icons';
import { Seal } from './decor';
import { AdventTools } from './tools';

/** Door colours, laid out so no two neighbours match in the six-column grid. */
export const COLOURS = [0, 1, 2, 3, 1, 0, 2, 0, 1, 0, 3, 1, 1, 3, 0, 2, 0, 2, 3, 2, 1, 3, 1, 0];

/** The cream door. Its card header needs dark text. */
export const LIGHT_DOOR = 2;

const TOTAL = adventChallenges.length;

export function writeStore(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* Private mode or storage full: the calendar still works for this visit. */
  }
}

/* ── How useful was this door? ──────────────────────────────────────── */

function readRatings(): Record<string, number> {
  try {
    const raw = JSON.parse(localStorage.getItem(ADVENT_STORAGE.ratings) || '{}');
    return raw && typeof raw === 'object' ? raw : {};
  } catch {
    return {};
  }
}

function raterId(): string {
  try {
    let id = localStorage.getItem(ADVENT_STORAGE.rater) || '';
    if (!/^[a-z0-9]{8,32}$/i.test(id)) {
      const bytes = new Uint8Array(9);
      crypto.getRandomValues(bytes);
      id = Array.from(bytes, (b) => b.toString(36).padStart(2, '0')).join('').slice(0, 16);
      localStorage.setItem(ADVENT_STORAGE.rater, id);
    }
    return id;
  } catch {
    return Math.random().toString(36).slice(2, 14).padEnd(10, '0');
  }
}

/** Saves the stars here, and sends them (anonymously) to Izzy's ratings sheet. */
export function sendRating(day: number, stars: number, comment = '') {
  const all = readRatings();
  all[String(day)] = stars;
  writeStore(ADVENT_STORAGE.ratings, JSON.stringify(all));
  const body = JSON.stringify({ day, stars, id: raterId(), comment });
  fetch('/api/advent/rate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true }).catch(() => {
    /* A rating that doesn't arrive is fine. */
  });
}

const STAR_PATH = 'M10 1.8l2.5 5.2 5.7.8-4.1 4 1 5.6L10 14.7l-5.1 2.7 1-5.6-4.1-4 5.7-.8z';

/** `live` false (the team review page): the stars light up, but nothing is saved or sent. */
export function DoorRating({ day, live = true }: { day: number; live?: boolean }) {
  const [stars, setStars] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState('');
  const [sent, setSent] = useState(false);

  useEffect(() => {
    setStars(live ? (readRatings()[String(day)] ?? 0) : 0);
    setHover(0);
    setComment('');
    setSent(false);
    const sync = () => live && setStars(readRatings()[String(day)] ?? 0);
    window.addEventListener('advent-rated', sync);
    return () => window.removeEventListener('advent-rated', sync);
  }, [day, live]);

  const rate = (n: number) => {
    setStars(n);
    setSent(false);
    if (live) sendRating(day, n);
  };
  const shown = hover || stars;

  return (
    <div className="adv-rate" data-rated={stars ? 'true' : 'false'}>
      <div className="adv-rate-row">
        <span className="adv-rate-label" id={`adv-rate-${day}`}>
          How useful was today's door?
        </span>
        <span className="adv-rate-stars" role="radiogroup" aria-labelledby={`adv-rate-${day}`} onPointerLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={stars === n}
              aria-label={n === 1 ? '1 star' : `${n} stars`}
              className="adv-star"
              data-on={n <= shown ? 'true' : 'false'}
              onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(n)}
              onClick={() => rate(n)}
            >
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d={STAR_PATH} />
              </svg>
            </button>
          ))}
        </span>
        {stars > 0 && (
          <span className="adv-rate-thanks" role="status">
            Thanks. That helps me make these better.
          </span>
        )}
      </div>
      {stars > 0 && stars <= 3 && (
        <form
          className="adv-rate-more"
          onSubmit={(e) => {
            e.preventDefault();
            if (!comment.trim()) return;
            if (live) sendRating(day, stars, comment.trim());
            setSent(true);
          }}
        >
          {sent ? (
            <p className="adv-rate-sent">Got it. Thank you for telling me.</p>
          ) : (
            <>
              <label className="sr-only" htmlFor={`adv-rate-more-${day}`}>
                What would have made it more useful?
              </label>
              <input
                id={`adv-rate-more-${day}`}
                className="adv-input"
                type="text"
                maxLength={500}
                placeholder="What would have made it more useful?"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
              <button type="submit" className="adv-link" disabled={!comment.trim()}>
                Send
              </button>
            </>
          )}
        </form>
      )}
    </div>
  );
}

export function DoorCard({
  challenge,
  done,
  onToggleDone,
  onClose,
  titleId = 'adv-card-title',
  rateLive = true,
}: {
  challenge: AdventChallenge;
  done: boolean;
  onToggleDone: () => void;
  onClose?: () => void;
  titleId?: string;
  rateLive?: boolean;
}) {
  const colour = COLOURS[challenge.day - 1];
  const light = colour === LIGHT_DOOR;
  return (
    <>
      <header
        className="adv-card-head"
        data-light={light ? 'true' : 'false'}
        style={{ ['--card-colour' as string]: `var(--door-${colour})` } as CSSProperties}
      >
        <div className="adv-medallion" aria-hidden="true">
          <AdventIconSvg name={challenge.icon} />
        </div>
        {onClose && (
          <button type="button" className="adv-card-close" aria-label="Close" onClick={onClose}>
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M3 3l10 10M13 3L3 13" />
            </svg>
          </button>
        )}
        <p className="adv-card-date" data-rise>
          {adventWeekday(challenge.day)}, December {challenge.day} · Door {challenge.day} of {TOTAL}
        </p>
        <h2 className="adv-card-title" id={titleId} data-rise>
          {challenge.title}
        </h2>
        <p className="adv-card-meta" data-rise>
          <span className="adv-chip">{challenge.pillar}</span>
          <span className="adv-chip">
            <svg viewBox="0 0 14 14" aria-hidden="true">
              <circle cx="7" cy="7" r="5.5" />
              <path d="M7 4v3.3l2 1.4" />
            </svg>
            {challenge.minutes} minutes
          </span>
        </p>
      </header>
      <div className="adv-card-body">
        {done && <Seal className="adv-card-seal" />}
        <p className="adv-card-intro" data-rise>
          {challenge.intro}
        </p>
        <ol className="adv-steps">
          {challenge.steps.map((step) => (
            <li key={step} data-rise>
              {step}
            </li>
          ))}
        </ol>
        <AdventTools day={challenge.day} />
        {challenge.example && (
          <div className="adv-example" data-rise>
            <div className="adv-example-before">
              <span>Before</span>
              <p>{challenge.example.before}</p>
            </div>
            <div className="adv-example-after">
              <span>After</span>
              <p>{challenge.example.after}</p>
            </div>
          </div>
        )}
        <p className="adv-closer" data-rise>
          {challenge.closer}
        </p>
        <DoorRating day={challenge.day} live={rateLive} />
        <div className="adv-card-actions" data-rise>
          <button
            type="button"
            className={`adv-btn ${done ? 'adv-btn--done' : 'adv-btn--primary'}`}
            aria-pressed={done}
            onClick={onToggleDone}
          >
            {done ? 'Done. Nice work!' : 'Mark as done'}
          </button>
        </div>
      </div>
    </>
  );
}
