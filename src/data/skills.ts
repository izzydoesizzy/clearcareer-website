/**
 * Free Claude skills, given away from the LinkedIn skill posts.
 * Commenters get a link to /skills/<slug> (or /skills for all four), enter their email,
 * and download the skill. Signups go through /api/subscribe with source `skill-<slug>`.
 *
 * Keep every number here in line with the posts. No em dashes in any copy.
 */

export interface SkillFile {
  name: string;
  file: string; // path under /public
  size: string;
}

export interface SkillPage {
  slug: string;
  /** The word people comment on the LinkedIn post. */
  keyword: string;
  /** Brevo SOURCE value and the subscribe.ts lead magnet key. */
  source: string;
  name: string;
  title: string;
  description: string;
  eyebrow: string;
  headline: string;
  subheadline: string;
  bullets: string[];
  files: SkillFile[];
  /** Shown after signup. Plain text, one step per item. */
  setup: string[];
  /** The first thing to type, shown in a copy box. */
  firstPrompt?: string;
  note?: string;
}

const UPLOAD_STEP = "Don't unzip it. In Claude, open Settings, find Skills and choose Upload skill. Pick the zip.";

export const SKILLS: SkillPage[] = [
  {
    slug: 'resume-builder',
    keyword: 'RESUME',
    source: 'skill-resume-builder',
    name: 'Resume builder',
    title: 'Free Claude skill: the resume builder that never makes stuff up | ClearCareer',
    description: 'A free Claude skill that writes a tailored resume only from your own story bank or master resume, then fact checks every line before you get the PDF.',
    eyebrow: 'Free Claude skill',
    headline: 'The AI resume builder that <span class="text-blue">isn\'t allowed to make stuff up</span>',
    subheadline: "It writes a tailored resume for one job, using only what's in your own story bank or master resume. Then it fact checks every line before you get the PDF.",
    bullets: [
      'Asks for your story bank and the job posting before it writes a word',
      'Picks the wins that match the role and keeps your biggest numbers on the page',
      'Copies every number exactly. "About" stays "about"',
      'Fact checks every line: PASS or FIX FIRST',
    ],
    files: [{ name: 'resume-builder.zip', file: '/downloads/skills/resume-builder.zip', size: '73 KB' }],
    setup: [
      UPLOAD_STEP,
      'Open a new chat and paste the prompt below, with your master resume or story bank and the job posting.',
      "It only uses what's in your own material. The more wins you give it, the better it gets.",
    ],
    firstPrompt: 'Build me a resume for this job.',
  },
  {
    slug: 'resume-fact-check',
    keyword: 'CHECK',
    source: 'skill-resume-fact-check',
    name: 'Resume fact checker',
    title: 'Free Claude skill: the resume fact checker | ClearCareer',
    description: 'A free Claude skill that traces every line of a tailored resume back to your own records and tells you PASS or FIX FIRST before you apply.',
    eyebrow: 'Free Claude skill',
    headline: 'I hid 42 lies in 5 resumes. <span class="text-blue">This caught all 42.</span>',
    subheadline: 'When AI tailors a resume, it stretches. This skill traces every line back to your own records, so nothing goes out that you can\'t defend in the interview.',
    bullets: [
      'Traces every line back to your story bank or master resume',
      'Shows exactly what changed, like "mentored" turning into "managed"',
      'Fixes anything stretched using only words from your own records',
      'Gives you a verdict: PASS or FIX FIRST',
    ],
    files: [{ name: 'resume-fact-check.zip', file: '/downloads/skills/resume-fact-check.zip', size: '19 KB' }],
    setup: [
      UPLOAD_STEP,
      'Open a new chat and paste the prompt below. Give it your master resume or story bank, the tailored resume and the job posting.',
      "You'll get PASS or FIX FIRST, with a fix for anything that got stretched. Run it before every application.",
    ],
    firstPrompt: 'Fact check my resume.',
  },
  {
    slug: 'story-bank-coach',
    keyword: 'STORY',
    source: 'skill-story-bank-coach',
    name: 'Story bank coach',
    title: 'Free Claude skill: the 5-minute daily story bank coach | ClearCareer',
    description: 'A free Claude skill that asks you a few short questions every weekday and turns your answers into quantified resume bullets and interview stories.',
    eyebrow: 'Free Claude skill',
    headline: 'Your best resume bullets are stuck in your head. <span class="text-blue">5 minutes a day gets them out.</span>',
    subheadline: 'A daily coach in Claude. Every weekday it asks a few short questions. You answer in a few words. Skip whenever.',
    bullets: [
      'Day 1: paste your resume. About 5 minutes',
      'Each day it picks up where you left off and digs for the number, the how and the proof',
      'Your estimates stay estimates. Nothing gets rounded up',
      'You end up with a story bank, draft bullets and interview stories',
    ],
    files: [{ name: 'story-bank-coach.zip', file: '/downloads/skills/story-bank-coach.zip', size: '17 KB' }],
    setup: [
      UPLOAD_STEP,
      'In Claude Duet, make a channel called Story bank. In it, type the prompt below. Have your resume or LinkedIn experience ready to paste.',
      'To make it daily, type: "Every weekday at 8 am, start my story bank session."',
      'No Claude Duet? Make a Project called Story bank, add the skill, and start a new chat each day with "Story bank session."',
    ],
    firstPrompt: 'Start my story bank coach, day 1.',
    note: 'Answer in a few words. Skipping is always fine.',
  },
  {
    slug: 'role-targeting-coach',
    keyword: 'TARGET',
    source: 'skill-role-targeting-coach',
    name: 'Role targeting coach',
    title: 'Free Claude skill: the daily role targeting coach | ClearCareer',
    description: 'A free Claude skill that turns "remote, good culture, more money" into titles, deal breakers, a pay floor and a Fit Score for every posting.',
    eyebrow: 'Free Claude skill',
    headline: '"Remote, good culture, more money" is a wish list. <span class="text-blue">This turns it into a target.</span>',
    subheadline: 'A daily role targeting coach in Claude. One theme a day, about 10 minutes, until you know exactly what to search for and what to skip.',
    bullets: [
      'Titles to search, and the ones to never search',
      'Deal breakers that mean skip (commission, 3+ office days, and so on)',
      'A pay floor and a target, backed by market research with sources',
      'A Fit Score out of 100 for every posting',
    ],
    files: [{ name: 'role-targeting-coach.zip', file: '/downloads/skills/role-targeting-coach.zip', size: '29 KB' }],
    setup: [
      UPLOAD_STEP,
      'In Claude Duet, send the prompt below and attach your resume.',
      'Then: "Every weekday at 8am, start today\'s role targeting session."',
      'No Claude Duet? Make a Project called My job search, add the skill, and start a new chat each day with "Start today\'s targeting session."',
    ],
    firstPrompt: "Start my role targeting coach. Here's my resume.",
    note: 'Turn on web search so it can research pay for you.',
  },
];

