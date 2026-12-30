import type { BuildingId } from '../game/types';
import { ArtGrid, getMatrixCanvas, sparkle } from './grid';
import type { Point } from './grid';
import { PALETTE } from './palette';

function makeNest(): string[] {
  const w = 34;
  const h = 25;
  const cx = 16.5;
  const g = new ArtGrid(w, h);

  // inner rim and hole
  g.ell(cx + 0.8, 12.8, 15, 4, 's');
  g.ell(cx, 11.6, 14.6, 3.2, 'S');
  g.ell(cx, 12.2, 12.2, 2.4, 'b');

  // warm golden lamp-egg
  g.ell(cx + 0.7, 8.6, 5.2, 5.3, 'a');
  g.ell(cx, 7.8, 4.7, 4.9, 'A');
  g.ell(cx - 1.4, 6, 2.2, 2.3, 'Z');
  g.ell(cx + 1.4, 9.6, 2.2, 2.3, 'a');
  g.ell(cx + 0.9, 9.8, 1.7, 1.7, 'A');
  g.set(cx - 2, 5, 'W');

  // rays of cosy warmth
  for (const [dx, dy] of [[-8, 6], [8, 5], [-7, 3], [7, 2]] as [number, number][]) {
    g.set(cx + dx, dy + 2, 'Z');
    if (dx > 0) g.set(cx + dx + 1, dy + 2, 'F');
  }

  // woven front wall
  g.ell(cx + 0.6, 18, 15.2, 5.4, 's');
  g.ell(cx, 16.6, 14.6, 4.5, 'S');
  g.curve([[cx - 13, 15], [cx - 7, 17.8], [cx, 18.6], [cx + 7, 17.8], [cx + 13, 15]], 'b', 1);
  g.curve([[cx - 12, 18.5], [cx - 6, 20], [cx, 20.5], [cx + 6, 20], [cx + 12, 18.5]], 's', 1);
  for (const [dx, dy, c] of [
    [-10, 15.5, 'L'], [-5, 17, 'L'], [1, 17.6, 'L'], [6, 17, 'L'], [10, 15.5, 'L'],
    [-8, 19, 'S'], [-2, 20, 'S'], [4, 19.8, 'S'], [8, 18.8, 's'],
  ] as [number, number, string][]) {
    g.set(cx + dx, dy, c);
  }

  // golden coins resting on the rim
  g.ell(cx - 9, 14.3, 2.2, 1.5, 'a');
  g.ell(cx - 9, 14, 2, 1.2, 'A');
  g.set(cx - 9.4, 13.6, 'Z');
  g.ell(cx + 8.6, 14.6, 2, 1.4, 'a');
  g.ell(cx + 8.6, 14.3, 1.8, 1.1, 'A');
  g.set(cx + 8.2, 14, 'Z');

  g.outline();
  sparkle(g, 3, 4, 1, 'Z', 'T');
  sparkle(g, w - 4, 3, 1, 'F', 'Z');
  return g.toRows();
}

function makeGnomes(): string[] {
  const w = 42;
  const h = 31;
  const g = new ArtGrid(w, h);
  const baseY = 27.5;

  const gnome = (cx: number, tunic: string, tunicDark: string, hat: string, hatDark: string, hatLight: string): void => {
    // boots
    g.rect(cx - 5.5, baseY - 3.5, 4.5, 3.5, 'b');
    g.rect(cx + 1, baseY - 3.5, 4.5, 3.5, 'b');
    g.rect(cx - 5.5, baseY - 1.5, 4.5, 1.5, 'B');
    g.rect(cx + 1, baseY - 1.5, 4.5, 1.5, 'B');
    // tunic
    g.ell(cx, baseY - 6, 5.2, 5.4, tunicDark);
    g.ell(cx - 0.4, baseY - 6.2, 4.6, 4.8, tunic);
    g.ell(cx - 1.8, baseY - 7.5, 2, 2.2, 'M');
    g.rect(cx - 4.6, baseY - 5.2, 9.2, 1.8, 'b');
    g.rect(cx - 1, baseY - 5.2, 2, 1.8, 'A');
    g.set(cx - 0.5, baseY - 4.6, 'Z');
    // arms + hands
    g.rect(cx - 6.8, baseY - 7.5, 2.4, 4.2, tunicDark);
    g.rect(cx + 4.4, baseY - 7.5, 2.4, 4.2, tunicDark);
    g.ell(cx - 6, baseY - 3.2, 1.6, 1.6, 'y');
    g.ell(cx + 6, baseY - 3.2, 1.6, 1.6, 'y');
    g.set(cx - 6.6, baseY - 3.7, 'Y');
    g.set(cx + 5.4, baseY - 3.7, 'Y');
    // beard
    g.poly([[cx - 5.4, baseY - 8.4], [cx + 5.4, baseY - 8.4], [cx + 3.6, baseY - 4.2], [cx, baseY - 1], [cx - 3.6, baseY - 4.2]], (x) => (x > cx + 0.5 ? 'w' : 'W'));
    g.set(cx - 1.5, baseY - 6, 'w');
    g.set(cx + 1, baseY - 5.2, 'w');
    // face
    g.rect(cx - 4.4, baseY - 12.8, 9, 5.2, 'Y');
    g.rect(cx + 3, baseY - 12.8, 1.6, 5.2, 'y');
    g.set(cx - 2.2, baseY - 10.4, 'e');
    g.set(cx + 2.2, baseY - 10.4, 'e');
    g.set(cx - 2.8, baseY - 11, 'W');
    g.set(cx + 1.6, baseY - 11, 'W');
    // nose
    g.ell(cx, baseY - 9, 1.7, 1.5, 'y');
    g.ell(cx - 0.3, baseY - 9.3, 1.2, 1, 'Y');
    // hat
    g.poly([[cx, baseY - 25], [cx - 6.8, baseY - 14.2], [cx + 6.8, baseY - 14.2]], (x, _y) => (x > cx + 1.8 ? hatDark : hat));
    g.poly([[cx, baseY - 25], [cx - 4.4, baseY - 17.5], [cx - 1.2, baseY - 17.5]], hatLight);
    g.rect(cx - 7.2, baseY - 14.6, 14.4, 2.2, hatDark);
    g.rect(cx - 6.4, baseY - 14.6, 12.8, 1, hat);
  };

  gnome(15.2, 'c', 'N', 'R', 'r', 'O');
  gnome(29.2, 'P', 'p', 'O', 'a', 'F');

  // pickaxe in the left gnome's hand
  g.line(9.2, 23.2, 3.2, 8.2, 'b', 2.5);
  g.line(9.0, 23.0, 3.0, 8.0, 'L', 1);
  g.curve([[0.8, 12.6], [3.2, 8.2], [8.2, 6.2], [12.2, 7]], 'K', 4.5);
  g.curve([[1.2, 12.2], [3.6, 8.6], [8.2, 6.6], [11.8, 7.4]], 'w', 2.5);
  g.curve([[2.2, 10.8], [4.4, 8.4], [8, 7.3]], 'W', 1);
  g.ell(9.4, 23.2, 2, 2, 'y');
  g.set(8.8, 22.6, 'Y');

  // little gold heap by the right gnome
  g.ell(35.6, 25.6, 4.6, 3.4, 'a');
  g.ell(35.2, 24.7, 4.1, 2.8, 'A');
  g.ell(33.8, 23.6, 1.8, 1.3, 'Z');
  g.ell(37.6, 26, 2.2, 1.7, 'a');
  g.ell(37.3, 25.5, 1.8, 1.2, 'A');
  g.set(37, 25, 'Z');
  g.set(39.2, 23.2, 'Z');

  g.outline();
  return g.toRows();
}

