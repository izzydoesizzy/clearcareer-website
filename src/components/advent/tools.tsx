import { useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { ADVENT_STORAGE } from '../../data/advent';
import { adventTools, PASTE_POSTING, templateBlanks, WEEKDAYS, WEEKLY_CADENCE } from '../../data/advent-tools';
import type {
  ChecklistBlock,
  CustomBlock,
  ExamplesBlock,
  NotesBlock,
  PitchBlock,
  PromptBlock,
  SnippetsBlock,
  StoryBlock,
  TemplateBlock,
  TimerBlock,
  ToolBlock,
  WorksheetBlock,
} from '../../data/advent-tools';
import { scoreText, WEAK_PHRASES } from '../../lib/bullet-score';
import {
  alertLinks,
  alertSearches,
  peopleSearchLink,
  BENCHMARKS,
  emailPatterns,
  FIT_PARTS,
  fitScore,
  FLOOR_LINES,
  funnel,
  impact,
  IMPACT_RECIPES,
  keywords,
  linkedinSearch,
  mentions,
  monthsFrom,
  requirements,
  runway,
  salaryFloor,
  skillsMatch,
  weeksBetween,
} from '../../lib/advent-insights';
import type { ImpactRecipe } from '../../lib/advent-insights';
import { cumulativeEarnings, dollars, opportunityCost, parseRange, percentChange } from '../../lib/salary-math';

/**
 * The tools built into the advent doors: calculators, fill-in templates, worksheets, timers.
 * Everything runs in the browser. What people type is kept in localStorage so their map,
 * bullets and numbers are still there when they come back to a door.
 */

/* ── Saved work ───────────────────────────────────────────────────────── */

type Work = Record<string, Record<string, string>>;
let cache: Work | null = null;
/** Fired whenever any door saves, so doors that build on earlier ones stay current. */
const WORK_EVENT = 'advent-work';

function readWork(): Work {
  if (cache) return cache;
  try {
    const raw = JSON.parse(localStorage.getItem(ADVENT_STORAGE.work) || '{}');
    cache = raw && typeof raw === 'object' ? (raw as Work) : {};
  } catch {
    cache = {};
  }
  return cache;
}

function writeWork() {
  try {
    localStorage.setItem(ADVENT_STORAGE.work, JSON.stringify(cache ?? {}));
  } catch {
    /* Private mode or storage full: the tools still work for this visit. */
  }
  // After React finishes this update, so other doors re-read without updating mid-render.
  queueMicrotask(() => window.dispatchEvent(new Event(WORK_EVENT)));
}

/** Forget everything typed into the tools. Used by "Reset progress". */
export function clearWork() {
  cache = {};
  try {
    localStorage.removeItem(ADVENT_STORAGE.work);
  } catch {
    /* ignore */
  }
}

function useWork(id: string) {
  const [values, setValues] = useState<Record<string, string>>(() => ({ ...(readWork()[id] ?? {}) }));
  const set = (key: string, value: string) => {
    setValues((prev) => {
      const next = { ...prev, [key]: value };
      readWork()[id] = next;
      writeWork();
      return next;
    });
  };
  const setMany = (patch: Record<string, string>) => {
    setValues((prev) => {
      const next = { ...prev, ...patch };
      readWork()[id] = next;
      writeWork();
      return next;
    });
  };
  return { values, set, setMany };
}

/* ── Small shared pieces ──────────────────────────────────────────────── */

const countWords = (text: string) => (text.trim() ? text.trim().split(/\s+/).length : 0);
const toNumber = (text: string | undefined) => {
  const n = Number((text ?? '').replace(/[^0-9.]/g, ''));
  return Number.isFinite(n) ? n : 0;
};
const sentenceCase = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

function CopyButton({ text, label = 'Copy', quiet = false }: { text: string; label?: string; quiet?: boolean }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button type="button" className="adv-copy" data-quiet={quiet ? 'true' : 'false'} data-copied={copied ? 'true' : 'false'} onClick={copy}>
      <svg viewBox="0 0 16 16" aria-hidden="true">
        {copied ? <path d="M3 8.5l3.2 3.2L13 5" /> : <path d="M5.5 5.5V3H13v7.5h-2.5M3 5.5h7.5V13H3z" />}
      </svg>
      <span aria-live="polite">{copied ? 'Copied!' : label}</span>
    </button>
  );
}

/** The work under its project heading, so the AI knows what it's looking at. */
export const forProject = (title: string, text: string) => `## ${title}\n\n${text.trim()}\n`;

/** "Copy" plus "Copy for my project". Without a save title, just "Copy". */
function Copies({ text, save, saveHint, label = 'Copy' }: { text: string; save?: string; saveHint?: string; label?: string }) {
  if (!save) return <CopyButton text={text} label={label} />;
  return (
    <span className="adv-copies">
      <span className="adv-copies-buttons">
        <CopyButton text={text} label={label} quiet />
        <CopyButton text={forProject(save, text)} label="Copy for my project" />
      </span>
      <span className="adv-copies-hint">{saveHint ?? 'Then paste it into your career project.'}</span>
    </span>
  );
}

function Block({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <section className="adv-tool" data-rise>
      <h3 className="adv-tool-label">{label}</h3>
      {hint && <p className="adv-tool-hint">{hint}</p>}
      {children}
    </section>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  long,
  inputMode,
  prefix,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  long?: boolean;
  inputMode?: 'decimal' | 'numeric';
  prefix?: string;
}) {
  return (
    <label className="adv-field">
      <span className="adv-field-label">{label}</span>
      {long ? (
        <textarea className="adv-input" rows={3} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <span className="adv-field-box" data-prefix={prefix ? 'true' : 'false'}>
          {prefix && <span className="adv-field-prefix">{prefix}</span>}
          <input
            className="adv-input"
            type="text"
            inputMode={inputMode}
            value={value}
            placeholder={placeholder}
            onChange={(e) => onChange(e.target.value)}
          />
        </span>
      )}
    </label>
  );
}

/** Text with its [blanks] shown as soft chips, or filled in. */
function Blanks({ text, fill }: { text: string; fill?: (blank: string) => string }) {
  const parts = text.split(/(\[[^\]]+\])/g);
  return (
    <>
      {parts.map((part, i) => {
        const blank = part.match(/^\[([^\]]+)\]$/)?.[1];
        if (!blank) return <span key={i}>{part}</span>;
        const value = fill?.(blank).trim();
        return value ? (
          <span key={i} className="adv-filled">
            {value}
          </span>
        ) : (
          <span key={i} className="adv-blank">
            [{blank}]
          </span>
        );
      })}
    </>
  );
}

function Stat({ label, value, big }: { label: string; value: string; big?: boolean }) {
  return (
    <div className="adv-stat" data-big={big ? 'true' : 'false'}>
      <span className="adv-stat-value">{value}</span>
      <span className="adv-stat-label">{label}</span>
    </div>
  );
}

/* ── Fill-in template ─────────────────────────────────────────────────── */

/**
 * Blanks that earlier doors already answered: name, title and industry from day 1, the person
 * from day 12, the target number from day 22. People can still overwrite them.
 */
const KNOWN: Record<string, [string, string | ((v: Record<string, string>) => string)]> = {
  'your name': ['project-instructions', 'your name'],
  'your role': ['project-instructions', 'your current or most recent title'],
  profession: ['project-instructions', 'your current or most recent title'],
  'job title': ['project-instructions', 'your current or most recent title'],
  'your industry': ['project-instructions', 'your industry'],
  industry: ['project-instructions', 'your industry'],
  'industry or field': ['project-instructions', 'your industry'],
  'your industry or interest area': ['project-instructions', 'your industry'],
  'target role': ['project-instructions', 'target role'],
  'your target title': ['project-instructions', 'target role'],
  'your city': ['project-instructions', 'city, or remote'],
  'first name': ['people', 'first'],
  'your target number': ['numbers', (v) => (toNumber(v.mid) ? dollars(toNumber(v.mid)) : '')],
  'data point 1': ['numbers', (v) => marketRange(v)],
  'data point 2': ['impact', (v) => bestWin(v)],
};

/** Day 22's lookup, as a sentence: "the 2026 market range for Product Manager roles in Toronto, $95,000 to $130,000". */
function marketRange(v: Record<string, string>): string {
  const low = toNumber(v.low);
  const high = toNumber(v.high);
  if (!low || !high) return '';
  const city = (v.city || 'toronto').replace(/^./, (c) => c.toUpperCase());
  return `the 2026 market range${v.role ? ` for ${v.role} roles` : ''} in ${city}, ${dollars(low)} to ${dollars(high)}`;
}

/** Day 6's first worked-out win: "the impact I've had, like 1,500 hours a year". */
function bestWin(v: Record<string, string>): string {
  const row = impactRows(v, readWork()['werent-there'] ?? {}).find((r) => r.result);
  return row?.result ? `the impact I've had, like ${row.result.phrase}` : '';
}

function knownAnswer(blockId: string, blank: string): string {
  const hit = KNOWN[blank.toLowerCase()];
  if (!hit || hit[0] === blockId) return '';
  const saved = readWork()[hit[0]] ?? {};
  const value = typeof hit[1] === 'function' ? hit[1](saved) : saved[hit[1]];
  return (value ?? '').trim();
}

function TemplateTool({ block }: { block: TemplateBlock }) {
  const { values, set } = useWork(block.id);
  const [slot, setSlot] = useState(0);
  const blanks = useMemo(() => templateBlanks(block.text), [block.text]);
  const slots = block.slots ?? 1;
  const key = (blank: string) => (slots > 1 ? `${slot}:${blank}` : blank);
  // The day 12 person only goes in the first version: the others are for different people.
  const fill = (blank: string) => values[key(blank)] ?? (slot > 0 && blank.toLowerCase() === 'first name' ? '' : knownAnswer(block.id, blank));
  const output = block.text.replace(/\[([^\]]+)\]/g, (whole, blank: string) => fill(blank).trim() || whole);
  const size = block.count ? (block.count.unit === 'words' ? countWords(output) : output.length) : 0;

  return (
    <Block label={block.label} hint={block.hint}>
      {slots > 1 && (
        <div className="adv-slots" role="group" aria-label="Version">
          {Array.from({ length: slots }, (_, i) => (
            <button key={i} type="button" aria-pressed={slot === i} onClick={() => setSlot(i)}>
              Version {i + 1}
            </button>
          ))}
        </div>
      )}
      <div className="adv-fields">
        {blanks.map((blank) => (
          <Field
            key={`${slot}:${blank}`}
            label={sentenceCase(blank)}
            value={fill(blank)}
            long={block.long?.includes(blank)}
            onChange={(v) => set(key(blank), v)}
          />
        ))}
      </div>
      <div className="adv-preview">
        <p>
          <Blanks text={block.text} fill={fill} />
        </p>
        <div className="adv-preview-foot">
          {block.count && (
            <span className="adv-count" data-over={size > block.count.max ? 'true' : 'false'}>
              {size} of {block.count.max} {block.count.unit}. {block.count.note}
            </span>
          )}
          <Copies text={output} save={block.save} saveHint={block.saveHint} />
        </div>
      </div>
    </Block>
  );
}

