import { describe, it, expect } from 'vitest';
import {
  emailPatterns,
  fitScore,
  floorSig,
  funnel,
  impact,
  keywords,
  linkedinSearch,
  mentions,
  monthsFrom,
  requirements,
  runway,
  salaryFloor,
  skillsMatch,
} from '../../src/lib/advent-insights';

describe('Impact Calculator', () => {
  it("reproduces the playbook's worked example", () => {
    const r = impact('time', { people: '40', perWeek: '2', minutes: '25' })!;
    expect(r.raw).toBe(1600);
    expect(r.safe).toBe(1600);
    expect(r.phrase).toBe('1,600 hours a year');
    expect(r.math).toBe('40 × 2 a week × 25 min × 48 weeks ÷ 60 = 1,600 hours');
    expect(impact('time', { people: '35', perWeek: '2', minutes: '25' })!.safe).toBe(1400);
  });

  it('rounds down to two significant figures, never up', () => {
    expect(floorSig(1543)).toBe(1500);
    expect(floorSig(98)).toBe(98);
    expect(floorSig(67200000)).toBe(67000000);
    expect(floorSig(0)).toBe(0);
  });

  it('handles each recipe', () => {
    expect(impact('money', { perMonth: '3,250' })!.phrase).toBe('$39,000 a year');
    expect(impact('volume', { perWeek: '35', what: 'tickets' })!.phrase).toBe('1,600 tickets a year');
    expect(impact('deals', { count: '12', value: '18,000' })!.phrase).toBe('$210,000 in revenue');
    expect(impact('errors', { before: '30', after: '6' })!.phrase).toBe('280 fewer errors a year (80% fewer)');
    expect(impact('errors', { before: '5', after: '9' })).toBeNull();
    expect(impact('time', { people: '40' })).toBeNull();
  });
});

describe('search maths', () => {
  it('compares a callback rate with the benchmark and sizes the week', () => {
    const r = funnel({ applications: 200, replies: 6, interviews: 3, offers: 0, goal: 6, weeks: 8 });
    expect(r.callbackRate).toBeCloseTo(0.03);
    expect(r.vsBenchmark).toBe('below');
    // 6 conversations at 3% is 200 applications, over 8 weeks.
    expect(r.appsPerWeek).toBe(25);
    // At one client's 13 replies from 27 emails: 6 / (13/27) = 12.5 emails, over 8 weeks.
    expect(r.emailsPerWeek).toBe(2);
  });

  it('copes with no history', () => {
    const r = funnel({ applications: 0, replies: 0, interviews: 0, offers: 0, goal: 5, weeks: 4 });
    expect(r.callbackRate).toBeNull();
    expect(r.appsPerWeek).toBeNull();
    expect(r.emailsPerWeek).toBe(3);
  });
});

describe('runway', () => {
  it('counts months and names the month it ends', () => {
    expect(runway(24000, 6000)!.months).toBe(4);
    expect(runway(20000, 5000, 10000)!.months).toBe(6);
    expect(runway(0, 5000)).toBeNull();
    expect(monthsFrom(new Date(2026, 11, 5), 4)).toBe('April 2027');
    expect(monthsFrom(new Date(2026, 11, 5), 5.5)).toBe('June 2027');
  });
});

describe('Fit Score', () => {
  it('uses the guide bands', () => {
    // Shown out of 100. The cut-offs land where 9 and 6 out of 12 always did.
    expect(fitScore([2, 2, 2, 1, 1, 1])).toMatchObject({ total: 9, score: 75, verdict: 'APPLY' });
    expect(fitScore([2, 2, 2, 2, 2, 2])).toMatchObject({ score: 100, verdict: 'APPLY' });
    expect(fitScore([2, 2, 2, 2, 1, 1])).toMatchObject({ score: 83, verdict: 'APPLY' });
    expect(fitScore([2, 1, 1, 1, 1, 0])).toMatchObject({ total: 6, score: 50, verdict: 'CONSIDER' });
    expect(fitScore([2, 2, 1, 1, 1, 1])).toMatchObject({ score: 67, verdict: 'CONSIDER' });
    expect(fitScore([1, 1, 1, 1, 1, 0])).toMatchObject({ total: 5, score: 42, verdict: 'SKIP' });
  });

  it('scores skills match the same way', () => {
    expect(skillsMatch(4, 6)).toEqual({ percent: 67, points: 1 });
    expect(skillsMatch(5, 6)).toEqual({ percent: 83, points: 2 });
    expect(skillsMatch(2, 6)).toEqual({ percent: 33, points: 0 });
    expect(skillsMatch(0, 0)).toBeNull();
  });
});

describe('keywords and requirements', () => {
  const posting = `Senior Product Manager
  We're looking for a product manager to own our payments roadmap.
  - 5+ years of product management experience in fintech or payments
  - Experience working with engineering and design on the payments roadmap
  - Strong stakeholder management and SQL skills
  - You'll partner with stakeholder management leads across fintech teams
  - Use SQL to measure roadmap outcomes
  Nice to have:
  - Experience with B2B SaaS`;

  it('finds the repeated words and phrases', () => {
    const found = keywords(posting);
    expect(found).toContain('payments roadmap');
    expect(found).toContain('stakeholder management');
    expect(found).toContain('sql');
    expect(found).toContain('fintech');
    expect(found).not.toContain('experience');
  });

  it('checks a resume for a keyword in any order', () => {
    expect(mentions('Led SQL reporting for the payments team', 'sql')).toBe(true);
    expect(mentions('Managed stakeholders', 'stakeholder management')).toBe(false);
  });

  it('pulls one requirement per line', () => {
    const reqs = requirements(posting);
    expect(reqs).toContain('5+ years of product management experience in fintech or payments');
    expect(reqs).toContain('Strong stakeholder management and SQL skills');
    expect(reqs).not.toContain('Nice to have:');
    expect(reqs.every((r) => !r.startsWith('-'))).toBe(true);
  });
});

describe('finding people', () => {
  it("lists the guide's six email patterns", () => {
    expect(emailPatterns('Jane', 'Doe', 'https://www.Example.com/about')).toEqual([
      'jane.doe@example.com',
      'jane@example.com',
      'janedoe@example.com',
      'jdoe@example.com',
      'janed@example.com',
      'jane_doe@example.com',
    ]);
    expect(emailPatterns('Zoë', "O'Brien", 'acme.ca')[0]).toBe('zoe.obrien@acme.ca');
    expect(emailPatterns('Jane', '', 'example.com')).toEqual([]);
  });

  it('builds a LinkedIn title search', () => {
    expect(linkedinSearch('Head of Marketing, Marketing Director')).toBe('("Head of Marketing" OR "Marketing Director")');
    expect(linkedinSearch('VP Sales')).toBe('"VP Sales"');
    expect(linkedinSearch('')).toBe('');
  });
});

describe('salary floor', () => {
  it('adds a 15% buffer to a year of costs', () => {
    expect(salaryFloor([2400, 300, 400, 800, 200, 300, 0, 300, 300])).toEqual({ monthly: 5000, annual: 60000, floor: 69000 });
    expect(salaryFloor([0, 0])).toBeNull();
  });
});
