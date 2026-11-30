/**
 * The maths behind the advent calendar's working doors. Pure functions, so the doors, the daily
 * emails and the tests all agree.
 *
 * Sources:
 * - Impact Calculator, conservative numbers: skills/clearcareer-career-suite/shared/quantification-playbook.md
 * - Fit Score: src/data/research-outreach-guides/01-the-fit-score.md
 * - Minimum Viable Salary: src/data/salary-generator-guides/01-salary-number-generator.md
 * - Email patterns: src/data/outreach-templates-guides/01-land-an-interview-in-1-week.md
 * - Benchmarks: src/data/industry-stats.json
 */

/* ── Benchmarks (each shown with its source wherever it's used) ───────── */

export const BENCHMARKS = {
  callbackRate: { value: 0.085, label: '~8.5%', source: 'Indeed, 2024' },
  averageSearchMonths: { value: 5.5, label: '5.5 months', source: 'U.S. Bureau of Labor Statistics, 2025' },
  seniorSearch: { label: '6 to 9 months', source: 'LinkedIn, 2024' },
} as const;

/** One client's targeted emails: 27 sent, 13 replied. A real result, not a rate anyone is promised. */
export const BLAKE_EMAILS = { sent: 27, replied: 13 } as const;

/* ── Rounding ─────────────────────────────────────────────────────────── */

/** Round down to two significant figures: 1,543 becomes 1,500. The conservative number. */
export function floorSig(n: number, figures = 2): number {
  if (!Number.isFinite(n) || n <= 0) return 0;
  const step = 10 ** Math.max(0, Math.floor(Math.log10(n)) - (figures - 1));
  return Math.floor(n / step + 1e-9) * step;
}

const fmt = (n: number) => Math.round(n).toLocaleString('en-CA');

/* ── Impact Calculator ────────────────────────────────────────────────── */

export type ImpactRecipe = 'time' | 'money' | 'volume' | 'deals' | 'errors';

export const IMPACT_RECIPES: Record<
  ImpactRecipe,
  { label: string; inputs: { key: string; label: string; placeholder: string }[]; unit: string }
> = {
  time: {
    label: 'Time saved',
    unit: 'hours a year',
    inputs: [
      { key: 'people', label: 'People it helped', placeholder: '40' },
      { key: 'perWeek', label: 'Times each, per week', placeholder: '2' },
      { key: 'minutes', label: 'Minutes saved each time', placeholder: '25' },
    ],
  },
  money: {
    label: 'Money saved or earned',
    unit: 'dollars a year',
    inputs: [{ key: 'perMonth', label: 'Dollars per month', placeholder: '3,000' }],
  },
  volume: {
    label: 'Work handled',
    unit: 'a year',
    inputs: [
      { key: 'perWeek', label: 'How many per week', placeholder: '35' },
      { key: 'what', label: 'Of what (tickets, orders, calls)', placeholder: 'tickets' },
    ],
  },
  deals: {
    label: 'Revenue from deals or customers',
    unit: 'dollars',
    inputs: [
      { key: 'count', label: 'Deals or customers', placeholder: '12' },
      { key: 'value', label: 'Average value of each, in dollars', placeholder: '18,000' },
    ],
  },
  errors: {
    label: 'Errors or problems avoided',
    unit: 'a year',
    inputs: [
      { key: 'before', label: 'Per month before', placeholder: '30' },
      { key: 'after', label: 'Per month after', placeholder: '6' },
    ],
  },
};

export interface ImpactResult {
  /** The exact result of the maths. */
  raw: number;
  /** Rounded down to two significant figures. This is the one for the resume. */
  safe: number;
  /** The maths in plain words, so it can be defended in an interview. */
  math: string;
  /** "1,500 hours a year" */
  phrase: string;
}

const num = (v: string | undefined) => {
  const n = Number(String(v ?? '').replace(/[^0-9.]/g, ''));
  return Number.isFinite(n) ? n : 0;
};

