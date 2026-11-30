/**
 * What's built into each advent door: the calculators, prompts, templates and worksheets a
 * challenge needs, so nobody is sent to another page to finish it.
 *
 * One source for two places. The door (src/components/advent/tools.tsx) renders these as live
 * tools. The daily email (src/lib/email/advent.ts) prints the same text.
 *
 * Template text uses [square brackets] for the blanks. In the door each blank becomes a field.
 * The wording comes from Izzy's playbooks and free tools. Edit it here, not in the components.
 */

export interface TemplateBlock {
  kind: 'template';
  id: string;
  /** Folds this tool away under this line: the do-it-yourself route, when a prompt does the work. */
  fold?: string;
  label: string;
  /** Blanks are written as [like this]. Each distinct blank becomes one field. */
  text: string;
  /** Blanks that need a bigger box. */
  long?: string[];
  /** Show a running count against a limit. */
  count?: { unit: 'words' | 'characters'; max: number; note: string };
  /** Let people write this many versions side by side. */
  slots?: number;
  hint?: string;
  /**
   * Title it's saved under in the career project (day 1), e.g. "Day 8: Resume bullet (XYZ)".
   * Adds a "Copy for my project" button that copies the work under that heading.
   */
  save?: string;
  /** Replaces the short "paste it into your career project" line under the buttons. */
  saveHint?: string;
}

export interface SnippetsBlock {
  kind: 'snippets';
  id: string;
  /** Folds this tool away under this line: the do-it-yourself route, when a prompt does the work. */
  fold?: string;
  label: string;
  items: { label?: string; text: string; /** What gets copied, when it differs from what's shown. */ copyText?: string }[];
  /** False for worked examples that are there to read, not to copy. */
  copy?: boolean;
  hint?: string;
}

export interface WorksheetBlock {
  kind: 'worksheet';
  id: string;
  /** Folds this tool away under this line: the do-it-yourself route, when a prompt does the work. */
  fold?: string;
  label: string;
  /** suggestions: tap-to-add answers, so nobody has to start from a blank line. */
  groups: { title: string; hint?: string; lines: string[]; suggestions?: string[] }[];
  hint?: string;
  /**
   * Title it's saved under in the career project (day 1), e.g. "Day 8: Resume bullet (XYZ)".
   * Adds a "Copy for my project" button that copies the work under that heading.
   */
  save?: string;
  /** Replaces the short "paste it into your career project" line under the buttons. */
  saveHint?: string;
}

export interface ChecklistBlock {
  kind: 'checklist';
  id: string;
  /** Folds this tool away under this line: the do-it-yourself route, when a prompt does the work. */
  fold?: string;
  label: string;
  /** uses: show something saved on an earlier door under this step, ready to copy. */
  items: { title: string; detail?: string; uses?: 'titles' }[];
  /** Shown after the tally, e.g. "3 of 6 in your summary". */
  tally: string;
}

export interface StoryBlock {
  kind: 'story';
  id: string;
  /** Folds this tool away under this line: the do-it-yourself route, when a prompt does the work. */
  fold?: string;
  label: string;
  parts: { title: string; hint: string }[];
  /** The word range that lands in the right speaking time. */
  target: { min: number; max: number; seconds: string };
  /**
   * Title it's saved under in the career project (day 1), e.g. "Day 8: Resume bullet (XYZ)".
   * Adds a "Copy for my project" button that copies the work under that heading.
   */
  save?: string;
  /** Replaces the short "paste it into your career project" line under the buttons. */
  saveHint?: string;
}

export interface TimerBlock {
  kind: 'timer';
  id: string;
  /** Folds this tool away under this line: the do-it-yourself route, when a prompt does the work. */
  fold?: string;
  label: string;
  seconds: number;
}

export interface ExamplesBlock {
  kind: 'examples';
  id: string;
  /** Folds this tool away under this line: the do-it-yourself route, when a prompt does the work. */
  fold?: string;
  label: string;
  pairs: { before: string; after: string }[];
}

/** One-off tools with their own logic. `email` is how the daily email explains them. */
export interface CustomBlock {
  kind:
    | 'cost'
    | 'percent'
    | 'gap'
    | 'numbers'
    | 'xyz'
    | 'planner'
    | 'impact'
    | 'funnel'
    | 'audit'
    | 'fit'
    | 'summary'
    | 'keywordcheck'
    | 'people'
    | 'gaps'
    | 'floor'
    | 'titles';
  id: string;
  /** Folds this tool away under this line: the do-it-yourself route, when a prompt does the work. */
  fold?: string;
  label: string;
  email: string[];
  /**
   * Title it's saved under in the career project (day 1), e.g. "Day 8: Resume bullet (XYZ)".
   * Adds a "Copy for my project" button that copies the work under that heading.
   */
  save?: string;
  /** Replaces the short "paste it into your career project" line under the buttons. */
  saveHint?: string;
}

/** Free-text boxes for something worth keeping, like a finished summary or a list of companies. */
export interface NotesBlock {
  kind: 'notes';
  id: string;
  /** Folds this tool away under this line: the do-it-yourself route, when a prompt does the work. */
  fold?: string;
  label: string;
  hint?: string;
  fields: { label: string; placeholder?: string; rows?: number }[];
  save: string;
  saveHint?: string;
}

/**
 * A gentle invitation to Land and Level Up, with a free call for anyone unsure. Day 5 only.
 * The only links out of any door. No dates, seats or prices: it has to be true all month.
 */
export interface PitchBlock {
  kind: 'pitch';
  id: string;
  /** Folds this tool away under this line: the do-it-yourself route, when a prompt does the work. */
  fold?: string;
  heading: string;
  body: string[];
  program: { label: string; href: string };
  call: { lead: string; label: string; href: string };
}

/**
 * A prompt to run inside the career project, so the AI checks the work against the person's own
 * resume. Where the door has a job posting, Copy brings it along under "Job posting:".
 */
export interface PromptBlock {
  kind: 'prompt';
  id: string;
  /** Folds this tool away under this line: the do-it-yourself route, when a prompt does the work. */
  fold?: string;
  label: string;
  hint?: string;
  text: string;
  /** Work ids to take a job posting from, first one that has it wins. */
  attach?: string[];
}

/** How a prompt that needs a posting ends when there isn't one yet. */
export const PASTE_POSTING = '[Paste the job posting here]';

