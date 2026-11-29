import type { ReactElement } from 'react';
import type { AdventIcon } from '../../data/advent';

/**
 * 24 flat holiday icons, one per door. Drawn on a 64 x 64 grid and coloured with the
 * --ic-* variables from advent.css, so they sit on the cream inside of every door.
 */

const RED = 'var(--ic-red)';
const RED_D = 'var(--ic-red-dark)';
const GREEN = 'var(--ic-green)';
const GREEN_D = 'var(--ic-green-dark)';
const GOLD = 'var(--ic-gold)';
const GOLD_D = 'var(--ic-gold-dark)';
const CREAM = 'var(--ic-cream)';
const WHITE = '#ffffff';
const BROWN = 'var(--ic-brown)';
const BROWN_D = 'var(--ic-brown-dark)';
const ICE = 'var(--ic-ice)';
const NIGHT = 'var(--ic-night)';

/** Path for an n-point star. */
export function starPath(cx: number, cy: number, outer: number, inner: number, points = 5): string {
  let d = '';
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (Math.PI * i) / points - Math.PI / 2;
    d += `${i === 0 ? 'M' : 'L'}${(cx + r * Math.cos(a)).toFixed(2)} ${(cy + r * Math.sin(a)).toFixed(2)}`;
  }
  return `${d}Z`;
}