/* ── Things to copy ───────────────────────────────────────────────────── */

/* ── Prompts to run inside the career project ─────────────────────────── */

/** The first job posting saved by any of these doors. */
function useSavedPosting(ids: string[] | undefined): string {
  const key = (ids ?? []).join(',');
  const read = () => (ids ?? []).map((id) => (readWork()[id]?.posting ?? '').trim()).find(Boolean) ?? '';
  const [posting, setPosting] = useState(read);
  useEffect(() => {
    const refresh = () => setPosting(read());
    refresh();
    window.addEventListener(WORK_EVENT, refresh);
    return () => window.removeEventListener(WORK_EVENT, refresh);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return posting;
}

function ProjectPromptTool({ block }: { block: PromptBlock }) {
  const [open, setOpen] = useState(false);
  const posting = useSavedPosting(block.attach);
  const needsPosting = block.text.includes(PASTE_POSTING);
  const text = needsPosting && posting ? block.text.replace(PASTE_POSTING, posting) : block.text;
  const lines = block.text.split('\n');
  const preview = open ? block.text : lines.slice(0, 4).join('\n');

  return (
    <Block label={block.label} hint={block.hint}>
      <div className="adv-preview adv-prompt" data-open={open ? 'true' : 'false'}>
        <p>
          <Blanks text={preview} />
        </p>
        {lines.length > 4 && (
          <button type="button" className="adv-link" aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? 'Hide the full prompt' : 'Show the full prompt'}
          </button>
        )}
        <div className="adv-preview-foot">
          {needsPosting && (
            <span className="adv-count" data-ok={posting ? 'true' : 'false'}>
              {posting ? 'Includes the posting you pasted above.' : 'Paste the posting after it in the chat, or paste it above first.'}
            </span>
          )}
          <CopyButton text={text} label="Copy prompt" />
        </div>
      </div>
    </Block>
  );
}

function SnippetsTool({ block }: { block: SnippetsBlock }) {
  return (
    <Block label={block.label} hint={block.hint}>
      <div className="adv-snippets">
        {block.items.map((item, i) => (
          <div key={i} className="adv-preview">
            {item.label && <span className="adv-snippet-label">{item.label}</span>}
            <p>
              <Blanks text={item.text} />
            </p>
            {block.copy !== false && (
              <div className="adv-preview-foot">
                <CopyButton text={item.copyText ?? item.text} />
              </div>
            )}
          </div>
        ))}
      </div>
    </Block>
  );
}

/* ── Worksheet ────────────────────────────────────────────────────────── */

function WorksheetTool({ block }: { block: WorksheetBlock }) {
  const { values, set } = useWork(block.id);
  const asText = block.groups
    .map((g, gi) => {
      const lines = g.lines.map((_, li) => (values[`${gi}:${li}`] ?? '').trim()).filter(Boolean);
      return `${g.title}\n${lines.length ? lines.map((l) => `- ${l}`).join('\n') : '-'}`;
    })
    .join('\n\n');

  return (
    <Block label={block.label} hint={block.hint}>
      <div className="adv-sheet" data-columns={block.groups.length === 5 && block.groups[0].lines.length === 3 ? 'map' : 'list'}>
        {block.groups.map((g, gi) => (
          <fieldset key={gi} className="adv-sheet-group">
            <legend>{g.title}</legend>
            {g.hint && <p className="adv-sheet-hint">{g.hint}</p>}
            {g.lines.map((placeholder, li) => (
              <input
                key={li}
                className="adv-input"
                type="text"
                aria-label={`${g.title}, line ${li + 1}`}
                placeholder={placeholder}
                value={values[`${gi}:${li}`] ?? ''}
                onChange={(e) => set(`${gi}:${li}`, e.target.value)}
              />
            ))}
            {g.suggestions && <Suggestions group={gi} lines={g.lines.length} items={g.suggestions} values={values} set={set} />}
          </fieldset>
        ))}
      </div>
      <div className="adv-tool-foot">
        <Copies text={asText} label="Copy all" save={block.save} saveHint={block.saveHint} />
      </div>
    </Block>
  );
}

/** Tap to put a suggestion in the first empty line. Used ones disappear. */
function Suggestions({
  group,
  lines,
  items,
  values,
  set,
}: {
  group: number;
  lines: number;
  items: string[];
  values: Record<string, string>;
  set: (key: string, value: string) => void;
}) {
  const filled = Array.from({ length: lines }, (_, li) => (values[`${group}:${li}`] ?? '').trim());
  const free = filled.findIndex((v) => !v);
  const left = items.filter((item) => !filled.some((v) => v.toLowerCase() === item.toLowerCase()));
  if (free < 0 || !left.length) return null;
  return (
    <ul className="adv-kw adv-kw--pick adv-suggest" aria-label="Suggestions">
      {left.map((item) => (
        <li key={item}>
          <button type="button" onClick={() => set(`${group}:${free}`, item)}>
            + {item}
          </button>
        </li>
      ))}
    </ul>
  );
}

/* ── Checklist ────────────────────────────────────────────────────────── */

function ChecklistTool({ block }: { block: ChecklistBlock }) {
  const { values, set } = useWork(block.id);
  const titleWork = useSaved('titles');
  const titles = savedTitles(titleWork);
  const ticked = block.items.filter((_, i) => values[String(i)] === '1').length;

  return (
    <Block label={block.label}>
      <ul className="adv-checks">
        {block.items.map((item, i) => (
          <li key={i}>
            <label className="adv-check">
              <input type="checkbox" checked={values[String(i)] === '1'} onChange={(e) => set(String(i), e.target.checked ? '1' : '')} />
              <span>
                <strong>{item.title}</strong>
                {item.detail && <em>{item.detail}</em>}
              </span>
            </label>
            {item.uses === 'titles' &&
              (titles.length > 0 ? (
                <FromDay day={2}>
                  <span>Your titles: {titles.join(', ')}</span> <CopyButton text={titles.join(', ')} label="Copy" quiet />
                </FromDay>
              ) : (
                <p className="adv-tool-hint">Use the 3 titles from your day 2 alerts. They're saved in your career project.</p>
              ))}
          </li>
        ))}
      </ul>
      <p className="adv-tally" data-full={ticked === block.items.length ? 'true' : 'false'}>
        {ticked} of {block.items.length} {block.tally}
      </p>
    </Block>
  );
}

/* ── Story (STAR, Tell me about yourself) ─────────────────────────────── */

function StoryTool({ block }: { block: StoryBlock }) {
  const { values, set } = useWork(block.id);
  const story = block.parts
    .map((_, i) => (values[String(i)] ?? '').trim())
    .filter(Boolean)
    .join(' ');
  const words = countWords(story);
  const { min, max, seconds } = block.target;
  const verdict = words === 0 ? '' : words < min ? 'Room to add detail.' : words > max ? 'Trim it.' : 'Right in the pocket.';

  return (
    <Block label={block.label}>
      <div className="adv-fields">
        {block.parts.map((part, i) => (
          <label key={i} className="adv-field">
            <span className="adv-field-label">{part.title}</span>
            <textarea className="adv-input" rows={3} placeholder={part.hint} value={values[String(i)] ?? ''} onChange={(e) => set(String(i), e.target.value)} />
          </label>
        ))}
      </div>
      <div className="adv-tool-foot">
        <span className="adv-count" data-over={words > max ? 'true' : 'false'}>
          {words} words. Aim for {min} to {max}, which is {seconds} out loud. {verdict}
        </span>
        <Copies text={story} save={block.save} saveHint={block.saveHint} />
      </div>
    </Block>
  );
}

/* ── Timer ────────────────────────────────────────────────────────────── */

function TimerTool({ block }: { block: TimerBlock }) {
  const [left, setLeft] = useState(block.seconds);
  const [running, setRunning] = useState(false);
  const endsAt = useRef(0);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((endsAt.current - Date.now()) / 1000));
      setLeft(remaining);
      if (remaining === 0) setRunning(false);
    }, 200);
    return () => window.clearInterval(id);
  }, [running]);

  const toggle = () => {
    if (running) {
      setRunning(false);
      return;
    }
    const from = left === 0 ? block.seconds : left;
    setLeft(from);
    endsAt.current = Date.now() + from * 1000;
    setRunning(true);
  };
  const reset = () => {
    setRunning(false);
    setLeft(block.seconds);
  };
  const done = left === 0;

  return (
    <Block label={block.label}>
      <div className="adv-timer" data-done={done ? 'true' : 'false'} style={{ ['--left' as string]: left / block.seconds }}>
        <div className="adv-timer-face" role="timer" aria-live={done ? 'assertive' : 'off'}>
          {done ? 'Time!' : `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`}
        </div>
        <div className="adv-timer-actions">
          <button type="button" className="adv-btn adv-btn--primary adv-btn--small" onClick={toggle}>
            {running ? 'Pause' : done ? 'Go again' : left < block.seconds ? 'Resume' : `Start ${block.seconds} seconds`}
          </button>
          {(left < block.seconds || running) && (
            <button type="button" className="adv-btn adv-btn--ghost adv-btn--small" onClick={reset}>
              Reset
            </button>
          )}
        </div>
      </div>
    </Block>
  );
}

/* ── Before and after examples ────────────────────────────────────────── */

function ExamplesTool({ block }: { block: ExamplesBlock }) {
  return (
    <Block label={block.label}>
      {block.pairs.map((pair, i) => (
        <div key={i} className="adv-example adv-example--tool">
          <div className="adv-example-before">
            <span>Before</span>
            <p>{pair.before}</p>
          </div>
          <div className="adv-example-after">
            <span>After</span>
            <p>{pair.after}</p>
          </div>
        </div>
      ))}
    </Block>
  );
}

/* ── Door 2: what one more month costs ────────────────────────────────── */