export function impact(recipe: ImpactRecipe, v: Record<string, string | undefined>): ImpactResult | null {
  switch (recipe) {
    case 'time': {
      const people = num(v.people);
      const perWeek = num(v.perWeek);
      const minutes = num(v.minutes);
      if (!people || !perWeek || !minutes) return null;
      const raw = (people * perWeek * minutes * 48) / 60;
      const safe = floorSig(raw);
      return { raw, safe, math: `${fmt(people)} × ${fmt(perWeek)} a week × ${fmt(minutes)} min × 48 weeks ÷ 60 = ${fmt(raw)} hours`, phrase: `${fmt(safe)} hours a year` };
    }
    case 'money': {
      const perMonth = num(v.perMonth);
      if (!perMonth) return null;
      const raw = perMonth * 12;
      const safe = floorSig(raw);
      return { raw, safe, math: `$${fmt(perMonth)} a month × 12 = $${fmt(raw)}`, phrase: `$${fmt(safe)} a year` };
    }
    case 'volume': {
      const perWeek = num(v.perWeek);
      if (!perWeek) return null;
      const what = (v.what ?? '').trim() || 'items';
      const raw = perWeek * 48;
      const safe = floorSig(raw);
      return { raw, safe, math: `${fmt(perWeek)} a week × 48 working weeks = ${fmt(raw)}`, phrase: `${fmt(safe)} ${what} a year` };
    }
    case 'deals': {
      const count = num(v.count);
      const value = num(v.value);
      if (!count || !value) return null;
      const raw = count * value;
      const safe = floorSig(raw);
      return { raw, safe, math: `${fmt(count)} × $${fmt(value)} = $${fmt(raw)}`, phrase: `$${fmt(safe)} in revenue` };
    }
    case 'errors': {
      const before = num(v.before);
      const after = num(v.after);
      if (!before || after >= before) return null;
      const raw = (before - after) * 12;
      const safe = floorSig(raw);
      const cut = Math.round(((before - after) / before) * 100);
      return {
        raw,
        safe,
        math: `(${fmt(before)} − ${fmt(after)}) a month × 12 = ${fmt(raw)} fewer a year, a ${cut}% cut (from ${fmt(before)} to ${fmt(after)} a month)`,
        phrase: `${fmt(safe)} fewer errors a year (${cut}% fewer)`,
      };
    }
  }
}

/* ── Search maths (day 4) ─────────────────────────────────────────────── */

export interface FunnelInput {
  applications: number;
  replies: number;
  interviews: number;
  offers: number;
  /** Real conversations or interviews wanted by the target date. */
  goal: number;
  weeks: number;
}

export interface FunnelResult {
  callbackRate: number | null;
  vsBenchmark: 'above' | 'around' | 'below' | null;
  /** Applications needed per week at the person's own reply rate. */
  appsPerWeek: number | null;
  /** Targeted emails per week, if they did what one client's did. */
  emailsPerWeek: number;
}

export function funnel(f: FunnelInput): FunnelResult {
  const weeks = Math.max(1, f.weeks);
  const rate = f.applications > 0 ? f.replies / f.applications : null;
  const bench = BENCHMARKS.callbackRate.value;
  const vsBenchmark = rate === null ? null : rate >= bench * 1.2 ? 'above' : rate <= bench * 0.8 ? 'below' : 'around';
  const appsPerWeek = rate && rate > 0 ? Math.ceil(f.goal / rate / weeks) : null;
  const emailRate = BLAKE_EMAILS.replied / BLAKE_EMAILS.sent;
  const emailsPerWeek = Math.ceil(f.goal / emailRate / weeks);
  return { callbackRate: rate, vsBenchmark, appsPerWeek, emailsPerWeek };
}

/** Whole weeks from `from` to `to`, at least 1. */
export function weeksBetween(from: Date, to: Date): number {
  return Math.max(1, Math.round((to.getTime() - from.getTime()) / (7 * 24 * 3600 * 1000)));
}

/* ── Runway (day 5) ───────────────────────────────────────────────────── */

export function runway(savings: number, monthlySpend: number, extra = 0): { months: number } | null {
  if (!(monthlySpend > 0) || savings + extra <= 0) return null;
  return { months: (savings + extra) / monthlySpend };
}

/** "March 2027": the month `months` from `from`. */
export function monthsFrom(from: Date, months: number): string {
  const d = new Date(from.getTime());
  const whole = Math.floor(months);
  d.setDate(1);
  d.setMonth(d.getMonth() + whole + (months - whole >= 0.5 ? 1 : 0));
  return d.toLocaleDateString('en-CA', { month: 'long', year: 'numeric' });
}

/* ── Fit Score (day 9) ────────────────────────────────────────────────── */