export type ToolBlock =
  | TemplateBlock
  | SnippetsBlock
  | WorksheetBlock
  | ChecklistBlock
  | StoryBlock
  | TimerBlock
  | ExamplesBlock
  | CustomBlock
  | NotesBlock
  | PitchBlock
  | PromptBlock;

/** The minimum weekly cadence from "Project-Manage Your Job Search". Used by door 24. */
export const WEEKLY_CADENCE = [
  { key: 'outreach', label: 'outreach messages', one: 'outreach message', min: 5, max: 20, day: 'Tuesday' },
  { key: 'applications', label: 'tailored applications', one: 'tailored application', min: 2, max: 3, day: 'Wednesday' },
  { key: 'chats', label: 'informational chats', one: 'informational chat', min: 1, max: 2, day: 'Thursday' },
  { key: 'comments', label: 'real LinkedIn comments', one: 'real LinkedIn comment', min: 3, max: 5, day: 'Monday' },
] as const;

export const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] as const;

/**
 * Day 1: the instructions for the Claude or ChatGPT project that holds the whole search.
 * Everything saved with "Copy for my project" goes in under a "Day N: ..." heading.
 */
export const PROJECT_INSTRUCTIONS = `You're my job search coach. I'm [your name], a [your current or most recent title] with [years] years in [your industry]. I'm looking for a [target role] role in [city, or remote].

This project holds my whole search. I'll keep adding my work to it: my career map, my wins, resume bullets, my LinkedIn headline, target companies, outreach messages, interview stories and salary numbers. Each piece starts with a heading like "Day 8: Resume bullet (XYZ)". If there are two versions of something, the newer one wins.

When you help me:
- Use what's already in this project. Don't ask me for things I've already given you.
- Use real numbers from my wins. If a number is missing, ask me for it. Never make one up.
- Never invent experience, titles or results.
- Write like a person talking. Short sentences. No buzzwords like "results-driven" or "detail-oriented".
- Resume bullets follow this shape: Achieved X, as measured by Y, by doing Z.
- Messages and emails stay under 100 words, with one clear ask.
- Be direct. If something I wrote is weak, tell me, and show me a stronger version.`;

/** How to add something to the project, spelled out once on day 1. */
export const PROJECT_SAVE_HOW =
  "In Claude, add it to the project's knowledge as text. In ChatGPT, paste it into a chat inside the project.";