function makeForge(): string[] {
  const w = 44;
  const h = 38;
  const g = new ArtGrid(w, h);

  // stone foundation
  g.rect(3, 32, 38, 4, 'd');
  g.rect(3, 32, 38, 1, 'D');

  // main furnace block
  g.rect(6, 16, 22, 16, 'D');
  g.rect(6, 16, 3, 16, 'w');
  g.rect(25, 16, 3, 16, 'd');
  // brick joints
  for (const [x, y] of [[10, 20], [16, 20], [21, 20], [12, 25], [19, 25], [23, 25], [9, 29], [16, 29], [22, 29], [18, 18]] as [number, number][]) {
    g.rect(x, y, 2, 1, 'd');
  }

  // hood roof
  g.poly([[1, 18], [17, 6], [33, 18]], (x, y) => {
    if (y > 15.5) return 'd';
    if (x < 13 + (y - 6) * 0.4) return 'w';
    return x > 20 ? 'd' : 'D';
  });
  g.line(2, 18, 32, 18, 'K', 2);
  g.line(7, 13, 14, 8, 'W', 1);

  // chimney
  g.rect(23, 3, 7, 13, 'D');
  g.rect(28, 3, 2, 13, 'd');
  g.rect(22, 2, 9, 3, 'w');
  g.rect(22, 4, 9, 1, 'D');
  // brick details on furnace body left column
  for (const y of [23, 27]) g.rect(7, y, 2, 1, 'D');

  // fire mouth: dark arch with cheerful flame
  g.ell(17, 24, 8, 8, 'K');
  g.ell(17, 24.3, 7, 7.2, 'E');
  g.rect(10, 24, 14, 8, 'K');
  g.rect(11, 24, 12, 8, 'E');
  g.ell(17, 30.2, 4.6, 3.8, 'O');
  g.ell(17, 31, 3.2, 3.2, 'F');
  g.ell(14.6, 27.2, 1.6, 3, 'O');
  g.ell(19.2, 27, 1.6, 3.4, 'O');
  g.ell(17, 26.2, 1.8, 3.6, 'F');
  g.ell(17, 28.6, 1.1, 2.2, 'W');
  g.set(14, 24.2, 'Z');
  g.set(20.6, 23.4, 'Z');
  g.set(17.2, 22.4, 'F');

  // hearth rim
  g.rect(9, 31, 16, 1, 'w');

  // anvil
  g.rect(30, 33, 11, 2, 'd');
  g.rect(33, 29, 5, 4, 'D');
  g.rect(34, 29, 1, 4, 'w');
  g.rect(30, 26, 11, 3, 'w');
  g.rect(31, 25, 9, 1, 'W');
  g.ell(41, 27.2, 2.3, 1.5, 'w');
  g.rect(31, 25, 1, 1, 'D');

  // golden ingots
  g.rect(4, 34, 5, 2, 'a');
  g.rect(5, 33, 4, 2, 'A');
  g.set(5, 33, 'Z');
  g.set(8, 33, 'Z');

  g.outline();
  sparkle(g, 36, 21, 1, 'Z', 'W');
  sparkle(g, 40, 23, 1, 'F', 'Z');
  g.set(32, 22, 'A');
  return g.toRows();
}

