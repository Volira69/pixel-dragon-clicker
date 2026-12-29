const SUFFIXES = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc', 'Ud', 'Dd'];

function trimZeroes(value: string): string {
  return value.replace(/\.0+$|(\.\d*[1-9])0+$/, '$1');
}

/** Compact game numbers: 999 -> «999», 1234 -> «1,23K», 2 500 000 -> «2,5M». */
export function formatNumber(value: number): string {
  if (!Number.isFinite(value)) return '∞';
  const negative = value < 0;
  let n = Math.abs(value);
  if (n < 0.005) return '0';
  let out: string;
  if (n < 1000) {
    if (n < 10 && Math.abs(n - Math.round(n)) > 1e-6) {
      out = n.toFixed(1);
    } else if (n < 100) {
      out = n.toFixed(1);
    } else {
      out = Math.floor(n + 1e-9).toString();
    }
    out = trimZeroes(out);
  } else {
    let tier = Math.floor(Math.log10(n) / 3);
    tier = Math.min(tier, SUFFIXES.length - 1);
    n /= Math.pow(1000, tier);
    if (n >= 999.995) {
      n /= 1000;
      tier = Math.min(tier + 1, SUFFIXES.length - 1);
    }
    const decimals = n < 10 ? 2 : n < 100 ? 1 : 0;
    out = trimZeroes(n.toFixed(decimals)) + SUFFIXES[tier];
  }
  out = out.replace('.', ',');
  return negative ? `-${out}` : out;
}

/** Always show at least one decimal for small rates (0 -> «0», 0.2 -> «0,2»). */
export function formatRate(value: number): string {
  return `${formatNumber(value)}/с`;
}

export function plural(n: number, one: string, few: string, many: string): string {
  const abs = Math.abs(Math.trunc(n));
  const mod10 = abs % 10;
  const mod100 = abs % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}

export function formatDuration(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const days = Math.floor(s / 86400);
  const hours = Math.floor((s % 86400) / 3600);
  const minutes = Math.floor((s % 3600) / 60);
  const parts: string[] = [];
  if (days > 0) parts.push(`${days} ${plural(days, 'день', 'дня', 'дней')}`);
  if (hours > 0) parts.push(`${hours} ч`);
  if (minutes > 0) parts.push(`${minutes} мин`);
  if (parts.length === 0) parts.push(`${Math.max(1, s)} сек`);
  return parts.join(' ');
}

export function formatClock(timestamp: number): string {
  const d = new Date(timestamp);
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export function formatPercent(value: number, digits = 0): string {
  return `${(value * 100).toFixed(digits).replace('.', ',')}%`;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function roundTo(value: number, step: number): number {
  return Math.round(value / step) * step;
}
