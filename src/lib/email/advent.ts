/**
 * The 24 daily advent calendar emails, December 1 to 24.
 * Source of truth for the Brevo campaigns (rendered to emails/brevo/advent-NN.html by
 * `npm run emails:render`).
 *
 * These are DATED emails, sent as scheduled Brevo campaigns to the "Advent Calendar 2026" list:
 * one a day, to everyone on the list that morning. Someone who joins on the 10th starts with
 * door 10. Don't put them in an evergreen automation.
 *
 * Each email stands on its own: the note, the whole challenge, and the prompt, template or
 * script it needs. The button opens the same door on the site, where the tools are live.
 *
 * Brevo fills in {{ contact.FIRSTNAME }} and {{ unsubscribe }}.
 */
import { FONTS, SITE_URL } from './constants.js';
import { wrapDocument, outerTable, footer } from './components.js';
import { adventChallenges, adventWeekday } from '../../data/advent.js';
import type { AdventChallenge } from '../../data/advent.js';
import { adventTools } from '../../data/advent-tools.js';
import type { PitchBlock, ToolBlock } from '../../data/advent-tools.js';
import { adventEmailCopy, ADVENT_INVITATION } from '../../data/advent-emails.js';
import { LLU_URL } from '../../data/llu-pitch.js';
import { IZZY_PHOTO } from '../call-emails.js';

/** The form doesn't ask for a first name, so most people see "friend". */
const NAME = '{{ contact.FIRSTNAME | default : "friend" }}';

/** Christmas Eve palette, to match the calendar. */
const C = {
  navy: '#030620',
  navySoft: '#0b1640',
  gold: '#ecc162',
  goldDark: '#8a5f12',
  red: '#b3222a',
  cream: '#fff8e8',
  creamEdge: '#ecd9ac',
  ink: '#2c1b12',
  inkSoft: '#6a5444',
  green: '#17432f',
  greenBg: '#e8f1ea',
  redBg: '#fbeae6',
  redText: '#7a1f1a',
};

export interface AdventEmail {
  day: number;
  /** Campaign name in Brevo. */
  name: string;
  subject: string;
  preheader: string;
  /** Suggested send date and time, Toronto. */
  sendAt: string;
  html: string;
}

/** 7:00 am Toronto. Doors unlock at midnight, so the door is always open by the time this lands. */
export const ADVENT_SEND_TIME = '07:00';

const pad = (day: number) => String(day).padStart(2, '0');
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/** Escaped text, with line breaks kept. */
const text = (s: string) => esc(s).replace(/\n/g, '<br>');
const utm = (day: number) => `utm_source=email&amp;utm_medium=advent&amp;utm_campaign=advent-${pad(day)}`;

/** The door on the site. "sub=1" tells the page this person already signed up. */
export const adventDoorUrl = (day: number) => `${SITE_URL}/advent?door=${day}&amp;sub=1&amp;${utm(day)}`;
/** A star link: opens the door with this many stars given. */
export const adventRateUrl = (day: number, stars: number) => `${SITE_URL}/advent?door=${day}&amp;sub=1&amp;rate=${stars}&amp;${utm(day)}`;

/** One quiet line: how useful was today's door, 1 to 5. */
function RATE(day: number): string {
  const links = [1, 2, 3, 4, 5]
    .map((n) => `<a href="${adventRateUrl(day, n)}" style="display:inline-block;min-width:30px;padding:4px 0;color:${C.goldDark};font-weight:700;text-decoration:none;" aria-label="${n} ${n === 1 ? 'star' : 'stars'}">&#9733;&nbsp;${n}</a>`)
    .join(' ');
  return `<p style="margin:16px 0 0;font-family:${FONTS.body};font-size:14px;line-height:1.6;color:${C.inkSoft};" class="email-text-muted">How useful was today's door? ${links}</p>`;
}

const P = (h: string, extra = '') =>
  `<p style="margin:0 0 16px;font-family:${FONTS.body};font-size:16px;line-height:1.7;color:${C.ink};${extra}" class="email-text">${h}</p>`;

const LABEL = (h: string) =>
  `<p style="margin:22px 0 8px;font-family:${FONTS.heading};font-size:19px;line-height:1.3;color:${C.redText};" class="email-heading">${esc(h)}</p>`;