function makeAlchemy(): string[] {
  const w = 34;
  const h = 51;
  const g = new ArtGrid(w, h);

  // foundation
  g.rect(5, 45, 24, 4, 'd');
  g.rect(5, 45, 24, 1, 'D');

  // tower shaft
  g.rect(8, 22, 18, 23, 'D');
  g.rect(9, 22, 3, 23, 'w');
  g.rect(23, 22, 3, 23, 'd');
  for (const [x, y, ww] of [[12, 38, 2], [19, 38, 3], [13, 42, 2], [22, 42, 2], [12, 26, 2], [20, 26, 2], [16, 34, 2]] as [number, number, number][]) {
    g.rect(x, y, ww, 1, 'd');
  }

  // conical roof
  g.poly([[3, 23], [17, 6], [31, 23]], (x, y) => {
    if (x < 17 - (y - 6) * 0.15) return x < 9 ? 'V' : 'P';
    return x > 24 ? 'p' : (x + y * 2) % 13 === 0 ? 'P' : 'p';
  });
  g.rect(3, 22, 28, 2, 'p');
  g.rect(4, 22, 26, 1, 'P');
  g.rect(3, 23, 28, 1, 'K');
  // roof stars
  sparkle(g, 12, 14, 1, 'Z', 'T');
  sparkle(g, 21, 17, 1, 'F', 'Z');
  sparkle(g, 16, 11, 1, 'V', 'W');

  // golden orb on the tip
  g.ell(17.8, 5.2, 2.7, 2.7, 'a');
  g.ell(17, 4.5, 2.3, 2.3, 'A');
  g.set(16.3, 3.8, 'Z');
  g.set(18.6, 4.2, 'a');

  // little balcony ring
  g.rect(5, 34, 24, 3, 'b');
  g.rect(5, 34, 24, 1, 'B');
  for (const x of [7, 12, 21, 26]) g.rect(x, 37, 2, 2, 'b');

  // flask window
  g.ell(17.6, 29.2, 5.8, 6.2, 'K');
  g.ell(17, 28.8, 5, 5.4, 'C');
  g.ell(17, 31.2, 3.8, 2.9, 'G');
  g.ell(16.5, 30.6, 2.8, 1.9, 'M');
  g.ell(15.2, 28.2, 0.8, 0.8, 'Z');
  g.ell(19, 27.4, 1, 1, 'T');
  g.set(18.6, 29.6, 'Z');
  g.line(13.8, 27, 14.8, 25.4, 'W', 1);
  // neck + rim
  g.rect(15, 22, 4, 4, 'C');
  g.rect(15, 22, 1, 4, 'W');
  g.rect(13.5, 21, 7, 2, 'w');
  g.rect(14, 21, 6, 1, 'W');

  // arched door
  g.ell(17, 44.5, 4.6, 4.4, 'K');
  g.rect(12.5, 44, 9, 4, 'K');
  g.ell(17, 44.5, 3.7, 3.5, 'p');
  g.rect(13.3, 44, 7.4, 4, 'p');
  g.rect(14.2, 44, 1.4, 4, 'P');
  g.ell(18.6, 45.6, 0.9, 0.9, 'A');
  g.rect(10, 48, 14, 1, 'w');

  g.outline();

  // bubbles escaping into the sky
  sparkle(g, 27, 17, 1, 'C', 'T');
  g.set(29, 12, 'C');
  g.set(30, 11, 'M');
  g.set(4, 18, 'M');
  return g.toRows();
}

function makeAirship(): string[] {
  const w = 58;
  const h = 38;
  const g = new ArtGrid(w, h);

  // tail fin
  g.poly([[11, 14], [3, 10], [3, 22], [11, 20]], (_x, y) => (y > 17 ? 'a' : 'A'));
  g.line(4, 12, 4, 20, 'Z', 1);

  // balloon envelope
  g.ell(27.8, 14, 21, 11, 'r');
  g.ell(27, 12.8, 20.6, 10.4, 'R');
  g.ell(21.4, 8.8, 12, 5.3, 'P');
  // gold gores
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const c = g.get(x, y);
      if (c !== 'R' && c !== 'r' && c !== 'P') continue;
      const stripe = (((x - 27) % 9) + 9) % 9;
      if (stripe < 2) g.set(x, y, y < 10 && stripe === 0 ? 'Z' : 'A');
    }
  }
  // patch
  g.rect(33, 9, 6, 5, 'b');
  g.rect(34, 9, 4, 4, 'L');
  g.set(33, 9, 'K');
  g.set(38, 13, 'K');
  g.set(38, 9, 'K');
  g.set(33, 13, 'K');
  // little star on the bow
  sparkle(g, 45, 10, 1, 'Z', 'W');

  // ropes
  g.line(17, 21, 19.5, 28, 'L', 1.5);
  g.line(35, 21, 37, 28, 'b', 1.5);
  g.line(23, 22, 23.5, 28, 'L', 1);
  g.line(30, 22, 30.5, 28, 'L', 1);

  // gondola
  g.poly([[18, 29], [40, 29], [36, 35], [22, 35]], (x, y) => {
    if (x < 24 && y < 32) return 'L';
    if (x > 34) return 'b';
    return 'B';
  });
  g.rect(17, 27, 24, 2, 'A');
  g.rect(17, 27, 24, 1, 'Z');
  g.rect(21, 35, 17, 1, 'a');
  // windows
  for (const wx of [23, 28.5, 34]) {
    g.rect(wx, 30, 3.4, 3.2, 'E');
    g.rect(wx + 0.5, 30.4, 2.4, 2.4, 'C');
    g.set(wx + 0.7, 30.7, 'W');
    g.set(wx + 2.4, 32.4, 'T');
  }

  // propeller boom
  g.line(41, 32, 50, 32, 'w', 2.5);
  g.line(41, 31.4, 50, 31.4, 'W', 1);
  g.rect(50, 26, 2.2, 13, 'D');
  g.rect(50.4, 26, 1, 12, 'W');
  g.rect(49.6, 29, 3, 5, 'a');
  g.rect(50, 31, 2.2, 2.5, 'A');
  g.set(50.4, 31.4, 'Z');
  // strut from balloon to boom
  g.line(44, 18, 48, 31, 'L', 1.5);

  g.outline();
  return g.toRows();
}

