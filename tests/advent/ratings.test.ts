import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  forgetRatingsSheet,
  parseRating,
  ratingKey,
  ratingRow,
  RATINGS_HEADERS,
  RATINGS_SHEET_NAME,
  saveRating,
  summaryRows,
} from '../../src/lib/advent-ratings';

const good = { day: 9, stars: 4, id: 'abc123def456', comment: '' };

describe('reading a rating from the browser', () => {
  it('takes a clean one', () => {
    expect(parseRating(good)).toEqual(good);
    expect(parseRating({ ...good, day: '9', stars: '4' })).toEqual(good);
  });

  it('turns away anything off', () => {
    for (const bad of [null, 'x', { ...good, day: 0 }, { ...good, day: 25 }, { ...good, stars: 0 }, { ...good, stars: 6 }, { ...good, stars: 3.5 }, { ...good, id: 'short' }, { ...good, id: 'has spaces in it' }, { ...good, id: 'a'.repeat(40) }])
      expect(parseRating(bad), JSON.stringify(bad)).toBeNull();
  });

  it('keeps comments short and on one line', () => {
    expect(parseRating({ ...good, comment: '  more\n\nexamples  ' })?.comment).toBe('more examples');
    expect(parseRating({ ...good, comment: 'x'.repeat(900) })?.comment).toHaveLength(500);
    expect(parseRating({ ...good, comment: 42 })?.comment).toBe('');
  });
});

describe('the ratings sheet', () => {
  it('writes one row per person per door, and never runs a comment as a formula', () => {
    const row = ratingRow({ ...good, comment: '=HYPERLINK("x")' }, 'production', new Date('2026-12-09T14:05:00Z'));
    expect(row).toEqual(['2026-12-09 14:05', 'abc123def456-9', '9', 'Score a job before you apply', '4', `'=HYPERLINK("x")`, 'production']);
    expect(row).toHaveLength(RATINGS_HEADERS.length);
    expect(ratingKey(good)).toBe('abc123def456-9');
  });

  it('sums up each door from the live site only', () => {
    const rows = summaryRows();
    expect(rows).toHaveLength(25);
    expect(rows[0]).toEqual(['Day', 'Door', 'Ratings', 'Average stars', 'Comments']);
    expect(rows[9]).toEqual([
      9,
      'Score a job before you apply',
      '=COUNTIFS(Ratings!C:C,A10,Ratings!G:G,"production")',
      '=IFERROR(ROUND(AVERAGEIFS(Ratings!E:E,Ratings!C:C,A10,Ratings!G:G,"production"),1),"")',
      '=COUNTIFS(Ratings!C:C,A10,Ratings!G:G,"production",Ratings!F:F,"<>")',
    ]);
  });
});

describe('saving a rating', () => {
  const env = { GOOGLE_CLIENT_ID: 'id', GOOGLE_CLIENT_SECRET: 'secret', GOOGLE_REFRESH_TOKEN: 'token' };
  let calls: { url: string; method: string; body: string }[];
  let existing: string[][];
  let found: string;

  beforeEach(() => {
    forgetRatingsSheet();
    calls = [];
    existing = [['Key']];
    found = '';
    vi.stubGlobal('fetch', async (url: string, init: RequestInit = {}) => {
      const method = init.method || 'GET';
      calls.push({ url, method, body: String(init.body ?? '') });
      const json = (data: unknown) => new Response(JSON.stringify(data), { status: 200 });
      if (url.includes('oauth2')) return json({ access_token: 't', expires_in: 3600 });
      if (url.includes('/drive/v3/files?')) return json({ files: found ? [{ id: found }] : [] });
      if (url.endsWith('/v4/spreadsheets') && method === 'POST') return json({ spreadsheetId: 'new-sheet' });
      if (url.includes('/values/') && url.includes('B%3AB') && method === 'GET') return json({ values: existing });
      return json({});
    });
  });

  afterEach(() => vi.unstubAllGlobals());

  it('does nothing without Google', async () => {
    expect(await saveRating({}, good, 'production')).toBe(false);
    expect(calls).toHaveLength(0);
  });

  it('creates the sheet the first time, with both tabs, then appends', async () => {
    expect(await saveRating(env, good, 'production')).toBe(true);
    const create = calls.find((c) => c.url.endsWith('/v4/spreadsheets'))!;
    expect(JSON.parse(create.body).properties.title).toBe(RATINGS_SHEET_NAME);
    const fill = calls.find((c) => c.url.includes('new-sheet/values:batchUpdate'))!;
    expect(JSON.parse(fill.body).data.map((d: { range: string }) => d.range)).toEqual(['Ratings!A1', 'Summary!A1']);
    const append = calls.find((c) => c.url.includes(':append'))!;
    expect(append.url).toContain('new-sheet');
    expect(JSON.parse(append.body).values[0][1]).toBe('abc123def456-9');
  });

  it('reuses the sheet it finds, and updates a changed rating in place', async () => {
    found = 'old-sheet';
    existing = [['Key'], ['abc123def456-9']];
    await saveRating(env, { ...good, stars: 2, comment: 'More examples' }, 'production');
    expect(calls.some((c) => c.url.endsWith('/v4/spreadsheets'))).toBe(false);
    expect(calls.some((c) => c.url.includes(':append'))).toBe(false);
    const update = calls.find((c) => c.url.includes('old-sheet/values:batchUpdate'))!;
    const data = JSON.parse(update.body).data as { range: string; values: string[][] }[];
    expect(data.find((d) => d.range === 'Ratings!E2')?.values[0][0]).toBe('2');
    expect(data.find((d) => d.range === 'Ratings!F2')?.values[0][0]).toBe('More examples');
  });

  it('remembers the sheet, so later ratings skip the search', async () => {
    found = 'old-sheet';
    await saveRating(env, good, 'production');
    const searches = calls.filter((c) => c.url.includes('/drive/v3/files?')).length;
    await saveRating(env, { ...good, day: 10 }, 'production');
    expect(calls.filter((c) => c.url.includes('/drive/v3/files?')).length).toBe(searches);
  });

  it('uses a pinned sheet when one is set', async () => {
    await saveRating({ ...env, GOOGLE_ADVENT_SHEET_ID: 'pinned' }, good, 'production');
    expect(calls.some((c) => c.url.includes('/drive/v3/files?'))).toBe(false);
    expect(calls.some((c) => c.url.includes('pinned'))).toBe(true);
  });
});
