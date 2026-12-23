/**
 * Welcome series for people who download a free Claude skill (/skills) and tick the consent box.
 * Evergreen: runs as a Brevo automation on the "Nurture: Claude skills (opted in)" list,
 * so nothing here mentions a date or a deadline.
 *
 * Brevo fills in {{ contact.FIRSTNAME }} and {{ unsubscribe }}. No em dashes.
 */
import { COLORS, FONTS } from './constants.js';
import { shell } from './nurture.js';
import { skillsCtaUrl } from '../../data/skills.js';

const P = (h: string) => `<p style="margin:0 0 16px;font-family:${FONTS.body};font-size:16px;line-height:1.7;color:${COLORS.text};" class="email-text">${h}</p>`;
const A = (t: string, u: string) => `<a href="${u}" style="color:${COLORS.blue};font-weight:600;text-decoration:underline;">${t}</a>`;
const OL = (items: string[]) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 16px;">${items
  .map((it, i) => `<tr><td style="width:28px;vertical-align:top;padding:4px 0;font-family:${FONTS.body};font-size:16px;font-weight:700;color:${COLORS.blue};">${i + 1}.</td><td style="padding:4px 0;font-family:${FONTS.body};font-size:16px;line-height:1.6;color:${COLORS.text};" class="email-text">${it}</td></tr>`)
  .join('')}</table>`;
const UL = (items: string[]) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 16px;">${items
  .map((it) => `<tr><td style="width:24px;vertical-align:top;padding:4px 0;font-family:${FONTS.body};font-size:16px;font-weight:700;color:${COLORS.blue};">&bull;</td><td style="padding:4px 0;font-family:${FONTS.body};font-size:16px;line-height:1.6;color:${COLORS.text};" class="email-text">${it}</td></tr>`)
  .join('')}</table>`;
const SIGN = P('Izzy');
const llu = (n: number) => skillsCtaUrl('email', `skills-${n}`);
const BTN = (t: string, u: string) => `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 22px;"><tr><td style="border-radius:8px;background:${COLORS.blue};"><a href="${u}" style="display:inline-block;padding:14px 24px;font-family:${FONTS.body};font-size:16px;font-weight:700;color:#ffffff;text-decoration:none;border-radius:8px;">${t}</a></td></tr></table>`;
const PS = (h: string) => P(`<strong>P.S.</strong> ${h}`);

export interface SkillsEmail {
  n: number;
  name: string;
  /** Days after joining the opted-in list. */
  day: number;
  subject: string;
  preheader: string;
  html: string;
}

export function skillsWelcomeEmails(): SkillsEmail[] {
  const raw: Array<Omit<SkillsEmail, 'html'> & { eyebrow: string; headline: string; body: string }> = [
    {
      n: 1, day: 1, name: 'Skills 1 - The one rule',
      subject: 'The one rule I gave my AI',
      preheader: 'Why every skill I build refuses to make things up.',
      eyebrow: 'Your free skill',
      headline: 'The one rule I gave my AI',
      body:
        P('You grabbed one of my Claude skills yesterday. Thank you 🙌') +
        P('Quick story about why I built them.') +
        P('I kept seeing AI resumes that sounded amazing. Big numbers. Big verbs. Then the interviewer asks, "Tell me more about that 40% increase." And the person has nothing, because the AI made it up.') +
        P("So every skill I build has one rule: <strong>NOTHING gets invented.</strong> If it's not in your own notes, it doesn't go on the page.") +
        P("Here's what I want you to do today. Open a blank doc and write down 3 things you did at your last job that made something better. Don't worry about numbers yet. Just the what.") +
        P("That's the start of your story bank. The skills work way better with it.") +
        P('Hit reply and tell me: what role are you going after? I read every reply.') +
        SIGN +
        PS(`Want to build your story bank with me live? That's what we do in ${A('Land and Level Up', llu(1))}, my job search group. It's $50 a month.`),
    },
    {
      n: 2, day: 3, name: 'Skills 2 - Find your numbers',
      subject: 'The 3 questions that find your numbers',
      preheader: 'The follow-up questions I ask on almost every coaching call.',
      eyebrow: 'Story bank',
      headline: 'The 3 questions that find your numbers',
      body:
        P("When I ask people for achievements, I get blank stares. Not because they don't have any. Because nobody asks the follow-up questions.") +
        P("Here are the 3 I use on almost every coaching call:") +
        OL([
          'How long did it take before, and how long after?',
          'How many? Per week, per month, per year.',
          'Who noticed? A manager, a client, a number on a dashboard.',
        ]) +
        P(`Take one of the 3 wins you wrote down and run it through these. Estimates are fine. "About 150 a week" counts. Just don't round it up.`) +
        P("Stuck on one? Bring it to the group. In Land and Level Up, you send me your question before the weekly call and we work it live, as a hot seat. People walk out with numbers they didn't know they had.") +
        BTN('Join Land and Level Up for $50/mo', llu(2)) +
        P('Keep showing up 💪') +
        SIGN,
    },
    {
      n: 3, day: 5, name: 'Skills 3 - Before you hit Apply',
      subject: 'Before you hit Apply',
      preheader: 'The order I use: target, stories, resume, check.',
      eyebrow: 'The order that works',
      headline: 'Before you hit Apply',
      body:
        P('Most people use AI for their job search like this: paste resume, type "make it better", send it to 50 jobs.') +
        P("Here's the order I use instead:") +
        OL([
          "<strong>Target:</strong> know the titles, the deal breakers and your pay floor before you look at a single posting.",
          '<strong>Stories:</strong> build your story bank so you have real wins with real numbers.',
          '<strong>Resume:</strong> tailor it for one job, using only your stories.',
          '<strong>Check:</strong> trace every line back to your records before it goes out.',
        ]) +
        P(`When I tested the fact checker, I hid 42 errors in 5 resumes. It caught all 42. Stuff like "mentored" turning into "managed", or a 2nd place finish turning into a win. Small stretches you'd have to defend in an interview.`) +
        P("Pick 10 to 15 companies you'd actually want to work at. Fewer applications, better ones.") +
        P(`Want a second set of eyes on your list before you start? That's the kind of thing we do on the weekly call in ${A('Land and Level Up', llu(3))}. $50 a month, leave any time.`) +
        SIGN,
    },
    {
      n: 4, day: 8, name: "Skills 4 - What the skills can't do",
      subject: "What the skills can't do",
      preheader: 'The part of a job search you should not do alone.',
      eyebrow: 'Land and Level Up',
      headline: "What the skills can't do",
      body:
        P('The skills are great at the work you do alone at your desk. Targeting, stories, resumes, checks.') +
        P("Here's what they can't do:") +
        UL([
          "Tell you when you're aiming too low",
          'Keep you going in week 6, when the rejections pile up',
          'Sit with you before a salary conversation and walk through what to say',
        ]) +
        P("That's what Land and Level Up is for. It's my job search group: a live call with me every week, hot seat coaching on your actual questions, and a room full of people who get it.") +
        P('<strong>$50 a month. Leave any time.</strong>') +
        BTN('Join Land and Level Up for $50/mo', llu(4)) +
        P('Either way, keep using the skills. And hit reply if you get stuck. I mean it.') +
        SIGN,
    },
  ];
  return raw.map((e) => ({
    n: e.n,
    name: e.name,
    day: e.day,
    subject: e.subject,
    preheader: e.preheader,
    html: shell(e.n, e.preheader, e.eyebrow, e.headline, e.body),
  }));
}