const HINT = (h: string) =>
  `<p style="margin:0 0 10px;font-family:${FONTS.body};font-size:14px;line-height:1.6;color:${C.inkSoft};" class="email-text-muted">${esc(h)}</p>`;

/** A cream box of text someone can copy from. */
const BOX = (body: string, label = '') =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 12px;"><tr><td style="background-color:${C.cream};border:1px solid ${C.creamEdge};border-radius:10px;padding:14px 16px;">
${label ? `<p style="margin:0 0 6px;font-family:${FONTS.body};font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:${C.redText};">${esc(label)}</p>` : ''}
<p style="margin:0;font-family:${FONTS.body};font-size:15px;line-height:1.65;color:${C.ink};">${body}</p>
</td></tr></table>`;

const NUMBERED = (items: string[]) =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 8px;">${items
    .map(
      (item, i) =>
        `<tr><td style="width:34px;vertical-align:top;padding:5px 0;"><table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="width:24px;height:24px;border-radius:12px;background-color:${C.gold};text-align:center;font-family:${FONTS.body};font-size:13px;font-weight:700;line-height:24px;color:#3a2408;">${i + 1}</td></tr></table></td><td style="padding:5px 0;font-family:${FONTS.body};font-size:16px;line-height:1.6;color:${C.ink};" class="email-text">${esc(item)}</td></tr>`,
    )
    .join('')}</table>`;

const BULLETS = (items: string[]) =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 12px;">${items
    .map(
      (item) =>
        `<tr><td style="width:20px;vertical-align:top;padding:3px 0;font-family:${FONTS.body};font-size:15px;line-height:1.6;color:${C.goldDark};">&#10022;</td><td style="padding:3px 0;font-family:${FONTS.body};font-size:15px;line-height:1.6;color:${C.ink};" class="email-text">${item}</td></tr>`,
    )
    .join('')}</table>`;

const BEFORE_AFTER = (before: string, after: string) =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 12px;">
<tr><td style="background-color:${C.redBg};border-radius:10px;padding:12px 14px;"><p style="margin:0 0 3px;font-family:${FONTS.body};font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:${C.redText};">Before</p><p style="margin:0;font-family:${FONTS.body};font-size:15px;line-height:1.55;color:${C.redText};">${esc(before)}</p></td></tr>
<tr><td style="height:8px;font-size:0;line-height:0;">&nbsp;</td></tr>
<tr><td style="background-color:${C.greenBg};border-radius:10px;padding:12px 14px;"><p style="margin:0 0 3px;font-family:${FONTS.body};font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:${C.green};">After</p><p style="margin:0;font-family:${FONTS.body};font-size:15px;line-height:1.55;font-weight:600;color:${C.green};">${esc(after)}</p></td></tr>
</table>`;

const BUTTON = (label: string, url: string) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:10px 0 24px;"><tr><td style="border-radius:8px;background-color:${C.red};"><a href="${url}" style="display:inline-block;padding:14px 26px;font-family:${FONTS.body};font-size:16px;font-weight:700;color:${C.cream};text-decoration:none;border-radius:8px;">${esc(label)}</a></td></tr></table>`;

/** A door's built-in tool, written out so the email works without clicking through. */
function toolHtml(block: ToolBlock): string {
  switch (block.kind) {
    case 'template':
      return (
        LABEL(block.label) +
        (block.hint ? HINT(block.hint) : '') +
        BOX(text(block.text)) +
        (block.count ? HINT(block.count.note) : '') +
        (block.saveHint ? HINT(block.saveHint) : '')
      );
    case 'snippets':
      return LABEL(block.label) + (block.hint ? HINT(block.hint) : '') + block.items.map((item) => BOX(text(item.text), item.label)).join('');
    case 'worksheet': {
      const repeated = block.groups.length > 1 && block.groups.every((g) => g.lines.join('|') === block.groups[0].lines.join('|'));
      const rows = repeated
        ? [`${block.groups.length} times over:`, ...block.groups[0].lines].map(esc)
        : block.groups.map((g) => `<strong>${esc(g.title)}.</strong>${g.hint ? ` ${esc(g.hint)}` : ''}`);
      return LABEL(block.label) + (block.hint ? HINT(block.hint) : '') + BULLETS(rows) + (block.saveHint ? HINT(block.saveHint) : '');
    }
    case 'checklist':
      return LABEL(block.label) + BULLETS(block.items.map((item) => `<strong>${esc(item.title)}.</strong>${item.detail ? ` ${esc(item.detail)}` : ''}`));
    case 'story':
      return (
        LABEL(block.label) +
        BULLETS(block.parts.map((part) => `<strong>${esc(part.title)}.</strong> ${esc(part.hint)}`)) +
        HINT(`Aim for ${block.target.min} to ${block.target.max} words. That is ${block.target.seconds} out loud.`)
      );
    case 'timer':
      return P(`<strong>${esc(block.label)}</strong> Set a timer for ${block.seconds} seconds.`);
    case 'examples':
      return LABEL(block.label) + block.pairs.map((pair) => BEFORE_AFTER(pair.before, pair.after)).join('');
    case 'notes':
      return LABEL(block.label) + (block.hint ? HINT(block.hint) : '') + BULLETS(block.fields.map((f) => esc(f.label)));
    case 'pitch':
      return PITCH(block);
    case 'prompt':
      return LABEL(block.label) + (block.hint ? HINT(block.hint) : '') + BOX(text(block.text));
    default:
      return LABEL(block.label) + BULLETS(block.email.map(esc)) + (block.saveHint ? HINT(block.saveHint) : '');
  }
}