function CostTool({ block }: { block: CustomBlock }) {
  const { values, set } = useWork(block.id);
  const salary = toNumber(values.salary);
  const cost = opportunityCost(salary);

  return (
    <Block label={block.label}>
      <Field label="Your target salary, per year" prefix="$" inputMode="numeric" placeholder="100,000" value={values.salary ?? ''} onChange={(v) => set('salary', v)} />
      {salary > 0 && (
        <>
          <div className="adv-stats">
            <Stat big label="every month" value={dollars(cost.monthly)} />
            <Stat label="every week" value={dollars(cost.weekly)} />
            <Stat label="every working day" value={dollars(cost.daily)} />
            <Stat label="every hour" value={dollars(cost.hourly)} />
          </div>
          <p className="adv-tool-note">
            <strong>Every week without that job costs you {dollars(cost.weekly)}.</strong> Days are counted as working days (260 a year),
            because you wouldn't earn on weekends anyway.
          </p>
        </>
      )}
      <Runway values={values} set={set} />
    </Block>
  );
}

/** Day 5, optional: how long the money lasts, against how long searches take. */
function Runway({ values, set }: { values: Record<string, string>; set: (k: string, v: string) => void }) {
  const now = useMemo(() => new Date(), []);
  const result = runway(toNumber(values.savings), toNumber(values.spend), toNumber(values.extra));
  const avg = BENCHMARKS.averageSearchMonths;
  return (
    <details className="adv-details" open={values.runwayOpen === '1'} onToggle={(e) => set('runwayOpen', (e.target as HTMLDetailsElement).open ? '1' : '')}>
      <summary>Add your runway (optional)</summary>
      <div className="adv-fields adv-fields--three">
        <Field label="Savings you'd use" prefix="$" inputMode="numeric" placeholder="24,000" value={values.savings ?? ''} onChange={(v) => set('savings', v)} />
        <Field label="What you spend a month" prefix="$" inputMode="numeric" placeholder="5,500" value={values.spend ?? ''} onChange={(v) => set('spend', v)} />
        <Field label="Severance or EI still to come" prefix="$" inputMode="numeric" placeholder="0" value={values.extra ?? ''} onChange={(v) => set('extra', v)} />
      </div>
      {result && (
        <>
          <div className="adv-stats">
            <Stat big label={`of runway, to about ${monthsFrom(now, result.months)}`} value={`${result.months.toFixed(1)} months`} />
            <Stat label={`the average search (${avg.source})`} value={avg.label} />
            <Stat label={`for senior roles (${BENCHMARKS.seniorSearch.source})`} value={BENCHMARKS.seniorSearch.label} />
          </div>
          <p className="adv-tool-note">
            {result.months < avg.value
              ? `Your runway is shorter than the average search, which would run to about ${monthsFrom(now, avg.value)}. That isn't a reason to panic. It's the reason we go direct this month instead of waiting on applications.`
              : `You have room: an average search from today runs to about ${monthsFrom(now, avg.value)}. Let's use that time well, not wait it out.`}
          </p>
        </>
      )}
    </details>
  );
}

/* ── Door 9: percentage and raw numbers ───────────────────────────────── */

function PercentTool({ block }: { block: CustomBlock }) {
  const { values, set } = useWork(block.id);
  const result = percentChange(toNumber(values.from), toNumber(values.to));

  return (
    <Block label={block.label}>
      <div className="adv-fields adv-fields--two">
        <Field label="It was" inputMode="decimal" placeholder="50,000" value={values.from ?? ''} onChange={(v) => set('from', v)} />
        <Field label="It became" inputMode="decimal" placeholder="70,000" value={values.to ?? ''} onChange={(v) => set('to', v)} />
      </div>
      {result && (
        <div className="adv-preview">
          <p>
            <span className="adv-filled">{result.sentence}</span>
          </p>
          <div className="adv-preview-foot">
            <span className="adv-count">Swap in your own verb: grew, cut, lifted, shortened.</span>
            <Copies text={result.sentence} save={block.save} saveHint={block.saveHint} />
          </div>
        </div>
      )}
    </Block>
  );
}

/* ── Door 23: what the gap is worth ───────────────────────────────────── */

function GapTool({ block }: { block: CustomBlock }) {
  const { values, set } = useWork(block.id);
  const day22 = useSaved('numbers');
  const offer = toNumber(values.offer);
  const askText = values.ask ?? (toNumber(day22.mid) ? String(toNumber(day22.mid)) : '');
  const ask = toNumber(askText);
  const raise = values.raise === undefined || values.raise === '' ? 3 : toNumber(values.raise);
  const ready = offer > 0 && ask > offer;
  const gain = (years: number) => cumulativeEarnings(ask, raise, years) - cumulativeEarnings(offer, raise, years);
  const gap = ask - offer;
  const coach = !ready
    ? ''
    : gap >= 20000
      ? `That's a significant negotiation. A ${dollars(gap)} increase compounds into ${dollars(gain(10))} over 10 years. One conversation, and you're looking at a down payment on a home.`
      : gap >= 10000
        ? `This is why every negotiation is worth it. A ${dollars(gap)} bump turns into ${dollars(gain(10))} over 10 years. That's a kid's education fund, a renovation, or years off your retirement timeline.`
        : gap >= 5000
          ? `Even ${dollars(gap)} adds up fast. Over 10 years, you're looking at ${dollars(gain(10))} in additional earnings. Most people leave this on the table because they think small gaps don't matter. They do.`
          : `Every dollar counts when it compounds. A ${dollars(gap)} increase becomes ${dollars(gain(10))} over 10 years.`;

  return (
    <Block label={block.label}>
      <div className="adv-fields adv-fields--three">
        <Field label="Their offer" prefix="$" inputMode="numeric" placeholder="110,000" value={values.offer ?? ''} onChange={(v) => set('offer', v)} />
        <Field label="Your ask" prefix="$" inputMode="numeric" placeholder="120,000" value={askText} onChange={(v) => set('ask', v)} />
        <Field label="Yearly raise, %" inputMode="decimal" placeholder="3" value={values.raise ?? ''} onChange={(v) => set('raise', v)} />
      </div>
      {ready && (
        <>
          <div className="adv-stats">
            <Stat big label="more over 5 years" value={dollars(gain(5))} />
            <Stat label="more every month" value={dollars(gap / 12)} />
            <Stat label="more in year 1" value={dollars(gain(1))} />
            <Stat label="more over 10 years" value={dollars(gain(10))} />
          </div>
          <p className="adv-tool-note">{coach}</p>
        </>
      )}
      {offer > 0 && ask > 0 && ask <= offer && <p className="adv-tool-note">Your ask needs to be higher than their offer. Go on. Ask for more.</p>}
    </Block>
  );
}

/* ── Door 22: three numbers, with the 2026 salary lookup ──────────────── */

interface SalaryRow {
  category: string;
  role: string;
  level: string;
  toronto: string;
  vancouver: string;
  calgary: string;
  montreal: string;
  ottawa: string;
  topFactors: string;
}

const CITIES = ['toronto', 'vancouver', 'calgary', 'montreal', 'ottawa'] as const;

