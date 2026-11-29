import { useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { ADVENT_STORAGE } from '../../data/advent';
import { adventTools, templateBlanks, WEEKDAYS, WEEKLY_CADENCE } from '../../data/advent-tools';
import type {
  ChecklistBlock,
  CustomBlock,
  ExamplesBlock,
  NotesBlock,
  PitchBlock,
  SnippetsBlock,
  StoryBlock,
  TemplateBlock,
  TimerBlock,
  ToolBlock,
  WorksheetBlock,
} from '../../data/advent-tools';
import { scoreText } from '../../lib/bullet-score';
import { cumulativeEarnings, dollars, opportunityCost, parseRange, percentChange } from '../../lib/salary-math';

/**
 * The tools built into the advent doors: calculators, fill-in templates, worksheets, timers.
 * Everything runs in the browser. What people type is kept in localStorage so their map,
 * bullets and numbers are still there when they come back to a door.
 */

/* ── Saved work ───────────────────────────────────────────────────────── */

type Work = Record<string, Record<string, string>>;
let cache: Work | null = null;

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

function TemplateTool({ block }: { block: TemplateBlock }) {
  const { values, set } = useWork(block.id);
  const [slot, setSlot] = useState(0);
  const blanks = useMemo(() => templateBlanks(block.text), [block.text]);
  const slots = block.slots ?? 1;
  const key = (blank: string) => (slots > 1 ? `${slot}:${blank}` : blank);
  const fill = (blank: string) => values[key(blank)] ?? '';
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
          </fieldset>
        ))}
      </div>
      <div className="adv-tool-foot">
        <Copies text={asText} label="Copy all" save={block.save} saveHint={block.saveHint} />
      </div>
    </Block>
  );
}

/* ── Checklist ────────────────────────────────────────────────────────── */

function ChecklistTool({ block }: { block: ChecklistBlock }) {
  const { values, set } = useWork(block.id);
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
    </Block>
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
  const offer = toNumber(values.offer);
  const ask = toNumber(values.ask);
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
        <Field label="Your ask" prefix="$" inputMode="numeric" placeholder="120,000" value={values.ask ?? ''} onChange={(v) => set('ask', v)} />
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

  return (
    <Block label={block.label} hint="Achieved X, as measured by Y, by doing Z.">
      <div className="adv-fields">
        <Field label="X: what you achieved. Start with a verb." placeholder="Grew social media following from 12K to 89K across 3 platforms" value={values.x ?? ''} onChange={(v) => set('x', v)} />
        <Field label="Y: how it was measured" placeholder="generating 1,400 inbound leads per quarter" value={values.y ?? ''} onChange={(v) => set('y', v)} />
        <Field label="Z: what you did to get there" placeholder="creating a daily content calendar and engagement strategy" value={values.z ?? ''} onChange={(v) => set('z', v)} />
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

/* ── Door 7: the highlighter test ─────────────────────────────────────── */

const NUMBER = /(\$?\d[\d,.]*\s?(?:%|percent|[KMB]\b|million|billion|thousand)?\+?)/gi;

function HighlighterTool({ block }: { block: CustomBlock }) {
  const { values, set } = useWork(block.id);
  const lines = (values.text ?? '')
    .split('\n')
    .map((line) => line.replace(/^[\s•\-*·▪◦]+/, '').trim())
    .filter((line) => countWords(line) >= 3);
  const without = lines.filter((line) => !/\d/.test(line)).length;

  return (
    <Block label={block.label} hint="One bullet per line. Nothing you paste here leaves your browser.">
      <label className="adv-field">
        <span className="adv-field-label">Paste your resume bullets</span>
        <textarea className="adv-input" rows={6} value={values.text ?? ''} onChange={(e) => set('text', e.target.value)} />
      </label>
      {lines.length > 0 && (
        <>
          <p className="adv-tally" data-full={without === 0 ? 'true' : 'false'}>
            {without === 0
              ? `All ${lines.length} bullets have a number. Nicely done.`
              : `${without} of ${lines.length} bullets have no number. Those are the ones to fix.`}
          </p>
          <ul className="adv-marked">
            {lines.map((line, i) => (
              <li key={i} data-bare={/\d/.test(line) ? 'false' : 'true'}>
                {line.split(NUMBER).map((part, j) => (/\d/.test(part) && j % 2 === 1 ? <mark key={j}>{part}</mark> : <span key={j}>{part}</span>))}
              </li>
            ))}
          </ul>
        </>
      )}
    </Block>
  );
}

/* ── Door 24: plan the first week of January ──────────────────────────── */

function PlannerTool({ block }: { block: CustomBlock }) {
  const { values, set } = useWork(block.id);
  const picks = WEEKLY_CADENCE.map((item) => ({
    ...item,
    count: toNumber(values[`${item.key}:n`]) || item.min,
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

/* ── Putting a door's tools together ──────────────────────────────────── */

function ToolView({ block, day }: { block: ToolBlock; day: number }) {
  switch (block.kind) {
    case 'notes':
      return <NotesTool block={block} />;
    case 'pitch':
      return <PitchTool block={block} day={day} />;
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
    case 'highlighter':
      return <HighlighterTool block={block} />;
    case 'planner':
      return <PlannerTool block={block} />;
  }
}

export function AdventTools({ day }: { day: number }) {
  const blocks = adventTools[day];
  if (!blocks?.length) return null;
  return (
    <div className="adv-tools">
      {blocks.map((block) => (
        <ToolView key={block.id} block={block} day={day} />
      ))}
    </div>
  );
}
