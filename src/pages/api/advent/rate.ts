import type { APIRoute } from 'astro';
import { parseRating, saveRating } from '../../../lib/advent-ratings';
import { serverEnv } from '../../../lib/server-env';

export const prerender = false;

/** A star rating from an advent door. Anonymous; never stops the page if the sheet is down. */
export const POST: APIRoute = async ({ request }) => {
  let body: unknown = null;
  try {
    body = await request.json();
  } catch {
    /* falls through to the 400 */
  }
  const rating = parseRating(body);
  if (!rating) return new Response(JSON.stringify({ ok: false }), { status: 400, headers: { 'Content-Type': 'application/json' } });

  const env = serverEnv();
  const site = env.VERCEL_ENV || 'local';
  try {
    const saved = await saveRating(env, rating, site);
    if (!saved) console.warn('advent rating not saved: Google is not set up');
  } catch (e) {
    console.error('advent rating failed:', e);
  }
  return new Response(JSON.stringify({ ok: true }), { status: 202, headers: { 'Content-Type': 'application/json' } });
};
