import { BUILDINGS } from './data/buildings';
import { STAGES } from './data/stages';
import { EVENTS, EVENT_AVG_INTERVAL, EVENT_MIN_INTERVAL } from './data/events';
import type { BuildingId, CatchResult, ClickResult, EventDef, EventKind } from './game/types';
import { getBuildingCanvas } from './art/buildings';
import { getDragonCanvas } from './art/dragons';
import { clamp, formatNumber } from './game/format';
import type { GameEngine } from './game/engine';
import type { SoundManager } from './game/audio';
import { CLOUD_MATRICES } from './art/palette';

/* ───────────────────────────── tiny pixel font ───────────────────────────── */

const TINY_FONT: Record<string, string[]> = {
  '0': ['111', '101', '101', '101', '111'],
  '1': ['010', '110', '010', '010', '111'],
  '2': ['111', '001', '111', '100', '111'],
  '3': ['111', '001', '111', '001', '111'],
  '4': ['101', '101', '111', '001', '001'],
  '5': ['111', '100', '111', '001', '111'],
  '6': ['111', '100', '111', '101', '111'],
  '7': ['111', '001', '010', '010', '010'],
  '8': ['111', '101', '111', '101', '111'],
  '9': ['111', '101', '111', '001', '111'],
  x: ['000', '101', '010', '101', '000'],
  K: ['101', '110', '100', '110', '101'],
  M: ['101', '111', '111', '101', '101'],
  B: ['110', '101', '110', '101', '110'],
  '+': ['000', '010', '111', '010', '000'],
};

const TINY_COLORS: Record<string, string> = {
  K: '#ffe6a0',
  M: '#ffe6a0',
  B: '#ffe6a0',
  x: '#ff9b3d',
  '+': '#7af7e2',
};

function badgeCount(n: number): string {
  if (n < 1000) return String(n);
  if (n < 1_000_000) return `${Math.floor(n / 1000)}K`;
  if (n < 1_000_000_000) return `${Math.floor(n / 1_000_000)}M`;
  return `${Math.floor(n / 1_000_000_000)}B`;
}

/* ───────────────────────────── scene themes ─────────────────────────────── */

type WeatherKind =
  | 'petals'
  | 'leaves'
  | 'gold'
  | 'embers'
  | 'fireflies'
  | 'stardust'
  | 'crystals'
  | 'feathers'
  | 'motes'
  | 'runes'
  | 'golddust';

interface SceneTheme {
  sky: string[];
  far: [string, string];
  near: [string, string];
  ground: [string, string, string];
  cloud: [string, string];
  cloudAlpha: number;
  weather: WeatherKind;
}

const THEMES: SceneTheme[] = [
  {
    sky: ['#232055', '#37307a', '#684699', '#ad5c97', '#ec8886', '#ffc48d', '#ffe4ad'],
    far: ['#4a3a7e', '#6b56a1'],
    near: ['#385b6a', '#4d7b6d'],
    ground: ['#8ecf7a', '#5e9d61', '#35694d'],
    cloud: ['#ffd7c2', '#e4a3b2'],
    cloudAlpha: 0.92,
    weather: 'petals',
  },
  {
    sky: ['#1c6ab3', '#278ad0', '#48b5e6', '#84d7f0', '#c1efe6', '#f1f6c8'],
    far: ['#6a97cf', '#9bc1e5'],
    near: ['#3d956c', '#5fb87a'],
    ground: ['#8edf6b', '#5bb85b', '#2e7a49'],
    cloud: ['#fffdf2', '#c6def2'],
    cloudAlpha: 0.95,
    weather: 'leaves',
  },
  {
    sky: ['#2c5daf', '#497dcc', '#7da5e0', '#dcb778', '#ffcf79', '#ffe59f'],
    far: ['#7b69a6', '#b08bbe'],
    near: ['#a2743d', '#d09f49'],
    ground: ['#e5c15b', '#b29941', '#6d692f'],
    cloud: ['#fff0cf', '#e8c297'],
    cloudAlpha: 0.92,
    weather: 'gold',
  },
  {
    sky: ['#21144c', '#461d6d', '#7f287c', '#c03a6c', '#ee6252', '#ffa54b', '#ffd26b'],
    far: ['#3a1d5b', '#57296f'],
    near: ['#2b1647', '#47235a'],
    ground: ['#7a3d5c', '#4e2949', '#29173b'],
    cloud: ['#ff9a8a', '#a74677'],
    cloudAlpha: 0.85,
    weather: 'embers',
  },
  {
    sky: ['#080a2b', '#0d1442', '#15225a', '#1e3676', '#2a5091', '#3c6ea7'],
    far: ['#131a48', '#1d2a62'],
    near: ['#0c1337', '#182653'],
    ground: ['#2e4b7b', '#192b57', '#0c1635'],
    cloud: ['#2c4078', '#1d2d5a'],
    cloudAlpha: 0.55,
    weather: 'fireflies',
  },
  {
    sky: ['#050318', '#0b062d', '#160a47', '#250f66', '#391785', '#501e9c'],
    far: ['#1a1145', '#2a1b62'],
    near: ['#0f0b2c', '#1a1145'],
    ground: ['#8d7bff', '#4431a8', '#1d1460'],
    cloud: ['#6b3bc7', '#3d218a'],
    cloudAlpha: 0,
    weather: 'stardust',
  },
  {
    // 6 — crystal
    sky: ['#071a33', '#0c2c4d', '#12425f', '#196078', '#2a8a94', '#63c7bd', '#b8f2e6'],
    far: ['#1d4d6b', '#2c6e8c'],
    near: ['#123650', '#1e5570'],
    ground: ['#9fe8e0', '#4fa9ae', '#256478'],
    cloud: ['#b8e8ff', '#6fa8cc'],
    cloudAlpha: 0.6,
    weather: 'crystals',
  },
  {
    // 7 — mythic
    sky: ['#1a0b3d', '#33125e', '#5b1e86', '#8f2e9e', '#c84a9a', '#f07a8e', '#ffc27a'],
    far: ['#3a1a6b', '#5b2b8c'],
    near: ['#251247', '#3d1f63'],
    ground: ['#c36bd9', '#6b3a9a', '#35205e'],
    cloud: ['#ff9ad6', '#8a4bb8'],
    cloudAlpha: 0.8,
    weather: 'feathers',
  },
  {
    // 8 — divine
    sky: ['#3a7fd0', '#5ca0e6', '#86c2f2', '#b8e0fa', '#e4f4ff', '#fff4cf', '#ffe29a'],
    far: ['#f0d69a', '#ffeec2'],
    near: ['#e8b660', '#ffd98a'],
    ground: ['#fff1c2', '#f0cf8a', '#b8904f'],
    cloud: ['#ffffff', '#ffe8b8'],
    cloudAlpha: 0.95,
    weather: 'motes',
  },
  {
    // 9 — chrono
    sky: ['#05061f', '#0a0d36', '#111a52', '#1b2c72', '#28428f', '#3b5fae', '#5a7fc9'],
    far: ['#141a4a', '#202a66'],
    near: ['#0c1033', '#182150'],
    ground: ['#6f7fe0', '#343f9c', '#1a1f5c'],
    cloud: ['#3b4f9e', '#233468'],
    cloudAlpha: 0.45,
    weather: 'runes',
  },
  {
    // 10 — primordial
    sky: ['#07031a', '#12062e', '#260b47', '#47125e', '#7a1e6b', '#c24a5a', '#ff9a4a', '#ffd66b'],
    far: ['#2a1048', '#4a1c62'],
    near: ['#170a30', '#2a1448'],
    ground: ['#ffd98a', '#c97a4a', '#5a2a4a'],
    cloud: ['#ff9a6a', '#7a2a6a'],
    cloudAlpha: 0.35,
    weather: 'golddust',
  },
];

const STARS_STAGES: ReadonlySet<number> = new Set([4, 5, 6, 7, 9, 10]);
const WEATHER_COLORS: Record<WeatherKind, string[]> = {
  petals: ['#ffd1dc', '#ffe7b8', '#ffffff', '#ffb7d1'],
  leaves: ['#e8ff9c', '#b7f0a0', '#fff3a8', '#8fe0a0'],
  gold: ['#ffd36b', '#ffb347', '#ffe9a0', '#ffc85c'],
  embers: ['#ffb347', '#ff6b3d', '#ffe066', '#ff8f4a'],
  fireflies: ['#c8ff6b', '#7af7e2', '#ffe066', '#b7ff8a'],
  stardust: ['#7af7e2', '#ff9de2', '#fff29a', '#9d8cff', '#ffffff'],
  crystals: ['#bffcff', '#7af7e2', '#ffffff', '#d8b4ff'],
  feathers: ['#ffe08a', '#ffb3d1', '#fff3c4', '#d77df2'],
  motes: ['#fff3a8', '#ffe36b', '#ffffff', '#ffd23f'],
  runes: ['#7af7e2', '#f0d08a', '#b39bff', '#ffffff'],
  golddust: ['#ffd23f', '#fff3a8', '#ff8fd8', '#7af7e2', '#ffffff'],
};

/* ───────────────────────────── layout tables ────────────────────────────── */

interface BuildingSlot {
  side: -1 | 1;
  fx: number;
  dy: number; // fraction of the canvas height relative to the horizon
}

const SLOTS: Record<BuildingId, BuildingSlot> = {
  alchemy: { side: -1, fx: 0.95, dy: -0.045 },
  forge: { side: -1, fx: 0.62, dy: -0.015 },
  gnomes: { side: -1, fx: 0.82, dy: 0.022 },
  nest: { side: -1, fx: 0.46, dy: 0.026 },
  mill: { side: -1, fx: 0.86, dy: 0.15 },
  observatory: { side: -1, fx: 0.58, dy: 0.205 },
  volcano: { side: 1, fx: 0.95, dy: -0.02 },
  tax: { side: 1, fx: 0.58, dy: 0.022 },
  library: { side: 1, fx: 0.85, dy: 0.135 },
  clocktower: { side: 1, fx: 0.4, dy: -0.085 },
  airship: { side: 1, fx: 0.66, dy: -0.18 },
  moon: { side: 1, fx: 0.9, dy: -0.33 },
  starport: { side: -1, fx: 0.62, dy: -0.3 },
  warehouse: { side: -1, fx: 0.62, dy: -0.3 },
};

const BACK_ORDER: BuildingId[] = ['alchemy', 'forge', 'clocktower', 'volcano', 'starport', 'moon', 'airship'];
const FRONT_ORDER: BuildingId[] = ['gnomes', 'nest', 'tax', 'mill', 'library', 'observatory'];
const AIRBORNE: ReadonlySet<BuildingId> = new Set(['airship', 'moon', 'starport']);

const HOARD_HALF: number[] = [0, 16, 27, 38, 50, 62, 66, 70, 74, 78, 82];
const HOARD_HEIGHT: number[] = [0, 8, 11, 15, 19, 23, 25, 27, 29, 31, 33];

/** Stages whose dragon hovers above the ground. */
const HOVER_STAGES: ReadonlySet<number> = new Set([5, 8, 9, 10]);
const DRAGON_SHADOW_W: number[] = [15, 16, 22, 31, 38, 40, 46, 52, 58, 64, 70];
const DRAGON_BOB: number[] = [1, 2, 2, 2, 2, 3, 2, 2, 3, 3, 3];

/* ───────────────────────────── particles ────────────────────────────────── */

type ParticleKind = 'coin' | 'spark' | 'star' | 'shard' | 'ring';

interface Particle {
  kind: ParticleKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  phase: number;
  bounceY: number;
  bounces: number;
}

interface Floater {
  x: number;
  y: number;
  vy: number;
  gravity: number;
  life: number;
  maxLife: number;
  text: string;
  color: string;
  size: number;
  crit: boolean;
}

interface AmbientParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  phase: number;
}

interface Layout {
  W: number;
  H: number;
  pixelScale: number;
  horizon: number;
  cx: number;
  halfSpan: number;
  dragonBaseY: number;
  groundY: number;
  dragonRect: { x: number; y: number; w: number; h: number };
}

