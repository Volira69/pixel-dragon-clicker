import { PALETTE } from './palette';

export type Paint = string | ((x: number, y: number) => string | null);
export type Point = [number, number];

/**
 * Tiny raster canvas that works on whole pixels. Every sprite in the game is
 * first built as such a grid and then turned into a string matrix, so the same
 * pipeline serves hand-written and generated pixel art.
 */
export class ArtGrid {
  readonly w: number;
  readonly h: number;
  readonly cells: string[][];

  constructor(w: number, h: number) {
    this.w = w;
    this.h = h;
    this.cells = Array.from({ length: h }, () => Array.from({ length: w }, () => '.'));
  }

  inBounds(x: number, y: number): boolean {
    return x >= 0 && y >= 0 && x < this.w && y < this.h;
  }

  get(x: number, y: number): string {
    return this.inBounds(x, y) ? this.cells[y][x] : '.';
  }

  set(x: number, y: number, c: string): void {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (this.inBounds(ix, iy)) this.cells[iy][ix] = c;
  }

  rect(x: number, y: number, w: number, h: number, c: string): void {
    for (let yy = Math.round(y); yy < Math.round(y + h); yy++) {
      for (let xx = Math.round(x); xx < Math.round(x + w); xx++) {
        this.set(xx, yy, c);
      }
    }
  }

  ell(cx: number, cy: number, rx: number, ry: number, c: string): void {
    if (rx <= 0 || ry <= 0) return;
    const x0 = Math.floor(cx - rx - 1);
    const x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1);
    const y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1.0001) this.set(x, y, c);
      }
    }
  }

  poly(points: Point[], paint: Paint): void {
    if (points.length < 3) return;
    const fn = typeof paint === 'function' ? paint : () => paint;
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const [x, y] of points) {
      minX = Math.min(minX, x);
      maxX = Math.max(maxX, x);
      minY = Math.min(minY, y);
      maxY = Math.max(maxY, y);
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      for (let x = Math.floor(minX); x <= Math.ceil(maxX); x++) {
        if (!this.inBounds(x, y)) continue;
        if (pointInPoly(x + 0.5, y + 0.5, points)) {
          const c = fn(x, y);
          if (c) this.set(x, y, c);
        }
      }
    }
  }

  line(x0: number, y0: number, x1: number, y1: number, c: string, thick = 1): void {
    let x = Math.round(x0);
    let y = Math.round(y0);
    const ex = Math.round(x1);
    const ey = Math.round(y1);
    const dx = Math.abs(ex - x);
    const dy = Math.abs(ey - y);
    const sx = x < ex ? 1 : -1;
    const sy = y < ey ? 1 : -1;
    let err = dx - dy;
    const t = Math.max(1, Math.round(thick));
    const off = Math.floor((t - 1) / 2);
    for (let guard = 0; guard < 4096; guard++) {
      for (let ty = 0; ty < t; ty++) {
        for (let tx = 0; tx < t; tx++) {
          this.set(x - off + tx, y - off + ty, c);
        }
      }
      if (x === ex && y === ey) break;
      const e2 = 2 * err;
      if (e2 > -dy) {
        err -= dy;
        x += sx;
      }
      if (e2 < dx) {
        err += dx;
        y += sy;
      }
    }
  }

  curve(points: Point[], c: string, thick = 1): void {
    for (let i = 0; i < points.length - 1; i++) {
      this.line(points[i][0], points[i][1], points[i + 1][0], points[i + 1][1], c, thick);
    }
  }

  /** Copy non-empty pixels of another grid on top of this one. */
  copyFrom(other: ArtGrid): void {
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) {
        const c = other.get(x, y);
        if (c !== '.') this.set(x, y, c);
      }
    }
  }

  /** Add a 1px ink outline around the whole silhouette (8-neighbour). */
  outline(c = 'K'): void {
    const snapshot = this.cells.map((row) => row.slice());
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) {
        if (snapshot[y][x] !== '.') continue;
        let touches = false;
        for (let dy = -1; dy <= 1 && !touches; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (dx === 0 && dy === 0) continue;
            const nx = x + dx;
            const ny = y + dy;
            if (nx < 0 || ny < 0 || nx >= this.w || ny >= this.h) continue;
            if (snapshot[ny][nx] !== '.') {
              touches = true;
              break;
            }
          }
        }
        if (touches) this.cells[y][x] = c;
      }
    }
  }

  toRows(): string[] {
    return this.cells.map((row) => row.join(''));
  }
}

function pointInPoly(px: number, py: number, pts: Point[]): boolean {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const xi = pts[i][0];
    const yi = pts[i][1];
    const xj = pts[j][0];
    const yj = pts[j][1];
    const intersect = yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

export function mirrorPoints(points: Point[], cx: number): Point[] {
  return points.map(([x, y]) => [2 * cx - x, y] as Point);
}

/** Add a small 4-point pixel sparkle. Use after outline() for floating stars. */
export function sparkle(g: ArtGrid, x: number, y: number, size = 1, c = 'Z', center = 'W'): void {
  g.set(x, y, center);
  for (let d = 1; d <= size; d++) {
    if (d === 1 || d === size) {
      g.set(x + d, y, c);
      g.set(x - d, y, c);
      g.set(x, y + d, c);
      g.set(x, y - d, c);
    }
  }
  if (size >= 2) {
    g.set(x + 1, y + 1, c);
    g.set(x - 1, y + 1, c);
    g.set(x + 1, y - 1, c);
    g.set(x - 1, y - 1, c);
  }
}

export function rowsToCanvas(
  rows: string[],
  palette: Record<string, string>,
  scale = 1,
): HTMLCanvasElement {
  const width = rows.reduce((m, r) => Math.max(m, r.length), 0);
  const height = rows.length;
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, width * scale);
  canvas.height = Math.max(1, height * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx || !rows.length) return canvas;
  ctx.imageSmoothingEnabled = false;
  for (let y = 0; y < height; y++) {
    const row = rows[y];
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      if (ch === '.' || ch === ' ') continue;
      const color = palette[ch] ?? PALETTE[ch];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(x * scale, y * scale, scale, scale);
    }
  }
  return canvas;
}

const matrixCanvasCache = new Map<string, HTMLCanvasElement>();

/** Render a cached pixel-matrix sprite into a canvas. */
export function getMatrixCanvas(key: string, rows: string[], palette: Record<string, string>, scale = 1): HTMLCanvasElement {
  const cacheKey = `${key}@${scale}`;
  let canvas = matrixCanvasCache.get(cacheKey);
  if (!canvas) {
    canvas = rowsToCanvas(rows, palette, scale);
    matrixCanvasCache.set(cacheKey, canvas);
  }
  return canvas;
}