export const SKILLS_TEAM: SkillPage = {
  slug: 'team',
  keyword: 'TEAM',
  source: 'skill-team',
  name: 'AI job search team',
  title: 'Free Claude skills: my AI job search team | ClearCareer',
  description: 'Four free Claude skills for your job search: a role targeting coach, a story bank coach, a resume builder and a fact checker. Nothing gets invented.',
  eyebrow: '4 free Claude skills',
  headline: 'I built myself an <span class="text-blue">AI job search team</span>',
  subheadline: "Four Claude skills, one rule: NOTHING gets invented. If it's not in your story bank, it doesn't go on the page.",
  bullets: [
    'Role targeting coach: about 10 minutes a day until "something remote" turns into titles, filters and a pay floor',
    'Story bank coach: a few questions every weekday that dig out your achievements, with the numbers',
    'Resume builder: a tailored resume for one job, built only from your story bank',
    'Fact checker: traces every line back to your records before anything goes out',
  ],
  files: [
    { name: 'All 4 skills (one download)', file: '/downloads/skills/clearcareer-job-search-skills.zip', size: '135 KB' },
    { name: 'role-targeting-coach.zip', file: '/downloads/skills/role-targeting-coach.zip', size: '29 KB' },
    { name: 'story-bank-coach.zip', file: '/downloads/skills/story-bank-coach.zip', size: '17 KB' },
    { name: 'resume-builder.zip', file: '/downloads/skills/resume-builder.zip', size: '73 KB' },
    { name: 'resume-fact-check.zip', file: '/downloads/skills/resume-fact-check.zip', size: '19 KB' },
  ],
  setup: [
    "Download the 4 skill zips (or the one download, then unzip that folder to get them). Don't unzip the skill zips themselves.",
    'In Claude, open Settings, find Skills and choose Upload skill. Upload all 4.',
    'Use them in this order: role targeting coach, story bank coach, resume builder, fact checker.',
    'To start each one: "Start my role targeting coach. Here\'s my resume." / "Start my story bank coach, day 1." / "Build me a resume for this job." / "Fact check my resume."',
  ],
  note: 'The two coaches work best in Claude Duet, where they can run every weekday.',
};

export const ALL_SKILL_PAGES: SkillPage[] = [...SKILLS, SKILLS_TEAM];

export function getSkillBySource(source: string): SkillPage | undefined {
  return ALL_SKILL_PAGES.find((s) => s.source === source);
}

/**
 * Where every call to action on the skill pages and skill emails goes: the $50/mo Land and Level Up group.
 * One place, so the link can switch to the waitlist page once it exists.
 * NOTE: /land-and-level-up currently sells the 6-week cohort, not the monthly group.
 */
export const SKILLS_CTA = {
  url: 'https://joinclearcareer.com/land-and-level-up',
  price: '$50 a month',
  headline: 'Want me in your corner for the whole search?',
  description: "Land and Level Up is my job search group, for $50 a month. Leave any time.",
  bullets: [
    'A live group call with me every week',
    'Hot seat coaching: send your question before the call and we work it live',
    'A group of people doing the same work, so you never search alone',
  ],
  button: 'Join Land and Level Up for $50/mo',
};

export function skillsCtaUrl(medium: string, campaign: string): string {
  return `${SKILLS_CTA.url}?utm_source=${medium}&utm_medium=skills&utm_campaign=${campaign}`;
}
