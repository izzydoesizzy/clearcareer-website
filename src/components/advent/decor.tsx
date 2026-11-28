import { starPath } from './icons';

/**
 * Christmas dressing for the advent calendar, all inline SVG so there are no image files to
 * load. The greenery is generated from a seeded random so it looks hand-placed but renders the
 * same on the server and in the browser.
 */

function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const n = (v: number) => v.toFixed(1);

/* ── Pine garland ─────────────────────────────────────────────────────── */

const G_W = 1200;
const G_SWAG = 300;
const garlandY = (x: number) => 20 + 50 * Math.sin((Math.PI * (((x % G_SWAG) + G_SWAG) % G_SWAG)) / G_SWAG);

function buildGarland() {
  const r = seeded(24);
  const needles = ['', '', ''];
  for (let x = -12; x <= G_W + 12; x += 5.5) {
    const y = garlandY(x);
    const slope = Math.atan2(garlandY(x + 2) - garlandY(x - 2), 4);
    for (const side of [1, -1]) {
      for (const dir of [1, -1]) {
        // Needles fan out above and below the rope, leaning along it.
        const a = 0.35 + r() * 0.95;
        const len = 13 + r() * 15;
        const ox = x + (r() - 0.5) * 6;
        const oy = y + (r() - 0.5) * 6;
        const dx = Math.cos(a + slope * dir) * len * dir;
        const dy = Math.sin(a) * len * side;
        needles[(r() * 3) | 0] += `M${n(ox)} ${n(oy)}l${n(dx)} ${n(dy)}`;
      }
    }
  }
  const berries: { x: number; y: number }[] = [];
  for (let x = 46; x < G_W; x += 62 + r() * 34) {
    berries.push({ x, y: garlandY(x) + (r() - 0.3) * 10 });
  }
  return { needles, berries };
}

const GARLAND = buildGarland();

function Bow({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M-3 4L-16 34l10-4 3 8 4-34z" fill="var(--adv-bow-dark)" />
      <path d="M3 4l13 30-10-4-3 8-4-34z" fill="var(--adv-bow-dark)" />
      <path d="M0 0C-11-17-30-19-30-6S-13 10 0 0z" fill="var(--adv-bow)" />
      <path d="M0 0c11-17 30-19 30-6S13 10 0 0z" fill="var(--adv-bow)" />
      <rect x="-7" y="-9" width="14" height="16" rx="6" fill="var(--adv-gold)" />
    </g>
  );
}

export function Garland({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox={`0 0 ${G_W} 150`} preserveAspectRatio="xMidYMin slice" aria-hidden="true">
      <g strokeLinecap="round" fill="none" strokeWidth="3">
        <path d={GARLAND.needles[0]} stroke="var(--adv-pine-1)" />
        <path d={GARLAND.needles[1]} stroke="var(--adv-pine-2)" />
        <path d={GARLAND.needles[2]} stroke="var(--adv-pine-3)" />
      </g>
      {GARLAND.berries.map((b, i) => (
        <g key={i}>
          <circle cx={b.x} cy={b.y} r="6" fill="var(--adv-berry)" />
          <circle cx={b.x + 9} cy={b.y + 5} r="5.2" fill="var(--adv-berry-dark)" />
          <circle cx={b.x + 1} cy={b.y + 10} r="5.2" fill="var(--adv-berry)" />
          <circle cx={b.x - 2} cy={b.y - 2} r="1.6" fill="#fff" opacity="0.6" />
        </g>
      ))}
      {[150, 450, 750, 1050].map((x, i) => (
        <g key={x}>
          <path d={`M${x} ${garlandY(x) + 8}v26`} stroke="var(--adv-gold)" strokeWidth="1.5" />
          <circle cx={x} cy={garlandY(x) + 46} r="13" fill={i % 2 ? 'var(--adv-gold)' : 'var(--adv-berry)'} />
          <rect x={x - 4} y={garlandY(x) + 29} width="8" height="6" rx="1.5" fill="var(--adv-gold-dark)" />
          <path
            d={`M${x - 7} ${garlandY(x) + 41}c1.5-3 4-5 7-5.5`}
            stroke="#fff"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
            opacity="0.55"
          />
        </g>
      ))}
      {[0, 300, 600, 900, 1200].map((x) => (
        <Bow key={x} x={x} y={22} scale={x === 600 ? 1.15 : 0.95} />
      ))}
    </svg>
  );
}

/* ── Corner spray of pine and holly ───────────────────────────────────── */

