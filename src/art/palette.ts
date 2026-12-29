/** One shared palette for every sprite, icon and scene prop. */
export const PALETTE: Record<string, string> = {
  K: '#1b1229', // ink outline
  E: '#0f0a1e', // deep holes / pupils background
  W: '#fff3d6', // warm white
  w: '#c9bfdc', // light stone
  D: '#8076a3', // stone
  d: '#4a416b', // dark stone
  B: '#b06a3f', // wood
  b: '#70412d', // dark wood
  L: '#e7a95c', // light wood / sand
  Y: '#ffd29a', // skin
  y: '#c78d5e', // skin shadow
  A: '#ffc83d', // gold
  a: '#c47a1f', // dark gold
  Z: '#fff08a', // gold highlight
  R: '#ef5350', // red
  r: '#a33049', // dark red
  O: '#ff9b3d', // orange
  F: '#ffe36b', // flame
  G: '#5fd68a', // green
  g: '#2a8f66', // dark green
  M: '#a5f5b0', // light green
  T: '#34d6c4', // teal
  P: '#a66bff', // purple
  p: '#5a35b5', // deep purple
  V: '#d8b4ff', // light purple
  C: '#62e8f2', // cyan
  c: '#2a85c9', // blue
  N: '#1b2a6b', // navy
  I: '#ff8fb3', // pink
  S: '#d6a35a', // straw
  s: '#8d5c34', // dark straw
};

/** Shared pixel matrix for the in-game coin icon. */
export const COIN_MATRIX = [
  '..KKKKKK..',
  '.KZAAAAK..',
  'KZAAaaAAK.',
  'KZAaAAaAK.',
  'KAAaAZaAK.',
  'KAAaAAaAK.',
  'KAAAaaAAK.',
  '.KAAAAaK..',
  '..KKKKK...',
];

/** Sprite animation clouds (tinted by the renderer). */
export const CLOUD_MATRICES: string[][] = [
  [
    '....WWWW........',
    '..WWWWWWWW..WW..',
    '.WWWWWWWWWWWWWW.',
    'WWWWWWWWWWWWWWWW',
    '.WWWWWWWWWWWWWW.',
  ],
  [
    '...WWW.......',
    '.WWWWWWW..WW.',
    'WWWWWWWWWWWWW',
    'WWWWWWWWWWWWW',
    '.WWWWWWWWWWW.',
  ],
  [
    '.....WWWWW.....',
    '..WWWWWWWWWWW..',
    '.WWWWWWWWWWWWW.',
    'WWWWWWWWWWWWWWW',
  ],
];
