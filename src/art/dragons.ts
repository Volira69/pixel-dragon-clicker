import { ArtGrid, getMatrixCanvas, sparkle } from './grid';
import type { Point } from './grid';
import { EXTRA_DRAGON_PALETTES } from './dragonsExtra';
import { EXTRA_DRAGON_GENERATORS, EXTRA_DRAGON_PALETTES_2 } from './dragonsExtra2';

/**
 * Six hand-tuned palettes: every evolution changes the dragon's colours,
 * silhouette, size and mood. All sprites are built as pixel matrices below.
 */
const BASE_DRAGON_PALETTES: Record<string, string>[] = [
  {
    // 0 — egg
    K: '#22142e',
    B: '#8fdcb3',
    L: '#c7f5d7',
    H: '#f2ffe8',
    G: '#4fae8a',
    D: '#255f5c',
    A: '#ffcb3d',
    a: '#d98a2b',
    Z: '#fff3a8',
    R: '#ff8a7a',
    r: '#d6536b',
    P: '#ffc2a8',
    S: '#d6a35a',
    s: '#8d5c34',
    T: '#ffffff',
    E: '#ffffff',
    e: '#1b1326',
    I: '#ffb52e',
    C: '#7af7e2',
    M: '#ff73c8',
    V: '#fff1c9',
    v: '#c6a57a',
    W: '#fff6da',
    Y: '#ffe8b0',
    y: '#d8a66c',
  },
  {
    // 1 — hatchling
    K: '#1b1330',
    B: '#55cf8f',
    L: '#9af2b5',
    H: '#e0ffe0',
    G: '#2e9a6e',
    D: '#1b5a58',
    Y: '#ffe9a8',
    y: '#d9a765',
    W: '#fff8da',
    R: '#ff7b6b',
    r: '#c64a63',
    P: '#ffb08a',
    V: '#fff0c4',
    v: '#c7a06c',
    A: '#ffc83d',
    a: '#c47a1f',
    Z: '#fff3a8',
    E: '#fffdf2',
    e: '#1b1330',
    I: '#ffb52e',
    T: '#ffffff',
    C: '#7af7e2',
    M: '#ff73c8',
  },
  {
    // 2 — teen
    K: '#17122e',
    B: '#2fc08a',
    L: '#7ff0a8',
    H: '#d6ffd0',
    G: '#1d8a6a',
    D: '#124e4e',
    Y: '#ffe188',
    y: '#d49a4c',
    W: '#fff6c8',
    R: '#ff9a3d',
    r: '#cc5632',
    P: '#ffd36b',
    V: '#fff0c4',
    v: '#c7a06c',
    A: '#ffc83d',
    a: '#c47a1f',
    Z: '#fff3a8',
    E: '#fffdf2',
    e: '#17122e',
    I: '#ffb52e',
    T: '#ffffff',
    C: '#7af7e2',
    M: '#ff73c8',
  },
  {
    // 3 — adult
    K: '#160f2b',
    B: '#27b08b',
    L: '#6fe8b4',
    H: '#ccffe4',
    G: '#15766c',
    D: '#0c4550',
    Y: '#ffd166',
    y: '#cb8a3f',
    W: '#fff1bd',
    R: '#e24b89',
    r: '#952b72',
    P: '#ff8fbd',
    V: '#ffe8b0',
    v: '#b98a56',
    A: '#ffc83d',
    a: '#c47a1f',
    Z: '#fff3a8',
    E: '#fffdf2',
    e: '#160f2b',
    I: '#ffb52e',
    T: '#ffffff',
    C: '#7af7e2',
    M: '#ff73c8',
  },
  {
    // 4 — ancient
    K: '#130d25',
    B: '#6a3ca8',
    L: '#b072f5',
    H: '#f0b8ff',
    G: '#41246f',
    D: '#221443',
    Y: '#ffb347',
    y: '#b3652b',
    W: '#ffe08a',
    R: '#ff5a4e',
    r: '#a92455',
    P: '#ffb03b',
    V: '#ffe6a8',
    v: '#b38146',
    A: '#ffd23f',
    a: '#c47a1f',
    Z: '#fff29a',
    E: '#170f2b',
    e: '#130d25',
    I: '#ffd23f',
    T: '#fffbe6',
    C: '#7af7e2',
    M: '#ff73c8',
  },
  {
    // 5 — cosmic
    K: '#0b0824',
    B: '#3b4bd8',
    L: '#718cff',
    H: '#d2e2ff',
    G: '#24279a',
    D: '#131056',
    Y: '#ffca55',
    y: '#c47a1f',
    W: '#fff0b0',
    R: '#8b3dff',
    r: '#481da8',
    P: '#3de6e6',
    V: '#bff7ff',
    v: '#5d8fe0',
    A: '#ffd23f',
    a: '#c47a1f',
    Z: '#fff29a',
    E: '#62f6ff',
    e: '#0b0824',
    I: '#ff6ad5',
    T: '#ffffff',
    C: '#62f6ff',
    M: '#ff6ad5',
  },
  {
    // 6 — crystal
    K: '#12132e',
    B: '#2fb8cf',
    L: '#8ff2ff',
    H: '#e8ffff',
    G: '#16788e',
    D: '#0c4a63',
    Y: '#ffe9a8',
    y: '#c99a54',
    W: '#fff8e0',
    R: '#7a5cff',
    r: '#3a2a9e',
    P: '#b39bff',
    V: '#ffe8b0',
    v: '#b98a56',
    A: '#ffd23f',
    a: '#c47a1f',
    Z: '#fff29a',
    E: '#f2ffff',
    e: '#12132e',
    I: '#7af7e2',
    T: '#ffffff',
    C: '#7af7e2',
    M: '#ff8fd8',
  },
  {
    // 7 — mythic
    K: '#150a2b',
    B: '#9a3fc4',
    L: '#d77df2',
    H: '#ffe0ff',
    G: '#5d257f',
    D: '#33144d',
    Y: '#ffd98a',
    y: '#c48d4a',
    W: '#fff0c8',
    R: '#ff5d8f',
    r: '#a32660',
    P: '#ffb3d1',
    V: '#ffe9b0',
    v: '#c79a5c',
    A: '#ffcf3d',
    a: '#c47a1f',
    Z: '#fff29a',
    E: '#fff7e0',
    e: '#150a2b',
    I: '#ffb52e',
    T: '#ffffff',
    C: '#7af7e2',
    M: '#ff73c8',
  },
  {
    // 8 — divine
    K: '#1a1530',
    B: '#e8dcc0',
    L: '#fff6dd',
    H: '#ffffff',
    G: '#b8a47a',
    D: '#6f6248',
    Y: '#ffe2a0',
    y: '#d2a45c',
    W: '#fffbe8',
    R: '#6fb6ff',
    r: '#3a6bc4',
    P: '#b9dcff',
    V: '#ffe9b0',
    v: '#c79a5c',
    A: '#ffd23f',
    a: '#c47a1f',
    Z: '#fff8b0',
    E: '#fffdf0',
    e: '#1a1530',
    I: '#ffb52e',
    T: '#ffffff',
    C: '#fff29a',
    M: '#ffd23f',
  },
  {
    // 9 — chrono
    K: '#0d0a22',
    B: '#4a3f8f',
    L: '#7f72d6',
    H: '#d6ccff',
    G: '#2a2466',
    D: '#17133f',
    Y: '#e8b25c',
    y: '#a8743a',
    W: '#ffe6a8',
    R: '#2fa8b8',
    r: '#165c7a',
    P: '#6fe0e8',
    V: '#f0d08a',
    v: '#a67c3f',
    A: '#ffcf3d',
    a: '#b8761f',
    Z: '#fff29a',
    E: '#f2ffe8',
    e: '#0d0a22',
    I: '#7af7e2',
    T: '#ffffff',
    C: '#7af7e2',
    M: '#ff73c8',
  },
  {
    // 10 — primordial
    K: '#07051a',
    B: '#3a2b6b',
    L: '#6b54b8',
    H: '#d2beff',
    G: '#1f1642',
    D: '#100a28',
    Y: '#ffd27a',
    y: '#c48d4a',
    W: '#fff3c4',
    R: '#c73a8f',
    r: '#6b1a6e',
    P: '#ff9ad6',
    V: '#ffe9b0',
    v: '#c79a5c',
    A: '#ffd23f',
    a: '#c47a1f',
    Z: '#fff29a',
    E: '#fffbe6',
    e: '#07051a',
    I: '#ffb52e',
    T: '#ffffff',
    C: '#ffd23f',
    M: '#ff6ad5',
  },
];