function buildSpray() {
  const r = seeded(7);
  const needles = ['', '', ''];
  let stems = '';
  const branches = [
    { a: 0.12, len: 210 },
    { a: 0.5, len: 180 },
    { a: 0.92, len: 150 },
    { a: 1.32, len: 185 },
    { a: -0.22, len: 120 },
    { a: 0.3, len: 110 },
    { a: 1.1, len: 100 },
  ];
  for (const b of branches) {
    const bend = (r() - 0.5) * 0.5;
    let px = 0;
    let py = 0;
    stems += 'M0 0';
    const steps = Math.round(b.len / 6);
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const a = b.a + bend * t;
      px += Math.cos(a) * 6;
      py += Math.sin(a) * 6;
      stems += `L${n(px)} ${n(py)}`;
      const len = (26 - 14 * t) * (0.8 + r() * 0.4);
      for (const side of [1, -1]) {
        const na = a + side * (0.55 + r() * 0.35);
        needles[(r() * 3) | 0] += `M${n(px)} ${n(py)}l${n(Math.cos(na) * len)} ${n(Math.sin(na) * len)}`;
      }
    }
  }
  return { needles, stems };
}

const SPRAY = buildSpray();

export function PineSpray({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="-34 -40 270 250" aria-hidden="true">
      <g strokeLinecap="round" fill="none">
        <path d={SPRAY.needles[0]} stroke="var(--adv-pine-1)" strokeWidth="3" />
        <path d={SPRAY.needles[1]} stroke="var(--adv-pine-2)" strokeWidth="3" />
        <path d={SPRAY.needles[2]} stroke="var(--adv-pine-3)" strokeWidth="3" />
        <path d={SPRAY.stems} stroke="var(--adv-stem)" strokeWidth="2" opacity="0.7" />
      </g>
      <path d="M2 4C-10-12-4-30 8-40c8 12 10 30-6 44z" fill="var(--adv-holly)" />
      <path d="M-2 6c-18-6-26 4-32 14 14 8 30 4 32-14z" fill="var(--adv-holly-dark)" />
      <circle cx="12" cy="12" r="11" fill="var(--adv-berry)" />
      <circle cx="-4" cy="22" r="10" fill="var(--adv-berry-dark)" />
      <circle cx="14" cy="30" r="10" fill="var(--adv-berry)" />
      <circle cx="8" cy="8" r="2.8" fill="#fff" opacity="0.6" />
      <circle cx="10" cy="26" r="2.4" fill="#fff" opacity="0.5" />
    </svg>
  );
}

/* ── Snow-capped roof for the Cozy Cabin house ────────────────────────── */

