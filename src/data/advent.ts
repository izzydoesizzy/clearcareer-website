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
    pillar: 'Your numbers',
    title: 'Put numbers on the wins you brush off',
    minutes: 15,
    intro:
      'You\'ve done more than your resume says. Most people wave off their best work with "that was my job." Today we catch five of those wins, then put a number on each one you could defend in any interview.',
    steps: [
      'Write down 5 things from your last role you\'d call "not a big deal." For each, ask: what would have happened if I wasn\'t there?',
      'Run each one through the Impact Calculator below. Pick the kind of win and fill in your best estimates.',
      "Use the rounded-down number. It's the one you can say with a straight face.",
      'Hit Copy for my project and add your numbers to your career project.',
    ],
    closer: "The number was always there. You just hadn't done the math. Next week it goes on your resume.",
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
      'Fill in your title and industry below, then copy the prompt.',
      'Paste it into a new chat inside your career project. It can see your map, so the list fits what you actually want.',
      "Pick the 10 that get you excited. Hiring right now or not, doesn't matter.",
      'Put your 10 in the box below and copy them into your project. Tomorrow they go in a spreadsheet.',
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
    pillar: 'Keep going',
    title: "Ask 3 people what you're good at",
    minutes: 10,
    intro: 'Job searching does a number on your confidence. So today we collect evidence.',
    steps: [
      "Pick 3 people who've worked with you. A former boss, a teammate, a client.",
      'Copy the text below and send it to each one.',
      'Paste every reply into the Evidence note below.',
      'Copy them into your career project. On a rough day, ask it to read them back to you.',
    ],
    closer: "Read the replies twice. They see what you've stopped noticing.",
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
      'Paste all your resume bullets into the box below, one per line.',
      'Read your report: how many have a number, how many start weak, your average score.',
      "Look at your three lowest-scoring bullets. Those are tomorrow's job.",
      'Copy the report into your career project.',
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
      "Start with one of your lowest-scoring bullets from yesterday. If you did day 7, they're waiting below.",
      'Ask five questions: How many? How fast? How much money? How big? How did I compare?',
      'Fill in X, Y and Z below: what you achieved, how it was measured, what you did.',
      'Check the score. Fix whatever shows a miss.',
      'Got a percentage in there? Use the raw numbers helper to show what it was out of.',
      'When it scores 5 of 5, copy it into your career project.',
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
      'Applying to everything that looks close is how good people burn out. So before you spend an hour on an application, we score the posting. Six parts, 12 points, one honest call.',
    steps: [
      "Paste one real posting you're thinking about into the box below.",
      'Score the six parts, 0 to 2 each. Stuck between two? Pick the lower one.',
      'Read the call: 9 to 12, apply this week. 6 to 8, consider it. Under 6, let it go without guilt.',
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
      'Fill in the six pieces below. Your keywords from day 9 and your numbers from day 2 are there to pick from.',
      "Read the summary it builds out loud. Fix anything that doesn't sound like you.",
      'Paste it at the top of your resume and into your LinkedIn About.',
      'Copy it into your career project.',
    ],
    closer: "Six pieces. Three sentences. That's the ad.",
    icon: 'wreath',
  },
  {
    day: 11,
    pillar: 'LinkedIn',
    title: 'Write 3 headlines, keep 1',
    minutes: 15,
    intro: "Your LinkedIn headline isn't a job title. It's a billboard.",
    steps: [
      'Write 3 versions in the builder below.',
      'Check which of your day 9 keywords made it in. Recruiters search for those exact words.',
      'Copy the best one, publish it, and save it to your career project.',
      'Run the search test: type your target title into LinkedIn search and see who shows up.',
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
      "Search your target title on LinkedIn and see who shows up. That's who you're up against for attention.",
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
      'Fill in the email below: something specific you noticed, one thing you accomplished, a 15-minute ask.',
      'Keep it under 100 words. The counter will tell you.',
      'Copy it, send it, and do it twice more. Save the version you like best to your career project.',
    ],
    closer: "Three emails. That's it. You'd be surprised what comes back.",
    icon: 'letter',
  },
  {
    day: 16,
    pillar: 'Go direct',
    title: 'Send one micro-ask',
    minutes: 10,
    intro:
      'Asking for a job is a big ask. Asking one good question is a small one, and small asks get answered.',
    steps: [
      "Pick one person doing work you'd love to do.",
      'Fill in the message below. One question they can answer in a line or two.',
      "Send it. Don't wait until your profile is perfect.",
      'When they reply, close the loop. That message is below too.',
      'Save your micro-ask to your career project for next time.',
    ],
    closer: 'One question. One real connection.',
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
      'Copy the first prompt below into an AI assistant to find events in your field for January or February.',
      "Pick one. Look up the speakers and choose 2 people you'd want to meet.",
      'Ticket costs money? Fill in the volunteer email below and send it to the organizer.',
      "Put the event in your calendar, and save the volunteer email to your career project. You'll use it again.",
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
      'Fill in the four boxes below: Situation, Task, Action, Result.',
      'Put a number in the Result.',
      'Start the 90-second timer and say it out loud.',
      'Ran over? Trim it. Aim for 150 to 200 words.',
      'Copy it into your career project. This is story 1 of your interview library.',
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
      'Fill in the three parts below.',
      'Start the 60-second timer and say it out loud.',
      'Do it 3 times. Record the last one on your phone.',
      'Save the final version to your career project.',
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
      'Use the posting from day 9, or paste a new one. Each requirement gets its own line.',
      'Tick everything you can back up with real work. Your match score updates as you go.',
      'For each gap, fill in Y and Z to finish the redirect.',
      'Run the objections prompt in your career project. It knows your resume, so the answers are yours.',
      'Copy your redirects into your career project.',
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
  {
    title: 'A career project that knows you',
    days: [1],
    body: 'A Claude or ChatGPT project that holds your resume and everything you build this month, plus prompts that check your work against your own resume. Ask it for a cover letter in March and it already knows your wins.',
  },
  {
    title: 'Your numbers, worked out',
    days: [2, 4, 5, 22],
    body: "Five wins with numbers you can defend. Your reply rate against the 8.5% average. What one more month of searching costs you. Your salary target, and the floor you won't go under.",
  },
  {
    title: 'A resume that earns the call',
    days: [7, 8, 10],
    body: 'Every bullet scored, your weakest rewritten with real numbers, and a summary that says who you are in three sentences.',
  },
  {
    title: 'A filter for which jobs are worth it',
    days: [9, 21],
    body: 'The Fit Score: apply, consider or skip, in 15 minutes. Every gap spotted, with an honest answer ready before the interview.',
  },
  {
    title: 'Conversations already started',
    days: [3, 11, 12, 13, 14, 15, 16, 17, 18],
    body: "10 target companies, a headline with the right keywords, the right person and their email, 3 emails that aren't applications, and one January event on your calendar.",
  },
  {
    title: "Interview answers you've said out loud",
    days: [6, 19, 20, 23],
    body: 'What three people say you\'re best at, your biggest-success story, a 60-second "Tell me about yourself", and your salary ask, practised until it doesn\'t feel weird.',
  },
];

export const ADVENT_FINALE_OUTCOME = 'And on Christmas Eve: your first week of January, planned day by day from your own numbers.';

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