export const DRAGON_PALETTES: Record<string, string>[] = [
  ...BASE_DRAGON_PALETTES,
  ...EXTRA_DRAGON_PALETTES,
  ...EXTRA_DRAGON_PALETTES_2,
];

interface OrbOpts {
  shadow?: string;
  base?: string;
  light?: string;
  hi?: string;
  lightK?: number;
  hiK?: number;
}

/** Shaded pixel ball with a light source at the top-left. */
export function orb(g: ArtGrid, cx: number, cy: number, rx: number, ry: number, o: OrbOpts = {}): void {
  const shadow = o.shadow ?? 'D';
  const base = o.base ?? 'B';
  const light = o.light ?? 'L';
  const hi = o.hi ?? 'H';
  const lightK = o.lightK ?? 0.7;
  const hiK = o.hiK ?? 0.34;
  g.ell(cx + 0.9, cy + 1.3, rx, ry, shadow);
  g.ell(cx, cy, rx - 0.35, ry - 0.35, base);
  g.ell(cx - rx * 0.16, cy - ry * 0.2, rx * lightK, ry * (lightK - 0.04), light);
  if (hi) g.ell(cx - rx * 0.3, cy - ry * 0.34, rx * hiK, ry * (hiK - 0.04), hi);
}

export function belly(g: ArtGrid, cx: number, cy: number, rx: number, ry: number, plates: number[]): void {
  g.ell(cx + 0.6, cy + 1.2, rx + 0.4, ry + 0.4, 'y');
  g.ell(cx, cy, rx, ry, 'Y');
  g.ell(cx - rx * 0.24, cy - ry * 0.3, rx * 0.52, ry * 0.4, 'W');
  for (const f of plates) {
    const yy = Math.round(cy + ry * f);
    const cyy = (yy - cy) / ry;
    if (Math.abs(cyy) >= 0.96) continue;
    const half = Math.floor(rx * Math.sqrt(1 - cyy * cyy));
    for (let x = Math.round(cx) - half + 2; x <= Math.round(cx) + half - 2; x++) {
      if (g.get(x, yy) !== '.' && g.get(x, yy) !== 'D') g.set(x, yy, 'y');
    }
  }
}

export interface WingSpec {
  pts: Point[];
  shoulder: Point;
  wrist: Point;
  tips: Point[];
  claw?: Point;
}

export interface WingOpts {
  arm?: boolean;
  ribs?: boolean;
  thinArm?: boolean;
  stars?: boolean;
  seed?: number;
}

/** A bat-like wing membrane with shading, an arm bone and finger ribs. */
export function drawWing(g: ArtGrid, cx: number, cy: number, side: 1 | -1, spec: WingSpec, o: WingOpts = {}): void {
  const at = (p: Point): Point => [cx + side * p[0], cy + p[1]];
  const poly = spec.pts.map(at);
  const maxDx = Math.max(...spec.pts.map((p) => Math.abs(p[0])), 1);
  const minY = Math.min(...spec.pts.map((p) => p[1]));
  const maxY = Math.max(...spec.pts.map((p) => p[1]), minY + 1);
  const seed = o.seed ?? 3;
  g.poly(poly, (x, y) => {
    const dx = Math.abs(x - cx) / maxDx;
    const dy = (y - cy - minY) / (maxY - minY);
    const v = dx * 0.55 + dy * 0.45;
    if (o.stars && (x * 7 + y * 13 + seed) % 23 === 0) return 'T';
    if (o.stars && (x * 5 + y * 11 + seed) % 31 === 0) return 'C';
    if (v > 0.82) return 'r';
    if (v < 0.3) return 'P';
    return 'R';
  });

  const shoulder = at(spec.shoulder);
  const wrist = at(spec.wrist);
  if (o.arm) {
    g.line(shoulder[0], shoulder[1], wrist[0], wrist[1], 'D', o.thinArm ? 2 : 3);
    g.line(shoulder[0], shoulder[1], wrist[0], wrist[1], 'G', o.thinArm ? 1 : 2);
    if (!o.thinArm) g.line(shoulder[0], shoulder[1], wrist[0], wrist[1], 'B', 1);
  }
  if (o.ribs) {
    for (const tipRel of spec.tips) {
      const tip = at(tipRel);
      if (!o.thinArm) g.line(wrist[0], wrist[1], tip[0], tip[1], 'D', 2);
      g.line(wrist[0], wrist[1], tip[0], tip[1], 'P', 1);
    }
    // a soft vein highlight halfway down the membrane
    g.line(wrist[0], wrist[1], cx + side * (spec.shoulder[0] + (spec.pts[0][0] - spec.shoulder[0]) * 0.5), cy + (spec.shoulder[1] + 6), 'P', 1);
  }
  if (spec.claw) {
    const c = at(spec.claw);
    g.ell(c[0], c[1], 1.5, 2.1, 'v');
    g.ell(c[0] - 0.2, c[1] - 0.3, 1.1, 1.6, 'V');
  }
}