const round = { strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' } as const;

const ICONS: Record<AdventIcon, ReactElement> = {
  lantern: (
    <>
      <path d="M24 15a8 8 0 0 1 16 0" stroke={GOLD_D} strokeWidth="3" {...round} />
      <rect x="21" y="14" width="22" height="7" rx="2.5" fill={GREEN_D} />
      <rect x="17" y="21" width="30" height="30" rx="5" fill={GREEN_D} />
      <rect x="21" y="25" width="22" height="22" rx="3" fill={CREAM} />
      <circle cx="32" cy="37" r="9" fill={GOLD} opacity="0.35" />
      <path d="M32 28c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z" fill={GOLD} />
      <path d="M32 35c2 2.5 3 4 3 5.5a3 3 0 0 1-6 0c0-1.5 1-3 3-5.5z" fill={RED} />
      <rect x="14" y="50" width="36" height="6" rx="3" fill={GOLD_D} />
    </>
  ),
  bell: (
    <>
      <path d="M32 13c-9 0-14 7-14 17v8l-6 8h40l-6-8v-8c0-10-5-17-14-17z" fill={GOLD} />
      <path d="M12 46h40v3a3 3 0 0 1-3 3H15a3 3 0 0 1-3-3z" fill={GOLD_D} />
      <circle cx="32" cy="55" r="4.5" fill={RED} />
      <path d="M23 24c1-4 4-6.5 7.5-7" stroke={WHITE} strokeWidth="2.5" opacity="0.7" {...round} />
      <path d="M32 13l-10-7v12z" fill={RED} />
      <path d="M32 13l10-7v12z" fill={RED} />
      <circle cx="32" cy="12.5" r="3.5" fill={RED_D} />
    </>
  ),
  star: (
    <>
      <path d={starPath(32, 33, 24, 10.5)} fill={GOLD} />
      <path d={starPath(32, 33, 13, 5.6)} fill="#fff" opacity="0.45" />
      <path d={starPath(53, 12, 5.5, 1.8, 4)} fill={GOLD_D} />
      <path d={starPath(11, 50, 4.5, 1.5, 4)} fill={GOLD_D} />
    </>
  ),
  stocking: (
    <>
      <path
        d="M23 17h19v19c0 2 1 3.5 2.5 5l4 4c4.5 4.5 3.5 11-2 13-3.5 1.3-7.5.3-10.5-2.5L25.5 44c-1.7-1.7-2.5-3.5-2.5-6z"
        fill={RED}
      />
      <path d="M34.5 53.5l8-8.5 5.5 5.5c2.5 3.5 1 7.5-2.5 8.5-3.5 1-7.5 0-10.5-2.5z" fill={GREEN} />
      <rect x="19.5" y="8" width="26" height="12" rx="4" fill={CREAM} stroke={GOLD_D} strokeWidth="1.5" />
      <path d={starPath(32.5, 29.5, 4.5, 1.8)} fill={GOLD} />
      <circle cx="29" cy="39" r="1.8" fill={CREAM} />
      <circle cx="37" cy="37" r="1.8" fill={CREAM} />
    </>
  ),
  gift: (
    <>
      <rect x="12" y="29" width="40" height="26" rx="3" fill={RED} />
      <rect x="9" y="20" width="46" height="11" rx="3" fill={RED_D} />
      <rect x="28" y="20" width="8" height="35" fill={GOLD} />
      <path d="M32 20c-4-10-15-11-15-4.5S27 21 32 20z" fill={GOLD} />
      <path d="M32 20c4-10 15-11 15-4.5S37 21 32 20z" fill={GOLD} />
      <circle cx="32" cy="19" r="3.5" fill={GOLD_D} />
    </>
  ),
  mug: (
    <>
      <path d="M45 31h4a7 7 0 0 1 0 14h-4" stroke={RED_D} strokeWidth="4.5" {...round} />
      <path d="M13 27h32v17a11 11 0 0 1-11 11H24a11 11 0 0 1-11-11z" fill={RED} />
      <rect x="12" y="24" width="34" height="7" rx="3.5" fill={BROWN} />
      <rect x="18" y="21" width="8" height="7" rx="2" fill={WHITE} stroke={GOLD_D} strokeWidth="1" />
      <rect x="28" y="20" width="8" height="7" rx="2" fill={WHITE} stroke={GOLD_D} strokeWidth="1" />
      <path d={starPath(29, 42, 6.5, 2.2, 4)} fill={CREAM} />
      <path d="M22 15c-3-3 3-4.5 0-8M34 14c-3-3 3-4.5 0-8" stroke={GOLD_D} strokeWidth="2.5" {...round} />
    </>
  ),
  candle: (
    <>
      <circle cx="32" cy="17" r="12" fill={GOLD} opacity="0.3" />
      <path d="M32 6c4.5 5.5 6 9 6 11.5a6 6 0 0 1-12 0c0-2.5 1.5-6 6-11.5z" fill={GOLD} />
      <path d="M32 13c2 2.5 3 4 3 5.5a3 3 0 0 1-6 0c0-1.5 1-3 3-5.5z" fill={RED} />
      <rect x="25" y="25" width="14" height="26" rx="2" fill={RED} />
      <path d="M25 27a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v5c-2 2-3-2-5 0s-3 2-5 0-2 1-4 0z" fill={CREAM} />
      <ellipse cx="32" cy="53" rx="20" ry="4.5" fill={GOLD_D} />
      <path d="M11 50c2-9 10-10 14-4-3 5-9 6.5-14 4z" fill={GREEN} />
      <path d="M53 50c-2-9-10-10-14-4 3 5 9 6.5 14 4z" fill={GREEN} />
      <circle cx="28.5" cy="49" r="3" fill={RED_D} />
      <circle cx="35.5" cy="49" r="3" fill={RED_D} />
    </>
  ),
  mitten: (
    <>
      <path d="M43 31c3-6 11-3 9 4-1 4-5 6-9 7z" fill={RED_D} />
      <path d="M18 43V26a13 13 0 0 1 26 0v17z" fill={RED} />
      <rect x="15" y="42" width="32" height="13" rx="4" fill={CREAM} stroke={GOLD_D} strokeWidth="1.5" />
      <path d="M22 46v5M27 46v5M32 46v5M37 46v5M42 46v5" stroke={GOLD_D} strokeWidth="1.5" {...round} />
      <path d="M31 21v14M24 28h14M26 23l10 10M36 23L26 33" stroke={CREAM} strokeWidth="2.2" {...round} />
    </>
  ),
  snowflake: (
    <>
      <circle cx="32" cy="32" r="27" fill={GREEN} />
      <g stroke={CREAM} strokeWidth="3" {...round}>
        <path d="M32 11v42M13.8 21.5l36.4 21M13.8 42.5l36.4-21" />
        <path d="M26 15l6 5 6-5M26 49l6-5 6 5M15 28.5l7.5-2.7 1.3-7.8M49 35.5l-7.5 2.7-1.3 7.8M15 35.5l7.5 2.7 1.3 7.8M49 28.5l-7.5-2.7-1.3-7.8" />
      </g>
      <circle cx="32" cy="32" r="4" fill={GOLD} />
    </>
  ),
  wreath: (
    <>
      <circle cx="32" cy="31" r="19" stroke={GREEN} strokeWidth="12" fill="none" />
      <circle cx="32" cy="31" r="19" stroke={GREEN_D} strokeWidth="12" strokeDasharray="4 9" fill="none" opacity="0.75" />
      <circle cx="18" cy="20" r="2.8" fill={RED} />
      <circle cx="46" cy="21" r="2.8" fill={RED} />
      <circle cx="13" cy="34" r="2.8" fill={RED} />
      <circle cx="51" cy="35" r="2.8" fill={RED} />
      <circle cx="32" cy="12" r="2.8" fill={RED} />
      <path d="M32 50c-5-7-14-7-14-1.5S27 53 32 50z" fill={RED} />
      <path d="M32 50c5-7 14-7 14-1.5S37 53 32 50z" fill={RED} />
      <path d="M30 51l-5 10 5-2 2 4 1-12zM34 51l5 10-5-2-2 4-1-12z" fill={RED_D} />
      <circle cx="32" cy="50" r="3.5" fill={GOLD} />
    </>
  ),
  candycane: (
    <>
      <path d="M26 56V24a10 10 0 0 1 20 0v5" stroke={RED} strokeWidth="11" strokeLinecap="round" fill="none" />
      <path d="M26 56V24a10 10 0 0 1 20 0v5" stroke={WHITE} strokeWidth="11" strokeDasharray="6 7" strokeDashoffset="3" fill="none" />
      <path d="M26 38c-6-7-15-6-14 0s9 4 14 0z" fill={GREEN} />
      <path d="M26 38c6-7 15-6 14 0s-9 4-14 0z" fill={GREEN} />
      <circle cx="26" cy="38" r="3.5" fill={GREEN_D} />
    </>
  ),
  bauble: (
    <>
      <circle cx="32" cy="7.5" r="3.5" stroke={GOLD_D} strokeWidth="2.2" fill="none" />
      <rect x="26.5" y="10" width="11" height="8" rx="2" fill={GOLD} />
      <circle cx="32" cy="37" r="20" fill={RED} />
      <path d="M12.5 33c4-4.5 6.5 4.5 10 0s6.5 4.5 10 0 6.5 4.5 10 0 5.5 4 9 0" stroke={GOLD} strokeWidth="3" {...round} />
      <path d="M13.5 42c3.5-4 6 4 9.5 0s6 4 9.5 0 6 4 9.5 0 5 3.5 8.5 0" stroke={CREAM} strokeWidth="2" opacity="0.8" {...round} />
      <path d="M20 27c2-5 6-8 10-9" stroke={WHITE} strokeWidth="3" opacity="0.6" {...round} />
    </>
  ),
  holly: (
    <>
      <path d="M31 36C24 31 23 22 13 20c2 5-2 7-2 13 5 0 6 5 12 6 3-.5 6-1.5 8-3z" fill={GREEN} />
      <path d="M33 36c7-5 8-14 18-16-2 5 2 7 2 13-5 0-6 5-12 6-3-.5-6-1.5-8-3z" fill={GREEN_D} />
      <path d="M32 33C27 26 30 17 32 8c2 9 5 18 0 25z" fill={GREEN} />
      <path d="M14 23c6 4 12 8 17 13M50 23c-6 4-12 8-17 13M32 11v22" stroke={CREAM} strokeWidth="1.3" opacity="0.5" {...round} />
      <circle cx="26.5" cy="43" r="6" fill={RED} />
      <circle cx="37.5" cy="43" r="6" fill={RED} />
      <circle cx="32" cy="51" r="6" fill={RED_D} />
      <circle cx="24.5" cy="41" r="1.6" fill={WHITE} opacity="0.7" />
      <circle cx="35.5" cy="41" r="1.6" fill={WHITE} opacity="0.7" />
    </>
  ),
  toque: (
    <>
      <circle cx="32" cy="11" r="7" fill={CREAM} stroke={GOLD_D} strokeWidth="1.5" />
      <path d="M13 44c0-16 7-27 19-27s19 11 19 27z" fill={RED} />
      <path d="M15.5 35l5.5-5 5.5 5 5.5-5 5.5 5 5.5-5 5.5 5" stroke={CREAM} strokeWidth="3" {...round} />
      <rect x="9" y="42" width="46" height="13" rx="6.5" fill={GREEN} />
      <path d="M18 45v7M25 45v7M32 45v7M39 45v7M46 45v7" stroke={GREEN_D} strokeWidth="2" {...round} />
    </>
  ),
  letter: (
    <>
      <rect x="15" y="9" width="34" height="30" rx="3" fill={CREAM} stroke={GOLD_D} strokeWidth="1.5" />
      <path d="M22 17h20M22 23h14" stroke={GOLD_D} strokeWidth="2.2" {...round} />
      <path d="M9 27l23 15 23-15v24a4 4 0 0 1-4 4H13a4 4 0 0 1-4-4z" fill={RED} />
      <path d="M9 51l17-14M55 51L38 37" stroke={RED_D} strokeWidth="2.5" {...round} />
      <circle cx="32" cy="45" r="6.5" fill={GOLD} />
      <path d={starPath(32, 45, 3.8, 1.5)} fill={RED_D} />
    </>
  ),
  gingerbread: (
    <>
      <path
        d="M32 25c-4 0-9 1-13 2.5a4.5 4.5 0 0 0 1.5 8.8l7.5-1.3v6L21.5 52a4.6 4.6 0 0 0 7.8 4.8L32 51l2.7 5.8A4.6 4.6 0 0 0 42.5 52L36 41v-6l7.5 1.3a4.5 4.5 0 0 0 1.5-8.8C41 26 36 25 32 25z"
        fill={BROWN}
      />
      <circle cx="32" cy="16" r="10" fill={BROWN} />
      <circle cx="28.5" cy="14.5" r="1.5" fill={WHITE} />
      <circle cx="35.5" cy="14.5" r="1.5" fill={WHITE} />
      <path d="M28 19c2.5 2.5 5.5 2.5 8 0" stroke={WHITE} strokeWidth="1.8" {...round} />
      <circle cx="32" cy="32" r="2.2" fill={RED} />
      <circle cx="32" cy="39" r="2.2" fill={RED} />
      <path d="M19.5 29.5l3 5M44.5 29.5l-3 5M23.5 50l4.5 2.5M40.5 50L36 52.5" stroke={WHITE} strokeWidth="2" {...round} />
    </>
  ),
  bow: (
    <>
      <path d="M29 33L17 57l9-3.5 4 7 3-27z" fill={RED_D} />
      <path d="M35 33l12 24-9-3.5-4 7-3-27z" fill={RED_D} />
      <path d="M32 30C22 15 6 13 6 25s14 14 26 5z" fill={RED} />
      <path d="M32 30c10-15 26-17 26-5s-14 14-26 5z" fill={RED} />
      <path d="M13 24c3-4 9-2 14 3M51 24c-3-4-9-2-14 3" stroke={RED_D} strokeWidth="2" {...round} />
      <rect x="26" y="22.5" width="12" height="14" rx="5" fill={GOLD} />
    </>
  ),
  cabin: (
    <>
      <circle cx="32" cy="32" r="27" fill={NIGHT} />
      <path d={starPath(14, 22, 2.6, 1, 4)} fill={GOLD} />
      <path d={starPath(49, 17, 3, 1.1, 4)} fill={GOLD} />
      <circle cx="22" cy="12" r="1" fill={CREAM} />
      <path d="M7.8 44A27 27 0 0 0 56.2 44z" fill={WHITE} />
      <rect x="19" y="29" width="26" height="18" fill={BROWN} />
      <rect x="35" y="35" width="7" height="12" rx="1" fill={BROWN_D} />
      <rect x="22" y="34" width="9" height="8" rx="1" fill={GOLD} />
      <path d="M26.5 34v8M22 38h9" stroke={BROWN_D} strokeWidth="1.2" />
      <path d="M14 31l18-15 18 15z" fill={RED} />
      <path d="M13 31.5l19-16 19 16-3 .5-16-12.5-16 12.5z" fill={WHITE} />
      <rect x="39" y="15" width="5" height="9" fill={BROWN_D} />
      <rect x="38" y="13.5" width="7" height="3" rx="1.5" fill={WHITE} />
    </>
  ),
  cracker: (
    <g transform="rotate(-22 32 32)">
      <path d="M20 24L5 17v30l15-7z" fill={GREEN} />
      <path d="M44 24l15-7v30l-15-7z" fill={GREEN} />
      <rect x="19" y="20" width="26" height="24" rx="3" fill={RED} />
      <rect x="17" y="22" width="5" height="20" rx="2" fill={GOLD} />
      <rect x="42" y="22" width="5" height="20" rx="2" fill={GOLD} />
      <path d={starPath(32, 32, 6.5, 2.8)} fill={GOLD} />
      <path d="M9 24v16M55 24v16" stroke={GREEN_D} strokeWidth="2" {...round} />
    </g>
  ),
  snowman: (
    <>
      <circle cx="32" cy="32" r="27" fill={GREEN} />
      <circle cx="32" cy="43" r="12.5" fill={WHITE} />
      <circle cx="32" cy="26" r="8.5" fill={WHITE} />
      <rect x="25.5" y="10" width="13" height="9" rx="1.5" fill={NIGHT} />
      <rect x="21.5" y="17.5" width="21" height="3.2" rx="1.6" fill={NIGHT} />
      <rect x="25.5" y="15" width="13" height="2.6" fill={RED} />
      <circle cx="29" cy="24.5" r="1.2" fill={NIGHT} />
      <circle cx="35" cy="24.5" r="1.2" fill={NIGHT} />
      <path d="M32 27l7 1.8-7 1.2z" fill={GOLD_D} />
      <path d="M23.5 32.5c5 3 12 3 17 0v3.5c-5 3-12 3-17 0z" fill={RED} />
      <path d="M37 35l3 9-5-1.5z" fill={RED_D} />
      <circle cx="32" cy="41" r="1.3" fill={NIGHT} />
      <circle cx="32" cy="47" r="1.3" fill={NIGHT} />
    </>
  ),
  snowglobe: (
    <>
      <circle cx="32" cy="27" r="22" fill={ICE} />
      <path d="M12.5 37a22 22 0 0 0 39 0c-6-4-13-2-19.5-2s-13.5-2-19.5 2z" fill={WHITE} />
      <path d="M32 12l7 9h-4l6 8h-5l6 8H22l6-8h-5l6-8h-4z" fill={GREEN} />
      <path d={starPath(32, 11.5, 3.5, 1.4)} fill={GOLD} />
      <circle cx="19" cy="20" r="1.4" fill={WHITE} />
      <circle cx="45" cy="18" r="1.4" fill={WHITE} />
      <circle cx="16" cy="29" r="1.2" fill={WHITE} />
      <circle cx="48" cy="28" r="1.2" fill={WHITE} />
      <path d="M21 16c2-3 5-5 8-6" stroke={WHITE} strokeWidth="2.2" opacity="0.8" {...round} />
      <path d="M14 46h36l4 11H10z" fill={RED} />
      <rect x="12" y="44" width="40" height="5" rx="2.5" fill={GOLD} />
    </>
  ),
  moon: (
    <>
      <circle cx="32" cy="32" r="27" fill={NIGHT} />
      <path d="M38 13a20 20 0 1 0 12 31 16.5 16.5 0 0 1-12-31z" fill={GOLD} />
      <path d={starPath(46, 22, 5, 1.9, 4)} fill={CREAM} />
      <path d={starPath(38, 33, 3.2, 1.2, 4)} fill={CREAM} />
      <path d={starPath(49, 36, 2.4, 0.9, 4)} fill={GOLD} />
    </>
  ),
  pudding: (
    <>
      <ellipse cx="32" cy="53" rx="24" ry="4.5" fill={GOLD_D} />
      <path d="M11 52c0-17 8-29 21-29s21 12 21 29z" fill={BROWN} />
      <circle cx="20" cy="45" r="1.8" fill={BROWN_D} />
      <circle cx="43" cy="46" r="1.8" fill={BROWN_D} />
      <circle cx="31" cy="48" r="1.8" fill={BROWN_D} />
      <path d="M14.5 39C17 29 23.5 23 32 23s15 6 17.5 16c-3 4-5.5-2-8.5 1.5s-5.5 4-8.5 0-5.5 3.5-8.5 0-6-5-9-1.5z" fill={WHITE} />
      <path d="M31 21c-5-5-12-4-14 0 4 3 10 3.5 14 0z" fill={GREEN} />
      <path d="M33 21c5-5 12-4 14 0-4 3-10 3.5-14 0z" fill={GREEN_D} />
      <circle cx="32" cy="17.5" r="4.5" fill={RED} />
    </>
  ),
  tree: (
    <>
      <rect x="27.5" y="50" width="9" height="9" rx="1.5" fill={BROWN} />
      <path d="M32 29l21 23H11z" fill={GREEN_D} />
      <path d="M32 19l16 19H16z" fill={GREEN} />
      <path d="M32 10l11 14H21z" fill={GREEN_D} />
      <path d={starPath(32, 9.5, 6.5, 2.7)} fill={GOLD} />
      <circle cx="25" cy="33" r="2.5" fill={RED} />
      <circle cx="39" cy="32" r="2.5" fill={GOLD} />
      <circle cx="21" cy="46" r="2.5" fill={GOLD} />
      <circle cx="33" cy="44" r="2.5" fill={RED} />
      <circle cx="43" cy="47" r="2.5" fill={CREAM} />
      <circle cx="32" cy="22" r="2" fill={CREAM} />
    </>
  ),
};

export function AdventIconSvg({ name, className }: { name: AdventIcon; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      {ICONS[name]}
    </svg>
  );
}
