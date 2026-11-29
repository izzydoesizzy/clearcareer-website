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
  label: string;
  items: { label?: string; text: string; /** What gets copied, when it differs from what's shown. */ copyText?: string }[];
  /** False for worked examples that are there to read, not to copy. */
  copy?: boolean;
  hint?: string;
}

export interface WorksheetBlock {
  kind: 'worksheet';
  id: string;
  label: string;
  groups: { title: string; hint?: string; lines: string[] }[];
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
  label: string;
  items: { title: string; detail?: string }[];
  /** Shown after the tally, e.g. "3 of 6 in your summary". */
  tally: string;
}

export interface StoryBlock {
  kind: 'story';
  id: string;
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
  label: string;
  seconds: number;
}

export interface ExamplesBlock {
  kind: 'examples';
  id: string;
  label: string;
  pairs: { before: string; after: string }[];
}

/** One-off tools with their own logic. `email` is how the daily email explains them. */
export interface CustomBlock {
  kind: 'cost' | 'percent' | 'gap' | 'numbers' | 'xyz' | 'highlighter' | 'planner';
  id: string;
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
  heading: string;
  body: string[];
  program: { label: string; href: string };
  call: { lead: string; label: string; href: string };
}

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
  | PitchBlock;

/** The minimum weekly cadence from "Project-Manage Your Job Search". Used by door 24. */
export const WEEKLY_CADENCE = [
  { key: 'outreach', label: 'outreach messages', one: 'outreach message', min: 5, max: 10, day: 'Tuesday' },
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
      hint: 'Three per column. First thing that comes to mind wins.',
      save: 'Day 1: My career map',
      saveHint: `Then add it to your career project. ${PROJECT_SAVE_HOW}`,
      groups: [
        { title: 'Must Haves', hint: 'The non-negotiables in your next role.', lines: ['A minimum salary to live on. What is the number?', 'Remote, hybrid, or in-office', ''] },
        { title: 'Types of Work', hint: 'What makes you lose track of time?', lines: ['Managing people and building teams', 'Doing research and analysis', ''] },
        { title: 'Companies and Industries', hint: 'Who do you admire? What fascinates you?', lines: ['A product you use every day', 'An industry you keep reading about', ''] },
        { title: 'What I Want to Learn', hint: 'Your next job is a chance to get paid to grow.', lines: ['Leadership and people management', 'Public speaking or presentation skills', ''] },
        { title: 'Dealbreakers', hint: 'If these show up, you walk.', lines: ['Long commutes. Over 45 minutes?', 'Micromanagement', ''] },
      ],
    },
  ],
  2: [
    {
      kind: 'worksheet',
      id: 'werent-there',
      label: 'The "If You Weren\'t There" test',
      save: 'Day 2: Wins I used to call no big deal',
      hint: 'Would things have fallen apart? Would deadlines have been missed? Would errors have gone uncaught? Would customers have been lost?',
      groups: [1, 2, 3, 4, 5].map((n) => ({
        title: `Win ${n}`,
        lines: ['Something you did that you call "not a big deal"', "What would have happened if you weren't there?"],
      })),
    },
  ],
  3: [
    {
      kind: 'template',
      id: 'company-prompt',
      label: 'The company list prompt',
      hint: 'Paste it into a new chat inside your career project.',
      text: "I'm looking for a new role as a [your target title] in [your industry or interest area]. Create a prospective company list of organizations I should target. Include: company name, URL, brief description, and location. Format as a table.",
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
      label: 'Your 10',
      save: 'Day 3: My target companies',
      fields: [{ label: 'The 10 companies you picked, one per line', rows: 6 }],
    },
  ],
  4: [
    {
      kind: 'snippets',
      id: 'tracker',
      label: 'Your tracker, ready to paste',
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
      kind: 'snippets',
      id: 'ask-three',
      label: 'The text to send',
      items: [{ text: "Quick favour. I'm updating my resume. What's one thing you think I'm great at?" }],
    },
    {
      kind: 'worksheet',
      id: 'evidence',
      save: "Day 6: What people say I'm great at",
      label: 'Your Evidence note',
      hint: 'Paste each reply here as it comes in.',
      groups: [{ title: 'What they said', lines: ['Reply 1', 'Reply 2', 'Reply 3'] }],
    },
  ],
  7: [
    {
      kind: 'highlighter',
      id: 'highlighter',
      label: 'The highlighter test',
      email: [
        'Go through your resume one bullet at a time.',
        'Highlight every number: dollars, percentages, headcounts, timelines.',
        'Count the bullets with nothing highlighted. Those are the ones we fix this week.',
      ],
    },
  ],
  8: [
    {
      kind: 'xyz',
      id: 'xyz',
      save: 'Day 8: Resume bullet (XYZ)',
      label: 'Build your bullet, then score it',
      email: [
        'The formula: Achieved X, as measured by Y, by doing Z.',
        'Then check five things: it starts with a strong action verb, it has a number, it shows a result, it runs 10 to 30 words, and it has no weak language like "helped" or "responsible for".',
      ],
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
  ],
  9: [
    {
      kind: 'percent',
      id: 'percent',
      save: 'Day 9: Bullet with raw numbers',
      label: 'Percentage and raw numbers, together',
      email: [
        'Take the new number minus the old number, divide by the old number, and multiply by 100.',
        'Then write both: "Increased by 40%, from 50,000 to 70,000."',
      ],
    },
  ],
  10: [
    {
      kind: 'checklist',
      id: 'summary-six',
      label: 'The 6 elements',
      tally: 'in your summary',
      items: [
        { title: 'Your job title', detail: "The title you're targeting or have held. It must be immediately clear what you do." },
        { title: 'Years of experience', detail: 'Specific number. "8+ years" or "12 years." Not "extensive experience."' },
        { title: 'Industry specialization', detail: "If you've worked in healthcare, fintech, SaaS, education, or government, say so. Even adjacent experience counts." },
        { title: '2-3 in-demand skills', detail: 'Pulled directly from the job posting. What are the things you specialize in that their role requires?' },
        { title: 'A hook achievement', detail: 'One juicy, specific metric that makes someone go, "Oh, that\'s interesting."' },
        { title: 'Social proof', detail: 'Have you worked for companies people recognize? Mention them.' },
      ],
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
      kind: 'notes',
      id: 'summary-text',
      label: 'Your summary, updated',
      save: 'Day 10: My professional summary',
      fields: [{ label: 'Your professional summary', rows: 5 }],
    },
  ],
  11: [
    {
      kind: 'template',
      id: 'headline',
      save: 'Day 11: My LinkedIn headline',
      label: 'Headline builder',
      hint: 'Target Role + Key Skills + Who You Help. Name real tools: "SEO, Paid Media, HubSpot" beats "experienced in marketing."',
      text: '[Target role] | [Key skills or tools] | [Who you help or what you deliver]',
      count: { unit: 'characters', max: 220, note: 'LinkedIn gives your headline 220 characters.' },
      slots: 3,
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
  ],
  12: [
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
  ],
  13: [
    {
      kind: 'checklist',
      id: 'open-to-work',
      label: 'The clicks',
      tally: 'steps done',
      items: [
        { title: 'Open your LinkedIn profile' },
        { title: 'Click "Open to" under your name' },
        { title: 'Choose "Finding a new job"' },
        { title: 'Add your target job titles and locations' },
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
      tally: 'comments left',
      items: [1, 2, 3, 4, 5].map((n) => ({ title: `Comment ${n}` })),
    },
  ],
  15: [
    {
      kind: 'template',
      id: 'outreach',
      save: 'Day 15: My outreach email',
      label: 'Your outreach email',
      hint: 'Three parts: why them, one thing you did, a small ask. Write it, send it, clear the fields, go again.',
      text: "Hi [first name],\n\nYour [post, talk or project] caught my attention, especially [the specific thing you noticed].\n\nI'm a [your role], and I recently [one relevant accomplishment, with a number].\n\nWould you be open to a 15-minute chat in the next couple of weeks? I'd love to hear how your team thinks about [the topic].\n\n[Your name]",
      long: ['the specific thing you noticed', 'one relevant accomplishment, with a number'],
      count: { unit: 'words', max: 100, note: 'Under 100 words gets read.' },
      slots: 3,
    },
  ],
  16: [
    {
      kind: 'template',
      id: 'micro-ask',
      save: 'Day 16: My micro-ask',
      label: 'Your micro-ask',
      hint: 'One specific question they can answer in a line or two.',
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
      kind: 'template',
      id: 'event-prompt',
      label: 'Find the event',
      hint: 'Paste it into a new chat inside your career project.',
      text: 'Make a list of conferences and events related to [your industry] in [your city]. Output the result as a 5 column table: Name, Location, Date, Description, Website URL.',
    },
    {
      kind: 'template',
      id: 'volunteer-email',
      save: 'Day 18: Event volunteer email',
      label: 'The volunteer email',
      hint: 'Still employed? Swap the "between jobs" line for your own reason the ticket is out of reach.',
      text: "Hi [organizer name],\n\nI hope you're having a nice week!\n\nI wanted to reach out because I just came across the upcoming [event name] event in [city] on [date]. I'm a [profession] looking to learn from the industry leaders in [industry or field].\n\nI'm currently between jobs, which makes the admission price a barrier for me to attend. Knowing that, I would still love to be involved. Are there any opportunities to volunteer with the event?\n\nThanks for your time! I'm excited to find ways to bring value to this incredible event! I look forward to hearing from you!\n\n[Your name]\n[Job title]\n[LinkedIn URL]",
    },
  ],
  19: [
    {
      kind: 'story',
      id: 'star',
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
    { kind: 'timer', id: 'star-timer', label: 'Say it out loud', seconds: 90 },
  ],
  20: [
    {
      kind: 'story',
      id: 'tmay',
      save: 'Day 20: Tell me about yourself',
      label: 'Your "Tell me about yourself"',
      target: { min: 110, max: 150, seconds: 'under 60 seconds' },
      parts: [
        { title: 'Who you are', hint: 'Your title, your identity, what you do.' },
        { title: "What you've done", hint: 'Your top 2 or 3 achievements, with specific numbers.' },
        { title: 'Why this role', hint: "Why you're excited about this kind of work, at this kind of company." },
      ],
    },
    { kind: 'timer', id: 'tmay-timer', label: 'Say it out loud', seconds: 60 },
    {
      kind: 'snippets',
      id: 'tmay-prompt',
      label: 'Stuck? Ask your career project for a first draft, then rewrite it in your own words',
      items: [
        {
          text: 'Using my resume and my notes in this project, write a 60-second "tell me about yourself" answer following this structure: who I am, what I\'ve done, and why I\'m excited about this role.',
        },
      ],
    },
  ],
  21: [
    {
      kind: 'template',
      id: 'redirect',
      save: 'Day 21: My redirect',
      label: 'Your redirect',
      text: "I don't have direct experience with [X: what they asked for], but I DO have experience with [Y: the closest thing you've done], which is similar because [Z: the specific connection].",
      long: ['Z: the specific connection'],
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