function makeVolcano(): string[] {
  const w = 46;
  const h = 38;
  const g = new ArtGrid(w, h);

  // ash cloud at the back of the crater
  g.ell(12, 8, 5, 3, 'd');
  g.ell(17, 6, 4.5, 3, 'D');
  g.ell(22, 5, 5, 2.8, 'd');
  g.ell(27, 6.5, 4, 2.5, 'D');
  g.ell(33, 8, 4, 2.5, 'd');

  // basalt mound
  g.poly([[1, 35], [10, 19], [15, 11], [19, 9], [27, 9], [31, 11], [36, 19], [45, 35]], (x, y) => {
    if (x < 15.5) return 'D';
    if (x > 31) return 'd';
    return (x * 3 + y * 5) % 11 === 0 ? 'd' : 'D';
  });
  // lit left ridge
  g.poly([[2, 35], [11, 19], [15.5, 11.5], [17, 11], [14, 20], [11, 29], [9, 35]], (x, y) => (x < 8 + y * 0.25 ? 'w' : 'D'));
  g.line(11, 31, 15, 19, 'W', 1);
  g.line(7, 33, 9, 27, 'D', 1);
  // dark crags
  for (const [x, y, ww] of [[28, 21, 3], [32, 27, 3], [24, 29, 2], [36, 31, 3], [20, 24, 2]] as [number, number, number][]) {
    g.rect(x, y, ww, 1.5, 'K');
  }

  // crater rim + lava
  g.ell(23, 10.4, 8.2, 2.8, 'K');
  g.ell(23, 10.2, 7.2, 2.2, 'd');
  g.ell(23, 10.6, 5.6, 1.8, 'a');
  g.ell(23, 10.5, 4.4, 1.4, 'O');
  g.ell(23, 10.5, 2.6, 0.9, 'F');

  // lava streams
  const s1: Point[] = [[22, 12], [19.5, 18], [21, 25], [17.5, 34]];
  const s2: Point[] = [[25.5, 12.5], [29, 19], [26.5, 26], [30, 34]];
  for (const s of [s1, s2]) {
    g.curve(s, 'a', 4);
    g.curve(s, 'O', 2.4);
    g.curve(s.map(([x, y]) => [x - 0.3, y - 0.2] as Point), 'F', 1.2);
  }
  g.set(19, 21, 'Z');
  g.set(27, 24, 'Z');

  // ironic little grill on the flank
  g.rect(32.5, 30.5, 10, 3, 'K');
  g.rect(33, 31, 9, 2, 'd');
  g.rect(34, 30, 7, 1, 'O');
  g.set(35, 30, 'F');
  g.set(37, 30, 'R');
  g.set(39, 30, 'F');
  g.rect(34, 33.5, 1.5, 2.5, 'd');
  g.rect(39.5, 33.5, 1.5, 2.5, 'd');
  g.line(34.5, 29.5, 36.5, 25.5, 'w', 1.4);
  g.ell(36.8, 25, 1.5, 1.5, 'R');
  g.line(38.5, 29.5, 40.5, 25.5, 'w', 1.4);
  g.ell(40.8, 25, 1.5, 1.5, 'G');
  g.set(36, 24.6, 'F');
  g.set(41.4, 24.2, 'F');

  g.outline();
  return g.toRows();
}

function makeTax(): string[] {
  const w = 38;
  const h = 41;
  const g = new ArtGrid(w, h);

  // foundation
  g.rect(4, 35, 30, 4, 'd');
  g.rect(4, 35, 30, 1, 'D');

  // back wall / dark office
  g.rect(8, 18, 22, 17, 'E');

  // little inspector behind the counter
  g.ell(19.8, 25.2, 4.6, 4.6, 'p');
  g.ell(19.2, 24.6, 3.9, 3.9, 'P');
  g.ell(17.6, 23.2, 1.7, 1.7, 'V');
  g.rect(12, 28, 16, 2, 'b');

  // papers on the desk
  g.rect(11, 25.4, 6.2, 5, 'w');
  g.rect(11.4, 25.8, 5.4, 4.2, 'W');
  for (const y of [27, 28.4, 29.4]) g.rect(12.4, y, 3.6, 0.8, 'w');
  g.rect(22, 27.4, 5.4, 3, 'w');
  g.rect(22.4, 27.8, 4.6, 2.2, 'W');
  g.rect(23.2, 28.4, 3, 0.8, 'w');

  // inspector's face
  g.rect(17.2, 24.6, 1.7, 1.7, 'W');
  g.rect(22, 24.6, 1.7, 1.7, 'W');
  g.set(18, 25.2, 'e');
  g.set(22.8, 25.2, 'e');
  g.set(17.3, 24.7, 'Z');
  g.set(22.1, 24.7, 'Z');
  g.rect(19, 26.6, 2.4, 1.6, 'A');
  g.set(19.7, 27.4, 'a');

  // golden coins on the counter
  g.ell(26, 28.4, 2.4, 1.4, 'a');
  g.ell(25.7, 28, 2, 1.1, 'A');
  g.set(25.2, 27.6, 'Z');
  g.ell(27.4, 27.4, 2, 1.2, 'a');
  g.ell(27.2, 27.1, 1.7, 0.9, 'A');
  g.set(26.7, 26.8, 'Z');

  // columns
  g.rect(5.5, 18, 4, 17, 'w');
  g.rect(6.2, 18, 1.6, 17, 'W');
  g.rect(28.5, 18, 4, 17, 'w');
  g.rect(31, 18, 1.5, 17, 'D');
  g.rect(4.8, 17, 5.4, 2.2, 'D');
  g.rect(27.8, 17, 5.4, 2.2, 'D');

  // counter
  g.rect(4, 30, 30, 5, 'b');
  g.rect(4, 30, 30, 2.2, 'B');
  g.rect(4, 30, 30, 1, 'L');
  g.rect(6, 33.4, 26, 1, 'K');
  g.rect(11, 32, 16, 1.4, 'A');
  g.rect(12, 32, 14, 0.7, 'Z');

  // striped awning
  for (let i = 0; i < 6; i++) {
    const x = 3.5 + i * 5.2;
    const c = i % 2 === 0 ? 'R' : 'W';
    const cs = i % 2 === 0 ? 'r' : 'w';
    g.rect(x, 12.5, 5.2, 4.2, c);
    g.rect(x + 3.8, 12.5, 1.4, 4.2, cs);
    g.ell(x + 2.6, 16.8, 2.6, 1.6, c);
    g.set(x + 2.4, 18.2, c);
  }
  g.rect(3.5, 12.2, 31.2, 1.4, 'K');

  // golden pediment with the percent sign
  g.poly([[3, 12], [19, 4.5], [35, 12]], (x, _y) => (x < 19 ? (x < 9 ? 'Z' : 'A') : x > 29 ? 'a' : 'A'));
  g.line(4, 12, 18.5, 5, 'Z', 1);
  g.ell(19, 5, 2, 2, 'a');
  g.ell(19, 4.5, 1.6, 1.6, 'A');
  g.rect(11, 7.6, 16, 6.4, 'a');
  g.rect(12, 8.4, 14, 4.8, 'W');
  // percent
  for (const [x, y] of [[14.2, 9.2], [15.2, 9.2], [15.2, 10.2], [14.2, 10.2], [22.8, 11.4], [23.8, 11.4], [23.8, 12.4], [22.8, 12.4]] as [number, number][]) {
    g.set(x, y, 'R');
  }
  g.line(23.4, 9.4, 14.8, 12.4, 'R', 1.8);

  g.outline();
  return g.toRows();
}

