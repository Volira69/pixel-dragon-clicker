import { ArtGrid, sparkle } from './grid';
import type { Point } from './grid';
import { orb, belly, drawWing } from './dragons';
import type { WingSpec } from './dragons';

/** Palettes for stages 6–8 (crystal, mythic, divine). Stages 9–10 live in dragonsExtra2. */
export const EXTRA_DRAGON_PALETTES: Record<string, string>[] = [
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
];

// ─────────────────────────────────────────────────────────────────────────────
// 6. Кристальный
// ─────────────────────────────────────────────────────────────────────────────
export function makeCrystal(): string[] {
  const w = 114;
  const h = 110;
  const cx = 56.5;
  const g = new ArtGrid(w, h);

  // tail with a crystal tip
  const tail: Point[] = [[cx + 14, 78], [cx + 30, 84], [cx + 43, 76], [cx + 44, 66]];
  g.curve(tail.map(([x, y]) => [x + 1.3, y + 1.3] as Point), 'D', 8);
  g.curve(tail, 'B', 5);
  g.curve(tail.map(([x, y]) => [x - 0.8, y - 1.4] as Point), 'L', 2);
  g.poly([[cx + 44, 58], [cx + 51, 66], [cx + 44, 74], [cx + 37, 66]], (x) => (x > cx + 44 ? 'B' : 'C'));
  g.line(cx + 44, 58, cx + 44, 74, 'T', 1.4);
  g.line(cx + 40, 64, cx + 48, 64, 'T', 1);
  g.set(cx + 42, 61, 'W');

  // wings
  const wing: WingSpec = {
    pts: [[-11, -9], [-26, -26], [-41, -40], [-48, -44], [-45, -30], [-50, -20], [-42, -22], [-45, 2], [-37, -4], [-36, 16], [-28, 6], [-22, 17], [-13, 8]],
    shoulder: [-11, -8],
    wrist: [-45, -42],
    tips: [[-49, -20], [-44, 1], [-36, 15], [-14, 8]],
    claw: [-49, -45],
  };
  drawWing(g, cx, 58, -1, wing, { arm: true, ribs: true });
  drawWing(g, cx, 58, 1, wing, { arm: true, ribs: true });

  // crystal shards on the shoulders
  for (const s of [-1, 1] as const) {
    const shards: Point[][] = [
      [[cx + s * 10, 56], [cx + s * 16, 42], [cx + s * 21, 57]],
      [[cx + s * 16, 58], [cx + s * 23, 49], [cx + s * 25, 62]],
      [[cx + s * 20, 62], [cx + s * 25, 57], [cx + s * 27, 67]],
    ];
    for (const pts of shards) {
      g.poly(pts, (x) => (x * s > cx * s ? 'B' : 'C'));
      g.line(pts[1][0], pts[1][1], (pts[0][0] + pts[2][0]) / 2, (pts[0][1] + pts[2][1]) / 2, 'T', 1);
    }
  }

  // feet
  for (const s of [-1, 1] as const) {
    g.ell(cx + s * 11.4 + 1, 97.2, 7.6, 3.6, 'D');
    g.ell(cx + s * 11.4, 96.4, 7, 3, 'G');
    g.ell(cx + s * 11.4 - 1.1, 95.4, 4.2, 1.6, 'B');
    for (const dx of [-4.8, -1.6, 1.6, 4.8]) g.set(cx + s * 11.4 + dx, 98.6, 'C');
  }

  // body with crystal facets on the belly
  orb(g, cx, 70, 18, 19);
  belly(g, cx, 73.6, 10.6, 14, [-0.08, 0.18, 0.42, 0.65]);
  for (const [dx, dy] of [[-4, -4], [3, -3], [-1, 3], [4, 5]] as [number, number][]) {
    g.poly(
      [[cx + dx, 73 + dy - 3], [cx + dx + 2.6, 73 + dy], [cx + dx, 73 + dy + 3], [cx + dx - 2.6, 73 + dy]],
      (_x, y) => (y > 73 + dy ? 'C' : 'T'),
    );
  }

  // arms
  for (const s of [-1, 1] as const) {
    g.ell(cx + s * 16 + 1, 69, 5.4, 7, 'D');
    g.ell(cx + s * 16, 68.4, 5, 6.4, 'G');
    g.ell(cx + s * 16 - 1, 66.2, 2.6, 3.4, 'B');
    for (const dx of [-2.8, 0, 2.8]) g.set(cx + s * 16 + dx, 74, 'C');
  }

  // head
  g.ell(cx + 1.5, 45, 18, 15.6, 'D');
  orb(g, cx, 42.6, 16.6, 13.8, { lightK: 0.74, hiK: 0.3 });

  // crystal horns
  for (const s of [-1, 1] as const) {
    g.poly([[cx + s * 8, 34], [cx + s * 13, 17], [cx + s * 21, 27], [cx + s * 16, 38]], (_x, y) => (y < 24 ? 'T' : 'C'));
    g.line(cx + s * 13, 18, cx + s * 14, 36, 'W', 1);
    g.set(cx + s * 17, 30, 'W');
    g.poly([[cx + s * 17, 38], [cx + s * 24, 30], [cx + s * 26, 41]], (_x, y) => (y < 34 ? 'T' : 'C'));
    g.line(cx + s * 24, 31, cx + s * 22, 40, 'D', 1);
  }

  // forehead gem
  g.poly([[cx, 28], [cx + 4.2, 34], [cx, 40], [cx - 4.2, 34]], (x) => (x > cx ? 'c' : 'C'));
  g.line(cx, 29, cx, 39, 'T', 1.2);
  g.line(cx - 3, 34, cx + 3, 34, 'T', 1);
  g.set(cx - 1, 32, 'W');

  // snout
  g.ell(cx + 0.6, 51.6, 10.4, 6.4, 'D');
  g.ell(cx, 50.6, 9.7, 5.5, 'B');
  g.ell(cx - 1.6, 48.9, 6.8, 3, 'L');
  g.ell(cx + 3.2, 53.6, 3.8, 1.8, 'Y');

  // eyes
  for (const s of [-1, 1] as const) {
    g.line(cx + s * 11.6, 38, cx + s * 4.6, 39.4, 'D', 2);
    g.ell(cx + s * 6.8, 43.6, 4.1, 4.5, 'E');
    g.ell(cx + s * 6.8, 43.6, 3.6, 4, 'C');
    g.ell(cx + s * 6.3, 44, 1.6, 3.1, 'e');
    g.set(cx + s * 6.5 - 1.1, 41.9, 'T');
    g.set(cx + s * 6.5 - 1.1, 42.6, 'T');
    g.set(cx + s * 6.3 + 0.8, 46.2, 'M');
  }

  // nostrils, smile, ice fangs
  g.set(cx - 2.6, 51.4, 'D');
  g.set(cx + 2.6, 51.4, 'D');
  g.curve([[cx - 5.2, 53.7], [cx, 55], [cx + 5.6, 53.5]], 'D', 1);
  g.set(cx - 4.2, 54.6, 'T');
  g.set(cx + 4.6, 54.3, 'T');
  g.set(cx + 6, 52.6, 'T');

  // frost whiskers
  for (const s of [-1, 1] as const) {
    g.curve([[cx + s * 9.5, 52], [cx + s * 17, 51], [cx + s * 24, 54.5], [cx + s * 30, 49]], 'v', 2);
    g.curve([[cx + s * 9.5, 51.5], [cx + s * 17, 50.5], [cx + s * 24, 54], [cx + s * 30, 48.5]], 'C', 1);
    g.set(cx + s * 30, 48, 'T');
  }

  // glints
  for (const [dx, dy, c] of [[-9, 46, 'T'], [-11, 48, 'M'], [8, 47, 'T'], [12, 64, 'H'], [-7, 76, 'H'], [9, 80, 'T'], [-14, 70, 'C'], [7, 60, 'A']] as [number, number, string][]) {
    g.set(cx + dx, dy, c);
  }

  g.outline();

  sparkle(g, 4, 96, 1, 'C', 'T');
  sparkle(g, w - 5, 100, 1, 'M', 'T');
  sparkle(g, 8, 22, 1, 'Z', 'T');
  sparkle(g, w - 8, 32, 1, 'C', 'T');
  g.ell(cx - 46, 96, 2, 2, 'C');
  g.set(cx - 47, 95, 'T');
  g.ell(cx + 46, 98, 2, 2, 'M');
  g.set(cx + 45, 97, 'T');
  return g.toRows();
}

