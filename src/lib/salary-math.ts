/**
 * Salary maths shared by the full calculators and the advent calendar doors.
 */

/** Total earned over `years`, starting at `base` and growing by `raisePercent` each year. */
export function cumulativeEarnings(base: number, raisePercent: number, years: number): number {
  let total = 0;
  let current = base;
  for (let i = 0; i < years; i++) {
    total += current;
    current *= 1 + raisePercent / 100;
  }
  return total;
}

/** What time without that salary costs. Same split as the Opportunity Cost Calculator. */
export function opportunityCost(salary: number) {
  return { monthly: salary / 12, weekly: salary / 52, daily: salary / 260, hourly: salary / 2080 };
}

/** Whole-dollar formatting: 8333.3 becomes "$8,333". */
export function dollars(n: number): string {
  return `$${Math.round(n).toLocaleString('en-CA')}`;
}

/** "Increased by 40%, from 50,000 to 70,000." Null until both numbers are usable. */
export function percentChange(from: number, to: number): { percent: number; sentence: string } | null {
  if (!(from > 0) || !Number.isFinite(to) || to < 0 || to === from) return null;
  const percent = Math.round((Math.abs(to - from) / from) * 100);
  const verb = to > from ? 'Increased' : 'Reduced';
  const fmt = (n: number) => n.toLocaleString('en-CA');
  return { percent, sentence: `${verb} by ${percent}%, from ${fmt(from)} to ${fmt(to)}.` };
}

/** "$70K-$95K" becomes { low: 70000, high: 95000 }. Null if the text isn't a range. */
export function parseRange(text: string): { low: number; high: number } | null {
  const m = text.match(/\$?\s*([\d.]+)\s*K\s*-\s*\$?\s*([\d.]+)\s*K/i);
  if (!m) return null;
  return { low: Number(m[1]) * 1000, high: Number(m[2]) * 1000 };
}
