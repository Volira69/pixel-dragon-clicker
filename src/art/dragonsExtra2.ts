import { ArtGrid, sparkle } from './grid';
import type { Point } from './grid';
import { orb, belly, drawWing } from './dragons';
import type { WingSpec } from './dragons';
import { makeCrystal, makeMythic, makeDivine } from './dragonsExtra';

/** Palettes for stages 9–10 (chrono, primordial). */
export const EXTRA_DRAGON_PALETTES_2: Record<string, string>[] = [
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

// ─────────────────────────────────────────────────────────────────────────────
// 9. Хранитель времён
// ─────────────────────────────────────────────────────────────────────────────
export function makeChrono(): string[] {
  const w = 130;
  const h = 124;
  const cx = 64.5;
  const g = new ArtGrid(w, h);

  // gear ring / clock face behind the dragon
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    const r = i % 5 === 0 ? 38 : 34;
    const px = cx + Math.cos(a) * r;
    const py = 68 + Math.sin(a) * r * 0.98;
    g.rect(px - 1.6, py - 1.6, 3.2, 3.2, i % 5 === 0 ? 'A' : 'a');
  }
  for (let i = 0; i < 96; i++) {
    const a = (i / 96) * Math.PI * 2;
    g.set(cx + Math.cos(a) * 29, 68 + Math.sin(a) * 28.4, i % 8 === 0 ? 'V' : 'a');
  }
  // clock hands sticking out behind the dragon
  g.line(cx, 68, cx + 34, 46, 'K', 3);
  g.line(cx, 68, cx + 34, 46, 'A', 1.6);
  g.line(cx, 68, cx - 16, 46, 'K', 2.4);
  g.line(cx, 68, cx - 16, 46, 'V', 1.2);

  // tail with a clock pendulum bob
  const tail: Point[] = [[cx + 15, 84], [cx + 33, 90], [cx + 47, 82], [cx + 48, 72]];
  g.curve(tail.map(([x, y]) => [x + 1.3, y + 1.3] as Point), 'D', 10);
  g.curve(tail, 'B', 6);
  g.curve(tail.map(([x, y]) => [x - 0.8, y - 1.6] as Point), 'L', 2);
  g.ell(cx + 49, 67.6, 6, 6, 'K');
  g.ell(cx + 48, 66.6, 5.2, 5.2, 'a');
  g.ell(cx + 48, 66.6, 4.4, 4.4, 'A');
  g.ell(cx + 48, 66.6, 3.4, 3.4, 'W');
  g.line(cx + 48, 66.6, cx + 48, 63.6, 'K', 1.4);
  g.line(cx + 48, 66.6, cx + 50.6, 68, 'K', 1.4);
  g.set(cx + 46.8, 65.2, 'Z');

  // wings
  const wing: WingSpec = {
    pts: [[-12, -9], [-28, -27], [-45, -44], [-53, -48], [-49, -33], [-55, -21], [-46, -24], [-49, 2], [-41, -5], [-40, 18], [-31, 6], [-24, 20], [-15, 8]],
    shoulder: [-12, -8],
    wrist: [-49, -46],
    tips: [[-54, -21], [-48, 1], [-40, 17], [-16, 8]],
    claw: [-54, -49],
  };
  drawWing(g, cx, 64, -1, wing, { arm: true, ribs: true });
  drawWing(g, cx, 64, 1, wing, { arm: true, ribs: true });

  // feet
  for (const s of [-1, 1] as const) {
    g.ell(cx + s * 12.4 + 1, 107.4, 8.2, 3.8, 'D');
    g.ell(cx + s * 12.4, 106.6, 7.6, 3.2, 'G');
    g.ell(cx + s * 12.4 - 1.1, 105.6, 4.4, 1.7, 'B');
    for (const dx of [-5.2, -1.8, 1.6, 5]) g.set(cx + s * 12.4 + dx, 108.8, 'V');
  }

  // body + hourglass markings
  orb(g, cx, 80, 20.4, 21);
  belly(g, cx, 84, 11.8, 15.4, [-0.08, 0.2, 0.5, 0.74]);
  g.poly([[cx - 5, 77], [cx + 5, 77], [cx, 84.4]], (_x, y) => (y > 81 ? 'A' : 'a'));
  g.poly([[cx - 5, 92], [cx + 5, 92], [cx, 85.6]], (_x, y) => (y < 89 ? 'A' : 'a'));
  g.set(cx - 1, 80, 'Z');
  g.set(cx - 1, 90, 'Z');

  // arms
  for (const s of [-1, 1] as const) {
    g.ell(cx + s * 18 + 1, 79.6, 5.8, 7.4, 'D');
    g.ell(cx + s * 18, 79, 5.4, 6.8, 'G');
    g.ell(cx + s * 18 - 1, 76.6, 2.8, 3.6, 'B');
    for (const dx of [-3, 0, 3]) g.set(cx + s * 18 + dx, 85.2, 'V');
    g.rect(cx + s * 18 - 3, 82, 6.4, 1.4, 'A');
  }

  // head
  g.ell(cx + 1.6, 53.4, 19.6, 16.8, 'D');
  orb(g, cx, 50.8, 18.2, 15, { lightK: 0.74, hiK: 0.3 });

  // bronze horns
  for (const s of [-1, 1] as const) {
    g.curve([[cx + s * 12, 38.4], [cx + s * 21, 26.6], [cx + s * 30, 17]], 'D', 6.6);
    g.curve([[cx + s * 12, 38], [cx + s * 21, 26], [cx + s * 30, 16.4]], 'V', 4.6);
    g.line(cx + s * 27, 20.4, cx + s * 30, 17.4, 'A', 2.2);
    g.curve([[cx + s * 20.6, 28], [cx + s * 28, 30], [cx + s * 35, 25]], 'D', 4);
    g.curve([[cx + s * 20.6, 27.6], [cx + s * 28, 29.6], [cx + s * 35, 24.6]], 'V', 2.2);
    g.ell(cx + s * 13, 37.4, 3.2, 2.6, 'a');
    g.ell(cx + s * 12.8, 37, 2.6, 2, 'A');
    g.set(cx + s * 12.2, 36.3, 'Z');
  }

  // clock-face third eye
  g.ell(cx, 38.4, 4.6, 4.6, 'K');
  g.ell(cx, 38.2, 3.8, 3.8, 'a');
  g.ell(cx, 38.2, 3, 3, 'W');
  g.line(cx, 38.2, cx, 36, 'K', 1.2);
  g.line(cx, 38.2, cx + 2, 39.2, 'K', 1.2);
  g.set(cx - 1.2, 36.8, 'Z');

  // snout
  g.ell(cx + 0.6, 59.4, 11.4, 7, 'D');
  g.ell(cx, 58.4, 10.6, 6.1, 'B');
  g.ell(cx - 1.7, 56.5, 7.6, 3.4, 'L');
  g.ell(cx + 3.4, 61.6, 4.2, 2, 'Y');

  // eyes
  for (const s of [-1, 1] as const) {
    g.line(cx + s * 12.6, 44, cx + s * 5.2, 45.4, 'D', 2);
    g.ell(cx + s * 7.6, 49.8, 4.4, 4.8, 'E');
    g.ell(cx + s * 7.6, 49.8, 3.8, 4.2, 'C');
    g.ell(cx + s * 7, 50.2, 1.6, 3.2, 'e');
    g.set(cx + s * 7.2 - 1.2, 48, 'T');
    g.set(cx + s * 7.2 - 1.2, 48.7, 'T');
    g.set(cx + s * 7 + 0.9, 52.6, 'M');
  }

  // nostrils, smile, fangs
  g.set(cx - 2.8, 59.2, 'D');
  g.set(cx + 2.8, 59.2, 'D');
  g.curve([[cx - 5.6, 61.5], [cx, 62.8], [cx + 6, 61.3]], 'D', 1);
  g.set(cx - 4.4, 62.4, 'W');
  g.set(cx + 4.8, 62.1, 'W');
  g.set(cx + 6.4, 60.4, 'W');

  // whiskers
  for (const s of [-1, 1] as const) {
    g.curve([[cx + s * 10, 59.8], [cx + s * 18.4, 58.8], [cx + s * 26, 62.2], [cx + s * 33, 56.4]], 'v', 2);
    g.curve([[cx + s * 10, 59.3], [cx + s * 18.4, 58.3], [cx + s * 26, 61.7], [cx + s * 33, 55.9]], 'A', 1);
    g.set(cx + s * 33, 55.4, 'Z');
  }

  // glints
  for (const [dx, dy, c] of [[-8, 54, 'T'], [-11, 56, 'M'], [8, 53, 'T'], [12, 54, 'A'], [-16, 68, 'H'], [14, 76, 'H'], [-8, 86, 'H'], [16, 67, 'A'], [-17, 79, 'T'], [8, 65, 'T']] as [number, number, string][]) {
    g.set(cx + dx, dy, c);
  }

  g.outline();

  // floating rune ticks
  sparkle(g, 4, 106, 1, 'C', 'T');
  sparkle(g, w - 5, 110, 1, 'Z', 'T');
  sparkle(g, 8, 30, 1, 'C', 'T');
  sparkle(g, w - 8, 36, 1, 'Z', 'T');
  g.rect(cx - 54, 96, 3, 3, 'C');
  g.rect(cx + 51, 98, 3, 3, 'V');
  g.set(cx - 53, 95, 'T');
  g.set(cx + 52, 97, 'T');
  return g.toRows();
}