export const FIT_PARTS = [
  {
    key: 'skills',
    label: 'Skills match',
    help: 'List the required skills (skip the nice-to-haves). Tick the ones you can back up with real work.',
    scores: ['Under 50% of the required skills', '50% to 79%', '80% or more'],
  },
  {
    key: 'level',
    label: 'Experience level',
    help: 'Years asked for, title level and scope: team size, budget, who you report to.',
    scores: ['Two or more levels off', 'One level up or down', 'The seniority matches'],
  },
  {
    key: 'industry',
    label: 'Industry fit',
    help: 'Have you worked in this world before?',
    scores: ['No overlap', 'A close industry, where your knowledge transfers', 'Direct experience in this industry'],
  },
  {
    key: 'location',
    label: 'Location or remote',
    help: 'Compared with what you actually want.',
    scores: ["You'd have to move, or it contradicts what you want", 'A partial match, like hybrid when you want remote', 'Matches what you want exactly'],
  },
  {
    key: 'growth',
    label: 'Growth potential',
    help: 'Does it move you toward the role you want next?',
    scores: ['A dead end, a step down, or no upside', 'A sideways move that builds useful skills', 'A clear path to the next-level role you want'],
  },
  {
    key: 'pay',
    label: 'Compensation',
    help: 'Against your target salary. No pay listed? Score 1.',
    scores: ['More than 15% below your target', 'Within 15% below your target, or pay not listed', 'Meets or beats your target'],
  },
] as const;

export type FitVerdict = 'APPLY' | 'CONSIDER' | 'SKIP';

/**
 * Six parts, 0 to 2 each, shown as a score out of 100 (total / 12 x 100).
 * 75 or more: apply. 50 to 74: consider. Under 50: skip.
 */
export function fitScore(parts: number[]): { total: number; score: number; verdict: FitVerdict; advice: string } {
  const total = parts.reduce((sum, p) => sum + Math.max(0, Math.min(2, p)), 0);
  const score = Math.round((total / 12) * 100);
  if (score >= 75) return { total, score, verdict: 'APPLY', advice: 'A strong match. Apply this week, then find the hiring manager and send a short email.' };
  if (score >= 50) return { total, score, verdict: 'CONSIDER', advice: 'Worth applying, with gaps. Look at where you lost points and close one with a strong example.' };
  return { total, score, verdict: 'SKIP', advice: 'A weak match. Spend the hour on a better one.' };
}

/** Skills match from ticked requirements: 80%+ scores 2, 50% to 79% scores 1. Same bands as the Fit Score. */
export function skillsMatch(have: number, total: number): { percent: number; points: 0 | 1 | 2 } | null {
  if (!(total > 0)) return null;
  const percent = Math.round((have / total) * 100);
  return { percent, points: percent >= 80 ? 2 : percent >= 50 ? 1 : 0 };
}

/* ── Keywords (day 9) ─────────────────────────────────────────────────── */

const STOP = new Set(
  `a about above across after again all also am an and any are as at be because been before being below between both but by can
  could did do does doing down during each either etc ever every few for from further get gets had has have having he her here
  hers him his how i if in into is it its itself just least less like make makes may me more most must my no nor not now of off
  on once only or other our ours out over own per plus same she should so some such than that the their them then there these
  they this those through to too under until up upon us very via was we well were what when where which while who whom why will
  with within without would you your yours
  ability able across apply applicant applicants candidate candidates company degree environment equivalent excellent experience
  experienced including job join key looking minimum new opportunity position preferred proven qualifications related required
  requirements responsibilities role skills strong team teams work working year years based help helps want plus including
  ideal ideally knowledge understanding demonstrated familiarity bonus great good high highly best level multiple various world
  across day days time full part ensure provide using use used across support supporting other others`.split(/\s+/),
);

