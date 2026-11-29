/**
 * Door ratings: how useful people found each advent door, kept in a Google Sheet in Izzy's Drive.
 *
 * Anonymous. Each browser gets a random id, so a changed rating replaces the old row
 * instead of adding another. No email is ever stored here.
 *
 * The sheet is created the first time someone rates a door ("ClearCareer Advent 2026: door
 * ratings", in the Drive root). GOOGLE_ADVENT_SHEET_ID pins a specific sheet instead.
 * Server only.
 */
import { adventChallenges } from '../data/advent';
import { google, googleReady, type GoogleEnv } from './google';

export const RATINGS_SHEET_NAME = 'ClearCareer Advent 2026: door ratings';
export const RATINGS_TAB = 'Ratings';
export const SUMMARY_TAB = 'Summary';
export const RATINGS_HEADERS = ['When', 'Key', 'Day', 'Door', 'Stars', 'Comment', 'Site'];
const SPREADSHEET = 'application/vnd.google-apps.spreadsheet';

export interface Rating {
  day: number;
  stars: number;
  id: string;
  comment: string;
}

/** A rating from the browser, or null if anything about it is off. */
export function parseRating(body: unknown): Rating | null {
  if (!body || typeof body !== 'object') return null;
  const b = body as Record<string, unknown>;
  const day = Number(b.day);
  const stars = Number(b.stars);
  const id = typeof b.id === 'string' ? b.id : '';
  if (!Number.isInteger(day) || day < 1 || day > adventChallenges.length) return null;
  if (!Number.isInteger(stars) || stars < 1 || stars > 5) return null;
  if (!/^[a-z0-9]{8,32}$/i.test(id)) return null;
  const comment = typeof b.comment === 'string' ? b.comment.replace(/\s+/g, ' ').trim().slice(0, 500) : '';
  return { day, stars, id, comment };
}

/** One person's rating of one door. */
export const ratingKey = (r: Rating) => `${r.id}-${r.day}`;

/** A sheet treats a leading = + - or @ as a formula. Comments are text, so they never run. */
const asText = (s: string) => (/^[=+\-@]/.test(s) ? `'${s}` : s);

export function ratingRow(r: Rating, site: string, now = new Date()): string[] {
  const when = now.toISOString().replace('T', ' ').slice(0, 16);
  return [when, ratingKey(r), String(r.day), adventChallenges[r.day - 1].title, String(r.stars), asText(r.comment), site];
}

/** The Summary tab: each door's count, average and comments, live site only. */
export function summaryRows(): (string | number)[][] {
  const live = `${RATINGS_TAB}!G:G,"production"`;
  return [
    ['Day', 'Door', 'Ratings', 'Average stars', 'Comments'],
    ...adventChallenges.map((c, i) => {
      const row = i + 2;
      const day = `${RATINGS_TAB}!C:C,A${row}`;
      return [
        c.day,
        c.title,
        `=COUNTIFS(${day},${live})`,
        `=IFERROR(ROUND(AVERAGEIFS(${RATINGS_TAB}!E:E,${day},${live}),1),"")`,
        `=COUNTIFS(${day},${live},${RATINGS_TAB}!F:F,"<>")`,
      ];
    }),
  ];
}

export interface RatingsEnv extends GoogleEnv {
  GOOGLE_ADVENT_SHEET_ID?: string;
}

let cachedSheet = '';

/** For tests. */
export function forgetRatingsSheet() {
  cachedSheet = '';
}

/** Save one rating. Returns false (and does nothing) when Google isn't set up. */
export async function saveRating(env: RatingsEnv, r: Rating, site: string): Promise<boolean> {
  if (!googleReady(env)) return false;
  const g = google(env);
  if (!cachedSheet) {
    cachedSheet =
      env.GOOGLE_ADVENT_SHEET_ID ||
      (await g.findFile(RATINGS_SHEET_NAME, SPREADSHEET)) ||
      (await g.createSheet(RATINGS_SHEET_NAME, [
        { title: RATINGS_TAB, rows: [RATINGS_HEADERS] },
        { title: SUMMARY_TAB, rows: summaryRows() },
      ]));
  }
  const row = ratingRow(r, site);
  const cells = Object.fromEntries(['A', 'B', 'C', 'D', 'E', 'F', 'G'].map((col, i) => [col, row[i]]));
  const updated = await g.updateRowByEmail(cachedSheet, RATINGS_TAB, ratingKey(r), cells);
  if (!updated) await g.appendRow(cachedSheet, `${RATINGS_TAB}!A:G`, row);
  return true;
}
