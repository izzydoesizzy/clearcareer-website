import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { adventChallenges } from '../../src/data/advent';
import { adventTools } from '../../src/data/advent-tools';
import { ADVENT_FEEDS, buildAdventReview, inputCounts, toolInputs } from '../../src/lib/advent-review';

describe('private page with every advent challenge', () => {
  const page = buildAdventReview();

  it('shows all 24, in order, with a contents list', () => {
    expect((page.match(/<section id="day-/g) || []).length).toBe(24);
    for (const c of adventChallenges) expect(page).toContain(`href="#day-${c.day}"`);
    expect(page.indexOf('id="day-1"')).toBeLessThan(page.indexOf('id="day-24"'));
  });

  it('tells search engines to stay away', () => {
    expect(page).toContain('<meta name="robots" content="noindex, nofollow">');
  });

  it('prints every prompt and template in full', () => {
    const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    for (const block of Object.values(adventTools).flat()) {
      if (block.kind === 'prompt' || block.kind === 'template') expect(page, block.id).toContain(esc(block.text));
    }
  });

  it('knows what every tool asks for, and only points at real doors', () => {
    for (const [day, blocks] of Object.entries(adventTools)) {
      for (const block of blocks) for (const input of toolInputs(block, Number(day))) if (input.from) expect(input.from, `${day} ${block.id}`).toBeLessThanOrEqual(Number(day));
    }
    for (const [from, to] of Object.entries(ADVENT_FEEDS)) for (const d of to) expect(d).toBeGreaterThan(Number(from));
    expect(inputCounts(2).typed).toBe(0);
    expect(inputCounts(7).typed).toBe(0);
  });
});

describe('private page with every door, as people see it', () => {
  const read = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');
  const page = read('src/pages/team/advent-doors-4b656122c00d.astro');

  it('is noindex, under /team/, and linked from the text version', () => {
    expect(page).toMatch(/<BaseLayout[^>]*\bnoindex\b/);
    expect(read('astro.config.mjs')).toContain("!p.startsWith('/team/')");
    expect(read('vercel.json')).toContain('"source": "/team/(.*)"');
    expect(buildAdventReview()).toContain('href="/team/advent-doors-4b656122c00d"');
  });

  it('renders on the client only, so saved answers never clash with the server', () => {
    expect(page).toContain('client:only="react"');
  });

  it('never sends ratings', () => {
    expect(read('src/components/advent/DoorGallery.tsx')).toContain('rateLive={false}');
  });
});
