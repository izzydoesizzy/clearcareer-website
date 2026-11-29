import { describe, expect, it } from 'vitest';
import { alertSearches, cleanTitle, MAX_ALERT_TITLES, parsePlace } from '../../src/lib/advent-insights';

describe('job alert searches that keep working', () => {
  it('writes the LinkedIn and Indeed search as quoted titles joined by OR, and nothing else', () => {
    const s = alertSearches(['Customer Success Manager', 'Account Manager', 'Client Partner'], 'Toronto');
    expect(s.linkedin).toBe('"Customer Success Manager" OR "Account Manager" OR "Client Partner"');
    expect(s.indeed).toBe(s.linkedin);
    expect(s.google).toEqual(['"Customer Success Manager" hiring "Toronto"', '"Account Manager" hiring "Toronto"', '"Client Partner" hiring "Toronto"']);
  });

  it('never lets more than three titles in', () => {
    const s = alertSearches(['A one', 'B two', 'C three', 'D four', 'E five'], '');
    expect(s.titles).toHaveLength(MAX_ALERT_TITLES);
    expect(s.dropped).toEqual(['D four', 'E five']);
    expect(s.linkedin.split(' OR ')).toHaveLength(3);
  });

  it('strips Boolean words, brackets, wildcards and stray quotes people paste in', () => {
    const s = alertSearches(['"Product Manager" AND (fintech)', 'Product Owner*', 'NOT junior'], 'Toronto');
    for (const q of [s.linkedin, s.indeed, ...s.google]) {
      expect(q).not.toMatch(/\bAND\b|\bNOT\b|[()*[\]{}]/);
      expect((q.match(/"/g) ?? []).length % 2).toBe(0);
    }
    expect(s.titles).toEqual(['Product Manager fintech', 'Product Owner', 'junior']);
  });

  it('keeps titles to five words, and skips blanks and repeats', () => {
    expect(cleanTitle('Senior Manager of Customer Success Operations and Strategy')).toEqual({ title: 'Senior Manager of Customer Success', trimmed: true });
    const s = alertSearches(['', 'Data Analyst', 'data analyst', '  '], '');
    expect(s.titles).toEqual(['Data Analyst']);
    expect(s.linkedin).toBe('"Data Analyst"');
  });

  it('reads the place from day 1, city first, remote otherwise', () => {
    expect(parsePlace('Toronto, or remote')).toEqual({ city: 'Toronto', remote: true });
    expect(parsePlace('Remote')).toEqual({ city: '', remote: true });
    expect(parsePlace('Calgary')).toEqual({ city: 'Calgary', remote: false });
    expect(alertSearches(['Data Analyst'], 'Remote').google).toEqual(['"Data Analyst" remote hiring']);
    expect(alertSearches(['Data Analyst'], '').google).toEqual(['"Data Analyst" hiring']);
  });

  it('keeps every Google Alert to three parts at most', () => {
    const s = alertSearches(['Product Manager', 'Product Owner'], 'Vancouver or remote');
    for (const g of s.google) expect(g.match(/"[^"]+"|\S+/g)).toHaveLength(3);
  });
});