function hash01(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

function makeLayout(): Layout {
  return {
    W: 320,
    H: 240,
    pixelScale: 3,
    horizon: 160,
    cx: 160,
    halfSpan: 150,
    dragonBaseY: 178,
    groundY: 160,
    dragonRect: { x: 0, y: 0, w: 0, h: 0 },
  };
}

export interface SceneHooks {
  onCrit: () => void;
  onEventSpawn: (def: EventDef) => void;
  onEventCatch: (result: CatchResult) => void;
}

/** One flying / crawling background event that can be clicked. */
interface SceneEvent {
  def: EventDef;
  x: number;
  y: number;
  vx: number;
  vy: number;
  dir: 1 | -1;
  age: number;
  life: number;
  phase: number;
  kind: 'sky' | 'ground' | 'loop' | 'meteor' | 'rise';
  baseY: number;
  amp: number;
  trailTimer: number;
  /** Seconds before the event becomes visible (used for shower drops). */
  delay: number;
  /** True for one meteor of a meteor shower. */
  drop: boolean;
  showerId: number;
  /** Age (s) after which the companion may fly for this event; null = no. */
  companionAt: number | null;
}

interface ShowerState {
  total: number;
  caught: number;
  active: number;
}

const EVENT_HIT_RADIUS: Record<EventKind, number> = {
  bird: 9,
  beetle: 9,
  firefly: 9,
  meteor: 10,
  spirit: 11,
  wishstar: 11,
  rain: 9,
  vein: 14,
  whale: 20,
};

/** Seconds before the first event of a fresh session. */
const FIRST_EVENT_DELAY = 11;

/* ───────────────────────────── the scene ────────────────────────────────── */

export class Scene {
  private canvas: HTMLCanvasElement;
  private stageEl: HTMLElement;
  private g: CanvasRenderingContext2D;
  private engine: GameEngine;
  private audio: SoundManager;
  private hooks: SceneHooks;

  private layout: Layout = makeLayout();
  private time = 0;
  private lastTs = 0;
  private raf = 0;
  private resizeObserver: ResizeObserver | null = null;

  private particles: Particle[] = [];
  private floaters: Floater[] = [];
  private ambient: AmbientParticle[] = [];
  private ambientStage = -1;
  private ambientTheme: SceneTheme = THEMES[0];

  private dragonKick = 0;
  private flash = 0;
  private flashColor = '#ffd23f';
  private hover = false;
  private pointerX = 0;
  private pointerY = 0;
  private idleCoinTimer = 0.4;
  private started = false;

  private events: SceneEvent[] = [];
  private eventTimer = FIRST_EVENT_DELAY;
  private hoverEvent: SceneEvent | null = null;
  private showers = new Map<number, ShowerState>();
  private showerSeq = 0;

  // Companion dragon (eternal upgrade «Дракон-компаньон»).
  private companionX = 0;
  private companionY = 0;
  private companionTarget: SceneEvent | null = null;
  private companionInit = false;
  private companionTrail = 0;

  // Extra sparkles while the golden-vein income bonus is active.
  private veinFxTimer = 0;

  constructor(canvas: HTMLCanvasElement, stageEl: HTMLElement, engine: GameEngine, audio: SoundManager, hooks: SceneHooks) {
    this.canvas = canvas;
    this.stageEl = stageEl;
    this.engine = engine;
    this.audio = audio;
    this.hooks = hooks;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) throw new Error('Canvas 2D is not supported in this browser');
    this.g = ctx;

    canvas.addEventListener('pointerdown', this.onPointerDown);
    canvas.addEventListener('pointermove', this.onPointerMove);
    canvas.addEventListener('pointerleave', this.onPointerLeave);
    window.addEventListener('blur', () => {
      this.hover = false;
    });
  }

  start(): void {
    if (this.started) return;
    this.started = true;
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(this.stageEl);
    window.addEventListener('resize', this.resize);
    this.resize();
    this.lastTs = performance.now();
    this.raf = requestAnimationFrame(this.frame);
  }

  destroy(): void {
    cancelAnimationFrame(this.raf);
    this.resizeObserver?.disconnect();
    window.removeEventListener('resize', this.resize);
  }

  private resize = (): void => {
    const rect = this.stageEl.getBoundingClientRect();
    const cssW = Math.max(1, rect.width);
    const cssH = Math.max(1, rect.height);
    // Desktop uses 3–4 logical pixels per art pixel. Small portrait stages
    // use 2, and very short landscape stages fall back to 1 so the dragon
    // always fits without stretching the pixel grid.
    let pixelScale = Math.round(cssH / 270);
    if (pixelScale < 2 && cssH >= 280) pixelScale = 2;
    pixelScale = clamp(pixelScale, 1, 5);
    const W = Math.max(140, Math.ceil(cssW / pixelScale));
    const H = Math.max(120, Math.ceil(cssH / pixelScale));
    if (this.layout.W === W && this.layout.H === H && this.layout.pixelScale === pixelScale) return;
    this.canvas.width = W;
    this.canvas.height = H;
    this.g.imageSmoothingEnabled = false;
    const horizon = Math.round(H * 0.665);
    const groundY = horizon;
    const dragonBaseY = Math.round(horizon + H * 0.075);
    this.layout = {
      W,
      H,
      pixelScale,
      horizon,
      cx: Math.round(W / 2),
      halfSpan: W / 2 - 6,
      dragonBaseY,
      groundY,
      dragonRect: this.layout.dragonRect,
    };
    this.ambientStage = -1;
  };

  private frame = (ts: number): void => {
    const dt = Math.min(0.05, Math.max(0.001, (ts - this.lastTs) / 1000));
    this.lastTs = ts;
    this.engine.tick(dt);
    this.time += dt;
    this.update(dt);
    this.draw();
    this.raf = requestAnimationFrame(this.frame);
  };

  /* ───────────────────────────── input ────────────────────────────────── */

  private toWorld(e: PointerEvent): { x: number; y: number } {
    const rect = this.canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * this.layout.W;
    const y = ((e.clientY - rect.top) / Math.max(1, rect.height)) * this.layout.H;
    return { x, y };
  }

  private hitsDragon(x: number, y: number): boolean {
    const r = this.layout.dragonRect;
    const padX = r.w * 0.03;
    const padY = r.h * 0.03;
    return x >= r.x - padX && x <= r.x + r.w + padX && y >= r.y - padY && y <= r.y + r.h + padY;
  }

  private eventAt(x: number, y: number): SceneEvent | null {
    for (let i = this.events.length - 1; i >= 0; i--) {
      const ev = this.events[i];
      if (ev.delay > 0) continue;
      const r = EVENT_HIT_RADIUS[ev.def.id] + 3;
      const dx = x - ev.x;
      const dy = y - ev.y;
      if (dx * dx + dy * dy <= r * r) return ev;
    }
    return null;
  }

  private onPointerDown = (e: PointerEvent): void => {
    if (e.button !== undefined && e.button !== 0) return;
    const { x, y } = this.toWorld(e);
    this.audio.unlock();
    const ev = this.eventAt(x, y);
    if (ev && !this.hitsDragon(x, y)) {
      e.preventDefault();
      this.canvas.focus({ preventScroll: true });
      this.resolveCatch(ev, 'player');
      return;
    }
    if (!this.hitsDragon(x, y)) return;
    e.preventDefault();
    this.canvas.focus({ preventScroll: true });
    const res = this.engine.clickDragon();
    this.handleClickFeedback(res, x, y);
    // A real user gesture is a good moment to wake the audio context for later
    // purchase / achievement sounds too.
    this.audio.unlock();
  };

  private onPointerMove = (e: PointerEvent): void => {
    if (e.pointerType === 'touch') return;
    const { x, y } = this.toWorld(e);
    this.pointerX = x;
    this.pointerY = y;
    const inside = this.hitsDragon(x, y);
    this.hoverEvent = inside ? null : this.eventAt(x, y);
    if (inside !== this.hover) {
      this.hover = inside;
    }
    this.canvas.style.cursor = inside || this.hoverEvent ? 'pointer' : 'default';
  };

  private onPointerLeave = (): void => {
    this.hover = false;
    this.hoverEvent = null;
    this.canvas.style.cursor = 'default';
  };

  /** Space bar support: same feedback as a real click in the dragon's centre. */
  clickFromKeyboard(): void {
    if (this.engine.offlineOffer) return;
    const r = this.layout.dragonRect;
    if (r.w <= 0) return;
    this.audio.unlock();
    const res = this.engine.clickDragon();
    this.handleClickFeedback(res, r.x + r.w / 2, r.y + r.h * 0.45);
  }

  /** Visual-only feedback for automatic clicks (no sound, smaller burst). */
  autoClickFeedback(crit: boolean, critTier?: number): void {
    const r = this.layout.dragonRect;
    if (r.w <= 0) return;
    this.dragonKick = crit ? 1.0 : 0.6;
    const tier = critTier ?? 1;
    const coinCount = crit ? (tier >= 5 ? 24 : tier >= 3 ? 14 : 6) : 3;
    this.spawnCoinBurst(r.x + r.w / 2, r.y + r.h * 0.45, coinCount, crit);
  }

  private handleClickFeedback(res: ClickResult, x: number, y: number): void {
    const L = this.layout;
    const r = L.dragonRect;
    const centerX = r.x + r.w / 2;
    const centerY = r.y + r.h * 0.42;
    const ox = Number.isFinite(x) ? clamp(x, r.x, r.x + r.w) : centerX;
    const oy = Number.isFinite(y) ? clamp(y, r.y, r.y + r.h) : centerY;

    this.dragonKick = 1;
    this.audio.click(res.crit);

    const tier = res.crit ? (res.critTier ?? 1) : 1;
    const coinCount = res.crit ? (tier >= 5 ? 40 : tier >= 3 ? 24 : 18) : 8;
    this.spawnCoinBurst(ox, oy, coinCount, res.crit);
    const sparkCount = res.crit ? 20 : 9;
    for (let i = 0; i < sparkCount; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = 26 + Math.random() * (res.crit ? 110 : 68);
      this.particles.push({
        kind: Math.random() < 0.35 ? 'star' : 'spark',
        x: ox + (Math.random() - 0.5) * 10,
        y: oy + (Math.random() - 0.5) * 10,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s - 22,
        gravity: 75,
        life: 0.35 + Math.random() * 0.45,
        maxLife: 0.8,
        size: res.crit && Math.random() < 0.4 ? 2 : 1,
        color: ['#fff08a', '#ffc83d', '#fff3d6', '#ff9b3d', '#ff6ad5'][Math.floor(Math.random() * 5)],
        phase: Math.random() * 10,
        bounceY: 0,
        bounces: 0,
      });
    }

    if (res.crit) {
      this.flash = 0.5;
      this.flashColor = '#ffe08a';
      this.hooks.onCrit();
      for (const delay of [0, 0.09]) {
        this.particles.push({
          kind: 'ring',
          x: centerX,
          y: centerY,
          vx: 0,
          vy: 0,
          gravity: 0,
          life: 0.4,
          maxLife: 0.4,
          size: Math.max(r.w, r.h) * 0.46 + delay * 120,
          color: '#ffe36b',
          phase: delay,
          bounceY: 0,
          bounces: 0,
        });
      }
    }

    const text = res.crit
      ? `КРИТ!${res.echo ? ' ЭХО!' : ''} +${formatNumber(res.amount)}`
      : res.echo
        ? `ЭХО! +${formatNumber(res.amount)}`
        : `+${formatNumber(res.amount)}`;
    const life = res.crit ? 1.15 : res.echo ? 1.05 : 0.95;
    this.floaters.push({
      x: ox + (Math.random() - 0.5) * 8,
      y: oy - r.h * 0.16,
      vy: res.crit ? -42 : -36,
      gravity: 24,
      life,
      maxLife: life,
      text,
      color: res.crit ? '#ffe36b' : res.echo ? '#9df7ff' : '#fff3a8',
      size: res.crit ? 16 : res.echo ? 14 : 12,
      crit: res.crit || !!res.echo,
    });
  }

  private spawnCoinBurst(x: number, y: number, count: number, strong: boolean): void {
    const L = this.layout;
    for (let i = 0; i < count; i++) {
      const dir = Math.random() * Math.PI * 2;
      const speed = 24 + Math.random() * (strong ? 80 : 50);
      this.particles.push({
        kind: 'coin',
        x: x + (Math.random() - 0.5) * 14,
        y: y + (Math.random() - 0.5) * 12,
        vx: Math.cos(dir) * speed,
        vy: -38 - Math.random() * (strong ? 90 : 58),
        gravity: 165,
        life: 0.9 + Math.random() * 0.6,
        maxLife: 1.5,
        size: 1,
        color: Math.random() < 0.2 ? '#fff08a' : '#ffc83d',
        phase: Math.random() * 9,
        bounceY: L.dragonBaseY + 2 + Math.random() * L.H * 0.07,
        bounces: 0,
      });
    }
  }

  /** Public hooks used by UI events (evolution, prestige, offline reward). */
  celebrate(stage: number): void {
    if (stage < 0 || stage >= STAGES.length) return;
    const L = this.layout;
    const r = L.dragonRect;
    const cx = r.x + r.w / 2;
    const cy = r.y + r.h / 2;
    this.flash = 0.85;
    this.flashColor = '#fff3d6';
    this.dragonKick = 1;
    for (let i = 0; i < 46; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.7;
      const speed = 45 + Math.random() * 130;
      const kindPick = Math.random();
      this.particles.push({
        kind: kindPick < 0.45 ? 'coin' : kindPick < 0.8 ? 'star' : 'spark',
        x: cx + (Math.random() - 0.5) * r.w * 0.5,
        y: cy + (Math.random() - 0.5) * r.h * 0.4,
        vx: Math.cos(a) * speed * 0.9,
        vy: Math.sin(a) * speed,
        gravity: kindPick < 0.45 ? 150 : 60,
        life: 1 + Math.random() * 0.8,
        maxLife: 1.8,
        size: Math.random() < 0.5 ? 2 : 1,
        color: ['#fff08a', '#ffc83d', '#ff6ad5', '#7af7e2', '#ff9b3d', '#ffffff'][Math.floor(Math.random() * 6)],
        phase: Math.random() * 10,
        bounceY: L.dragonBaseY + 4 + Math.random() * L.H * 0.08,
        bounces: 0,
      });
    }
    // star rain over the whole stage
    for (let i = 0; i < 26; i++) {
      this.particles.push({
        kind: 'star',
        x: Math.random() * L.W,
        y: -4 - Math.random() * 30,
        vx: (Math.random() - 0.5) * 12,
        vy: 26 + Math.random() * 34,
        gravity: 14,
        life: 1.6 + Math.random() * 0.9,
        maxLife: 2.5,
        size: Math.random() < 0.4 ? 2 : 1,
        color: ['#ffe36b', '#ff8fc7', '#7af7e2', '#ffffff'][Math.floor(Math.random() * 4)],
        phase: Math.random() * 10,
        bounceY: L.groundY + 20,
        bounces: 0,
      });
    }
    this.audio.evolve();
  }

  prestigeBurst(): void {
    const L = this.layout;
    this.flash = 1;
    this.flashColor = '#c9b8ff';
    this.events = [];
    this.showers.clear();
    this.hoverEvent = null;
    this.companionTarget = null;
    this.eventTimer = FIRST_EVENT_DELAY;
    for (let i = 0; i < 64; i++) {
      this.particles.push({
        kind: Math.random() < 0.65 ? 'star' : 'spark',
        x: L.cx + (Math.random() - 0.5) * L.W * 0.5,
        y: L.horizon * (0.35 + Math.random() * 0.5),
        vx: (Math.random() - 0.5) * 150,
        vy: -60 - Math.random() * 120,
        gravity: 70,
        life: 1.2 + Math.random() * 1,
        maxLife: 2.2,
        size: Math.random() < 0.5 ? 2 : 1,
        color: ['#fff3d6', '#c9b8ff', '#7af7e2', '#ffe36b', '#ff8fc7'][Math.floor(Math.random() * 5)],
        phase: Math.random() * 10,
        bounceY: L.groundY + 30,
        bounces: 0,
      });
    }
  }

  offlineBurst(): void {
    const L = this.layout;
    for (let i = 0; i < 26; i++) {
      this.particles.push({
        kind: 'coin',
        x: L.cx + (Math.random() - 0.5) * L.W * 0.4,
        y: -5 - Math.random() * 20,
        vx: (Math.random() - 0.5) * 20,
        vy: 40 + Math.random() * 50,
        gravity: 120,
        life: 1.3 + Math.random(),
        maxLife: 2.3,
        size: 1,
        color: '#ffc83d',
        phase: Math.random() * 9,
        bounceY: L.dragonBaseY + 4 + Math.random() * 14,
        bounces: 0,
      });
    }
  }

  /* ───────────────────────────── background events ─────────────────────── */

  private nextEventDelay(): number {
    const freq = Math.max(0.1, this.engine.derived.eventFreqMult);
    const base = EVENT_AVG_INTERVAL * (0.65 + Math.random() * 0.7);
    return Math.max(EVENT_MIN_INTERVAL, base / freq);
  }

  private spawnEvent(): void {
    const L = this.layout;
    const total = EVENTS.reduce((n, e) => n + e.weight, 0);
    let roll = Math.random() * total;
    let def = EVENTS[0];
    for (const e of EVENTS) {
      roll -= e.weight;
      if (roll <= 0) {
        def = e;
        break;
      }
    }
    if (def.id === 'rain') {
      this.spawnShower(def);
      return;
    }
    const dir: 1 | -1 = Math.random() < 0.5 ? 1 : -1;
    const phase = Math.random() * Math.PI * 2;
    const skyMin = 13;
    const skyMax = Math.max(skyMin + 8, Math.round(L.horizon * 0.36));
    // Every template starts as a plain sky event; each kind overrides the fields it needs.
    const base: SceneEvent = {
      def,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      dir,
      age: 0,
      life: 10,
      phase,
      kind: 'sky',
      baseY: 0,
      amp: 0,
      trailTimer: 0,
      delay: 0,
      drop: false,
      showerId: 0,
      companionAt: null,
    };
    let ev: SceneEvent;
    if (def.id === 'beetle') {
      const speed = 11 + Math.random() * 5;
      const baseY = Math.round(L.horizon + L.H * (0.29 + Math.random() * 0.05));
      ev = { ...base, x: dir > 0 ? -12 : L.W + 12, y: baseY, vx: dir * speed, life: (L.W + 30) / speed, kind: 'ground', baseY, amp: 1.5 };
    } else if (def.id === 'meteor') {
      const dirX: 1 | -1 = Math.random() < 0.5 ? 1 : -1;
      ev = { ...base, dir: dirX, x: dirX > 0 ? L.W * 0.12 : L.W * 0.88, y: -8, vx: dirX * (36 + Math.random() * 14), vy: 26 + Math.random() * 10, life: 5.6, kind: 'meteor' };
    } else if (def.id === 'wishstar') {
      const speed = 24 + Math.random() * 8;
      const baseY = Math.round(L.horizon * 0.44);
      ev = { ...base, x: dir > 0 ? -12 : L.W + 12, y: baseY, vx: dir * speed, life: (L.W + 30) / speed, kind: 'rise', baseY, amp: Math.round(L.horizon * 0.3) };
    } else if (def.id === 'firefly' || def.id === 'spirit') {
      const baseY = skyMin + 6 + Math.random() * Math.max(1, skyMax - skyMin - 12);
      const speed = def.id === 'spirit' ? 9 + Math.random() * 4 : 7 + Math.random() * 4;
      ev = { ...base, x: dir > 0 ? L.W * 0.05 : L.W * 0.95, y: baseY, vx: dir * speed, life: 20 + Math.random() * 6, kind: 'loop', baseY, amp: def.id === 'spirit' ? 13 : 8 };
    } else if (def.id === 'vein') {
      // Golden vein bursts out of the ground next to the dragon.
      const side = Math.random() < 0.5 ? -1 : 1;
      const baseY = Math.round(L.horizon + L.H * (0.09 + Math.random() * 0.05));
      ev = { ...base, x: Math.round(L.cx + side * L.W * (0.2 + Math.random() * 0.16)), y: baseY, life: 14, kind: 'ground', baseY, amp: 1.2 };
    } else if (def.id === 'whale') {
      // A huge sky whale drifts slowly across the upper sky.
      const speed = 9 + Math.random() * 3;
      const baseY = Math.round(L.horizon * 0.36);
      ev = { ...base, x: dir > 0 ? -40 : L.W + 40, y: baseY, vx: dir * speed, life: (L.W + 100) / speed, kind: 'sky', baseY, amp: 5 };
    } else {
      // bird: straight flight across the sky with a gentle wave
      const baseY = skyMin + 4 + Math.random() * Math.max(1, skyMax - skyMin - 10);
      const speed = 26 + Math.random() * 12;
      ev = { ...base, x: dir > 0 ? -14 : L.W + 14, y: baseY, vx: dir * speed, life: (L.W + 34) / speed, kind: 'sky', baseY, amp: 4 + Math.random() * 3 };
    }
    ev.companionAt = this.rollCompanion(0.9, 1.3);
    this.events.push(ev);
    this.hooks.onEventSpawn(def);
  }

  /** Companion roll: returns the delay before it reacts, or null when it will not chase. */
  private rollCompanion(min: number, spread: number): number | null {
    const chance = this.engine.derived.companionCatchChance;
    if (chance <= 0 || Math.random() >= chance) return null;
    return min + Math.random() * spread;
  }

  /** Meteor shower: five quick meteors, each clickable on its own. */
  private spawnShower(def: EventDef): void {
    const L = this.layout;
    const n = def.showerCount ?? 5;
    const id = ++this.showerSeq;
    this.showers.set(id, { total: n, caught: 0, active: n });
    for (let i = 0; i < n; i++) {
      const dirX: 1 | -1 = Math.random() < 0.5 ? 1 : -1;
      const drop: SceneEvent = {
        def,
        x: Math.round(L.W * (0.1 + Math.random() * 0.8)),
        y: -8,
        vx: dirX * (10 + Math.random() * 20),
        vy: 78 + Math.random() * 24,
        dir: dirX,
        age: 0,
        life: 5,
        phase: Math.random() * Math.PI * 2,
        kind: 'meteor',
        baseY: 0,
        amp: 0,
        trailTimer: 0,
        delay: 0.55 + i * 0.5 + Math.random() * 0.2,
        drop: true,
        showerId: id,
        companionAt: this.rollCompanion(0.3, 0.6),
      };
      this.events.push(drop);
    }
    this.eventTimer = this.nextEventDelay();
    this.hooks.onEventSpawn(def);
  }

  /** Remove an event from the scene: covers both a catch and a silent escape. */
  private removeEventAt(index: number, caught: boolean): void {
    const ev = this.events[index];
    if (!ev) return;
    this.events.splice(index, 1);
    if (this.hoverEvent === ev) this.hoverEvent = null;
    if (this.companionTarget === ev) this.companionTarget = null;
    if (ev.drop) this.trackShowerDrop(ev, caught);
    else if (!caught) this.eventTimer = this.nextEventDelay();
  }

  /** Count one meteor of a shower; when all are gone, finish the shower. */
  private trackShowerDrop(drop: SceneEvent, caught: boolean): void {
    const sh = this.showers.get(drop.showerId);
    if (!sh) return;
    if (caught) sh.caught += 1;
    sh.active -= 1;
    if (sh.active <= 0) {
      this.showers.delete(drop.showerId);
      this.engine.finishShower(sh.caught, sh.total);
    }
  }

  private resolveCatch(ev: SceneEvent, by: 'player' | 'companion'): void {
    const idx = this.events.indexOf(ev);
    if (idx < 0) return;
    this.removeEventAt(idx, true);
    const res = this.engine.catchEvent(ev.def.id, by);
    if (!res.ok) return;
    this.hooks.onEventCatch(res);

    // A single meteor of a shower: quick, small feedback.
    if (ev.drop) {
      this.flash = Math.max(this.flash, 0.12);
      this.flashColor = '#ffb347';
      for (let i = 0; i < 9; i++) {
        const a = Math.random() * Math.PI * 2;
        const s = 24 + Math.random() * 56;
        this.particles.push({
          kind: Math.random() < 0.45 ? 'star' : 'spark',
          x: ev.x + (Math.random() - 0.5) * 6,
          y: ev.y + (Math.random() - 0.5) * 6,
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s - 14,
          gravity: 55,
          life: 0.3 + Math.random() * 0.35,
          maxLife: 0.65,
          size: Math.random() < 0.4 ? 2 : 1,
          color: ['#fff08a', '#ffc83d', '#ff9b3d', '#fff3d6'][Math.floor(Math.random() * 4)],
          phase: Math.random() * 10,
          bounceY: 0,
          bounces: 0,
        });
      }
      this.floaters.push({
        x: ev.x,
        y: ev.y - 8,
        vy: -38,
        gravity: 30,
        life: 0.9,
        maxLife: 0.9,
        text: `+${formatNumber(res.gold ?? 0)}`,
        color: '#ffd66b',
        size: 12,
        crit: false,
      });
      this.particles.push({ kind: 'ring', x: ev.x, y: ev.y, vx: 0, vy: 0, gravity: 0, life: 0.3, maxLife: 0.3, size: 34, color: '#ffb347', phase: 0, bounceY: 0, bounces: 0 });
      this.audio.showerDrop();
      return;
    }

    const whale = ev.def.id === 'whale';
    const incomeBuff = res.incomeBuff === true;
    this.flash = Math.max(this.flash, whale ? 0.4 : 0.2);
    this.flashColor = res.gold !== undefined ? '#ffe08a' : incomeBuff ? '#ffd23f' : '#9df7ff';
    if (res.gold !== undefined) {
      this.spawnCoinBurst(ev.x, ev.y, whale ? 36 : 16, true);
      for (let i = 0; i < 14; i++) {
        const a = Math.random() * Math.PI * 2;
        const s = 30 + Math.random() * 70;
        this.particles.push({
          kind: Math.random() < 0.4 ? 'star' : 'spark',
          x: ev.x + (Math.random() - 0.5) * 8,
          y: ev.y + (Math.random() - 0.5) * 8,
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s - 16,
          gravity: 60,
          life: 0.4 + Math.random() * 0.4,
          maxLife: 0.8,
          size: Math.random() < 0.4 ? 2 : 1,
          color: ['#fff08a', '#ffc83d', '#fff3d6', '#ff9b3d'][Math.floor(Math.random() * 4)],
          phase: Math.random() * 10,
          bounceY: 0,
          bounces: 0,
        });
      }
      this.floaters.push({
        x: ev.x,
        y: ev.y - 10,
        vy: -34,
        gravity: 22,
        life: 1.25,
        maxLife: 1.25,
        text: `+${formatNumber(res.gold)}`,
        color: '#ffe36b',
        size: whale ? 18 : 15,
        crit: true,
      });
    } else if (incomeBuff) {
      // Golden vein: coins erupt straight up from the ground.
      for (let i = 0; i < 28; i++) {
        const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.3;
        const s = 70 + Math.random() * 130;
        const coin = Math.random() >= 0.3;
        this.particles.push({
          kind: coin ? 'coin' : 'star',
          x: ev.x + (Math.random() - 0.5) * 16,
          y: ev.y + 2,
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s,
          gravity: coin ? 190 : 40,
          life: 0.9 + Math.random() * 0.7,
          maxLife: 1.6,
          size: coin ? 1 : 2,
          color: coin ? '#ffc83d' : '#fff08a',
          phase: Math.random() * 9,
          bounceY: 0,
          bounces: 0,
        });
      }
      this.floaters.push({
        x: ev.x,
        y: ev.y - 22,
        vy: -28,
        gravity: 14,
        life: 1.6,
        maxLife: 1.6,
        text: `×${res.buffMult} ДОХОД! ${Math.round(res.buffSeconds ?? 0)} с`,
        color: '#ffe36b',
        size: 15,
        crit: true,
      });
    } else {
      for (let i = 0; i < 18; i++) {
        const a = Math.random() * Math.PI * 2;
        const s = 26 + Math.random() * 70;
        this.particles.push({
          kind: Math.random() < 0.5 ? 'star' : 'spark',
          x: ev.x + (Math.random() - 0.5) * 8,
          y: ev.y + (Math.random() - 0.5) * 8,
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s - 20,
          gravity: 40,
          life: 0.5 + Math.random() * 0.5,
          maxLife: 1,
          size: Math.random() < 0.5 ? 2 : 1,
          color: ['#9df7ff', '#7af7e2', '#ffe36b', '#ffffff'][Math.floor(Math.random() * 4)],
          phase: Math.random() * 10,
          bounceY: 0,
          bounces: 0,
        });
      }
      this.floaters.push({
        x: ev.x,
        y: ev.y - 10,
        vy: -30,
        gravity: 18,
        life: 1.4,
        maxLife: 1.4,
        text: `×${res.buffMult} КЛИК! ${Math.round(res.buffSeconds ?? 0)} с`,
        color: '#9df7ff',
        size: 13,
        crit: true,
      });
    }
    this.particles.push({
      kind: 'ring',
      x: ev.x,
      y: ev.y,
      vx: 0,
      vy: 0,
      gravity: 0,
      life: 0.45,
      maxLife: 0.45,
      size: whale ? 96 : incomeBuff ? 76 : 62,
      color: res.gold !== undefined ? '#ffe36b' : incomeBuff ? '#ffd23f' : '#9df7ff',
      phase: 0,
      bounceY: 0,
      bounces: 0,
    });
    if (by === 'companion') {
      this.audio.eventCatch(incomeBuff);
      this.floaters.push({
        x: ev.x,
        y: ev.y - (res.gold !== undefined ? 34 : 26),
        vy: -20,
        gravity: 8,
        life: 1.2,
        maxLife: 1.2,
        text: 'Компаньон!',
        color: '#cde7ff',
        size: 11,
        crit: false,
      });
    }
  }

  private updateEvents(dt: number): void {
    const L = this.layout;
    if (this.engine.offlineOffer) return;
    for (let i = this.events.length - 1; i >= 0; i--) {
      const ev = this.events[i];
      // Shower meteors wait in the sky for their turn.
      if (ev.delay > 0) {
        ev.delay -= dt;
        continue;
      }
      ev.age += dt;
      ev.life -= dt;
      if (ev.kind === 'meteor') {
        ev.x += ev.vx * dt;
        ev.y += ev.vy * dt;
        ev.trailTimer -= dt;
        if (ev.trailTimer <= 0) {
          ev.trailTimer = ev.drop ? 0.06 : 0.045;
          this.particles.push({
            kind: Math.random() < 0.4 ? 'star' : 'spark',
            x: ev.x + (Math.random() - 0.5) * 3,
            y: ev.y + (Math.random() - 0.5) * 3,
            vx: -ev.vx * 0.12 + (Math.random() - 0.5) * 10,
            vy: -ev.vy * (ev.drop ? 0.16 : 0.12),
            gravity: -8,
            life: 0.35 + Math.random() * 0.3,
            maxLife: 0.65,
            size: Math.random() < 0.4 ? 2 : 1,
            color: ['#ffe36b', '#ff9b3d', '#ff6b3d', '#fff3d6'][Math.floor(Math.random() * 4)],
            phase: 0,
            bounceY: 0,
            bounces: 0,
          });
        }
      } else {
        ev.x += ev.vx * dt;
        if (ev.kind === 'sky') ev.y = ev.baseY + Math.sin(ev.age * 3 + ev.phase) * ev.amp;
        else if (ev.kind === 'ground') ev.y = ev.baseY + Math.sin(ev.age * 7 + ev.phase) * ev.amp;
        else if (ev.kind === 'loop') ev.y = ev.baseY + Math.sin(ev.age * 1.25 + ev.phase) * ev.amp;
        else ev.y = ev.baseY - Math.sin(clamp(ev.age / Math.max(0.1, ev.life + ev.age), 0, 1) * Math.PI) * ev.amp;
      }
      const id = ev.def.id;
      const trailKind = id === 'firefly' || id === 'wishstar' || id === 'spirit' || id === 'vein' || id === 'whale';
      if (trailKind && Math.random() < dt * 9) {
        const vein = id === 'vein';
        const big = id === 'whale';
        this.particles.push({
          kind: Math.random() < 0.3 ? 'star' : 'spark',
          x: ev.x + (Math.random() - 0.5) * (big ? 30 : 8),
          y: ev.y + (Math.random() - 0.5) * (big ? 12 : 6) + (vein ? -6 : 0),
          vx: (Math.random() - 0.5) * 8,
          vy: vein ? -(14 + Math.random() * 16) : 4 + Math.random() * 8,
          gravity: 0,
          life: 0.4 + Math.random() * 0.4,
          maxLife: 0.8,
          size: 1,
          color: id === 'firefly' ? '#c8ff6b' : id === 'spirit' ? '#c9b8ff' : vein ? '#ffe36b' : big ? '#bffcff' : '#ffe36b',
          phase: 0,
          bounceY: 0,
          bounces: 0,
        });
      }
      const margin = id === 'whale' ? 46 : ev.drop ? 16 : 18;
      const out = ev.x < -margin || ev.x > L.W + margin || ev.y > L.H + 6 || (ev.kind === 'meteor' && ev.y > L.horizon * 0.86);
      if (ev.life <= 0 || out) {
        this.removeEventAt(i, false);
      }
    }
    if (this.events.length === 0) {
      this.eventTimer -= dt;
    }
    if (this.events.length === 0 && this.eventTimer <= 0) {
      const step = this.engine.tutorialStep();
      const allowed = step === -1 || step === 3;
      if (allowed && this.engine.state.playSeconds > 8) {
        this.spawnEvent();
      } else {
        this.eventTimer = 2;
      }
    }
  }

  /* ───────────────────────────── companion dragon ───────────────────────── */

  private updateCompanion(dt: number): void {
    const level = this.engine.derived.companionLevel;
    const r = this.layout.dragonRect;
    if (level <= 0 || r.w <= 0 || this.engine.offlineOffer) {
      this.companionInit = false;
      this.companionTarget = null;
      return;
    }
    if (!this.companionInit) {
      this.companionInit = true;
      this.companionX = r.x + r.w * 0.78;
      this.companionY = r.y + r.h * 0.2;
    }
    // Drop a target that was caught, expired or is not visible yet.
    const current = this.companionTarget;
    if (current && (!this.events.includes(current) || current.delay > 0 || current.life <= 0)) {
      this.companionTarget = null;
    }
    if (!this.companionTarget) {
      let best: SceneEvent | null = null;
      let bestDist = Infinity;
      for (const ev of this.events) {
        if (ev.delay > 0 || ev.companionAt === null || ev.age < ev.companionAt) continue;
        const dist = Math.hypot(ev.x - this.companionX, ev.y - this.companionY);
        if (dist < bestDist) {
          bestDist = dist;
          best = ev;
        }
      }
      this.companionTarget = best;
    }

    const chase = this.companionTarget;
    if (chase) {
      const dx = chase.x - this.companionX;
      const dy = chase.y - this.companionY;
      const dist = Math.hypot(dx, dy);
      if (dist <= 9) {
        this.companionTarget = null;
        this.resolveCatch(chase, 'companion');
        return;
      }
      const step = Math.min(dist, 128 * dt);
      this.companionX += (dx / dist) * step;
      this.companionY += (dy / dist) * step;
      this.companionTrail -= dt;
      if (this.companionTrail <= 0) {
        this.companionTrail = 0.05;
        this.particles.push({
          kind: 'spark',
          x: this.companionX + (Math.random() - 0.5) * 4,
          y: this.companionY + (Math.random() - 0.5) * 4,
          vx: (Math.random() - 0.5) * 8,
          vy: 4 + Math.random() * 6,
          gravity: 0,
          life: 0.3 + Math.random() * 0.25,
          maxLife: 0.55,
          size: 1,
          color: '#ffe36b',
          phase: 0,
          bounceY: 0,
          bounces: 0,
        });
      }
      return;
    }

    // Idle: circle slowly around the dragon.
    const t = this.time;
    const tx = r.x + r.w * 0.5 + Math.cos(t * 0.9) * r.w * 0.64;
    const ty = r.y + r.h * 0.26 + Math.sin(t * 1.7) * Math.max(4, r.h * 0.14);
    const dx = tx - this.companionX;
    const dy = ty - this.companionY;
    const dist = Math.hypot(dx, dy);
    if (dist > 0.5) {
      const step = Math.min(dist, 70 * dt);
      this.companionX += (dx / dist) * step;
      this.companionY += (dy / dist) * step;
    }
  }

  private drawCompanion(g: CanvasRenderingContext2D, t: number): void {
    if (this.engine.derived.companionLevel <= 0 || !this.companionInit) return;
    const x = Math.round(this.companionX);
    const y = Math.round(this.companionY + Math.sin(t * 2.4) * 1.5);
    const facing = this.companionTarget
      ? this.companionTarget.x >= this.companionX
        ? 1
        : -1
      : Math.cos(t * 0.9) >= 0
        ? 1
        : -1;
    const flap = Math.sin(t * 18) > 0;
    const p = (dx: number, dy: number, ww: number, hh: number, color: string, alpha = 1): void => {
      if (alpha <= 0) return;
      const prev = g.globalAlpha;
      g.globalAlpha = prev * alpha;
      g.fillStyle = color;
      g.fillRect(Math.round(dx), Math.round(dy), ww, hh);
      g.globalAlpha = prev;
    };
    g.save();
    g.translate(x, y);
    g.globalAlpha = 0.15 + 0.08 * Math.sin(t * 5);
    g.fillStyle = this.companionTarget ? '#ffe36b' : '#ff9ad6';
    g.fillRect(-10, -9, 20, 18);
    g.globalAlpha = 1;
    g.scale(facing, 1);
    // tail
    p(-9, -1, 2, 2, '#ff9b3d');
    p(-7, -1, 2, 2, '#ffc83d');
    p(-11, -2 + (flap ? 0 : 1), 2, 1, '#ffe36b');
    // body
    p(-5, -2, 8, 5, '#ffb347');
    p(-4, -2, 6, 2, '#ffe08a');
    p(-3, 1, 5, 2, '#e8842e');
    p(-1, 2, 3, 1, '#c4651f');
    // wings
    if (flap) {
      p(-3, -6, 4, 4, '#ffe36b');
      p(-2, -8, 2, 2, '#fff3c4');
      p(-3, -5, 1, 1, '#ffffff');
      p(0, 1, 3, 2, '#ff9ad6');
    } else {
      p(-3, 2, 4, 3, '#ffe36b');
      p(-2, 4, 2, 1, '#fff3c4');
      p(1, 2, 2, 1, '#ff9ad6');
    }
    // neck and head
    p(3, -3, 3, 3, '#ffd23f');
    p(4, -5, 4, 4, '#ffd23f');
    p(5, -6, 2, 1, '#ffe08a');
    p(6, -4, 1, 1, '#1b1229');
    p(8, -3, 2, 1, '#ff9b3d');
    p(4, -8, 1, 2, '#ff9b3d');
    p(6, -8, 1, 2, '#ff9b3d');
    p(5, 0, 2, 1, '#e8842e');
    g.restore();
  }

  /* ───────────────────────────── update ───────────────────────────────── */

  private update(dt: number): void {
    this.dragonKick = Math.max(0, this.dragonKick - dt * 5.2);
    this.flash = Math.max(0, this.flash - dt * 2.6);

    // particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      if (p.kind === 'ring') continue;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += p.gravity * dt;
      if (p.bounceY > 0 && p.vy > 0 && p.y >= p.bounceY) {
        p.y = p.bounceY;
        if (p.bounces < 1) {
          p.bounces += 1;
          p.vy = -Math.abs(p.vy) * 0.4;
          p.vx *= 0.62;
        } else {
          p.vy = 0;
          p.vx *= 0.86;
          p.gravity = 0;
          p.life = Math.min(p.life, 0.2);
        }
      }
      if (p.kind === 'coin' && p.bounces >= 1) p.gravity = 0;
    }

    // floating numbers
    for (let i = this.floaters.length - 1; i >= 0; i--) {
      const f = this.floaters[i];
      f.life -= dt;
      if (f.life <= 0) {
        this.floaters.splice(i, 1);
        continue;
      }
      f.y += f.vy * dt;
      f.vy += f.gravity * dt;
    }

    // weather
    const stage = this.engine.derived.stageIndex;
    const theme = THEMES[stage];
    if (this.ambientStage !== stage) {
      this.ambientStage = stage;
      this.ambientTheme = theme;
      this.resetAmbient(theme.weather);
    }
    this.updateAmbient(dt);

    // idle coins from the hoard
    this.idleCoinTimer -= dt;
    if (this.idleCoinTimer <= 0) {
      this.idleCoinTimer = 0.45 + Math.random() * 0.9;
      if (stage >= 1 && this.engine.derived.incomePerSec > 0) {
        const r = this.layout.dragonRect;
        this.particles.push({
          kind: 'coin',
          x: r.x + r.w * (0.2 + Math.random() * 0.6),
          y: r.y + r.h * (0.55 + Math.random() * 0.3),
          vx: (Math.random() - 0.5) * 24,
          vy: -22 - Math.random() * 26,
          gravity: 125,
          life: 1.1 + Math.random() * 0.5,
          maxLife: 1.6,
          size: 1,
          color: '#ffc83d',
          phase: Math.random() * 9,
          bounceY: this.layout.dragonBaseY + 3 + Math.random() * this.layout.H * 0.06,
          bounces: 0,
        });
      }
    }

    this.updateCompanion(dt);

    // Golden vein ambience: gold sparkles rise all over the scene.
    if (this.engine.incomeBuffRemaining > 0 && this.engine.derived.incomePerSec > 0) {
      this.veinFxTimer -= dt;
      if (this.veinFxTimer <= 0) {
        this.veinFxTimer = 0.07;
        this.particles.push({
          kind: Math.random() < 0.35 ? 'star' : 'spark',
          x: Math.random() * this.layout.W,
          y: this.layout.horizon + Math.random() * (this.layout.H - this.layout.horizon) * 0.8,
          vx: (Math.random() - 0.5) * 12,
          vy: -30 - Math.random() * 46,
          gravity: -12,
          life: 0.55 + Math.random() * 0.5,
          maxLife: 1.05,
          size: Math.random() < 0.4 ? 2 : 1,
          color: Math.random() < 0.5 ? '#ffe36b' : '#fff3a8',
          phase: 0,
          bounceY: 0,
          bounces: 0,
        });
      }
    }

    this.updateEvents(dt);
  }

  private resetAmbient(kind: WeatherKind): void {
    const L = this.layout;
    const colors = WEATHER_COLORS[kind];
    const count =
      kind === 'stardust' || kind === 'golddust' ? 34 : kind === 'runes' ? 24 : kind === 'motes' ? 22 : kind === 'fireflies' || kind === 'crystals' ? 18 : kind === 'embers' ? 22 : 16;
    this.ambient = [];
    for (let i = 0; i < count; i++) {
      this.ambient.push({
        x: Math.random() * L.W,
        y: Math.random() * L.H,
        vx: 0,
        vy: 0,
        size: 1 + (Math.random() < 0.26 ? 1 : 0),
        color: colors[Math.floor(Math.random() * colors.length)],
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  private updateAmbient(dt: number): void {
    const kind = this.ambientTheme.weather;
    const L = this.layout;
    for (const p of this.ambient) {
      if (kind === 'petals' || kind === 'leaves' || kind === 'gold' || kind === 'crystals' || kind === 'feathers') {
        const speed = kind === 'petals' ? 12 : kind === 'leaves' ? 15 : kind === 'gold' ? 18 : kind === 'crystals' ? 15 : 11;
        p.y += (speed + p.size * 5) * dt;
        const drift = kind === 'petals' || kind === 'gold' ? -8 : kind === 'leaves' || kind === 'feathers' ? 9 : -3;
        p.x += drift * dt + Math.sin(this.time * 1.3 + p.phase) * (kind === 'feathers' ? 14 : 9) * dt;
        if (p.y > L.groundY + L.H * 0.12) {
          p.y = -4;
          p.x = Math.random() * L.W;
        }
        if (p.x < -4) p.x = L.W + 4;
        if (p.x > L.W + 4) p.x = -4;
      } else if (kind === 'embers' || kind === 'motes') {
        const rise = kind === 'motes' ? 7 : 12;
        p.y -= (rise + p.size * (kind === 'motes' ? 3 : 6) + Math.sin(this.time + p.phase) * 3) * dt;
        p.x += Math.sin(this.time * 0.9 + p.phase) * 8 * dt - (kind === 'motes' ? 1 : 4) * dt;
        if (p.y < -4) {
          p.y = L.groundY + 20 + Math.random() * (L.H - L.groundY - 30);
          p.x = Math.random() * L.W;
        }
      } else if (kind === 'fireflies') {
        p.x += Math.sin(this.time * 0.55 + p.phase) * 7 * dt + Math.cos(this.time * 0.31 + p.phase * 2) * 5 * dt;
        p.y += Math.cos(this.time * 0.47 + p.phase) * 5 * dt + Math.sin(this.time * 0.73 + p.phase * 3) * 3 * dt;
        if (p.x < -6) p.x = L.W + 6;
        if (p.x > L.W + 6) p.x = -6;
        const minY = L.horizon - L.H * 0.26;
        const maxY = L.horizon + L.H * 0.1;
        if (p.y < minY) p.y = maxY;
        if (p.y > maxY) p.y = minY;
      } else {
        p.x += (6 + p.size * 3) * dt + Math.sin(this.time * 0.4 + p.phase) * 3 * dt;
        p.y += Math.sin(this.time * 0.35 + p.phase * 1.7) * 5 * dt - 2 * dt;
        if (p.x > L.W + 3) p.x = -3;
        if (p.x < -3) p.x = L.W + 3;
        if (p.y < -3) p.y = L.H + 3;
        if (p.y > L.H + 3) p.y = -3;
      }
    }
  }

  /* ───────────────────────────── drawing ──────────────────────────────── */

  private draw(): void {
    const g = this.g;
    const L = this.layout;
    const stage = this.engine.derived.stageIndex;
    const theme = THEMES[stage];
    const t = this.time;
    this.ambientTheme = theme;

    this.drawBackground(g, L, stage, theme, t);
    this.drawBuildingLayer(g, BACK_ORDER, t);
    this.drawEvents(g, t);
    this.drawHoard(g, L, stage, t);
    this.drawDragonShadow(g, L, stage);
    this.drawDragon(g, L, stage, t);
    this.drawCompanion(g, t);
    this.drawBuildingLayer(g, FRONT_ORDER, t);
    this.drawParticles(g, t);
    this.drawAmbient(g, stage);
    this.drawTutorialPointer(g, t);
    this.drawFloaters(g);
    this.drawEventTooltip(g);
    this.drawFlash(g, L);

    // touch devices: no sticky hover highlight
    void this.pointerX;
    void this.pointerY;
  }

  /* ── background events drawing ──────────────────────────────────────── */

  private drawEvents(g: CanvasRenderingContext2D, t: number): void {
    for (const ev of this.events) this.drawEvent(g, ev, t);
  }

  private drawEvent(g: CanvasRenderingContext2D, ev: SceneEvent, t: number): void {
    const px = (x: number, y: number, ww: number, hh: number, color: string, alpha = 1): void => {
      if (alpha <= 0) return;
      const prev = g.globalAlpha;
      g.globalAlpha = prev * alpha;
      g.fillStyle = color;
      g.fillRect(Math.round(x), Math.round(y), ww, hh);
      g.globalAlpha = prev;
    };
    const x = ev.x;
    const y = ev.y;
    const d = ev.dir;
    const pulse = 0.5 + 0.5 * Math.sin(t * 5 + ev.phase);

    // soft pulsing halo so events are easy to notice
    const halo = ev.def.id === 'whale' ? 28 : ev.drop ? 7 : 11;
    g.save();
    g.globalAlpha = 0.1 + pulse * 0.1;
    g.fillStyle = ev.def.effect === 'buff' ? '#9df7ff' : ev.def.effect === 'income' ? '#ffd23f' : '#ffe36b';
    g.fillRect(Math.round(x) - halo, Math.round(y) - halo, halo * 2, halo * 2);
    g.restore();

    if (ev.def.id === 'bird') {
      const flap = Math.sin(t * 13 + ev.phase) > 0;
      px(x - d * 6, y, 2, 1, '#c47a1f');
      px(x - d * 5, y - 1, 1, 1, '#ffc83d');
      px(x - 3, y - 1, 6, 3, '#ffc83d');
      px(x - 3, y - 1, 5, 1, '#fff08a');
      px(x - 1, y + 2, 3, 1, '#c47a1f');
      const hx = x + d * 3 - (d < 0 ? 2 : 0);
      px(hx, y - 3, 2, 3, '#ffd23f');
      px(hx + (d > 0 ? 2 : -2), y - 1, 2, 1, '#ff9b3d');
      px(hx + (d > 0 ? 0.4 : 1), y - 2, 1, 1, '#1b1229');
      if (flap) {
        px(x - 2, y - 5, 4, 3, '#fff3a8');
        px(x - 3, y - 7, 3, 2, '#ffd23f');
        px(x - 2, y - 5, 1, 1, '#ffffff');
      } else {
        px(x - 2, y + 1, 4, 2, '#fff3a8');
        px(x - 1, y + 3, 3, 1, '#ffd23f');
      }
      if (pulse > 0.6) px(x + 5, y - 6, 1, 1, '#ffffff');
    } else if (ev.def.id === 'beetle') {
      const leg = Math.floor(t * 10 + ev.phase) % 2;
      for (const lx of [-4, -1, 2]) {
        px(x + lx, y + 3, 1, 1, '#1b1229');
        px(x + lx + (leg ? 1 : -1), y + 4, 1, 1, '#1b1229');
      }
      px(x + d * 5, y - 3, 1, 2, '#c47a1f');
      px(x + d * 6, y - 4, 1, 1, '#ffc83d');
      px(x - 5, y - 2, 10, 5, '#1b1229');
      px(x - 4, y - 1, 8, 4, '#ffc83d');
      px(x - 3, y - 1, 6, 1, '#fff08a');
      px(x - 1, y, 1, 2, '#c47a1f');
      px(x + 2, y, 1, 1, '#c47a1f');
      px(x + d * 4 - (d < 0 ? 2 : 0), y - 1, 2, 3, '#c47a1f');
      px(x + d * 4 - (d < 0 ? 2 : 0), y - 1, 1, 1, '#ffe36b');
      if (pulse > 0.5) px(x - 2, y - 3, 1, 1, '#ffffff');
    } else if (ev.def.id === 'firefly') {
      const glow = 0.3 + 0.3 * pulse;
      g.save();
      g.globalAlpha = glow;
      g.fillStyle = '#e8ff9c';
      g.fillRect(Math.round(x) - 5, Math.round(y) - 5, 10, 10);
      g.globalAlpha = glow * 0.8;
      g.fillRect(Math.round(x) - 8, Math.round(y) - 2, 16, 4);
      g.fillRect(Math.round(x) - 2, Math.round(y) - 8, 4, 16);
      g.restore();
      const wingUp = Math.sin(t * 24 + ev.phase) > 0;
      px(x - 2, y - 1, 5, 4, '#ffe36b');
      px(x - 1, y, 3, 2, '#fffbe0');
      px(x, y + 1, 1, 1, '#ffffff');
      if (wingUp) {
        px(x - 3, y - 3, 2, 2, '#ffffff', 0.85);
        px(x + 2, y - 3, 2, 2, '#ffffff', 0.85);
      } else {
        px(x - 4, y, 2, 1, '#ffffff', 0.85);
        px(x + 3, y, 2, 1, '#ffffff', 0.85);
      }
      px(x - 1, y + 3, 1, 1, '#c8ff6b');
    } else if (ev.def.id === 'meteor' || ev.drop) {
      if (ev.drop) {
        // smaller comet for a meteor shower drop
        for (let k = 5; k >= 1; k--) {
          px(x - ev.vx * 0.05 * k, y - ev.vy * 0.05 * k, k > 3 ? 2 : 3, k > 3 ? 2 : 3, k > 4 ? '#ff6b3d' : k > 2 ? '#ff9b3d' : '#ffe36b', 0.25 + (1 - k / 6) * 0.6);
        }
        px(x - 2, y - 2, 5, 5, '#ff9b3d');
        px(x - 1, y - 1, 3, 3, '#ffe36b');
        px(x, y, 2, 2, '#fff7c2');
      } else {
        for (let k = 7; k >= 1; k--) {
          const f = 1 - k / 8;
          const sz = k > 4 ? 3 : 4;
          px(x - ev.vx * 0.055 * k, y - ev.vy * 0.055 * k, sz, sz, k > 4 ? '#ff6b3d' : k > 2 ? '#ff9b3d' : '#ffe36b', 0.2 + f * 0.6);
        }
        px(x - 4, y - 4, 8, 8, '#ff9b3d');
        px(x - 3, y - 3, 6, 6, '#ffd23f');
        px(x - 2, y - 2, 4, 4, '#fff7c2');
        px(x - 1, y - 1, 2, 2, '#ffffff');
        if (pulse > 0.4) px(x - 7, y + 2, 1, 1, '#ffe36b');
      }
    } else if (ev.def.id === 'vein') {
      // Golden vein: crystals in the ground with a pulsing golden beam.
      g.save();
      g.globalAlpha = 0.14 + 0.12 * pulse;
      g.fillStyle = '#ffd23f';
      g.fillRect(Math.round(x) - 16, Math.round(y) - 20, 32, 28);
      g.globalAlpha = 0.1 + 0.1 * pulse;
      g.fillStyle = '#fff3a8';
      g.fillRect(Math.round(x) - 3, Math.round(y) - 18 - Math.round(pulse * 5), 6, 22);
      g.restore();
      px(x - 12, y + 2, 24, 6, '#5a3a2a');
      px(x - 10, y + 1, 20, 3, '#7a5236');
      px(x - 13, y + 5, 26, 3, '#3a241c');
      px(x - 9, y - 7, 4, 10, '#ffb347');
      px(x - 8, y - 9, 2, 3, '#ffe36b');
      px(x - 3, y - 13, 5, 15, '#ffd23f');
      px(x - 2, y - 16, 3, 4, '#fff3c4');
      px(x + 3, y - 9, 4, 11, '#ffc83d');
      px(x + 4, y - 11, 2, 3, '#ffe36b');
      px(x + 7, y - 5, 3, 7, '#ffb347');
      px(x - 2, y - 12, 1, 3, '#ffffff', 0.7);
      px(x + 4, y - 7, 1, 2, '#ffffff', 0.6);
      px(x - 8, y - 4, 1, 3, '#fff7c2', 0.55);
      if (pulse > 0.55) {
        px(x - 12, y - 14, 1, 1, '#fff7c2');
        px(x + 10, y - 15, 1, 1, '#fff7c2');
        px(x + 1, y - 20, 1, 1, '#ffe36b');
        px(x - 6, y - 18, 1, 1, '#ffffff');
      }
    } else if (ev.def.id === 'whale') {
      // Sky whale: a big calm creature with fins, a spout and a soft halo.
      g.save();
      g.globalAlpha = 0.12 + 0.08 * pulse;
      g.fillStyle = '#9df7ff';
      g.fillRect(Math.round(x) - 26, Math.round(y) - 14, 52, 30);
      g.restore();
      g.save();
      g.translate(Math.round(x), Math.round(y));
      g.scale(d, 1);
      const finUp = Math.sin(t * 3 + ev.phase) > 0;
      // tail flukes
      px(-18, -2, 6, 4, '#3f6fc4');
      px(-22, -6, 5, 4, '#5a8be0');
      px(-22, 1, 5, 4, '#5a8be0');
      px(-24, -7, 2, 2, '#8fbcf5');
      px(-24, 4, 2, 2, '#8fbcf5');
      // body
      px(-14, -5, 23, 11, '#3f6fc4');
      px(-12, -7, 19, 3, '#5a8be0');
      px(-13, 4, 19, 3, '#bde4ff');
      px(-9, 5, 13, 2, '#dff4ff');
      px(-12, -1, 3, 5, '#2f5aa8');
      // belly grooves
      px(-8, 5, 1, 2, '#7fa8e0');
      px(-4, 5, 1, 2, '#7fa8e0');
      px(0, 5, 1, 2, '#7fa8e0');
      // head and brow
      px(7, -4, 6, 8, '#4a7fd8');
      px(9, -5, 4, 2, '#7fb0f0');
      px(8, -2, 1, 1, '#1b1229');
      px(9, -1, 2, 2, '#1b1229');
      px(9, -1, 1, 1, '#ffffff');
      px(11, 3, 3, 1, '#2a4f9c');
      // side fin
      px(-2, finUp ? 5 : 7, 6, 4, '#5a8be0');
      px(0, finUp ? 8 : 10, 3, 2, '#7fb0f0');
      g.restore();
      // star spout and sparkles above the back
      px(x + d * 1, y - 12 - pulse * 1, 2, 2, '#bffcff');
      px(x + d * 5, y - 15 - pulse * 2, 2, 2, '#ffffff');
      px(x - d * 4, y - 13, 1, 1, '#bffcff');
      px(x + d * 9, y - 11, 1, 1, '#ffe36b');
      if (pulse > 0.5) {
        px(x + d * 3, y - 19, 1, 1, '#fff7c2');
        px(x - d * 14, y - 9, 1, 1, '#bffcff');
      }
    } else if (ev.def.id === 'spirit') {
      g.save();
      g.globalAlpha = 0.2 + 0.14 * pulse;
      g.fillStyle = '#c9b8ff';
      g.fillRect(Math.round(x) - 10, Math.round(y) - 11, 20, 22);
      g.restore();
      const wob = Math.sin(t * 6 + ev.phase) * 1.4;
      px(x - 5, y - 5, 10, 9, '#cdbcff', 0.92);
      px(x - 6, y - 2, 12, 6, '#cdbcff', 0.92);
      px(x - 4, y + 4, 8, 3, '#b29bff', 0.88);
      px(x - 5 + wob, y + 7, 2, 2, '#8f78e8', 0.85);
      px(x - 1 - wob, y + 8, 2, 2, '#8f78e8', 0.85);
      px(x + 3 + wob, y + 7, 2, 2, '#8f78e8', 0.85);
      px(x - 3, y - 8, 1, 3, '#ffd23f');
      px(x - 1, y - 9, 2, 4, '#ffd23f');
      px(x + 2, y - 8, 1, 3, '#ffd23f');
      px(x - 3, y - 2, 2, 2, '#7af7e2');
      px(x + 1, y - 2, 2, 2, '#7af7e2');
      px(x - 3, y - 1, 1, 1, '#1b1229');
      px(x + 1, y - 1, 1, 1, '#1b1229');
      px(x - 1, y + 1, 2, 1, '#5a4bb8');
    } else {
      // wishstar
      g.save();
      g.globalAlpha = 0.15 + 0.12 * pulse;
      g.fillStyle = '#ffe36b';
      g.fillRect(Math.round(x) - 12, Math.round(y) - 12, 24, 24);
      g.restore();
      for (let k = 1; k <= 4; k++) {
        px(x - d * (8 + k * 4), y + Math.sin(t * 8 + k) * 2, 2, 2, k % 2 ? '#ffe36b' : '#fff3a8', 0.55 - k * 0.1);
      }
      this.drawPlus(g, Math.round(x), Math.round(y), '#ffb347', 6);
      this.drawPlus(g, Math.round(x), Math.round(y), '#ffe36b', 5);
      this.drawPlus(g, Math.round(x), Math.round(y), '#fff7c2', 3);
      px(x - 1, y - 1, 2, 2, '#ffffff');
    }
  }

  private drawEventTooltip(g: CanvasRenderingContext2D): void {
    const ev = this.hoverEvent;
    if (!ev || !this.events.includes(ev) || ev.drop) return;
    const L = this.layout;
    const box = ev.def.id === 'whale' ? 36 : 22;
    this.drawBrackets(g, Math.round(ev.x - box / 2), Math.round(ev.y - box / 2), box, box, 2, '#ffe36b');
    const title = ev.def.name;
    const sub = ev.def.effect === 'coins' || ev.def.effect === 'shower' ? `${ev.def.hint} · нажмите!` : ev.def.hint;
    g.save();
    g.font = '700 10px "Pixelify Sans", "Trebuchet MS", sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const tw = Math.ceil(Math.max(g.measureText(title).width, g.measureText(sub).width)) + 12;
    const bx = Math.round(clamp(ev.x - tw / 2, 3, Math.max(3, L.W - tw - 3)));
    let by = Math.round(ev.y - 42);
    if (by < 4) by = Math.round(ev.y + 18);
    g.fillStyle = 'rgba(13,8,30,0.92)';
    g.fillRect(bx, by, tw, 28);
    g.fillStyle = '#ffc83d';
    g.fillRect(bx, by, tw, 1);
    g.fillRect(bx, by + 27, tw, 1);
    g.fillRect(bx, by, 1, 28);
    g.fillRect(bx + tw - 1, by, 1, 28);
    g.fillStyle = '#ffe6a0';
    g.fillText(title, bx + tw / 2, by + 9);
    g.fillStyle = '#7af7e2';
    g.fillText(sub, bx + tw / 2, by + 20);
    g.restore();
  }

  private drawFlash(g: CanvasRenderingContext2D, L: Layout): void {
    if (this.flash <= 0) return;
    g.save();
    g.globalAlpha = Math.min(0.55, this.flash * 0.5);
    g.fillStyle = this.flashColor;
    g.fillRect(0, 0, L.W, L.H);
    g.restore();
  }

  /* ── background ─────────────────────────────────────────────────────── */

  private drawBackground(g: CanvasRenderingContext2D, L: Layout, stage: number, theme: SceneTheme, t: number): void {
    const { W, horizon } = L;
    g.imageSmoothingEnabled = false;

    // Sky bands with checker dithering between them
    const bands = theme.sky.length;
    for (let k = 0; k < bands; k++) {
      const y0 = Math.floor((horizon * k) / bands);
      const y1 = Math.floor((horizon * (k + 1)) / bands);
      g.fillStyle = theme.sky[k];
      g.fillRect(0, y0, W, y1 - y0);
      if (k < bands - 1) {
        g.fillStyle = theme.sky[k + 1];
        for (let x = (k % 2) * 2; x < W; x += 4) {
          g.fillRect(x, y1 - 1, 2, 1);
          if (k % 3 === 0) g.fillRect(x + 1, y1 - 2, 2, 1);
        }
      }
    }

    if (stage === 5 || stage === 10) this.drawNebula(g, L, t);
    if (STARS_STAGES.has(stage)) this.drawStars(g, L, t, stage >= 9 ? 120 : stage >= 5 ? 90 : 64);
    if (stage >= 4 && stage !== 8) this.drawShootingStar(g, L, t, stage);
    this.drawCelestial(g, L, stage, t);
    if (stage === 4 || stage === 6 || stage === 9) this.drawAurora(g, L, t);
    if (stage < 5 || stage === 6 || stage === 7 || stage === 8) this.drawClouds(g, L, theme, stage, t);
    if (stage === 6) {
      this.drawCrystalPeaks(g, L, theme);
    } else if (stage === 7) {
      this.drawRidges(g, L, theme, stage);
      this.drawFloatingIslands(g, L, t);
    } else if (stage === 8) {
      this.drawHeavenRays(g, L, t);
      this.drawHeavenArches(g, L, t);
      this.drawRidges(g, L, theme, stage);
    } else if (stage !== 5 && stage !== 10) {
      this.drawRidges(g, L, theme, stage);
    }
    if (stage === 10) this.drawPrimordialHorizon(g, L, t);
    this.drawGround(g, L, theme, stage, t);
  }

  /** Crystal mountains for stage 6: sharp faceted peaks with bright edges. */
  private drawCrystalPeaks(g: CanvasRenderingContext2D, L: Layout, theme: SceneTheme): void {
    const { W, horizon, H } = L;
    const peaks: [number, number, number, number][] = [
      [0.08, 0.3, 0.12, 0.6],
      [0.24, 0.42, 0.16, 1.4],
      [0.44, 0.24, 0.1, 2.2],
      [0.62, 0.38, 0.17, 0.2],
      [0.82, 0.28, 0.13, 1.9],
      [0.96, 0.36, 0.14, 0.9],
    ];
    for (const [fx, fh, fw, seed] of peaks) {
      const cx = Math.round(fx * W);
      const peakH = Math.max(8, Math.round(fh * H * 0.95));
      const half = Math.max(4, Math.round(fw * W * 0.5));
      for (let row = 0; row < peakH; row++) {
        const f = row / peakH;
        const hw = Math.max(1, Math.round(half * f));
        const y = horizon - peakH + row + 2;
        g.fillStyle = theme.far[0];
        g.fillRect(cx - hw, y, hw * 2, 1);
        g.fillStyle = theme.far[1];
        g.fillRect(cx - hw, y, Math.max(1, Math.round(hw * 0.5)), 1);
        if (row % 5 === Math.round(seed) % 5) {
          g.fillStyle = '#bffcff';
          g.fillRect(cx - hw, y, 1, 1);
        }
      }
      // bright ridge line
      g.fillStyle = '#d8ffff';
      for (let row = 0; row < peakH; row += 3) {
        const hw = Math.max(1, Math.round(half * (row / peakH)));
        g.fillRect(cx - hw, horizon - peakH + row + 2, 1, 2);
      }
      g.fillStyle = '#7af7e2';
      g.fillRect(cx, horizon - peakH + 2, 1, 3);
    }
  }

  /** Floating islands for stage 7. */
  private drawFloatingIslands(g: CanvasRenderingContext2D, L: Layout, t: number): void {
    const { W, horizon } = L;
    const defs: [number, number, number, number][] = [
      [0.76, 0.2, 1, 0.6],
      [0.32, 0.13, 0.72, 1.7],
      [0.58, 0.3, 0.5, 2.6],
    ];
    for (const [fx, fy, s, seed] of defs) {
      const cx = Math.round(fx * W);
      const cy = Math.round(fy * horizon + Math.sin(t * 0.5 + seed) * 2);
      const hw = Math.round(13 * s);
      const top = Math.round(2.4 * s);
      g.fillStyle = '#2b1254';
      g.fillRect(cx - hw, cy, hw * 2, Math.max(1, top));
      g.fillStyle = '#7a3fb0';
      g.fillRect(cx - hw, cy, hw * 2, 1);
      g.fillStyle = '#ffb3d1';
      for (let k = -hw + 2; k < hw - 1; k += 5) g.fillRect(cx + k, cy, 2, 1);
      // rocky underside
      for (let row = 1; row <= Math.round(8 * s); row++) {
        const w2 = Math.max(1, hw - Math.round((hw * row) / Math.round(8 * s)) + (row % 2 === 0 ? 1 : 0));
        g.fillStyle = row % 2 === 0 ? '#241046' : '#3a1a6b';
        g.fillRect(cx - w2, cy + row + top - 1, w2 * 2, 1);
      }
      // little glowing tree
      g.fillStyle = '#ffd98a';
      g.fillRect(cx - 1, cy - Math.round(3 * s), 2, Math.round(3 * s) + 1);
      g.fillStyle = '#ffb3d1';
      g.fillRect(cx - Math.round(2.4 * s), cy - Math.round(4 * s), Math.round(4.8 * s), 2);
      g.fillStyle = '#fff3c4';
      g.fillRect(cx - Math.round(1.6 * s), cy - Math.round(5 * s), Math.round(3.2 * s), 1);
    }
  }

  /** Soft sun rays for the heavenly stage 8. */
  private drawHeavenRays(g: CanvasRenderingContext2D, L: Layout, t: number): void {
    const { W, horizon } = L;
    const cx = W * 0.5;
    const cy = horizon * 0.16;
    g.save();
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * 0.16 + (i / 6) * Math.PI * 0.68 + Math.sin(t * 0.25 + i) * 0.02;
      g.globalAlpha = 0.07 + 0.04 * Math.sin(t * 0.6 + i * 1.3);
      g.fillStyle = '#fff6c8';
      for (let r = 18; r < horizon * 1.1; r += 3) {
        const px = Math.round(cx + Math.cos(a) * r);
        const py = Math.round(cy + Math.sin(a) * r);
        const wdt = 2 + Math.round(r * 0.03);
        g.fillRect(px, py, wdt, 2);
      }
    }
    g.restore();
  }

  /** Golden arches / columns far away on stage 8. */
  private drawHeavenArches(g: CanvasRenderingContext2D, L: Layout, t: number): void {
    const { W, horizon, H } = L;
    const base = horizon + 2;
    for (const fx of [0.12, 0.86]) {
      const cx = Math.round(fx * W);
      const h = Math.round(H * 0.26);
      g.fillStyle = 'rgba(255,240,200,0.5)';
      g.fillRect(cx - 9, base - h, 3, h);
      g.fillRect(cx + 7, base - h, 3, h);
      g.fillRect(cx - 9, base - h, 19, 3);
      g.fillStyle = 'rgba(255,255,255,0.65)';
      g.fillRect(cx - 9, base - h, 3, 2);
      g.fillRect(cx - 9, base - h + 4, 19, 2);
      g.fillStyle = 'rgba(255,211,106,0.7)';
      for (let k = 0; k < 4; k++) {
        if (Math.sin(t * 1.5 + k + fx * 9) > 0.2) g.fillRect(cx - 7 + k * 5, base - h + 8 + ((k * 7) % Math.max(1, h - 14)), 2, 2);
      }
    }
  }

  /** Glowing horizon line for the primordial stage 10. */
  private drawPrimordialHorizon(g: CanvasRenderingContext2D, L: Layout, t: number): void {
    const { W, horizon } = L;
    g.save();
    g.globalAlpha = 0.35 + 0.1 * Math.sin(t * 1.2);
    g.fillStyle = '#ffd66b';
    g.fillRect(0, horizon - 2, W, 2);
    g.globalAlpha = 0.16;
    g.fillStyle = '#ff9a4a';
    g.fillRect(0, horizon - 8, W, 6);
    g.restore();
  }

  private drawNebula(g: CanvasRenderingContext2D, L: Layout, t: number): void {
    const { W, horizon } = L;
    g.save();
    const blobs: [number, number, number, number, string][] = [
      [0.2, 0.24, 0.25 * W, 0.2 * horizon, '#6b2bd9'],
      [0.72, 0.34, 0.3 * W, 0.22 * horizon, '#c04ab2'],
      [0.45, 0.52, 0.22 * W, 0.16 * horizon, '#2bc8e0'],
      [0.9, 0.16, 0.18 * W, 0.16 * horizon, '#5b3cff'],
    ];
    for (let pass = 0; pass < 3; pass++) {
      g.globalAlpha = pass === 0 ? 0.1 : pass === 1 ? 0.11 : 0.14;
      for (let i = 0; i < blobs.length; i++) {
        const [fx, fy, rx, ry, color] = blobs[i];
        const cx = fx * W + Math.sin(t * 0.08 + i * 1.7) * 4;
        const cy = fy * horizon + Math.cos(t * 0.07 + i) * 2;
        g.fillStyle = color;
        const k = 1 - pass * 0.26;
        for (let y = Math.floor(cy - ry * k); y <= Math.ceil(cy + ry * k); y++) {
          const dy = (y - cy) / (ry * k);
          if (Math.abs(dy) > 1) continue;
          const half = Math.floor(rx * k * Math.sqrt(1 - dy * dy));
          g.fillRect(Math.round(cx - half), y, half * 2 + 1, 1);
        }
      }
    }
    g.restore();
  }

  private drawStars(g: CanvasRenderingContext2D, L: Layout, t: number, count: number): void {
    const { W, horizon } = L;
    for (let i = 0; i < count; i++) {
      const x = Math.floor(hash01(i * 3.17 + 1.3) * W);
      const y = Math.floor(hash01(i * 7.31 + 2.1) * horizon * 0.93);
      if (y < 3) continue;
      const tw = 0.45 + 0.55 * Math.sin(t * (0.8 + hash01(i + 5.2) * 1.8) + hash01(i * 2.3) * 6.28);
      const bright = clamp(tw, 0.12, 1);
      const big = i % 11 === 0;
      g.globalAlpha = bright;
      g.fillStyle = i % 5 === 0 ? '#bfe9ff' : i % 7 === 0 ? '#ffe6a8' : '#ffffff';
      g.fillRect(x, y, 1, 1);
      if (big) {
        g.fillRect(x - 1, y, 3, 1);
        g.fillRect(x, y - 1, 1, 3);
      }
    }
    g.globalAlpha = 1;
  }

  private drawShootingStar(g: CanvasRenderingContext2D, L: Layout, t: number, stage: number): void {
    const period = stage === 5 ? 4.6 : 7.2;
    const local = (t + 1.3) % period;
    if (local > 0.7) return;
    const p = local / 0.7;
    const sx = L.W * (0.58 + p * 0.26);
    const sy = L.horizon * (0.08 + p * 0.24);
    for (let k = 5; k >= 0; k--) {
      g.globalAlpha = (1 - k / 6) * (1 - p * 0.4);
      g.fillStyle = k < 2 ? '#ffffff' : '#ffe6a8';
      const s = k === 0 ? 2 : 1;
      g.fillRect(Math.round(sx - k * 3.2), Math.round(sy - k * 2.1), s, s);
    }
    g.globalAlpha = 1;
  }

  private drawCelestial(g: CanvasRenderingContext2D, L: Layout, stage: number, t: number): void {
    const { W, horizon } = L;
    if (stage === 0) {
      const cx = Math.round(W * 0.24);
      const cy = Math.round(horizon - 8);
      this.disc(g, cx, cy, 20, 0.22, '#ffcf8a');
      this.disc(g, cx, cy, 16, 0.45, '#ffb36b');
      this.retroDisc(g, cx, cy, 13, ['#fff3c4', '#ffe08a', '#ffc06a', '#ff9f63']);
    } else if (stage === 1) {
      const cx = Math.round(W * 0.2);
      const cy = Math.round(horizon * 0.38);
      this.disc(g, cx, cy, 22, 0.2, '#fff6c8');
      this.disc(g, cx, cy, 16, 0.4, '#ffe98a');
      this.retroDisc(g, cx, cy, 11, ['#ffffff', '#fff6b0', '#ffe36b', '#ffd23f']);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + t * 0.12;
        g.fillStyle = 'rgba(255,246,176,0.55)';
        g.fillRect(Math.round(cx + Math.cos(a) * 16), Math.round(cy + Math.sin(a) * 16), 2, 2);
      }
    } else if (stage === 2) {
      const cx = Math.round(W * 0.17);
      const cy = Math.round(horizon * 0.34);
      this.disc(g, cx, cy, 23, 0.22, '#ffe9a8');
      this.disc(g, cx, cy, 17, 0.45, '#ffd166');
      this.retroDisc(g, cx, cy, 12, ['#fff9d6', '#ffe9a0', '#ffc85c', '#ff9f45']);
    } else if (stage === 3) {
      const cx = Math.round(W * 0.23);
      const cy = Math.round(horizon - 13);
      this.disc(g, cx, cy, 30, 0.22, '#ffb04a');
      this.disc(g, cx, cy, 24, 0.4, '#ff7a52');
      this.retroDisc(g, cx, cy, 19, ['#fff29a', '#ffd35c', '#ff9b4a', '#f0654e', '#d43d66']);
      // horizontal retro gaps across the lower sun
      g.fillStyle = THEMES[stage].sky[4];
      for (const off of [4, 8, 12]) {
        const half = Math.floor(Math.sqrt(Math.max(0, 19 * 19 - off * off)));
        g.fillRect(cx - half, cy + off, half * 2 + 1, 1);
      }
    } else if (stage === 4) {
      const cx = Math.round(W * 0.22);
      const cy = Math.round(horizon * 0.36);
      this.disc(g, cx, cy, 22, 0.14, '#8fb4ff');
      this.disc(g, cx, cy, 16, 0.25, '#cfe0ff');
      this.retroDisc(g, cx, cy, 12, ['#fffbe6', '#fff3cf', '#ffe8a8']);
      // pixel craters
      g.fillStyle = '#d9c28e';
      for (const [dx, dy, cr] of [[-4, -3, 2], [3, 2, 3], [-2, 5, 1.3], [5, -5, 1.2]] as [number, number, number][]) {
        this.discRaw(g, cx + dx, cy + dy, cr, '#d9c28e');
      }
      g.fillStyle = 'rgba(255,243,207,0.18)';
      g.fillRect(cx - 26, cy - 1, 52, 1);
    } else if (stage === 5) {
      // ringed violet planet
      const cx = Math.round(W * 0.19);
      const cy = Math.round(horizon * 0.36);
      this.disc(g, cx, cy, 26, 0.13, '#7b6cff');
      this.disc(g, cx, cy, 20, 0.22, '#c36bff');
      this.retroDisc(g, cx, cy, 14, ['#e9c4ff', '#b07aff', '#7b5be8', '#4a36b8']);
      // tilted ring
      g.save();
      g.globalAlpha = 0.85;
      for (let a = 0; a < 34; a++) {
        const ang = (a / 34) * Math.PI * 2 + t * 0.12;
        const rx = 22;
        const ry = 7;
        const px = Math.round(cx + Math.cos(ang) * rx);
        const py = Math.round(cy + Math.sin(ang) * ry + Math.cos(ang) * 5);
        g.fillStyle = Math.sin(ang) > 0.15 ? '#ffd76a' : 'rgba(255,215,106,0.45)';
        g.fillRect(px, py, 2, 1);
      }
      g.restore();
      // little moon top-right
      const mx = Math.round(W * 0.82);
      const my = Math.round(horizon * 0.2);
      this.retroDisc(g, mx, my, 5, ['#d8f6ff', '#9ae7f2', '#6bc5e8']);
      this.disc(g, mx, my, 8, 0.16, '#7af7e2');
    } else if (stage === 6) {
      // faceted crystal moon
      const cx = Math.round(W * 0.2);
      const cy = Math.round(horizon * 0.36);
      this.disc(g, cx, cy, 34, 0.15, '#7af7e2');
      for (let yy = -26; yy <= 26; yy++) {
        let half: number;
        if (yy <= -4) half = Math.round((yy + 26) * (17 / 22));
        else if (yy <= 10) half = 17 - Math.round(((yy + 4) * 3) / 14);
        else half = Math.round(14 * (1 - (yy - 10) / 17));
        if (half <= 0) continue;
        const y = cy + yy;
        const mid = yy <= 2 ? -5 : -3;
        g.fillStyle = yy < -4 ? '#d8ffff' : yy < 10 ? '#8ff2ff' : '#56c9dc';
        g.fillRect(cx - half, y, half + mid, 1);
        g.fillStyle = yy < -4 ? '#f4ffff' : yy < 10 ? '#c9fbff' : '#8ff2ff';
        g.fillRect(cx + mid, y, half - mid, 1);
        if (yy > 4) {
          g.fillStyle = '#3fb8cf';
          const sx = Math.max(mid + 1, Math.round(half * 0.45));
          g.fillRect(cx + sx, y, Math.max(1, half - sx), 1);
        }
      }
      g.fillStyle = '#ffffff';
      g.fillRect(cx - 1, cy - 25, 2, 2);
      g.fillRect(cx - 6, cy - 14, 2, 2);
      g.fillRect(cx - 8, cy - 10, 1, 1);
      // orbiting ice shards
      g.fillStyle = '#bffcff';
      for (let i = 0; i < 5; i++) {
        const a = t * 0.35 + i * 1.26;
        g.fillRect(Math.round(cx + Math.cos(a) * 31), Math.round(cy + Math.sin(a) * 9), 2, 2);
      }
    } else if (stage === 7) {
      // huge pink-gold moon with mythic ring
      const cx = Math.round(W * 0.2);
      const cy = Math.round(horizon * 0.34);
      this.disc(g, cx, cy, 30, 0.14, '#ff9ad6');
      this.retroDisc(g, cx, cy, 18, ['#fff0d6', '#ffd0c4', '#f7a0c0', '#c86bc0', '#7a3fa8']);
      this.disc(g, cx - 5, cy - 5, 3, 1, 'rgba(110,40,120,0.5)');
      this.disc(g, cx + 6, cy + 2, 4, 1, 'rgba(110,40,120,0.5)');
      this.disc(g, cx + 1, cy - 10, 2, 1, 'rgba(110,40,120,0.5)');
      // tilted gold ring
      g.save();
      g.globalAlpha = 0.85;
      for (let a = 0; a < 36; a++) {
        const ang = (a / 36) * Math.PI * 2 + t * 0.1;
        const px = Math.round(cx + Math.cos(ang) * 26);
        const py = Math.round(cy + Math.sin(ang) * 7 - Math.cos(ang) * 5);
        g.fillStyle = Math.sin(ang) > 0.1 ? '#ffe08a' : 'rgba(255,224,138,0.55)';
        g.fillRect(px, py, 2, 1);
      }
      g.restore();
    } else if (stage === 8) {
      // radiant sun throne
      const cx = Math.round(W * 0.5);
      const cy = Math.round(horizon * 0.24);
      this.disc(g, cx, cy, 46, 0.13, '#fff3c4');
      this.disc(g, cx, cy, 32, 0.28, '#ffd76a');
      g.save();
      g.lineCap = 'round';
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * Math.PI * 2 + t * 0.05;
        const r0 = i % 2 === 0 ? 23 : 25;
        const r1 = i % 2 === 0 ? 42 : 33;
        g.strokeStyle = i % 2 === 0 ? 'rgba(255,240,170,0.85)' : 'rgba(255,255,255,0.55)';
        g.lineWidth = i % 2 === 0 ? 2 : 1.5;
        g.beginPath();
        g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0 * 0.92);
        g.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1 * 0.92);
        g.stroke();
      }
      g.restore();
      this.retroDisc(g, cx, cy, 19, ['#ffffff', '#fffbe0', '#fff0a8', '#ffe07a', '#ffd056']);
      this.disc(g, cx, cy, 7, 0.6, '#ffffff');
    } else if (stage === 9) {
      // giant clock face in the sky
      const cx = Math.round(W * 0.22);
      const cy = Math.round(horizon * 0.38);
      this.disc(g, cx, cy, 38, 0.12, '#7af7e2');
      this.disc(g, cx, cy, 30, 1, 'rgba(10,13,54,0.62)');
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        g.fillStyle = i % 3 === 0 ? '#ffe08a' : '#c9a35a';
        const r = i % 3 === 0 ? 24 : 25;
        g.fillRect(Math.round(cx + Math.sin(a) * r) - 1, Math.round(cy - Math.cos(a) * r) - 1, 2, i % 3 === 0 ? 3 : 2);
      }
      const ha = t * 0.12 - 1.2;
      const ma = t * 0.7 - 0.5;
      g.save();
      g.lineCap = 'round';
      g.strokeStyle = '#ffe08a';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(cx, cy);
      g.lineTo(cx + Math.cos(ha) * 15, cy + Math.sin(ha) * 15);
      g.stroke();
      g.strokeStyle = '#ffcf3d';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(cx, cy);
      g.lineTo(cx + Math.cos(ma) * 23, cy + Math.sin(ma) * 23);
      g.stroke();
      g.restore();
      this.disc(g, cx, cy, 3, 1, '#ffcf3d');
      g.fillStyle = '#7af7e2';
      g.fillRect(cx, cy, 1, 1);
    } else if (stage === 10) {
      // the first light: golden core with orbiting rings
      const cx = Math.round(W * 0.5);
      const cy = Math.round(horizon * 0.32);
      this.disc(g, cx, cy, 48, 0.1, '#ffd23f');
      this.disc(g, cx, cy, 34, 0.18, '#ff9a4a');
      this.disc(g, cx, cy, 22, 0.4, '#ffd23f');
      this.retroDisc(g, cx, cy, 13, ['#ffffff', '#fff7c2', '#ffe36b', '#ffb347', '#ff7a52']);
      g.save();
      for (let i = 0; i < 3; i++) {
        const rx = 27 + i * 9;
        const ry = 8 + i * 3.5;
        const rot = t * (0.2 + i * 0.07) + i;
        g.fillStyle = i === 0 ? 'rgba(255,240,170,0.85)' : i === 1 ? 'rgba(255,180,120,0.6)' : 'rgba(200,140,255,0.45)';
        for (let a = 0; a < 40; a++) {
          const ang = (a / 40) * Math.PI * 2 + rot;
          g.fillRect(Math.round(cx + Math.cos(ang) * rx), Math.round(cy + Math.sin(ang) * ry), 2, 1);
        }
      }
      g.restore();
    }
  }

  private discRaw(g: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string): void {
    g.fillStyle = color;
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
      const half = Math.floor(Math.sqrt(Math.max(0, r * r - dy * dy)));
      if (half <= 0) continue;
      g.fillRect(cx - half, cy + dy, half * 2 + 1, 1);
    }
  }

  private disc(g: CanvasRenderingContext2D, cx: number, cy: number, r: number, alpha: number, color: string): void {
    g.save();
    g.globalAlpha = alpha;
    this.discRaw(g, cx, cy, r, color);
    g.restore();
  }

  private retroDisc(g: CanvasRenderingContext2D, cx: number, cy: number, r: number, colors: string[]): void {
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
      const half = Math.floor(Math.sqrt(Math.max(0, r * r - dy * dy)));
      if (half <= 0) continue;
      const k = clamp(Math.floor(((dy + r) / (2 * r)) * colors.length), 0, colors.length - 1);
      g.fillStyle = colors[k];
      g.fillRect(cx - half, cy + dy, half * 2 + 1, 1);
    }
  }

  private drawAurora(g: CanvasRenderingContext2D, L: Layout, t: number): void {
    const { W, horizon } = L;
    g.save();
    for (let layer = 0; layer < 3; layer++) {
      const colors = ['#4bffd0', '#6f8dff', '#b26bff'];
      g.globalAlpha = 0.16 + layer * 0.04;
      g.fillStyle = colors[layer];
      const base = horizon * (0.16 + layer * 0.07);
      for (let x = 0; x < W; x += 2) {
        const wave = Math.sin(x * 0.038 + t * 0.45 + layer * 1.8) * 9 + Math.sin(x * 0.083 - t * 0.3 + layer) * 3;
        const y = Math.round(base + wave);
        const h = Math.round(13 + 7 * Math.sin(x * 0.05 + t * 0.6 + layer * 2));
        g.fillRect(x, y, 2, Math.max(3, h));
      }
    }
    g.restore();
  }

  private drawClouds(g: CanvasRenderingContext2D, L: Layout, theme: SceneTheme, stage: number, t: number): void {
    const { W, horizon } = L;
    const defs: [number, number, number, number, number][] = [
      [0.08, 0.2, 1, 2.2, 0],
      [0.42, 0.32, 0.8, 1.6, 2],
      [0.7, 0.17, 1.1, 1.9, 1],
      [0.9, 0.42, 0.7, 2.5, 0],
    ];
    g.save();
    g.globalAlpha = theme.cloudAlpha;
    for (let i = 0; i < defs.length; i++) {
      const [fx, fy, s, speed, variant] = defs[i];
      const rows = CLOUD_MATRICES[variant % CLOUD_MATRICES.length];
      const cw = rows[0].length;
      const ch = rows.length;
      let x = ((fx * (W + 80) + t * speed * 2.2) % (W + 80)) - 45;
      if (stage === 4) x = ((fx * (W + 60) - t * speed * 1.4) % (W + 60) + (W + 60)) % (W + 60) - 30;
      const y = Math.round(horizon * fy - s * ch * 0.5);
      this.drawCloud(g, rows, Math.round(x) + 1, y + 1, theme.cloud[1], s);
      this.drawCloud(g, rows, Math.round(x), y, theme.cloud[0], s);
      void cw;
    }
    g.restore();
  }

  private drawCloud(g: CanvasRenderingContext2D, rows: string[], x: number, y: number, color: string, scale: number): void {
    const s = Math.max(1, Math.round(scale));
    g.fillStyle = color;
    for (let ry = 0; ry < rows.length; ry++) {
      for (let rx = 0; rx < rows[ry].length; rx++) {
        if (rows[ry][rx] !== '.') g.fillRect(x + rx * s, y + ry * s, s, s);
      }
    }
  }

  private drawRidges(g: CanvasRenderingContext2D, L: Layout, theme: SceneTheme, stage: number): void {
    const { W, horizon, H } = L;
    const step = 3;
    const layers: [number, number, string, string, number][] = [
      [horizon + 1, H * 0.17, theme.far[0], theme.far[1], stage * 1.3 + 0.7],
      [horizon + 2, H * 0.095, theme.near[0], theme.near[1], stage * 2.1 + 2.4],
    ];
    for (const [baseY, amp, color, hi, seed] of layers) {
      for (let x = 0; x < W; x += step) {
        const n =
          0.52 +
          0.27 * Math.sin(x * 0.042 + seed) +
          0.2 * Math.sin(x * 0.1 + seed * 2.3) +
          0.16 * Math.abs(Math.sin(x * 0.023 + seed * 0.7));
        const h = Math.max(3, Math.round((amp * n) / 2) * 2);
        g.fillStyle = color;
        g.fillRect(x, baseY - h, step, h + 2);
        if (hi) {
          g.fillStyle = hi;
          g.fillRect(x, baseY - h, step, 1);
          if (x % 9 === 0) g.fillRect(x, baseY - h + 1, 1, Math.min(3, Math.floor(h * 0.3)));
        }
      }
    }
  }

  private drawGround(g: CanvasRenderingContext2D, L: Layout, theme: SceneTheme, stage: number, t: number): void {
    const { W, H, horizon } = L;
    if (stage === 5) {
      this.drawSpacePlatform(g, L, t);
      return;
    }
    const seed = stage * 1.37 + 0.6;
    const step = 2;
    for (let x = 0; x < W; x += step) {
      const top = horizon + Math.round(Math.sin(x * 0.04 + seed) * 1.5 + Math.sin(x * 0.09 + seed * 2) * 0.7);
      g.fillStyle = theme.ground[1];
      g.fillRect(x, top + 2, step, H - top - 2);
      g.fillStyle = theme.ground[0];
      g.fillRect(x, top, step, 2);
      if (Math.sin(x * 0.05 + seed) > 0.55) {
        g.fillStyle = theme.ground[2];
        g.fillRect(x, top + 2, step, 1);
      }
    }
    // pixel texture
    for (let i = 0; i < Math.floor(W * 1.15); i++) {
      const x = Math.floor(hash01(i * 3.3 + stage) * W);
      const y = horizon + 6 + Math.floor(hash01(i * 7.1 + 1.2) * Math.max(1, H - horizon - 8));
      if (y >= H - 1) continue;
      g.fillStyle = i % 3 === 0 ? theme.ground[0] : theme.ground[2];
      g.fillRect(x, y, i % 4 === 0 ? 3 : 2, 1);
    }
    // tufts, embers, glowing mushrooms
    const tufts = 9;
    for (let i = 0; i < tufts; i++) {
      const gx = Math.floor(hash01(i * 5.5 + 2.1) * W);
      const gy = horizon + 4 + Math.floor(hash01(i * 2.7 + 0.4) * H * 0.08);
      if (gx < 4 || gx > W - 5) continue;
      if (stage <= 2) {
        g.fillStyle = theme.ground[0];
        g.fillRect(gx, gy - 2, 1, 4);
        g.fillRect(gx - 1, gy - 1, 1, 3);
        g.fillRect(gx + 1, gy - 1, 1, 2);
        if (stage === 2) {
          g.fillStyle = '#fff0a0';
          g.fillRect(gx, gy - 3, 1, 1);
        }
      } else if (stage === 3) {
        g.fillStyle = '#ff8a4a';
        g.fillRect(gx, gy - 1, 2, 1);
        g.fillRect(gx + 3, gy - 2, 1, 1);
        g.fillStyle = '#ffd36b';
        if (Math.sin(t * 3 + i) > 0.2) g.fillRect(gx + 1, gy - 3, 1, 1);
      } else if (stage === 4 || stage === 5) {
        g.fillStyle = '#7af7e2';
        g.fillRect(gx - 2, gy - 5, 5, 2);
        g.fillRect(gx - 1, gy - 6, 3, 1);
        g.fillStyle = '#d6fff8';
        g.fillRect(gx - 2, gy - 4, 1, 1);
        g.fillStyle = '#c9bfdc';
        g.fillRect(gx, gy - 3, 1, 4);
        if (Math.sin(t * 2 + i) > 0.4) {
          g.fillStyle = '#7af7e2';
          g.fillRect(gx + 4, gy - 4, 1, 1);
        }
      } else if (stage === 6) {
        // ice shards
        g.fillStyle = '#56c9dc';
        g.fillRect(gx - 2, gy - 4, 5, 2);
        g.fillRect(gx - 1, gy - 7, 3, 3);
        g.fillStyle = '#d8ffff';
        g.fillRect(gx, gy - 9, 1, 3);
        g.fillRect(gx - 1, gy - 5, 1, 1);
        if (Math.sin(t * 2 + i) > 0.5) {
          g.fillStyle = '#ffffff';
          g.fillRect(gx + 3, gy - 6, 1, 1);
        }
      } else if (stage === 7) {
        // pink dream flowers
        g.fillStyle = '#3a1a6b';
        g.fillRect(gx, gy - 3, 1, 4);
        g.fillStyle = '#ff9ad6';
        g.fillRect(gx - 2, gy - 5, 5, 2);
        g.fillRect(gx - 1, gy - 6, 3, 1);
        g.fillStyle = '#ffe08a';
        g.fillRect(gx, gy - 5, 1, 1);
        if (Math.sin(t * 1.7 + i) > 0.3) {
          g.fillStyle = '#fff0f8';
          g.fillRect(gx + 4, gy - 7, 1, 1);
        }
      } else if (stage === 8) {
        // golden lilies
        g.fillStyle = '#3f7f4a';
        g.fillRect(gx, gy - 3, 1, 4);
        g.fillRect(gx - 1, gy - 1, 1, 2);
        g.fillStyle = '#fff3c4';
        g.fillRect(gx - 2, gy - 5, 5, 2);
        g.fillRect(gx - 1, gy - 6, 3, 1);
        g.fillStyle = '#ffd76a';
        g.fillRect(gx, gy - 5, 1, 1);
        if (Math.sin(t * 2 + i) > 0.4) {
          g.fillStyle = '#ffffff';
          g.fillRect(gx + 3, gy - 8, 1, 1);
        }
      } else if (stage === 9) {
        // tiny clockwork gears
        g.fillStyle = '#a67c3f';
        g.fillRect(gx - 2, gy - 3, 5, 3);
        g.fillStyle = '#ffcf3d';
        g.fillRect(gx - 1, gy - 4, 3, 1);
        g.fillRect(gx - 1, gy - 2, 3, 1);
        g.fillRect(gx + (Math.sin(t * 2 + i) > 0 ? 2 : -2), gy - 2, 1, 1);
        if (Math.sin(t * 1.6 + i) > 0.4) {
          g.fillStyle = '#7af7e2';
          g.fillRect(gx + 4, gy - 5, 1, 1);
        }
      } else {
        // primordial golden embers
        g.fillStyle = '#ff7a52';
        g.fillRect(gx - 1, gy - 4, 3, 3);
        g.fillRect(gx - 2, gy - 2, 5, 2);
        g.fillStyle = '#ffe36b';
        g.fillRect(gx, gy - 5, 1, 3);
        g.fillRect(gx - 1, gy - 2, 2, 1);
        if (Math.sin(t * 3 + i) > 0.3) {
          g.fillStyle = '#fff7c2';
          g.fillRect(gx + 3, gy - 7 - (Math.sin(t * 1.4 + i) > 0 ? 1 : 0), 1, 2);
        }
      }
    }
    // warm cracks for the sunset stage
    if (stage === 3) {
      for (let i = 0; i < 4; i++) {
        const cx = Math.floor(W * (0.12 + i * 0.24) + Math.sin(i * 4.1) * 8);
        const cy = horizon + Math.floor(H * (0.16 + (i % 2) * 0.08));
        g.fillStyle = '#ff8f4a';
        for (let k = 0; k < 5; k++) {
          g.fillRect(cx + k * 3 + (k % 2) * 2, cy + Math.floor(k * 0.8), 3, 1);
        }
      }
    }
  }

  private drawSpacePlatform(g: CanvasRenderingContext2D, L: Layout, t: number): void {
    const { W, H, horizon } = L;
    const bands = ['#8d7bff', '#7662e2', '#5f4bc7', '#4938aa', '#37298d', '#281d70', '#1b1452'];
    const topOffsets: number[] = [];
    for (let x = 0; x < W; x += 2) topOffsets.push(Math.round(Math.sin(x * 0.05 + 0.4) * 1.6));
    for (let y = horizon; y < H; y++) {
      const depth = (y - horizon) / Math.max(1, H - horizon);
      const jag = (Math.floor(y / 3) + Math.floor(depth * 7)) % 3 === 0 ? 0 : clamp(Math.round(depth * W * 0.035), 0, 9);
      const inset = Math.round(Math.pow(depth, 1.55) * W * 0.4) + jag;
      const x0 = inset;
      const x1 = W - inset - 1;
      if (x1 - x0 < 2) continue;
      const band = clamp(Math.floor(depth * bands.length), 0, bands.length - 1);
      g.fillStyle = bands[band];
      g.fillRect(x0, y, x1 - x0, 1);
      g.fillStyle = 'rgba(190,170,255,0.4)';
      if (depth < 0.3) g.fillRect(x0, y, 1, 1);
      g.fillStyle = 'rgba(10,6,30,0.35)';
      if (x1 - x0 > 30) g.fillRect(x1 - 1, y, 1, 1);
    }
    // glimmering crust
    for (let x = 0, i = 0; x < W; x += 2, i++) {
      const top = horizon + (topOffsets[i] ?? 0);
      g.fillStyle = '#b3a4ff';
      g.fillRect(x, top, 2, 2);
      g.fillStyle = '#d9d0ff';
      if ((x + Math.floor(t * 2)) % 14 < 2) g.fillRect(x, top, 2, 1);
      g.fillStyle = '#6f5ad6';
      g.fillRect(x, top + 2, 2, 1);
    }
    // crystal clusters on the floating edges
    const cres = [
      [0.09, 0.1],
      [0.2, 0.2],
      [0.8, 0.16],
      [0.91, 0.09],
    ];
    for (let i = 0; i < cres.length; i++) {
      const cx = Math.round(cres[i][0] * W);
      const cy = Math.round(horizon + H * (0.08 + cres[i][1]));
      g.fillStyle = '#3dd9e8';
      g.fillRect(cx - 2, cy - 4, 5, 5);
      g.fillRect(cx - 1, cy - 6, 3, 2);
      g.fillStyle = '#bffcff';
      g.fillRect(cx - 2, cy - 4, 1, 2);
      g.fillRect(cx - 1, cy - 6, 1, 1);
      g.fillStyle = '#ff6ad5';
      g.fillRect(cx + 3, cy - 2, 3, 3);
      g.fillRect(cx + 4, cy - 3, 1, 1);
    }
  }

  /* ── hoard, buildings, dragon ────────────────────────────────────────── */

  private drawHoard(g: CanvasRenderingContext2D, L: Layout, stage: number, t: number): void {
    if (stage === 0) return;
    const spanScale = clamp(L.W / 337, 0.66, 1.18);
    const halfW = HOARD_HALF[stage] * spanScale;
    const height = Math.max(6, Math.round(HOARD_HEIGHT[stage] * clamp(L.H / 290, 0.78, 1.12)));
    const cx = L.cx;
    const base = L.dragonBaseY + 3;
    for (let row = 0; row < height; row++) {
      const f = (row + 1) / height;
      const half = Math.max(2, Math.round(halfW * Math.sqrt(f)));
      const y = base - height + row;
      for (let x = cx - half; x <= cx + half; x++) {
        const edge = x === cx - half || x === cx + half;
        let color: string;
        if (row === 0) color = '#fff08a';
        else if (edge) color = '#b56a1c';
        else if ((x * 5 + y * 7 + stage) % 13 === 0) color = '#fff08a';
        else if ((x + y * 2) % 5 === 0) color = '#c47a1f';
        else color = '#ffc83d';
        g.fillStyle = color;
        g.fillRect(x, y, 1, 1);
      }
    }
    // a few coin stacks on both sides
    const stackOffsets: [number, number, number][] = [
      [-halfW - 4, 6, 4],
      [halfW + 3, 7, 5],
      [-halfW + 7, 9, 3],
      [halfW - 8, 10, 3],
    ];
    for (const [ox, oy, sh] of stackOffsets) {
      const sx = Math.round(cx + ox);
      const sy = Math.round(base - oy);
      for (let k = 0; k < sh; k++) {
        g.fillStyle = '#c47a1f';
        g.fillRect(sx, sy - k * 2, 5, 2);
        g.fillStyle = '#ffc83d';
        g.fillRect(sx, sy - k * 2, 5, 1);
        g.fillStyle = '#fff08a';
        g.fillRect(sx + 1, sy - k * 2, 1, 1);
      }
    }
    // gentle glints
    for (let i = 0; i < 5; i++) {
      if (Math.sin(t * 2.4 + i * 1.9) > 0.55) {
        const gx = Math.round(cx + (hash01(i * 3.9 + stage) - 0.5) * halfW * 1.6);
        const gy = Math.round(base - height * 0.25 - hash01(i * 5.1) * height * 0.65);
        g.fillStyle = '#ffffff';
        g.fillRect(gx, gy, 1, 1);
        g.fillRect(gx - 1, gy, 3, 1);
        g.fillRect(gx, gy - 1, 1, 3);
      }
    }
  }

  private buildingPos(id: BuildingId, spriteW: number): { x: number; baseY: number } {
    const L = this.layout;
    const slot = SLOTS[id];
    let x = L.cx + slot.side * slot.fx * L.halfSpan;
    if (slot.side < 0) x = Math.max(spriteW / 2 + 2, Math.min(L.cx - 10, x));
    else x = Math.min(L.W - spriteW / 2 - 2, Math.max(L.cx + 10, x));
    return { x: Math.round(x), baseY: Math.round(L.groundY + L.H * slot.dy) };
  }

  private drawBuildingLayer(g: CanvasRenderingContext2D, ids: BuildingId[], t: number): void {
    for (const id of ids) {
      if (!this.engine.derived.unlocked[id]) continue;
      const count = this.engine.state.buildings[id];
      if (count <= 0) continue;
      const spr = getBuildingCanvas(id);
      const pos = this.buildingPos(id, spr.width / 2); // halved because sprite is 2× larger
      let bob = 0;
      if (id === 'airship') bob = Math.round(Math.sin(t * 1.6 + 0.3) * 2);
      else if (id === 'moon') bob = Math.round(Math.sin(t * 1.25 + 1.4) * 1.4);
      else if (id === 'starport') bob = Math.round(Math.sin(t * 1.1 + 0.8) * 1.5);
      const dx = Math.round(pos.x - spr.width / 4); // half the original offset
      const dy = Math.round(pos.baseY - spr.height / 2) + bob; // half height
      // soft pixel shadow for grounded buildings
      if (!AIRBORNE.has(id)) {
        g.save();
        g.globalAlpha = 0.28;
        g.fillStyle = '#0b071d';
        const sw = Math.floor(spr.width / 2 * 0.44); // half the original shadow width
        g.fillRect(pos.x - sw, pos.baseY - 1, sw * 2, 2);
        g.fillRect(pos.x - sw + 3, pos.baseY + 1, sw * 2 - 6, 1);
        g.restore();
      }
      g.drawImage(spr, dx, dy, spr.width / 2, spr.height / 2);
      this.drawBuildingEffects(g, id, dx, dy, count, t);
      this.drawBadge(g, `x${badgeCount(count)}`, pos.x, Math.round(pos.baseY) + 3);
    }
  }

  private drawBuildingEffects(
    g: CanvasRenderingContext2D,
    id: BuildingId,
    dx: number,
    dy: number,
    count: number,
    t: number,
  ): void {
    const px = (lx: number, ly: number, ww = 1, hh = 1, color = '#fff', alpha = 1): void => {
      if (alpha <= 0) return;
      const prev = g.globalAlpha;
      g.globalAlpha = prev * alpha;
      g.fillStyle = color;
      g.fillRect(Math.round(dx + lx), Math.round(dy + ly), ww, hh);
      g.globalAlpha = prev;
    };
    if (id === 'forge') {
      // chimney smoke puffs
      for (let k = 0; k < 3; k++) {
        const p = (t * 0.55 + k * 0.33 + count * 0.11) % 1;
        const sx = 26 + Math.sin(p * 5 + k) * 3 - p * 4;
        const sy = -2 - p * 14;
        const s = p < 0.35 ? 2 : 1;
        px(sx, sy, s + 1, s, p < 0.5 ? '#c9bfdc' : '#8f86ab');
        px(sx - 1, sy + 1, s + 3, s, p < 0.5 ? '#b8afd0' : '#7a728f');
      }
      if (Math.sin(t * 6 + count) > 0.5) {
        px(31, 10, 1, 1, '#fff08a');
        px(32, 9, 1, 1, '#ffe36b');
      }
    } else if (id === 'alchemy') {
      for (let k = 0; k < 3; k++) {
        const p = (t * 0.4 + k * 0.3) % 1;
        const bx = 15 + Math.sin(p * 6 + k * 2) * 5 + k * 2;
        const by = -1 - p * 15;
        px(bx, by, 2, 2, k % 2 === 0 ? '#62e8f2' : '#a66bff');
        if (p > 0.35) px(bx + 2, by - 1, 1, 1, '#d8b4ff');
      }
    } else if (id === 'gnomes') {
      if (Math.sin(t * 5.5 + count * 0.7) > 0.45) {
        const sx = 3 + Math.round(Math.sin(t * 2.2) * 2) * 0.2;
        px(sx - 1, 4, 1, 3, '#fff08a');
        px(sx, 3, 3, 1, '#fff08a');
        px(sx + 1, 2, 1, 1, '#ffffff');
      }
    } else if (id === 'nest') {
      const pulse = 0.5 + 0.5 * Math.sin(t * 3 + 0.6);
      g.save();
      g.globalAlpha = 0.25 * pulse;
      g.fillStyle = '#ffe36b';
      g.fillRect(dx + 13, dy + 1, 8, 5);
      g.restore();
      if (pulse > 0.72) {
        px(8, 5, 1, 1, '#fff08a');
        px(26, 6, 1, 1, '#fff08a');
      }
    } else if (id === 'airship') {
      // spinning propeller pixels
      for (let k = 0; k < 6; k++) {
        const a = t * 12 + (k / 6) * Math.PI * 2;
        const pxX = 51 + Math.cos(a) * 1.8;
        const pxY = 32 + Math.sin(a) * 6.2;
        px(pxX, pxY, 2, 2, k % 2 === 0 ? '#fff3d6' : '#c9bfdc');
      }
      const drop = (t * 0.7) % 1;
      px(44 - drop * 8, 37 + drop * 8, 1, 2, '#ffc83d');
    } else if (id === 'volcano') {
      for (let k = 0; k < 3; k++) {
        const p = (t * 0.32 + k * 0.34 + 0.1) % 1;
        const sx = 23 + Math.sin(p * 5 + k * 2) * 5 - p * 9;
        const sy = 4 - p * 17;
        const s = p < 0.4 ? 3 : 2;
        px(sx, sy, s + 1, s, p < 0.5 ? '#8076a3' : '#5a5378');
        px(sx - 2, sy + 1, 2, 1, '#6e668c');
      }
      if (Math.sin(t * 4.2) > 0.55) px(21 + Math.round(Math.sin(t * 1.7) * 3), 10, 1, 1, '#fff08a');
    } else if (id === 'tax') {
      // golden coin trickle out of the booth
      for (let k = 0; k < 3; k++) {
        const p = (t * 0.6 + k * 0.33) % 1;
        px(8 - p * 6, 2 + Math.sin(p * Math.PI) * 3 + p * 5, 2, 2, '#ffc83d');
        px(8 - p * 6, 2 + Math.sin(p * Math.PI) * 3 + p * 5, 1, 1, '#fff08a');
      }
    } else if (id === 'moon') {
      const blink = Math.sin(t * 3 + 0.5) > 0.2;
      if (blink) {
        px(8, 6, 1, 3, '#fff08a');
        px(7, 7, 3, 1, '#fff08a');
      }
      if (Math.sin(t * 2.3 + 1.7) > 0.35) {
        px(29, 9, 1, 3, '#ffffff');
        px(28, 10, 3, 1, '#ffffff');
      }
    } else if (id === 'mill') {
      // sail glints and golden flour dust
      for (let k = 0; k < 2; k++) {
        const a = t * 1.8 + k * Math.PI;
        px(19 + Math.cos(a) * 9, 14 + Math.sin(a) * 9, 1, 1, '#fff08a');
      }
      const p = (t * 0.45 + count * 0.09) % 1;
      px(30 + Math.sin(p * 5) * 2 + p * 3, 27 - p * 8, p < 0.5 ? 2 : 1, p < 0.5 ? 2 : 1, '#fff3d6', 0.85);
      if (Math.sin(t * 2.4 + count) > 0.6) px(22, 22, 1, 1, '#ffe36b');
    } else if (id === 'library') {
      // glowing runes and drifting pages
      const tw = 0.5 + 0.5 * Math.sin(t * 2.6 + count * 0.3);
      px(10, 20, 1, 1, '#ffe36b', 0.4 + tw * 0.6);
      px(23, 18, 1, 1, '#ffe36b', 0.4 + (1 - tw) * 0.6);
      const p = (t * 0.28 + count * 0.07) % 1;
      px(15 + Math.sin(p * 7 + count) * 5 + p * 4, 10 - p * 10, 2, 2, '#fff3d6', 1 - p * 0.7);
      px(20 + Math.cos(p * 5) * 3 - p * 3, 12 - p * 9, 1, 2, '#ffe6a0', 1 - p * 0.7);
    } else if (id === 'observatory') {
      // starlight beam from the dome
      g.save();
      g.globalAlpha = 0.16 + 0.08 * Math.sin(t * 1.8 + count);
      g.fillStyle = '#9df7ff';
      g.fillRect(dx + 28, dy + 2, 14, 2);
      g.fillRect(dx + 36, dy - 1, 12, 2);
      g.restore();
      const tw = Math.sin(t * 3.1 + count * 0.6);
      if (tw > 0.1) px(31, 5, 1, 3, '#ffffff', 0.85);
      if (tw < -0.2) px(14, 12, 1, 1, '#9df7ff');
    } else if (id === 'clocktower') {
      // swinging pendulum and a clock glint
      const sw = Math.round(Math.sin(t * 2.2 + count * 0.2) * 4);
      px(17 + sw + 1, 31, 1, 4, '#c9a35a', 0.8);
      px(17 + sw, 35, 2, 2, '#ffe08a');
      const tick = 0.5 + 0.5 * Math.sin(t * 4);
      px(17, 16, 1, 1, '#ffe08a', 0.5 + tick * 0.5);
      px(23, 15, 1, 1, '#ffffff', 0.3 + tick * 0.5);
    } else if (id === 'starport') {
      // blinking beacon, thruster glow and drifting shuttle lights
      if (Math.sin(t * 4.2 + count * 0.4) > 0.1) {
        px(17, 1, 1, 2, '#ff7a8a');
        px(16, 2, 3, 1, '#ff7a8a');
      }
      const fl = 0.55 + 0.45 * Math.sin(t * 14 + count);
      g.save();
      g.globalAlpha = 0.35 + 0.3 * fl;
      g.fillStyle = '#ffb347';
      g.fillRect(dx + 10, dy + 37, 3, 2);
      g.fillRect(dx + 43, dy + 37, 3, 2);
      g.fillStyle = '#fff3c4';
      g.fillRect(dx + 11, dy + 37, 1, 2);
      g.fillRect(dx + 44, dy + 37, 1, 2);
      g.restore();
      const p = (t * 0.5 + count * 0.13) % 1;
      px(31 + Math.sin(p * 6) * 3, 6 - Math.sin(p * Math.PI) * 8, 2, 2, '#9df7ff', 1 - p * 0.6);
      px(26 + p * 22, 14 + Math.sin(p * 8 + count) * 2, 1, 1, '#ffe36b', 1 - p * 0.7);
    }
  }

  private drawBadge(g: CanvasRenderingContext2D, text: string, cx: number, y: number): void {
    const glyphs = [...text].map((ch) => ({ ch, rows: TINY_FONT[ch] ?? TINY_FONT.x }));
    const width = glyphs.length * 4 - 1;
    const left = cx - Math.floor(width / 2);
    g.fillStyle = 'rgba(13,8,30,0.86)';
    g.fillRect(left - 2, y, width + 4, 7);
    g.fillStyle = 'rgba(255,200,61,0.35)';
    g.fillRect(left - 2, y, width + 4, 1);
    for (let i = 0; i < glyphs.length; i++) {
      const gl = glyphs[i];
      g.fillStyle = TINY_COLORS[gl.ch] ?? '#ffe6a0';
      for (let ry = 0; ry < gl.rows.length; ry++) {
        const row = gl.rows[ry];
        for (let rx = 0; rx < row.length; rx++) {
          if (row[rx] === '1') g.fillRect(left + i * 4 + rx, y + 1 + ry, 1, 1);
        }
      }
    }
  }

  private drawDragonShadow(g: CanvasRenderingContext2D, L: Layout, stage: number): void {
    const widths = DRAGON_SHADOW_W;
    const w = Math.round(widths[Math.min(stage, widths.length - 1)] * clamp(L.W / 337, 0.68, 1.15));
    const cy = L.dragonBaseY + (HOVER_STAGES.has(stage) ? 6 : 1);
    g.save();
    g.globalAlpha = 0.34;
    g.fillStyle = '#0b071d';
    for (let dy = -2; dy <= 2; dy++) {
      const half = Math.round(w * Math.sqrt(1 - (dy * dy) / 9));
      g.fillRect(L.cx - half, cy + dy, half * 2, 1);
    }
    g.restore();
  }

  private drawDragon(g: CanvasRenderingContext2D, L: Layout, stage: number, t: number): void {
    const spr = getDragonCanvas(stage);
    const w = spr.width / 2; // halved because sprite is 2× larger
    const h = spr.height / 2;
    const kick = this.dragonKick;
    const bobAmp = DRAGON_BOB[Math.min(stage, DRAGON_BOB.length - 1)];
    const bob = Math.round(Math.sin(t * (HOVER_STAGES.has(stage) ? 1.5 : 2.2) + (stage === 0 ? 0.4 : 0)) * bobAmp);
    const hoverFloat = HOVER_STAGES.has(stage) ? Math.round(Math.sin(t * 1.05) * 1.5) - Math.max(3, Math.round(L.H * 0.018)) : 0;
    const pop = Math.round(Math.sin(kick * Math.PI) * -3);
    const jitter = kick > 0.45 ? Math.round(Math.sin(kick * 33) * 1.4) : 0;
    const x = L.cx - Math.floor(w / 2) + jitter;
    const y = L.dragonBaseY - h + bob + hoverFloat + pop;

    L.dragonRect.x = x;
    L.dragonRect.y = y;
    L.dragonRect.w = w;
    L.dragonRect.h = h;

    // hover brackets
    if (this.hover) this.drawBrackets(g, x, y, w, h, 3, '#fff3a8');

    g.drawImage(spr, x, y, w, h);

    // small idle crown glints / star twinkles for the last stages
    if (stage >= 4) {
      const tw = Math.sin(t * 3.2 + stage) > 0.2;
      if (tw) {
        const color = stage === 5 ? '#7af7e2' : stage === 6 ? '#9df7ff' : stage === 7 ? '#ffb3d1' : stage === 8 ? '#fff3c4' : stage === 9 ? '#ffe08a' : stage === 10 ? '#ffd23f' : '#fff29a';
        const gx = x + Math.round(w * (stage === 5 ? 0.64 : 0.62));
        const gy = y + (stage === 5 ? 6 : 3);
        this.drawPlus(g, gx, gy, color, 2);
      }
    }
    if (stage === 0) {
      // tiny snore bubble "z" for the sleeping egg
      const p = (t * 0.35) % 1;
      g.globalAlpha = (1 - p) * 0.9;
      this.drawTinyGlyph(g, 'Z', Math.round(x + w * 0.78 + p * 7), Math.round(y + h * 0.12 - p * 12), p < 0.5 ? 1 : 2, '#fff3d6');
      g.globalAlpha = 1;
    }
  }

  private drawBrackets(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, t: number, color: string): void {
    const len = 5 + t;
    const ox = 3 + t;
    const oy = 2 + t;
    g.fillStyle = 'rgba(13,8,30,0.65)';
    const pts: [number, number, number, number][] = [
      [x - ox - 1, y - oy - 1, len + 2, 2],
      [x - ox - 1, y - oy - 1, 2, len + 2],
      [x + w + ox - len - 1, y - oy - 1, len + 2, 2],
      [x + w + ox - 1, y - oy - 1, 2, len + 2],
      [x - ox - 1, y + h + oy - 1, len + 2, 2],
      [x - ox - 1, y + h + oy - len - 1, 2, len + 2],
      [x + w + ox - len - 1, y + h + oy - 1, len + 2, 2],
      [x + w + ox - 1, y + h + oy - len - 1, 2, len + 2],
    ];
    for (const [px, py, ww, hh] of pts) g.fillRect(Math.round(px), Math.round(py), ww, hh);
    g.fillStyle = color;
    const tips: [number, number, number, number][] = [
      [x - ox, y - oy, len, 1],
      [x - ox, y - oy, 1, len],
      [x + w + ox - len, y - oy, len, 1],
      [x + w + ox - 1, y - oy, 1, len],
      [x - ox, y + h + oy - 1, len, 1],
      [x - ox, y + h + oy - len, 1, len],
      [x + w + ox - len, y + h + oy - 1, len, 1],
      [x + w + ox - 1, y + h + oy - len, 1, len],
    ];
    for (const [px, py, ww, hh] of tips) g.fillRect(Math.round(px), Math.round(py), ww, hh);
  }

  private drawPlus(g: CanvasRenderingContext2D, x: number, y: number, color: string, size: number): void {
    g.fillStyle = 'rgba(13,8,30,0.7)';
    g.fillRect(x - size - 1, y - 1, size * 2 + 3, 3);
    g.fillRect(x - 1, y - size - 1, 3, size * 2 + 3);
    g.fillStyle = color;
    g.fillRect(x - size, y, size * 2 + 1, 1);
    g.fillRect(x, y - size, 1, size * 2 + 1);
  }

  private drawTinyGlyph(g: CanvasRenderingContext2D, ch: string, x: number, y: number, scale: number, color: string): void {
    const rows = TINY_FONT[ch] ?? TINY_FONT.x;
    g.fillStyle = color;
    for (let ry = 0; ry < rows.length; ry++) {
      for (let rx = 0; rx < rows[ry].length; rx++) {
        if (rows[ry][rx] === '1') g.fillRect(x + rx * scale, y + ry * scale, scale, scale);
      }
    }
  }

  /* ── particles and ambient ───────────────────────────────────────────── */

  private drawParticles(g: CanvasRenderingContext2D, t: number): void {
    // rings first (under coins)
    for (const p of this.particles) {
      if (p.kind !== 'ring') continue;
      const progress = 1 - p.life / p.maxLife;
      const radius = Math.max(4, p.size * progress);
      g.save();
      g.globalAlpha = (1 - progress) * 0.8;
      g.fillStyle = p.color;
      for (let a = 0; a < 16; a++) {
        const ang = (a / 16) * Math.PI * 2;
        const rx = Math.round(p.x + Math.cos(ang) * radius);
        const ry = Math.round(p.y + Math.sin(ang) * radius * 0.8);
        g.fillRect(rx, ry, 2, 2);
      }
      g.restore();
    }
    for (const p of this.particles) {
      if (p.kind === 'ring') continue;
      const fade = clamp(p.life / Math.min(0.35, p.maxLife), 0, 1);
      g.globalAlpha = fade;
      if (p.kind === 'coin') {
        const spin = Math.abs(Math.sin(t * 10 + p.phase));
        const halfW = spin > 0.68 ? 2 : spin > 0.25 ? 1 : 0;
        const x = Math.round(p.x);
        const y = Math.round(p.y);
        g.fillStyle = '#1b1229';
        g.fillRect(x - halfW - 1, y - 3, halfW * 2 + 3, 7);
        g.fillStyle = '#c47a1f';
        g.fillRect(x - halfW, y - 2, halfW * 2 + 1, 5);
        g.fillStyle = '#ffc83d';
        g.fillRect(x - halfW, y - 2, halfW * 2 + 1, 4);
        if (halfW > 0) {
          g.fillStyle = '#fff08a';
          g.fillRect(x - halfW + 0.2, y - 1, 1, 2);
        }
      } else if (p.kind === 'star') {
        const s = p.size;
        this.drawPlus(g, Math.round(p.x), Math.round(p.y), p.color, s + 1);
      } else if (p.kind === 'shard') {
        g.fillStyle = p.color;
        g.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      } else {
        g.fillStyle = p.color;
        g.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
        if (p.size >= 2) {
          g.fillStyle = 'rgba(255,255,255,0.55)';
          g.fillRect(Math.round(p.x), Math.round(p.y), 1, 1);
        }
      }
      g.globalAlpha = 1;
    }
  }

  private drawAmbient(g: CanvasRenderingContext2D, stage: number): void {
    const kind = this.ambientTheme.weather;
    for (const p of this.ambient) {
      const x = Math.round(p.x);
      const y = Math.round(p.y);
      if (kind === 'fireflies') {
        const glow = 0.5 + 0.5 * Math.sin(this.time * 2.2 + p.phase);
        g.save();
        g.globalAlpha = 0.16 + glow * 0.16;
        g.fillStyle = p.color;
        g.fillRect(x - 2, y - 2, 6, 6);
        g.globalAlpha = 0.55 + glow * 0.45;
        g.fillStyle = p.color;
        g.fillRect(x, y, 2, 2);
        g.fillStyle = '#ffffff';
        g.fillRect(x, y, 1, 1);
        g.restore();
      } else if (kind === 'stardust') {
        const tw = 0.35 + 0.65 * Math.abs(Math.sin(this.time * 1.6 + p.phase));
        g.save();
        g.globalAlpha = tw;
        if (p.size >= 2) this.drawPlus(g, x, y, p.color, 1);
        else {
          g.fillStyle = p.color;
          g.fillRect(x, y, 1, 1);
        }
        g.restore();
      } else if (kind === 'embers') {
        const flicker = 0.45 + 0.55 * Math.abs(Math.sin(this.time * 4 + p.phase));
        g.save();
        g.globalAlpha = flicker;
        g.fillStyle = p.color;
        g.fillRect(x, y, p.size, p.size);
        g.restore();
      } else {
        // petals, leaves, golden leaves
        g.save();
        g.globalAlpha = 0.9;
        g.fillStyle = p.color;
        g.fillRect(x, y, p.size + 1, p.size);
        if (p.size >= 2) {
          g.fillStyle = 'rgba(255,255,255,0.35)';
          g.fillRect(x, y, 1, 1);
        }
        g.restore();
      }
    }
    void stage;
  }

  private drawTutorialPointer(g: CanvasRenderingContext2D, t: number): void {
    if (this.engine.tutorialStep() !== 0) return;
    const r = this.layout.dragonRect;
    if (r.w <= 0) return;
    this.drawBrackets(g, r.x, r.y, r.w, r.h, 3, '#ffc83d');
    const px = Math.round(r.x + r.w / 2);
    const py = Math.round(r.y - 14 + Math.sin(t * 6) * 2.5);
    // chunky downward arrow
    for (let row = 0; row < 5; row++) {
      const half = 4 - row;
      g.fillStyle = 'rgba(13,8,30,0.9)';
      g.fillRect(px - half - 2, py + row * 2 - 1, (half + 1) * 2 + 4, 4);
    }
    for (let row = 0; row < 5; row++) {
      const half = 4 - row;
      g.fillStyle = row < 2 ? '#ffe36b' : '#ffc83d';
      g.fillRect(px - half, py + row * 2, (half + 1) * 2, 2);
    }
  }

  private drawFloaters(g: CanvasRenderingContext2D): void {
    const ctx = g;
    for (const f of this.floaters) {
      const p = 1 - f.life / f.maxLife;
      const alpha = f.life < 0.25 ? f.life / 0.25 : 1;
      const scale = f.crit ? 1 + 0.25 * Math.sin(Math.min(1, p * 3) * Math.PI) : 1;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = `700 ${Math.round(f.size * scale)}px "Pixelify Sans", "Trebuchet MS", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      const x = Math.round(f.x);
      const y = Math.round(f.y);
      ctx.lineWidth = f.crit ? 5 : 4;
      ctx.strokeStyle = '#160f2b';
      ctx.strokeText(f.text, x, y + 2);
      ctx.fillStyle = '#160f2b';
      ctx.fillText(f.text, x, y + 2);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, x, y);
      ctx.restore();
    }
  }
}

// Referenced so bundlers keep the list for future balance checks without
// importing unused data at runtime.
void BUILDINGS;