const tokenise = (text: string) =>
  text
    .toLowerCase()
    .replace(/[’']/g, '')
    .split(/[^a-z0-9+#.]+/)
    .map((w) => w.replace(/^\.+|\.+$/g, ''))
    .filter(Boolean);

/** The posting's most repeated words and two-word phrases, most useful first. */
export function keywords(text: string, limit = 12): string[] {
  const words = tokenise(text);
  const counts = new Map<string, number>();
  const bump = (k: string, n = 1) => counts.set(k, (counts.get(k) ?? 0) + n);
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const ok = (x: string) => x.length > 2 && !STOP.has(x) && !/^\d+$/.test(x);
    if (ok(w)) bump(w);
    const next = words[i + 1];
    // Two-word phrases count extra: "stakeholder management" says more than "management".
    if (next && ok(w) && ok(next)) bump(`${w} ${next}`, 1.5);
  }
  const ranked = [...counts.entries()]
    .filter(([k, n]) => n >= (k.includes(' ') ? 3 : 2))
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const out: string[] = [];
  for (const [k] of ranked) {
    const parts = k.split(' ');
    if (parts.length > 1) {
      // A repeated phrase beats the single word inside it: "payments roadmap" over "payments".
      const i = out.findIndex((o) => !o.includes(' ') && parts.includes(o));
      if (i >= 0) {
        if (!out.includes(k)) out[i] = k;
        continue;
      }
      if (out.some((o) => o.includes(' ') && o.split(' ').some((w) => parts.includes(w)))) continue;
    } else if (out.some((o) => o.split(' ').includes(k))) {
      continue;
    }
    if (out.length < limit) out.push(k);
  }
  return out;
}

/** Does the text already use this keyword (any word order for phrases)? */
export function mentions(text: string, keyword: string): boolean {
  const have = new Set(tokenise(text));
  return keyword.split(' ').every((w) => have.has(w));
}

/* ── Requirements (day 21) ────────────────────────────────────────────── */

/** One requirement per line, from a pasted posting. Bullets and numbering removed. */
export function requirements(text: string, limit = 15): string[] {
  const bullet = /^\s*(?:[-*•·▪◦–—]|\d+[.)])\s+/;
  const lines = text.split(/\n/);
  // If the posting uses bullet points, the requirements are the bullets.
  const bulleted = lines.filter((l) => bullet.test(l));
  const source = bulleted.length >= 3 ? bulleted : lines;
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of source) {
    const line = raw.replace(bullet, '').replace(/\s+/g, ' ').trim();
    const words = line.split(' ').length;
    if (words < 4 || words > 40 || /:$/.test(line)) continue;
    const key = line.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(line.replace(/[.;]+$/, ''));
    if (out.length >= limit) break;
  }
  return out;
}

/* ── Email patterns (day 12) ──────────────────────────────────────────── */

const clean = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z]/g, '');

/** The six common patterns, most common first, as Izzy's outreach guide lists them. */
export function emailPatterns(first: string, last: string, domain: string): string[] {
  const f = clean(first);
  const l = clean(last);
  const d = domain
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .replace(/\/.*$/, '');
  if (!f || !l || !d.includes('.')) return [];
  return [`${f}.${l}`, f, `${f}${l}`, `${f[0]}${l}`, `${f}${l[0]}`, `${f}_${l}`].map((local) => `${local}@${d}`);
}

