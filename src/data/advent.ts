/**
 * ClearCareer Advent Calendar: 24 small job-search challenges, December 1 to 24.
 *
 * Every challenge comes from something ClearCareer already teaches (playbooks, free tools,
 * resource guides). Nothing links out: the calculator, prompt or template a challenge needs is
 * built into its door. Those live in src/data/advent-tools.ts, keyed by day.
 *
 * Copy rules: Izzy's voice, no em or en dashes, Canadian spelling, one micro-action per day.
 */

export type AdventIcon =
  | 'lantern' | 'bell' | 'star' | 'stocking' | 'gift' | 'mug'
  | 'candle' | 'mitten' | 'snowflake' | 'wreath' | 'candycane' | 'bauble'
  | 'holly' | 'toque' | 'letter' | 'gingerbread' | 'bow' | 'cabin'
  | 'cracker' | 'snowman' | 'snowglobe' | 'moon' | 'pudding' | 'tree';

export type AdventPillar =
  | 'Get clear'
  | 'Your numbers'
  | 'Resume'
  | 'LinkedIn'
  | 'Go direct'
  | 'Interviews'
  | 'Get paid'
  | 'Keep going';

export interface AdventChallenge {
  day: number;
  pillar: AdventPillar;
  title: string;
  minutes: number;
  intro: string;
  steps: string[];
  example?: { before: string; after: string };
  /** The one-line send-off. Short. */
  closer: string;
  icon: AdventIcon;
}

export const ADVENT_YEAR = 2026;
export const ADVENT_STORAGE = {
  unlocked: 'advent_2026_unlocked',
  opened: 'advent_2026_opened',
  done: 'advent_2026_done',
  /** What people type into the tools inside the doors. */
  work: 'advent_2026_work',
  /** Set by the door passcode: every door open, whatever the date. */
  master: 'advent_2026_master',
  /** Stars given to each door, { "9": 4 }. */
  ratings: 'advent_2026_ratings',
  /** A random id, so a changed rating replaces the old one. Never an email. */
  rater: 'advent_2026_rater',
} as const;
export const ADVENT_SOURCE = 'advent-2026';

