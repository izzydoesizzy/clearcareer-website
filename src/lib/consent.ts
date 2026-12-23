/**
 * Email consent wording. One place, so every form says the same thing and the
 * server can record exactly what the person agreed to (CASL / CAN-SPAM / GDPR).
 *
 * Rules these follow:
 * - The box is never pre-ticked.
 * - The free resource is sent whether or not the box is ticked.
 * - The wording says who is asking, what they will get, and how to stop.
 * - If you change the wording, bump CONSENT_VERSION so old records stay accurate.
 */
export const CONSENT_VERSION = 'v1-2026-11-21';

export const CONSENT_TEXT =
  "Yes, also email me career tips and a short series this week about salary negotiation, the cost of a long search, and ClearCareer's Land and Level Up group. I can unsubscribe at any time.";

/** Shown under the footer newsletter form, where subscribing is the whole point. */
export const NEWSLETTER_CONSENT_TEXT =
  'By subscribing, you agree to get weekly career tips and occasional emails from ClearCareer about its programs, including Land and Level Up. Unsubscribe any time.';

/**
 * Shown on the advent calendar signup. The calendar opens whether or not the box is ticked.
 * The daily emails carry an invitation to Land and Level Up, so the wording names it.
 */
export const ADVENT_CONSENT_TEXT =
  "Yes, email me each day's challenge, plus career tips and news about ClearCareer's programs, including Land and Level Up. I can unsubscribe at any time.";

/**
 * Shown on the free Claude skill download pages (/skills). The skill downloads whether or not the box is ticked.
 * Ticking it adds the person to the skills welcome series, which mentions ClearCareer's programs.
 */
export const SKILLS_CONSENT_TEXT =
  "Yes, also email me a few tips on getting the most out of these skills in my job search, plus career tips and news about ClearCareer's programs, including Land and Level Up. I can unsubscribe at any time.";

export const CONSENT_SENDER_LINE = 'Sent by ClearCareer, 710-20 Tubman Ave, Toronto, ON M5A 0M8, Canada.';