function NumbersTool({ block }: { block: CustomBlock }) {
  const { values, set, setMany } = useWork(block.id);
  const [rows, setRows] = useState<SalaryRow[] | null>(null);

  // 150 rows of salary data: fetched only when this door is opened.
  useEffect(() => {
    let alive = true;
    import('../../data/salary-guide-2026.json').then((mod) => {
      if (alive) setRows((mod.default ?? mod) as SalaryRow[]);
    });
    return () => {
      alive = false;
    };
  }, []);

  const roles = useMemo(() => {
    const byCategory = new Map<string, string[]>();
    for (const row of rows ?? []) {
      const list = byCategory.get(row.category) ?? [];
      if (!list.includes(row.role)) list.push(row.role);
      byCategory.set(row.category, list);
    }
    return [...byCategory.entries()];
  }, [rows]);
  const levels = useMemo(() => [...new Set((rows ?? []).map((r) => r.level))], [rows]);

  const city = (values.city || 'toronto') as (typeof CITIES)[number];
  const match = rows?.find((r) => r.role === values.role && r.level === (values.level || levels[1]));
  const range = match ? parseRange(match[city]) : null;
  const useRange = () => {
    if (!range) return;
    setMany({
      low: range.low.toLocaleString('en-CA'),
      mid: (Math.round((range.low + range.high) / 2000) * 1000).toLocaleString('en-CA'),
      high: range.high.toLocaleString('en-CA'),
    });
  };

  const low = toNumber(values.low);
  const mid = toNumber(values.mid);
  const high = toNumber(values.high);
  const note = `Walk-away: ${low ? dollars(low) : '?'}\nTarget: ${mid ? dollars(mid) : '?'}\nOpening ask: ${high ? dollars(high) : '?'}`;

  return (
    <Block label={block.label} hint="2026 base salaries in Canadian dollars, 25th to 75th percentile, for 50 in-demand roles.">
      <div className="adv-fields adv-fields--lookup">
        <label className="adv-field">
          <span className="adv-field-label">Role</span>
          <select className="adv-input" value={values.role ?? ''} onChange={(e) => set('role', e.target.value)}>
            <option value="">{rows ? 'Choose your role' : 'Loading roles...'}</option>
            {roles.map(([category, list]) => (
              <optgroup key={category} label={category}>
                {list.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>
        <label className="adv-field">
          <span className="adv-field-label">Level</span>
          <select className="adv-input" value={values.level || levels[1] || ''} onChange={(e) => set('level', e.target.value)}>
            {levels.map((level) => (
              <option key={level} value={level}>
                {level}
              </option>
            ))}
          </select>
        </label>
        <label className="adv-field">
          <span className="adv-field-label">City</span>
          <select className="adv-input" value={city} onChange={(e) => set('city', e.target.value)}>
            {CITIES.map((c) => (
              <option key={c} value={c}>
                {sentenceCase(c)}
              </option>
            ))}
          </select>
        </label>
      </div>
      {match && range && (
        <div className="adv-preview">
          <p>
            <span className="adv-filled">
              {dollars(range.low)} to {dollars(range.high)}
            </span>{' '}
            for a {match.role}, {match.level.replace(/\s*\(.*\)/, '').toLowerCase()} level, in {sentenceCase(city)}.
          </p>
          <p className="adv-tool-hint">What moves you up the range: {match.topFactors}.</p>
          <div className="adv-preview-foot">
            <button type="button" className="adv-btn adv-btn--primary adv-btn--small" onClick={useRange}>
              Use this range
            </button>
          </div>
        </div>
      )}
      <div className="adv-fields adv-fields--three">
        <Field label="Low end" prefix="$" inputMode="numeric" value={values.low ?? ''} onChange={(v) => set('low', v)} />
        <Field label="Middle" prefix="$" inputMode="numeric" value={values.mid ?? ''} onChange={(v) => set('mid', v)} />
        <Field label="High end" prefix="$" inputMode="numeric" value={values.high ?? ''} onChange={(v) => set('high', v)} />
      </div>
      {(low > 0 || mid > 0 || high > 0) && (
        <div className="adv-sticky">
          <dl>
            <div>
              <dt>Walk-away</dt>
              <dd>{low ? dollars(low) : '?'}</dd>
            </div>
            <div>
              <dt>Target</dt>
              <dd>{mid ? dollars(mid) : '?'}</dd>
            </div>
            <div>
              <dt>Opening ask</dt>
              <dd>{high ? dollars(high) : '?'}</dd>
            </div>
          </dl>
          <Copies text={note} save={block.save} saveHint={block.saveHint} />
        </div>
      )}
    </Block>
  );
}

/* ── Door 8: build a bullet with XYZ, then score it ───────────────────── */

function XyzTool({ block }: { block: CustomBlock }) {
  const { values, set, setMany } = useWork(block.id);
  const x = (values.x ?? '').trim();
  const y = (values.y ?? '').trim();
  const z = (values.z ?? '').trim();
  const built = [x && sentenceCase(x), y, z && `by ${z.replace(/^by\s+/i, '')}`].filter(Boolean).join(', ');
  const manual = values.manual === '1';
  const bullet = manual ? (values.bullet ?? '') : built ? `${built.replace(/[.\s]+$/, '')}.` : '';
  const checks = scoreText(bullet);
  const score = checks.filter((c) => c.pass).length;
  const verdict =
    score === 5 ? 'This bullet is strong.' : score >= 3 ? 'Good start. A few tweaks will make it stronger.' : 'This needs work. Check the suggestions below.';

  const audit = useSaved('audit');
  const worst = worstLines(auditLines(audit.text ?? ''));

  return (
    <Block label={block.label} hint="Achieved X, as measured by Y, by doing Z.">
      {worst.length > 0 && (
        <FromDay day={7}>
          <span>Your lowest-scoring bullets. Pick one to rewrite:</span>
          <ul className="adv-pick">
            {worst.map((l) => (
              <li key={l.text}>
                <button type="button" aria-pressed={values.before === l.text} onClick={() => setMany({ before: l.text, manual: '', bullet: '' })}>
                  <span className="adv-badge">{l.score}/5</span> {l.text}
                </button>
              </li>
            ))}
          </ul>
        </FromDay>
      )}
      {values.before && (
        <div className="adv-rewriting">
          <span className="adv-snippet-label">Rewriting</span>
          <p>
            <span className="adv-badge">{scoreText(values.before).filter((c) => c.pass).length}/5</span> {values.before}
          </p>
        </div>
      )}
      <div className="adv-fields">
        <Field label="X: what you achieved. Start with a verb." placeholder="Grew social media following from 12K to 89K across 3 platforms" value={values.x ?? ''} onChange={(v) => setMany({ x: v, manual: '' })} />
        <Field label="Y: how it was measured" placeholder="generating 1,400 inbound leads per quarter" value={values.y ?? ''} onChange={(v) => setMany({ y: v, manual: '' })} />
        <Field label="Z: what you did to get there" placeholder="creating a daily content calendar and engagement strategy" value={values.z ?? ''} onChange={(v) => setMany({ z: v, manual: '' })} />
      </div>
      <label className="adv-field">
        <span className="adv-field-label">Your bullet. Tweak it here, or paste any bullet to score it.</span>
        <textarea className="adv-input" rows={3} value={bullet} onChange={(e) => setMany({ bullet: e.target.value, manual: '1' })} />
      </label>
      {manual && built && (
        <button type="button" className="adv-link" onClick={() => setMany({ manual: '', bullet: '' })}>
          Rebuild it from X, Y and Z
        </button>
      )}
      {checks.length > 0 && (
        <div className="adv-score" data-score={score}>
          <p className="adv-score-head">
            <strong>{score} of 5.</strong> {verdict}
            {values.before && bullet !== values.before && (
              <span className="adv-score-was"> Up from {scoreText(values.before).filter((c) => c.pass).length} before.</span>
            )}
          </p>
          <ul>
            {checks.map((check) => (
              <li key={check.name} data-pass={check.pass ? 'true' : 'false'}>
                <span className="adv-score-mark" aria-hidden="true">
                  {check.pass ? '✓' : '✗'}
                </span>
                <span>
                  <strong>{check.name}</strong>
                  {!check.pass && check.suggestion && <em>{check.suggestion}</em>}
                </span>
              </li>
            ))}
          </ul>
          <div className="adv-tool-foot">
            <Copies text={bullet} label="Copy bullet" save={block.save} saveHint={block.saveHint} />
          </div>
        </div>
      )}
    </Block>
  );
}

/** Numbers inside a resume bullet, for highlighting. */
const NUMBER = /(\$?\d[\d,.]*\s?(?:%|percent|[KMB]\b|million|billion|thousand)?\+?)/gi;

/* ── Door 24: plan the first week of January ──────────────────────────── */

function PlannerTool({ block }: { block: CustomBlock }) {
  const { values, set } = useWork(block.id);
  const funnelWork = useSaved('funnel');
  const now = useMemo(() => new Date(), []);
  const fromDay4 = Object.keys(funnelWork).length ? funnelFrom(funnelWork, now).result.emailsPerWeek : null;
  const outreachStart = fromDay4 === null ? null : Math.max(5, Math.min(20, fromDay4));
  const picks = WEEKLY_CADENCE.map((item) => ({
    ...item,
    count: toNumber(values[`${item.key}:n`]) || (item.key === 'outreach' && outreachStart) || item.min,
    onDay: values[`${item.key}:day`] || item.day,
  }));
  const plan = [
    'Week of January 4',
    ...WEEKDAYS.map((day) => {
      const todo = picks.filter((p) => p.onDay === day).map((p) => `${p.count} ${p.count === 1 ? p.one : p.label}`);
      return todo.length ? `${day}: ${todo.join(', ')}` : '';
    }).filter(Boolean),
  ].join('\n');

  return (
    <Block label={block.label} hint="Consistent beats ambitious. Pick numbers you will keep.">
      {fromDay4 !== null && (
        <FromDay day={4}>
          Your search math says about {fromDay4} targeted emails a week to hit your date
          {fromDay4 < 5 ? '. We start at 5 so the pipeline never runs dry.' : fromDay4 > 20 ? '. We cap it at 20, and the date may need to move.' : '.'}
        </FromDay>
      )}
      <div className="adv-planner">
        {picks.map((item) => (
          <div key={item.key} className="adv-planner-row">
            <select className="adv-input" aria-label={`How many ${item.label}`} value={item.count} onChange={(e) => set(`${item.key}:n`, e.target.value)}>
              {Array.from({ length: item.max - item.min + 1 }, (_, i) => item.min + i).map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
            <span className="adv-planner-what">{item.label}</span>
            <select className="adv-input" aria-label={`Day for ${item.label}`} value={item.onDay} onChange={(e) => set(`${item.key}:day`, e.target.value)}>
              {WEEKDAYS.map((day) => (
                <option key={day} value={day}>
                  {day}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>
      <div className="adv-preview">
        <p>{plan}</p>
        <div className="adv-preview-foot">
          <Copies text={plan} label="Copy the plan" save={block.save} saveHint={block.saveHint} />
        </div>
      </div>
    </Block>
  );
}

/* ── Notes: free-text boxes for something worth keeping ───────────────── */

function NotesTool({ block }: { block: NotesBlock }) {
  const { values, set } = useWork(block.id);
  const text = block.fields
    .map((field, i) => {
      const value = (values[String(i)] ?? '').trim();
      return block.fields.length > 1 && value ? `${field.label}:\n${value}` : value;
    })
    .filter(Boolean)
    .join('\n\n');

  return (
    <Block label={block.label} hint={block.hint}>
      <div className="adv-fields">
        {block.fields.map((field, i) => (
          <label key={i} className="adv-field">
            <span className="adv-field-label">{field.label}</span>
            <textarea
              className="adv-input"
              rows={field.rows ?? 4}
              placeholder={field.placeholder}
              value={values[String(i)] ?? ''}
              onChange={(e) => set(String(i), e.target.value)}
            />
          </label>
        ))}
      </div>
      {text && (
        <div className="adv-tool-foot">
          <Copies text={text} save={block.save} saveHint={block.saveHint} />
        </div>
      )}
    </Block>
  );
}

/* ── Day 5: a gentle invitation, with a call for anyone unsure ────────── */

function PitchTool({ block, day }: { block: PitchBlock; day: number }) {
  const tag = `utm_source=advent&utm_medium=door&utm_campaign=advent-${String(day).padStart(2, '0')}`;
  return (
    <section className="adv-pitch" data-rise>
      <h3 className="adv-pitch-heading">{block.heading}</h3>
      {block.body.map((para, i) => (
        <p key={i} className="adv-pitch-text">
          {para}
        </p>
      ))}
      <div className="adv-pitch-actions">
        <a className="adv-btn adv-btn--primary adv-btn--small" href={`${block.program.href}?${tag}`} target="_blank" rel="noopener">
          {block.program.label}
        </a>
      </div>
      <p className="adv-pitch-call">
        {block.call.lead}{' '}
        <a href={`${block.call.href}?${tag}`} target="_blank" rel="noopener">
          {block.call.label}
        </a>
      </p>
    </section>
  );
}

/* ── Reading another door's work ──────────────────────────────────────── */

/** Read-only view of another door's saved work, updated whenever any door saves. */
function useSaved(id: string): Record<string, string> {
  const [values, setValues] = useState<Record<string, string>>(() => ({ ...(readWork()[id] ?? {}) }));
  useEffect(() => {
    const refresh = () => setValues({ ...(readWork()[id] ?? {}) });
    window.addEventListener(WORK_EVENT, refresh);
    return () => window.removeEventListener(WORK_EVENT, refresh);
  }, [id]);
  return values;
}

function FromDay({ day, children }: { day: number; children: ReactNode }) {
  return (
    <div className="adv-from">
      <span className="adv-from-tag">From day {day}</span>
      <div className="adv-from-body">{children}</div>
    </div>
  );
}

const percentText = (n: number) => `${Math.round(n * 1000) / 10}%`;
const plural = (n: number, one: string, many: string) => `${n.toLocaleString('en-CA')} ${n === 1 ? one : many}`;

/* ── Day 6: the Impact Calculator ─────────────────────────────────────── */

const WIN_SLOTS = 5;

function impactRows(values: Record<string, string>, wins: Record<string, string>) {
  return Array.from({ length: WIN_SLOTS }, (_, i) => {
    const recipe = (values[`${i}:recipe`] || 'time') as ImpactRecipe;
    const inputs: Record<string, string> = {};
    for (const input of IMPACT_RECIPES[recipe].inputs) inputs[input.key] = values[`${i}:${input.key}`] ?? '';
    const win = (values[`${i}:win`] ?? wins[`${i}:0`] ?? '').trim();
    return { i, recipe, win, result: impact(recipe, inputs) };
  });
}

function ImpactTool({ block }: { block: CustomBlock }) {
  const { values, set } = useWork(block.id);
  const wins = useSaved('werent-there');
  const [slot, setSlot] = useState(0);
  const rows = impactRows(values, wins);
  const row = rows[slot];
  const recipe = IMPACT_RECIPES[row.recipe];
  const done = rows.filter((r) => r.result);
  const text = done
    .map((r) => `Win: ${r.win || `Win ${r.i + 1}`}\nNumber: ${r.result!.phrase}\nMath: ${r.result!.math}`)
    .join('\n\n');

  return (
    <Block label={block.label} hint="Pick a win, choose what kind it is, and put in your best honest estimates.">
      <div className="adv-slots" role="group" aria-label="Win">
        {rows.map((r) => (
          <button key={r.i} type="button" aria-pressed={slot === r.i} onClick={() => setSlot(r.i)}>
            Win {r.i + 1}
            {r.result ? ' ✓' : ''}
          </button>
        ))}
      </div>
      <div className="adv-fields">
        <Field
          key={`win-${slot}`}
          label="The win, in a few words"
          placeholder={wins[`${slot}:0`] || 'Built the weekly reporting template the whole team uses'}
          value={values[`${slot}:win`] ?? wins[`${slot}:0`] ?? ''}
          onChange={(v) => set(`${slot}:win`, v)}
        />
        <label className="adv-field">
          <span className="adv-field-label">What kind of win is it?</span>
          <select className="adv-input" value={row.recipe} onChange={(e) => set(`${slot}:recipe`, e.target.value)}>
            {(Object.keys(IMPACT_RECIPES) as ImpactRecipe[]).map((k) => (
              <option key={k} value={k}>
                {IMPACT_RECIPES[k].label}
              </option>
            ))}
          </select>
        </label>
        <div className={`adv-fields adv-fields--${recipe.inputs.length === 1 ? 'one' : recipe.inputs.length === 2 ? 'two' : 'three'}`}>
          {recipe.inputs.map((input) => (
            <Field
              key={`${slot}:${row.recipe}:${input.key}`}
              label={input.label}
              placeholder={input.placeholder}
              inputMode={input.key === 'what' ? undefined : 'decimal'}
              value={values[`${slot}:${input.key}`] ?? ''}
              onChange={(v) => set(`${slot}:${input.key}`, v)}
            />
          ))}
        </div>
      </div>
      {row.result && (
        <div className="adv-stats">
          <Stat big label={row.win ? `for "${row.win}"` : 'your number'} value={row.result.phrase} />
        </div>
      )}
      {row.result && (
        <p className="adv-tool-note">
          <strong>The math:</strong> {row.result.math}.{' '}
          {row.result.safe < row.result.raw
            ? `Rounded down to ${row.result.safe.toLocaleString('en-CA')} so you can defend it if anyone asks.`
            : 'Could you explain that if someone asked? Then it goes on your resume.'}
        </p>
      )}
      {done.length > 0 && (
        <div className="adv-preview">
          <span className="adv-snippet-label">
            Your numbers so far: {done.length} of {WIN_SLOTS}
          </span>
          <ul className="adv-plain-list">
            {done.map((r) => (
              <li key={r.i}>
                <strong>{r.result!.phrase}</strong>
                {r.win ? `: ${r.win}` : ''}
              </li>
            ))}
          </ul>
          <div className="adv-preview-foot">
            <Copies text={text} save={block.save} saveHint={block.saveHint} />
          </div>
        </div>
      )}
    </Block>
  );
}

/* ── Day 4: search maths ──────────────────────────────────────────────── */

function targetOptions(now: Date) {
  return Array.from({ length: 6 }, (_, i) => {
    const end = new Date(now.getFullYear(), now.getMonth() + 2 + i, 0);
    return { value: end.toISOString().slice(0, 10), label: `End of ${end.toLocaleDateString('en-CA', { month: 'long', year: 'numeric' })}` };
  });
}

function funnelFrom(values: Record<string, string>, now: Date) {
  const options = targetOptions(now);
  const target = values.target || options[1].value;
  const weeks = weeksBetween(now, new Date(`${target}T12:00:00`));
  const goal = toNumber(values.goal) || 6;
  return {
    options,
    target,
    weeks,
    goal,
    result: funnel({
      applications: toNumber(values.applications),
      replies: toNumber(values.replies),
      interviews: toNumber(values.interviews),
      offers: toNumber(values.offers),
      goal,
      weeks,
    }),
  };
}

function FunnelTool({ block }: { block: CustomBlock }) {
  const { values, set } = useWork(block.id);
  const now = useMemo(() => new Date(), []);
  const { options, target, weeks, goal, result } = funnelFrom(values, now);
  const apps = toNumber(values.applications);
  const replies = toNumber(values.replies);
  const interviews = toNumber(values.interviews);
  const message =
    result.vsBenchmark === 'below'
      ? "Your applications are getting fewer replies than average. That isn't a verdict on you. It usually means the resume isn't matching what they search for, or the applications are landing in a pile. Both are fixable, and this month fixes them."
      : result.vsBenchmark === 'around'
        ? "You're right around average. And average means a lot of applications for every real conversation."
        : result.vsBenchmark === 'above'
          ? 'Your resume is getting read. Now we fill the pipeline faster by going direct.'
          : "No numbers yet? That's fine. The email route below works from a standing start.";
  const targetLabel = options.find((o) => o.value === target)?.label ?? '';
  const text = [
    `Applications so far: ${apps}. Replies: ${replies}. Interviews: ${interviews}. Offers: ${toNumber(values.offers)}.`,
    result.callbackRate !== null ? `My reply rate: ${percentText(result.callbackRate)} (average ${BENCHMARKS.callbackRate.label}, ${BENCHMARKS.callbackRate.source}).` : '',
    `Goal: ${goal} real conversations by ${targetLabel.replace('End of ', 'the end of ')} (${plural(weeks, 'week', 'weeks')}).`,
    result.appsPerWeek !== null ? `Route 1: ${result.appsPerWeek} applications a week at my reply rate.` : '',
    `Route 2: about ${result.emailsPerWeek} targeted emails a week.`,
  ]
    .filter(Boolean)
    .join('\n');

  return (
    <Block label={block.label} hint="Best guesses are fine. Nothing you type here leaves your device.">
      <div className="adv-fields adv-fields--two">
        <Field label="Applications sent" inputMode="numeric" placeholder="120" value={values.applications ?? ''} onChange={(v) => set('applications', v)} />
        <Field label="Real replies" inputMode="numeric" placeholder="6" value={values.replies ?? ''} onChange={(v) => set('replies', v)} />
      </div>
      <details className="adv-more" open={!!(values.interviews || values.offers)}>
        <summary>Optional: interviews and offers so far</summary>
        <div className="adv-fields adv-fields--two">
          <Field label="Interviews" inputMode="numeric" placeholder="3" value={values.interviews ?? ''} onChange={(v) => set('interviews', v)} />
          <Field label="Offers" inputMode="numeric" placeholder="0" value={values.offers ?? ''} onChange={(v) => set('offers', v)} />
        </div>
      </details>
      <div className="adv-fields adv-fields--two">
        <label className="adv-field">
          <span className="adv-field-label">When do you want to be starting?</span>
          <select className="adv-input" value={target} onChange={(e) => set('target', e.target.value)}>
            {options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
        <Field label="Real conversations you want before then" inputMode="numeric" placeholder="6" value={values.goal ?? ''} onChange={(v) => set('goal', v)} />
      </div>
      <div className="adv-stats">
        {result.callbackRate !== null ? (
          <Stat big label={`your reply rate. The average application: ${BENCHMARKS.callbackRate.label} (${BENCHMARKS.callbackRate.source})`} value={percentText(result.callbackRate)} />
        ) : (
          <Stat big label={`weeks until ${targetLabel.replace('End of ', 'the end of ')}`} value={String(weeks)} />
        )}
        <Stat label={result.appsPerWeek !== null ? 'applications a week at your reply rate' : 'add your numbers to see the application route'} value={result.appsPerWeek !== null ? result.appsPerWeek.toLocaleString('en-CA') : '?'} />
        <Stat label="targeted emails a week, the direct route" value={String(result.emailsPerWeek)} />
        {interviews > 0 && apps > 0 && <Stat label="applications for each interview so far" value={Math.round(apps / interviews).toLocaleString('en-CA')} />}
      </div>
      <p className="adv-tool-note">{message}</p>
      <p className="adv-tool-hint">
        The direct route uses one client's numbers: 27 targeted emails, 13 replies. That's one person's result, not a promise. But it's why we go
        direct.
      </p>
      <div className="adv-tool-foot">
        <Copies text={text} save={block.save} saveHint={block.saveHint} />
      </div>
    </Block>
  );
}

/* ── Day 7: the whole-resume audit ────────────────────────────────────── */

interface AuditLine {
  text: string;
  score: number;
  hasNumber: boolean;
  weakStart: boolean;
}

export function auditLines(text: string): AuditLine[] {
  return text
    .split('\n')
    .map((line) => line.replace(/^[\s•\-*·▪◦]+/, '').trim())
    .filter((line) => countWords(line) >= 3)
    .map((line) => {
      const lower = line.toLowerCase();
      return {
        text: line,
        score: scoreText(line).filter((c) => c.pass).length,
        hasNumber: /\d/.test(line),
        weakStart: WEAK_PHRASES.some((p) => lower.startsWith(p)) || lower.startsWith('responsible'),
      };
    });
}

/** The lowest-scoring bullets, worst first. Ties keep resume order. */
export function worstLines(lines: AuditLine[], n = 3): AuditLine[] {
  return lines
    .map((l, i) => ({ l, i }))
    .sort((a, b) => a.l.score - b.l.score || a.i - b.i)
    .slice(0, n)
    .map((x) => x.l);
}

function AuditTool({ block }: { block: CustomBlock }) {
  const { values, set } = useWork(block.id);
  const lines = auditLines(values.text ?? '');
  const withNumber = lines.filter((l) => l.hasNumber).length;
  const weak = lines.filter((l) => l.weakStart).length;
  const average = lines.length ? lines.reduce((s, l) => s + l.score, 0) / lines.length : 0;
  const worst = worstLines(lines);
  const report = [
    `Bullets: ${lines.length}`,
    `With a number: ${withNumber} of ${lines.length} (${lines.length ? Math.round((withNumber / lines.length) * 100) : 0}%)`,
    `Starting weak ("responsible for", "helped" and so on): ${weak}`,
    `Average score: ${average.toFixed(1)} of 5`,
    'Lowest three:',
    ...worst.map((l) => `- ${l.text} (${l.score} of 5)`),
  ].join('\n');

  return (
    <Block label={block.label} hint="One bullet per line. Nothing you paste here leaves your device.">
      <label className="adv-field">
        <span className="adv-field-label">Paste every bullet from your resume</span>
        <textarea className="adv-input" rows={7} value={values.text ?? ''} onChange={(e) => set('text', e.target.value)} />
      </label>
      {lines.length > 0 && (
        <>
          <div className="adv-stats">
            <Stat big label={`of your ${lines.length} bullets have a number`} value={`${withNumber} of ${lines.length}`} />
            <Stat label="average score, out of 5" value={average.toFixed(1)} />
            <Stat label='start with "responsible for", "helped" and the like' value={String(weak)} />
          </div>
          <p className="adv-tool-note">
            {average >= 4
              ? 'Strong. Most of your bullets are doing their job. Tomorrow we make the weakest one match the rest.'
              : average >= 3
                ? "A solid start. Usually it's a missing number or a weak opening verb. A few rewrites and you're there."
                : "This is where most resumes start, so don't panic. It means there's a lot of easy ground to win this week."}
          </p>
          <div className="adv-preview">
            <span className="adv-snippet-label">Your three lowest. Tomorrow's job.</span>
            <ul className="adv-marked">
              {worst.map((l, i) => (
                <li key={i} data-bare="true">
                  <span className="adv-badge">{l.score}/5</span> {l.text}
                </li>
              ))}
            </ul>
          </div>
          <details className="adv-details">
            <summary>See every bullet, scored</summary>
            <ul className="adv-marked">
              {lines.map((l, i) => (
                <li key={i} data-bare={l.hasNumber ? 'false' : 'true'}>
                  <span className="adv-badge">{l.score}/5</span>{' '}
                  {l.text.split(NUMBER).map((part, j) => (/\d/.test(part) && j % 2 === 1 ? <mark key={j}>{part}</mark> : <span key={j}>{part}</span>))}
                </li>
              ))}
            </ul>
          </details>
          <div className="adv-tool-foot">
            <Copies text={report} label="Copy the report" save={block.save} saveHint={block.saveHint} />
          </div>
        </>
      )}
    </Block>
  );
}

/* ── Day 9: the Fit Score, plus the posting's keywords ────────────────── */

function FitTool({ block }: { block: CustomBlock }) {
  const { values, set } = useWork(block.id);
  const audit = useSaved('audit');
  const posting = values.posting ?? '';
  const scored = FIT_PARTS.filter((p) => values[`p:${p.key}`] !== undefined && values[`p:${p.key}`] !== '');
  const parts = FIT_PARTS.map((p) => toNumber(values[`p:${p.key}`]));
  const result = fitScore(parts);
  const complete = scored.length === FIT_PARTS.length;
  const words = useMemo(() => keywords(posting), [posting]);
  const resume = (audit.text ?? '').trim() || (values.resume ?? '');
  const missing = resume ? words.filter((w) => !mentions(resume, w)) : [];
  const role = posting.split('\n').map((l) => l.trim()).find(Boolean) ?? 'The posting';
  const text = [
    `Posting: ${role}`,
    complete ? `Fit Score: ${result.score} out of 100 (${result.verdict})` : `Fit Score: ${scored.length} of 6 parts scored`,
    FIT_PARTS.map((p, i) => `${p.label}: ${values[`p:${p.key}`] !== undefined && values[`p:${p.key}`] !== '' ? parts[i] : '?'}`).join(', '),
    words.length ? `Keywords it repeats: ${words.join(', ')}` : '',
    resume && missing.length ? `Missing from my resume: ${missing.join(', ')}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  return (
    <Block label={block.label}>
      <label className="adv-field">
        <span className="adv-field-label">Paste the job posting</span>
        <textarea className="adv-input" rows={6} value={posting} onChange={(e) => set('posting', e.target.value)} />
      </label>
      <div className="adv-fit">
        {FIT_PARTS.map((part) => {
          const raw = values[`p:${part.key}`];
          const picked = raw === undefined || raw === '' ? null : toNumber(raw);
          return (
            <div key={part.key} className="adv-fit-row">
              <div className="adv-fit-head">
                <strong>{part.label}</strong>
                <span>{part.help}</span>
              </div>
              <div className="adv-seg" role="group" aria-label={part.label}>
                {[0, 1, 2].map((n) => (
                  <button key={n} type="button" aria-pressed={picked === n} title={part.scores[n]} onClick={() => set(`p:${part.key}`, String(n))}>
                    {n}
                  </button>
                ))}
              </div>
              {picked !== null && <p className="adv-fit-says">{part.scores[picked]}</p>}
            </div>
          );
        })}
      </div>
      <div className="adv-verdict" data-verdict={complete ? result.verdict : 'pending'}>
        <span className="adv-verdict-score">{complete ? `${result.score}/100` : `${scored.length} of 6`}</span>
        <span>
          <strong>{complete ? result.verdict : 'Score all six parts'}</strong>
          {complete ? ` ${result.advice}` : ' Stuck between two? Pick the lower one.'}
        </span>
      </div>
      {words.length > 0 && (
        <div className="adv-preview">
          <span className="adv-snippet-label">Words this posting keeps repeating</span>
          <ul className="adv-kw">
            {words.map((w) => (
              <li key={w} data-has={resume ? (mentions(resume, w) ? 'true' : 'false') : 'unknown'}>
                {resume ? (mentions(resume, w) ? '✓ ' : '✗ ') : ''}
                {w}
              </li>
            ))}
          </ul>
          {!resume && <p className="adv-tool-hint">The prompt below checks these words against the resume in your career project.</p>}
          {resume && (
            <p className="adv-tool-hint">
              {missing.length
                ? `${missing.length} of ${words.length} are missing from your resume. If they're true for you, add them this week.`
                : 'Your resume already uses every one of them. Nicely done.'}
            </p>
          )}
        </div>
      )}
      {(complete || words.length > 0) && (
        <div className="adv-tool-foot">
          <Copies text={text} save={block.save} saveHint={block.saveHint} />
        </div>
      )}
    </Block>
  );
}

/* ── Day 10: the summary, in six pieces ───────────────────────────────── */

const SUMMARY_FIELDS = [
  { key: 'title', label: 'Your job title', placeholder: 'Senior Product Manager' },
  { key: 'years', label: 'Years of experience', placeholder: '8' },
  { key: 'industry', label: 'Industry', placeholder: 'B2B SaaS' },
  { key: 'skills', label: '2 or 3 in-demand skills', placeholder: 'turning complex enterprise requirements into products users love' },
  { key: 'hook', label: 'Your hook achievement, with a number', placeholder: 'Led a team of 12 to launch a platform that grew ARR from $4M to $18M in 2 years' },
  { key: 'names', label: 'Names people recognise', placeholder: 'DocuSign and Shopify' },
] as const;

/** Day 1 already has the title, years and industry. */
function knownSummary(key: string): string {
  const day1 = readWork()['project-instructions'] ?? {};
  const map: Record<string, string> = { title: 'your current or most recent title', years: 'years', industry: 'your industry' };
  return (map[key] && day1[map[key]]) || '';
}

export function buildSummary(v: Record<string, string>): string {
  const t = (k: string) => (v[k] ?? '').trim().replace(/[.\s]+$/, '');
  const years = t('years');
  const first = [t('title'), years ? `with ${/year/i.test(years) ? years : `${years} years`}` : '', t('industry') ? `in ${t('industry')}` : '']
    .filter(Boolean)
    .join(' ');
  return [first, t('hook') ? sentenceCase(t('hook')) : '', t('skills') ? `Specializes in ${t('skills')}` : '', t('names') ? `Previously at ${t('names')}` : '']
    .filter(Boolean)
    .map((s) => `${s}.`)
    .join(' ');
}

function SummaryTool({ block }: { block: CustomBlock }) {
  const { values, set } = useWork(block.id);
  const fit = useSaved('fit');
  const impactWork = useSaved('impact');
  const wins = useSaved('werent-there');
  const words = useMemo(() => keywords(fit.posting ?? '', 8), [fit.posting]);
  const numbers = impactRows(impactWork, wins).filter((r) => r.result);
  const summary = buildSummary({ title: knownSummary('title'), years: knownSummary('years'), industry: knownSummary('industry'), ...values });
  const addSkill = (w: string) => {
    const now = (values.skills ?? '').trim();
    if (now.toLowerCase().includes(w)) return;
    set('skills', now ? `${now.replace(/,\s*$/, '')}, ${w}` : w);
  };

  return (
    <Block label={block.label}>
      <div className="adv-fields adv-fields--lookup">
        {SUMMARY_FIELDS.slice(0, 3).map((f) => (
          <Field key={f.key} label={f.label} placeholder={f.placeholder} value={values[f.key] ?? knownSummary(f.key)} onChange={(v) => set(f.key, v)} />
        ))}
      </div>
      <div className="adv-fields">
        {SUMMARY_FIELDS.slice(3).map((f) => (
          <Field key={f.key} label={f.label} placeholder={f.placeholder} long={f.key !== 'names'} value={values[f.key] ?? ''} onChange={(v) => set(f.key, v)} />
        ))}
      </div>
      {words.length > 0 && (
        <FromDay day={9}>
          <span>Skills the posting kept asking for. Tap to add:</span>
          <ul className="adv-kw adv-kw--pick">
            {words.map((w) => (
              <li key={w}>
                <button type="button" onClick={() => addSkill(w)}>
                  + {w}
                </button>
              </li>
            ))}
          </ul>
        </FromDay>
      )}
      {numbers.length > 0 && (
        <FromDay day={6}>
          <span>Your numbers. Build the hook around the biggest one:</span>
          <ul className="adv-plain-list">
            {numbers.map((r) => (
              <li key={r.i}>
                <strong>{r.result!.phrase}</strong>
                {r.win ? `: ${r.win}` : ''}
              </li>
            ))}
          </ul>
        </FromDay>
      )}
      {summary && (
        <div className="adv-preview">
          <p>
            <span className="adv-filled">{summary}</span>
          </p>
          <div className="adv-preview-foot">
            <span className="adv-count">{countWords(summary)} words. Aim for 40 to 70.</span>
            <Copies text={summary} save={block.save} saveHint={block.saveHint} />
          </div>
        </div>
      )}
    </Block>
  );
}

/* ── Day 11: which keywords made it into the headline ─────────────────── */

function KeywordCheckTool({ block }: { block: CustomBlock }) {
  const fit = useSaved('fit');
  const headline = useSaved('headline');
  const words = useMemo(() => keywords(fit.posting ?? '', 8), [fit.posting]);
  const text = Object.values(headline).join(' ');
  if (!words.length) {
    return (
      <Block label={block.label}>
        <p className="adv-tool-hint">Score a posting on day 9 and the words it keeps repeating show up here, checked against your headline.</p>
      </Block>
    );
  }
  const inIt = words.filter((w) => mentions(text, w)).length;
  return (
    <Block label={block.label} hint="Recruiters search for these exact words. Get the true ones into your headline.">
      <ul className="adv-kw">
        {words.map((w) => (
          <li key={w} data-has={mentions(text, w) ? 'true' : 'false'}>
            {mentions(text, w) ? '✓ ' : '✗ '}
            {w}
          </li>
        ))}
      </ul>
      <p className="adv-tally" data-full={inIt >= 2 ? 'true' : 'false'}>
        {inIt} of {words.length} in your headlines
      </p>
    </Block>
  );
}

/* ── Day 12: find the person, then their email ────────────────────────── */

function PeopleTool({ block }: { block: CustomBlock }) {
  const { values, set } = useWork(block.id);
  const topTen = useSaved('top-ten');
  const companies = (topTen['0'] ?? '')
    .split('\n')
    .map((c) => c.replace(/^\s*(?:\d+[.)]|[-*•])\s*/, '').trim())
    .filter(Boolean);
  const [other, setOther] = useState(false);
  const picking = companies.length > 0 && !other && (!values.company || companies.includes(values.company));
  const search = linkedinSearch(values.titles ?? '');
  const emails = emailPatterns(values.first ?? '', values.last ?? '', values.domain ?? '');
  const who = [values.first, values.last].filter(Boolean).join(' ');
  const text = [
    who ? `Person: ${who}${values.role ? `, ${values.role}` : ''}${values.company ? ` at ${values.company}` : ''}` : '',
    search ? `LinkedIn search: ${search}${values.company ? ` (Current company: ${values.company})` : ''}` : '',
    emails.length ? `Likely emails, most common first:\n${emails.join('\n')}` : '',
    values.best ? `Best guess: ${values.best}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  return (
    <Block label={block.label}>
      <div className="adv-fields adv-fields--two">
        <Field label="Job titles to search, separated by commas" placeholder="Head of Marketing, Marketing Director" value={values.titles ?? ''} onChange={(v) => set('titles', v)} />
        {picking ? (
          <label className="adv-field">
            <span className="adv-field-label">Company, from your day 3 list</span>
            <select
              className="adv-input"
              value={values.company ?? ''}
              onChange={(e) => {
                if (e.target.value === '__other') {
                  setOther(true);
                  set('company', '');
                } else set('company', e.target.value);
              }}
            >
              <option value="">Pick one</option>
              {companies.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
              <option value="__other">Someone else</option>
            </select>
          </label>
        ) : (
          <Field label="Company" placeholder="Wealthsimple" value={values.company ?? ''} onChange={(v) => set('company', v)} />
        )}
      </div>
      {search && (
        <div className="adv-preview">
          <p>
            <span className="adv-filled">{search}</span>
          </p>
          <p className="adv-tool-hint">
            Click Open in LinkedIn to see people with these titles{values.company ? ` at ${values.company}` : ''}. Too many? Add the Current company
            filter. Look for the person who'd manage the role, not HR.
          </p>
          <div className="adv-preview-foot">
            <OpenLink href={peopleSearchLink(search, values.company ?? '')}>Open in LinkedIn</OpenLink>
            <CopyButton text={search} label="Copy search" />
          </div>
        </div>
      )}
      <div className="adv-fields adv-fields--three">
        <Field label="Their first name" value={values.first ?? ''} onChange={(v) => set('first', v)} />
        <Field label="Last name" value={values.last ?? ''} onChange={(v) => set('last', v)} />
        <Field label="Company website" placeholder="wealthsimple.com" value={values.domain ?? ''} onChange={(v) => set('domain', v)} />
      </div>
      {emails.length > 0 && (
        <div className="adv-preview">
          <span className="adv-snippet-label">Most common first</span>
          <ol className="adv-emails">
            {emails.map((e) => (
              <li key={e}>
                <button type="button" aria-pressed={values.best === e} onClick={() => set('best', e)}>
                  {e}
                </button>
              </li>
            ))}
          </ol>
          <p className="adv-tool-hint">Tap your best guess. Then check it before you send anything:</p>
          <ul className="adv-plain-list">
            <li>Find any one real email at the company (a press release, a job post, a blog author page). It shows you the pattern.</li>
            <li>Start a new email in Gmail, type the address and hover over it. If a name or photo pops up, it's probably real.</li>
            <li>Bounced? Try the next pattern, or message them on LinkedIn instead.</li>
            <li>One person, one best guess, one email. Never send to five guesses at once.</li>
          </ul>
          <div className="adv-preview-foot">
            <Copies text={text} save={block.save} saveHint={block.saveHint} />
          </div>
        </div>
      )}
    </Block>
  );
}

/* ── Day 2: your titles, and alerts that bring the postings to you ───── */

/** The three titles saved on day 2, for the doors that use them. */
function savedTitles(work: Record<string, string>): string[] {
  return alertSearches([work.t1 ?? '', work.t2 ?? '', work.t3 ?? ''], '').titles;
}

/** A link that opens a search already filled in, in a new tab. */
function OpenLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a className="adv-open" href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <span className="adv-open-arrow" aria-hidden="true">
        →
      </span>
    </a>
  );
}

function SearchPanel({
  name,
  search,
  steps,
  note,
  href,
  open,
}: {
  name: string;
  search: string;
  steps: string[];
  note?: string;
  href?: string;
  open?: string;
}) {
  return (
    <div className="adv-preview adv-alert">
      <span className="adv-snippet-label">{name}</span>
      <p>
        <span className="adv-filled">{search}</span>
      </p>
      <ol className="adv-plain-list">
        {steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      {note && <p className="adv-tool-hint">{note}</p>}
      <div className="adv-preview-foot">
        {href && open && <OpenLink href={href}>{open}</OpenLink>}
        <CopyButton text={search} label="Copy search" />
      </div>
    </div>
  );
}

function TitlesTool({ block }: { block: CustomBlock }) {
  const { values, set } = useWork(block.id);
  const place = values.place ?? knownAnswer(block.id, 'your city');
  const s = alertSearches([values.t1 ?? '', values.t2 ?? '', values.t3 ?? ''], place);
  const links = alertLinks(s, place);
  const where = s.city || (s.remote ? 'Remote' : 'your city');
  const text = s.titles.length
    ? [
        `Job titles I'm watching: ${s.titles.join(', ')}`,
        place ? `Where: ${place}` : '',
        `LinkedIn job alert: ${s.linkedin}`,
        `LinkedIn link: ${links.linkedin}`,
        `Indeed job alert: ${s.indeed}`,
        `Indeed link: ${links.indeed}`,
        `Google Alerts: ${s.google.join(' | ')}`,
        ...links.google.map((g, i) => `Google Alert link ${i + 1}: ${g}`),
      ]
        .filter(Boolean)
        .join('\n')
    : '';

  return (
    <Block label={block.label} hint="Type the 3 titles you'd actually want, 2 to 4 words each, exactly as postings write them.">
      <div className="adv-fields adv-fields--three">
        <Field label="Title 1" placeholder="Customer Success Manager" value={values.t1 ?? ''} onChange={(v) => set('t1', v)} />
        <Field label="Title 2" placeholder="Account Manager" value={values.t2 ?? ''} onChange={(v) => set('t2', v)} />
        <Field label="Title 3" placeholder="Client Partner" value={values.t3 ?? ''} onChange={(v) => set('t3', v)} />
      </div>
      <div className="adv-fields">
        <Field label="Where you're searching: a city, or Remote" placeholder="Toronto" value={place} onChange={(v) => set('place', v)} />
      </div>
      {s.trimmed && <p className="adv-tool-hint">I shortened a long title to five words. Real titles are usually 2 to 4.</p>}
      {s.titles.length > 0 && (
        <>
          <SearchPanel
            name="LinkedIn job alert"
            search={s.linkedin}
            href={links.linkedin}
            open="Open in LinkedIn"
            steps={[
              s.remote && !s.city
                ? 'Click Open in LinkedIn. The search, your country, Remote and Past week are already set.'
                : `Click Open in LinkedIn. The search, ${where} and Past week are already set.`,
              'Switch on Set alert at the top of the results, and choose daily emails.',
              "Link didn't fill in? Click Jobs and paste the search into the search box. Nothing else in the box.",
            ]}
            note="Want remote only, or a certain level? Use LinkedIn's filters, not extra words. Too few results, or odd ones? Make one alert per title instead."
          />
          <SearchPanel
            name="Indeed job alert"
            search={s.indeed}
            href={links.indeed}
            open="Open in Indeed"
            steps={[
              `Click Open in Indeed. The search and ${where} are filled in, newest first.`,
              'Turn on job alerts for this search (the email box near the top of the results), and pick daily.',
              "Link didn't fill in? Paste the search into What, and type " + where + ' in Where.',
            ]}
          />
          <div className="adv-preview adv-alert">
            <span className="adv-snippet-label">Google Alerts, one per title</span>
            <ul className="adv-alert-list">
              {s.google.map((g, i) => (
                <li key={g}>
                  <span className="adv-filled">{g}</span>
                  <OpenLink href={links.google[i]}>Create this alert</OpenLink>
                </li>
              ))}
            </ul>
            <ol className="adv-plain-list">
              <li>Click Create this alert. The alert is already typed in.</li>
              <li>Click Show options: At most once a day, Only the best results, your country.</li>
              <li>Click Create Alert. Then do the next one.</li>
            </ol>
            <p className="adv-tool-hint">After day 3, add one for each of your top companies: "Company name" hiring.</p>
          </div>
          <div className="adv-preview-foot">
            <Copies text={text} save={block.save} saveHint={block.saveHint} />
          </div>
        </>
      )}
    </Block>
  );
}

/* ── Day 21: every requirement, ticked or answered ────────────────────── */

function GapsTool({ block }: { block: CustomBlock }) {
  const { values, set, setMany } = useWork(block.id);
  const fit = useSaved('fit');
  const posting = values.posting ?? '';
  const reqs = useMemo(() => requirements(posting), [posting]);
  const have = reqs.filter((r) => values[`have:${r}`] === '1');
  const gaps = reqs.filter((r) => values[`have:${r}`] !== '1');
  const match = skillsMatch(have.length, reqs.length);
  /** X starts as the requirement itself. People reword it so it sounds like them. */
  const xOf = (r: string) => {
    if (values[`x:${r}`] !== undefined) return values[`x:${r}`];
    // "Experience launching B2B SaaS products" reads better as "launching B2B SaaS products".
    const x = r.replace(/^(?:(?:proven|strong|demonstrated|solid|hands-on)\s+)?(?:experience\s+(?:with|in|of|working with)?\s*)?/i, '') || r;
    return x.charAt(0).toLowerCase() + x.slice(1);
  };
  const redirect = (r: string) => {
    const x = xOf(r).trim();
    const y = (values[`y:${r}`] ?? '').trim();
    const z = (values[`z:${r}`] ?? '').trim();
    return `I don't have direct experience with ${x || '[what they asked for]'}, but I DO have experience with ${y || '[the closest thing you have done]'}, which is similar because ${z || '[the specific connection]'}.`;
  };
  const written = gaps.filter((r) => (values[`y:${r}`] ?? '').trim() && (values[`z:${r}`] ?? '').trim());
  const text = [
    match ? `Match: ${have.length} of ${reqs.length} requirements (${match.percent}%).` : '',
    ...written.map((r) => `Gap: ${r}\n${redirect(r)}`),
  ]
    .filter(Boolean)
    .join('\n\n');

  return (
    <Block label={block.label}>
      {!posting && fit.posting && (
        <FromDay day={9}>
          <span>You already pasted a posting on day 9.</span>{' '}
          <button type="button" className="adv-link" onClick={() => setMany({ posting: fit.posting })}>
            Use it here
          </button>
        </FromDay>
      )}
      <label className="adv-field">
        <span className="adv-field-label">The job posting</span>
        <textarea className="adv-input" rows={posting ? 4 : 6} value={posting} onChange={(e) => set('posting', e.target.value)} />
      </label>
      {reqs.length > 0 && (
        <>
          <ul className="adv-checks">
            {reqs.map((r) => (
              <li key={r}>
                <label className="adv-check">
                  <input type="checkbox" checked={values[`have:${r}`] === '1'} onChange={(e) => set(`have:${r}`, e.target.checked ? '1' : '')} />
                  <span>
                    <strong>{r}</strong>
                  </span>
                </label>
              </li>
            ))}
          </ul>
          {match && (
            <div className="adv-verdict" data-verdict={match.points === 2 ? 'APPLY' : match.points === 1 ? 'CONSIDER' : 'SKIP'}>
              <span className="adv-verdict-score">{match.percent}%</span>
              <span>
                <strong>
                  {have.length} of {reqs.length} requirements.
                </strong>{' '}
                {match.points === 2
                  ? 'A strong match. Have a redirect ready for the rest.'
                  : match.points === 1
                    ? 'Worth applying, with a plan for the gaps below.'
                    : 'A stretch. Apply only if you can close the biggest gaps with real examples.'}
              </span>
            </div>
          )}
          {gaps.length > 0 && (
            <div className="adv-gaps">
              <span className="adv-snippet-label">Your redirects, one per gap</span>
              {gaps.map((r) => (
                <div key={r} className="adv-gap">
                  <p className="adv-gap-req">{r}</p>
                  <Field label="X: what they asked for, in your words" value={xOf(r)} onChange={(v) => set(`x:${r}`, v)} />
                  <div className="adv-fields adv-fields--two">
                    <Field label="Y: the closest thing you've done" value={values[`y:${r}`] ?? ''} onChange={(v) => set(`y:${r}`, v)} />
                    <Field label="Z: why it's similar" value={values[`z:${r}`] ?? ''} onChange={(v) => set(`z:${r}`, v)} />
                  </div>
                  <p className="adv-gap-line">
                    <Blanks text={redirect(r)} />
                  </p>
                </div>
              ))}
            </div>
          )}
          {text && (
            <div className="adv-tool-foot">
              <Copies text={text} save={block.save} saveHint={block.saveHint} />
            </div>
          )}
        </>
      )}
    </Block>
  );
}

/* ── Day 22: the floor under the three numbers ────────────────────────── */

function FloorTool({ block }: { block: CustomBlock }) {
  const { values, set } = useWork(block.id);
  const numbers = useSaved('numbers');
  const lines = FLOOR_LINES.map((_, i) => toNumber(values[String(i)]));
  const byLine = lines.some((n) => n > 0);
  const result = salaryFloor(byLine ? lines : [toNumber(values.total)]);
  const low = toNumber(numbers.low);
  const text = result
    ? `Monthly costs: ${dollars(result.monthly)}. A year: ${dollars(result.annual)}. With a 15% buffer: ${dollars(result.floor)} take-home.${low ? ` Market low end: ${dollars(low)}.` : ''}`
    : '';

  return (
    <Block label={block.label} hint="A month of real costs. Be honest about food. Nothing here leaves your device.">
      {!byLine && (
        <div className="adv-fields adv-fields--two">
          <Field label="Know your monthly total? Type it once" prefix="$" inputMode="numeric" placeholder="5,500" value={values.total ?? ''} onChange={(v) => set('total', v)} />
        </div>
      )}
      <details className="adv-more" open={byLine}>
        <summary>{byLine ? 'Your costs, line by line' : 'Or add it up line by line'}</summary>
        <div className="adv-fields adv-fields--three">
          {FLOOR_LINES.map((line, i) => (
            <Field key={line} label={line} prefix="$" inputMode="numeric" value={values[String(i)] ?? ''} onChange={(v) => set(String(i), v)} />
          ))}
        </div>
      </details>
      {result && (
        <>
          <div className="adv-stats">
            <Stat big label="your floor: a year of costs, plus a 15% buffer" value={dollars(result.floor)} />
            <Stat label="a month" value={dollars(result.monthly)} />
            <Stat label="a year" value={dollars(result.annual)} />
          </div>
          <p className="adv-tool-note">
            That's what you need to <strong>take home</strong>. Before tax, the salary has to be higher.{' '}
            {low
              ? result.floor >= low
                ? `Heads up: your floor is already at or above the market's low end (${dollars(low)}). That's a mismatch worth knowing about now, not at the offer stage. Open high, and don't let a recruiter pull you down to the low end.`
                : `Your floor sits below the market's low end (${dollars(low)}), so there's room to negotiate. Never open with your floor.`
              : 'Add your three numbers above and this checks your floor against the market.'}
          </p>
          <div className="adv-tool-foot">
            <Copies text={text} save={block.save} saveHint={block.saveHint} />
          </div>
        </>
      )}
    </Block>
  );
}

/* ── Putting a door's tools together ──────────────────────────────────── */

function ToolView({ block, day }: { block: ToolBlock; day: number }) {
  switch (block.kind) {
    case 'notes':
      return <NotesTool block={block} />;
    case 'pitch':
      return <PitchTool block={block} day={day} />;
    case 'prompt':
      return <ProjectPromptTool block={block} />;
    case 'template':
      return <TemplateTool block={block} />;
    case 'snippets':
      return <SnippetsTool block={block} />;
    case 'worksheet':
      return <WorksheetTool block={block} />;
    case 'checklist':
      return <ChecklistTool block={block} />;
    case 'story':
      return <StoryTool block={block} />;
    case 'timer':
      return <TimerTool block={block} />;
    case 'examples':
      return <ExamplesTool block={block} />;
    case 'cost':
      return <CostTool block={block} />;
    case 'percent':
      return <PercentTool block={block} />;
    case 'gap':
      return <GapTool block={block} />;
    case 'numbers':
      return <NumbersTool block={block} />;
    case 'xyz':
      return <XyzTool block={block} />;
    case 'planner':
      return <PlannerTool block={block} />;
    case 'impact':
      return <ImpactTool block={block} />;
    case 'funnel':
      return <FunnelTool block={block} />;
    case 'audit':
      return <AuditTool block={block} />;
    case 'fit':
      return <FitTool block={block} />;
    case 'summary':
      return <SummaryTool block={block} />;
    case 'keywordcheck':
      return <KeywordCheckTool block={block} />;
    case 'people':
      return <PeopleTool block={block} />;
    case 'gaps':
      return <GapsTool block={block} />;
    case 'floor':
      return <FloorTool block={block} />;
    case 'titles':
      return <TitlesTool block={block} />;
  }
}

/** True when someone already typed something into this tool, so a folded tool opens itself. */
function hasWork(id: string): boolean {
  if (typeof window === 'undefined') return false;
  return Object.values(readWork()[id] ?? {}).some((v) => String(v).trim() !== '');
}

export function AdventTools({ day }: { day: number }) {
  const blocks = adventTools[day];
  if (!blocks?.length) return null;
  return (
    <div className="adv-tools">
      {blocks.map((block) =>
        block.fold ? (
          <details key={block.id} className="adv-fold" open={hasWork(block.id)}>
            <summary>{block.fold}</summary>
            <ToolView block={block} day={day} />
          </details>
        ) : (
          <ToolView key={block.id} block={block} day={day} />
        ),
      )}
    </div>
  );
}