export function spadeTail(g: ArtGrid, tipX: number, tipY: number, char: string, light: string, shadow = 'D'): void {
  g.ell(tipX + 0.8, tipY + 0.8, 3.1, 4, shadow);
  g.ell(tipX, tipY, 2.7, 3.6, char);
  g.ell(tipX - 0.7, tipY - 0.9, 1.1, 1.5, light);
}

// ─────────────────────────────────────────────────────────────────────────────
// 0. Яйцо
// ─────────────────────────────────────────────────────────────────────────────
function makeEgg(): string[] {
  const w = 34;
  const h = 40;
  const cx = 16.5;
  const g = new ArtGrid(w, h);

  // back half of the straw ring
  g.ell(cx, 34, 15, 3.6, 's');
  g.ell(cx, 32.6, 15, 2.8, 'S');

  // egg
  const ex = cx - 0.3;
  const ey = 19.6;
  g.ell(ex + 0.8, ey + 1.2, 10.6, 13, 'G');
  g.ell(ex, ey, 10.2, 12.6, 'B');
  g.ell(ex - 2.2, ey - 2.6, 6.6, 8.8, 'L');
  g.ell(ex - 3.8, ey - 5.2, 2.7, 4.2, 'H');

  // gold and coral scales
  const spot = (x: number, y: number, rx: number, ry: number, c: string, hi: string): void => {
    g.ell(x + 0.5, y + 0.6, rx + 0.2, ry + 0.2, c === 'A' ? 'a' : 'r');
    g.ell(x, y, rx, ry, c);
    g.ell(x - rx * 0.3, y - ry * 0.3, rx * 0.42, ry * 0.42, hi);
  };
  spot(ex - 4.8, ey + 4.2, 2.1, 2.8, 'A', 'Z');
  spot(ex + 4.2, ey - 3.4, 2.4, 2.2, 'A', 'Z');
  spot(ex + 4.0, ey + 7.0, 1.6, 1.9, 'A', 'Z');
  spot(ex - 1.4, ey - 9.4, 1.5, 1.6, 'A', 'Z');
  spot(ex - 6.4, ey - 1.2, 1.4, 1.8, 'R', 'P');
  spot(ex + 6.8, ey + 2.0, 1.2, 1.5, 'R', 'P');

  // cracks — somebody is awake in there
  g.curve([[ex - 1, ey - 5], [ex + 2, ey - 2], [ex - 1, ey + 1], [ex + 2, ey + 4]], 'D', 1);
  g.curve([[ex + 2, ey - 2], [ex + 5, ey - 4]], 'D', 1);
  g.curve([[ex - 1, ey + 1], [ex - 4, ey - 1]], 'D', 1);
  g.set(ex + 1, ey - 3, 'Z');

  // front half of the straw ring
  g.ell(cx, 34.6, 14.6, 3.2, 's');
  g.ell(cx, 33.7, 14.2, 2.3, 'S');
  for (const [dx, c] of [[-10, 'L'], [-5, 'L'], [2, 'L'], [8, 'L'], [-7, 's'], [5, 's']] as [number, string][]) {
    g.set(cx + dx, 33, c);
    g.set(cx + dx + 1, 34, c);
  }

  g.outline();
  return g.toRows();
}

