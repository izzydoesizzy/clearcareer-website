import { COLORS, SITE_URL } from './constants.js';

/** December Glow Up pricing ends Thursday, December 24, 2026 at 11:59 pm ET (UTC-5). */
export const DEAL_ENDS_AT = new Date('2026-12-25T04:59:59Z');

export function dealIsLive(now: Date = new Date()): boolean {
  return now.getTime() <= DEAL_ENDS_AT.getTime();
}

export function dealUrl(medium: string): string {
  return `${SITE_URL}/land-and-level-up?utm_source=email&utm_medium=${encodeURIComponent(medium)}&utm_campaign=llu-launch-2026`;
}

/**
 * One short P.S. about Land and Level Up. Mentions the December Glow Up deal until it ends, then the January start,
 * then returns '' once the cohort has started, so old code never advertises something stale.
 * Only add this to emails going to people who opted in to marketing.
 */
/** The 6-week program now starts in January 2027 (exact date not set yet). After this, the P.S. goes quiet. */
export const COHORT_STARTS_AT = new Date('2027-01-01T05:00:00Z');

export function dealPostscript(medium = 'resource', style: 'light' | 'dark' = 'light', now: Date = new Date()): string {
  if (now.getTime() >= COHORT_STARTS_AT.getTime()) return '';
  const text = style === 'dark' ? 'rgba(255,255,255,0.85)' : COLORS.heading;
  const link = style === 'dark' ? '#ffffff' : COLORS.blue;
  const line = dealIsLive(now)
    ? 'My new Land and Level Up group starts in January. December Glow Up pricing ends Thursday, December 24.'
    : "My new Land and Level Up group starts in January. Seats are open until then.";
  return `<p style="margin:0 0 20px;color:${text};font-size:13px;line-height:1.5;"><strong>P.S.</strong> ${line} <a href="${dealUrl(medium)}" style="color:${link};font-weight:600;text-decoration:underline;">See the details</a></p>`;
}

/** The same P.S. as a table row, for the report emails that build their own HTML. */
export function dealPostscriptRow(medium = 'tool-report'): string {
  const p = dealPostscript(medium, 'light');
  if (!p) return '';
  return `<tr><td style="padding:16px 32px 0; background:white; text-align:center;">${p}</td></tr>`;
}
