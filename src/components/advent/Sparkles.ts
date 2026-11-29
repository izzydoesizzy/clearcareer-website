/**
 * Gold sparkles for the advent calendar. One full-screen canvas, drawn only while particles
 * are alive. Two shapes (a four-point glint and a soft mote) in three golds, each with its own
 * twinkle, drift, gravity and fade.
 */

type Kind = 'glint' | 'mote';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity: number;
  drag: number;
  age: number;
  life: number;
  delay: number;
  size: number;
  rot: number;
  spin: number;
  twinkle: number;
  phase: number;
  kind: Kind;
  tint: number;
}

export interface BurstOptions {
  count?: number;
  /** Direction of travel in radians. -Math.PI / 2 is straight up. */
  angle?: number;
  /** Total fan width in radians. Math.PI * 2 is every direction. */
  spread?: number;
  speed?: [number, number];
  size?: [number, number];
  life?: [number, number];
  gravity?: number;
  /** Spread the birth of the particles over this many seconds. */
  stagger?: number;
  /** Scatter the starting points inside this box (CSS pixels). */
  box?: { w: number; h: number };
}

export interface RectLike {
  left: number;
  top: number;
  width: number;
  height: number;
}

const TINTS: [string, string][] = [
  ['#fff6cc', '#ffd766'],
  ['#ffeaa3', '#ffc23a'],
  ['#ffdf85', '#eb9c1c'],
];
const SPRITE = 96;

const rand = (min: number, max: number) => min + Math.random() * (max - min);

function makeSprite(kind: Kind, [core, glow]: [string, string]): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = c.height = SPRITE;
  const g = c.getContext('2d')!;
  const m = SPRITE / 2;

  const halo = g.createRadialGradient(m, m, 0, m, m, m);
  halo.addColorStop(0, hexA(glow, kind === 'glint' ? 0.55 : 0.95));
  halo.addColorStop(kind === 'glint' ? 0.22 : 0.3, hexA(glow, kind === 'glint' ? 0.22 : 0.5));
  halo.addColorStop(1, hexA(glow, 0));
  g.fillStyle = halo;
  g.fillRect(0, 0, SPRITE, SPRITE);

  if (kind === 'glint') {
    // Four long points with pinched waists: the classic twinkle.
    const long = m * 0.98;
    const waist = m * 0.085;
    g.beginPath();
    g.moveTo(m, m - long);
    g.quadraticCurveTo(m + waist, m - waist, m + long, m);
    g.quadraticCurveTo(m + waist, m + waist, m, m + long);
    g.quadraticCurveTo(m - waist, m + waist, m - long, m);
    g.quadraticCurveTo(m - waist, m - waist, m, m - long);
    g.closePath();
    const body = g.createRadialGradient(m, m, 0, m, m, long);
    body.addColorStop(0, '#fffdf0');
    body.addColorStop(0.22, core);
    body.addColorStop(1, hexA(glow, 0.15));
    g.fillStyle = body;
    g.fill();
  }

  const dot = g.createRadialGradient(m, m, 0, m, m, m * 0.2);
  dot.addColorStop(0, '#ffffff');
  dot.addColorStop(1, hexA(core, 0));
  g.fillStyle = dot;
  g.fillRect(0, 0, SPRITE, SPRITE);
  return c;
}

