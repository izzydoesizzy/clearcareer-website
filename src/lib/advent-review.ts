/**
 * One long review page with every advent challenge, December 1 to 24: the copy, every tool,
 * what each one asks people to fill in, every prompt and template in full, and how the doors
 * hand work to each other. Served at a private, unlisted address under /team/.
 * Built from the same data as the doors and the emails, so it can't drift from them.
 */
import { adventChallenges, adventWeekday, type AdventChallenge } from '../data/advent';
import { adventEmailCopy } from '../data/advent-emails';
import { adventTools, templateBlanks, type ToolBlock } from '../data/advent-tools';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export type InputHow = 'typed' | 'picked' | 'ticked' | 'prefilled';
export interface ToolInput {
  label: string;
  how: InputHow;
  /** The door it fills in from, for prefilled answers. */
  from?: number;
  optional?: boolean;
}

/** Blanks that fill in from an earlier door. Mirrors KNOWN in src/components/advent/tools.tsx. */
const KNOWN_BLANKS: Record<string, number> = {
  'your name': 1,
  'your role': 1,
  profession: 1,
  'job title': 1,
  'your industry': 1,
  industry: 1,
  'industry or field': 1,
  'your industry or interest area': 1,
  'target role': 1,
  'your target title': 1,
  'your city': 1,
  'first name': 12,
  'your target number': 22,
  'data point 1': 22,
  'data point 2': 6,
};

const T = (label: string, optional = false): ToolInput => ({ label, how: 'typed', optional });
const PICK = (label: string): ToolInput => ({ label, how: 'picked' });
const TICK = (label: string): ToolInput => ({ label, how: 'ticked' });
const PRE = (label: string, from: number): ToolInput => ({ label, how: 'prefilled', from });

/** What each built-in tool asks for. */
const CUSTOM_INPUTS: Record<string, ToolInput[]> = {
  titles: [T('Title 1'), T('Title 2'), T('Title 3'), PRE("Where you're searching", 1)],
  cost: [T('Target salary'), T('Savings', true), T('Monthly spending', true), T('Severance or EI', true)],
  percent: [T('It was'), T('It became')],
  gap: [T("Their offer"), PRE('Your ask', 22), T('Yearly raise %')],
  numbers: [PICK('Role'), PICK('Level'), PICK('City'), PRE('Low, middle and high (from the lookup, editable)', 22)],
  xyz: [PICK('A weak bullet from day 7'), T('X: what you achieved'), T('Y: how it was measured'), T('Z: what you did')],
  planner: [PRE('Outreach a week', 4), PICK('How many of each'), PICK('Which day for each')],
  impact: [PRE('Each win', 6), PICK('Kind of win'), T('1 to 3 numbers per win')],
  funnel: [T('Applications sent'), T('Real replies'), PICK('When you want to be starting'), T('Conversations you want'), T('Interviews', true), T('Offers', true)],
  audit: [T('Paste your resume bullets')],
  fit: [T('Paste the job posting'), PICK('Six scores, 0, 1 or 2'), PRE('Your resume bullets', 7)],
  summary: [PRE('Title, years, industry', 1), PICK('Skills (tap from day 9)'), PICK('Hook number (tap from day 6)'), T('Names people recognise')],
  keywordcheck: [],
  people: [T('Job titles to search'), PICK('Company (from your day 3 list)'), T('First name'), T('Last name'), T('Company website'), PICK('Best email guess')],
  gaps: [PRE('The job posting', 9), TICK('Each requirement you have'), T('Y and Z for each gap')],
  floor: [T('Monthly total (or nine lines)')],
};

/** What a tool asks for. `day` is the door it sits on: a blank only fills in from an earlier door. */
export function toolInputs(block: ToolBlock, day = 25): ToolInput[] {
  switch (block.kind) {
    case 'template':
      return templateBlanks(block.text).map((b) => {
        const from = KNOWN_BLANKS[b.toLowerCase()];
        return from && from < day ? PRE(b, from) : T(b);
      });
    case 'worksheet':
      return block.groups.flatMap((g) =>
        g.lines.map((_, i) => ({ label: `${g.title}${g.lines.length > 1 ? ` ${i + 1}` : ''}`, how: (g.suggestions ? 'picked' : 'typed') as InputHow })),
      );
    case 'checklist':
      return block.items.map((i) => TICK(i.title));
    case 'story':
      return block.parts.map((p) => T(p.title));
    case 'notes':
      return block.fields.map((f) => T(f.label));
    case 'snippets':
    case 'prompt':
    case 'examples':
    case 'timer':
    case 'pitch':
      return [];
    default:
      return CUSTOM_INPUTS[block.kind] ?? [];
  }
}

