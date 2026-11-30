import { describe, it, expect } from 'vitest';
import { ADVENT_FINALE_OUTCOME, ADVENT_OUTCOMES, adventChallenges, adventDayList, adventTime } from '../../src/data/advent';
import { adventTools, templateBlanks } from '../../src/data/advent-tools';
import { scoreText } from '../../src/lib/bullet-score';
import { cumulativeEarnings, dollars, opportunityCost, parseRange, percentChange } from '../../src/lib/salary-math';
import salaryGuide from '../../src/data/salary-guide-2026.json';

const score = (bullet: string) => scoreText(bullet).filter((c) => c.pass).length;

describe('advent door maths', () => {
  it('splits a salary the way the Opportunity Cost Calculator does', () => {
    const cost = opportunityCost(130000);
    expect(dollars(cost.monthly)).toBe('$10,833');
    expect(dollars(cost.weekly)).toBe('$2,500');
    expect(dollars(cost.daily)).toBe('$500');
    expect(dollars(opportunityCost(100000).monthly)).toBe('$8,333');
  });

  it('writes a percentage with its raw numbers', () => {
    expect(percentChange(50000, 70000)).toEqual({ percent: 40, sentence: 'Increased by 40%, from 50,000 to 70,000.' });
    expect(percentChange(400000, 600000)?.percent).toBe(50);
    expect(percentChange(100, 80)?.sentence).toBe('Reduced by 20%, from 100 to 80.');
    expect(percentChange(0, 50)).toBeNull();
    expect(percentChange(50, 50)).toBeNull();
  });

  it('compounds a negotiated raise', () => {
    const gain = (years: number) => cumulativeEarnings(120000, 3, years) - cumulativeEarnings(110000, 3, years);
    expect(Math.round(gain(1))).toBe(10000);
    // These are the figures quoted in the door 23 email.
    expect(Math.round(gain(5) / 1000)).toBe(53);
    expect(Math.round(gain(10) / 1000)).toBe(115);
  });

  it('reads every range in the salary guide', () => {
    expect(parseRange('$70K-$95K')).toEqual({ low: 70000, high: 95000 });
    expect(parseRange('$140K-$250K+')).toEqual({ low: 140000, high: 250000 });
    for (const row of salaryGuide) {
      for (const city of ['toronto', 'vancouver', 'calgary', 'montreal', 'ottawa'] as const) {
        const range = parseRange(row[city]);
        expect(range, `${row.role} ${row.level} ${city}: ${row[city]}`).not.toBeNull();
        expect(range!.high).toBeGreaterThan(range!.low);
      }
    }
  });
});

describe('bullet scorer shared with the full tool', () => {
  it('still scores the tool\'s own examples the same way', () => {
    expect(score('Led 8-person marketing team to 23% conversion increase across 12 client campaigns, generating $1.2M in annual revenue.')).toBe(5);
    // No strong verb, no number, no result. It passes only on length and on having no listed weak phrase.
    expect(score('Responsible for managing the marketing team and overseeing various campaigns for multiple clients.')).toBe(2);
    expect(score('Led cross-functional team of 8 to redesign checkout flow, increasing conversion rate by 23% and generating $1.2M in additional annual revenue.')).toBe(5);
    expect(scoreText('')).toEqual([]);
  });
});

