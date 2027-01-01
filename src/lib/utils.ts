import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Topic accent color from hue, readable in light and dark. */
export const hsl = (h: number, s = 70, l = 50, a = 1) => `hsl(${h} ${s}% ${l}% / ${a})`;

/** Black or white, whichever reads better on this color. */
export const ink = (h: number, s: number, l: number) => {
  const a = (s / 100) * Math.min(l / 100, 1 - l / 100);
  const ch = (n: number) => { const k = (n + h / 30) % 12; const v = l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  const lum = 0.2126 * ch(0) + 0.7152 * ch(8) + 0.0722 * ch(4);
  return 1.05 / (lum + 0.05) >= (lum + 0.05) / 0.056 ? 'hsl(0 0% 100%)' : 'hsl(0 0% 7%)';
};

/** A color for words: pulled toward the text color so that it reads on a light and on a dark page. */
export const wordTone = (c: string) => `color-mix(in oklab, ${c} 62%, hsl(var(--foreground)))`;