/** Which doors hand work to which. Door -> the doors that read what it saves. */
export const ADVENT_FEEDS: Record<number, number[]> = {
  1: [2, 3, 10, 11, 15, 18],
  2: [3, 13],
  3: [12],
  4: [24],
  6: [10, 16, 23],
  7: [8, 9],
  9: [10, 11, 21],
  12: [15],
  22: [23],
};

export function buildsOn(day: number): number[] {
  return Object.entries(ADVENT_FEEDS)
    .filter(([, to]) => to.includes(day))
    .map(([from]) => Number(from));
}

export function inputCounts(day: number) {
  // Folded tools are the do-it-yourself route: optional, so they don't count.
  const all = (adventTools[day] ?? [])
    .filter((b) => !b.fold)
    .flatMap((b) => toolInputs(b, day))
    .filter((i) => !i.optional);
  return {
    typed: all.filter((i) => i.how === 'typed').length,
    picked: all.filter((i) => i.how === 'picked' || i.how === 'ticked').length,
    prefilled: all.filter((i) => i.how === 'prefilled').length,
  };
}

const KIND_LABEL: Record<string, string> = {
  template: 'Fill-in template',
  snippets: 'Copy-ready text',
  worksheet: 'Worksheet',
  checklist: 'Checklist',
  story: 'Story builder',
  timer: 'Timer',
  examples: 'Before and after',
  notes: 'Notes',
  pitch: 'Invitation (Land and Level Up)',
  prompt: 'Prompt for the career project',
};

const HOW_LABEL: Record<InputHow, string> = { typed: 'type', picked: 'pick', ticked: 'tick', prefilled: 'fills in' };

const pre = (s: string) => `<pre>${esc(s)}</pre>`;

function blockHtml(block: ToolBlock, day: number): string {
  const label = 'label' in block ? block.label : 'heading' in block ? block.heading : '';
  const kind = KIND_LABEL[block.kind] ?? 'Built-in tool';
  const inputs = toolInputs(block, day);
  let body = '';
  switch (block.kind) {
    case 'template':
    case 'prompt':
      body = pre(block.text);
      break;
    case 'snippets':
      body = block.items.map((i) => `${i.label ? `<p class="mini">${esc(i.label)}</p>` : ''}${pre(i.text)}`).join('');
      break;
    case 'examples':
      body = block.pairs.map((p) => `<p class="ba"><b>Before:</b> ${esc(p.before)}<br><b>After:</b> ${esc(p.after)}</p>`).join('');
      break;
    case 'worksheet':
      body = `<ul>${block.groups.map((g) => `<li><b>${esc(g.title)}</b>${g.hint ? `: ${esc(g.hint)}` : ''}${g.suggestions ? `<br><span class="mini">Tap to add: ${g.suggestions.map(esc).join(' · ')}</span>` : ''}</li>`).join('')}</ul>`;
      break;
    case 'checklist':
      body = `<ul>${block.items.map((i) => `<li>${esc(i.title)}${i.detail ? `: <span class="mini">${esc(i.detail)}</span>` : ''}</li>`).join('')}</ul>`;
      break;
    case 'story':
      body = `<ul>${block.parts.map((p) => `<li><b>${esc(p.title)}</b>: ${esc(p.hint)}</li>`).join('')}</ul>`;
      break;
    case 'timer':
      body = `<p>${block.seconds} seconds.</p>`;
      break;
    case 'notes':
      body = `<ul>${block.fields.map((f) => `<li>${esc(f.label)}</li>`).join('')}</ul>`;
      break;
    case 'pitch':
      body = block.body.map((p) => `<p>${esc(p)}</p>`).join('') + `<p class="mini">Buttons: ${esc(block.program.label)} (${esc(block.program.href)}) · ${esc(block.call.label)} (${esc(block.call.href)})</p>`;
      break;
    default:
      body = `<ul>${block.email.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>`;
  }
  const hint = 'hint' in block && block.hint ? `<p class="hint">${esc(block.hint)}</p>` : '';
  const asks = inputs.length
    ? `<p class="asks">${inputs
        .map((i) => `<span data-how="${i.how}">${HOW_LABEL[i.how]}${i.from ? ` from day ${i.from}` : ''}: ${esc(i.label)}${i.optional ? ' (optional)' : ''}</span>`)
        .join('')}</p>`
    : '<p class="asks"><span data-how="none">Nothing to fill in</span></p>';
  const save = 'save' in block && block.save ? `<p class="save">Saves to the career project as <b>${esc(block.save)}</b></p>` : '';
  const folded = block.fold ? `<p class="folded">Folded away, optional: “${esc(block.fold)}”</p>` : '';
  return `<div class="tool"${block.fold ? ' data-fold' : ''}>${folded}<p class="kind">${esc(kind)}</p><h4>${esc(label)}</h4>${hint}${asks}${body}${save}</div>`;
}

