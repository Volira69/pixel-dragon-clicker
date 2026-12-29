import type { BuildingId, IconName } from '../game/types';
import { getBuildingCanvas } from './buildings';
import { rowsToCanvas } from './grid';
import { PALETTE } from './palette';

/** 12×12-ish pixel runes for the skill tree, shop and achievements. */
const ICONS: Record<string, string[]> = {
  root: [
    '.....KK.....',
    '....KFAK....',
    '...KFZFAK...',
    '..KFZZZFAK..',
    '.KFAZZZZAFK.',
    '..KFAZZAFK..',
    '...KFAFAK...',
    '....KFAK....',
    '.....KAK....',
    '......K.....',
  ],
  claw: [
    '.K...K...K..',
    'KWK.KWK.KWK.',
    'KWWKKWWKKWWK',
    '.KWWKWWKWWK.',
    '..KWWWWWWK..',
    '...KWWWWK...',
    '...KWKWKWK..',
    '....K.K.K...',
  ],
  crit: [
    '.....K.....',
    '....KZK....',
    '..K.KAK.K..',
    '.KZKAAAKZK.',
    '..KAAZAAK..',
    'KZAAZZZAAZK',
    '..KAAZAAK..',
    '.KZKAAAKZK.',
    '..K.KAK.K..',
    '....KZK....',
    '.....K.....',
  ],
  coin: [
    '...KKKKK...',
    '..KZAAZAK..',
    '.KZAAAAAAK.',
    'KZAAaAaAAAK',
    'KAAaAZAaAAK',
    'KAAAaAaAAAK',
    'KAAaAAaAAAK',
    '.KaAAAAaAK.',
    '..KaaaaaK..',
    '...KKKKK...',
  ],
  eye: [
    '...KKKKK...',
    '..KWWWWWK..',
    '.KWYYKYYWK.',
    'KWYYEKEYYWK',
    'KWYYEKEYYWK',
    '.KWYYKYYWK.',
    '..KWWWWWK..',
    '...KKKKK...',
  ],
  sale: [
    '.KK.....KK.',
    'KZZK...KZZK',
    'KZZK..KZZK.',
    '.KK..KZZK..',
    '.....KZZK..',
    '....KZZK...',
    '...KZZK....',
    '..KZZK...KK',
    '.KZZK...KZZK',
    '.KZZK...KZZK',
    '..KK.....KK.',
  ],
  crown: [
    '.K...K...K.',
    'KAK.KAK.KAK',
    'KAZKKAKKZAK',
    'KZAAAAAAZAK',
    'KAAaAZaAaAK',
    'KaaaAAAaaaK',
    '.KKKKKKKKK.',
  ],
  star: [
    '.....K.....',
    '....KZK....',
    '....KAK....',
    'KKKKAAAKKKK',
    'KZAAAAAAAZK',
    '.KAAAAAAAK.',
    '..KAAAAAK..',
    '.KAAAKAAAK.',
    '.KAAK.KAAK.',
    '.KZK...KZK.',
    '..K.....K..',
  ],
  paw: [
    '.KK...KK.',
    'KWWK.KWWK',
    'KWWKKKWWK',
    '.KWWWWWK.',
    '..KWWWK..',
    '.KWKKKWK.',
    'KWWK.KWWK',
    'KWWK.KWWK',
    '.KK...KK.',
  ],
  luck: [
    '..KK.KK..',
    '.KGGKGGK.',
    'KGZGGGGGK',
    '.KGGGGGK.',
    'KGZGGGGGK',
    '.KGGKGGK.',
    '..KK.KK..',
  ],
  magnet: [
    '.KKK...KKK.',
    'KRRRK.KRRRK',
    'KRRRK.KRRRK',
    'KRRRK.KRRRK',
    'KRWRK.KRWRK',
    'KRWRK.KRWRK',
    'KRRRK.KRRRK',
    'KRRRKKKRRRK',
    '.KRRRRRRRK.',
    '..KRRRRRK..',
    '...KKKKK...',
  ],
  heart: [
    '.KK...KK.',
    'KRRK.KRRK',
    'KRWRKRRRK',
    'KRRRRRRRK',
    '.KRRRRRK.',
    '..KRRRK..',
    '...KRK...',
    '....K....',
  ],
  wing: [
    'KK........',
    'KRKK......',
    'KRRPKK....',
    'KPRRRPKK..',
    '.KRRRRRPK.',
    '..KRRRRRK.',
    '...KRRKK..',
    '....KK....',
  ],
  tree: [
    '....KK....',
    '...KGGK...',
    '..KGGGGK..',
    '.KGZGGGGK.',
    '..KGGGGK..',
    '...KGGK...',
    '....KbK...',
    '....KbK...',
    '...KKbKK..',
  ],
};

/**
 * Draw any icon into a canvas. Rune icons are scaled 2× so every pixel stays
 * chunky; building icons are taken from the real in-game sprites.
 */
export function drawIconCanvas(canvas: HTMLCanvasElement, icon: IconName): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (icon.startsWith('building:')) {
    const id = icon.slice('building:'.length) as BuildingId;
    const sprite = getBuildingCanvas(id);
    canvas.width = sprite.width;
    canvas.height = sprite.height;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(sprite, 0, 0);
    return;
  }

  const rows = ICONS[icon] ?? ICONS.root;
  const src = rowsToCanvas(rows, PALETTE, 2);
  canvas.width = src.width;
  canvas.height = src.height;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(src, 0, 0);
}
