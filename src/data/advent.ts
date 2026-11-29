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
    title: 'Run the "If You Weren\'t There" test',
    minutes: 15,
    intro:
      'You\'ve done more than your resume says. Most people wave off their best work with "that was my job."',
    steps: [
      'In the boxes below, write down 5 things from your last role you\'d call "not a big deal."',
      "For each one, ask: what would have happened if I wasn't there?",
      'Write the answer in one line. Lost revenue, missed deadlines, unhappy clients, a mess someone else had to clean up.',
      'Hit Copy for my project and add all five to your career project.',
    ],
    closer: "The gap between with you and without you is your value. We put numbers on it next week.",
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
    title: 'Set up your pipeline tracker',
    minutes: 10,
    intro: "Let's run this search like a paid project. And every project has a tracker.",
    steps: [
      'Open a new Google Sheet.',
      'Copy the seven column headings below and paste them into row 1.',
      "Add 5 companies from yesterday's list.",
      'Give each one a Next Action. Small is fine: "find one person on the marketing team."',
    ],
    closer: 'Five companies. One spreadsheet. Ten minutes.',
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
    title: 'Do the highlighter test',
    minutes: 10,
    intro: 'Your resume is an ad, not a biography. And good ads have numbers in them.',
    steps: [
      'Paste your resume bullets into the box below.',
      'Every number lights up: dollars, percentages, headcounts, timelines.',
      'Look at how many bullets have nothing highlighted.',
      'Pick the 3 you most want to fix this week.',
    ],
    closer: "No rewriting today. We're only counting. Tomorrow we fix the first one.",
    icon: 'candle',
  },
  {
    day: 8,
    pillar: 'Resume',
    title: 'Rewrite one bullet with the XYZ formula',
    minutes: 15,
    intro: "One bullet. That's the whole job today.",
    steps: [
      'Pick a bullet that starts with "Responsible for" or "Managed."',
      'Ask five questions: How many? How fast? How much money? How big? How did I compare?',
      'Fill in X, Y and Z below: what you achieved, how it was measured, what you did.',
      'Check the score. Fix whatever shows a miss.',
      'When it scores 5 of 5, copy it into your career project.',
    ],
    closer: 'One bullet. One number. Start there.',
    icon: 'mitten',
  },
  {
    day: 9,
    pillar: 'Your numbers',
    title: 'Give every percentage its raw numbers',
    minutes: 10,
    intro:
      '"Increased sales by 30%" tells me nothing. 30% of what? My client David did the math on a bullet like that and found $67 million hiding in it.',
    steps: [
      'Search your resume for the % sign.',
      'For each one, type the before and after numbers into the calculator below.',
      'Copy the sentence into your bullet, then save the finished bullet to your career project.',
      "Don't have the exact figure? Estimate, then use the low end so you're comfortable defending it.",
    ],
    example: {
      before: 'Increased Listerine Go Tab sales by 30%.',
      after:
        'Boosted Listerine Go Tab sales by 50%, driving $67 million in additional revenue and 200K units sold, through a guerrilla sampling campaign across 74 events in Toronto and Montreal.',
    },
    closer: "The big number was always there. David hadn't done the math yet. Your turn.",
    icon: 'snowflake',
  },
  {
    day: 10,
    pillar: 'Resume',
    title: 'Check your summary against the 6 elements',
    minutes: 15,
    intro:
      'The top third of your resume gets 80% of the attention. Your summary lives there, so it has to earn the spot.',
    steps: [
      'Read your professional summary out loud.',
      'Tick off each of the 6 elements below that you can find in it.',
      'Add one missing piece today. The hook achievement is the best place to start.',
      'Write the updated summary in the box below and copy it into your career project.',
    ],
    closer: 'Six boxes. Tick one more than you had this morning.',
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
      'Read each one out loud. Would a recruiter searching for your target role find it?',
      'Copy the best one, publish it, and save it to your career project.',
      'Run the search test: type your target title into LinkedIn search and see who shows up.',
    ],
    closer: 'One headline, rewritten today. More recruiters find you tomorrow.',
    icon: 'candycane',
  },
  {
    day: 12,
    pillar: 'LinkedIn',
    title: 'Take a new profile photo in 10 minutes',
    minutes: 10,
    intro: 'No photographer needed. A window and your phone will do it.',
    steps: [
      'Grab your phone and find a window.',
      'Work through the five steps below. Tick each one off.',
      'Upload the winner to LinkedIn.',
    ],
    closer: "Ten minutes. That's it.",
    icon: 'bauble',
  },
  {
    day: 13,
    pillar: 'LinkedIn',
    title: 'Turn on Open to Work',
    minutes: 5,
    intro:
      "If people don't know you're looking, they can't help you. And yes, the quiet version counts.",
    steps: [
      'Follow the six clicks below.',
      'Employed and keeping it quiet? Choose "Recruiters only."',
      'Actively searching? Use both: the recruiter signal and a post saying what you want next.',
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
    title: 'Write one redirect',
    minutes: 10,
    intro:
      'Every posting has that one requirement where you think "aah crap, I don\'t have that." Here\'s what we say when it comes up.',
    steps: [
      "Open a posting you like. Find one requirement you don't have.",
      'Fill in X, Y and Z below.',
      'Say it out loud twice.',
      'Save it to your career project.',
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
      'Use the planner below to set your minimum for the week of January 4.',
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
