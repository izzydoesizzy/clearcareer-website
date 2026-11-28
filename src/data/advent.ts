/**
 * ClearCareer Advent Calendar: 24 small job-search challenges, December 1 to 24.
 *
 * Every challenge comes from something ClearCareer already teaches (blog playbooks, free tools,
 * resource guides). Links point only at pages that are live on the site. Most blog posts are
 * still drafts, so each challenge has to stand on its own inside the door.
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
  link?: { label: string; href: string };
  icon: AdventIcon;
}

export const ADVENT_YEAR = 2026;
export const ADVENT_STORAGE = {
  unlocked: 'advent_2026_unlocked',
  opened: 'advent_2026_opened',
  done: 'advent_2026_done',
} as const;
export const ADVENT_SOURCE = 'advent-2026';

export const adventChallenges: AdventChallenge[] = [
  {
    day: 1,
    pillar: 'Get clear',
    title: 'Draw your 5-column career map',
    minutes: 15,
    intro:
      "Most job searches stall because the target is fuzzy. Let's fix that on one sheet of paper before we touch a resume.",
    steps: [
      'Grab a sheet of paper and draw five columns: Must Haves, Types of Work, Companies and Industries, What I Want to Learn, Dealbreakers.',
      'Write at least 3 things in each column. First thing that comes to mind wins.',
      'Take a photo and email it to yourself.',
      'Next job posting you see, check it against the map before you spend a minute applying.',
    ],
    closer: "One map. Five columns. That's your starting point.",
    icon: 'lantern',
  },
  {
    day: 2,
    pillar: 'Get clear',
    title: 'Do the one-month math',
    minutes: 10,
    intro:
      "Here's a number most people never look at: what one more month of searching costs you.",
    steps: [
      'Write down your target salary.',
      "Divide it by 12. At $100K, that's $8,333 a month.",
      'Plug your numbers into the Opportunity Cost Calculator to see it by week and by day.',
      'Write the monthly number on a sticky note and stick it to your monitor.',
    ],
    closer: "That number is why 15 minutes a day is worth it this month.",
    link: { label: 'Open the Opportunity Cost Calculator', href: '/free-tools/opportunity-cost-calculator' },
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
      'Open ChatGPT or Claude and type: "I\'m looking for a new role as a [your title] in [your industry]. Create a prospective company list with company name, URL, brief description, and location."',
      'Paste the results into a Google Sheet and add a checkbox column.',
      "Check off the 10 that get you excited. Hiring right now or not, doesn't matter.",
    ],
    closer: "Ten companies. That's more leads than a month of scrolling job boards.",
    link: { label: 'Browse 194 Canadian remote and hybrid companies', href: '/resources/canadian-remote-companies' },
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
      'Add seven columns: Company, Role, Contact, Status, Next Action, Date, Notes.',
      "Add 5 companies from yesterday's list.",
      'Give each one a Next Action. Small is fine: "find one person on the marketing team."',
    ],
    closer: 'Five companies. One spreadsheet. Ten minutes.',
    icon: 'stocking',
  },
  {
    day: 5,
    pillar: 'Your numbers',
    title: 'Run the "If You Weren\'t There" test',
    minutes: 15,
    intro:
      'You\'ve done more than your resume says. Most people wave off their best work with "that was my job."',
    steps: [
      'Write down 5 things from your last role you\'d call "not a big deal."',
      "For each one, ask: what would have happened if I wasn't there?",
      'Write the answer in one line. Lost revenue, missed deadlines, unhappy clients, a mess someone else had to clean up.',
      'Star the one that surprises you most.',
    ],
    closer: "The gap between with you and without you is your value. We put numbers on it next week.",
    link: { label: 'Read the Achievement Mining playbook', href: '/blog/achievement-mining-how-to-quantify-your-resume-bullets' },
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
      'Text each one: "Quick favour. I\'m updating my resume. What\'s one thing you think I\'m great at?"',
      'Save every reply in a note called Evidence.',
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
      'Open your resume. Print it if you can.',
      'Highlight every number: dollars, percentages, headcounts, timelines.',
      'Count the bullets with zero highlights.',
      'Circle the 3 you most want to fix this week.',
    ],
    closer: "No rewriting today. We're only counting. Tomorrow we fix the first one.",
    link: { label: 'See 1,600+ quantified bullets for 80+ job titles', href: '/resources/quantified-achievements' },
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
      'Rewrite it: Achieved X, as measured by Y, by doing Z.',
      'Paste it into the Resume Bullet Scorer and see how it lands.',
    ],
    example: {
      before: 'Detail-oriented.',
      after:
        'Achieved $1.5M in cost savings over 2 years by identifying and correcting price discrepancies for over 350 SKUs.',
    },
    closer: 'One bullet. One number. Start there.',
    link: { label: 'Score your bullet for free', href: '/free-tools/resume-bullet-scorer' },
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
      'Beside each one, add the raw numbers: "Increased by 40%, from 50,000 to 70,000."',
      "Don't have the exact figure? Estimate, then use the low end so you're comfortable defending it.",
    ],
    example: {
      before: 'Increased Listerine Go Tab sales by 30%.',
      after:
        'Boosted Listerine Go Tab sales by 50%, driving $67 million in additional revenue and 200K units sold, through a guerrilla sampling campaign across 74 events in Toronto and Montreal.',
    },
    closer: "The big number was always there. David hadn't done the math yet. Your turn.",
    link: { label: 'Read Make It Count', href: '/blog/make-it-count-quantify-your-career-impact' },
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
      'Check for 6 things: job title, years of experience, industry, 2 to 3 in-demand skills, one hook achievement with a number, and social proof.',
      "Count what's missing.",
      'Add one missing piece today. The hook achievement is the best place to start.',
    ],
    closer: 'Six boxes. Tick one more than you had this morning.',
    link: { label: 'Read Your Resume Is an Ad, Not a Biography', href: '/blog/resume-is-an-ad-not-a-biography' },
    icon: 'wreath',
  },
  {
    day: 11,
    pillar: 'LinkedIn',
    title: 'Write 3 headlines, keep 1',
    minutes: 15,
    intro: "Your LinkedIn headline isn't a job title. It's a billboard.",
    steps: [
      'Write 3 versions with this formula: Target Role + Key Skills + Who You Help.',
      'Read each one out loud. Would a recruiter searching for your target role find it?',
      'Pick one and publish it.',
      'Run the search test: type your target title into LinkedIn search and see who shows up.',
    ],
    closer: 'One headline, rewritten today. More recruiters find you tomorrow.',
    link: { label: 'Read the full LinkedIn profile audit', href: '/blog/linkedin-profile-optimization-the-full-audit' },
    icon: 'candycane',
  },
  {
    day: 12,
    pillar: 'LinkedIn',
    title: 'Take a new profile photo in 10 minutes',
    minutes: 10,
    intro: 'No photographer needed. A window and your phone will do it.',
    steps: [
      'Stand facing a window. Daylight on your face, plain wall behind you.',
      'Prop up your phone or hand it to someone. Take 20 shots. Smile in most of them.',
      'Pick the best one and upload it to LinkedIn.',
    ],
    closer: "Ten minutes. That's it.",
    link: { label: 'Get the DIY headshot guide', href: '/resources/linkedin-headshot-guide' },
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
      'Go to your LinkedIn profile and click "Open to."',
      'Choose "Finding a new job" and add your target titles.',
      'Pick who sees it. Employed and keeping it quiet? Choose recruiters only.',
      "Bonus: put up a fresh banner while you're in there.",
    ],
    closer: 'Visibility creates opportunity. Silence never will.',
    link: { label: 'Grab one of 33 free LinkedIn banners', href: '/resources/linkedin-banners' },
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
      "Leave one comment on each person's latest post.",
      'Make it a real one: add your take, share an experience, or ask a specific question. "Great post!" doesn\'t count.',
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
      'Line 1: something specific you noticed about their work.',
      "Line 2: one relevant thing you've accomplished. Use a bullet from last week.",
      'Line 3: ask for 15 minutes. Keep the whole thing under 100 words.',
    ],
    closer: "Three emails. That's it. You'd be surprised what comes back.",
    link: { label: "Read Blake's story", href: '/blog/200-applications-got-nowhere-then-27-emails-changed-everything' },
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
      'Write one question about their own experience they could answer in a line or two.',
      'Start the message with "you," not "I."',
      "Send it. Don't wait until your profile is perfect.",
    ],
    closer: 'One question. One real connection.',
    link: { label: 'Draft it with the Networking Message Builder', href: '/free-tools/networking-message-builder' },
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
      "Send each a short note with something for them: congrats on a new role, an article they'd like, or one specific thing you appreciated about working with them.",
      'No ask. No resume. No "by the way, I\'m looking."',
    ],
    closer: 'Three seeds planted. January-you says thanks.',
    link: { label: 'Get 7 job-search email templates', href: '/resources/email-templates' },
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
      'Search Eventbrite, Meetup or LinkedIn Events for one event in your field in January or February.',
      "Look up the speakers and pick 2 people you'd want to meet.",
      'Ticket costs money? Email the organizer and ask if they need volunteers.',
      'Put it in your calendar.',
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
      'Open a notes app. Write four bullet points: Situation, Task, Action, Result.',
      'Put a number in the Result.',
      'Say it out loud once and time it.',
      'Over 90 seconds? Trim it.',
    ],
    closer: "Ten minutes, and you're more ready than most people walking into interviews this week.",
    link: { label: 'Build it in the STAR Story Builder', href: '/free-tools/star-story-builder' },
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
      'Who you are: your title and what you do.',
      "What you've done: your top 2 or 3 achievements, with numbers.",
      "Why this role: what excites you about the work you're going after.",
      'Say it out loud 3 times. Record the last one on your phone.',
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
      'Fill in the blanks: "I don\'t have direct experience with X, but I DO have experience with Y, which is similar because Z."',
      'Say it out loud twice.',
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
      'Look up your target role in 3 places: Glassdoor, Payscale and the 2026 Salary Guide.',
      'Write down the low, middle and high from each.',
      'Set your three numbers: walk-away (the low end), target (the middle) and opening ask (the high end).',
      'Put all three on a sticky note.',
    ],
    closer: 'Three numbers. One sticky note. Now you know what yes looks like.',
    link: { label: 'Open the 2026 Salary Guide', href: '/resources/2026-salary-guide' },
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
      'Fill in this line: "Based on my research and the scope of this role, I was hoping we could get closer to [your number]. Is there flexibility there?"',
      'Say it out loud 3 times. Time it. Aim for 30 seconds or less.',
      'Then practise the hardest part: stop talking.',
      'See what that gap adds up to in the Salary Negotiation Calculator.',
    ],
    closer: 'No apologies. State the number. Ask the question. Let the silence do the work.',
    link: { label: 'Open the Salary Negotiation Calculator', href: '/free-tools/salary-negotiation-calculator' },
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
      'Open the Weekly Job Search Planner.',
      'Book your minimum for the week of January 4: 5 to 10 outreach messages, 2 to 3 tailored applications, 1 to 2 informational chats and 3 to 5 real LinkedIn comments.',
      'Put each block in your calendar with a time.',
      'Then close the laptop. Go be with your people.',
    ],
    closer: 'Consistent beats ambitious. Happy holidays, friend.',
    link: { label: 'Open the Weekly Job Search Planner', href: '/free-tools/weekly-job-search-planner' },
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