function buildRoofSnow() {
  const r = seeded(11);
  const top = 'M-10 186L500 0L1010 186';
  // Walk back along the underside of the snow with soft drips.
  const pts: [number, number][] = [];
  const segs = 13;
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const x = 1010 - t * 510;
    const y = 186 - t * 186;
    pts.push([x, y + 26 + (i % 2 ? 16 + r() * 14 : r() * 6)]);
  }
  for (let i = 1; i <= segs; i++) {
    const t = i / segs;
    const x = 500 - t * 510;
    const y = t * 186;
    pts.push([x, y + 26 + (i % 2 ? 16 + r() * 14 : r() * 6)]);
  }
  let d = `${top}L${n(pts[0][0])} ${n(pts[0][1])}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i][0] + pts[i + 1][0]) / 2;
    const my = (pts[i][1] + pts[i + 1][1]) / 2;
    d += `Q${n(pts[i][0])} ${n(pts[i][1])} ${n(mx)} ${n(my)}`;
  }
  const lastPt = pts[pts.length - 1];
  return `${d}L${n(lastPt[0])} ${n(lastPt[1])}Z`;
}

const ROOF_SNOW = buildRoofSnow();

export function Roof({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 1000 232" preserveAspectRatio="none" aria-hidden="true">
      <path d="M500 62L960 232H40z" fill="var(--adv-board)" />
      <path d="M500 14L1000 198v34h-52L500 68 52 232H0v-34z" fill="var(--adv-roof)" />
      <path d="M500 52L1000 232h-52L500 68 52 232H0z" fill="var(--adv-roof-dark)" opacity="0.55" />
      <path d={ROOF_SNOW} fill="var(--adv-snow)" />
    </svg>
  );
}

/** The ornament that hangs in the gable of the house. */
export function GableOrnament({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 120 110" aria-hidden="true">
      <path d="M60 30C40 22 22 26 14 40c16 10 34 6 46-10z" fill="var(--adv-holly)" />
      <path d="M60 30c20-8 38-4 46 10-16 10-34 6-46-10z" fill="var(--adv-holly-dark)" />
      <path d="M60 4v22" stroke="var(--adv-gold)" strokeWidth="2.5" />
      <circle cx="50" cy="26" r="9" fill="var(--adv-berry)" />
      <circle cx="70" cy="26" r="9" fill="var(--adv-berry-dark)" />
      <circle cx="60" cy="18" r="9" fill="var(--adv-berry)" />
      <path d="M60 36v12" stroke="var(--adv-gold)" strokeWidth="2.5" />
      <rect x="53" y="46" width="14" height="9" rx="2.5" fill="var(--adv-gold-dark)" />
      <ellipse cx="60" cy="78" rx="21" ry="24" fill="var(--adv-gold)" />
      <path d="M47 68c2-7 7-11 13-12" stroke="#fff" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.6" />
    </svg>
  );
}

/* ── Snowdrift that the page ends on ──────────────────────────────────── */

export function Snowdrift({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 1440 140" preserveAspectRatio="none" aria-hidden="true">
      <path
        d="M0 70c120-44 250-50 380-18s250 40 380 4 240-48 360-20 220 34 320 6v98H0z"
        fill="var(--adv-snow-shade)"
      />
      <path
        d="M0 104c140-40 280-36 420-10s270 30 400-2 250-34 360-10 180 22 260 4v54H0z"
        fill="var(--adv-snow)"
      />
    </svg>
  );
}

/* ── String of lights: one bulb per finished day ──────────────────────── */

const BULB_COLOURS = ['var(--adv-bulb-red)', 'var(--adv-bulb-gold)', 'var(--adv-bulb-green)', 'var(--adv-bulb-white)'];

export function LightString({ lit, total = 24 }: { lit: Set<number>; total?: number }) {
  return (
    <div className="adv-lights" aria-hidden="true">
      {Array.from({ length: total }, (_, i) => {
        const on = lit.has(i + 1);
        const colour = BULB_COLOURS[i % BULB_COLOURS.length];
        return (
          <svg
            key={i}
            className="adv-bulb"
            data-on={on ? 'true' : 'false'}
            viewBox="0 0 40 50"
            style={{ ['--bulb' as string]: colour, ['--i' as string]: i }}
          >
            <path d="M0 5Q20 19 40 5" className="adv-bulb-wire" />
            <rect x="16" y="11" width="8" height="7" rx="2" className="adv-bulb-cap" />
            <path d="M20 18c5 0 8.5 5 8.5 11 0 6-4.5 11-8.5 14.5-4-3.5-8.5-8.5-8.5-14.5 0-6 3.5-11 8.5-11z" className="adv-bulb-glass" />
            <path d="M16 26c.5-2.5 2-4 4-4.5" className="adv-bulb-shine" />
          </svg>
        );
      })}
    </div>
  );
}

/* ── Small pieces used on the doors and the card ──────────────────────── */

export function Padlock({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 20 22" aria-hidden="true">
      <path d="M5.5 10V7a4.5 4.5 0 0 1 9 0v3" stroke="currentColor" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <rect x="3" y="9.5" width="14" height="11" rx="2.5" fill="currentColor" />
      <circle cx="10" cy="14.5" r="1.8" fill="var(--adv-lock-hole, rgba(0,0,0,0.45))" />
    </svg>
  );
}

/** Gold wax seal with a check mark, pressed on when a day is done. */
export function Seal({ className }: { className?: string }) {
  const scallop = starPath(32, 32, 30, 26.5, 16);
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true">
      <path d={scallop} fill="var(--adv-seal-edge)" strokeLinejoin="round" stroke="var(--adv-seal-edge)" strokeWidth="3" />
      <circle cx="32" cy="32" r="22" fill="var(--adv-seal)" />
      <circle cx="32" cy="32" r="18" fill="none" stroke="var(--adv-seal-edge)" strokeWidth="1.5" opacity="0.7" />
      <path d="M22.5 32.5l6.5 6.5 13-14" stroke="var(--adv-seal-mark)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M18 24c3-6 8-9 14-9.5" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.5" />
    </svg>
  );
}

/** Four tiny stars for the corners of a door. */
export function CornerStars() {
  return (
    <svg className="adv-corners" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <path d={starPath(12, 12, 4, 1.5, 4)} />
      <path d={starPath(88, 12, 4, 1.5, 4)} />
      <path d={starPath(12, 88, 4, 1.5, 4)} />
      <path d={starPath(88, 88, 4, 1.5, 4)} />
    </svg>
  );
}
