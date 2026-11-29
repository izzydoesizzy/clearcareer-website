import { describe, expect, it } from 'vitest';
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