/** Day 5: the same invitation as in the door, with the free call for anyone unsure. */
function PITCH(block: PitchBlock): string {
  const tag = `utm_source=email&amp;utm_medium=advent&amp;utm_campaign=advent-05`;
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:16px 0 12px;"><tr><td style="background-color:${C.navy};border-radius:12px;padding:20px 22px;">
<p style="margin:0 0 8px;font-family:${FONTS.heading};font-size:21px;line-height:1.25;color:${C.gold};">${esc(block.heading)}</p>
${block.body.map((p) => `<p style="margin:0 0 10px;font-family:${FONTS.body};font-size:15px;line-height:1.65;color:#fff6e0;">${esc(p)}</p>`).join('')}
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:14px 0 12px;"><tr><td style="border-radius:8px;background-color:${C.red};"><a href="${SITE_URL}${block.program.href}?${tag}" style="display:inline-block;padding:12px 22px;font-family:${FONTS.body};font-size:15px;font-weight:700;color:${C.cream};text-decoration:none;border-radius:8px;">${esc(block.program.label)}</a></td></tr></table>
<p style="margin:0;font-family:${FONTS.body};font-size:14px;line-height:1.55;color:rgba(255,246,224,0.85);">${esc(block.call.lead)} <a href="${SITE_URL}${block.call.href}?${tag}" style="color:${C.gold};font-weight:700;text-decoration:underline;">${esc(block.call.label)}</a></p>
</td></tr></table>`;
}

function challengeHtml(c: AdventChallenge): string {
  const blocks = adventTools[c.day] ?? [];
  const keeps = c.day > 1 && blocks.some((b) => 'save' in b && b.save);
  const tools =
    blocks.map(toolHtml).join('') +
    (keeps
      ? P(`<strong>Keep it.</strong> When it's done, copy it into your career project, the one we set up on day 1. In the door, the Copy for my project button does it for you.`, 'margin-top:10px;')
      : '');
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:8px 0 4px;"><tr><td style="border-top:2px solid ${C.gold};padding-top:18px;">
<p style="margin:0 0 4px;font-family:${FONTS.body};font-size:12px;font-weight:700;letter-spacing:1.4px;text-transform:uppercase;color:${C.goldDark};">Today's challenge &middot; ${c.minutes} minutes</p>
<p style="margin:0 0 14px;font-family:${FONTS.heading};font-size:24px;line-height:1.25;color:${C.ink};" class="email-heading">${esc(c.title)}</p>
${NUMBERED(c.steps)}
${tools}
${c.example ? BEFORE_AFTER(c.example.before, c.example.after) : ''}
<p style="margin:18px 0 6px;font-family:${FONTS.heading};font-size:20px;line-height:1.35;color:${C.redText};" class="email-heading">${esc(c.closer)}</p>
${RATE(c.day)}
</td></tr></table>`;
}

/** Day 5 has the invitation in the challenge itself, so the standing one at the bottom is left off. */
const hasPitch = (day: number) => (adventTools[day] ?? []).some((block) => block.kind === 'pitch');

function shell(c: AdventChallenge, preheader: string, body: string): string {
  const eyebrow = `Door ${c.day} of 24 &middot; ${adventWeekday(c.day)}, December ${c.day}`;
  return wrapDocument(
    `<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;font-size:1px;line-height:1px;color:#f8fafc;opacity:0;">${esc(preheader)}&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;</div>` +
      outerTable(`<tr><td>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#ffffff;border-radius:12px;overflow:hidden;" class="email-card">
<tr><td style="background-color:${C.navy};background-image:linear-gradient(180deg,${C.navy},${C.navySoft});padding:34px 40px 32px;text-align:center;" class="email-padding">
<p style="margin:0 0 18px;color:#ffffff;font-size:15px;font-weight:700;letter-spacing:1.5px;font-family:${FONTS.body};">CLEARCAREER</p>
<p style="margin:0 0 10px;color:${C.gold};font-size:12px;font-weight:700;letter-spacing:2px;text-transform:uppercase;font-family:${FONTS.body};">&#10022; ${eyebrow} &#10022;</p>
<h1 style="margin:0;color:#fff6e0;font-size:30px;font-weight:400;line-height:1.2;font-family:${FONTS.heading};">${esc(c.title)}</h1>
</td></tr>
<tr><td style="padding:32px 40px 8px;" class="email-padding">${P(`Hey ${NAME},`)}${body}</td></tr>
<tr><td style="padding:0 40px 24px;" class="email-padding">
<table role="presentation" cellpadding="0" cellspacing="0"><tr>
<td style="padding:4px 14px 0 0;vertical-align:middle;"><img src="${IZZY_PHOTO}" width="56" height="56" alt="Izzy Piyale-Sheard" style="display:block;width:56px;height:56px;border-radius:28px;"></td>
<td style="padding:4px 0 0;vertical-align:middle;font-family:${FONTS.body};">
<p style="margin:0;font-size:15px;font-weight:700;color:${C.ink};" class="email-heading">Izzy Piyale-Sheard</p>
<p style="margin:2px 0 0;font-size:13px;color:${C.inkSoft};" class="email-text-muted">Career coach, ClearCareer</p>
</td></tr></table></td></tr>
${hasPitch(c.day) ? '' : `<tr><td style="padding:0 40px 8px;" class="email-padding">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td style="background-color:${C.cream};border:1px solid ${C.creamEdge};border-radius:10px;padding:18px 20px;">
<p style="margin:0 0 6px;font-family:${FONTS.heading};font-size:19px;line-height:1.3;color:${C.ink};" class="email-heading">${esc(ADVENT_INVITATION.heading)}</p>
<p style="margin:0 0 10px;font-family:${FONTS.body};font-size:15px;line-height:1.65;color:${C.ink};">${esc(ADVENT_INVITATION.body)}</p>
<p style="margin:0;font-family:${FONTS.body};font-size:15px;font-weight:700;"><a href="${LLU_URL}?${utm(c.day)}" style="color:${C.red};text-decoration:underline;">${esc(ADVENT_INVITATION.link)}</a></p>
</td></tr></table></td></tr>`}
${footer('{{ unsubscribe }}', { reason: "You're getting this because you signed up for the ClearCareer advent calendar and asked for the daily emails." })}
</table></td></tr>`),
  );
}

export function adventEmails(): AdventEmail[] {
  return adventChallenges.map((c) => {
    const copy = adventEmailCopy.find((e) => e.day === c.day);
    if (!copy) throw new Error(`No email copy for advent day ${c.day}`);
    const body =
      copy.note.map((para) => P(esc(para))).join('') +
      challengeHtml(c) +
      P(`The door has the live version, and it keeps what you type.`, 'margin-top:14px;') +
      BUTTON(`Open door ${c.day}`, adventDoorUrl(c.day)) +
      P(`${esc(copy.signoff ?? 'Chat soon,')}<br><strong>Izzy</strong>`);
    return {
      day: c.day,
      name: `Advent ${pad(c.day)} · ${adventWeekday(c.day).slice(0, 3)} Dec ${c.day} · send ${ADVENT_SEND_TIME} ET`,
      subject: copy.subject,
      preheader: copy.preheader,
      sendAt: `2026-12-${pad(c.day)} ${ADVENT_SEND_TIME}`,
      html: shell(c, copy.preheader, body),
    };
  });
}