function makeMoon(): string[] {
  const w = 44;
  const h = 42;
  const g = new ArtGrid(w, h);

  // stars behind
  for (const [x, y, s] of [[6, 7, 1], [40, 7, 1], [5, 24, 1], [37, 35, 1]] as [number, number, number][]) {
    sparkle(g, x, y, s, 'Z', 'W');
  }

  // crescent moon base
  const moon = new ArtGrid(w, h);
  moon.ell(16.5, 23.2, 15, 16, 'c');
  moon.ell(16, 22.6, 13.4, 14.4, 'C');
  moon.ell(11.5, 18, 6, 8, 'T');
  moon.ell(10, 16, 3.2, 3.8, 'W');
  moon.ell(25.5, 19.5, 12.6, 13.6, '.');
  g.copyFrom(moon);

  // flagpole + flag (behind the dome)
  g.rect(37.8, 5, 2, 17, 'w');
  g.rect(38, 5, 0.8, 17, 'W');
  g.ell(38.8, 4.2, 1.9, 1.9, 'a');
  g.ell(38.6, 4, 1.4, 1.4, 'A');
  g.poly([[37.4, 5.2], [30, 8], [37.4, 10.8]], (_x, y) => (y > 8 ? 'a' : 'A'));
  sparkle(g, 34, 8, 1, 'Z', 'W');

  // customs booth
  g.rect(20, 37, 21, 3, 'd');
  g.rect(20, 37, 21, 1, 'D');
  g.rect(22, 27, 17, 10, 'p');
  g.rect(22, 27, 2.2, 10, 'P');
  g.rect(36, 27, 3, 10, 'd');
  g.rect(21, 26, 19, 3, 'a');
  g.rect(21, 26, 19, 1.2, 'A');

  // observatory dome
  g.ell(30.5, 23.2, 9.2, 9.2, 'c');
  g.ell(30, 22.6, 8, 8, 'C');
  g.ell(27.6, 20.4, 4.2, 4.4, 'T');
  g.ell(26.6, 19.2, 1.8, 2, 'W');
  // dome ribs
  g.line(30.5, 15, 23, 25.5, 'c', 1.2);
  g.line(30.5, 15, 38, 25.5, 'c', 1.2);
  g.line(30.5, 15, 30.5, 25, 'c', 1);
  // rooftop seam
  g.rect(21, 26, 19, 3, 'a');
  g.rect(21, 26, 19, 1.2, 'A');
  // dome top star
  g.ell(30.5, 13.6, 2, 2, 'a');
  g.ell(30.5, 13.2, 1.5, 1.5, 'A');
  g.set(30, 12.7, 'Z');

  // round window with light
  g.ell(28.4, 31.4, 4.2, 4.2, 'K');
  g.ell(28.2, 31.2, 3.4, 3.4, 'E');
  g.ell(28, 31, 2.6, 2.6, 'C');
  g.set(27.2, 30.2, 'W');
  g.set(28.8, 32.3, 'T');
  g.rect(29.6, 28, 1.2, 6.4, 'K');

  // door + little suitcase
  g.rect(35, 31, 3, 6, 'E');
  g.rect(35, 31, 1, 6, 'P');
  g.set(36, 34, 'A');
  g.rect(22, 32, 4, 4, 'b');
  g.rect(22.6, 31.4, 2.8, 1, 'K');
  g.rect(22.6, 33, 2.8, 0.8, 'a');

  g.outline();
  return g.toRows();
}