// ─────────────────────────────────────────────────────────────────────────────
// 1. Дракончик в скорлупе
// ─────────────────────────────────────────────────────────────────────────────
function makeHatchling(): string[] {
  const w = 42;
  const h = 44;
  const cx = 20.5;
  const g = new ArtGrid(w, h);

  // tail
  g.curve([[cx + 6.5, 35], [cx + 14, 36.5], [cx + 18, 31], [cx + 16.8, 26.5]], 'D', 4);
  g.curve([[cx + 6.5, 34], [cx + 14, 35.5], [cx + 18, 30], [cx + 16.8, 26]], 'B', 2);
  g.set(cx + 14, 33, 'L');
  g.set(cx + 17, 30, 'L');
  spadeTail(g, cx + 16.8, 24.8, 'G', 'B');

  // tiny wings
  const wing: WingSpec = {
    pts: [[-6, -4], [-15, -8], [-18.5, -4], [-16, 3], [-12, 0], [-8, 5]],
    shoulder: [-6, -2],
    wrist: [-15.5, -7],
    tips: [[-16, 2], [-12, 0], [-8, 4.5]],
  };
  drawWing(g, cx, 23, -1, wing, { ribs: true });
  drawWing(g, cx, 23, 1, wing, { ribs: true });

  // feet
  for (const s of [-1, 1] as const) {
    g.ell(cx + s * 6 + 0.8, 39.2, 4.4, 2.6, 'D');
    g.ell(cx + s * 6, 38.5, 4, 2.1, 'G');
    g.ell(cx + s * 6 - 0.8, 37.9, 2.2, 1.1, 'B');
    for (const dx of [-2.6, 0, 2.6]) g.set(cx + s * 6 + dx, 40, 'V');
  }

  // body + belly
  orb(g, cx, 30.2, 9.6, 9.4);
  belly(g, cx, 32, 5.5, 6.3, [0.42]);

  // arms
  for (const s of [-1, 1] as const) {
    g.ell(cx + s * 9.6 + 0.6, 30.6, 2.6, 3.4, 'D');
    g.ell(cx + s * 9.6, 30.2, 2.3, 3, 'G');
    g.ell(cx + s * 9.6 - 0.5, 29.4, 1.2, 1.5, 'B');
  }

  // head
  g.ell(cx + 1, 20, 12.2, 10, 'D');
  orb(g, cx, 18.3, 11.4, 9.5, { lightK: 0.72, hiK: 0.32 });

  // snout
  g.ell(cx + 0.3, 24, 5.9, 3.5, 'D');
  g.ell(cx, 23.2, 5.5, 3, 'B');
  g.ell(cx - 0.9, 22.2, 3.5, 1.7, 'L');

  // cheeks
  for (const s of [-1, 1] as const) {
    g.ell(cx + s * 8.5, 21.7, 1.9, 1.25, 'r');
    g.ell(cx + s * 8.5, 21.5, 1.5, 0.9, 'R');
  }

  // big shiny eyes
  for (const s of [-1, 1] as const) {
    g.ell(cx + s * 4.7, 18.2, 3.1, 3.6, 'D');
    g.ell(cx + s * 4.7, 18.1, 2.8, 3.2, 'E');
    g.ell(cx + s * 4.4, 18.6, 1.65, 2.3, 'e');
    g.ell(cx + s * 4.4, 20.1, 1, 0.8, 'I');
    g.set(cx + s * 4.2 - 0.8, 17.3, 'T');
    g.set(cx + s * 4.2 - 0.8, 17.8, 'T');
  }

  // nostrils + smile
  g.set(cx - 1.4, 23.3, 'D');
  g.set(cx + 1.4, 23.3, 'D');
  g.curve([[cx - 2, 25], [cx, 26], [cx + 2, 25]], 'D', 1);
  g.set(cx - 2.5, 24.5, 'T');

  // eggshell cap, cracked in a zigzag
  const shell = new ArtGrid(w, h);
  shell.ell(cx, 9.6, 7.8, 4.9, 'w');
  shell.ell(cx - 0.4, 9, 7.2, 4.3, 'W');
  shell.ell(cx - 2.2, 7.4, 3, 1.7, 'T');
  for (let x = 0; x < w; x++) {
    const cutY = 10 + (x % 4 === 0 || x % 4 === 1 ? 2 : 1) + (x === Math.floor(cx) || x === Math.floor(cx) + 1 ? 1 : 0);
    for (let y = cutY + 1; y < h; y++) shell.set(x, y, '.');
  }
  g.copyFrom(shell);

  g.outline();
  return g.toRows();
}

// ─────────────────────────────────────────────────────────────────────────────
// 2. Подросток
// ─────────────────────────────────────────────────────────────────────────────
function makeTeen(): string[] {
  const w = 54;
  const h = 56;
  const cx = 26.5;
  const g = new ArtGrid(w, h);

  // tail with a cheeky spade tip
  const tail: Point[] = [[cx + 7, 45], [cx + 15, 49], [cx + 21, 45], [cx + 21.5, 40]];
  g.curve(tail.map(([x, y]) => [x + 0.8, y + 0.8] as Point), 'D', 5);
  g.curve(tail, 'B', 3);
  g.line(cx + 10, 46, cx + 16, 47.5, 'L', 1);
  spadeTail(g, cx + 21.5, 37.8, 'G', 'B');

  // wings
  const wing: WingSpec = {
    pts: [[-8, -5], [-19, -17], [-25, -14], [-24, -3], [-22, 2], [-23, 11], [-18, 6], [-15, 14], [-11, 8], [-7, 10]],
    shoulder: [-8, -4],
    wrist: [-23.5, -14],
    tips: [[-23.5, -3], [-22.5, 10], [-15, 13]],
    claw: [-24.8, -15.5],
  };
  drawWing(g, cx, 31, -1, wing, { arm: true, ribs: true, thinArm: true });
  drawWing(g, cx, 31, 1, wing, { arm: true, ribs: true, thinArm: true });

  // feet with little claws
  for (const s of [-1, 1] as const) {
    g.ell(cx + s * 6.4 + 0.8, 50.2, 5.1, 2.9, 'D');
    g.ell(cx + s * 6.4, 49.5, 4.6, 2.4, 'G');
    g.ell(cx + s * 6.4 - 0.8, 48.7, 2.7, 1.3, 'B');
    for (const dx of [-3, 0, 3]) g.set(cx + s * 6.4 + dx, 51, 'V');
  }

  // body + belly with plate lines
  orb(g, cx, 37.2, 11.4, 12.8);
  belly(g, cx, 39.6, 6.4, 8.6, [-0.02, 0.3, 0.6]);

  // arms
  for (const s of [-1, 1] as const) {
    g.ell(cx + s * 10.8 + 0.7, 37.5, 3.2, 4.4, 'D');
    g.ell(cx + s * 10.8, 37, 2.9, 4, 'G');
    g.ell(cx + s * 10.8 - 0.7, 35.8, 1.5, 2.1, 'B');
    for (const dy of [-1, 1.5]) g.set(cx + s * 12.2, 40.2 + dy, 'V');
  }

  // head
  g.ell(cx + 1, 25, 13.4, 11.5, 'D');
  orb(g, cx, 23.2, 12.2, 10.2, { lightK: 0.72, hiK: 0.33 });

  // horns
  for (const s of [-1, 1] as const) {
    g.curve([[cx + s * 8, 15], [cx + s * 13, 10], [cx + s * 15.5, 5]], 'D', 4);
    g.curve([[cx + s * 8, 14.5], [cx + s * 13, 9.5], [cx + s * 15.5, 4.5]], 'V', 2);
    g.set(cx + s * 14.5, 7, 'W');
  }

  // snout
  g.ell(cx + 0.4, 28.8, 7.2, 4.3, 'D');
  g.ell(cx, 27.9, 6.8, 3.7, 'B');
  g.ell(cx - 1.1, 26.8, 4.5, 2.1, 'L');

  // cheek fins
  for (const s of [-1, 1] as const) {
    const pts: Point[] = [[cx + s * 11, 22], [cx + s * 17, 23], [cx + s * 12.5, 27], [cx + s * 15, 30], [cx + s * 10.5, 28]];
    g.poly(pts, (_x, y) => (y > 26 ? 'r' : 'R'));
    g.set(cx + s * 13, 24, 'P');
  }

  // eyes with a confident brow
  for (const s of [-1, 1] as const) {
    g.line(cx + s * 8, 20.2, cx + s * 3, 21.2, 'D', 2);
    g.ell(cx + s * 4.9, 23.4, 2.9, 3.3, 'D');
    g.ell(cx + s * 4.9, 23.2, 2.6, 3, 'E');
    g.ell(cx + s * 4.5, 23.5, 1.45, 2.35, 'e');
    g.set(cx + s * 4.2 - 0.6, 22.1, 'T');
    g.set(cx + s * 4.4, 25.2, 'I');
  }

  // nostrils, smirk, fang
  g.set(cx - 1.9, 28.6, 'D');
  g.set(cx + 1.9, 28.6, 'D');
  g.curve([[cx - 2.5, 30.7], [cx, 31.6], [cx + 5.2, 30.4]], 'D', 1);
  g.set(cx + 3.4, 31.4, 'V');

  // little forehead scales
  for (const [dx, dy] of [[-1, -6], [1, -4], [-2, -3], [3, -7]] as [number, number][]) {
    g.set(cx + dx, 23 + dy, 'H');
  }

  g.outline();
  return g.toRows();
}

