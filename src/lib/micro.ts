import { mix, rng } from './skin';
import type { SelfTest } from './clinical/types';

// Crystals under polarized light with a first-order red compensator. Angles in degrees from the slow axis.
export type CrystalKind = 'msu' | 'cpp' | 'oxalate' | 'cholesterol' | 'lipid' | 'steroid' | 'bcp';
export const CRYSTAL: Record<CrystalKind, { name: string; sign: -1 | 0 | 1; strength: number; shape: string }> = {
  msu: { name: 'monosodium urate', sign: -1, strength: 1, shape: 'long needles' },
  cpp: { name: 'calcium pyrophosphate', sign: 1, strength: 0.6, shape: 'short rods and rhomboids' },
  oxalate: { name: 'calcium oxalate', sign: 1, strength: 0.7, shape: 'bipyramids' },
  cholesterol: { name: 'cholesterol', sign: 0, strength: 0.6, shape: 'large plates with a notched corner' },
  lipid: { name: 'lipid droplets', sign: 1, strength: 0.7, shape: 'balls with a Maltese cross' },
  steroid: { name: 'injected steroid', sign: 0, strength: 0.9, shape: 'irregular chunks, either sign' },
  bcp: { name: 'basic calcium phosphate', sign: 0, strength: 0, shape: 'clumps that do not light up' },
};
export const FIELD = '#b5478f', YELLOW = '#ffd83a', BLUE = '#2f7fe0';
/** -1 = full blue, +1 = full yellow, 0 = background. sign: -1 negative, +1 positive elongation. */
export function tint(sign: number, strength: number, angle: number) {
  const c = Math.cos((2 * angle * Math.PI) / 180); // 1 along the slow axis, -1 across it
  return Math.max(-1, Math.min(1, -sign * strength * c));
}
export const tintColor = (v: number) => (v >= 0 ? mix(FIELD, YELLOW, v) : mix(FIELD, BLUE, -v));
export interface Crystal { x: number; y: number; angle: number; len: number; sign: number; inCell: boolean }
/** n crystals and m cells in a 0 to 100 field; the same seed gives the same slide. */
export function slide(seed: number, kind: CrystalKind | 'none', n: number, m = 9) {
  const R = rng(seed);
  const cells = Array.from({ length: m }, () => ({ x: 12 + R() * 76, y: 12 + R() * 76, r: 5 + R() * 1.6, a: R() * 360 }));
  const crystals: Crystal[] = kind === 'none' ? [] : Array.from({ length: n }, () => {
    const inCell = cells.length > 0 && R() < 0.4 && kind !== 'cholesterol'; const c = cells[Math.floor(R() * cells.length) % Math.max(1, cells.length)]; const long = kind === 'msu' ? 13 + R() * 9 : kind === 'cholesterol' ? 14 + R() * 8 : kind === 'cpp' ? 5 + R() * 4 : 5 + R() * 5;
    const sign = kind === 'steroid' ? (R() < 0.5 ? -1 : 1) : CRYSTAL[kind].sign || (R() < 0.5 ? -1 : 1);
    return { x: inCell ? c.x : 12 + R() * 76, y: inCell ? c.y : 12 + R() * 76, angle: R() * 180, len: inCell && kind === 'msu' ? 12 : long, sign, inCell };
  });
  return { cells, crystals };
}
export const TESTS: SelfTest[] = [
  ['urate along the slow axis is yellow', tint(-1, 1, 0), 1, 1e-6], ['urate across it is blue', tint(-1, 1, 90), -1, 1e-6],
  ['pyrophosphate along the axis is weak blue', tint(1, 0.45, 0), -0.45, 1e-6], ['any crystal at 45 degrees vanishes', tint(-1, 1, 45), 0, 1e-6],
];