function makeMill(): string[] {
  const w = 38;
  const h = 34;
  const g = new ArtGrid(w, h);
  const cx = 19;
  const hubX = 19;
  const hubY = 14;

  // little hill under the mill
  g.ell(cx + 0.8, 31.6, 14, 2.6, 'd');
  g.ell(cx, 30.8, 13, 2.2, 'g');

  // tapered wooden tower
  g.poly([[10, 31], [12.5, 18], [25.5, 18], [28, 31]], (x, y) => {
    if (x < 13.6) return 'L';
    if (x > 24.4) return 'b';
    return y % 4 < 1 ? 'b' : 'B';
  });
  // vertical plank lines
  for (const x of [15, 19, 23]) g.rect(x, 19, 0.8, 12, 'b');

  // red roof cap
  g.poly([[9.5, 18], [19, 9.5], [28.5, 18]], (x, y) => (x < 16 + (y - 9.5) * 0.25 ? 'R' : x > 22 ? 'r' : 'R'));
  g.rect(9.5, 17.6, 19, 1.6, 'b');
  g.rect(10, 17.6, 18, 0.6, 'L');

  // door + window
  g.ell(cx, 27.2, 2.6, 2.2, 'K');
  g.rect(16.4, 27, 5.2, 4, 'K');
  g.ell(cx, 27.2, 1.9, 1.5, 'b');
  g.rect(17.1, 27, 3.8, 4, 'b');
  g.set(19.6, 29.6, 'A');
  g.rect(21.6, 21.4, 2.4, 2.8, 'E');
  g.set(22.2, 22.6, 'F');

  // four sails around the hub
  const blades: [number, number][] = [[1, -1], [1, 1], [-1, 1], [-1, -1]];
  for (const [dx, dy] of blades) {
    g.line(hubX, hubY, hubX + dx * 10, hubY + dy * 10, 'K', 2.4);
    g.line(hubX, hubY, hubX + dx * 10, hubY + dy * 10, 'b', 1.2);
    for (let k = 4; k <= 9; k++) {
      for (let off = 1; off <= 3; off++) {
        const px = hubX + dx * k - dy * off;
        const py = hubY + dy * k + dx * off;
        g.set(px, py, off === 3 ? 'w' : k % 2 === 0 ? 'W' : 'S');
      }
    }
  }
  g.ell(hubX + 0.6, hubY + 0.7, 2.6, 2.6, 'K');
  g.ell(hubX, hubY, 2.2, 2.2, 'a');
  g.ell(hubX - 0.2, hubY - 0.3, 1.6, 1.6, 'A');
  g.set(hubX - 0.8, hubY - 0.8, 'Z');

  // sacks of golden flour
  g.ell(29.6, 29.4, 3.4, 3, 'b');
  g.ell(29.2, 28.8, 2.9, 2.5, 'L');
  g.ell(29, 28.2, 1.6, 1.2, 'W');
  g.set(30.6, 26.4, 'A');
  g.set(31.6, 30.6, 'A');
  g.set(8.6, 27.6, 'Z');

  g.outline();
  sparkle(g, 31, 11, 1, 'Z', 'W');
  return g.toRows();
}

function makeLibrary(): string[] {
  const w = 34;
  const h = 44;
  const g = new ArtGrid(w, h);

  // steps
  g.rect(3, 40, 28, 4, 'd');
  g.rect(3, 40, 28, 1, 'D');
  g.rect(5, 43, 24, 1, 'D');

  // walls
  g.rect(6, 24, 22, 16, 'w');
  g.rect(6, 24, 3, 16, 'W');
  g.rect(25, 24, 3, 16, 'D');
  for (const y of [28, 33, 37]) g.rect(9, y, 16, 1, 'D');

  // pilasters
  for (const x of [8.4, 24.6]) {
    g.rect(x, 24, 2, 16, 'W');
    g.rect(x + 1.3, 24, 0.7, 16, 'D');
    g.rect(x - 0.6, 23.4, 3.2, 1.4, 'w');
  }

  // tall glowing windows
  for (const wx of [11.6, 20.4]) {
    g.ell(wx, 29.6, 2.4, 2.6, 'K');
    g.rect(wx - 2.4, 29.6, 4.8, 6.4, 'K');
    g.ell(wx, 29.7, 1.7, 1.9, 'F');
    g.rect(wx - 1.7, 29.7, 3.4, 5.6, 'F');
    g.rect(wx - 0.4, 28.2, 0.8, 7, 'a');
    g.rect(wx - 1.7, 32, 3.4, 0.7, 'a');
    g.set(wx - 1, 29, 'W');
  }

  // door with an arch
  g.ell(17, 37.6, 3.4, 3, 'K');
  g.rect(13.6, 37.6, 6.8, 3, 'K');
  g.ell(17, 37.6, 2.6, 2.2, 'b');
  g.rect(14.4, 37.6, 5.2, 3, 'b');
  g.rect(15.2, 37.6, 1, 3, 'L');
  g.set(18.6, 39.2, 'A');

  // pediment roof
  g.poly([[2, 24], [17, 14], [32, 24]], (x, y) => (x < 17 - (y - 14) * 0.25 ? 'W' : x > 22 + (y - 14) * 0.2 ? 'D' : 'w'));
  g.rect(2, 23, 30, 2, 'd');
  g.rect(3, 23, 28, 1, 'w');
  for (const x of [8, 13, 21, 26]) g.set(x, 22.4, 'D');

  // open book on top of the pediment
  g.poly([[9, 12.6], [16.2, 11], [16.2, 5.4], [9, 7]], (x) => (x < 10.6 ? 'w' : 'W'));
  g.poly([[17.8, 11], [25, 12.6], [25, 7], [17.8, 5.4]], (x) => (x > 23.4 ? 'w' : 'W'));
  g.line(17, 11.2, 17, 5.4, 'b', 1.4);
  for (const dy of [0, 1.4, 2.8]) {
    g.line(10.6, 9.4 + dy, 15, 8.4 + dy, 'D', 1);
    g.line(19, 8.4 + dy, 23.4, 9.4 + dy, 'D', 1);
  }
  g.ell(17.4, 6.6, 2.6, 2.6, 'K');
  g.ell(17, 6.2, 2.2, 2.2, 'a');
  g.ell(17, 6, 1.8, 1.8, 'A');
  g.set(16.3, 5.3, 'Z');

  g.outline();
  sparkle(g, 29, 12, 1, 'Z', 'W');
  sparkle(g, 4, 16, 1, 'F', 'Z');
  return g.toRows();
}

