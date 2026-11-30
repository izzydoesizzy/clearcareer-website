/**
 * The hidden team page: all 24 door cards stacked in one scroll, exactly as people see them,
 * with working inputs, prompts, folds, checklists and timers.
 *
 * Answers typed here use the same browser storage as the calendar, so earlier doors prefill
 * later ones the way they do for a real person. Stars light up but are never sent, and
 * Mark as done is only for show, so testing here never touches the ratings or real progress.
 */
import { useEffect, useRef, useState } from 'react';
import { adventChallenges, adventWeekday } from '../../data/advent';
import { adventEmailCopy } from '../../data/advent-emails';
import { ADVENT_FEEDS, buildsOn } from '../../lib/advent-review';
import { DoorCard } from './DoorCard';
import { clearWork } from './tools';

const days = (list: number[]) => (list.length === 1 ? `day ${list[0]}` : `days ${list.join(', ')}`);

export default function DoorGallery({ textPage }: { textPage: string }) {
  const [done, setDone] = useState<Set<number>>(() => new Set());
  const [allOpen, setAllOpen] = useState(false);
  // In the calendar a door reads earlier doors when it opens. Here every door is already open,
  // so when you leave a field you changed, the other doors re-read (the one you're in stays put).
  const [versions, setVersions] = useState<number[]>(() => adventChallenges.map(() => 0));
  const dirty = useRef(false);
  useEffect(() => {
    const onWork = () => {
      dirty.current = true;
    };
    const onLeave = (e: FocusEvent) => {
      if (!dirty.current) return;
      const from = (e.target as Element | null)?.closest<HTMLElement>('.adv-gallery-door');
      if (!from) return;
      const next = e.relatedTarget instanceof Element ? e.relatedTarget.closest('.adv-gallery-door') : null;
      if (next === from) return;
      dirty.current = false;
      const keep = Number(from.dataset.day);
      setVersions((v) => v.map((n, i) => (i + 1 === keep ? n : n + 1)));
    };
    window.addEventListener('advent-work', onWork);
    document.addEventListener('focusout', onLeave);
    return () => {
      window.removeEventListener('advent-work', onWork);
      document.removeEventListener('focusout', onLeave);
    };
  }, []);

  const toggleFolds = () => {
    const open = !allOpen;
    document.querySelectorAll<HTMLDetailsElement>('.adv-gallery details').forEach((d) => {
      d.open = open;
    });
    setAllOpen(open);
  };

  const clearAnswers = () => {
    if (!window.confirm('Clear everything you typed into the doors in this browser? This also clears it from your calendar.')) return;
    clearWork();
    window.location.reload();
  };

  return (
    <div className="adv adv-gallery" data-ready="true">
      <nav className="adv-gallery-bar" aria-label="Doors">
        <p className="adv-gallery-name">All 24 doors</p>
        <ol className="adv-gallery-days">
          {adventChallenges.map((c) => (
            <li key={c.day}>
              <a href={`#door-${c.day}`} aria-label={`Door ${c.day}: ${c.title}`}>
                {c.day}
              </a>
            </li>
          ))}
        </ol>
        <div className="adv-gallery-actions">
          <button type="button" className="adv-link" onClick={toggleFolds} aria-pressed={allOpen}>
            {allOpen ? 'Close the optional tools' : 'Open all optional tools'}
          </button>
          <button type="button" className="adv-link" onClick={clearAnswers}>
            Clear my test answers
          </button>
          <a className="adv-link" href={textPage}>
            Text version
          </a>
        </div>
      </nav>

      <main className="adv-gallery-list">
        <header className="adv-gallery-intro">
          <h1>Every door, as people see it</h1>
          <p>
            Type anything to try it. Your answers flow into later doors, the same as for a real person. Stars and Mark
            as done are for show here: nothing is sent or saved.
          </p>
        </header>
        {adventChallenges.map((c) => {
          const from = buildsOn(c.day);
          const to = ADVENT_FEEDS[c.day] ?? [];
          const email = adventEmailCopy.find((e) => e.day === c.day);
          return (
            <section
              key={c.day}
              id={`door-${c.day}`}
              data-day={c.day}
              className="adv-gallery-door"
              aria-label={`Door ${c.day}`}
            >
              <p className="adv-gallery-meta">
                <strong>
                  Door {c.day} · {adventWeekday(c.day)}
                </strong>
                {email && <span>Email: “{email.subject}”</span>}
                {from.length > 0 && <span>Builds on {days(from)}</span>}
                {to.length > 0 && <span>Feeds {days(to)}</span>}
              </p>
              <article key={versions[c.day - 1]} className="adv-card" aria-labelledby={`adv-card-title-${c.day}`}>
                <DoorCard
                  challenge={c}
                  done={done.has(c.day)}
                  onToggleDone={() =>
                    setDone((prev) => {
                      const next = new Set(prev);
                      if (next.has(c.day)) next.delete(c.day);
                      else next.add(c.day);
                      return next;
                    })
                  }
                  titleId={`adv-card-title-${c.day}`}
                  rateLive={false}
                />
              </article>
            </section>
          );
        })}
      </main>
    </div>
  );
}