// ─────────────────────────────────────────────────────────────────────────────
// 7. Мифический
// ─────────────────────────────────────────────────────────────────────────────
export function makeMythic(): string[] {
  const w = 120;
  const h = 114;
  const cx = 59.5;
  const g = new ArtGrid(w, h);

  // tail with a golden ring tip
  const tail: Point[] = [[cx + 15, 80], [cx + 32, 86], [cx + 45, 78], [cx + 46, 68]];
  g.curve(tail.map(([x, y]) => [x + 1.3, y + 1.3] as Point), 'D', 9);
  g.curve(tail, 'B', 6);
  g.curve(tail.map(([x, y]) => [x - 0.8, y - 1.4] as Point), 'L', 2);
  g.ell(cx + 46.8, 63.8, 5.4, 5.4, 'K');
  g.ell(cx + 46, 63, 4.4, 4.4, 'a');
  g.ell(cx + 46, 63, 3.6, 3.6, 'A');
  g.ell(cx + 46, 63, 1.7, 1.7, '.');
  g.set(cx + 44.4, 61.4, 'Z');

  // starry wings
  const wing: WingSpec = {
    pts: [[-11, -9], [-27, -27], [-43, -42], [-50, -46], [-47, -32], [-52, -21], [-44, -23], [-47, 1], [-39, -5], [-38, 16], [-29, 6], [-23, 18], [-14, 8]],
    shoulder: [-11, -8],
    wrist: [-47, -44],
    tips: [[-51, -21], [-46, 0], [-38, 15], [-15, 8]],
    claw: [-52, -47],
  };
  drawWing(g, cx, 60, -1, wing, { arm: true, ribs: true, stars: true, seed: 5 });
  drawWing(g, cx, 60, 1, wing, { arm: true, ribs: true, stars: true, seed: 17 });

  // feet
  for (const s of [-1, 1] as const) {
    g.ell(cx + s * 11.6 + 1, 100.2, 7.8, 3.6, 'D');
    g.ell(cx + s * 11.6, 99.4, 7.2, 3, 'G');
    g.ell(cx + s * 11.6 - 1.1, 98.4, 4.2, 1.6, 'B');
    for (const dx of [-4.8, -1.6, 1.6, 4.8]) g.set(cx + s * 11.6 + dx, 101.6, 'V');
  }

  // body
  orb(g, cx, 72.6, 19, 19.8);
  belly(g, cx, 76.4, 11, 14.4, [-0.08, 0.18, 0.42, 0.65]);
  for (const [dx, dy] of [[-3, -5], [3, 0], [-2, 5], [4, 8]] as [number, number][]) {
    g.ell(cx + dx, 76 + dy, 1.4, 1.8, 'A');
    g.set(cx + dx - 0.4, 76 + dy - 0.6, 'Z');
  }

  // arms
  for (const s of [-1, 1] as const) {
    g.ell(cx + s * 16.6 + 1, 71.6, 5.6, 7.2, 'D');
    g.ell(cx + s * 16.6, 71, 5.2, 6.6, 'G');
    g.ell(cx + s * 16.6 - 1, 68.6, 2.6, 3.4, 'B');
    for (const dx of [-2.8, 0, 2.8]) g.set(cx + s * 16.6 + dx, 76.8, 'V');
  }

  // head
  g.ell(cx + 1.6, 47, 18.6, 16, 'D');
  orb(g, cx, 44.4, 17.2, 14.2, { lightK: 0.74, hiK: 0.3 });

  // two pairs of horns with golden tips
  for (const s of [-1, 1] as const) {
    g.curve([[cx + s * 11, 33.4], [cx + s * 19, 22.6], [cx + s * 27, 14]], 'D', 6);
    g.curve([[cx + s * 11, 33], [cx + s * 19, 22], [cx + s * 27, 13.4]], 'V', 4);
    g.line(cx + s * 24, 17, cx + s * 27, 14.6, 'A', 2);
    g.curve([[cx + s * 18.6, 24], [cx + s * 25.4, 26], [cx + s * 32, 21.6]], 'D', 4);
    g.curve([[cx + s * 18.6, 23.6], [cx + s * 25.4, 25.6], [cx + s * 32, 21.2]], 'V', 2);
    g.line(cx + s * 30, 22.6, cx + s * 32, 21.4, 'A', 1.6);
  }

  // forehead diadem
  g.poly([[cx - 6, 36], [cx, 30], [cx + 6, 36], [cx, 33]], 'a');
  g.poly([[cx - 4.4, 35.4], [cx, 31.4], [cx + 4.4, 35.4], [cx, 33.4]], 'A');
  g.poly([[cx, 28.6], [cx + 2.4, 32], [cx, 35.4], [cx - 2.4, 32]], (x) => (x > cx ? 'M' : 'P'));
  g.set(cx - 0.8, 31, 'W');

  // snout
  g.ell(cx + 0.6, 54.4, 10.6, 6.6, 'D');
  g.ell(cx, 53.4, 9.9, 5.7, 'B');
  g.ell(cx - 1.6, 51.6, 7, 3.1, 'L');
  g.ell(cx + 3.2, 56.4, 3.9, 1.9, 'Y');

  // eyes
  for (const s of [-1, 1] as const) {
    g.line(cx + s * 11.8, 39.6, cx + s * 4.8, 41, 'D', 2);
    g.ell(cx + s * 7, 45.4, 4.2, 4.6, 'E');
    g.ell(cx + s * 7, 45.4, 3.6, 4, 'A');
    g.ell(cx + s * 6.4, 45.8, 1.5, 3.1, 'e');
    g.set(cx + s * 6.6 - 1.1, 43.6, 'T');
    g.set(cx + s * 6.6 - 1.1, 44.3, 'T');
    g.set(cx + s * 6.4 + 0.8, 48, 'M');
  }

  // nostrils, fanged smile
  g.set(cx - 2.7, 54.2, 'D');
  g.set(cx + 2.7, 54.2, 'D');
  g.curve([[cx - 5.2, 56.5], [cx, 57.8], [cx + 5.6, 56.3]], 'D', 1);
  g.set(cx - 4.2, 57.4, 'V');
  g.set(cx + 4.6, 57.1, 'V');
  g.set(cx + 6, 55.4, 'V');

  // whiskers
  for (const s of [-1, 1] as const) {
    g.curve([[cx + s * 9.6, 54.8], [cx + s * 17, 53.8], [cx + s * 24.4, 57.2], [cx + s * 31, 51.6]], 'v', 2);
    g.curve([[cx + s * 9.6, 54.3], [cx + s * 17, 53.3], [cx + s * 24.4, 56.7], [cx + s * 31, 51.1]], 'A', 1);
    g.set(cx + s * 31, 50.6, 'Z');
  }

  // freckles
  for (const [dx, dy, c] of [[-8, 48, 'T'], [-10, 50, 'M'], [8, 49, 'T'], [11, 48, 'A'], [-14, 62, 'H'], [12, 69, 'H'], [-7, 78, 'H'], [14, 61, 'A'], [-15, 72, 'T'], [7, 59, 'T']] as [number, number, string][]) {
    g.set(cx + dx, dy, c);
  }

  g.outline();

  // floating spirit flames
  const flame = (fx: number, fy: number, s: number): void => {
    g.ell(fx, fy, 2.4 * s, 3.2 * s, 'a');
    g.ell(fx, fy - 0.6, 1.8 * s, 2.6 * s, 'A');
    g.ell(fx, fy + 0.4, 1 * s, 1.4 * s, 'F');
    g.set(fx - 0.6, fy - 1.4 * s, 'Z');
  };
  flame(cx - 51, 34, 1.1);
  flame(cx + 51, 28, 1.2);
  flame(cx - 43, 9, 0.9);
  flame(cx + 42, 8, 1);
  sparkle(g, 4, 92, 1, 'M', 'T');
  sparkle(g, w - 5, 98, 1, 'Z', 'T');
  sparkle(g, 7, 24, 1, 'Z', 'T');
  return g.toRows();
}