function makeObservatory(): string[] {
  const w = 40;
  const h = 40;
  const g = new ArtGrid(w, h);

  // hill + base
  g.ell(20.6, 37.2, 16, 2.8, 'd');
  g.ell(20, 36.4, 15, 2.2, 'g');
  g.rect(9, 33, 22, 3, 'd');
  g.rect(9, 33, 22, 1, 'D');

  // round tower
  g.rect(11, 22, 18, 11, 'D');
  g.rect(11, 22, 4, 11, 'w');
  g.rect(25, 22, 4, 11, 'd');
  for (const y of [26, 30]) g.rect(12, y, 16, 1, 'd');

  // arched door
  g.ell(20, 31.6, 3.2, 2.8, 'K');
  g.rect(16.8, 31.6, 6.4, 2.6, 'K');
  g.ell(20, 31.6, 2.4, 2, 'p');
  g.rect(17.6, 31.6, 4.8, 2.4, 'p');
  g.rect(18.4, 31.6, 1, 2.4, 'P');
  g.set(21.6, 33, 'A');

  // dome with a slice cut open
  const dome = new ArtGrid(w, h);
  dome.ell(20.8, 22.4, 12, 9.6, 'd');
  dome.ell(20, 21.6, 11, 8.8, 'w');
  dome.ell(16.8, 18.6, 5.4, 4.2, 'W');
  for (let y = 23; y < h; y++) for (let x = 0; x < w; x++) dome.set(x, y, '.');
  // meridian ribs
  for (const dx of [-6, 0, 6]) dome.line(20 + dx * 0.3, 13 + Math.abs(dx) * 0.2, 20 + dx, 22.4, 'D', 1);
  g.copyFrom(dome);
  g.rect(9, 22, 22, 1.4, 'D');
  g.rect(10, 22, 20, 0.6, 'w');

  // telescope poking out of the dome
  g.line(18, 21, 33, 8, 'K', 5.4);
  g.line(18, 21, 33, 8, 'a', 3.8);
  g.line(17.2, 20, 32.2, 7, 'A', 2.4);
  g.line(18.4, 19.8, 31.6, 9.4, 'Z', 1);
  g.ell(33.6, 7.6, 2.8, 2.8, 'K');
  g.ell(33.4, 7.4, 2.1, 2.1, 'c');
  g.ell(33.2, 7.2, 1.5, 1.5, 'C');
  g.set(32.6, 6.6, 'T');
  // mount ring at the base of the tube
  g.ell(18.4, 21.6, 3.4, 3.4, 'K');
  g.ell(18.2, 21.4, 2.6, 2.6, 'a');
  g.ell(18, 21.2, 2, 2, 'A');
  g.set(17.4, 20.6, 'Z');

  g.outline();
  sparkle(g, 5, 8, 1, 'C', 'T');
  sparkle(g, 10, 5, 1, 'Z', 'W');
  sparkle(g, 36, 18, 1, 'C', 'T');
  g.set(6, 16, 'Z');
  g.set(37, 31, 'Z');
  return g.toRows();
}

function makeClocktower(): string[] {
  const w = 34;
  const h = 60;
  const g = new ArtGrid(w, h);
  const cx = 17;

  // base
  g.rect(5, 55, 24, 4, 'd');
  g.rect(5, 55, 24, 1, 'D');
  g.rect(7, 58, 20, 1, 'D');

  // stone shaft
  g.rect(9, 24, 16, 31, 'w');
  g.rect(9, 24, 4, 31, 'W');
  g.rect(22, 24, 3, 31, 'D');
  for (const y of [29, 35, 41, 47, 52]) g.rect(10, y, 14, 1, 'D');
  for (const [x, y] of [[14, 32], [20, 38], [13, 44], [21, 49], [16, 53]] as [number, number][]) g.rect(x, y, 1, 2, 'D');

  // little arched door
  g.ell(cx, 52.6, 3.4, 3, 'K');
  g.rect(13.6, 52.6, 6.8, 3.4, 'K');
  g.ell(cx, 52.6, 2.6, 2.2, 'p');
  g.rect(14.4, 52.6, 5.2, 3.4, 'p');
  g.rect(15.2, 52.6, 1, 3.4, 'P');
  g.set(18.6, 54.4, 'A');

  // pendulum window
  g.ell(cx, 42.6, 3.8, 4.2, 'K');
  g.rect(13.2, 42.6, 7.6, 7, 'K');
  g.ell(cx, 42.8, 3, 3.4, 'E');
  g.rect(14, 42.8, 6, 6.4, 'E');
  g.line(cx, 38.4, cx, 45.4, 'A', 1.4);
  g.ell(cx + 0.6, 47, 2.6, 2.6, 'K');
  g.ell(cx, 46.4, 2.1, 2.1, 'a');
  g.ell(cx - 0.3, 46.1, 1.6, 1.6, 'A');
  g.set(cx - 0.9, 45.4, 'Z');

  // clock housing
  g.rect(7, 11, 20, 14, 'D');
  g.rect(7, 11, 4, 14, 'w');
  g.rect(24, 11, 3, 14, 'd');
  g.rect(6, 23.4, 22, 2, 'd');
  g.rect(6, 23.4, 22, 0.8, 'w');

  // big golden clock face
  g.ell(cx + 0.7, 18.2, 7.6, 7.6, 'K');
  g.ell(cx, 17.6, 7.2, 7.2, 'a');
  g.ell(cx, 17.4, 6.6, 6.6, 'A');
  g.ell(cx, 17.4, 5.6, 5.6, 'W');
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    g.set(cx + Math.sin(a) * 4.7, 17.4 - Math.cos(a) * 4.7, i % 3 === 0 ? 'r' : 'D');
  }
  g.line(cx, 17.4, cx, 13.4, 'K', 1.6);
  g.line(cx, 17.4, cx + 3.4, 19.2, 'K', 1.6);
  g.ell(cx, 17.4, 1.2, 1.2, 'a');
  g.set(cx, 17, 'Z');

  // pointed roof
  g.poly([[6, 11], [cx, 2], [28, 11]], (x, y) => (x < cx - 2 ? (x < 11 ? 'R' : 'R') : x > cx + 3 ? 'r' : (x + y) % 5 === 0 ? 'R' : 'r'));
  g.line(9, 10, cx - 1, 4, 'P', 1);
  // spire + golden pennant
  g.rect(cx - 0.8, 0.6, 1.6, 2.4, 'a');
  g.set(cx, 0.4, 'A');
  g.set(cx - 0.8, 0.8, 'Z');
  g.poly([[cx + 0.8, 1.6], [cx + 6.4, 3], [cx + 0.8, 4.6]], 'A');

  g.outline();
  sparkle(g, 30, 15, 1, 'Z', 'W');
  sparkle(g, 4, 7, 1, 'F', 'Z');
  return g.toRows();
}