export const adventChallenges: AdventChallenge[] = [
  {
    day: 1,
    pillar: 'Get clear',
    title: 'Set up your career project',
    minutes: 20,
    intro:
      "Every day this month you'll make something worth keeping. So first, let's give it a home: one Claude or ChatGPT project that remembers your whole search. Then we put the first thing in it, your career map.",
    steps: [
      'Open Claude or ChatGPT, find Projects in the sidebar, and start a new one. Call it My Job Search.',
      "Fill in the blanks below, copy the instructions, and paste them into the project's instructions.",
      "Upload your current resume to the project's files.",
      'Fill in your career map below: five columns, at least 3 things in each. First thing that comes to mind wins.',
      'Hit Copy for my project and add the map to your project.',
    ],
    closer: 'One project. One map. Everything this month builds on these two.',
    icon: 'lantern',
  },
  {
    day: 2,
    pillar: 'Get clear',
    title: 'Find your job titles and set alerts',
    minutes: 20,
    intro:
      "Searching one job title is like fishing with one hook. The job you want might be posted under a name you've never typed into a search bar. Today your career project finds those names, sets up your alerts, and writes a daily scout that brings you new postings already scored for fit.",
    steps: [
      "Copy the first prompt into a new chat inside your career project. It finds your titles and writes every alert search for you.",
      "Click each link. Your searches open already filled in, so all you do is switch on the alert.",
      "Then copy the second prompt into the same chat. It writes your daily job scout: a task that finds new postings every weekday morning and scores how well each one fits you, out of 100.",
      "Paste the scout into Scheduled in ChatGPT or Claude. Tick everything off below as you go.",
    ],
    closer: 'Three titles. Three alerts. Now the jobs come looking for you.',
    icon: 'bell',
  },
  {
    day: 3,
    pillar: 'Get clear',
    title: 'Build a list of 10 target companies',
    minutes: 15,
    intro:
      'Target companies beat target jobs. Pick the companies first and you stop competing with everyone else on the job boards.',
    steps: [
      "Copy the prompt below into a new chat inside your career project. It knows your map and your day 2 titles, so the list fits what you actually want.",
      "Reply with the numbers of the 10 that get you excited. Hiring right now or not, doesn't matter.",
      "Save what it gives you to your career project. Tomorrow they go in a spreadsheet.",
    ],
    closer: "Ten companies. That's more leads than a month of scrolling job boards.",
    icon: 'star',
  },
  {
    day: 4,
    pillar: 'Keep going',
    title: 'Do your search math',
    minutes: 10,
    intro:
      "Most people never look at their own numbers. Let's look at yours, honestly and without judgment. If they're rough, that's the system talking, not you.",
    steps: [
      'Enter your numbers so far: applications sent, real replies, interviews and offers. Best guesses are fine.',
      'Pick when you want to be starting your next role, and how many real conversations you want before then.',
      'Compare the two routes: applications at your reply rate, or direct emails to people.',
      'Copy your numbers into your career project. On day 24 they set your January plan.',
    ],
    closer: 'Same goal. Very different weeks. Tomorrow we look at what each week costs.',
    icon: 'stocking',
  },
  {
    day: 5,
    pillar: 'Get clear',
    title: 'Do the one-month math',
    minutes: 10,
    intro:
      "Here's a number most people never look at: what one more month of searching costs you.",
    steps: [
      'Type your target salary into the calculator below.',
      "Look at the monthly number. At $100K, that's $8,333.",
      'Write it on a sticky note and stick it to your monitor.',
      'Want the full picture? Open the runway section and add your savings and monthly spending. It never leaves your device.',
    ],
    closer: 'That number is why 15 minutes a day is worth it this month.',
    icon: 'gift',
  },
  {
    day: 6,
    pillar: 'Your numbers',
    title: 'Put numbers on the wins you brush off',
    minutes: 15,
    intro:
      'You\'ve done more than your resume says. Most people wave off their best work with "that was my job." Today we catch five of those wins, then put a number on each one you could defend in any interview.',
    steps: [
      "Copy the prompt below into a new chat inside your career project. It reads your resume and picks out 5 wins you're underselling.",
      "Answer its quick questions with your best guesses. It does the math and rounds down, so every number is one you can defend.",
      "Save what it gives you to your career project.",
    ],
    closer: "The number was always there. You just hadn't done the math. Next week it goes on your resume.",
    icon: 'mug',
  },
  {
    day: 7,
    pillar: 'Resume',
    title: 'Audit every bullet on your resume',
    minutes: 15,
    intro:
      'Your resume is an ad, not a biography. Today we find out how much of yours is selling. Every bullet gets the same five checks recruiters run in their heads.',
    steps: [
      "Copy the prompt below into a new chat inside your career project. It audits every bullet on the resume you uploaded on day 1.",
      "Read the report: how many bullets have a number, which ones start weak, and your three lowest.",
      "No fixing yet. Save what it gives you to your career project. Tomorrow we fix the worst one.",
    ],
    closer: 'No rewriting today. Just the truth. Tomorrow we fix the worst one.',
    icon: 'candle',
  },
  {
    day: 8,
    pillar: 'Resume',
    title: 'Rewrite one bullet with the XYZ formula',
    minutes: 15,
    intro: "One bullet. That's the whole job today.",
    steps: [
      "Copy the prompt below into a new chat inside your career project. It picks your weakest bullet from yesterday's audit.",
      "Answer its five quick questions: How many? How fast? How much money? How big? How did you compare?",
      "Pick the rewrite that sounds like you, put it on your resume, and save it to your career project.",
    ],
    closer: 'One bullet. One number. Start there.',
    icon: 'mitten',
  },
  {
    day: 9,
    pillar: 'Resume',
    title: 'Score a job before you apply',
    minutes: 15,
    intro:
      'Applying to everything that looks close is how good people burn out. So before you spend an hour on an application, we score the posting. Six quick calls, one score out of 100, one honest call.',
    steps: [
      "Paste one real posting you're thinking about into the box below.",
      'Score the six parts, 0 to 2 each. Stuck between two? Pick the lower one.',
      'Read the call: 75 or more, apply this week. 50 to 74, consider it. Under 50, let it go without guilt.',
      'Check the keywords. The ones missing from your resume are what we add this week.',
      'Copy the score and keywords into your career project.',
    ],
    closer: "Fewer applications. Better ones. That's the whole game.",
    icon: 'snowflake',
  },
  {
    day: 10,
    pillar: 'Resume',
    title: 'Build your summary in six pieces',
    minutes: 15,
    intro:
      'The top third of your resume gets 80% of the attention. Your summary lives there, so it has to earn the spot. Six pieces, three sentences.',
    steps: [
      "Copy the prompt below into a new chat inside your career project. It writes 3 versions from your resume, your wins and the posting you scored.",
      "Pick the one that sounds most like you. Read it out loud and change any word you'd never say.",
      "Paste it at the top of your resume and into your LinkedIn About.",
      "Save what it gives you to your career project.",
    ],
    closer: "Six pieces. Three sentences. That's the ad.",
    icon: 'wreath',
  },
  {
    day: 11,
    pillar: 'LinkedIn',
    title: 'Pick a headline that gets you found',
    minutes: 15,
    intro: "Your LinkedIn headline isn't a job title. It's a billboard.",
    steps: [
      "Copy the prompt below into a new chat inside your career project. It writes 5 headlines with the words recruiters search for.",
      "Pick one. Cut any word that isn't true for you.",
      "Publish it on LinkedIn, and save it to your career project.",
      "Run the search test: type your target title into LinkedIn search and see who shows up.",
    ],
    closer: 'One headline, rewritten today. More recruiters find you tomorrow.',
    icon: 'candycane',
  },
  {
    day: 12,
    pillar: 'Go direct',
    title: 'Find the person and their email',
    minutes: 15,
    intro:
      'An email to a real person beats an application into the void. But first you need the right person, and their address. Today we find both for one company on your list.',
    steps: [
      'Pick one company from your list. Type the job title of the person you want to reach.',
      'Copy the search, paste it into LinkedIn, choose People, then filter by Current company.',
      "Found them? Type their name and the company's website below to get the six likely addresses.",
      'Check your best guess before you send anything. The tips are below.',
      'Save the name and address to your career project. Tuesday, you email them.',
    ],
    closer: "One person. One good address. That's a door most applicants never knock on.",
    icon: 'bauble',
  },
  {
    day: 13,
    pillar: 'LinkedIn',
    title: 'Get found in 15 minutes',
    minutes: 15,
    intro:
      'Two quick jobs that change how often recruiters find you: a profile photo and the Open to Work setting. Do them once and they keep working all month.',
    steps: [
      'Grab your phone and find a window. Work through the photo steps below and upload the winner.',
      'Then follow the Open to Work clicks. Employed and keeping it quiet? Choose "Recruiters only."',
    ],
    closer: 'Visibility creates opportunity. Silence never will.',
    icon: 'holly',
  },
  {
    day: 14,
    pillar: 'LinkedIn',
    title: 'Leave 5 real comments',
    minutes: 15,
    intro:
      "Before we send a single message this week, let's warm things up. People reply to names they recognise.",
    steps: [
      'Find 5 people at your target companies who post on LinkedIn. Follow them.',
      "Leave one comment on each person's latest post. The starters below will get you going.",
      'Make it a real one: add your take, share an experience, or ask a specific question. "Great post!" doesn\'t count.',
      'Tick them off as you go.',
    ],
    closer: "Five comments. Fifteen minutes. Now you're a familiar name.",
    icon: 'toque',
  },
  {
    day: 15,
    pillar: 'Go direct',
    title: "Send 3 emails that aren't applications",
    minutes: 15,
    intro:
      'Blake sent 200+ applications and got nowhere. Then he sent 27 emails and got 13 replies. Today we send your first 3.',
    steps: [
      "Pick 3 companies from your list. Find one person on or near the team you'd join.",
      "Copy the prompt below into your career project. It asks you two quick things about each person and writes the email.",
      "Read it out loud, change anything that isn't you, and send it. Then the next one.",
      "Not ready to pitch someone you don't know? Send one small question instead. It's below.",
    ],
    closer: "Three emails. That's it. You'd be surprised what comes back.",
    icon: 'letter',
  },
  {
    day: 16,
    pillar: 'Keep going',
    title: "Ask 3 people what you're good at",
    minutes: 10,
    intro: 'Job searching does a number on your confidence. So today we collect evidence.',
    steps: [
      "Pick 3 people who've worked with you. A former boss, a teammate, a client.",
      "Copy the text below and send it to each one.",
      "Paste each reply into your career project as it comes in. On a rough day, ask it to read them back to you.",
      "Once the replies are in, run the prompt below to find the pattern.",
    ],
    closer: "Read the replies twice. They see what you've stopped noticing.",
    icon: 'gingerbread',
  },
  {
    day: 17,
    pillar: 'Go direct',
    title: 'Send 3 holiday hellos',
    minutes: 15,
    intro:
      'December is the easiest month of the year to reconnect. Nobody questions a holiday hello. So we give first and ask for nothing.',
    steps: [
      "Pick 3 past colleagues or managers you haven't talked to in a while.",
      'Choose one of the three notes below for each person and fill in the details.',
      'No ask. No resume. No "by the way, I\'m looking."',
    ],
    closer: 'Three seeds planted. January-you says thanks.',
    icon: 'bow',
  },
  {
    day: 18,
    pillar: 'Go direct',
    title: 'Find one January event',
    minutes: 15,
    intro:
      "I've walked into conferences for free by sending one short email asking to volunteer. Let's line one up for the new year.",
    steps: [
      "Copy the prompt below into a new chat inside your career project. It finds events for January and February, and drafts a volunteer email for your top pick.",
      "Check the event's website. AI tools sometimes get dates wrong.",
      "Ticket costs money? Send the volunteer email to the organizer.",
      "Put the event in your calendar, and save the email to your career project. You'll use it again.",
    ],
    closer: 'One event. One email. Start there.',
    icon: 'cabin',
  },
  {
    day: 19,
    pillar: 'Interviews',
    title: 'Draft your biggest-success story',
    minutes: 10,
    intro:
      'Four stories cover most behavioural interview questions. Today we draft the first one: your biggest professional win.',
    steps: [
      "Copy the prompt below into a new chat inside your career project. It drafts your biggest-success story from your wins.",
      "Start the 90-second timer and say it out loud. Ran over? Trim it.",
      "Save what it gives you to your career project. This is story 1 of your interview library.",
    ],
    closer: "Ten minutes, and you're more ready than most people walking into interviews this week.",
    icon: 'cracker',
  },
  {
    day: 20,
    pillar: 'Interviews',
    title: 'Nail "Tell me about yourself" in 60 seconds',
    minutes: 10,
    intro:
      "Nearly every interview opens with this one, so it's the answer most worth rehearsing. Three parts, under a minute.",
    steps: [
      "Copy the prompt below into a new chat inside your career project. It drafts your answer from your resume and your wins.",
      "Start the 60-second timer and say it out loud. Do it 3 times. Record the last one on your phone.",
      "Change any line you wouldn't say, and save the final version to your career project.",
    ],
    closer: 'It should sound like you talking, not you reading.',
    icon: 'snowman',
  },
  {
    day: 21,
    pillar: 'Interviews',
    title: 'Know their objections before they do',
    minutes: 15,
    intro:
      'Every posting has a few lines that make your stomach drop. "Aah crap, I don\'t have that." Today we find every one of them and write the honest answer before anyone asks.',
    steps: [
      "Copy the prompt below into a new chat inside your career project. It brings the posting you scored on day 9. New posting? Paste it after the prompt.",
      "Read your match, the redirect for every gap, and their top 5 objections.",
      "Say each redirect out loud once.",
      "Save what it gives you to your career project.",
    ],
    closer: 'Honest, specific, and ready before they ask.',
    icon: 'snowglobe',
  },
  {
    day: 22,
    pillar: 'Get paid',
    title: 'Find your three numbers',
    minutes: 15,
    intro:
      'Always negotiate. The first offer is never the final offer. But you need your numbers before the call, not during it.',
    steps: [
      'Find your role, level and city in the salary lookup below.',
      'Want a second opinion? Check Glassdoor or Payscale, then adjust the numbers.',
      'Low end is your walk-away. Middle is your target. High end is your opening ask.',
      'Put all three on a sticky note, and copy them into your career project.',
      "Then fill in a month of real costs to find your floor. If it sits above the market's low end, better to know now.",
    ],
    closer: 'Three numbers. One sticky note. Now you know what yes looks like.',
    icon: 'moon',
  },
  {
    day: 23,
    pillar: 'Get paid',
    title: 'Say your ask out loud',
    minutes: 10,
    intro:
      'Knowing your number and saying your number are two different skills. Most people have never said theirs out loud.',
    steps: [
      'Put your number and two data points into the script below.',
      'Start the 30-second timer and say it out loud. Do it 3 times.',
      'Then practise the hardest part: stop talking.',
      'Save your filled-in script to your career project.',
      'Put the offer and your ask into the calculator to see what the gap adds up to.',
    ],
    closer: 'No apologies. State the number. Ask the question. Let the silence do the work.',
    icon: 'pudding',
  },
  {
    day: 24,
    pillar: 'Keep going',
    title: 'Plan your first week of January',
    minutes: 15,
    intro:
      "Last door. You've got a map, a target list, real numbers on your resume, a sharper LinkedIn and messages out in the world. Let's make sure January-you picks it right back up.",
    steps: [
      'Use the planner below to set your minimum for the week of January 4. If you did day 4, your outreach number is already in.',
      'Give each item a day.',
      'Copy the plan into your career project, then put each block in your calendar with a time.',
      'Then close the laptop. Go be with your people.',
    ],
    closer: 'Consistent beats ambitious. Happy holidays, friend.',
    icon: 'tree',
  },
];