// ─────────────────────────────────────────────────────────────────────────────
// 8. Божественный
// ─────────────────────────────────────────────────────────────────────────────
export function makeDivine(): string[] {
  const w = 126;
  const h = 120;
  const cx = 62.5;
  const g = new ArtGrid(w, h);

  // radiant halo behind the head
  g.ell(cx + 0.8, 32, 22, 22, 'a');
  g.ell(cx, 31, 21.4, 21.4, 'A');
  g.ell(cx, 31, 17.5, 17.5, '.');
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const r0 = i % 2 === 0 ? 23 : 22;
    const r1 = i % 2 === 0 ? 28 : 25;
    g.line(cx + Math.cos(a) * r0, 31 + Math.sin(a) * r0, cx + Math.cos(a) * r1, 31 + Math.sin(a) * r1, i % 2 === 0 ? 'Z' : 'A', 1.6);
  }

  // tail with a golden spade
  const tail: Point[] = [[cx + 15, 84], [cx + 32, 90], [cx + 46, 82], [cx + 47, 70]];
  g.curve(tail.map(([x, y]) => [x + 1.3, y + 1.3] as Point), 'D', 9);
  g.curve(tail, 'B', 6);
  g.curve(tail.map(([x, y]) => [x - 0.8, y - 1.4] as Point), 'L', 2);
  g.ell(cx + 47.8, 67.4, 4, 5, 'K');
  g.ell(cx + 47, 66.6, 3.4, 4.4, 'A');
  g.ell(cx + 46.4, 65.4, 1.4, 2.2, 'Z');

  // upper small wing pair
  const smallWing: WingSpec = {
    pts: [[-8, -5], [-20, -18], [-31, -27], [-36, -29], [-33, -18], [-36, -9], [-30, -11], [-31, 5], [-25, 0], [-23, 11], [-17, 5], [-12, 10]],
    shoulder: [-8, -5],
    wrist: [-33, -27],
    tips: [[-35, -9], [-30, 4], [-23, 10], [-12, 9]],
    claw: [-36, -30],
  };
  drawWing(g, cx, 54, -1, smallWing, { arm: true, ribs: true });
  drawWing(g, cx, 54, 1, smallWing, { arm: true, ribs: true });

  // main wings
  const wing: WingSpec = {
    pts: [[-12, -9], [-28, -27], [-45, -43], [-53, -47], [-49, -32], [-55, -21], [-46, -24], [-49, 2], [-41, -5], [-40, 17], [-31, 6], [-24, 19], [-15, 8]],
    shoulder: [-12, -8],
    wrist: [-49, -45],
    tips: [[-54, -21], [-48, 1], [-40, 16], [-16, 8]],
    claw: [-54, -48],
  };
  drawWing(g, cx, 64, -1, wing, { arm: true, ribs: true });
  drawWing(g, cx, 64, 1, wing, { arm: true, ribs: true });

  // floating feet
  for (const s of [-1, 1] as const) {
    g.ell(cx + s * 12 + 1, 106.2, 8, 3.7, 'D');
    g.ell(cx + s * 12, 105.4, 7.4, 3.1, 'G');
    g.ell(cx + s * 12 - 1.1, 104.4, 4.4, 1.6, 'B');
    for (const dx of [-5, -1.6, 1.8, 5]) g.set(cx + s * 12 + dx, 107.6, 'W');
  }

  // body
  orb(g, cx, 78, 19.8, 20.6);
  belly(g, cx, 82, 11.6, 15.2, [-0.08, 0.18, 0.42, 0.65]);

  // golden chest armour
  g.poly([[cx - 8, 70], [cx + 8, 70], [cx + 6, 79], [cx, 83], [cx - 6, 79]], (x, y) => (y < 72.5 ? 'Z' : x < cx - 2 ? 'A' : x > cx + 3 ? 'a' : 'A'));
  g.poly([[cx, 73], [cx + 3.4, 77], [cx, 81], [cx - 3.4, 77]], (x) => (x > cx ? 'C' : 'T'));
  g.set(cx - 1, 75.4, 'W');
  for (const dx of [-6.6, 6.6]) {
    g.ell(cx + dx, 72, 1.6, 1.6, 'A');
    g.set(cx + dx - 0.6, 71.4, 'Z');
  }

  // arms
  for (const s of [-1, 1] as const) {
    g.ell(cx + s * 17.4 + 1, 77, 5.8, 7.4, 'D');
    g.ell(cx + s * 17.4, 76.4, 5.4, 6.8, 'G');
    g.ell(cx + s * 17.4 - 1, 74, 2.8, 3.6, 'B');
    for (const dx of [-3, 0, 3]) g.set(cx + s * 17.4 + dx, 82.6, 'W');
    g.rect(cx + s * 17.4 - 3, 79.4, 6.4, 1.4, 'A');
  }

  // head
  g.ell(cx + 1.6, 52, 19.4, 16.6, 'D');
  orb(g, cx, 49.4, 18, 14.8, { lightK: 0.76, hiK: 0.32 });

  // golden horns
  for (const s of [-1, 1] as const) {
    g.curve([[cx + s * 11.6, 37], [cx + s * 20, 25], [cx + s * 28, 15]], 'D', 6.4);
    g.curve([[cx + s * 11.6, 36.6], [cx + s * 20, 24.4], [cx + s * 28, 14.4]], 'V', 4.4);
    g.line(cx + s * 25, 18.4, cx + s * 28, 15.4, 'A', 2.2);
    g.curve([[cx + s * 19.6, 26], [cx + s * 26.6, 28], [cx + s * 33.6, 23]], 'D', 4);
    g.curve([[cx + s * 19.6, 25.6], [cx + s * 26.6, 27.6], [cx + s * 33.6, 22.6]], 'V', 2.2);
    g.line(cx + s * 31.4, 24, cx + s * 33.6, 22.8, 'A', 1.8);
    g.ell(cx + s * 12.6, 36, 3, 2.4, 'a');
    g.ell(cx + s * 12.4, 35.7, 2.5, 1.9, 'A');
    g.set(cx + s * 11.8, 35, 'Z');
  }

  // tiara
  g.rect(cx - 6.5, 33.6, 14, 3.4, 'a');
  g.rect(cx - 5.5, 33, 12, 2.8, 'A');
  for (const dx of [-5.2, 0, 5.2]) {
    g.ell(cx + dx, 31.4, 1.3, 2.2, 'A');
    g.set(cx + dx - 0.4, 30.2, 'Z');
  }
  g.poly([[cx, 34], [cx + 2.4, 37.4], [cx, 40.8], [cx - 2.4, 37.4]], (x) => (x > cx ? 'C' : 'T'));
  g.set(cx - 0.8, 36.4, 'W');

  // snout
  g.ell(cx + 0.6, 57.6, 11.2, 6.9, 'D');
  g.ell(cx, 56.6, 10.4, 6, 'B');
  g.ell(cx - 1.7, 54.7, 7.4, 3.3, 'L');
  g.ell(cx + 3.4, 59.8, 4.1, 2, 'Y');

  // eyes
  for (const s of [-1, 1] as const) {
    g.line(cx + s * 12.4, 42.6, cx + s * 5, 44, 'D', 2);
    g.ell(cx + s * 7.4, 48.4, 4.4, 4.8, 'E');
    g.ell(cx + s * 7.4, 48.4, 3.8, 4.2, 'C');
    g.ell(cx + s * 6.8, 48.8, 1.6, 3.2, 'e');
    g.set(cx + s * 7 - 1.2, 46.6, 'T');
    g.set(cx + s * 7 - 1.2, 47.3, 'T');
    g.set(cx + s * 6.8 + 0.9, 51.2, 'M');
  }

  // nostrils, fanged smile
  g.set(cx - 2.8, 57.4, 'D');
  g.set(cx + 2.8, 57.4, 'D');
  g.curve([[cx - 5.6, 59.7], [cx, 61], [cx + 6, 59.5]], 'D', 1);
  g.set(cx - 4.4, 60.6, 'W');
  g.set(cx + 4.8, 60.3, 'W');
  g.set(cx + 6.4, 58.6, 'W');

  // whiskers
  for (const s of [-1, 1] as const) {
    g.curve([[cx + s * 10, 58], [cx + s * 18, 57], [cx + s * 25.6, 60.4], [cx + s * 32.4, 54.6]], 'v', 2);
    g.curve([[cx + s * 10, 57.5], [cx + s * 18, 56.5], [cx + s * 25.6, 59.9], [cx + s * 32.4, 54.1]], 'A', 1);
    g.set(cx + s * 32.4, 53.6, 'Z');
  }

  // glints
  for (const [dx, dy, c] of [[-8, 52, 'T'], [-11, 54, 'M'], [8, 51, 'T'], [12, 52, 'A'], [-15, 66, 'H'], [13, 74, 'H'], [-8, 84, 'H'], [15, 65, 'A'], [-16, 77, 'A'], [8, 63, 'T']] as [number, number, string][]) {
    g.set(cx + dx, dy, c);
  }

  g.outline();

  sparkle(g, 4, 104, 1, 'C', 'T');
  sparkle(g, w - 5, 108, 1, 'Z', 'T');
  sparkle(g, 9, 22, 1, 'Z', 'W');
  sparkle(g, w - 9, 26, 1, 'Z', 'W');
  g.ell(cx - 50, 100, 2, 2, 'A');
  g.set(cx - 51, 99, 'T');
  g.ell(cx + 50, 102, 2, 2, 'A');
  g.set(cx + 49, 101, 'T');
  return g.toRows();
}
