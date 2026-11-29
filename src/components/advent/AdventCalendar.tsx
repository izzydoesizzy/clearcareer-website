import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties, FormEvent, ReactNode } from 'react';
import gsap from 'gsap';
import {
  ADVENT_FINALE_OUTCOME,
  ADVENT_OUTCOMES,
  ADVENT_SOURCE,
  ADVENT_STORAGE,
  adventChallenges,
  adventDayList,
  adventTime,
  adventUnlockedThrough,
  adventWeekday,
} from '../../data/advent';
import { ADVENT_CONSENT_TEXT } from '../../lib/consent';
import { AdventIconSvg, starPath } from './icons';
import { CornerStars, Garland, LightString, Padlock, Seal, Snowdrift } from './decor';
import { Sparkles } from './Sparkles';
import { AdventTools, clearWork } from './tools';

/** Door colours, laid out so no two neighbours match in the six-column grid. */
const COLOURS = [0, 1, 2, 3, 1, 0, 2, 0, 1, 0, 3, 1, 1, 3, 0, 2, 0, 2, 3, 2, 1, 3, 1, 0];

/** The cream door. Its card header needs dark text. */
const LIGHT_DOOR = 2;

/** Where an open door comes to rest, in degrees. Hinged on the left, swinging toward you. */
const OPEN_ANGLE = -80;
const TOTAL = adventChallenges.length;
/** Doors to click, in order, to open everything early. */
const PASSCODE = [1, 3, 3, 7];

const TIME = adventTime();

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

function readList(key: string): number[] {
  try {
    const raw = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(raw) ? raw.filter((d) => Number.isInteger(d) && d >= 1 && d <= TOTAL) : [];
  } catch {
    return [];
  }
}

function writeStore(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* Private mode or storage full: the calendar still works for this visit. */
  }
}

/* ── How useful was this door? ──────────────────────────────────────── */

function readRatings(): Record<string, number> {
  try {
    const raw = JSON.parse(localStorage.getItem(ADVENT_STORAGE.ratings) || '{}');
    return raw && typeof raw === 'object' ? raw : {};
  } catch {
    return {};
  }
}

function raterId(): string {
  try {
    let id = localStorage.getItem(ADVENT_STORAGE.rater) || '';
    if (!/^[a-z0-9]{8,32}$/i.test(id)) {
      const bytes = new Uint8Array(9);
      crypto.getRandomValues(bytes);
      id = Array.from(bytes, (b) => b.toString(36).padStart(2, '0')).join('').slice(0, 16);
      localStorage.setItem(ADVENT_STORAGE.rater, id);
    }
    return id;
  } catch {
    return Math.random().toString(36).slice(2, 14).padEnd(10, '0');
  }
}

/** Saves the stars here, and sends them (anonymously) to Izzy's ratings sheet. */
export function sendRating(day: number, stars: number, comment = '') {
  const all = readRatings();
  all[String(day)] = stars;
  writeStore(ADVENT_STORAGE.ratings, JSON.stringify(all));
  const body = JSON.stringify({ day, stars, id: raterId(), comment });
  fetch('/api/advent/rate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true }).catch(() => {
    /* A rating that doesn't arrive is fine. */
  });
}

const STAR_PATH = 'M10 1.8l2.5 5.2 5.7.8-4.1 4 1 5.6L10 14.7l-5.1 2.7 1-5.6-4.1-4 5.7-.8z';

function DoorRating({ day }: { day: number }) {
  const [stars, setStars] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState('');
  const [sent, setSent] = useState(false);

  useEffect(() => {
    setStars(readRatings()[String(day)] ?? 0);
    setHover(0);
    setComment('');
    setSent(false);
    const sync = () => setStars(readRatings()[String(day)] ?? 0);
    window.addEventListener('advent-rated', sync);
    return () => window.removeEventListener('advent-rated', sync);
  }, [day]);

  const rate = (n: number) => {
    setStars(n);
    setSent(false);
    sendRating(day, n);
  };
  const shown = hover || stars;

  return (
    <div className="adv-rate" data-rated={stars ? 'true' : 'false'}>
      <div className="adv-rate-row">
        <span className="adv-rate-label" id={`adv-rate-${day}`}>
          How useful was today's door?
        </span>
        <span className="adv-rate-stars" role="radiogroup" aria-labelledby={`adv-rate-${day}`} onPointerLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={stars === n}
              aria-label={n === 1 ? '1 star' : `${n} stars`}
              className="adv-star"
              data-on={n <= shown ? 'true' : 'false'}
              onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(n)}
              onClick={() => rate(n)}
            >
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d={STAR_PATH} />
              </svg>
            </button>
          ))}
        </span>
        {stars > 0 && (
          <span className="adv-rate-thanks" role="status">
            Thanks. That helps me make these better.
          </span>
        )}
      </div>
      {stars > 0 && stars <= 3 && (
        <form
          className="adv-rate-more"
          onSubmit={(e) => {
            e.preventDefault();
            if (!comment.trim()) return;
            sendRating(day, stars, comment.trim());
            setSent(true);
          }}
        >
          {sent ? (
            <p className="adv-rate-sent">Got it. Thank you for telling me.</p>
          ) : (
            <>
              <label className="sr-only" htmlFor={`adv-rate-more-${day}`}>
                What would have made it more useful?
              </label>
              <input
                id={`adv-rate-more-${day}`}
                className="adv-input"
                type="text"
                maxLength={500}
                placeholder="What would have made it more useful?"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
              <button type="submit" className="adv-link" disabled={!comment.trim()}>
                Send
              </button>
            </>
          )}
        </form>
      )}
    </div>
  );
}

