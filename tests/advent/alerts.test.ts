import { describe, expect, it } from 'vitest';
import { alertLinks, alertSearches, cleanTitle, indeedHost, MAX_ALERT_TITLES, parsePlace, peopleSearchLink } from '../../src/lib/advent-insights';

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

describe('links that open each search already filled in', () => {
  const titles = ['Senior Product Manager', 'Product Owner (Payments)', 'Group PM AND Lead'];

  it('opens LinkedIn, Indeed and Google Alerts with the exact searches', () => {
    const s = alertSearches(titles, 'Toronto, or remote');
    const l = alertLinks(s, 'Toronto, or remote');
    const li = new URL(l.linkedin);
    expect(li.origin + li.pathname).toBe('https://www.linkedin.com/jobs/search/');
    expect(li.searchParams.get('keywords')).toBe(s.linkedin);
    expect(li.searchParams.get('location')).toBe('Toronto');
    expect(li.searchParams.get('f_TPR')).toBe('r604800');
    expect(li.searchParams.get('f_WT')).toBeNull();
    const ind = new URL(l.indeed);
    expect(ind.host).toBe('ca.indeed.com');
    expect(ind.searchParams.get('q')).toBe(s.indeed);
    expect(ind.searchParams.get('l')).toBe('Toronto');
    expect(ind.searchParams.get('sort')).toBe('date');
    expect(l.google).toHaveLength(3);
    l.google.forEach((g, i) => {
      const u = new URL(g);
      expect(u.origin + u.pathname).toBe('https://www.google.com/alerts');
      expect(u.searchParams.get('q')).toBe(s.google[i]);
    });
    for (const link of [l.linkedin, l.indeed, ...l.google]) {
      const decoded = decodeURIComponent(link);
      expect(decoded).not.toMatch(/\bAND\b|\bNOT\b|[()[\]{}*]/);
      expect(link).not.toMatch(/\s/);
    }
  });

  it('remote only: Canada plus the Remote filter on LinkedIn, Remote on Indeed', () => {
    const s = alertSearches(['Data Analyst'], 'Remote');
    const l = alertLinks(s, 'Remote');
    const li = new URL(l.linkedin);
    expect(li.searchParams.get('location')).toBe('Canada');
    expect(li.searchParams.get('f_WT')).toBe('2');
    expect(new URL(l.indeed).searchParams.get('l')).toBe('Remote');
    expect(new URL(l.google[0]).searchParams.get('q')).toBe('"Data Analyst" remote hiring');
  });

  it('picks the right Indeed for the place, Canada by default', () => {
    expect(indeedHost('Toronto')).toBe('ca.indeed.com');
    expect(indeedHost('Vancouver, BC')).toBe('ca.indeed.com');
    expect(indeedHost('Remote')).toBe('ca.indeed.com');
    expect(indeedHost('Seattle, WA')).toBe('www.indeed.com');
    expect(indeedHost('London, UK')).toBe('uk.indeed.com');
    expect(indeedHost('Sydney')).toBe('au.indeed.com');
  });

  it('opens a LinkedIn people search for day 12', () => {
    const u = new URL(peopleSearchLink('("Head of Marketing" OR "Marketing Director")', 'Wealthsimple'));
    expect(u.origin + u.pathname).toBe('https://www.linkedin.com/search/results/people/');
    expect(u.searchParams.get('keywords')).toBe('("Head of Marketing" OR "Marketing Director") "Wealthsimple"');
    expect(u.searchParams.get('origin')).toBe('GLOBAL_SEARCH_HEADER');
  });
});