describe('what is built into each door', () => {
  it('gives every door something to work in', () => {
    for (const c of adventChallenges) {
      expect(adventTools[c.day]?.length, `door ${c.day}`).toBeGreaterThan(0);
    }
  });

  it('never sends anyone to another page', () => {
    const everything = JSON.stringify(adventChallenges) + JSON.stringify(adventTools);
    // The only links are the job searches the day 2 prompt fills in (LinkedIn, Indeed, Google Alerts).
    const hosts = [...everything.matchAll(/https?:\/\/([^/?\s"]+)/g)].map((m) => m[1]);
    expect(new Set(hosts)).toEqual(new Set(['www.linkedin.com', 'ca.indeed.com', 'www.google.com']));
    expect(everything.match(/https?:\/\/[^\s)"]+/g)?.every((u) => /linkedin\.com\/jobs\/search\/|indeed\.com\/jobs\?|google\.com\/alerts\?/.test(u))).toBe(true);
    expect(everything).not.toMatch(/joinclearcareer\.com|\/free-tools\/|\/resources\/|\/blog\//);
    for (const c of adventChallenges) expect(c).not.toHaveProperty('link');
  });

  it('only ever links out from the day 5 invitation', () => {
    const pitches = Object.entries(adventTools).flatMap(([day, blocks]) => blocks.filter((b) => b.kind === 'pitch').map(() => Number(day)));
    expect(pitches).toEqual([5]);
    const withoutPitch = Object.values(adventTools).flat().filter((b) => b.kind !== 'pitch');
    expect(JSON.stringify(withoutPitch)).not.toMatch(/href|\/land-and-level-up|\/book-a-call/);
    const pitch = adventTools[5].find((b) => b.kind === 'pitch');
    expect(pitch && 'program' in pitch && pitch.program.href).toBe('/land-and-level-up');
    expect(pitch && 'call' in pitch && pitch.call.href).toBe('/book-a-call');
  });

  it('saves the work worth keeping into the career project, under its own day', () => {
    const saves = Object.entries(adventTools).flatMap(([day, blocks]) =>
      blocks.flatMap((b) => ('save' in b && b.save ? [{ day: Number(day), title: b.save }] : [])),
    );
    expect(new Set(saves.map((s) => s.day)).size).toBeGreaterThanOrEqual(15);
    for (const { day, title } of saves) expect(title.startsWith(`Day ${day}: `), title).toBe(true);
    expect(new Set(saves.map((s) => s.title)).size).toBe(saves.length);
  });

  it('sets up the career project on day 1, before anything else', () => {
    const day1 = adventTools[1];
    expect(day1[0].kind).toBe('template');
    expect(day1[0].id).toBe('project-instructions');
    expect(adventChallenges[0].title).toBe('Set up your career project');
    expect(adventChallenges[4].title).toBe('Do the one-month math');
    expect(adventTools[5][0].kind).toBe('cost');
  });

  it('gives the analysis doors a prompt to run against their own resume', () => {
    const prompts = Object.entries(adventTools).flatMap(([day, blocks]) => blocks.filter((b) => b.kind === 'prompt').map((b) => ({ day: Number(day), b })));
    expect([...new Set(prompts.map((p) => p.day))].sort((x, y) => x - y)).toEqual([2, 3, 6, 7, 8, 9, 10, 11, 15, 16, 18, 19, 20, 21]);
    for (const { b } of prompts) {
      if (b.kind !== 'prompt') continue;
      expect(b.text, b.id).toContain('Never invent a number, a title or a result.');
      expect(b.text, b.id).not.toMatch(/[—–]/);
      expect(b.text, b.id).not.toMatch(/\b(leverage|utilize|delve|robust|seamless)\b/i);
    }
    const fit = adventTools[9].find((b) => b.kind === 'prompt');
    expect(fit && fit.kind === 'prompt' && fit.text).toBeTruthy();
    const fitText = fit && fit.kind === 'prompt' ? fit.text : '';
    for (const part of ['Skills match', 'Experience level', 'Industry fit', 'Location or remote', 'Growth potential', 'Compensation']) expect(fitText).toContain(part);
    expect(fitText).toContain('75 to 100 APPLY, 50 to 74 CONSIDER, under 50 SKIP');
    expect(JSON.stringify(adventTools) + JSON.stringify(adventChallenges)).not.toMatch(/out of 12|9 to 12|\/12\b/);
    expect(fitText.endsWith('Job posting:\n[Paste the job posting here]')).toBe(true);
    const gap = adventTools[21].find((b) => b.kind === 'prompt');
    expect(gap && gap.kind === 'prompt' && gap.attach).toEqual(['gaps', 'fit']);
  });

  it('keeps no prompts in the old copy-snippet style', () => {
    for (const block of Object.values(adventTools).flat()) {
      if (block.kind !== 'snippets') continue;
      for (const item of block.items) expect(item.text, block.id).not.toMatch(/in this project/i);
    }
  });

  it('lets the career project do the heavy lifting: prompt first, the do-it-yourself tools folded away', () => {
    const typingKinds = new Set(['template', 'worksheet', 'story', 'notes', 'impact', 'audit', 'xyz', 'summary', 'gaps', 'titles', 'percent']);
    for (const day of [2, 6, 7, 8, 10, 11, 15, 18, 19, 20, 21]) {
      const blocks = adventTools[day];
      expect(blocks[0].kind, `day ${day}`).toBe('prompt');
      for (const b of blocks) if (typingKinds.has(b.kind)) expect(b.fold, `day ${day} ${b.id}`).toBeTruthy();
      // The prompt tells the project to hand back something worth saving, under the door's heading.
      const first = blocks[0];
      expect(first.kind === 'prompt' && first.text, `day ${day}`).toMatch(new RegExp(`"Day ${day}: [^"]+"`));
    }
  });

  it('writes every alert search in the day 2 prompt, so nobody types the titles in', () => {
    const p = adventTools[2][0];
    const text = p.kind === 'prompt' ? p.text : '';
    expect(text).toContain('"Title A" OR "Title B" OR "Title C"');
    expect(text).toContain('Nothing else in it.');
    expect(text).toContain('"Title A" hiring "Toronto"');
    expect(adventTools[2].find((b) => b.kind === 'titles')?.fold).toBeTruthy();
  });

  it('has the day 2 prompt write a clickable, pre-filled link for every search', () => {
    const p = adventTools[2][0];
    const text = p.kind === 'prompt' ? p.text : '';
    expect(text).toContain('(https://www.linkedin.com/jobs/search/?keywords=SEARCH&location=PLACE&f_TPR=r604800)');
    expect(text).toContain('(https://ca.indeed.com/jobs?q=SEARCH&l=PLACE&sort=date)');
    expect(text).toContain('(https://www.google.com/alerts?q=ALERT)');
    expect(text).toContain('Encode every link properly (spaces as %20, quotes as %22)');
    const checklist = adventTools[2].find((b) => b.id === 'alerts-setup');
    const items = checklist && checklist.kind === 'checklist' ? checklist.items.map((i) => i.title).join(' | ') : '';
    expect(items).toContain('click your Open in LinkedIn Jobs link');
    expect(items).toContain('click your Open in Indeed link');
  });

  it('writes a daily job scout that works on its own and scores every posting out of 100', () => {
    const scout = adventTools[2].find((b) => b.id === 'scout-prompt');
    const text = scout && scout.kind === 'prompt' ? scout.text : '';
    expect(text).toContain("A scheduled task can't see this project or ask me questions");
    expect(text).toContain('every weekday morning');
    expect(text).toContain('Never make up a posting.');
    for (const part of ['skills match', 'experience level', 'industry fit', 'location or remote', 'growth potential', 'pay']) expect(text).toContain(part);
    expect(text).toContain('divide by 12 and multiply by 100 for a score out of 100');
    expect(text).toContain('Show only the postings that score 50 or more');
    const setup = adventTools[2].find((b) => b.id === 'alerts-setup');
    expect(setup && setup.kind === 'checklist' && setup.items.some((i) => i.detail?.includes('open Scheduled in the sidebar'))).toBe(true);
  });

  it('has one prompt on day 21, covering the gaps and the objections', () => {
    const prompts = adventTools[21].filter((b) => b.kind === 'prompt');
    expect(prompts).toHaveLength(1);
    expect(prompts[0].kind === 'prompt' && prompts[0].text).toContain('top 5 objections');
  });

  it('puts the micro-ask on day 15, saved under day 15', () => {
    const micro = adventTools[15].find((b) => b.id === 'micro-ask');
    expect(micro && 'save' in micro && micro.save).toBe('Day 15: My micro-ask');
    expect(adventTools[15].some((b) => b.id === 'micro-ask-loop')).toBe(true);
  });

  it('opens with job titles and alerts on day 2, with wins on day 6 and the three texts on day 16', () => {
    expect(adventTools[2].map((b) => b.kind)).toEqual(['prompt', 'prompt', 'checklist', 'titles']);
    expect(adventTools[6].some((b) => b.kind === 'impact')).toBe(true);
    expect(adventTools[16].some((b) => b.id === 'ask-three')).toBe(true);
    expect(adventChallenges.map((c) => c.icon)).toHaveLength(new Set(adventChallenges.map((c) => c.icon)).size);
    const everything = JSON.stringify(adventChallenges) + JSON.stringify(adventTools);
    // Wins live on day 6 now, and what people said lives on day 16.
    expect(everything).not.toMatch(/wins from day 2|numbers from day 2|said about me on day 6/);
  });

  it('uses unique ids, so saved work never collides', () => {
    const ids = Object.values(adventTools).flat().map((b) => b.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('has blanks to fill in every template', () => {
    for (const block of Object.values(adventTools).flat()) {
      if (block.kind !== 'template') continue;
      const blanks = templateBlanks(block.text);
      expect(blanks.length, block.id).toBeGreaterThan(0);
      for (const long of block.long ?? []) expect(blanks, block.id).toContain(long);
    }
  });

  it('keeps to the copy rules', () => {
    const everything = JSON.stringify(adventChallenges) + JSON.stringify(adventTools);
    expect(everything).not.toMatch(/[—–]/);
    expect(everything).not.toMatch(/\b(leverage|utilize|delve|robust|seamless|compelling|comprehensive|innovative|impactful|facilitate)\b/i);
  });
});

describe('what the landing page promises', () => {
  it('points every outcome at real doors, and covers the doors that make something', () => {
    const days = ADVENT_OUTCOMES.flatMap((o) => o.days);
    for (const d of days) expect(d >= 1 && d <= 23, String(d)).toBe(true);
    const saved = Object.entries(adventTools)
      .filter(([, blocks]) => blocks.some((b) => 'save' in b && b.save))
      .map(([day]) => Number(day))
      .filter((d) => d < 24);
    for (const d of saved) expect(days, `door ${d} makes something but no outcome mentions it`).toContain(d);
    expect(ADVENT_FINALE_OUTCOME).toContain('first week of January');
    expect(adventChallenges[23].title).toBe('Plan your first week of January');
  });

  it('writes the door lists the way a person would', () => {
    expect(adventDayList([1])).toBe('Day 1');
    expect(adventDayList([2, 4, 5, 22])).toBe('Days 2, 4, 5 and 22');
    expect(adventDayList([3, 11, 12, 13, 14, 15, 16, 17, 18])).toBe('Days 3 and 11 to 18');
    expect(adventDayList([9, 21])).toBe('Days 9 and 21');
  });

  it('works out the time from the doors themselves', () => {
    const total = adventChallenges.reduce((sum, c) => sum + c.minutes, 0);
    const time = adventTime();
    expect(time.min).toBe(Math.min(...adventChallenges.map((c) => c.minutes)));
    expect(time.max).toBe(Math.max(...adventChallenges.map((c) => c.minutes)));
    expect(Math.abs(parseFloat(time.hours) + (time.hours.endsWith('½') ? 0.5 : 0) - total / 60)).toBeLessThanOrEqual(0.25);
  });

  it('keeps every card to one short line', () => {
    for (const o of ADVENT_OUTCOMES) expect(o.body.split(/\s+/).length, o.title).toBeLessThanOrEqual(14);
  });

  it('keeps to the copy rules', () => {
    const words = JSON.stringify(ADVENT_OUTCOMES) + ADVENT_FINALE_OUTCOME;
    expect(words).not.toMatch(/[—–]/);
    expect(words).not.toMatch(/\b(leverage|utilize|delve|robust|seamless|compelling|comprehensive|innovative|impactful|facilitate|unlock|journey)\b/i);
  });
});
