import { describe, it, expect } from 'vitest';
import { adventEmails } from '../../src/lib/email/advent';
import { adventEmailCopy, ADVENT_INVITATION } from '../../src/data/advent-emails';
import { adventChallenges } from '../../src/data/advent';
import { adventTools } from '../../src/data/advent-tools';
import { ADVENT_CONSENT_TEXT } from '../../src/lib/consent';
import { buildAdventGallery } from '../../src/lib/email/advent-gallery';

const emails = adventEmails();
/** What a reader sees: tags and entities stripped back to text. */
const visible = (html: string) =>
  html
    .replace(/<style[\s\S]*?<\/style>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&[a-z#0-9]+;/gi, ' ')
    .replace(/\s+/g, ' ');
const squash = (s: string) => s.replace(/\s+/g, ' ').trim();

describe('advent daily emails', () => {
  it('has one for each of the 24 doors, with its own subject', () => {
    expect(emails.map((e) => e.day)).toEqual(adventChallenges.map((c) => c.day));
    expect(emails).toHaveLength(24);
    expect(new Set(emails.map((e) => e.subject)).size).toBe(24);
    expect(new Set(emails.map((e) => e.name)).size).toBe(24);
    for (const e of emails) {
      expect(e.subject.length, `door ${e.day} subject`).toBeLessThanOrEqual(60);
      expect(e.preheader.length, `door ${e.day} preheader`).toBeGreaterThan(10);
      expect(e.sendAt).toBe(`2026-12-${String(e.day).padStart(2, '0')} 07:00`);
    }
  });

  it('links each email to its own door, already signed in', () => {
    for (const e of emails) {
      const pad = String(e.day).padStart(2, '0');
      expect(e.html).toContain(`https://joinclearcareer.com/advent?door=${e.day}&amp;sub=1&amp;utm_source=email&amp;utm_medium=advent&amp;utm_campaign=advent-${pad}`);
      expect(e.html).toContain(`Open door ${e.day}`);
    }
  });

  it('carries the whole challenge, so nobody has to click to do it', () => {
    for (const e of emails) {
      const c = adventChallenges[e.day - 1];
      const seen = visible(e.html);
      expect(seen, `door ${e.day} title`).toContain(c.title);
      for (const step of c.steps) expect(seen, `door ${e.day} step`).toContain(squash(step));
      expect(seen, `door ${e.day} closer`).toContain(c.closer);
      for (const block of adventTools[e.day]) {
        if (block.kind === 'template') expect(seen, `door ${e.day} ${block.id}`).toContain(squash(block.text));
        if (block.kind === 'snippets') for (const item of block.items) expect(seen, `door ${e.day} ${block.id}`).toContain(squash(item.text));
        if ('email' in block) for (const line of block.email) expect(seen, `door ${e.day} ${block.id}`).toContain(line);
        if (block.kind === 'pitch') for (const para of block.body) expect(seen, `door ${e.day} pitch`).toContain(para);
        if (block.kind === 'prompt') expect(seen, `door ${e.day} ${block.id}`).toContain(squash(block.text));
        if (block.kind === 'notes') for (const field of block.fields) expect(seen, `door ${e.day} ${block.id}`).toContain(field.label);
      }
    }
  });

  it('asks how useful the door was, with five star links to that same door', () => {
    for (const e of emails) {
      expect(visible(e.html), `door ${e.day}`).toContain("How useful was today's door?");
      for (let n = 1; n <= 5; n++) expect(e.html, `door ${e.day} star ${n}`).toContain(`/advent?door=${e.day}&amp;sub=1&amp;rate=${n}&amp;`);
      expect(e.html).not.toContain('rate=6');
    }
  });

  it('only links to the door and to Land and Level Up (and, on day 5, the free call)', () => {
    for (const e of emails) {
      const body = e.html.slice(e.html.indexOf('<body'), e.html.indexOf('<!-- Social Links -->'));
      const links = [...body.matchAll(/href="([^"]+)"/g)].map((m) => m[1].split('?')[0]);
      const allowed = ['https://joinclearcareer.com/advent', 'https://joinclearcareer.com/land-and-level-up'];
      if (e.day === 5) allowed.push('https://joinclearcareer.com/book-a-call');
      for (const link of links) {
        expect(allowed, `door ${e.day}: ${link}`).toContain(link);
      }
      if (e.day === 5) expect(links).toContain('https://joinclearcareer.com/book-a-call');
      expect(links).toContain('https://joinclearcareer.com/land-and-level-up');
    }
  });

  it('gives the same Land and Level Up invitation every day, with nothing that goes out of date', () => {
    const stale = /founding|December 7|Dec\.? 7|\bseats?\b|Black Friday|\$1,200|\$960|\$2,297|\$49|starts Monday|6-week|16 seats/i;
    for (const e of emails) {
      // The header carries the day's own date (door 7 is December 7), which is fine.
      const seen = visible(e.html).replace(/Door \d+ of 24 \w+, December \d+/, '');
      // Day 5 carries its own invitation inside the challenge, so the standing one is left off.
      if (e.day === 5) {
        expect(seen).not.toContain(ADVENT_INVITATION.body);
        expect(seen).toContain('Want to make that number smaller?');
        expect(seen).toContain('Book a free fit call');
      } else {
        expect(seen).toContain(ADVENT_INVITATION.heading);
        expect(seen).toContain(ADVENT_INVITATION.body);
      }
      expect(seen, `door ${e.day}`).not.toMatch(stale);
    }
  });

  it('has the legal footer: mailing address, unsubscribe, and why they got it', () => {
    for (const e of emails) {
      expect(e.html).toContain('710-20 Tubman Ave');
      expect(e.html).toContain('{{ unsubscribe }}');
      expect(e.html).toContain('signed up for the ClearCareer advent calendar');
      expect(e.html).toContain('{{ contact.FIRSTNAME | default : "friend" }}');
    }
  });

  it('keeps to the copy rules', () => {
    const banned = /\b(leverage|utilize|delve|robust|seamless|compelling|comprehensive|innovative|impactful|facilitate|landscape|unlock|embark|harness)\b/i;
    for (const copy of adventEmailCopy) {
      const words = [copy.subject, copy.preheader, ...copy.note].join(' ');
      expect(words, `door ${copy.day}`).not.toMatch(/[—–]/);
      expect(words, `door ${copy.day}`).not.toMatch(banned);
      const length = copy.note.join(' ').split(/\s+/).length;
      expect(length, `door ${copy.day} note length`).toBeGreaterThanOrEqual(35);
      expect(length, `door ${copy.day} note length`).toBeLessThanOrEqual(120);
    }
    for (const e of emails) expect(visible(e.html), `door ${e.day}`).not.toMatch(/[—–]/);
    expect(ADVENT_CONSENT_TEXT).not.toMatch(/[—–]/);
    expect(ADVENT_CONSENT_TEXT).toContain('Land and Level Up');
  });

  it('stays small enough for inboxes not to clip it', () => {
    for (const e of emails) expect(e.html.length, `door ${e.day}`).toBeLessThan(100_000);
  });
});

describe('the career project', () => {
  it('gives day 1 the project instructions to paste in', () => {
    const seen = visible(emails[0].html);
    expect(seen).toContain("You're my job search coach.");
    expect(seen).toContain("In Claude, add it to the project's knowledge as text.");
  });

  it('reminds people to save their work on the days that make something', () => {
    for (const e of emails) {
      const keeps = e.day > 1 && adventTools[e.day].some((b) => 'save' in b && b.save);
      expect(visible(e.html).includes('copy it into your career project, the one we set up on day 1'), `door ${e.day}`).toBe(keeps);
    }
  });
});

describe('private page with all the advent emails', () => {
  const page = buildAdventGallery();

  it('shows all 24, in order, with subject and preview text', () => {
    expect((page.match(/<section id="door-/g) || []).length).toBe(24);
    expect((page.match(/<iframe /g) || []).length).toBe(24);
    for (const e of emails) {
      expect(page).toContain(`<section id="door-${e.day}">`);
      expect(page).toContain(`href="#door-${e.day}"`);
    }
    expect(page.indexOf('id="door-1"')).toBeLessThan(page.indexOf('id="door-24"'));
  });

  it('tells search engines to stay away', () => {
    expect(page).toContain('<meta name="robots" content="noindex, nofollow">');
  });

  it('shows the greeting a subscriber would see, not the raw tags', () => {
    expect(page).not.toContain('{{ contact.FIRSTNAME');
    expect(page).not.toContain('{{ unsubscribe }}');
    expect(page).toContain('Hey friend,');
  });
});