/** The date a door unlocks, written for humans: "December 12". */
export function adventDateLabel(day: number): string {
  return `December ${day}`;
}

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** Weekday of December `day` in the calendar's year. Date maths in UTC, so no time zone drift. */
export function adventWeekday(day: number): string {
  return WEEKDAYS[new Date(Date.UTC(ADVENT_YEAR, 11, day)).getUTCDay()];
}

/**
 * How many doors are unlocked right now: 0 before December 1, 24 from Christmas Eve onward.
 * Doors turn over at midnight Toronto time, wherever the visitor is.
 */
export function adventUnlockedThrough(now: Date = new Date()): number {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Toronto',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  }).formatToParts(now);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  const year = get('year');
  const month = get('month');
  const day = get('day');
  if (year < ADVENT_YEAR) return 0;
  if (year > ADVENT_YEAR) return 24;
  if (month < 12) return 0;
  return Math.min(day, 24);
}

/* ── What you leave with ──────────────────────────────────────────────── */

export interface AdventOutcome {
  title: string;
  /** The doors that build it. The card's icon is the first door's. */
  days: number[];
  body: string;
}

/** What someone has by Christmas Eve, for the landing page. Day 24 gets its own line after these. */
export const ADVENT_OUTCOMES: AdventOutcome[] = [
  { title: 'A career project that knows you', days: [1], body: 'Your resume and every answer in one AI project.' },
  { title: 'Your numbers', days: [4, 5, 6, 22], body: 'Wins with real numbers, your reply rate and your salary floor.' },
  { title: 'A sharper resume', days: [7, 8, 10], body: 'Every bullet scored, the weakest rewritten, a new summary.' },
  { title: 'Jobs worth applying to', days: [2, 9, 21], body: 'Alerts for the titles you missed, and an apply-or-skip call in 15 minutes.' },
  { title: 'Conversations started', days: [3, 11, 12, 13, 14, 15, 16, 17, 18], body: '10 target companies, the right people, 3 emails sent.' },
  { title: 'Interview answers', days: [19, 20, 23], body: 'Your best story and your salary ask, said out loud.' },
];