// ─────────────────────────────────────────────────────────────────────────────
// 3. Взрослый
// ─────────────────────────────────────────────────────────────────────────────
function makeAdult(): string[] {
  const w = 70;
  const h = 70;
  const cx = 34.5;
  const g = new ArtGrid(w, h);

  // tail
  const tail: Point[] = [[cx + 10, 57], [cx + 21, 62], [cx + 29, 56], [cx + 28, 48]];
  g.curve(tail.map(([x, y]) => [x + 1, y + 1] as Point), 'D', 6);
  g.curve(tail, 'B', 4);
  g.curve(tail.map(([x, y]) => [x - 0.8, y - 0.8] as Point), 'L', 1);
  spadeTail(g, cx + 28, 45.3, 'G', 'B');

  // big spread wings
  const wing: WingSpec = {
    pts: [
      [-8, -8], [-20, -20], [-30, -27], [-35, -29], [-34, -17], [-37, -8],
      [-31, -11], [-33, 7], [-27, 1], [-23, 13], [-16, 5], [-10, 10],
    ],
    shoulder: [-8, -7],
    wrist: [-31, -26],
    tips: [[-35, -9], [-32, 6], [-23, 12], [-11, 9]],
    claw: [-36, -30.5],
  };
  drawWing(g, cx, 38, -1, wing, { arm: true, ribs: true });
  drawWing(g, cx, 38, 1, wing, { arm: true, ribs: true });

  // feet
  for (const s of [-1, 1] as const) {
    g.ell(cx + s * 8.4 + 0.9, 62.2, 6.2, 3.4, 'D');
    g.ell(cx + s * 8.4, 61.4, 5.8, 2.9, 'G');
    g.ell(cx + s * 8.4 - 1, 60.4, 3.4, 1.5, 'B');
    for (const dx of [-4, -1, 2, 4.6]) g.set(cx + s * 8.4 + dx, 63.6, 'V');
    for (const dx of [-3, 0, 3]) g.set(cx + s * 8.4 + dx, 63.2, 'v');
  }

  // body + plated belly
  orb(g, cx, 47, 14.6, 15.2);
  belly(g, cx, 50, 8.7, 11, [-0.04, 0.24, 0.5, 0.74]);

  // arms
  for (const s of [-1, 1] as const) {
    g.ell(cx + s * 12.6 + 0.8, 46.5, 4.2, 5.6, 'D');
    g.ell(cx + s * 12.6, 46, 3.8, 5.2, 'G');
    g.ell(cx + s * 12.6 - 0.8, 44.3, 2, 2.6, 'B');
    for (const dx of [-2, 0.2, 2.2]) g.set(cx + s * 12.6 + dx, 50.4, 'V');
  }

  // head
  g.ell(cx + 1.2, 30.2, 15.2, 13, 'D');
  orb(g, cx, 28.2, 14, 11.8, { lightK: 0.73, hiK: 0.32 });

  // horns: a big curved pair and a small secondary pair
  for (const s of [-1, 1] as const) {
    g.curve([[cx + s * 9, 19], [cx + s * 15, 12], [cx + s * 19, 5]], 'D', 5);
    g.curve([[cx + s * 9, 18.5], [cx + s * 15, 11.5], [cx + s * 19, 4.5]], 'V', 3);
    g.line(cx + s * 17, 8, cx + s * 18, 8.5, 'W', 1);
    g.curve([[cx + s * 13, 22], [cx + s * 17, 19], [cx + s * 21, 17]], 'D', 3);
    g.curve([[cx + s * 13, 21.5], [cx + s * 17, 18.5], [cx + s * 21, 16.5]], 'V', 1.5);
  }

  // snout
  g.ell(cx + 0.5, 35, 8.8, 5.2, 'D');
  g.ell(cx, 34, 8.2, 4.5, 'B');
  g.ell(cx - 1.3, 32.7, 5.6, 2.5, 'L');
  g.ell(cx + 2.8, 36.8, 3.2, 1.5, 'Y');

  // cheek frills
  for (const s of [-1, 1] as const) {
    const pts: Point[] = [
      [cx + s * 13, 26], [cx + s * 20.5, 27.5], [cx + s * 15.5, 31.5],
      [cx + s * 19, 35.5], [cx + s * 12.5, 33.5], [cx + s * 14.5, 37.5], [cx + s * 10, 33],
    ];
    g.poly(pts, (_x, y) => (y > 31 ? 'r' : 'R'));
    g.set(cx + s * 16, 29, 'P');
    g.set(cx + s * 16.8, 30, 'P');
  }

  // eyes
  for (const s of [-1, 1] as const) {
    g.line(cx + s * 9.4, 24.3, cx + s * 3.4, 25.7, 'D', 2);
    g.ell(cx + s * 5.4, 28.6, 3.4, 3.7, 'D');
    g.ell(cx + s * 5.4, 28.4, 3, 3.3, 'E');
    g.ell(cx + s * 4.9, 28.7, 1.7, 2.7, 'e');
    g.set(cx + s * 4.5 - 0.7, 27, 'T');
    g.set(cx + s * 4.5 - 0.7, 27.6, 'T');
    g.ell(cx + s * 4.8, 31.1, 0.9, 0.7, 'I');
  }

  // nostrils, mouth, fangs
  g.set(cx - 2.3, 34.8, 'D');
  g.set(cx + 2.3, 34.8, 'D');
  g.curve([[cx - 4.2, 37.2], [cx, 38.4], [cx + 4.8, 37.0]], 'D', 1);
  g.set(cx - 3.2, 38.1, 'V');
  g.set(cx + 3.8, 37.9, 'V');
  g.set(cx + 5.2, 36.2, 'V');

  // golden forehead scale
  g.ell(cx, 20.3, 1.5, 2.3, 'a');
  g.ell(cx, 20, 1.2, 1.9, 'A');
  g.set(cx, 19, 'Z');

  // scale glints
  for (const [dx, dy] of [[-9, 42], [8, 48], [-5, 54], [11, 41], [-11, 50]] as [number, number][]) {
    g.set(cx + dx, dy - 1, 'H');
  }

  g.outline();
  return g.toRows();
}