function centreOf(el: Element) {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, rect: r };
}

interface Props {
  proof: string;
  /**
   * Lets ?preview=1 show the test controls (pretend date, skip signup, reset progress).
   * True on local and Vercel preview builds only, so nobody can open doors early on the live site.
   */
  allowPreview?: boolean;
}

export default function AdventCalendar({ proof, allowPreview = false }: Props) {
  const [mounted, setMounted] = useState(false);
  const [preview, setPreview] = useState(false);
  const [previewDay, setPreviewDay] = useState<number | null>(null);
  const [realDay, setRealDay] = useState(0);
  /** True once the door passcode has been entered: every door is open, whatever the date. */
  const [master, setMaster] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [opened, setOpened] = useState<number[]>([]);
  const [done, setDone] = useState<number[]>([]);
  const [active, setActive] = useState<number | null>(null);
  const [lifted, setLifted] = useState<number | null>(null);
  const [finale, setFinale] = useState(false);
  const [notice, setNotice] = useState('');
  const [sealPulse, setSealPulse] = useState(0);

  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState('');
  const [gateStatus, setGateStatus] = useState<'idle' | 'sending' | 'error'>('idle');

  const cells = useRef(new Map<number, HTMLLIElement>());
  const pageRef = useRef<HTMLDivElement>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cardRef = useRef<HTMLElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const sparkles = useRef<Sparkles | null>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const busyDay = useRef<number | null>(null);
  const reduced = useRef(false);
  const firstSync = useRef(true);
  const returnFocus = useRef<HTMLElement | null>(null);
  const restoreFocus = useRef(false);
  /** Pending "close the card after it's marked done", so a manual close can cancel it. */
  const doneTimer = useRef(0);
  useEffect(() => () => window.clearTimeout(doneTimer.current), []);
  /** A door asked for in the address bar (?door=8), waiting until it can be opened. */
  const wantedDoor = useRef<number | null>(null);
  const openedRef = useRef<number[]>([]);
  openedRef.current = opened;

  /** The December day it is, for unlocking by date and for highlighting today's door. */
  const dayNow = preview && previewDay !== null ? previewDay : realDay;
  const unlockedThrough = master ? TOTAL : dayNow;
  const unlockedThroughRef = useRef(0);
  unlockedThroughRef.current = unlockedThrough;
  const gated = !unlocked;
  const doneSet = useMemo(() => new Set(done), [done]);
  const openedSet = useMemo(() => new Set(opened), [opened]);
  const today = dayNow >= 1 && dayNow <= TOTAL ? dayNow : null;
  const challenge = active ? adventChallenges[active - 1] : null;
  const overlayOpen = active !== null || finale;

  /* ── Set-up ──────────────────────────────────────────────────────────── */

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (allowPreview && params.get('preview') === '1') {
      setPreview(true);
      const day = params.get('day');
      if (day !== null && day !== '') setPreviewDay(Math.max(0, Math.min(TOTAL, Number(day) || 0)));
      if (params.get('gate') === 'skip') setUnlocked(true);
    }
    // Links in the daily emails look like /advent?door=8&sub=1. "sub" means this person already
    // signed up, so they aren't asked for their email again on a new device.
    const door = Number(params.get('door'));
    if (Number.isInteger(door) && door >= 1 && door <= TOTAL) {
      wantedDoor.current = door;
      // The star links in the emails add rate=1 to 5.
      const rate = Number(params.get('rate'));
      if (Number.isInteger(rate) && rate >= 1 && rate <= 5) {
        sendRating(door, rate);
        window.dispatchEvent(new Event('advent-rated'));
      }
    }
    if (params.get('sub') === '1') {
      writeStore(ADVENT_STORAGE.unlocked, 'true');
      setUnlocked(true);
    }
    if (params.has('door') || params.has('sub')) {
      const url = new URL(window.location.href);
      url.searchParams.delete('door');
      url.searchParams.delete('sub');
      url.searchParams.delete('rate');
      window.history.replaceState(null, '', url);
    }
    try {
      if (localStorage.getItem(ADVENT_STORAGE.unlocked) === 'true') setUnlocked(true);
    } catch {
      /* ignore */
    }
    setOpened(readList(ADVENT_STORAGE.opened));
    setDone(readList(ADVENT_STORAGE.done));
    try {
      if (localStorage.getItem(ADVENT_STORAGE.master) === '1') setMaster(true);
    } catch {
      /* ignore */
    }
    setRealDay(adventUnlockedThrough());

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    reduced.current = motion.matches;
    const onMotion = () => {
      reduced.current = motion.matches;
      if (sparkles.current) sparkles.current.muted = motion.matches;
    };
    motion.addEventListener('change', onMotion);

    if (canvasRef.current) {
      sparkles.current = new Sparkles(canvasRef.current);
      sparkles.current.muted = motion.matches;
    }
    setMounted(true);

    // A new door unlocks at midnight in Toronto, even if the page has been open all night.
    const clock = window.setInterval(() => setRealDay(adventUnlockedThrough()), 60_000);
    return () => {
      motion.removeEventListener('change', onMotion);
      window.clearInterval(clock);
      sparkles.current?.destroy();
      sparkles.current = null;
      timeline.current?.kill();
    };
  }, []);

  /* ── Door resting states ─────────────────────────────────────────────── */

  const doorParts = useCallback((day: number) => {
    const cell = cells.current.get(day);
    if (!cell) return null;
    const q = (sel: string) => cell.querySelector<HTMLElement>(sel)!;
    return {
      cell,
      button: q('.adv-door'),
      leaf: q('.adv-leaf'),
      seam: q('.adv-seam'),
      glow: q('.adv-glow'),
      gift: q('.adv-gift'),
      shimmer: q('.adv-shimmer'),
      shade: q('.adv-face-shade'),
      edge: q('.adv-face-edge'),
      spill: q('.adv-spill'),
      rays: q('.adv-rays'),
      lock: q('.adv-lock'),
    };
  }, []);

  useIsoLayoutEffect(() => {
    if (!mounted) return;
    const stagger = firstSync.current;
    firstSync.current = false;
    let order = 0;
    for (let day = 1; day <= TOTAL; day++) {
      if (busyDay.current === day) continue;
      const p = doorParts(day);
      if (!p) continue;
      const isOpen = openedSet.has(day) && day <= unlockedThrough;
      const leaf = { rotationY: isOpen ? OPEN_ANGLE : 0, scale: 1 };
      const lit = { opacity: isOpen ? 0.55 : 0 };
      const shown = { opacity: isOpen ? 1 : 0, scale: 1, y: 0 };
      const shade = { opacity: isOpen ? 0.55 : 0 };
      const edge = { opacity: isOpen ? 1 : 0 };
      if (reduced.current) {
        gsap.set(p.leaf, leaf);
        gsap.set(p.glow, lit);
        gsap.set(p.gift, shown);
        gsap.set(p.shade, shade);
        gsap.set(p.edge, edge);
        continue;
      }
      const delay = stagger && isOpen ? 0.25 + order++ * 0.07 : 0;
      gsap.to(p.leaf, { ...leaf, duration: 0.8, ease: 'back.out(1.4)', delay, overwrite: true });
      gsap.to([p.glow], { ...lit, duration: 0.6, delay, overwrite: true });
      gsap.to(p.gift, { ...shown, duration: 0.5, delay: delay + (isOpen ? 0.15 : 0), overwrite: true });
      gsap.to(p.shade, { ...shade, duration: 0.6, delay, overwrite: true });
      gsap.to(p.edge, { ...edge, duration: 0.4, delay, overwrite: true });
      gsap.to(p.seam, { opacity: 0, duration: 0.3, overwrite: true });
    }
  }, [mounted, openedSet, unlockedThrough, doorParts]);

  /* ── Persistence helpers ─────────────────────────────────────────────── */

  const markOpened = useCallback((day: number) => {
    if (openedRef.current.includes(day)) return;
    const next = [...openedRef.current, day];
    openedRef.current = next;
    setOpened(next);
    writeStore(ADVENT_STORAGE.opened, JSON.stringify(next));
  }, []);

  /* ── Opening a door ──────────────────────────────────────────────────── */

  const openDoor = useCallback(
    (day: number) => {
      const p = doorParts(day);
      if (!p) return;
      const wasOpen = openedRef.current.includes(day);
      const fx = sparkles.current;
      returnFocus.current = p.button;
      setNotice('');
      setLifted(day);
      gsap.killTweensOf([p.leaf, p.seam, p.glow, p.gift, p.shade, p.edge, p.spill, p.rays]);

      if (reduced.current) {
        markOpened(day);
        setActive(day);
        return;
      }

      busyDay.current = day;
      markOpened(day);
      const tl = gsap.timeline({
        onComplete: () => {
          busyDay.current = null;
        },
      });
      timeline.current = tl;
      const spot = () => centreOf(p.cell);

      if (wasOpen) {
        // Already open: one more nudge, a puff of gold, then the card.
        tl.to(p.leaf, { rotationY: OPEN_ANGLE - 14, duration: 0.24, ease: 'power2.out' }, 0)
          .to(p.leaf, { rotationY: OPEN_ANGLE, duration: 0.55, ease: 'back.out(2.2)' }, 0.24)
          .to(p.glow, { opacity: 1, duration: 0.3 }, 0)
          .fromTo(p.spill, { opacity: 0, scale: 0.25 }, { opacity: 0.85, scale: 0.75, duration: 0.45, ease: 'power2.out' }, 0)
          .call(
            () => {
              const s = spot();
              fx?.burst(s.x, s.y, { count: 22, spread: Math.PI * 1.6, speed: [70, 260], gravity: 260 });
            },
            [],
            0.08,
          )
          .call(() => setActive(day), [], 0.32)
          .to(p.spill, { opacity: 0, scale: 1, duration: 0.7 }, 0.5);
        return;
      }

      tl
        // 1. Anticipation: the door presses in and gold light leaks from its seams.
        .to(p.leaf, { rotationY: -2, scale: 0.962, duration: 0.22, ease: 'power2.out' }, 0)
        .to(p.seam, { opacity: 1, duration: 0.3, ease: 'power1.in' }, 0)
        .call(() => fx?.seams(spot().rect, 16), [], 0.06)
        // 2. The swing, on a left hinge, with a soft overshoot.
        .to(p.leaf, { rotationY: OPEN_ANGLE, scale: 1, duration: 0.9, ease: 'back.out(1.55)' }, 0.3)
        .to(p.shade, { opacity: 0.55, duration: 0.6, ease: 'power1.in' }, 0.3)
        .to(p.edge, { opacity: 1, duration: 0.3 }, 0.42)
        .to(p.seam, { opacity: 0, duration: 0.4 }, 0.46)
        // 3. The reveal: light floods out and the sparkles fan from the doorway.
        .to(p.glow, { opacity: 1, duration: 0.5, ease: 'power2.out' }, 0.4)
        .fromTo(p.spill, { opacity: 0, scale: 0.22 }, { opacity: 1, scale: 1, duration: 0.8, ease: 'power2.out' }, 0.42)
        .fromTo(
          p.rays,
          { opacity: 0, scale: 0.3, rotation: -24 },
          { opacity: 0.9, scale: 1, rotation: 26, duration: 1.4, ease: 'power1.out' },
          0.46,
        )
        .call(
          () => {
            const s = spot();
            fx?.burst(s.x + s.w * 0.08, s.y, {
              count: 58,
              spread: Math.PI * 1.55,
              speed: [90, 430],
              size: [8, 28],
              gravity: 300,
            });
          },
          [],
          0.56,
        )
        // 4. The gift rises, and a band of light sweeps across it.
        .fromTo(
          p.gift,
          { opacity: 0, scale: 0.4, y: 20 },
          { opacity: 1, scale: 1, y: 0, duration: 0.65, ease: 'back.out(2.3)' },
          0.74,
        )
        .call(
          () => {
            const s = spot();
            fx?.burst(s.x, s.y, { count: 16, speed: [30, 150], size: [7, 18], life: [0.6, 1.3], gravity: 60 });
          },
          [],
          0.95,
        )
        .fromTo(p.shimmer, { opacity: 0, xPercent: -70 }, { opacity: 1, xPercent: 70, duration: 0.6, ease: 'power2.inOut' }, 1.0)
        .set(p.shimmer, { opacity: 0 }, 1.6)
        // 5. The challenge card unfolds out of the doorway.
        .call(() => setActive(day), [], 1.28)
        .to(p.rays, { opacity: 0, duration: 0.7 }, 1.4)
        .to(p.spill, { opacity: 0, scale: 1.2, duration: 0.9 }, 1.45);
    },
    [doorParts, markOpened],
  );

  const rattle = useCallback(
    (day: number) => {
      const p = doorParts(day);
      setNotice(`Door ${day} opens ${adventWeekday(day)}, December ${day}. No peeking.`);
      if (!p || reduced.current) return;
      gsap.fromTo(
        p.button,
        { rotation: 0 },
        { keyframes: { rotation: [0, -3.2, 3, -2.2, 1.6, 0] }, duration: 0.5, ease: 'power1.inOut', overwrite: true },
      );
      gsap.fromTo(p.lock, { scale: 1 }, { scale: 2, duration: 0.18, yoyo: true, repeat: 1, ease: 'power2.out' });
      const lock = centreOf(p.lock);
      sparkles.current?.twinkle(lock.x, lock.y, 20);
    },
    [doorParts],
  );

  /**
   * Passcode for looking around before a door's date: click doors 1, 3, 3, 7 in that order and
   * every door opens. Enter it again to lock them. It's a convenience, not security: the
   * challenges ship in the page either way.
   */
  const clicks = useRef<number[]>([]);
  const enteredPasscode = (day: number) => {
    clicks.current = [...clicks.current, day].slice(-PASSCODE.length);
    if (clicks.current.join() !== PASSCODE.join()) return false;
    clicks.current = [];
    const next = !master;
    setMaster(next);
    try {
      if (next) localStorage.setItem(ADVENT_STORAGE.master, '1');
      else localStorage.removeItem(ADVENT_STORAGE.master);
    } catch {
      /* ignore */
    }
    setNotice(next ? 'Passcode accepted. All 24 doors are open. Enter it again to lock them.' : 'Doors are back on the calendar. They open by date again.');
    if (next) sparkles.current?.shower(2.5);
    return true;
  };

  const handleDoor = (day: number) => {
    if (busyDay.current !== null) {
      // A second click skips to the end of the opening.
      timeline.current?.progress(1);
      return;
    }
    if (overlayOpen) return;
    if (enteredPasscode(day)) return;
    if (day > unlockedThrough) {
      rattle(day);
      return;
    }
    openDoor(day);
  };

  const peek = (day: number, on: boolean) => {
    if (reduced.current || busyDay.current !== null || overlayOpen) return;
    if (day > unlockedThrough || openedRef.current.includes(day)) return;
    const p = doorParts(day);
    if (!p) return;
    gsap.to(p.leaf, { rotationY: on ? -15 : 0, duration: on ? 0.45 : 0.35, ease: 'power2.out', overwrite: true });
    gsap.to(p.seam, { opacity: on ? 0.85 : 0, duration: 0.3, overwrite: true });
    gsap.to(p.glow, { opacity: on ? 0.9 : 0, duration: 0.3, overwrite: true });
  };

  /* ── The card ────────────────────────────────────────────────────────── */

  useIsoLayoutEffect(() => {
    if (!overlayOpen) return;
    const card = cardRef.current;
    const backdrop = backdropRef.current;
    if (!card || !backdrop) return;
    const page = pageRef.current;
    page?.setAttribute('inert', '');
    document.documentElement.style.overflow = 'hidden';
    card.focus({ preventScroll: true });
    // The page has to stop being inert before focus can go back to the door.
    const release = () => {
      page?.removeAttribute('inert');
      document.documentElement.style.overflow = '';
      if (restoreFocus.current) {
        restoreFocus.current = false;
        returnFocus.current?.focus({ preventScroll: true });
      }
    };

    const rise = card.querySelectorAll('[data-rise]');
    if (reduced.current) {
      gsap.fromTo([backdrop, card], { opacity: 0 }, { opacity: 1, duration: 0.2 });
    } else if (active !== null) {
      const cell = cells.current.get(active);
      const from = cell ? centreOf(cell) : null;
      const to = centreOf(card);
      gsap.fromTo(backdrop, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: 'power1.out' });
      gsap.fromTo(
        card,
        {
          x: from ? from.x - to.x : 0,
          y: from ? from.y - to.y : 30,
          scale: from ? Math.max(from.w / to.w, 0.1) : 0.8,
          opacity: 0,
        },
        { x: 0, y: 0, scale: 1, opacity: 1, duration: 0.7, ease: 'expo.out' },
      );
      gsap.fromTo(rise, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: 'power2.out', stagger: 0.055, delay: 0.22 });
      const trickle = window.setTimeout(() => {
        const r = card.getBoundingClientRect();
        sparkles.current?.trickle(r.left + 24, r.right - 24, r.top + 6, 22, 1.1);
      }, 420);
      return () => {
        window.clearTimeout(trickle);
        release();
      };
    } else {
      gsap.fromTo(backdrop, { opacity: 0 }, { opacity: 1, duration: 0.5 });
      gsap.fromTo(card, { scale: 0.7, opacity: 0, y: 30 }, { scale: 1, opacity: 1, y: 0, duration: 0.8, ease: 'back.out(1.5)' });
      gsap.fromTo(rise, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.08, delay: 0.3 });
      sparkles.current?.shower(5);
    }
    return release;
  }, [active, finale, overlayOpen]);

  const closeCard = useCallback(
    (then?: () => void) => {
      window.clearTimeout(doneTimer.current);
      const card = cardRef.current;
      const backdrop = backdropRef.current;
      const day = active;
      const finish = () => {
        setActive(null);
        setFinale(false);
        setLifted(null);
        restoreFocus.current = !then;
        if (then) then();
      };
      if (!card || !backdrop || reduced.current) {
        finish();
        return;
      }
      const cell = day !== null ? cells.current.get(day) : null;
      const to = cell ? centreOf(cell) : null;
      const from = centreOf(card);
      if (day !== null) {
        const p = doorParts(day);
        if (p) gsap.to(p.glow, { opacity: 0.55, duration: 0.6 });
      }
      gsap.to(backdrop, { opacity: 0, duration: 0.35, ease: 'power1.in' });
      gsap.to(card, {
        x: to ? to.x - from.x : 0,
        y: to ? to.y - from.y : 20,
        scale: to ? Math.max(to.w / from.w, 0.1) : 0.9,
        opacity: 0,
        duration: 0.42,
        ease: 'power3.in',
        onComplete: finish,
      });
    },
    [active, doorParts],
  );

  useEffect(() => {
    if (!overlayOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeCard();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [overlayOpen, closeCard]);

  const toggleDone = (day: number) => {
    window.clearTimeout(doneTimer.current);
    const was = doneSet.has(day);
    const next = was ? done.filter((d) => d !== day) : [...done, day];
    setDone(next);
    writeStore(ADVENT_STORAGE.done, JSON.stringify(next));
    if (was) return;
    setSealPulse((n) => n + 1);
    // Let the seal land, then fold the card back into its door. The last one opens the finale.
    const all = next.length === TOTAL;
    doneTimer.current = window.setTimeout(
      () => {
        if (all) {
          closeCard(() => setFinale(true));
          return;
        }
        closeCard();
        doneTimer.current = window.setTimeout(() => {
          const seal = cells.current.get(day)?.querySelector('.adv-door-seal');
          if (!seal || reduced.current) return;
          const c = centreOf(seal);
          sparkles.current?.ring(c.x, c.y, c.w * 0.45, 22);
        }, 480);
      },
      reduced.current ? 400 : all ? 1500 : 1100,
    );
  };

  // Press the wax seal onto the card, with a ring of sparkles where it lands.
  useIsoLayoutEffect(() => {
    if (!sealPulse) return;
    const seal = cardRef.current?.querySelector<HTMLElement>('.adv-card-seal');
    if (!seal || reduced.current) return;
    gsap.fromTo(
      seal,
      { scale: 2.8, rotation: -48, opacity: 0 },
      { scale: 1, rotation: -12, opacity: 1, duration: 0.5, ease: 'back.out(2.2)' },
    );
    const t = window.setTimeout(() => {
      const c = centreOf(seal);
      sparkles.current?.ring(c.x, c.y, c.w * 0.4, 28);
    }, 230);
    return () => window.clearTimeout(t);
  }, [sealPulse]);

  /* ── Today's door twinkles until it is opened ────────────────────────── */

  useEffect(() => {
    if (!mounted || gated || overlayOpen || today === null || openedSet.has(today)) return;
    const id = window.setInterval(() => {
      if (document.hidden || busyDay.current !== null) return;
      const cell = cells.current.get(today);
      if (!cell) return;
      const r = cell.getBoundingClientRect();
      const corner = Math.random();
      const x = corner < 0.5 ? r.left + Math.random() * r.width : Math.random() < 0.5 ? r.left : r.right;
      const y = corner < 0.5 ? (Math.random() < 0.5 ? r.top : r.bottom) : r.top + Math.random() * r.height;
      sparkles.current?.twinkle(x, y, 14 + Math.random() * 16);
    }, 1100);
    return () => window.clearInterval(id);
  }, [mounted, gated, overlayOpen, today, openedSet]);

  /* ── A door asked for by link ────────────────────────────────────────── */

  useEffect(() => {
    const day = wantedDoor.current;
    if (!mounted || gated || day === null || overlayOpen || busyDay.current !== null) return;
    const cell = cells.current.get(day);
    if (!cell) return;
    // Give the page a beat to settle (and the gate a moment to lift) before the door swings.
    const timer = window.setTimeout(() => {
      wantedDoor.current = null;
      cell.scrollIntoView({ block: 'center', behavior: reduced.current ? 'auto' : 'smooth' });
      window.setTimeout(
        () => {
          if (day > unlockedThroughRef.current) rattle(day);
          else openDoor(day);
        },
        reduced.current ? 0 : 650,
      );
    }, 500);
    return () => window.clearTimeout(timer);
  }, [mounted, gated, overlayOpen, openDoor, rattle]);

  /* ── Signup gate ─────────────────────────────────────────────────────── */

  useEffect(() => {
    const board = boardRef.current;
    if (!board) return;
    if (gated) board.setAttribute('inert', '');
    else board.removeAttribute('inert');
  }, [gated]);

  const revealCalendar = () => {
    const board = boardRef.current;
    setUnlocked(true);
    if (board) {
      const c = centreOf(board);
      sparkles.current?.burst(c.x, c.y, {
        count: 90,
        speed: [120, 620],
        size: [9, 30],
        life: [0.9, 2.1],
        gravity: 220,
        box: { w: Math.min(c.w * 0.5, 420), h: 80 },
      });
    }
  };

  const submitGate = async (e: FormEvent) => {
    e.preventDefault();
    if (gateStatus === 'sending') return;
    setGateStatus('sending');
    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), source: ADVENT_SOURCE, consent, website: honeypot }),
      });
      if (!res.ok) throw new Error(`subscribe ${res.status}`);
      writeStore(ADVENT_STORAGE.unlocked, 'true');
      setGateStatus('idle');
      revealCalendar();
    } catch {
      setGateStatus('error');
    }
  };

  /* ── Test controls (local and preview builds only) ───────────────────── */

  const setParam = (key: string, value: string | null) => {
    const url = new URL(window.location.href);
    if (value === null) url.searchParams.delete(key);
    else url.searchParams.set(key, value);
    window.history.replaceState(null, '', url);
  };

  const chooseDay = (day: number) => {
    setPreviewDay(day);
    setParam('day', String(day));
  };

  const resetProgress = () => {
    setOpened([]);
    openedRef.current = [];
    setDone([]);
    setNotice('');
    try {
      localStorage.removeItem(ADVENT_STORAGE.opened);
      localStorage.removeItem(ADVENT_STORAGE.done);
      clearWork();
    } catch {
      /* ignore */
    }
  };

  const toggleGate = () => {
    if (unlocked) {
      setUnlocked(false);
      setParam('gate', null);
      try {
        localStorage.removeItem(ADVENT_STORAGE.unlocked);
      } catch {
        /* ignore */
      }
    } else {
      setParam('gate', 'skip');
      revealCalendar();
    }
  };

  /* ── Copy that depends on state ──────────────────────────────────────── */

  let progressLine: ReactNode;
  if (dayNow === 0 && !master) {
    progressLine = <>Door 1 opens Tuesday, December 1.</>;
  } else if (gated) {
    progressLine = <>Sign up below and the doors are yours.</>;
  } else {
    const waiting = today !== null && !openedSet.has(today);
    progressLine = (
      <>
        <strong>
          {done.length} of {TOTAL}
        </strong>{' '}
        done.{' '}
        {done.length === TOTAL
          ? 'Every light is on. Nicely done.'
          : waiting
            ? `Door ${today} is waiting for you.`
            : 'One light turns on for every day you finish.'}
      </>
    );
  }

  const cardColour = active !== null ? COLOURS[active - 1] : 0;
  const cardLight = cardColour === LIGHT_DOOR;

  return (
    <div className="adv" data-ready={mounted ? 'true' : 'false'}>
      <div className="adv-sky" aria-hidden="true">
        <div className="adv-stars" />
        <div className="adv-snowfall adv-snowfall--far" />
        <div className="adv-snowfall adv-snowfall--near" />
      </div>

      <div className="adv-page" ref={pageRef}>
        <Garland className="adv-garland" />

        <header className="adv-top">
          <a className="adv-logo" href="/">
            ClearCareer
          </a>
        </header>

        <section className="adv-hero">
          <p className="adv-eyebrow">
            <svg viewBox="0 0 12 12" aria-hidden="true">
              <path d={starPath(6, 6, 6, 2, 4)} />
            </svg>
            <span>Advent Calendar · December 1 to 24</span>
            <svg viewBox="0 0 12 12" aria-hidden="true">
              <path d={starPath(6, 6, 6, 2, 4)} />
            </svg>
          </p>
          <h1 className="adv-title">
            24 Days of <em>Small Career Wins</em>
          </h1>
          <p className="adv-sub">
            One door a day until Christmas Eve. Behind each one: a small job-search challenge you can finish in 15
            minutes or less.
          </p>
          <a className="adv-hero-link" href="#what-you-get">
            See what you'll have by Christmas Eve
            <svg viewBox="0 0 12 12" aria-hidden="true">
              <path d="M6 2v8M2.5 6.5L6 10l3.5-3.5" />
            </svg>
          </a>
        </section>

        <div className="adv-progress">
          <LightString lit={doneSet} total={TOTAL} />
          <p className="adv-progress-text">{progressLine}</p>
        </div>

        <section className="adv-stage" aria-label="Advent calendar">
          <div className="adv-house" data-gated={gated ? 'true' : 'false'}>
            <div className="adv-board" ref={boardRef}>
              <ol className="adv-grid">
                {adventChallenges.map((c) => {
                  const day = c.day;
                  const isLocked = day > unlockedThrough;
                  const isOpen = !isLocked && openedSet.has(day);
                  const isDone = !isLocked && doneSet.has(day);
                  const state = isLocked ? 'locked' : isOpen ? 'opened' : 'ready';
                  const label = isLocked
                    ? `Door ${day}. Opens ${adventWeekday(day)}, December ${day}.`
                    : isOpen
                      ? `Door ${day}: ${c.title}.${isDone ? ' Done.' : ''} Open the challenge.`
                      : `Door ${day}. Open ${day === today ? "today's" : 'the'} challenge.`;
                  return (
                    <li
                      key={day}
                      className="adv-cell"
                      data-colour={COLOURS[day - 1]}
                      data-state={state}
                      data-today={day === today ? 'true' : 'false'}
                      data-lifted={lifted === day ? 'true' : 'false'}
                      ref={(el) => {
                        if (el) cells.current.set(day, el);
                        else cells.current.delete(day);
                      }}
                    >
                      <span className="adv-halo" aria-hidden="true" />
                      <span className="adv-rays" aria-hidden="true" />
                      <span className="adv-spill" aria-hidden="true" />
                      <button
                        type="button"
                        className="adv-door"
                        aria-label={label}
                        aria-disabled={isLocked ? 'true' : undefined}
                        onClick={() => handleDoor(day)}
                        onPointerEnter={(e) => e.pointerType === 'mouse' && peek(day, true)}
                        onPointerLeave={(e) => e.pointerType === 'mouse' && peek(day, false)}
                        onFocus={() => peek(day, true)}
                        onBlur={() => peek(day, false)}
                      >
                        <span className="adv-recess" aria-hidden="true">
                          <span className="adv-glow" />
                          <span className="adv-recess-num">{day}</span>
                          <span className="adv-gift">
                            <AdventIconSvg name={c.icon} />
                            <span className="adv-shimmer" />
                          </span>
                        </span>
                        <span className="adv-seam" aria-hidden="true" />
                        <span className="adv-leaf" aria-hidden="true">
                          <span className="adv-face adv-face--back" />
                          <span className="adv-face adv-face--front">
                            <CornerStars />
                            <span className="adv-num">{day}</span>
                            <Padlock className="adv-lock" />
                            <span className="adv-face-shade" />
                            <span className="adv-face-edge" />
                          </span>
                        </span>
                        {isDone && <Seal className="adv-door-seal" />}
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>

            {mounted && gated && (
              <div className="adv-gate">
                <div className="adv-gate-card">
                  <div className="adv-gate-seal" aria-hidden="true">
                    <svg viewBox="0 0 30 30">
                      <path d={starPath(15, 15, 14, 5.6)} />
                    </svg>
                  </div>
                  <h2 className="adv-gate-title">Sign up to open the calendar</h2>
                  <p className="adv-gate-copy">
                    Pop in your email and the doors are yours. A new one opens every morning until Christmas Eve.
                  </p>
                  <p className="adv-gate-copy adv-gate-payoff">
                    By Christmas Eve: your numbers, a sharper resume, and conversations already started.
                  </p>
                  <form className="adv-gate-form" onSubmit={submitGate}>
                    <label className="sr-only" htmlFor="adv-email">
                      Email address
                    </label>
                    <input
                      id="adv-email"
                      className="adv-input"
                      type="email"
                      required
                      autoComplete="email"
                      placeholder="your@email.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                    <input
                      className="adv-hp"
                      type="text"
                      name="website"
                      tabIndex={-1}
                      autoComplete="off"
                      aria-hidden="true"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                    />
                    <button className="adv-btn adv-btn--primary" type="submit" disabled={gateStatus === 'sending'}>
                      {gateStatus === 'sending' ? 'Opening...' : 'Open the calendar'}
                    </button>
                  </form>
                  <label className="adv-consent">
                    <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
                    <span>{ADVENT_CONSENT_TEXT}</span>
                  </label>
                  <p className="adv-gate-fine">The calendar opens either way.</p>
                  {gateStatus === 'error' && (
                    <p className="adv-gate-error" role="alert">
                      That didn't go through. Give it one more try.
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>

          <p className="adv-notice" aria-live="polite">
            {notice}
          </p>
        </section>

        <section className="adv-outcomes" id="what-you-get" aria-labelledby="adv-outcomes-title">
          <p className="adv-eyebrow">
            <svg viewBox="0 0 12 12" aria-hidden="true">
              <path d={starPath(6, 6, 6, 2, 4)} />
            </svg>
            <span>By Christmas Eve</span>
            <svg viewBox="0 0 12 12" aria-hidden="true">
              <path d={starPath(6, 6, 6, 2, 4)} />
            </svg>
          </p>
          <h2 className="adv-outcomes-title" id="adv-outcomes-title">
            What you'll walk into January with
          </h2>
          <p className="adv-outcomes-sub">
            {TOTAL} doors, {TIME.min} to {TIME.max} minutes each.
          </p>
          <ul className="adv-outcome-grid">
            {ADVENT_OUTCOMES.map((o) => (
              <li className="adv-outcome" key={o.title}>
                <span className="adv-outcome-icon" aria-hidden="true">
                  <AdventIconSvg name={adventChallenges[o.days[0] - 1].icon} />
                </span>
                <p className="adv-outcome-days">{adventDayList(o.days)}</p>
                <h3 className="adv-outcome-title">{o.title}</h3>
                <p className="adv-outcome-body">{o.body}</p>
              </li>
            ))}
          </ul>
          <p className="adv-outcomes-finale">
            <span className="adv-outcome-icon" aria-hidden="true">
              <AdventIconSvg name={adventChallenges[TOTAL - 1].icon} />
            </span>
            <span>{ADVENT_FINALE_OUTCOME}</span>
          </p>
        </section>

        <section className="adv-cta">
          <h2 className="adv-cta-title">Want a coach in your corner for the new year?</h2>
          <p className="adv-cta-copy">
            Book a free 20-minute call. We'll look at your search together and map out your next move.
          </p>
          <a className="adv-btn adv-btn--gold" href="/book-a-call">
            Book a Free Call
          </a>
          <p className="adv-proof">{proof}</p>
        </section>

        <Snowdrift className="adv-drift" />
        <footer className="adv-foot">
          <p>
            © 2026 ClearCareer · <a href="/">joinclearcareer.com</a>
          </p>
        </footer>
      </div>

      {challenge && (
        <div className="adv-overlay">
          <div className="adv-backdrop" ref={backdropRef} onClick={() => closeCard()} />
          <article
            className="adv-card"
            ref={cardRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="adv-card-title"
            tabIndex={-1}
          >
            <header
              className="adv-card-head"
              data-light={cardLight ? 'true' : 'false'}
              style={{ ['--card-colour' as string]: `var(--door-${cardColour})` } as CSSProperties}
            >
              <div className="adv-medallion" aria-hidden="true">
                <AdventIconSvg name={challenge.icon} />
              </div>
              <button type="button" className="adv-card-close" aria-label="Close" onClick={() => closeCard()}>
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M3 3l10 10M13 3L3 13" />
                </svg>
              </button>
              <p className="adv-card-date" data-rise>
                {adventWeekday(challenge.day)}, December {challenge.day} · Door {challenge.day} of {TOTAL}
              </p>
              <h2 className="adv-card-title" id="adv-card-title" data-rise>
                {challenge.title}
              </h2>
              <p className="adv-card-meta" data-rise>
                <span className="adv-chip">{challenge.pillar}</span>
                <span className="adv-chip">
                  <svg viewBox="0 0 14 14" aria-hidden="true">
                    <circle cx="7" cy="7" r="5.5" />
                    <path d="M7 4v3.3l2 1.4" />
                  </svg>
                  {challenge.minutes} minutes
                </span>
              </p>
            </header>
            <div className="adv-card-body">
              {doneSet.has(challenge.day) && <Seal className="adv-card-seal" />}
              <p className="adv-card-intro" data-rise>
                {challenge.intro}
              </p>
              <ol className="adv-steps">
                {challenge.steps.map((step) => (
                  <li key={step} data-rise>
                    {step}
                  </li>
                ))}
              </ol>
              <AdventTools day={challenge.day} />
              {challenge.example && (
                <div className="adv-example" data-rise>
                  <div className="adv-example-before">
                    <span>Before</span>
                    <p>{challenge.example.before}</p>
                  </div>
                  <div className="adv-example-after">
                    <span>After</span>
                    <p>{challenge.example.after}</p>
                  </div>
                </div>
              )}
              <p className="adv-closer" data-rise>
                {challenge.closer}
              </p>
              <DoorRating day={challenge.day} />
              <div className="adv-card-actions" data-rise>
                <button
                  type="button"
                  className={`adv-btn ${doneSet.has(challenge.day) ? 'adv-btn--done' : 'adv-btn--primary'}`}
                  aria-pressed={doneSet.has(challenge.day)}
                  onClick={() => toggleDone(challenge.day)}
                >
                  {doneSet.has(challenge.day) ? 'Done. Nice work!' : 'Mark as done'}
                </button>
              </div>
            </div>
          </article>
        </div>
      )}

      {finale && !challenge && (
        <div className="adv-overlay">
          <div className="adv-backdrop" ref={backdropRef} onClick={() => closeCard()} />
          <article
            className="adv-card adv-card--finale"
            ref={cardRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="adv-finale-title"
            tabIndex={-1}
          >
            <div className="adv-card-body">
              <div className="adv-medallion" aria-hidden="true">
                <AdventIconSvg name="star" />
              </div>
              <h2 className="adv-finale-title" id="adv-finale-title" data-rise>
                All 24 doors. You did the work.
              </h2>
              <p className="adv-finale-copy" data-rise>
                24 small wins in 24 days. Most people coast through December. You didn't. Enjoy the break, friend. You
                earned it.
              </p>
              <div className="adv-card-actions" data-rise>
                <a className="adv-btn adv-btn--primary" href="/book-a-call">
                  Book a Free Call
                </a>
                <button type="button" className="adv-btn adv-btn--ghost" onClick={() => closeCard()}>
                  Back to the calendar
                </button>
              </div>
            </div>
          </article>
        </div>
      )}

      <canvas className="adv-sparkles" ref={canvasRef} aria-hidden="true" />

      {preview && (
        <div className="adv-controls" role="group" aria-label="Test controls">
          <span className="adv-controls-label">Test controls</span>
          <label className="adv-controls-group">
            Pretend it's
            <input
              type="range"
              min={0}
              max={TOTAL}
              value={dayNow}
              onChange={(e) => chooseDay(Number(e.target.value))}
            />
            <output>{dayNow === 0 ? 'November 30' : `December ${dayNow}`}</output>
          </label>
          <span className="adv-controls-group">
            <button type="button" onClick={toggleGate}>
              {unlocked ? 'Show signup' : 'Skip signup'}
            </button>
            <button type="button" onClick={resetProgress}>
              Reset progress
            </button>
          </span>
        </div>
      )}
    </div>
  );
}