/** A LinkedIn people search for one or more titles: ("Head of Marketing" OR "Marketing Director"). */
export function linkedinSearch(titles: string): string {
  const list = titles
    .split(/,|\n| or /i)
    .map((t) => t.trim().replace(/"/g, ''))
    .filter(Boolean);
  if (!list.length) return '';
  const quoted = list.map((t) => `"${t}"`);
  return quoted.length === 1 ? quoted[0] : `(${quoted.join(' OR ')})`;
}

/* ── Salary floor (day 22) ────────────────────────────────────────────── */

export const FLOOR_LINES = [
  'Housing',
  'Utilities and phone',
  'Transportation',
  'Food',
  'Insurance',
  'Debt payments',
  'Childcare or dependants',
  'Savings',
  'Everything else',
] as const;

/** Monthly costs × 12 × 1.15 buffer. What you need to take home, before tax is added. */
export function salaryFloor(monthly: number[]): { monthly: number; annual: number; floor: number } | null {
  const total = monthly.reduce((s, n) => s + (Number.isFinite(n) && n > 0 ? n : 0), 0);
  if (!total) return null;
  return { monthly: total, annual: total * 12, floor: Math.round(total * 12 * 1.15) };
}

/* ── Job titles and alerts (day 2) ────────────────────────────────────── */

/** Most titles a search may hold. More than this and LinkedIn searches start to misbehave. */
export const MAX_ALERT_TITLES = 3;
/** Longest title kept, in words. Real titles are 2 to 4. */
export const MAX_TITLE_WORDS = 5;

export interface AlertSearches {
  titles: string[];
  /** Titles past the first three, left out on purpose. */
  dropped: string[];
  /** True when a title was cut down to five words. */
  trimmed: boolean;
  city: string;
  remote: boolean;
  /** "Title 1" OR "Title 2" OR "Title 3". Nothing else: filters do the rest. */
  linkedin: string;
  indeed: string;
  /** One Google Alert per title, three parts at most. */
  google: string[];
}

/** A title as a search box wants it: no quotes, brackets, wildcards or Boolean words of its own. */
export function cleanTitle(raw: string): { title: string; trimmed: boolean } {
  const words = raw
    .replace(/["“”'‘’()[\]{}*]/g, ' ')
    .replace(/\b(AND|OR|NOT)\b/g, ' ')
    .replace(/[,;:.!?]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean);
  return { title: words.slice(0, MAX_TITLE_WORDS).join(' '), trimmed: words.length > MAX_TITLE_WORDS };
}

/** "Toronto, or remote" → city Toronto, remote true. */
export function parsePlace(place: string): { city: string; remote: boolean } {
  const remote = /\bremote\b/i.test(place);
  const city =
    place
      .split(/,|\/|\(|\)|\bor\b|\band\b/i)
      .map((p) => p.replace(/["']/g, '').trim())
      .find((p) => p && !/^(remote|hybrid|anywhere)$/i.test(p)) ?? '';
  return { city, remote };
}

export function alertSearches(raw: string[], place: string): AlertSearches {
  let trimmed = false;
  const seen = new Set<string>();
  const all: string[] = [];
  for (const r of raw) {
    const c = cleanTitle(r ?? '');
    if (!c.title || seen.has(c.title.toLowerCase())) continue;
    seen.add(c.title.toLowerCase());
    trimmed ||= c.trimmed;
    all.push(c.title);
  }
  const titles = all.slice(0, MAX_ALERT_TITLES);
  const { city, remote } = parsePlace(place);
  const either = titles.map((t) => `"${t}"`).join(' OR ');
  const google = titles.map((t) => (city ? `"${t}" hiring "${city}"` : remote ? `"${t}" remote hiring` : `"${t}" hiring`));
  return { titles, dropped: all.slice(MAX_ALERT_TITLES), trimmed, city, remote, linkedin: either, indeed: either, google };
}

export interface AlertLinks {
  /** LinkedIn Jobs, past week, with the search and place filled in. */
  linkedin: string;
  /** Indeed for the right country, newest first. */
  indeed: string;
  /** One Google Alerts page per title, with the alert typed in. */
  google: string[];
}

const enc = encodeURIComponent;

/** Which Indeed to send people to. Canada unless the place clearly says otherwise. */
export function indeedHost(place: string): string {
  const p = ` ${place.toLowerCase()} `;
  // State codes only in capitals after a comma ("Seattle, WA"). CA is left out: it often means Canada.
  if (/\b(usa|u\.s\.|united states|america)\b/.test(p) || /,\s*(NY|TX|WA|MA|IL|FL|GA|CO|NC|VA|PA|OH|MI|NJ|AZ|MN)\b/.test(place) || /\b(new york|san francisco|seattle|boston|chicago|los angeles|austin|denver|atlanta|miami|dallas|houston)\b/.test(p)) return 'www.indeed.com';
  if (/\b(uk|united kingdom|england|scotland|wales|britain|london|manchester|edinburgh)\b/.test(p)) return 'uk.indeed.com';
  if (/\b(australia|sydney|melbourne|brisbane|perth)\b/.test(p)) return 'au.indeed.com';
  return 'ca.indeed.com';
}

/**
 * Links that open each alert search already filled in, the same way the client manager builds them:
 * LinkedIn Jobs search with keywords, location and past week (f_TPR=r604800); Indeed with q, l and
 * newest first; Google Alerts with the alert typed in (google.com/alerts?q= pre-fills the box).
 */
export function alertLinks(s: AlertSearches, place = ''): AlertLinks {
  const remoteOnly = s.remote && !s.city;
  const host = indeedHost(place || s.city);
  const country = host === 'www.indeed.com' ? 'United States' : host === 'uk.indeed.com' ? 'United Kingdom' : host === 'au.indeed.com' ? 'Australia' : 'Canada';
  const linkedin =
    `https://www.linkedin.com/jobs/search/?keywords=${enc(s.linkedin)}&location=${enc(s.city || country)}&f_TPR=r604800` +
    (remoteOnly ? '&f_WT=2' : '');
  const indeed = `https://${host}/jobs?q=${enc(s.indeed)}&l=${enc(s.city || (s.remote ? 'Remote' : ''))}&sort=date`;
  const google = s.google.map((g) => `https://www.google.com/alerts?q=${enc(g)}`);
  return { linkedin, indeed, google };
}

/** LinkedIn people search with the titles (and company) filled in, the client manager's people-search format. */
export function peopleSearchLink(search: string, company = ''): string {
  const keywords = [search, company.trim() ? `"${company.trim().replace(/"/g, '')}"` : ''].filter(Boolean).join(' ');
  return `https://www.linkedin.com/search/results/people/?keywords=${enc(keywords)}&origin=GLOBAL_SEARCH_HEADER`;
}