export const ADVENT_FINALE_OUTCOME = 'Plus your first week of January, planned.';

/** "Day 1", "Days 2, 4, 5 and 22", "Days 3 and 11 to 18". Runs of three or more collapse. */
export function adventDayList(days: number[]): string {
  const sorted = [...days].sort((a, b) => a - b);
  const parts: string[] = [];
  for (let i = 0; i < sorted.length; ) {
    let j = i;
    while (j + 1 < sorted.length && sorted[j + 1] === sorted[j] + 1) j++;
    if (j - i >= 2) parts.push(`${sorted[i]} to ${sorted[j]}`);
    else for (let k = i; k <= j; k++) parts.push(String(sorted[k]));
    i = j + 1;
  }
  if (sorted.length === 1) return `Day ${parts[0]}`;
  const last = parts.pop();
  return `Days ${parts.join(', ')} and ${last}`;
}

/** The time the whole month takes, from the doors themselves. */
export function adventTime(): { min: number; max: number; hours: string } {
  const minutes = adventChallenges.map((c) => c.minutes);
  const total = minutes.reduce((a, b) => a + b, 0);
  const halves = Math.round(total / 30);
  const hours = `${Math.floor(halves / 2)}${halves % 2 ? '½' : ''}`;
  return { min: Math.min(...minutes), max: Math.max(...minutes), hours };
}