export const adventTools: Record<number, ToolBlock[]> = {
  1: [
    {
      kind: 'template',
      id: 'project-instructions',
      label: 'Your project instructions',
      hint: "Fill in the blanks, hit Copy, and paste it into the project's instructions. Every chat in the project starts from here.",
      text: PROJECT_INSTRUCTIONS,
    },
    {
      kind: 'worksheet',
      id: 'map',
      label: 'Your 5-column career map',
      hint: 'Three per column. Tap a suggestion or type your own. First thing that comes to mind wins.',
      save: 'Day 1: My career map',
      saveHint: `Then add it to your career project. ${PROJECT_SAVE_HOW}`,
      groups: [
        {
          title: 'Must Haves',
          hint: 'The non-negotiables in your next role.',
          lines: ['A minimum salary to live on. What is the number?', 'Remote, hybrid, or in-office', ''],
          suggestions: ['Fully remote', 'Hybrid, 2 or 3 days in', 'Benefits from day one', 'Flexible hours', 'A manager who coaches', 'Room to grow into a lead role'],
        },
        {
          title: 'Types of Work',
          hint: 'What makes you lose track of time?',
          lines: ['Managing people and building teams', 'Doing research and analysis', ''],
          suggestions: ['Leading a team', 'Solving messy problems', 'Working with customers', 'Building something new', 'Data and analysis', 'Making things run smoothly'],
        },
        {
          title: 'Companies and Industries',
          hint: 'Who do you admire? What fascinates you?',
          lines: ['A product you use every day', 'An industry you keep reading about', ''],
          suggestions: ['Tech and software', 'Financial services', 'Health care', 'Public sector', 'Non-profit', 'Retail and consumer brands'],
        },
        {
          title: 'What I Want to Learn',
          hint: 'Your next job is a chance to get paid to grow.',
          lines: ['Leadership and people management', 'Public speaking or presentation skills', ''],
          suggestions: ['People leadership', 'AI tools in my field', 'Public speaking', 'Strategy and planning', 'Budgets and P&L', 'A new industry'],
        },
        {
          title: 'Dealbreakers',
          hint: 'If these show up, you walk.',
          lines: ['Long commutes. Over 45 minutes?', 'Micromanagement', ''],
          suggestions: ['A commute over 45 minutes', 'Micromanagement', 'Five days in the office', 'Commission-only pay', 'Constant overtime', 'No room to grow'],
        },
      ],
    },
  ],
  2: [
    {
      kind: 'prompt',
      id: 'titles-prompt',
      label: 'Find your titles and write your alerts',
      hint: 'Paste it into a new chat inside your career project. It reads your resume and your map, then writes every search for you.',
      text: `Read my resume and my career map in this project. Find the job titles I should be searching for, including the ones I might not know to look for.

Give me 6 to 8 titles in four groups:
- Direct (2 or 3): the job I do now, under the names employers actually use.
- Adjacent (1 or 2): a neighbouring role that uses most of my skills in a different function or industry.
- Emerging (1): a newer title that fits my skills.
- Stretch (1): a level up, or a bigger scope.

For each title: why it fits, with one piece of evidence from my resume, and the 3 qualifications postings for it ask for most. Use titles exactly as they appear in real job postings where I'm searching, 2 to 4 words each.

Then pick my top 3 and write my job alerts. Follow these rules exactly, because longer searches stop working:
- LinkedIn Jobs: one search with the 3 titles in quotes, joined by OR in capitals, like "Title A" OR "Title B" OR "Title C". Nothing else in it. Tell me what to type for location.
- Indeed: the same search, and what to type in Where.
- Google Alerts: one per title, three parts at most, like "Title A" hiring "Toronto". If I'm searching remote, write "Title A" remote hiring instead.

Put every search on its own line in a code block so I can copy it. Under each one, write a clickable link that opens it already filled in:
- LinkedIn: [Open in LinkedIn Jobs](https://www.linkedin.com/jobs/search/?keywords=SEARCH&location=PLACE&f_TPR=r604800)
- Indeed: [Open in Indeed](https://ca.indeed.com/jobs?q=SEARCH&l=PLACE&sort=date). Outside Canada, use www.indeed.com, uk.indeed.com or au.indeed.com instead.
- Google Alerts, one per title: [Create this alert](https://www.google.com/alerts?q=ALERT)

Swap in my search, my city (or Canada for remote, and add &f_WT=2 to the LinkedIn link) and each alert. Encode every link properly (spaces as %20, quotes as %22) so each one opens with the search filled in. Check every link before you give it to me.

When we're done, give me the final version under the heading "Day 2: My job titles and alerts" so I can save it to this project.

Only use what's in this project. Never invent a number, a title or a result. If something is missing, ask me instead of guessing.`,
    },
    {
      kind: 'prompt',
      id: 'scout-prompt',
      label: 'Then put an AI on the morning shift: your daily job scout',
      hint: 'Paste it into the same career project chat. It writes a scheduled task that finds new postings every weekday and scores how well each one fits you, out of 100.',
      text: `Write me a scheduled task for a daily job scout, using my resume, my career map and the job titles we picked in this project. I'll paste it into the Scheduled page in ChatGPT or Claude.

A scheduled task can't see this project or ask me questions, so put everything it needs inside the task itself:
- My 3 job titles and where I'm searching (a city, or remote).
- My must-haves, my dealbreakers and my target salary.
- A short summary of my experience: years, industries, key skills and 2 or 3 real wins.

Tell the task to do this every weekday morning:
1. Search the web for postings for my 3 titles, near me or remote, posted in the last 2 days. Check LinkedIn, Indeed and company career pages.
2. Skip anything that hits a dealbreaker, and anything without a real, working link. Never make up a posting.
3. Score each one with the Fit Score. Six parts, 0 to 2 each: skills match (2 = I have 80% or more of the required skills, 1 = 50% to 79%, 0 = under 50%), experience level, industry fit, location or remote, growth potential, and pay (2 = meets my target, 1 = within 15% below it or not listed, 0 = lower). If it's between two scores, pick the lower one. Add them up, divide by 12 and multiply by 100 for a score out of 100.
4. Show only the postings that score 50 or more, best first, in a table: score, title, company, location, pay if listed, one line on why it fits or what's missing, and the link. 75 or more means apply this week.
5. If nothing new scores 50 or more, say so in one line.

Write the task in plain language, ready to paste, in one code block. Then give it to me under the heading "Day 2: My daily job scout" so I can save it to this project.

Only use what's in this project. Never invent a number, a title or a result. If something is missing, ask me instead of guessing.`,
    },
    {
      kind: 'checklist',
      id: 'alerts-setup',
      label: 'Switch everything on',
      tally: 'done',
      items: [
        { title: 'LinkedIn: click your Open in LinkedIn Jobs link', detail: 'Your search, place and Past week are already set. Switch on Set alert at the top of the results. Want a certain level? Use the filters, not extra words. Link didn\'t fill in? Paste the search into Jobs.' },
        { title: 'Indeed: click your Open in Indeed link', detail: 'Your search and place are filled in, newest first. Turn on job alerts for the search. Link didn\'t fill in? Paste the search into What and your city into Where.' },
        { title: 'Google Alerts: click Create this alert, one per title', detail: 'The alert is already typed in. Show options: At most once a day, Only the best results. Then Create Alert.' },
        { title: 'Set up your daily job scout', detail: 'In ChatGPT or Claude, open Scheduled in the sidebar and create a new task. Paste the task your project wrote, and set it for weekdays at 8 am. No Scheduled option on your plan? Paste it into a new chat every Monday morning instead.' },
        { title: 'Save the titles, searches and scout to your career project' },
      ],
    },
    {
      kind: 'titles',
      id: 'titles',
      fold: 'Rather build the searches here? Type your 3 titles',
      label: 'Your 3 titles, and your alerts',
      save: 'Day 2: My job titles and alerts',
      email: [
        'Pick your top 3 titles from the list. Keep each one 2 to 4 words.',
        'LinkedIn Jobs: type "Title 1" OR "Title 2" OR "Title 3" in the search box. Quotes around each title, OR in capitals, nothing else. Add your location, set Date posted to Past week, then switch on Set alert.',
        'Want remote only, or a certain level? Use the filters. Extra words in the search box are what break LinkedIn searches.',
        'Indeed: the same search, with your city in Where. Sort by date, then turn on email alerts for the search.',
        'Google Alerts (google.com/alerts): one alert per title, like "Product Manager" hiring "Toronto". Set it to at most once a day.',
      ],
    },
  ],
  3: [
    {
      kind: 'prompt',
      id: 'company-prompt',
      label: 'The company list prompt',
      hint: 'Paste it into a new chat inside your career project. It knows your map and your day 2 titles.',
      text: `Using my resume, my career map and the job titles I saved on day 2 in this project, build me a list of 25 companies I should target.

Fit them to my must-haves and steer clear of my dealbreakers. Mix well-known names, mid-size companies and smaller ones people overlook.

Number them, in a table: company, website, what they do in one line, where they hire (city or remote), and why they fit me in one line.

Only list real companies you're confident about. Leave a cell blank rather than guess, and tell me which ones to double-check.

I'll reply with the numbers of my 10 favourites. Then give me those 10 under the heading "Day 3: My target companies" so I can save them to this project.

Only use what's in this project. Never invent a number, a title or a result. If something is missing, ask me instead of guessing.`,
    },
    {
      kind: 'snippets',
      id: 'company-followups',
      label: 'Follow-up prompts to keep the list growing',
      items: [
        { label: 'Expand', text: 'Expand this list by 20 more.' },
        { label: 'Refine', text: "Now show me others you haven't mentioned that are not [subset you want to exclude]." },
        { label: 'Your city', text: 'Show me companies like these in [your city].' },
        { label: 'Hidden teams', text: 'Show me companies like these that are housed within larger organizations, like venture studios within IBM or innovation labs within banks.' },
        { label: 'More like my favourites', text: "Here are the ones I'm most interested in. Find patterns and give me 20 more companies like these." },
      ],
    },
    {
      kind: 'notes',
      id: 'top-ten',
      fold: 'Want to pick from them on day 12? Paste your 10 here',
      label: 'Your 10',
      save: 'Day 3: My target companies',
      fields: [{ label: 'The 10 companies you picked, one per line', rows: 6 }],
    },
  ],
  4: [
    {
      kind: 'funnel',
      id: 'funnel',
      label: 'Your search math',
      save: 'Day 4: My search math',
      email: [
        'Your reply rate: real replies ÷ applications sent. The average application gets a callback about 8.5% of the time (Indeed, 2024).',
        'Applications you need each week: the conversations you want ÷ your reply rate ÷ the weeks you have.',
        "Example: 6 conversations at a 3% reply rate takes 200 applications. Over 8 weeks, that's 25 a week.",
        'The other route: one client sent 27 targeted emails and got 13 replies. At that rate, 6 conversations take about 13 emails.',
        "That's one person's result, not a promise. It's why we go direct.",
      ],
    },
    {
      kind: 'snippets',
      id: 'tracker',
      label: 'Bonus: your tracker, ready to paste',
      hint: 'Copy, click cell A1 in a new Google Sheet, paste. Each heading lands in its own column. For Status, use: Researching, Networking, Applied, Interviewing, Offer.',
      items: [
        {
          label: 'Column headings',
          text: 'Company | Role | Contact | Status | Next Action | Date | Notes',
          copyText: 'Company\tRole\tContact\tStatus\tNext Action\tDate\tNotes',
        },
      ],
    },
  ],
  5: [
    {
      kind: 'cost',
      id: 'cost',
      label: 'What one more month costs',
      email: [
        'Your target salary divided by 12 is one month.',
        'Divided by 52 is one week. Divided by 260 working days is one day.',
        'Example: $130,000 a year is $10,833 a month, $2,500 a week and $500 a day.',
        'Your runway: savings (plus any severance or EI) ÷ what you spend in a month = months you can search.',
        'The average search takes 5.5 months (U.S. Bureau of Labor Statistics, 2025). Senior roles often take 6 to 9 months (LinkedIn, 2024).',
      ],
    },
    {
      kind: 'pitch',
      id: 'pitch',
      heading: 'Want to make that number smaller?',
      body: [
        "That weekly number is the reason I built Land and Level Up. We rebuild your resume and LinkedIn together, then work your real search live, as a group, with me right there with you.",
        "If working together gets you hired even one week sooner, that's one week of that number back in your pocket.",
      ],
      program: { label: 'See Land and Level Up', href: '/land-and-level-up' },
      call: { lead: "Not sure it's a fit? Let's talk it through.", label: 'Book a free fit call', href: '/book-a-call' },
    },
  ],
  6: [
    {
      kind: 'prompt',
      id: 'impact-check',
      label: 'Let your career project find your wins and do the math',
      hint: 'Paste it into a new chat inside your career project. It reads your resume and asks you a few quick questions.',
      text: `Read my resume in this project and find 5 wins I'm probably underselling: things that sound like "just my job" but saved time, made or saved money, handled a lot of volume or prevented mistakes.

Take them one at a time. For each, ask me up to 3 short questions to find a number I could defend: how many people, how often, how much time or money, what it was before and after. Wait for my answers.

Then do the math out loud:
- Time saved: people x times a week x minutes saved x 48 working weeks / 60 = hours a year.
- Money: dollars a month x 12.
- Revenue: deals or customers x average value.
- Errors avoided: (before minus after) a month x 12.

Round down to two significant figures. Before you keep a number, ask me if I could explain it in an interview. If I hesitate, make it smaller.

When we're done, list the 5 wins with their numbers under the heading "Day 6: My wins, with numbers" so I can save them to this project.

Only use what's in this project. Never invent a number, a title or a result. If something is missing, ask me instead of guessing.`,
    },
    {
      kind: 'worksheet',
      id: 'werent-there',
      fold: 'Or jot your wins down here',
      label: 'The "If You Weren\'t There" test',
      hint: "One line per win. For each, ask: what would have happened if I wasn't there? Deadlines missed, errors uncaught, customers lost?",
      groups: [1, 2, 3, 4, 5].map((n) => ({
        title: `Win ${n}`,
        lines: ['Something you did that you call "not a big deal"'],
      })),
    },
    {
      kind: 'impact',
      id: 'impact',
      fold: 'Or do the math here, with the Impact Calculator',
      label: 'The Impact Calculator',
      save: 'Day 6: My wins, with numbers',
      email: [
        'Pick the kind of win, then multiply.',
        'Time saved: people × times a week × minutes saved × 48 working weeks ÷ 60 = hours a year.',
        'Money: dollars a month × 12. Revenue: deals × average value. Errors avoided: (before minus after) a month × 12.',
        'Example: 40 people × 2 times a week × 25 minutes × 48 ÷ 60 = 1,600 hours a year.',
        "Round down to two significant figures: 1,543 becomes 1,500. That's the number you can defend in any interview.",
      ],
    },
  ],
  7: [
    {
      kind: 'prompt',
      id: 'audit-check',
      label: 'Let your career project audit the resume you uploaded',
      hint: 'Paste it into a new chat inside your career project.',
      text: `Audit every bullet on the resume in this project.

Score each bullet out of 5, one point for each:
1. It starts with a strong action verb, not "responsible for", "helped", "worked on" or "assisted".
2. It has a number: money, a percentage, time, volume or scale.
3. It shows a result: what happened because of the work.
4. It runs 10 to 30 words.
5. It has no weak phrases.

Give me a table: the bullet, its score and what's missing. Then tell me what share of my bullets have a number.

Then list my 3 lowest-scoring bullets. Don't rewrite anything yet.

Give me the report under the heading "Day 7: My resume audit" so I can save it to this project.

Only use what's in this project. Never invent a number, a title or a result. If something is missing, ask me instead of guessing.`,
    },
    {
      kind: 'audit',
      id: 'audit',
      fold: 'Or paste your bullets here for an instant report',
      label: 'Your resume audit',
      save: 'Day 7: My resume audit',
      email: [
        'Every bullet gets five checks: it starts with a strong action verb, it has a number, it shows a result, it runs 10 to 30 words, and it avoids weak phrases like "responsible for", "helped" or "worked on".',
        'Score each bullet out of 5. Count how many have a number at all.',
        'Circle your three lowest scores. Those are the ones we fix tomorrow.',
      ],
    },
  ],
  8: [
    {
      kind: 'prompt',
      id: 'xyz-prompt',
      label: 'Let your career project rewrite yesterday\'s weakest bullet',
      hint: 'Paste it into a new chat inside your career project.',
      text: `Take the lowest-scoring bullet from my day 7 resume audit in this project. If there's no audit, pick the weakest bullet on my resume and tell me which one you picked.

Before you rewrite it, ask me these five questions, one at a time: How many? How fast? How much money? How big? How did I compare?

Then rewrite it with the XYZ formula: Achieved X, as measured by Y, by doing Z. Start with a strong action verb, include a real number and a result, and keep it to 10 to 30 words. If it uses a percentage, show what it was out of, like "from 50,000 to 70,000".

Give me 2 versions to choose from, then the one I pick under the heading "Day 8: Resume bullet (XYZ)" so I can save it to this project.

Only use what's in this project. Never invent a number, a title or a result. If something is missing, ask me instead of guessing.`,
    },
    {
      kind: 'examples',
      id: 'xyz-examples',
      label: 'What it looks like',
      pairs: [
        {
          before: 'Managed social media accounts and created content.',
          after:
            'Grew social media following from 12K to 89K across 3 platforms, generating 1,400 inbound leads per quarter, by creating a daily content calendar and engagement strategy.',
        },
      ],
    },
    {
      kind: 'xyz',
      id: 'xyz',
      fold: 'Or build it here, X, Y and Z, with a live score',
      save: 'Day 8: Resume bullet (XYZ)',
      label: 'Build your bullet, then score it',
      email: [
        'The formula: Achieved X, as measured by Y, by doing Z.',
        'Then check five things: it starts with a strong action verb, it has a number, it shows a result, it runs 10 to 30 words, and it has no weak language like "helped" or "responsible for".',
      ],
    },
    {
      kind: 'percent',
      id: 'percent',
      fold: 'Got a percentage? Work out the raw numbers here',
      label: 'Got a percentage? Show what it was out of',
      email: [
        'Take the new number minus the old number, divide by the old number, and multiply by 100.',
        'Then write both: "Increased by 40%, from 50,000 to 70,000."',
      ],
    },
  ],
  9: [
    {
      kind: 'fit',
      id: 'fit',
      label: 'The Fit Score',
      save: 'Day 9: Fit Score and keywords',
      email: [
        'Score six parts, 0 to 2 each: skills match (2 means you have 80% or more of the required skills), experience level, industry fit, location, growth potential, and pay (no pay listed scores 1).',
        'Stuck between two scores? Pick the lower one.',
        'Add the six up, divide by 12 and multiply by 100 for a score out of 100. 75 or more: apply this week, then email the hiring manager. 50 to 74: consider it, and close the gap with one strong example. Under 50: skip it.',
        "Then circle the words the posting repeats. If they're true for you and missing from your resume, add them.",
      ],
    },
    {
      kind: 'prompt',
      id: 'fit-check',
      label: 'Or let your career project score it against your resume',
      hint: 'Paste it into a new chat inside your career project. It reads your resume and shows its evidence for every score.',
      attach: ['fit'],
      text: `Score this job posting against my resume and notes in this project, using the Fit Score.

Score six parts, 0 to 2 each. If you're stuck between two scores, pick the lower one.
1. Skills match. List the required skills only (skip the nice-to-haves). Mark each one I can back up with something real from my resume. 2 = 80% or more, 1 = 50% to 79%, 0 = under 50%.
2. Experience level. Years, title level and scope (team size, budget, who I'd report to). 2 = matches, 1 = one level up or down, 0 = two or more levels off.
3. Industry fit. 2 = direct experience in this industry, 1 = a close industry where my knowledge transfers, 0 = no overlap.
4. Location or remote, against my career map. 2 = matches what I want, 1 = a partial match, 0 = I'd have to move, or it contradicts what I want.
5. Growth potential. 2 = a clear path to the role I want next, 1 = a sideways move that builds useful skills, 0 = a dead end or a step down.
6. Compensation, against my target salary. 2 = meets or beats it, 1 = within 15% below it or not listed, 0 = more than 15% below.

Then give me:
- A table: each part, its score, and one line of evidence from my resume.
- My score out of 100 (add the six scores, divide by 12, multiply by 100, round to a whole number) and the call: 75 to 100 APPLY, 50 to 74 CONSIDER, under 50 SKIP.
- The required skills I'm missing, each with the closest real experience I have.
- The words this posting keeps repeating that aren't in my resume, and which ones I can honestly add.

Only use what's in this project. Never invent a number, a title or a result. If something is missing, ask me instead of guessing.

Job posting:
[Paste the job posting here]`,
    },
  ],
  10: [
    {
      kind: 'prompt',
      id: 'summary-check',
      label: 'Let your career project draft it',
      hint: 'Paste it into a new chat inside your career project. Then make the best one sound like you.',
      text: `Write my professional summary using my resume, my wins and my Fit Score notes in this project.

Give me 3 versions. Each one is 3 sentences and 40 to 70 words, with all six pieces:
1. My job title.
2. My years of experience.
3. My industry.
4. 2 or 3 in-demand skills, taken from the postings I've scored.
5. One hook achievement with a real number from my wins.
6. Companies or names people recognise.

No buzzwords like "results-driven", "detail-oriented" or "proven track record".

When we're done, give me the final version under the heading "Day 10: My professional summary" so I can save it to this project.

Only use what's in this project. Never invent a number, a title or a result. If something is missing, ask me instead of guessing.`,
    },
    {
      kind: 'examples',
      id: 'summary-example',
      label: 'All six in three sentences',
      pairs: [
        {
          before: 'Experienced professional with a diverse background spanning multiple industries and functional areas.',
          after:
            'Senior Product Manager with 8 years in B2B SaaS. Led a cross-functional team of 12 to launch a platform that grew ARR from $4M to $18M in 2 years. Specializes in turning complex enterprise requirements into products users actually love. Previously at DocuSign and Shopify.',
        },
      ],
    },
    {
      kind: 'summary',
      id: 'summary',
      fold: 'Or build it here, piece by piece',
      label: 'Your summary, in six pieces',
      save: 'Day 10: My professional summary',
      email: [
        'Six pieces: your job title, years of experience, industry, 2 or 3 in-demand skills from real postings, one hook achievement with a number, and names people recognise.',
        'The shape: [Title] with [years] years in [industry]. [Hook achievement]. Specializes in [skills]. Previously at [names].',
      ],
    },
  ],
  11: [
    {
      kind: 'prompt',
      id: 'headline-check',
      label: 'Let your career project draft five',
      hint: 'Paste it into a new chat inside your career project.',
      text: `Write 5 LinkedIn headlines for me using my notes in this project.

Use this shape: Target role | Key skills or tools | Who I help or what I deliver. Add one real number if it fits.

Use the words the postings I've scored keep repeating, but only the ones that are true for me. Keep each one under 220 characters. No "Open to opportunities", and nothing like "ninja", "wizard" or "guru".

Give me the one I pick under the heading "Day 11: My LinkedIn headline" so I can save it to this project.

Only use what's in this project. Never invent a number, a title or a result. If something is missing, ask me instead of guessing.`,
    },
    {
      kind: 'examples',
      id: 'headline-examples',
      label: 'Before and after',
      pairs: [
        { before: 'Marketing Manager at TechCo', after: 'Marketing Manager · 8+ Years in B2B SaaS · SEO, Content Strategy, HubSpot · Drove 120% Increase in Qualified Pipeline' },
        { before: 'Software Engineer', after: 'Senior Software Engineer · React, TypeScript, AWS · Built Scalable Fintech Products Serving 500K+ Users' },
        { before: 'Financial Analyst', after: 'Senior Financial Analyst · FP&A, Financial Modeling, Power BI · Managed Portfolios Worth $200M+' },
      ],
    },
    {
      kind: 'template',
      id: 'headline',
      fold: 'Or write your own here',
      save: 'Day 11: My LinkedIn headline',
      label: 'Headline builder',
      hint: 'Target Role + Key Skills + Who You Help. Name real tools: "SEO, Paid Media, HubSpot" beats "experienced in marketing."',
      text: '[Target role] | [Key skills or tools] | [Who you help or what you deliver]',
      count: { unit: 'characters', max: 220, note: 'LinkedIn gives your headline 220 characters.' },
      slots: 3,
    },
    {
      kind: 'keywordcheck',
      id: 'headline-keywords',
      fold: 'Check a headline against your day 9 keywords',
      label: 'Keywords from day 9',
      email: ["Check your headline against the words the posting you scored on day 9 kept repeating. Recruiters search for those exact words."],
    },
  ],
  12: [
    {
      kind: 'people',
      id: 'people',
      label: 'Find the person, then their email',
      save: "Day 12: Who I'm reaching out to",
      email: [
        'On LinkedIn, search People with the title in quotes, like "Head of Marketing", then filter by Current company.',
        'Email patterns to try, most common first: first.last@, first@, firstlast@, flast@ (first initial, then last name), firstl@ (first name, then last initial), first_last@.',
        "To check one: find any real email at the company (a press release, a job post) to see the pattern. Or start a new email in Gmail, type the address and hover over it. If a name or photo pops up, it's probably real.",
        'One person, one best guess, one email. Never send to five guesses at once.',
      ],
    },
  ],
  13: [
    {
      kind: 'checklist',
      id: 'photo',
      label: 'Your 10-minute shoot',
      tally: 'steps done',
      items: [
        { title: 'Find a window', detail: 'Stand facing it. Soft daylight on your face, never behind you. Overcast days are perfect.' },
        { title: 'Set up your phone', detail: 'Eye level, on a stack of books or a shelf. Back camera, not the selfie camera. 10-second timer.' },
        { title: 'Turn 45 degrees', detail: 'Shoulders relaxed. Lean slightly forward.' },
        { title: 'Smile and shoot 20 to 30', detail: 'Vary your smile. We need one great shot, not a perfect first take.' },
        { title: 'Pick, crop, upload', detail: 'Crop to square. Your face fills about 60% of the frame. Upload it to LinkedIn.' },
      ],
    },
    {
      kind: 'checklist',
      id: 'open-to-work',
      label: 'The clicks',
      tally: 'steps done',
      items: [
        { title: 'Open your LinkedIn profile' },
        { title: 'Click "Open to" under your name' },
        { title: 'Choose "Finding a new job"' },
        { title: 'Add your target job titles and locations', uses: 'titles' },
        { title: 'Choose who sees it', detail: '"All LinkedIn members" adds the green banner. "Recruiters only" keeps it quiet. Actively searching? Use both: the signal, plus a post telling people what you want next.' },
        { title: 'Save' },
      ],
    },
  ],
  14: [
    {
      kind: 'snippets',
      id: 'comment-starters',
      label: 'Three comment starters',
      hint: 'What makes a comment land: something specific, your own experience, and a question that keeps it going.',
      items: [
        { label: 'Instead of "Great insights!"', text: 'This matches what I saw at [Company] when we rolled out a similar program. The biggest challenge was [the hard part]. Did you face that too?' },
        { label: 'Instead of "Thanks for sharing."', text: "Point [number] about [specific thing] is underrated. I've been trying that approach for the last [timeframe], and the results have been [specific outcome]." },
        { label: 'Instead of "Love this!"', text: "This connects to something [Name] posted last week about [topic]. Between the two posts, I'm starting to see a pattern in how [industry] is shifting toward [trend]." },
      ],
    },
    {
      kind: 'checklist',
      id: 'five-comments',
      label: 'Your five',
      tally: 'comments done',
      items: [1, 2, 3, 4, 5].map((n) => ({ title: `Comment ${n}` })),
    },
  ],
  15: [
    {
      kind: 'prompt',
      id: 'outreach-prompt',
      label: 'Let your career project write the emails',
      hint: 'Paste it into a new chat inside your career project.',
      text: `Help me write 3 short emails to people at my target companies. These aren't applications.

Start with the person I saved on day 12, if there is one. For each person, ask me just two things: their first name and company, and one specific thing I noticed about their work (a post, a talk, a project, news about their team).

Then write the email in three parts: why them (the thing I noticed), one relevant win with a real number from my wins in this project, and a small ask: a 15-minute chat in the next couple of weeks. Under 100 words, in plain language that sounds like me.

When we're done, give me the final version under the heading "Day 15: My outreach email" so I can save it to this project.

Only use what's in this project. Never invent a number, a title or a result. If something is missing, ask me instead of guessing.`,
    },
    {
      kind: 'template',
      id: 'outreach',
      fold: 'Or fill in the email here',
      save: 'Day 15: My outreach email',
      label: 'Your outreach email',
      hint: 'Three parts: why them, one thing you did, a small ask. Write it, send it, clear the fields, go again.',
      text: "Hi [first name],\n\nYour [post, talk or project] caught my attention, especially [the specific thing you noticed].\n\nI'm a [your role], and I recently [one relevant accomplishment, with a number].\n\nWould you be open to a 15-minute chat in the next couple of weeks? I'd love to hear how your team thinks about [the topic].\n\n[Your name]",
      long: ['the specific thing you noticed', 'one relevant accomplishment, with a number'],
      count: { unit: 'words', max: 100, note: 'Under 100 words gets read.' },
      slots: 3,
    },
    {
      kind: 'template',
      id: 'micro-ask',
      fold: 'Not ready to pitch? Send one small question instead',
      save: 'Day 15: My micro-ask',
      label: 'Or just one question: the micro-ask',
      hint: "For someone you don't know yet. One specific question they can answer in a line or two. Small asks get answered.",
      text: "Hi [Name], I'm researching companies in [industry] and your background caught my attention. Quick question: what were some of the top competitors you considered before joining [Company]?",
      count: { unit: 'characters', max: 300, note: 'LinkedIn connection notes stop at 300 characters.' },
    },
    {
      kind: 'snippets',
      id: 'micro-ask-loop',
      label: 'When they answer, close the loop',
      items: [{ text: "Thanks so much. I looked into [Company X] based on your suggestion and found out they're hiring for a role that's a great fit. Really appreciate the tip." }],
    },
  ],
  16: [
    {
      kind: 'snippets',
      id: 'ask-three',
      label: 'The text to send',
      items: [{ text: "Quick favour. I'm updating my resume. What's one thing you think I'm great at?" }],
    },
    {
      kind: 'prompt',
      id: 'strengths-prompt',
      label: 'Then ask your project for the pattern',
      hint: 'Paste it into a new chat inside your career project once the replies are in.',
      text: `Look at my wins from day 6 and what people said about me on day 16 in this project.

Give me my top 3 strengths, one line each, with one piece of proof from my notes for each.

Then write one sentence I could open "Tell me about yourself" with.

Only use what's in this project. Never invent a number, a title or a result. If something is missing, ask me instead of guessing.`,
    },
    {
      kind: 'worksheet',
      id: 'evidence',
      fold: 'Or collect the replies here first',
      save: "Day 16: What people say I'm great at",
      label: 'Your Evidence note',
      hint: 'Paste each reply here as it comes in.',
      groups: [{ title: 'What they said', lines: ['Reply 1', 'Reply 2', 'Reply 3'] }],
    },
  ],
  17: [
    {
      kind: 'snippets',
      id: 'holiday-hellos',
      label: 'Three notes that ask for nothing',
      hint: 'Pick one per person. Swap in the details. Send.',
      items: [
        { label: 'The congrats', text: 'Hi [Name], I saw the news about [their new role or win]. Congrats! You earned that one. Hope the holidays are good to you.' },
        { label: 'The article', text: "Hi [Name], thought of you when I saw this. The section on [specific detail] seemed relevant to what you're building at [Company]. Happy holidays!" },
        { label: 'The thank-you', text: 'Hi [Name], I was thinking about [project you worked on together] the other day. I still use what you taught me about [specific thing]. Thank you for that. Happy holidays!' },
      ],
    },
  ],
  18: [
    {
      kind: 'prompt',
      id: 'event-prompt',
      label: 'Find the event, and the volunteer email',
      hint: "Paste it into a new chat inside your career project. AI tools sometimes get event dates wrong, so check each website before you plan around it.",
      text: `Find 10 conferences, meetups and industry events in January or February 2027 that people in my field go to, near where I'm searching or online. Use my career map and the job titles in this project.

Make a table: event name, city (or online), date, who goes, and the website.

Only list events you're confident are real and happening on those dates. Mark how sure you are about each one. If you can search the web, check the dates before you answer.

Then, for your top 3, tell me 2 kinds of people I'd want to meet there.

Finally, draft a short volunteer email to the organizer of my top pick: who I am, that the ticket price is a barrier right now, and that I'd love to help as a volunteer. Under 120 words, warm and plain. Give it to me under the heading "Day 18: Event volunteer email" so I can save it to this project.

Only use what's in this project. Never invent a number, a title or a result. If something is missing, ask me instead of guessing.`,
    },
    {
      kind: 'template',
      id: 'volunteer-email',
      fold: 'Or fill in the volunteer email here',
      save: 'Day 18: Event volunteer email',
      label: 'The volunteer email',
      hint: 'Still employed? Swap the "between jobs" line for your own reason the ticket is out of reach.',
      text: "Hi [organizer name],\n\nI hope you're having a nice week!\n\nI wanted to reach out because I just came across the upcoming [event name] event in [city] on [date]. I'm a [profession] looking to learn from the industry leaders in [industry or field].\n\nI'm currently between jobs, which makes the admission price a barrier for me to attend. Knowing that, I would still love to be involved. Are there any opportunities to volunteer with the event?\n\nThanks for your time! I'm excited to find ways to bring value to this incredible event! I look forward to hearing from you!\n\n[Your name]\n[Job title]\n[LinkedIn URL]",
    },
  ],
  19: [
    {
      kind: 'prompt',
      id: 'story-ideas',
      label: 'Let your career project draft your story',
      hint: 'Paste it into a new chat inside your career project.',
      text: `Using my wins and my resume in this project, draft my biggest-success story in STAR format:
- Situation: set the scene in 2 sentences.
- Task: what I was responsible for.
- Action: what I did, not my team. Name the tools, the conversations, the decisions.
- Result: what happened, with a real number.

150 to 200 words, written the way I'd say it out loud. Ask me anything you need first.

Give me the final version under the heading "Day 19: Story 1, my biggest success" so I can save it to this project.

Then list 10 more stories from my notes I could tell in STAR format, each with the skill it shows and the interview questions it answers, and tell me which 3 to write up next.

Only use what's in this project. Never invent a number, a title or a result. If something is missing, ask me instead of guessing.`,
    },
    { kind: 'timer', id: 'star-timer', label: 'Say it out loud', seconds: 90 },
    {
      kind: 'story',
      id: 'star',
      fold: 'Or write it here, box by box',
      save: 'Day 19: Story 1, my biggest success',
      label: 'Your biggest-success story',
      target: { min: 150, max: 200, seconds: '60 to 90 seconds' },
      parts: [
        { title: 'Situation', hint: 'Set the scene in 2 sentences. Where were you? What was happening?' },
        { title: 'Task', hint: 'What was your specific responsibility?' },
        { title: 'Action', hint: 'What did YOU do? Not your team. Name the tools, the conversations, the decisions.' },
        { title: 'Result', hint: 'What happened? Use a number. A percentage. A before-and-after.' },
      ],
    },
  ],
  20: [
    {
      kind: 'prompt',
      id: 'tmay-prompt',
      label: 'Let your career project draft it',
      hint: 'Paste it into a new chat inside your career project. Then rewrite it in your own words.',
      text: `Using my resume and my notes in this project, write a 60-second "Tell me about yourself" answer, 110 to 150 words.

Three parts: who I am, what I've done (my top 2 or 3 wins, with their real numbers), and why I'm excited about the kind of role I'm going after.

Write it the way I'd say it out loud. Short sentences. No buzzwords.

When we're done, give me the final version under the heading "Day 20: Tell me about yourself" so I can save it to this project.

Only use what's in this project. Never invent a number, a title or a result. If something is missing, ask me instead of guessing.`,
    },
    { kind: 'timer', id: 'tmay-timer', label: 'Say it out loud', seconds: 60 },
    {
      kind: 'story',
      id: 'tmay',
      fold: 'Or write it here, part by part',
      save: 'Day 20: Tell me about yourself',
      label: 'Your "Tell me about yourself"',
      target: { min: 110, max: 150, seconds: 'under 60 seconds' },
      parts: [
        { title: 'Who you are', hint: 'Your title, your identity, what you do.' },
        { title: "What you've done", hint: 'Your top 2 or 3 achievements, with specific numbers.' },
        { title: 'Why this role', hint: "Why you're excited about this kind of work, at this kind of company." },
      ],
    },
  ],
  21: [
    {
      kind: 'prompt',
      id: 'gap-check',
      label: 'Let your career project find the gaps, and their objections',
      hint: 'Paste it into a new chat inside your career project.',
      attach: ['gaps', 'fit'],
      text: `Compare this job posting with my resume and notes in this project.

1. List every requirement, one per line. Mark each one HAVE (with the evidence from my resume), PARTLY (with what's close) or GAP.
2. Give me my match: requirements I have, divided by the total.
3. For every GAP and PARTLY, write a redirect I could say in an interview: "I don't have direct experience with X, but I DO have experience with Y, which is similar because Z." If there's no honest Y, say so instead of stretching.
4. Then give me the top 5 objections a hiring manager might have about me for this role, each with a short, honest answer I could give.

Give me the redirects and answers under the heading "Day 21: My redirects" so I can save them to this project.

Only use what's in this project. Never invent a number, a title or a result. If something is missing, ask me instead of guessing.

Job posting:
[Paste the job posting here]`,
    },
    {
      kind: 'snippets',
      id: 'redirect-examples',
      label: 'Two that work',
      copy: false,
      items: [
        {
          label: 'A tool you haven\'t used',
          text: "I haven't worked in that specific platform, but I spent three years managing our team's workflow in Asana and Monday.com. The core principles are the same: building automated workflows, tracking KPIs across departments, and training team members on adoption. When I transitioned from Asana to Monday.com, I was fully operational within two weeks. I'd expect a similar ramp-up.",
        },
        {
          label: "A budget you haven't owned",
          text: "I haven't owned a full P&L, but I've managed project budgets up to $500K and was responsible for forecasting and variance reporting. I understand the mechanics of revenue, cost management, and margin optimization.",
        },
      ],
    },
    {
      kind: 'gaps',
      id: 'gaps',
      fold: 'Or tick off the requirements here',
      label: 'Every requirement, ticked or answered',
      save: 'Day 21: My redirects',
      email: [
        'List the posting\'s requirements, one per line. Tick everything you can back up with real work.',
        'Your match: ticked ÷ total. 80% or more is a strong match. 50% to 79% is worth applying, with a plan for the gaps.',
        'For each gap: "I don\'t have direct experience with X, but I DO have experience with Y, which is similar because Z."',
      ],
    },
  ],
  22: [
    {
      kind: 'numbers',
      id: 'numbers',
      save: 'Day 22: My salary numbers',
      label: 'Find your three numbers',
      email: [
        'The low end of the market range (the 25th percentile) is your walk-away.',
        'The middle is your target: what you would be happy accepting.',
        'The high end (the 75th percentile) is your opening ask.',
        'Behind the door there is a lookup with 2026 ranges for 50 roles in Toronto, Vancouver, Calgary, Montreal and Ottawa.',
      ],
    },
    {
      kind: 'floor',
      id: 'floor',
      label: 'Your floor',
      save: 'Day 22: My salary floor',
      email: [
        'Add up a month of real costs: housing, utilities, transport, food, insurance, debt, childcare, savings and everything else. Times 12, plus a 15% buffer.',
        "That's what you need to take home. Before tax, the salary has to be higher.",
        "If your floor is above the market's low end, that's a mismatch. Better to know now than at the offer stage.",
      ],
    },
  ],
  23: [
    {
      kind: 'template',
      id: 'ask-script',
      save: 'Day 23: My salary ask',
      label: 'Your ask, word for word',
      text: "I've done some research on the market rate for this role, and based on my experience and the scope of this position, I was hoping we could get closer to [your target number]. I'm basing that on [data point 1] and [data point 2]. Is there flexibility there?",
    },
    { kind: 'timer', id: 'ask-timer', label: 'Say it out loud. Then stop talking.', seconds: 30 },
    {
      kind: 'gap',
      id: 'gap',
      label: 'What the gap is worth',
      email: [
        'A higher base compounds. Every raise after it builds on the bigger number.',
        'Example: $10,000 more, with 3% raises, adds up to about $53,000 over 5 years and about $115,000 over 10.',
      ],
    },
  ],
  24: [
    {
      kind: 'planner',
      id: 'planner',
      save: 'Day 24: My January plan',
      label: 'Your week of January 4',
      email: [
        'Your minimum for the week:',
        '5 to 10 outreach messages.',
        '2 to 3 tailored applications.',
        '1 to 2 informational chats.',
        '3 to 5 real LinkedIn comments.',
        'Give each one a day. Put it in your calendar with a time.',
        'Did the search math on day 4? Use the number of emails a week it gave you for outreach.',
      ],
    },
  ],
};

/** Every distinct [blank] in a template, in the order they appear. */
export function templateBlanks(text: string): string[] {
  const seen: string[] = [];
  for (const m of text.matchAll(/\[([^\]]+)\]/g)) {
    if (!seen.includes(m[1])) seen.push(m[1]);
  }
  return seen;
}
