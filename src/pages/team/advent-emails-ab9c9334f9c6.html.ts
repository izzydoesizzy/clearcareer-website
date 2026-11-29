/**
 * Private, unlisted page: all 24 daily advent calendar emails, as they would be sent.
 * Not linked anywhere, kept out of the sitemap, and marked noindex (meta tag + X-Robots-Tag header in vercel.json).
 * The address is random on purpose. Don't add it to robots.txt: that would advertise it.
 */
import type { APIRoute } from 'astro';
import { buildAdventGallery } from '../../lib/email/advent-gallery.js';

export const prerender = true;

export const GET: APIRoute = () =>
  new Response(buildAdventGallery(), { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