function dayHtml(c: AdventChallenge): string {
  const email = adventEmailCopy.find((e) => e.day === c.day);
  const from = buildsOn(c.day);
  const to = ADVENT_FEEDS[c.day] ?? [];
  const n = inputCounts(c.day);
  const links = [
    from.length ? `Builds on day ${from.join(', ')}` : '',
    to.length ? `Feeds day ${to.join(', ')}` : '',
  ].filter(Boolean);
  return `<section id="day-${c.day}">
<p class="door">Door ${c.day} · ${adventWeekday(c.day)}, December ${c.day} · ${esc(c.pillar)} · ${c.minutes} minutes</p>
<h2>${esc(c.title)}</h2>
<p class="meta">${n.typed} to type · ${n.picked} to pick or tick · ${n.prefilled} filled in for them${links.length ? ` · ${links.join(' · ')}` : ''}</p>
${email ? `<p class="email"><b>Email:</b> ${esc(email.subject)} <span>· ${esc(email.preheader)}</span></p>` : ''}
<p class="intro">${esc(c.intro)}</p>
<ol class="steps">${c.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
${(adventTools[c.day] ?? []).map((b) => blockHtml(b, c.day)).join('\n')}
<p class="closer">${esc(c.closer)}</p>
</section>`;
}

export function buildAdventReview(): string {
  const rows = adventChallenges
    .map((c) => {
      const n = inputCounts(c.day);
      return `<tr><td><a href="#day-${c.day}">${c.day}</a></td><td><a href="#day-${c.day}">${esc(c.title)}</a></td><td>${esc(c.pillar)}</td><td>${c.minutes}</td><td>${n.typed}</td><td>${n.picked}</td><td>${n.prefilled}</td></tr>`;
    })
    .join('');
  return `<!DOCTYPE html>
<html lang="en-CA">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Advent calendar: all 24 challenges</title>
<style>
  :root { --navy: #030620; --gold: #b98427; --ink: #1f2937; --muted: #6b7280; --line: #e5e7eb; --bg: #f4f1ea; }
  * { box-sizing: border-box; }
  html { scroll-behavior: smooth; scroll-padding-top: 64px; }
  body { margin: 0; background: var(--bg); color: var(--ink); font: 16px/1.55 Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
  .bar { position: sticky; top: 0; z-index: 5; padding: 12px 20px; background: var(--navy); color: #fff6e0; }
  .bar strong { font-family: Georgia, "Times New Roman", serif; font-size: 1.125rem; font-weight: 400; }
  .bar a { color: #ecc162; margin-left: 12px; font-size: 0.875rem; }
  main { max-width: 820px; margin: 0 auto; padding: 28px 16px 80px; }
  h1 { margin: 0 0 6px; font-family: Georgia, "Times New Roman", serif; font-weight: 400; font-size: clamp(1.75rem, 4vw, 2.375rem); line-height: 1.15; color: var(--navy); }
  .lede { margin: 0 0 20px; color: var(--muted); }
  .scroll { overflow-x: auto; border-radius: 12px; }
  table { width: 100%; min-width: 560px; border-collapse: collapse; background: #fff; border-radius: 12px; overflow: hidden; font-size: 0.875rem; }
  th, td { padding: 8px 10px; border-bottom: 1px solid var(--line); text-align: left; vertical-align: top; }
  th { background: #faf7f0; font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.06em; color: var(--muted); }
  td:nth-child(n+4), th:nth-child(n+4) { text-align: right; white-space: nowrap; }
  a { color: #8a5f12; }
  section { margin-top: 36px; padding: 24px; background: #fff; border: 1px solid var(--line); border-radius: 16px; }
  .door { margin: 0; font-size: 0.75rem; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: var(--gold); }
  h2 { margin: 6px 0 4px; font-family: Georgia, "Times New Roman", serif; font-weight: 400; font-size: 1.625rem; line-height: 1.2; color: var(--navy); }
  .meta, .email { margin: 0 0 8px; font-size: 0.875rem; color: var(--muted); }
  .email span { color: #9ca3af; }
  .intro { margin: 12px 0; }
  .steps { margin: 0 0 12px; padding-left: 22px; }
  .tool { margin-top: 14px; padding: 14px 16px; border-radius: 12px; background: #fbf8f1; border: 1px solid #efe5cf; }
  .kind { margin: 0; font-size: 0.6875rem; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: var(--muted); }
  h4 { margin: 2px 0 6px; font-size: 1rem; }
  .hint, .mini { color: var(--muted); font-size: 0.875rem; }
  .hint { margin: 0 0 8px; }
  .asks { display: flex; flex-wrap: wrap; gap: 6px; margin: 0 0 8px; }
  .asks span { padding: 2px 8px; border-radius: 999px; font-size: 0.75rem; background: #fde8e6; color: #8a1c14; }
  .asks span[data-how="picked"], .asks span[data-how="ticked"] { background: #e7f0fb; color: #1d4f91; }
  .asks span[data-how="prefilled"] { background: #e3f3ea; color: #1f5a3f; }
  .asks span[data-how="none"] { background: #eef0f2; color: var(--muted); }
  section { overflow-wrap: anywhere; }
  pre { margin: 6px 0 0; padding: 12px; border-radius: 8px; background: #fff; border: 1px solid var(--line); white-space: pre-wrap; font: 0.8125rem/1.55 ui-monospace, SFMono-Regular, Menlo, monospace; }
  .tool ul { margin: 0; padding-left: 20px; font-size: 0.9375rem; }
  .ba { margin: 6px 0 0; font-size: 0.9375rem; }
  .tool[data-fold] { background: #fff; border-style: dashed; opacity: 0.85; }
  .folded { margin: 0 0 6px; font-size: 0.75rem; font-weight: 700; color: #8a5f12; }
  .save { margin: 8px 0 0; font-size: 0.8125rem; color: #1f5a3f; }
  .closer { margin: 16px 0 0; font-family: Georgia, "Times New Roman", serif; font-size: 1.125rem; color: #a3261f; }
  .key { display: flex; flex-wrap: wrap; gap: 6px; margin: 0 0 16px; }
  .key span { padding: 2px 8px; border-radius: 999px; font-size: 0.75rem; }
</style>
</head>
<body>
<div class="bar"><strong>24 Days of Small Career Wins: every challenge</strong><a href="#top">Back to the list</a><a href="/team/advent-doors-4b656122c00d">See every door as people see it</a></div>
<main id="top">
<h1>All 24 challenges, in one scroll</h1>
<p class="lede">Every door as people see it: the copy, every tool, what it asks them to fill in, and every prompt and template in full. Built from the same data as the calendar and the emails, so it's always current.</p>
<p class="key"><span style="background:#fde8e6;color:#8a1c14">type: they write it</span><span style="background:#e7f0fb;color:#1d4f91">pick or tick: a tap</span><span style="background:#e3f3ea;color:#1f5a3f">fills in: from an earlier door</span></p>
<div class="scroll"><table>
<thead><tr><th>Day</th><th>Challenge</th><th>Pillar</th><th>Min</th><th>Type</th><th>Pick</th><th>Filled</th></tr></thead>
<tbody>${rows}</tbody>
</table></div>
${adventChallenges.map(dayHtml).join('\n')}
</main>
</body>
</html>`;
}