// ─────────────────────────────────────────────────────────────────────────────
// 4. Древний
// ─────────────────────────────────────────────────────────────────────────────
function makeAncient(): string[] {
  const w = 88;
  const h = 86;
  const cx = 43.5;
  const g = new ArtGrid(w, h);

  // tail with a golden spade
  const tail: Point[] = [[cx + 13, 60], [cx + 27, 66], [cx + 37, 58], [cx + 34, 48]];
  g.curve(tail.map(([x, y]) => [x + 1.2, y + 1.2] as Point), 'D', 7);
  g.curve(tail, 'B', 5);
  g.curve(tail.map(([x, y]) => [x - 1, y - 1.4] as Point), 'L', 1.5);
  spadeTail(g, cx + 34, 44.6, 'A', 'Z');
  g.set(cx + 32, 45, 'a');

  // giant ragged wings
  const wing: WingSpec = {
    pts: [
      [-10, -8], [-25, -22], [-37, -33], [-44, -37], [-43, -25], [-48, -14],
      [-41, -18], [-44, 5], [-37, -2], [-35, 14], [-27, 5], [-21, 15], [-14, 7],
    ],
    shoulder: [-10, -7],
    wrist: [-41, -34],
    tips: [[-47, -15], [-43, 4], [-35, 13], [-15, 7]],
    claw: [-45, -38.5],
  };
  drawWing(g, cx, 40, -1, wing, { arm: true, ribs: true });
  drawWing(g, cx, 40, 1, wing, { arm: true, ribs: true });

  // feet
  for (const s of [-1, 1] as const) {
    g.ell(cx + s * 10.4 + 1, 75.2, 7.4, 3.9, 'D');
    g.ell(cx + s * 10.4, 74.3, 6.9, 3.3, 'G');
    g.ell(cx + s * 10.4 - 1.2, 73.2, 4, 1.7, 'B');
    for (const dx of [-5, -1.6, 1.8, 5]) g.set(cx + s * 10.4 + dx, 76.8, 'V');
    for (const dx of [-3.4, 0.2, 3.4]) g.set(cx + s * 10.4 + dx, 76.4, 'v');
  }

  // body + plated belly
  orb(g, cx, 56.5, 17.2, 18.6);
  belly(g, cx, 60, 10.3, 13.6, [-0.06, 0.2, 0.45, 0.68]);

  // arms
  for (const s of [-1, 1] as const) {
    g.ell(cx + s * 15 + 1, 55.6, 5, 6.8, 'D');
    g.ell(cx + s * 15, 55, 4.6, 6.2, 'G');
    g.ell(cx + s * 15 - 1, 52.8, 2.4, 3.2, 'B');
    for (const dx of [-2.6, 0, 2.6]) g.set(cx + s * 15 + dx, 60.6, 'V');
  }

  // head
  g.ell(cx + 1.4, 36, 17, 14.4, 'D');
  orb(g, cx, 33.6, 15.6, 13, { lightK: 0.73, hiK: 0.31 });

  // crown (between the horns)
  g.rect(cx - 7.5, 22.5, 16, 4, 'a');
  g.rect(cx - 6.5, 22, 14, 3, 'A');
  for (const dx of [-6.2, 0, 6.2]) {
    g.ell(cx + dx, 20.6, 1.5, 2.5, 'A');
    g.set(cx + dx - 0.4, 19.4, 'Z');
  }
  g.ell(cx, 24, 1.8, 1.7, 'C');
  g.set(cx - 0.5, 23.3, 'T');

  // horns + side branches
  for (const s of [-1, 1] as const) {
    g.curve([[cx + s * 10.5, 23], [cx + s * 17.5, 14], [cx + s * 22.5, 6]], 'D', 6);
    g.curve([[cx + s * 10.5, 22.5], [cx + s * 17.5, 13.5], [cx + s * 22.5, 5.5]], 'V', 4);
    g.line(cx + s * 21, 9, cx + s * 22, 10, 'W', 2);
    g.curve([[cx + s * 16.5, 14.5], [cx + s * 22, 15.5], [cx + s * 26.5, 11]], 'D', 4);
    g.curve([[cx + s * 16.5, 14], [cx + s * 22, 15], [cx + s * 26.5, 10.5]], 'V', 2);
    g.ell(cx + s * 12, 21.5, 2.7, 2.2, 'a');
    g.ell(cx + s * 11.8, 21.2, 2.2, 1.7, 'A');
    g.set(cx + s * 11.2, 20.5, 'Z');
  }

  // snout
  g.ell(cx + 0.6, 41, 9.8, 6, 'D');
  g.ell(cx, 40, 9.2, 5.2, 'B');
  g.ell(cx - 1.5, 38.4, 6.4, 2.9, 'L');
  g.ell(cx + 3.2, 43, 3.6, 1.8, 'Y');

  // beard: three wise strands with golden beads
  for (const s of [-1, 1] as const) {
    g.poly([[cx + s * 7, 43], [cx + s * 2.5, 44.5], [cx + s * 5, 51], [cx + s * 8.5, 47.5]], (x, _y) => (x * s > cx * s ? 'v' : 'V'));
    g.ell(cx + s * 5.4, 52, 1.3, 1.4, 'A');
  }
  g.poly([[cx - 2.6, 45], [cx + 2.6, 45], [cx + 1.2, 51], [cx, 54.5], [cx - 1.2, 51]], (x, _y) => (x > cx ? 'v' : 'V'));
  g.ell(cx, 55, 1.5, 1.6, 'A');
  g.set(cx, 54.2, 'Z');

  // glowing eyes in dark sockets
  for (const s of [-1, 1] as const) {
    g.line(cx + s * 11, 28.2, cx + s * 4, 30, 'D', 2);
    g.ell(cx + s * 6.3, 33.2, 3.9, 4.1, 'E');
    g.ell(cx + s * 6.3, 33.4, 2.8, 3, 'C');
    g.ell(cx + s * 6.0, 33.8, 1.2, 2.3, 'e');
    g.set(cx + s * 6.2 - 0.9, 31.8, 'T');
    g.set(cx + s * 6.2 - 0.9, 32.4, 'T');
  }

  // nostrils + fanged smile
  g.set(cx - 2.5, 40.8, 'D');
  g.set(cx + 2.5, 40.8, 'D');
  g.curve([[cx - 5, 43], [cx, 44.4], [cx + 5.4, 42.9]], 'D', 1);
  g.set(cx - 4, 44, 'V');
  g.set(cx + 4.4, 43.7, 'V');

  // long golden whiskers
  for (const s of [-1, 1] as const) {
    g.curve([[cx + s * 9, 41], [cx + s * 16, 40], [cx + s * 22, 43], [cx + s * 27, 38]], 'a', 2);
    g.curve([[cx + s * 9, 40.5], [cx + s * 16, 39.5], [cx + s * 22, 42.5], [cx + s * 27, 37.5]], 'A', 1);
    g.set(cx + s * 27, 37, 'Z');
  }

  // extra scale glints
  for (const [dx, dy] of [[-12, 50], [10, 56], [-7, 64], [13, 49], [-13, 59], [8, 64]] as [number, number][]) {
    g.set(cx + dx, dy, 'H');
  }
  for (const [dx, dy] of [[-9, 53], [6, 46], [-4, 58]] as [number, number][]) {
    g.set(cx + dx, dy, 'A');
  }

  g.outline();

  // magical wing-tip sparks (after the outline, so they float freely)
  sparkle(g, 1, 3, 1, 'C', 'T');
  sparkle(g, w - 2, 3, 1, 'C', 'T');
  g.set(cx - 49 + 0.5, 30, 'C');
  g.set(cx + 49 - 0.5, 29, 'C');
  return g.toRows();
}