// ─────────────────────────────────────────────────────────────────────────────
// 10. Первородный
// ─────────────────────────────────────────────────────────────────────────────
export function makePrimordial(): string[] {
  const w = 136;
  const h = 130;
  const cx = 67.5;
  const g = new ArtGrid(w, h);

  // eclipse ring behind everything
  g.ell(cx + 1, 45.4, 28, 28, 'K');
  g.ell(cx, 44.4, 27, 27, 'a');
  g.ell(cx, 44, 25.6, 25.6, 'A');
  g.ell(cx, 44, 21.6, 21.6, 'D');
  g.ell(cx, 44, 19, 19, 'K');
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + 0.4;
    g.set(cx + Math.cos(a) * 13, 44 + Math.sin(a) * 13, i % 2 === 0 ? 'Z' : 'T');
  }
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    g.line(cx + Math.cos(a) * 27, 44 + Math.sin(a) * 27, cx + Math.cos(a) * 31, 44 + Math.sin(a) * 31, i % 2 === 0 ? 'Z' : 'A', 1.6);
  }

  // great tail with a small sun at the tip
  const tail: Point[] = [[cx + 17, 92], [cx + 37, 99], [cx + 53, 90], [cx + 54, 78]];
  g.curve(tail.map(([x, y]) => [x + 1.4, y + 1.4] as Point), 'D', 11);
  g.curve(tail, 'B', 7);
  g.curve(tail.map(([x, y]) => [x - 0.8, y - 1.8] as Point), 'L', 2.4);
  g.curve(tail.map(([x, y]) => [x - 0.4, y + 1.2] as Point), 'A', 1.2);
  g.ell(cx + 55.4, 73.8, 6.6, 6.6, 'K');
  g.ell(cx + 54.6, 73, 5.8, 5.8, 'a');
  g.ell(cx + 54.6, 73, 5, 5, 'A');
  g.ell(cx + 54.6, 73, 3, 3, 'F');
  g.set(cx + 53.4, 71.4, 'Z');

  // upper wing pair
  const smallWing: WingSpec = {
    pts: [[-9, -5], [-22, -19], [-34, -29], [-39, -32], [-36, -20], [-39, -10], [-33, -12], [-34, 6], [-27, 0], [-25, 12], [-18, 6], [-13, 11]],
    shoulder: [-9, -5],
    wrist: [-36, -29],
    tips: [[-38, -10], [-32, 5], [-25, 11], [-13, 10]],
    claw: [-39, -33],
  };
  drawWing(g, cx, 56, -1, smallWing, { arm: true, ribs: true, stars: true, seed: 3 });
  drawWing(g, cx, 56, 1, smallWing, { arm: true, ribs: true, stars: true, seed: 13 });

  // main wings
  const wing: WingSpec = {
    pts: [[-13, -10], [-30, -29], [-48, -46], [-56, -50], [-52, -34], [-58, -22], [-49, -25], [-52, 2], [-44, -5], [-43, 19], [-33, 7], [-26, 21], [-16, 9]],
    shoulder: [-13, -8],
    wrist: [-52, -48],
    tips: [[-57, -22], [-51, 1], [-43, 18], [-17, 9]],
    claw: [-57, -51],
  };
  drawWing(g, cx, 68, -1, wing, { arm: true, ribs: true, stars: true, seed: 7 });
  drawWing(g, cx, 68, 1, wing, { arm: true, ribs: true, stars: true, seed: 21 });

  // feet
  for (const s of [-1, 1] as const) {
    g.ell(cx + s * 13.2 + 1, 114.4, 8.6, 4, 'D');
    g.ell(cx + s * 13.2, 113.6, 8, 3.4, 'G');
    g.ell(cx + s * 13.2 - 1.2, 112.4, 4.8, 1.8, 'B');
    for (const dx of [-5.6, -2, 1.8, 5.4]) g.set(cx + s * 13.2 + dx, 115.8, 'V');
    g.rect(cx + s * 13.2 - 4.6, 114.8, 9.2, 1, 'A');
  }

  // body + golden plates + core gem
  orb(g, cx, 85.6, 21.6, 22.4);
  belly(g, cx, 89.8, 12.6, 16.2, [-0.08, 0.18, 0.42, 0.65]);
  g.rect(cx - 7, 84, 14, 2.6, 'a');
  g.rect(cx - 6, 84, 12, 1.6, 'A');
  g.rect(cx - 5, 92, 10, 2.2, 'a');
  g.rect(cx - 4, 92, 8, 1.2, 'A');
  g.poly([[cx, 86], [cx + 4, 90], [cx, 94], [cx - 4, 90]], (x, y) => (y < 90 ? 'Z' : x > cx ? 'F' : 'A'));
  g.set(cx - 1.2, 87.6, 'W');

  // arms
  for (const s of [-1, 1] as const) {
    g.ell(cx + s * 19.4 + 1, 84.8, 6.2, 8, 'D');
    g.ell(cx + s * 19.4, 84.2, 5.8, 7.4, 'G');
    g.ell(cx + s * 19.4 - 1, 81.6, 3, 3.8, 'B');
    for (const dx of [-3.2, 0, 3.2]) g.set(cx + s * 19.4 + dx, 91, 'V');
    g.rect(cx + s * 19.4 - 3.4, 87.4, 7, 1.6, 'A');
    g.rect(cx + s * 19.4 - 3, 87.4, 6, 0.6, 'Z');
  }

  // head
  g.ell(cx + 1.8, 56.4, 20.8, 17.8, 'D');
  orb(g, cx, 53.6, 19.4, 16, { lightK: 0.76, hiK: 0.3 });

  // great golden horns
  for (const s of [-1, 1] as const) {
    g.curve([[cx + s * 12.6, 40.6], [cx + s * 22.6, 28], [cx + s * 32.6, 18]], 'D', 7.2);
    g.curve([[cx + s * 12.6, 40.2], [cx + s * 22.6, 27.4], [cx + s * 32.6, 17.4]], 'V', 5);
    g.line(cx + s * 29, 21.6, cx + s * 32.6, 18.4, 'A', 2.6);
    g.curve([[cx + s * 22, 30], [cx + s * 30, 32], [cx + s * 38, 26.6]], 'D', 4.4);
    g.curve([[cx + s * 22, 29.6], [cx + s * 30, 31.6], [cx + s * 38, 26.2]], 'V', 2.4);
    g.line(cx + s * 35.6, 27.4, cx + s * 38, 26.2, 'A', 2);
    g.ell(cx + s * 13.6, 39.6, 3.4, 2.8, 'a');
    g.ell(cx + s * 13.4, 39.2, 2.8, 2.2, 'A');
    g.set(cx + s * 12.8, 38.4, 'Z');
  }

  // crown of the first dragon
  g.poly([[cx - 9, 40], [cx - 6, 32], [cx - 2, 37], [cx, 30], [cx + 2, 37], [cx + 6, 32], [cx + 9, 40]], (_x, y) => (y < 36 ? 'Z' : 'A'));
  g.rect(cx - 9, 39.4, 18, 3, 'a');
  g.rect(cx - 8, 39.4, 16, 2, 'A');
  for (const [dx, dy] of [[-6, 32.4], [0, 30.4], [6, 32.4]] as [number, number][]) g.set(cx + dx, dy, 'W');
  g.ell(cx, 41, 2, 1.8, 'C');
  g.set(cx - 0.6, 40.2, 'T');

  // snout
  g.ell(cx + 0.6, 62.6, 12, 7.4, 'D');
  g.ell(cx, 61.6, 11.2, 6.4, 'B');
  g.ell(cx - 1.8, 59.6, 8, 3.6, 'L');
  g.ell(cx + 3.6, 65, 4.4, 2.1, 'Y');

  // eyes
  for (const s of [-1, 1] as const) {
    g.line(cx + s * 13.4, 46.4, cx + s * 5.6, 48, 'D', 2.2);
    g.ell(cx + s * 8, 52.6, 4.8, 5.2, 'E');
    g.ell(cx + s * 8, 52.6, 4.2, 4.6, 'C');
    g.ell(cx + s * 7.4, 53, 1.8, 3.4, 'e');
    g.set(cx + s * 7.6 - 1.4, 50.6, 'T');
    g.set(cx + s * 7.6 - 1.4, 51.4, 'T');
    g.set(cx + s * 7.4 + 1, 55.6, 'M');
  }

  // nostrils, fanged smile
  g.set(cx - 3, 62.4, 'D');
  g.set(cx + 3, 62.4, 'D');
  g.curve([[cx - 5.8, 64.9], [cx, 66.2], [cx + 6.2, 64.7]], 'D', 1);
  g.set(cx - 4.6, 65.8, 'W');
  g.set(cx + 5, 65.5, 'W');
  g.set(cx + 6.8, 63.6, 'W');

  // whiskers
  for (const s of [-1, 1] as const) {
    g.curve([[cx + s * 10.6, 63], [cx + s * 19.4, 62], [cx + s * 27.6, 65.4], [cx + s * 35, 59.2]], 'v', 2.2);
    g.curve([[cx + s * 10.6, 62.5], [cx + s * 19.4, 61.5], [cx + s * 27.6, 64.9], [cx + s * 35, 58.7]], 'A', 1.2);
    g.set(cx + s * 35, 58.2, 'Z');
  }

  // freckles
  for (const [dx, dy, c] of [[-9, 56, 'T'], [-12, 58, 'M'], [9, 55, 'T'], [12, 56, 'A'], [-17, 71, 'H'], [15, 80, 'H'], [-9, 92, 'H'], [17, 70, 'A'], [-18, 84, 'A'], [9, 68, 'T'], [-6, 77, 'Z'], [6, 74, 'Z']] as [number, number, string][]) {
    g.set(cx + dx, dy, c);
  }

  g.outline();

  // star orbs and sparkles
  sparkle(g, 4, 112, 1, 'C', 'T');
  sparkle(g, w - 5, 116, 1, 'Z', 'T');
  sparkle(g, 9, 24, 1, 'Z', 'W');
  sparkle(g, w - 9, 28, 1, 'Z', 'W');
  g.ell(cx - 56, 108, 2.4, 2.4, 'A');
  g.set(cx - 57, 107, 'T');
  g.ell(cx + 56, 110, 2.4, 2.4, 'F');
  g.set(cx + 55, 109, 'T');
  g.ell(cx, 4, 1.8, 1.8, 'Z');
  return g.toRows();
}

/** Order matches stages 6–10. */
export const EXTRA_DRAGON_GENERATORS: (() => string[])[] = [
  makeCrystal,
  makeMythic,
  makeDivine,
  makeChrono,
  makePrimordial,
];