function hexA(hex: string, alpha: number): string {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

export class Sparkles {
  private ctx: CanvasRenderingContext2D;
  private particles: Particle[] = [];
  private sprites: Record<Kind, HTMLCanvasElement[]>;
  private frame = 0;
  private last = 0;
  private dpr = 1;
  private timers: number[] = [];
  private cap: number;
  /** When true every call is a no-op (reduced motion). */
  public muted = false;

  constructor(private canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext('2d')!;
    this.sprites = {
      glint: TINTS.map((t) => makeSprite('glint', t)),
      mote: TINTS.map((t) => makeSprite('mote', t)),
    };
    this.cap = window.matchMedia('(max-width: 640px)').matches ? 260 : 520;
    this.resize();
    window.addEventListener('resize', this.resize);
  }

  private resize = () => {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(window.innerWidth * this.dpr);
    this.canvas.height = Math.round(window.innerHeight * this.dpr);
  };

  /** A fan of sparkles from one point. */
  burst(x: number, y: number, opts: BurstOptions = {}) {
    if (this.muted) return;
    const {
      count = 40,
      angle = -Math.PI / 2,
      spread = Math.PI * 2,
      speed = [80, 320],
      size = [8, 26],
      life = [0.7, 1.7],
      gravity = 240,
      stagger = 0,
      box,
    } = opts;
    for (let i = 0; i < count; i++) {
      if (this.particles.length >= this.cap) break;
      const a = angle + rand(-spread / 2, spread / 2);
      const v = rand(speed[0], speed[1]) * (Math.random() < 0.25 ? 1.35 : 1);
      const kind: Kind = Math.random() < 0.58 ? 'glint' : 'mote';
      this.particles.push({
        x: x + (box ? rand(-box.w / 2, box.w / 2) : 0),
        y: y + (box ? rand(-box.h / 2, box.h / 2) : 0),
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v,
        gravity,
        drag: rand(1.6, 2.6),
        age: 0,
        life: rand(life[0], life[1]),
        delay: stagger ? rand(0, stagger) : 0,
        size: rand(size[0], size[1]) * (kind === 'mote' ? 0.6 : 1),
        rot: rand(0, Math.PI),
        spin: rand(-1.4, 1.4),
        twinkle: rand(7, 16),
        phase: rand(0, Math.PI * 2),
        kind,
        tint: (Math.random() * TINTS.length) | 0,
      });
    }
    this.start();
  }

  /** Sparkles leaking out of the four edges of a box, drifting outward. */
  seams(rect: RectLike, count = 14) {
    if (this.muted) return;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    for (let i = 0; i < count; i++) {
      const side = (Math.random() * 4) | 0;
      const t = Math.random();
      const x = side === 0 || side === 2 ? rect.left + t * rect.width : side === 1 ? rect.left + rect.width : rect.left;
      const y = side === 1 || side === 3 ? rect.top + t * rect.height : side === 0 ? rect.top : rect.top + rect.height;
      this.burst(x, y, {
        count: 1,
        angle: Math.atan2(y - cy, x - cx),
        spread: 0.9,
        speed: [20, 90],
        size: [6, 15],
        life: [0.5, 1.1],
        gravity: 40,
        stagger: 0.22,
      });
    }
  }

  /** A ring of sparkles flying out from a centre. */
  ring(x: number, y: number, radius: number, count = 22) {
    if (this.muted) return;
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + rand(-0.12, 0.12);
      this.burst(x + Math.cos(a) * radius, y + Math.sin(a) * radius, {
        count: 1,
        angle: a,
        spread: 0.3,
        speed: [60, 200],
        size: [8, 20],
        life: [0.5, 1.1],
        gravity: 90,
      });
    }
  }

  /** A slow trickle falling from a horizontal line. */
  trickle(x1: number, x2: number, y: number, count = 18, stagger = 0.9) {
    this.burst((x1 + x2) / 2, y, {
      count,
      angle: Math.PI / 2,
      spread: 1.2,
      speed: [10, 70],
      size: [6, 16],
      life: [0.8, 1.6],
      gravity: 70,
      stagger,
      box: { w: Math.abs(x2 - x1), h: 4 },
    });
  }

  /** One glint that swells and fades in place. */
  twinkle(x: number, y: number, size = 26) {
    this.burst(x, y, { count: 1, speed: [0, 0], size: [size, size], life: [1.1, 1.5], gravity: 0 });
  }

  /** Gold falling across the whole screen for a few seconds. */
  shower(seconds = 4) {
    if (this.muted) return;
    const waves = Math.round(seconds * 8);
    for (let i = 0; i < waves; i++) {
      this.timers.push(
        window.setTimeout(() => {
          this.burst(window.innerWidth / 2, -20, {
            count: 9,
            angle: Math.PI / 2,
            spread: 0.9,
            speed: [60, 260],
            size: [8, 28],
            life: [1.8, 3.2],
            gravity: 190,
            box: { w: window.innerWidth, h: 10 },
          });
        }, i * 125),
      );
    }
  }

  private start() {
    if (this.frame) return;
    this.last = performance.now();
    this.frame = requestAnimationFrame(this.tick);
  }

  private tick = (now: number) => {
    const dt = Math.min((now - this.last) / 1000, 0.05);
    this.last = now;
    const { ctx, dpr } = this;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.globalCompositeOperation = 'lighter';

    const alive: Particle[] = [];
    for (const p of this.particles) {
      if (p.delay > 0) {
        p.delay -= dt;
        alive.push(p);
        continue;
      }
      p.age += dt;
      if (p.age >= p.life) continue;
      const slow = Math.exp(-p.drag * dt);
      p.vx *= slow;
      p.vy = p.vy * slow + p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.spin * dt;

      const t = p.age / p.life;
      const fade = t < 0.12 ? t / 0.12 : 1 - Math.pow((t - 0.12) / 0.88, 2);
      const flicker = 0.55 + 0.45 * Math.sin(p.age * p.twinkle + p.phase);
      const scale = p.size * (0.55 + 0.45 * flicker) * (t < 0.12 ? 0.4 + (0.6 * t) / 0.12 : 1);

      ctx.globalAlpha = Math.max(0, fade * (0.5 + 0.5 * flicker));
      const cos = Math.cos(p.rot) * dpr;
      const sin = Math.sin(p.rot) * dpr;
      ctx.setTransform(cos, sin, -sin, cos, p.x * dpr, p.y * dpr);
      ctx.drawImage(this.sprites[p.kind][p.tint], -scale, -scale, scale * 2, scale * 2);
      alive.push(p);
    }
    this.particles = alive;
    ctx.globalAlpha = 1;

    if (alive.length) {
      this.frame = requestAnimationFrame(this.tick);
    } else {
      this.frame = 0;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
  };

  destroy() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.timers.forEach((t) => window.clearTimeout(t));
    this.particles = [];
    window.removeEventListener('resize', this.resize);
  }
}