function makeStarport(): string[] {
  const w = 54;
  const h = 40;
  const g = new ArtGrid(w, h);

  // floating island underside
  g.poly([[7, 25], [47, 25], [42, 32], [34, 35], [27, 38], [20, 35], [12, 32]], (x, y) => (x < 22 ? 'd' : x > 32 ? 'D' : (x + y) % 7 === 0 ? 'D' : 'd'));
  // hanging crystals
  g.poly([[14, 32], [16.5, 38.5], [19, 32]], 'C');
  g.line(16.5, 33, 16.5, 38, 'T', 1);
  g.poly([[37, 31], [39.5, 37.5], [42, 31]], 'M');
  g.line(39.5, 32, 39.5, 37, 'T', 1);
  g.set(24, 35, 'C');
  g.set(24, 36, 'C');

  // thrusters glowing under the rock
  for (const tx of [11.5, 44.5]) {
    g.rect(tx - 1.6, 30.5, 3.2, 2.6, 'D');
    g.ell(tx, 34.6, 1.8, 2.6, 'O');
    g.ell(tx, 35, 1, 1.7, 'F');
    g.set(tx, 37, 'Z');
  }

  // deck
  g.ell(27.6, 25.2, 23, 5, 'K');
  g.ell(27, 24.4, 22.4, 4.4, 'd');
  g.ell(27, 23.6, 21.6, 3.6, 'D');
  g.ell(25, 22.8, 16, 2.2, 'w');
  for (const x of [7, 12, 18, 27, 36, 42, 47]) g.set(x, 26.2, 'A');

  // control tower (left)
  g.rect(12, 12, 9, 11, 'w');
  g.rect(12, 12, 2.4, 11, 'W');
  g.rect(18.6, 12, 2.4, 11, 'D');
  g.ell(16.8, 11.6, 5.4, 4, 'K');
  g.ell(16.4, 11.2, 4.8, 3.4, 'c');
  g.ell(16, 10.6, 3.6, 2.4, 'C');
  g.ell(15, 9.8, 1.6, 1.2, 'T');
  g.rect(14, 16, 4.4, 3.2, 'K');
  g.rect(14.5, 16.5, 3.4, 2.2, 'C');
  g.set(15, 17, 'W');
  g.rect(12, 22, 9, 1.4, 'a');
  g.rect(12.4, 22, 8.2, 0.6, 'A');
  // antenna
  g.line(17, 8, 17, 3.4, 'w', 1.2);
  g.ell(17.4, 2.8, 1.6, 1.6, 'K');
  g.ell(17, 2.6, 1.1, 1.1, 'R');
  g.set(16.6, 2.2, 'Z');

  // rocket docked on the right
  g.rect(35, 10, 7, 12, 'w');
  g.rect(35, 10, 2, 12, 'W');
  g.rect(40.4, 10, 1.6, 12, 'D');
  g.poly([[35, 10], [38.5, 3.4], [42, 10]], (x) => (x < 38.5 ? 'R' : 'r'));
  g.set(37.6, 5.4, 'P');
  g.rect(35, 13, 7, 1.6, 'a');
  g.rect(35, 13, 7, 0.6, 'A');
  g.ell(38.8, 16.6, 2.2, 2.2, 'K');
  g.ell(38.6, 16.4, 1.6, 1.6, 'c');
  g.ell(38.4, 16.2, 1, 1, 'C');
  g.set(38, 15.8, 'T');
  g.poly([[35, 17.4], [32.4, 23], [35, 22.4]], 'A');
  g.poly([[42, 17.4], [44.6, 23], [42, 22.4]], 'a');
  g.rect(35, 22, 7, 1.2, 'a');
  // docking arm
  g.line(21, 21.4, 35, 20.4, 'K', 2.2);
  g.line(21, 21.2, 35, 20.2, 'A', 1);
  g.ell(28.4, 20.8, 1.8, 1.8, 'a');
  g.set(28, 20.4, 'Z');

  g.outline();
  sparkle(g, 4, 10, 1, 'C', 'T');
  sparkle(g, 49, 12, 1, 'Z', 'W');
  sparkle(g, 29, 6, 1, 'M', 'T');
  g.set(9, 18, 'C');
  g.set(48, 20, 'Z');
  return g.toRows();
}

const BUILDING_GENERATORS: Record<BuildingId, () => string[]> = {
  nest: makeNest,
  gnomes: makeGnomes,
  mill: makeMill,
  forge: makeForge,
  alchemy: makeAlchemy,
  library: makeLibrary,
  airship: makeAirship,
  volcano: makeVolcano,
  observatory: makeObservatory,
  tax: makeTax,
  clocktower: makeClocktower,
  moon: makeMoon,
  starport: makeStarport,
  warehouse: makeStarport,
};

const buildingRows = new Map<BuildingId, string[]>();

export function getBuildingRows(id: BuildingId): string[] {
  let rows = buildingRows.get(id);
  if (!rows) {
    rows = BUILDING_GENERATORS[id]();
    buildingRows.set(id, rows);
  }
  return rows;
}

export function getBuildingCanvas(id: BuildingId): HTMLCanvasElement {
  return getMatrixCanvas(`building-${id}`, getBuildingRows(id), PALETTE, 2);
}