// ─────────────────────────────────────────────────────────────────────────────
// 5. Космический
// ─────────────────────────────────────────────────────────────────────────────
function makeCosmic(): string[] {
  const w = 106;
  const h = 100;
  const cx = 52.5;
  const g = new ArtGrid(w, h);

  // comet tail with a crystal star
  const tail: Point[] = [[cx + 14, 72], [cx + 30, 78], [cx + 43, 70], [cx + 44, 58]];
  g.curve(tail.map(([x, y]) => [x + 1.3, y + 1.3] as Point), 'D', 8);
  g.curve(tail, 'B', 5);
  g.curve(tail.map(([x, y]) => [x - 0.8, y - 1.4] as Point), 'L', 2);
  g.ell(cx + 44 + 0.8, 55 + 0.8, 4, 5, 'D');
  g.ell(cx + 44, 54.5, 3.5, 4.5, 'C');
  g.ell(cx + 43.4, 53.5, 1.5, 2.3, 'T');
  g.set(cx + 44, 50, 'T');
  g.set(cx + 41, 55, 'M');
  g.set(cx + 47, 54, 'M');

  // star wings
  const wing: WingSpec = {
    pts: [
      [-11, -9], [-27, -27], [-44, -42], [-52, -46], [-48, -31], [-54, -20],
      [-45, -23], [-49, 2], [-40, -5], [-39, 17], [-30, 6], [-23, 18], [-14, 8],
    ],
    shoulder: [-11, -8],
    wrist: [-48, -44],
    tips: [[-53, -20], [-48, 1], [-39, 16], [-15, 8]],
    claw: [-53, -47],
  };
  drawWing(g, cx, 54, -1, wing, { arm: true, ribs: true, stars: true, seed: 4 });
  drawWing(g, cx, 54, 1, wing, { arm: true, ribs: true, stars: true, seed: 14 });

  // floating feet
  for (const s of [-1, 1] as const) {
    g.ell(cx + s * 11.2 + 1, 90.2, 7.4, 3.5, 'D');
    g.ell(cx + s * 11.2, 89.4, 6.8, 2.9, 'G');
    g.ell(cx + s * 11.2 - 1.1, 88.4, 4, 1.5, 'B');
    for (const dx of [-4.6, -1.5, 1.6, 4.6]) g.set(cx + s * 11.2 + dx, 91.4, 'C');
  }

  // galaxy belly body
  orb(g, cx, 64.5, 18.4, 19.2);
  belly(g, cx, 68, 10.8, 14, [-0.08, 0.18, 0.42, 0.65]);
  // stars and a little spiral inside the belly
  for (const [dx, dy, c] of [[-4, -6, 'C'], [3, -7, 'T'], [-1, 1, 'T'], [5, 2, 'A'], [-5, 5, 'M'], [1, 9, 'T'], [6, 8, 'C']] as [number, number, string][]) {
    g.set(cx + dx, 68 + dy, c);
  }

  // arms
  for (const s of [-1, 1] as const) {
    g.ell(cx + s * 16 + 1, 63.6, 5.3, 6.8, 'D');
    g.ell(cx + s * 16, 63, 4.9, 6.2, 'G');
    g.ell(cx + s * 16 - 1, 60.8, 2.5, 3.2, 'B');
    for (const dx of [-2.8, 0, 2.8]) g.set(cx + s * 16 + dx, 68.6, 'C');
  }

  // floating halo behind the horns
  g.ell(cx + 0.8, 12.6, 16, 4.6, 'a');
  g.ell(cx, 12, 15.5, 4.3, 'A');
  g.ell(cx, 12, 12.6, 2.5, '.');
  for (const [dx, dy] of [[-12, 11.6], [-6, 9.5], [1, 8.7], [8, 9.7], [13, 11.8]] as [number, number][]) {
    g.set(cx + dx, dy, 'Z');
  }

  // head
  g.ell(cx + 1.5, 42.6, 18, 15.4, 'D');
  orb(g, cx, 40, 16.6, 13.8, { lightK: 0.74, hiK: 0.3 });

  // crystalline horns
  for (const s of [-1, 1] as const) {
    g.curve([[cx + s * 11, 29.5], [cx + s * 19, 19.5], [cx + s * 27, 11.5]], 'D', 6);
    g.curve([[cx + s * 11, 29], [cx + s * 19, 19], [cx + s * 27, 11]], 'V', 4);
    g.line(cx + s * 24, 14, cx + s * 26, 12, 'C', 2);
    g.line(cx + s * 25, 15, cx + s * 26, 16, 'C', 1);
    g.curve([[cx + s * 18.5, 21], [cx + s * 25, 23], [cx + s * 31, 19]], 'D', 4);
    g.curve([[cx + s * 18.5, 20.5], [cx + s * 25, 22.5], [cx + s * 31, 18.5]], 'V', 2);
    g.ell(cx + s * 12.5, 28, 2.9, 2.3, 'a');
    g.ell(cx + s * 12.3, 27.7, 2.4, 1.8, 'A');
    g.set(cx + s * 11.6, 27, 'Z');
  }

  // little golden tiara under the halo
  g.rect(cx - 6.5, 27.5, 14, 3, 'a');
  g.rect(cx - 5.5, 27, 12, 2.5, 'A');
  for (const dx of [-5.2, 0, 5.2]) {
    g.ell(cx + dx, 25.6, 1.2, 2, 'A');
  }
  g.ell(cx, 29, 1.7, 1.6, 'C');
  g.set(cx - 0.4, 28.3, 'T');

  // snout
  g.ell(cx + 0.6, 48.6, 10.3, 6.3, 'D');
  g.ell(cx, 47.6, 9.6, 5.4, 'B');
  g.ell(cx - 1.6, 45.9, 6.8, 3, 'L');
  g.ell(cx + 3.2, 50.6, 3.8, 1.8, 'Y');

  // third eye
  g.ell(cx, 34, 2.5, 3.2, 'D');
  g.ell(cx, 34, 1.7, 2.4, 'C');
  g.ell(cx, 34.2, 0.8, 1.6, 'e');
  g.set(cx - 0.6, 32.8, 'T');

  // main eyes — big, glowing, full of stars
  for (const s of [-1, 1] as const) {
    g.line(cx + s * 11.6, 35.2, cx + s * 4.6, 36.6, 'D', 2);
    g.ell(cx + s * 6.8, 40.6, 4.1, 4.5, 'E');
    g.ell(cx + s * 6.8, 40.6, 3.6, 4, 'C');
    g.ell(cx + s * 6.3, 41, 1.6, 3.1, 'e');
    g.set(cx + s * 6.5 - 1.1, 38.9, 'T');
    g.set(cx + s * 6.5 - 1.1, 39.6, 'T');
    g.set(cx + s * 6.3 + 0.8, 43.2, 'M');
  }

  // nostrils + smile + star fangs
  g.set(cx - 2.6, 48.4, 'D');
  g.set(cx + 2.6, 48.4, 'D');
  g.curve([[cx - 5.2, 50.7], [cx, 52], [cx + 5.6, 50.5]], 'D', 1);
  g.set(cx - 4.2, 51.6, 'C');
  g.set(cx + 4.6, 51.3, 'C');
  g.set(cx + 6, 49.6, 'C');

  // whiskers of starlight
  for (const s of [-1, 1] as const) {
    g.curve([[cx + s * 9.5, 49], [cx + s * 17, 48], [cx + s * 24, 51.5], [cx + s * 30, 46]], 'v', 2);
    g.curve([[cx + s * 9.5, 48.5], [cx + s * 17, 47.5], [cx + s * 24, 51], [cx + s * 30, 45.5]], 'C', 1);
    g.set(cx + s * 30, 45, 'T');
  }

  // galaxy freckles and scale glints
  for (const [dx, dy, c] of [
    [-8, 44, 'T'], [-10, 46, 'M'], [8, 45, 'T'], [10, 44, 'C'],
    [-14, 58, 'H'], [12, 65, 'H'], [-7, 74, 'H'], [14, 57, 'A'], [-15, 67, 'T'], [7, 55, 'T'],
  ] as [number, number, string][]) {
    g.set(cx + dx, dy, c);
  }

  g.outline();

  // floating star orbs and sparkles
  sparkle(g, 4, 90, 1, 'C', 'T');
  sparkle(g, w - 5, 96, 1, 'M', 'T');
  sparkle(g, 9, 20, 1, 'Z', 'T');
  sparkle(g, w - 8, 30, 1, 'C', 'T');
  g.ell(cx - 41, 88, 2, 2, 'C');
  g.set(cx - 42, 87, 'T');
  g.ell(cx + 41, 91, 2, 2, 'M');
  g.set(cx + 40, 90, 'T');

  return g.toRows();
}

const GENERATORS: (() => string[])[] = [
  makeEgg,
  makeHatchling,
  makeTeen,
  makeAdult,
  makeAncient,
  makeCosmic,
  ...EXTRA_DRAGON_GENERATORS,
];
const rowsCache: string[][] = [];

export const DRAGON_STAGE_COUNT = GENERATORS.length;

export function getDragonRows(stageIndex: number): string[] {
  const s = Math.max(0, Math.min(DRAGON_STAGE_COUNT - 1, Math.floor(stageIndex)));
  if (!rowsCache[s]) rowsCache[s] = GENERATORS[s]();
  return rowsCache[s];
}

export function getDragonCanvas(stageIndex: number): HTMLCanvasElement {
  const s = Math.max(0, Math.min(DRAGON_STAGE_COUNT - 1, Math.floor(stageIndex)));
  return getMatrixCanvas(`dragon-${s}`, getDragonRows(s), DRAGON_PALETTES[s], 2);
}
