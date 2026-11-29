/**
 * The personal note at the top of each daily advent email, plus its subject line.
 *
 * The rest of each email (the steps, the prompt or template, the button to the door) is built
 * from src/data/advent.ts and src/data/advent-tools.ts by src/lib/email/advent.ts.
 *
 * Copy rules: Izzy's voice. No em or en dashes. Canadian spelling. Real stories only: client
 * details come from src/lib/stories.ts and the published playbooks, never invented.
 * Nothing here may mention dates, seat counts or prices for Land and Level Up: the invitation
 * at the bottom of every email is the same all month.
 */

export interface AdventEmailCopy {
  day: number;
  subject: string;
  /** The grey line inbox apps show after the subject. */
  preheader: string;
  /** Short paragraphs. Plain text. */
  note: string[];
  /** Defaults to "Chat soon,". */
  signoff?: string;
}

/** The same invitation closes every email, December 1 to 24. */
export const ADVENT_INVITATION = {
  heading: 'Want people in your corner?',
  body: "Doing this alone is the hard way. In Land and Level Up, we rebuild your resume and LinkedIn together and work on your real search live, as a group, with me right there with you.",
  link: 'See Land and Level Up',
};

export const adventEmailCopy: AdventEmailCopy[] = [
  {
    day: 1,
    subject: 'Door 1: give your search a home',
    preheader: 'One project, one prompt, one map. About 20 minutes.',
    note: [
      "Welcome to day 1. I'm so glad you're here.",
      "Quick confession. I have ADHD, and a job search without a plan is my grocery store nightmare. No list. Zig-zagging the aisles. An hour later I'm exhausted and I still forgot the milk.",
      'So today we make the list, and we give it a home: one Claude or ChatGPT project that holds your whole search. Every day this month, what you make goes in there.',
      "By Christmas Eve you'll have an assistant that knows your wins, your numbers and your stories. No more starting from a blank chat.",
    ],
  },
  {
    day: 2,
    subject: 'The stuff you call "not a big deal"',
    preheader: "Five wins you've been waving off.",
    note: [
      'Here\'s something I hear on almost every call: "Oh, that? That was my job."',
      'Then we dig, and it turns out that "job" kept a client from walking, or saved the team a week every month.',
      'Today we catch five of those before you wave them off again. They go straight into your career project. Next week, they become the numbers on your resume.',
    ],
  },
  {
    day: 3,
    subject: 'Stop looking for jobs. Start picking companies.',
    preheader: 'One prompt gets you a list in about two minutes.',
    note: [
      'Darin had applied for more than 600 jobs. Six hundred. And landed three interviews.',
      "What turned it around wasn't more applications. It was fewer, better ones, aimed at companies picked on purpose.",
      "So today we pick. Ten companies that get you excited, whether they're hiring or not.",
    ],
  },
  {
    day: 4,
    subject: 'Your job search needs a spreadsheet',
    preheader: "Seven columns. Ten minutes. Then it's the weekend.",
    note: [
      "If a client paid you to run a project, you wouldn't keep the whole thing in your head. You'd track it.",
      'Your search deserves the same. Seven columns, five companies, one next action each.',
      'And "next action" gets to be tiny. "Find one person on the marketing team" counts.',
    ],
    signoff: 'Have a great weekend,',
  },
  {
    day: 5,
    subject: 'What does one more month cost you?',
    preheader: 'One number. One sticky note. And a question for you.',
    note: [
      'Happy Saturday! A short one today.',
      "Money gets tight when you're between roles. I've been there. I didn't have money to burn either.",
      "Today's number isn't here to scare you. It's here to give the rest of this month a reason.",
      'When 15 minutes feels like a lot, look at the sticky note.',
    ],
  },
  {
    day: 6,
    subject: "Three texts. That's all today.",
    preheader: 'Let the people who know your work tell you what they see.',
    note: [
      'My wife once slipped a note into my lunch box. "I believe in you." I still think about that note.',
      "Job searching is lonely, and it does a number on your confidence. So today we borrow some from people who've seen you work.",
      'Send the three texts. Then go enjoy your Sunday.',
    ],
  },
  {
    day: 7,
    subject: 'Grab a highlighter',
    preheader: "We're only counting today. No rewriting.",
    note: [
      'New week. This is the week your resume starts sounding like you.',
      'Your resume is an ad, not a biography. And the ads that work have numbers in them.',
      "So today we count. Paste your bullets in, see what lights up, see what doesn't. No fixing yet. No judgment either. Most resumes I see start with almost nothing highlighted.",
    ],
  },
  {
    day: 8,
    subject: "One bullet. That's it.",
    preheader: 'Achieved X, as measured by Y, by doing Z.',
    note: [
      'Yesterday we counted. Today we fix one. ONE.',
      'Pick the bullet that starts with "Responsible for." We all have one. Run it through X, Y and Z, then check the score.',
      'If the first try comes out clunky, good. First pancake. Flip it and go again.',
    ],
  },
  {
    day: 9,
    subject: '30% of what?',
    preheader: 'David found $67 million hiding in one bullet.',
    note: [
      'David came to a group session with this on his resume: "Increased Listerine Go Tab sales by 30%."',
      'So I asked what 30% meant in real numbers, and we did the math on the spot. It turned out to be 50%. 200,000 extra units. $67 million in additional revenue. He had no idea.',
      'The big number was always there. Today we go find yours.',
    ],
  },
  {
    day: 10,
    subject: 'The top third of your resume',
    preheader: 'Six boxes. Tick one more than you had this morning.',
    note: [
      "Here's the thing about your professional summary. It sits in the top third of the page, and that's where 80% of the attention goes.",
      'So every word up there has to earn its spot. "Experienced professional seeking a challenging opportunity" earns nothing.',
      "Six elements. Check which ones you've got. Add one you don't.",
    ],
  },
  {
    day: 11,
    subject: 'Your headline is a billboard',
    preheader: 'Write three. Keep one.',
    note: [
      "Go look at your LinkedIn headline. If it's your job title and nothing else, we've got a low-hanging fruit situation.",
      "It's the first thing a recruiter reads when your name comes up in a search. So let's make it say what you do and who you do it for.",
      'Write three versions. Read them out loud. Publish the best one before lunch.',
    ],
    signoff: 'Have a great weekend,',
  },
  {
    day: 12,
    subject: 'A window, your phone, 10 minutes',
    preheader: 'No photographer needed.',
    note: [
      "Saturday project! And you don't need a photographer or a ring light.",
      'Stand facing a window. Prop your phone on some books. Take 20 shots and smile in most of them.',
      "You'll hate the first five. Everybody does. Keep going until you relax. That's the one.",
    ],
  },
  {
    day: 13,
    subject: "Tell people you're looking",
    preheader: 'The quiet version counts too.',
    note: [
      "This one takes five minutes, and it's the one people put off the longest.",
      "I get it. Turning on Open to Work feels like announcing something. But if people don't know you're looking, they can't help you.",
      "Employed and keeping it quiet? There's a setting that shows it to recruiters only, not your whole network.",
    ],
  },
  {
    day: 14,
    subject: 'Five comments before any messages',
    preheader: 'People reply to names they recognise.',
    note: [
      "This is outreach week. Deep breath. We're easing in.",
      'Before we message anyone, we show up in their comments. Networking is farming, not hunting. Today we plant.',
      'Five people at your target companies. One real comment each. "Great post!" doesn\'t count.',
    ],
  },
  {
    day: 15,
    subject: '27 emails beat 200 applications',
    preheader: 'Today we send your first three.',
    note: [
      'Blake was changing fields. Over 200 applications, 10 interviews, zero offers.',
      'Then he sent 27 targeted emails. 13 people replied.',
      'Sending the first one is the scary part. That is TOTALLY normal. Nearly everyone I work with feels it. Send it anyway. Three emails, under 100 words each.',
    ],
    signoff: 'Fortune favours the bold,',
  },
  {
    day: 16,
    subject: 'Ask one small question',
    preheader: 'Small asks get answered.',
    note: [
      '"Can I pick your brain over coffee?" is a big ask from a stranger. Most people don\'t answer it.',
      '"What were the top competitors you looked at before joining?" takes them one line. So they answer.',
      "One person. One question. And when they reply, you've got a real conversation going.",
    ],
  },
  {
    day: 17,
    subject: 'The easiest networking day of the year',
    preheader: 'Three notes. No ask.',
    note: [
      "Nobody questions a holiday hello. That makes this the easiest week of the year to reconnect with people you've lost touch with.",
      'So we give first. A congrats, an article, a thank-you. And we ask for nothing.',
      "It feels too simple. Do it anyway. These are the people who'll have you in mind when January comes.",
    ],
  },
  {
    day: 18,
    subject: 'They handed me a Pikachu costume',
    preheader: 'How to get into a conference without buying a ticket.',
    note: [
      'I once volunteered at a tech event, showed up at 8am, and they handed me a giant Pikachu costume to wear.',
      'I wore it. And volunteering got me into rooms I had no business being in.',
      "So today we find one event for the new year. If the ticket's out of reach, send the volunteer email. You'd be surprised how often it works.",
    ],
    signoff: 'Have a great weekend,',
  },
  {
    day: 19,
    subject: 'Your biggest win, in 90 seconds',
    preheader: "The first of four stories you'll use in every interview.",
    note: [
      "No interview on the calendar yet? Perfect. This is the time to build your stories, while nobody's waiting on the other side of a video call.",
      'Start with the easy one: your biggest professional win. Four boxes, one number, 90 seconds out loud.',
      "It'll feel awkward talking to your empty living room. Do it anyway.",
    ],
  },
  {
    day: 20,
    subject: 'Tell me about yourself',
    preheader: '60 seconds. Three parts. Out loud.',
    note: [
      "You know this question is coming. Every single time. So it's wild how many of us wing it.",
      "Three parts: who you are, what you've done, why this role. Under a minute.",
      'Say it out loud three times today. By the third, it starts sounding like you and not like a script.',
    ],
  },
  {
    day: 21,
    subject: "For the requirement you don't have",
    preheader: 'One sentence, ready before they ask.',
    note: [
      'Every posting has that one line that makes your stomach drop. "Aah crap, I don\'t have that."',
      'The reality is, almost nobody has everything on the list. The people who get the offer have an honest answer ready.',
      'So we write yours today. One sentence. X, Y, Z.',
    ],
  },
  {
    day: 22,
    subject: 'Three numbers before any offer',
    preheader: 'Walk-away, target, opening ask.',
    note: [
      'Septembre named her impostor syndrome, did the work anyway, and negotiated $10K above the offer.',
      'That starts here, long before the offer call. With three numbers you decide on a calm Tuesday, not in a panic with a recruiter on the phone.',
      "Look up your role behind today's door. Write the three numbers on a sticky note.",
    ],
  },
  {
    day: 23,
    subject: 'Say the number out loud',
    preheader: '30 seconds. Then stop talking.',
    note: [
      'Laura went after her dream role and bumped her salary by $22,000 a year.',
      'Knowing your number is step one. Saying it without apologising is a different skill, and most people have never practised it.',
      'So we practise. Out loud, three times, 30 seconds. Then the hard part: stop talking and let the silence do the work.',
    ],
  },
  {
    day: 24,
    subject: "Last door. I'm proud of you.",
    preheader: 'One small plan for January, then close the laptop.',
    note: [
      'You made it to door 24. In December! While most people coasted.',
      "Look at what you've built: a map, a target list, real numbers on your resume, a sharper LinkedIn, messages out in the world.",
      'One last thing, and then I want you offline. Plan your first week of January so future you picks it right back up.',
      'Happy holidays, friend. Keep showing up.',
    ],
    signoff: 'All the best,',
  },
];
