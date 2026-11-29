/**
 * Private, unlisted page: all 24 advent challenges in one scroll, for review.
 * Not linked anywhere, kept out of the sitemap, and marked noindex (meta tag + X-Robots-Tag header in vercel.json).
 * The address is random on purpose. Don't add it to robots.txt: that would advertise it.
 */
import type { APIRoute } from 'astro';
import { buildAdventReview } from '../../lib/advent-review.js';

export const prerender = true;

export const GET: APIRoute = () =>
  new Response(buildAdventReview(), { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
