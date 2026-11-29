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
    subject: 'The job you want has a different name',
    preheader: 'Find the titles you missed. Then let the postings come to you.',
    note: [
      'Searching one job title is like fishing with one hook.',
      "The same work gets posted under different names. Client Partner, Account Manager, Customer Success Manager. If you only search one, you never see the others.",
      'So today your career project reads your resume and finds the names employers actually use. Then we set alerts on LinkedIn, Indeed and Google, and new postings come to you.',
      "Keep the searches simple: three titles, quotes around each, OR in capitals. Pile on more and LinkedIn quietly stops working.",
      'Then we put an AI on the morning shift. It finds new postings every weekday and scores each one out of 100, so you only open the good ones.',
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
    subject: 'Your search, in numbers',
    preheader: 'Two routes to the same goal. Very different weeks.',
    note: [
      "Today's a little brave. We're looking at your real numbers: applications, replies, interviews.",
      "If they're rough, I want you to hear this first: that's the system, not you. The average application gets a callback about 8.5% of the time. That's a lot of silence for good people.",
      'Then we compare two routes to the same goal: more applications, or direct emails to real people. One of them gives you your evenings back.',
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
    subject: 'The $67 million bullet',
    preheader: "David had no idea. Let's find yours.",
    note: [
      'David came to a group session with this on his resume: "Increased Listerine Go Tab sales by 30%."',
      'So I asked what 30% meant in real numbers, and we did the math on the spot. 200,000 extra units. $67 million in additional revenue. He had no idea.',
      'Most people have a number like that hiding behind "that was just my job." Today we catch five of your wins and do the math on each one. Rounded down, so you can defend every number in an interview.',
      'Grab a coffee. It\'s Sunday, and this one is worth it.',
    ],
  },
  {
    day: 7,
    subject: 'How much of your resume is selling?',
    preheader: 'One prompt. The honest report.',
    note: [
      'New week. This is the week your resume starts sounding like you.',
      'Your resume is an ad, not a biography. And the ads that work have numbers in them.',
      "So today we audit every bullet with the same five checks recruiters run in their heads. No fixing yet, and no judgment either. Most resumes I see start with almost nothing quantified. That's what this week is for.",
    ],
  },
  {
    day: 8,
    subject: "One bullet. That's it.",
    preheader: 'Achieved X, as measured by Y, by doing Z.',
    note: [
      'Yesterday we counted. Today we fix one. ONE.',
      'Your career project picks the weakest bullet from yesterday, asks you five quick questions, and rewrites it with X, Y and Z.',
      'If the first try comes out clunky, good. First pancake. Flip it and go again.',
    ],
  },
  {
    day: 9,
    subject: 'Score it before you apply',
    preheader: 'Six quick calls. One score out of 100.',
    note: [
      "Here's a pattern I see all the time. Someone applies to everything that looks close. Forty applications, fifty, sixty. Each one gets a rushed resume and no follow-up. Nothing comes back, and they decide the problem is them.",
      "The problem usually isn't you. It's the spread.",
      'So today you get the tool I use to decide: six quick calls, turned into a score out of 100. 75 or higher, go all in. Under 50, let it go without guilt.',
    ],
  },
  {
    day: 10,
    subject: 'The top third of your resume',
    preheader: 'Six pieces in, one summary out.',
    note: [
      "Here's the thing about your professional summary. It sits in the top third of the page, and that's where 80% of the attention goes.",
      'So every word up there has to earn its spot. "Experienced professional seeking a challenging opportunity" earns nothing.',
      'Today your career project drafts three versions from your resume, your wins and the posting you scored. You pick the one that sounds like you.',
    ],
  },
  {
    day: 11,
    subject: 'Your headline is a billboard',
    preheader: 'Five drafts. Keep one.',
    note: [
      "Go look at your LinkedIn headline. If it's your job title and nothing else, we've got a low-hanging fruit situation.",
      "It's the first thing a recruiter reads when your name comes up in a search. So let's make it say what you do and who you do it for.",
      'Your career project drafts five. Pick one, read it out loud, and publish it before lunch.',
    ],
    signoff: 'Have a great weekend,',
  },
  {
    day: 12,
    subject: 'Find the person, not the posting',
    preheader: 'One name. One email address. Tuesday you send.',
    note: [
      "Saturday project! And it's the one most job seekers skip.",
      "Applying puts you in a pile. An email to the person who'd manage you puts you in a conversation. But first you need their name, and their address.",
      'Today we find both for one company on your list: a LinkedIn search to find them, six likely email addresses, and how to check your best guess before you hit send.',
    ],
  },
  {
    day: 13,
    subject: 'Two settings, 15 minutes',
    preheader: 'A new photo and Open to Work. Then enjoy your Sunday.',
    note: [
      'A light one for Sunday. Two jobs, both done once.',
      "Stand facing a window and take 20 photos with your phone. You'll hate the first five. Everybody does. Keep going until you relax. That's the one.",
      "Then turn on Open to Work. If people don't know you're looking, they can't help you. Employed and keeping it quiet? There's a setting that only shows it to recruiters.",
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
      "Not ready to pitch a stranger? There's a one-question version in the door too.",
    ],
    signoff: 'Fortune favours the bold,',
  },
  {
    day: 16,
    subject: "Three texts. That's all today.",
    preheader: 'Let the people who know your work tell you what they see.',
    note: [
      'My wife once slipped a note into my lunch box. "I believe in you." I still think about that note.',
      "Job searching is lonely, and it does a number on your confidence. So today we borrow some from people who've seen you work.",
      'Send the three texts today. The replies are worth the wait.',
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
      'Start with the easy one: your biggest professional win. Your career project drafts it from your wins. You say it out loud, 90 seconds.',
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
    subject: "For the requirements you don't have",
    preheader: 'Every gap, answered before they ask.',
    note: [
      'Every posting has those lines that make your stomach drop. "Aah crap, I don\'t have that."',
      'The reality is, almost nobody has everything on the list. The people who get the offer have an honest answer ready.',
      "Today your career project checks every requirement against your resume, writes an honest answer for every gap, and tells you the five objections they'll have.",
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
