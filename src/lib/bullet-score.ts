/**
 * Rule-based resume bullet scoring: five pass/fail checks, score out of 5.
 * Shared by the full Resume Bullet Scorer (src/components/tools/BulletScorerCoaching.tsx)
 * and the advent calendar's door 8, so both give the same answer.
 */

export const ACTION_VERBS = [
  "accelerated","achieved","administered","advanced","analyzed","architected","automated",
  "boosted","built","captured","championed","closed","coached","collaborated","completed",
  "consolidated","converted","coordinated","created","cut","decreased","delivered","deployed",
  "designed","developed","directed","drove","earned","eliminated","enabled","engineered",
  "established","exceeded","executed","expanded","facilitated","formalized","founded",
  "generated","grew","guided","headed","identified","implemented","improved","increased",
  "influenced","initiated","integrated","introduced","launched","led","leveraged","managed",
  "maximized","mentored","migrated","mobilized","modernized","negotiated","onboarded",
  "optimized","orchestrated","organized","outperformed","overhauled","partnered","piloted",
  "pioneered","planned","produced","programmed","propelled","published","raised","ranked",
  "rebuilt","reduced","redesigned","refactored","reformed","remodeled","reorganized",
  "replaced","rescued","resolved","restructured","revamped","reversed","scaled","secured",
  "simplified","slashed","sold","spearheaded","stabilized","standardized","steered",
  "streamlined","strengthened","surpassed","sustained","trained","transformed","tripled",
  "uncovered","unified","upgraded","utilized","won",
];

export const WEAK_PHRASES = [
  "helped","assisted","was responsible for","participated in","involved in",
  "contributed to","worked on","supported","duties included","tasked with",
  "handled","dealt with","was in charge of","was part of","played a role",
];

export interface Check {
  name: string;
  pass: boolean;
  suggestion: string;
}

export function scoreText(text: string): Check[] {
  const checks: Check[] = [];
  const trimmed = text.trim();
  if (!trimmed) return [];

  const firstWord = trimmed.split(/\s+/)[0].toLowerCase().replace(/[^a-z]/g, "");
  checks.push({
    name: "Starts with a strong action verb",
    pass: ACTION_VERBS.includes(firstWord),
    suggestion: "Start with a verb like 'Led', 'Built', 'Increased', or 'Delivered'. Not 'Responsible for' or 'Helped'.",
  });

  const hasNumbers = /\d/.test(text) || /\b(percent|percentage|million|billion|thousand|hundred|dozen|triple|double|half)\b/i.test(text);
  checks.push({
    name: "Contains numbers or metrics",
    pass: hasNumbers,
    suggestion: "Add specific numbers: revenue ($), users, percentage improvements, team size, or timeline.",
  });

  const hasImpact = /(result|impact|led to|which|saving|increasing|reducing|improving|generating|achieving|enabling|driving|delivering|producing|contributing|yielding|netting|securing|earning|growing|boosting|cutting|lowering|raising|adding|creating|preventing|eliminating)/i.test(text);
  checks.push({
    name: "Shows impact or result",
    pass: hasImpact,
    suggestion: "Show what happened because of your work. Add 'resulting in...', 'which led to...', or 'saving...'.",
  });

  const words = trimmed.split(/\s+/).length;
  checks.push({
    name: `Appropriate length (${words} words)`,
    pass: words >= 10 && words <= 30,
    suggestion: words < 10 ? "Too short. Add more detail about what you did and the result." : "Too long. Aim for 10-30 words. Cut filler.",
  });

  const lower = text.toLowerCase();
  const foundWeak = WEAK_PHRASES.filter((w) => lower.includes(w));
  checks.push({
    name: "No weak language",
    pass: foundWeak.length === 0,
    suggestion: foundWeak.length > 0
      ? `Replace "${foundWeak[0]}" with a specific action verb that shows what YOU did.`
      : "",
  });

  return checks;
}
