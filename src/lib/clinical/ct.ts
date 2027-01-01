import type { SelfTest } from './types';
import { clamp, normals } from '../longrun';
import { rng } from '../skin';

// Connective tissue disease: nailfold, Raynaud, systemic sclerosis, Sjogren disease, myositis. Pure functions only.
const r1 = (v: number) => Math.round(v * 10) / 10;
const pick = <T,>(R: () => number, a: readonly T[]): T => a[Math.min(a.length - 1, Math.floor(R() * a.length))];

/* ═══ nailfold ═══ */
export type NailKind = 'normal' | 'early' | 'active' | 'late' | 'dm';
export interface Loop { x: number; top: number; w: number; gap: number; lean: number; kind: 'thin' | 'twist' | 'giant' | 'bushy'; seed: number }
export interface Nail { loops: Loop[]; bleeds: { x: number; y: number; r: number }[]; perMm: number; giants: number; bushy: number }
/** Two millimeters of nailfold, 340 units wide (170 a millimeter). Limb width in units: 50 micrometers = 8.5. */
export const UM = 0.17;
export function nailfold(seed: number, kind: NailKind): Nail {
  const R = rng(seed * 7 + 3);
  const n = kind === 'normal' ? 15 + Math.floor(R() * 4) : kind === 'early' ? 14 + Math.floor(R() * 2) : kind === 'active' ? 8 + Math.floor(R() * 4) : kind === 'late' ? 4 + Math.floor(R() * 2) : 8 + Math.floor(R() * 4);
  const giants = kind === 'early' ? 2 : kind === 'active' ? 4 + Math.floor(R() * 2) : kind === 'dm' ? 3 : 0;
  const bushy = kind === 'late' ? 2 + Math.floor(R() * 2) : kind === 'dm' ? 3 : 0;
  const tags: Loop['kind'][] = Array.from({ length: n }, (_, i) => (i < giants ? 'giant' : i < giants + bushy ? 'bushy' : R() < (kind === 'normal' ? 0.1 : 0.18) ? 'twist' : 'thin'));
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [tags[i], tags[j]] = [tags[j], tags[i]]; }
  // wide loops take more room; lost loops leave gaps between the ones that stay
  const room = tags.map((t) => (t === 'giant' ? 2.1 : t === 'bushy' ? 2.2 : 1) + (kind === 'late' ? R() * 2.6 : kind === 'active' || kind === 'dm' ? R() * 1.2 : R() * 0.15));
  const sum = room.reduce((a, b) => a + b, 0); let at = 0;
  const loops = tags.map((t, i): Loop => {
    const mid = at + room[i] / 2; at += room[i]; const w = t === 'giant' ? (54 + R() * 26) * UM : (10 + R() * 7) * UM;
    return { x: r1(10 + (mid / sum) * 340), top: r1((t === 'giant' ? 46 : 58) + R() * 12), w: r1(w), gap: r1(t === 'giant' ? w * 0.95 : 3.1), lean: r1((R() - 0.5) * (kind === 'normal' ? 4 : 11)), kind: t, seed: Math.floor(R() * 9999) };
  });
  const nb = kind === 'early' ? 2 : kind === 'active' ? 5 : kind === 'dm' ? 4 : 0;
  const bleeds = Array.from({ length: nb }, () => { const l = pick(R, loops); return { x: r1(clamp(l.x + (R() - 0.5) * 16, 14, 346)), y: r1(30 + R() * 12), r: r1(3 + R() * 3.5) }; });
  return { loops, bleeds, perMm: n / 2, giants, bushy };
}
/** The fast track rule: 7 or more per mm without a giant is not a scleroderma pattern; a giant, or 3 or fewer with odd shapes, is. */
export const fastTrack = (perMm: number, giants: number, odd: boolean) => giants > 0 || (perMm <= 3 && odd);
export const nailCase = (seed: number) => { const R = rng(seed * 31 + 5); return pick(R, ['normal', 'early', 'active', 'late', 'normal', 'active'] as const); };

/* ═══ cold hand: a teaching model in minutes ═══ */
export type HandKind = 'healthy' | 'primary' | 'ssc';
export const COLD_ON = 3, COLD_OFF = 13, COLD_END = 45;
/** Blood flow in the finger as a share of the warm healthy value. */
export function coldFlow(kind: HandKind, drug: boolean, gloves: boolean, t: number) {
  const base = kind === 'ssc' ? 0.55 : 1; const low = gloves ? base * 0.7 : kind === 'healthy' ? 0.35 : kind === 'primary' ? (drug ? 0.2 : 0.02) : drug ? 0.07 : 0.01;
  const fall = kind === 'healthy' ? 2.2 : 1.1; const lag = gloves ? 1 : kind === 'healthy' ? 2 : kind === 'primary' ? (drug ? 7 : 11) : drug ? 16 : 22;
  if (t <= COLD_ON) return base;
  const down = (x: number) => low + (base - low) * Math.exp(-(x - COLD_ON) / fall);
  if (t <= COLD_OFF) return down(t);
  const s = (t - COLD_OFF) / lag; const k = s * s * s / (1 + s * s * s); const rebound = kind === 'ssc' || gloves ? 0 : 0.45 * Math.exp(-(((t - COLD_OFF - lag * 1.7) / (lag * 0.45 + 1)) ** 2));
  return clamp(down(COLD_OFF) + (base - down(COLD_OFF)) * k + rebound, 0.005, 1.6);
}
export type Phase = 'usual' | 'cool' | 'white' | 'blue' | 'red';
export function coldPhase(kind: HandKind, drug: boolean, gloves: boolean, t: number): Phase {
  const f = coldFlow(kind, drug, gloves, t); const b = kind === 'ssc' ? 0.55 : 1;
  if (f > 1.15) return 'red'; if (f < 0.12) return t > COLD_ON + 7 ? 'blue' : 'white'; if (f < 0.3 && kind !== 'healthy') return t > COLD_ON + 7 ? 'blue' : 'white'; return f < b * 0.75 ? 'cool' : 'usual';
}

/* ═══ the road from Raynaud ═══ */
export interface RoadIn { ana: boolean; ab: boolean; cap: boolean; puffy: boolean }
export function road(x: RoadIn): { n: number; when: string; from: string; note: string; tone: 'ok' | 'warn' | 'stop' } {
  if (x.ab && x.puffy) return { n: 94, when: 'within 5 years', from: 'VEDOSS', note: 'The strongest pair of signs known. Treat it as early systemic sclerosis: lungs, heart, kidney and blood pressure now, then every year.', tone: 'stop' };
  if (x.ab && x.cap) return { n: 82, when: 'within 5 years', from: 'VEDOSS', note: 'In the Montreal study 79.5% of people with both had developed it by the end of follow-up, 60 times the chance of people with neither.', tone: 'stop' };
  if (x.puffy) return { n: 71, when: 'within 5 years', from: 'VEDOSS', note: 'This is the share for everyone with puffy fingers there, with or without an antibody. Look for antibodies to U1-RNP as well.', tone: 'stop' };
  if (x.ab || x.cap) return { n: 47, when: 'within 5 years of the first attack', from: 'Montreal', note: 'This group had at least one of the two signs. It was 69 by 10 years and 79 by 15. See a rheumatologist, take a baseline of lungs and heart, repeat each year.', tone: 'warn' };
  if (x.ana) return { n: 31, when: 'within 5 years', from: 'VEDOSS', note: 'The share for everyone there without a specific antibody, some of whom had other signs. In a healthy person found by chance it is far lower. Repeat the nailfold in a year.', tone: 'warn' };
  return { n: 0, when: 'or practically none', from: 'Montreal', note: 'With both signs absent the authors call the outcome ruled out. In VEDOSS, where a specialist already suspected the disease, 11 of 100 with a negative antinuclear antibody progressed.', tone: 'ok' };
}

/* ═══ systemic sclerosis: 2013 points ═══ */
export interface SscIn { mcp: boolean; fingers: 0 | 1 | 2; tips: 0 | 1 | 2; tel: boolean; nail: boolean; lung: boolean; ray: boolean; ab: boolean }
export const sscParts = (x: SscIn) => ({ mcp: x.mcp ? 9 : 0, fingers: [0, 2, 4][x.fingers], tips: [0, 2, 3][x.tips], tel: x.tel ? 2 : 0, nail: x.nail ? 2 : 0, lung: x.lung ? 2 : 0, ray: x.ray ? 3 : 0, ab: x.ab ? 3 : 0 });
export const sscPoints = (x: SscIn) => Object.values(sscParts(x)).reduce((a, b) => a + b, 0);
export function sscCase(seed: number): { x: SscIn; who: string } {
  const R = rng(seed * 13 + 1); const sick = R() < 0.55; const p = (v: number) => R() < v;
  const x: SscIn = sick ? { mcp: false, fingers: pick(R, [1, 1, 2] as const), tips: pick(R, [0, 1, 2] as const), tel: p(0.55), nail: p(0.75), lung: p(0.35), ray: p(0.95), ab: p(0.75) } : { mcp: false, fingers: pick(R, [0, 0, 1] as const), tips: pick(R, [0, 0, 1] as const), tel: p(0.2), nail: p(0.35), lung: p(0.15), ray: p(0.85), ab: p(0.25) };
  return { x, who: `${pick(R, ['Woman', 'Man', 'Woman'] as const)}, ${18 + Math.floor(R() * 55)}` };
}

/* ═══ antibody and organ over 20 years (Nihtyanova 2020, table 4, percent at 5, 10, 15, 20 years) ═══ */
export type SscGroup = 'aca' | 'scl-l' | 'scl-d' | 'rnap' | 'u3' | 'oth-l' | 'oth-d';
export type Organ = 'lung' | 'ph' | 'kidney' | 'heart' | 'alive';
export const SSC_GROUP: Record<SscGroup, { name: string; skin: 'limited' | 'diffuse' | 'either'; d: Record<Organ, number[]>; say: string }> = {
  aca: { name: 'Centromere, limited', skin: 'limited', d: { lung: [7.7, 8.5, 8.5, 8.5], ph: [5.1, 10.3, 13.9, 20.4], kidney: [0.3, 0.3, 0.3, 0.3], heart: [1.4, 1.7, 2.4, 4.9], alive: [95.9, 89.3, 79.1, 65.3] }, say: 'The lungs stay clear, the kidney is safe, and pressure in the lung arteries creeps up for decades. Echo, NT-proBNP and DLCO every year, for life.' },
  'scl-l': { name: 'Scl-70, limited', skin: 'limited', d: { lung: [82.2, 82.2, 86.1, 86.1], ph: [0.8, 4.1, 6.9, 6.9], kidney: [3, 3.8, 3.8, 3.8], heart: [0, 1.6, 5, 7], alive: [97, 89.1, 73.6, 61.8] }, say: 'Little skin, much lung: 8 of 10 get important scarring within 5 years. The antibody beats the skin.' },
  'scl-d': { name: 'Scl-70, diffuse', skin: 'diffuse', d: { lung: [77.7, 84, 84, 84], ph: [1.4, 7, 12.5, 15.3], kidney: [6.2, 7, 8.3, 8.3], heart: [7, 10.1, 12.9, 12.9], alive: [85.4, 72, 48.1, 32.4] }, say: 'Lung scarring early, and the heart more often than in other groups. Lung tests every 3 to 6 months at first.' },
  rnap: { name: 'RNA polymerase III', skin: 'either', d: { lung: [33.4, 42.1, 44.5, 44.5], ph: [4.4, 9.4, 14.6, 23.3], kidney: [23.3, 24.9, 28.1, 28.1], heart: [1.4, 2.2, 2.2, 2.2], alive: [88, 74.6, 62.6, 47.1] }, say: 'Renal crisis in 1 of 4, nearly all in the first 5 years. Home blood pressure cuff, no prednisone at 15 mg or more, cancer screening up to date.' },
  u3: { name: 'U3-RNP', skin: 'either', d: { lung: [17.9, 17.9, 21.5, 21.5], ph: [5.7, 17.7, 33.8, 33.8], kidney: [11, 11, 11, 11], heart: [9.1, 13.2, 13.2, 13.2], alive: [85.4, 76, 66, 60.5] }, say: 'The highest share of raised lung artery pressure: 1 of 3 by 15 years. Heart disease too.' },
  'oth-l': { name: 'None of these, limited', skin: 'limited', d: { lung: [49.9, 52.8, 53.9, 53.9], ph: [4.2, 8.6, 18.5, 24.3], kidney: [2.7, 2.7, 2.7, 2.7], heart: [1, 1.4, 2.4, 2.4], alive: [95.8, 87.1, 71.6, 56.2] }, say: 'A mixed group: half get lung scarring. Keep every check.' },
  'oth-d': { name: 'None of these, diffuse', skin: 'diffuse', d: { lung: [50.2, 50.2, 53.8, 53.8], ph: [3.9, 6.1, 11.1, 16.4], kidney: [14.1, 15.6, 15.6, 15.6], heart: [7.6, 8.4, 8.4, 8.4], alive: [81.5, 68.3, 47.9, 33.6] }, say: 'Lung and kidney both at risk, and the poorest early survival with Scl-70 diffuse.' },
};
/** Straight lines between the published years; 0 (or 100 for survival) at the start. */
export function organAt(g: SscGroup, o: Organ, t: number) {
  const v = [o === 'alive' ? 100 : 0, ...SSC_GROUP[g].d[o]]; const x = clamp(t, 0, 20) / 5; const i = Math.min(3, Math.floor(x)); return v[i] + (v[i + 1] - v[i]) * (x - i);
}
export const abCase = (seed: number): SscGroup => pick(rng(seed * 17 + 9), ['aca', 'scl-d', 'rnap', 'u3', 'scl-l'] as const);

/* ═══ skin score ═══ */
export const AREAS = ['face', 'chest', 'abdomen', ...['fingers', 'hand', 'forearm', 'upper arm', 'thigh', 'lower leg', 'foot'].flatMap((a) => [`${a}-r`, `${a}-l`])];
export const mrss = (m: Record<string, number>) => AREAS.reduce((a, id) => a + clamp(Math.round(m[id] ?? 0), 0, 3), 0);
export const skinKind = (m: Record<string, number>) => { const on = AREAS.filter((a) => (m[a] ?? 0) > 0); return !on.length ? 'none' : on.some((a) => /^(chest|abdomen|upper arm|thigh)/.test(a)) ? 'diffuse' : 'limited'; };

/* ═══ lung watch ═══ */
export const ratio = (fvc: number, dlco: number) => fvc / Math.max(1, dlco);
export type LungKind = 'ild' | 'ph' | 'steady';
export interface LungCase { kind: LungKind; fvc: [number, number][]; dlco: [number, number][]; bnp: number; trv: number; who: string; ab: string; breath: string }
export function lungCase(seed: number): LungCase {
  const R = rng(seed * 19 + 7); const N = normals(seed * 3 + 11); const kind = pick(R, ['ild', 'ph', 'steady'] as const);
  const f0 = 88 + R() * 16, d0 = 74 + R() * 14; const T = [0, 1, 2, 3, 4, 5, 6];
  const f = (t: number) => (kind === 'ild' ? f0 - (22 + 6 * R()) * (1 - Math.exp(-t / 2.4)) : f0 - t * 0.5); const d = (t: number) => (kind === 'ild' ? d0 - 27 * (1 - Math.exp(-t / 2.4)) : kind === 'ph' ? d0 - 33 * Math.pow(t / 6, 1.7) : d0 - t * 0.6);
  const mk = (g: (t: number) => number): [number, number][] => T.map((t) => [t, Math.round(clamp(g(t) + N() * 1.4, 25, 120))]);
  const ab = kind === 'ild' ? pick(R, ['Scl-70', 'Scl-70', 'none of the three'] as const) : kind === 'ph' ? pick(R, ['centromere', 'U3-RNP', 'centromere'] as const) : pick(R, ['centromere', 'RNA polymerase III'] as const);
  return { kind, fvc: mk(f), dlco: mk(d), bnp: Math.round(kind === 'ph' ? 380 + R() * 700 : 50 + R() * 60), trv: r1(kind === 'ph' ? 3 + R() * 0.7 : 2.1 + R() * 0.4), who: `${pick(R, ['Woman', 'Man', 'Woman'] as const)}, ${34 + Math.floor(R() * 38)}`, ab, breath: kind === 'steady' ? 'climbs two flights without stopping' : 'stops once on two flights of stairs' };
}

/* ═══ renal crisis: a log of home readings, one a day ═══ */
export type CrisisKind = 'crisis' | 'low' | 'spike' | 'quiet';
export interface CrisisDay { sys: number; dia: number; note: string }
export interface CrisisCase { kind: CrisisKind; onset: number; usual: [number, number]; days: CrisisDay[]; who: string; risk: string }
export const CRISIS_DAYS = 14;
export function crisisCase(seed: number): CrisisCase {
  const R = rng(seed * 23 + 2); const N = normals(seed * 5 + 1); const kind = pick(R, ['crisis', 'spike', 'crisis', 'low', 'quiet'] as const);
  const us = kind === 'low' ? 92 + Math.round(R() * 6) : 104 + Math.round(R() * 16); const ud = Math.round(us * 0.63); const onset = kind === 'crisis' || kind === 'low' ? 4 + Math.floor(R() * 6) : 99; const spike = 3 + Math.floor(R() * 8);
  const up = kind === 'low' ? 38 : 58;
  const days = Array.from({ length: CRISIS_DAYS }, (_, d): CrisisDay => {
    const k = d >= onset ? up * (1 - Math.exp(-(d - onset + 0.9) / 1.3)) : 0; const s = kind === 'spike' && d === spike ? 42 : 0;
    const note = d === onset ? pick(R, ['New headache since the morning.', 'Blurred sight this evening.', 'Short of breath lying down.'] as const) : d > onset ? pick(R, ['Headache goes on. Less urine.', 'Nausea, very tired.', 'Urine is foamy and scant.'] as const) : s > 0 ? 'Read right after shoveling sand. Ten minutes of rest later: back to usual.' : pick(R, ['Feels well.', 'Hands are stiff, as always.', 'Cold fingers in the morning.', 'Worked all day.', 'Slept well.'] as const);
    return { sys: Math.round(us + N() * 4 + k + s), dia: Math.round(ud + N() * 3 + k * 0.62 + s * 0.5), note };
  });
  return { kind, onset, usual: [us, ud], days, who: `${pick(R, ['Man', 'Woman'] as const)}, ${36 + Math.floor(R() * 30)}`, risk: kind === 'quiet' ? 'limited skin disease for 6 years, centromere antibody' : pick(R, ['diffuse skin disease for 9 months, RNA polymerase III', 'diffuse skin disease for 14 months, on prednisone 20 mg', 'diffuse skin disease for 1 year, skin score rising'] as const) };
}
/** Teaching estimate of creatinine after days of untreated crisis, mg/dL. */
export const crisisCreat = (daysIn: number) => r1(clamp(0.8 * Math.pow(1.36, Math.max(0, daysIn)), 0.8, 9));

/* ═══ Sjogren 2016 ═══ */
export interface SjIn { strip: number /* mm in 5 min */; cup: number /* mL in 15 min */; stain: number; ro: boolean; focus: number | null; drug: string; stop: string }
export const sjPoints = (x: SjIn) => ({ strip: x.strip <= 5 ? 1 : 0, cup: x.cup / 15 <= 0.1 + 1e-9 ? 1 : 0, stain: x.stain >= 5 ? 1 : 0, ro: x.ro ? 3 : 0, focus: x.focus !== null && x.focus >= 1 ? 3 : 0 });
export const sjSum = (x: SjIn) => Object.values(sjPoints(x)).reduce((a, b) => a + b, 0);
export type SjCall = 'yes' | 'biopsy' | 'no' | 'first';
export const sjCall = (x: SjIn): SjCall => (x.drug || x.stop ? 'first' : sjSum(x) >= 4 ? 'yes' : x.focus === null && sjSum(x) >= 1 ? 'biopsy' : 'no');
export function sjCase(seed: number): SjIn & { who: string } {
  const R = rng(seed * 29 + 4); const dry = R() < 0.72; const ro = R() < (dry ? 0.5 : 0.15); const q = R();
  return { strip: Math.round(dry ? 1 + R() * 7 : 8 + R() * 20), cup: r1(dry ? 0.3 + R() * 1.9 : 2.2 + R() * 4), stain: Math.round(dry ? 2 + R() * 9 : R() * 4), ro, focus: !ro && R() < 0.45 ? r1(R() < 0.5 ? 1 + R() * 3 : R() * 0.9) : null, drug: q < 0.14 ? pick(R, ['amitriptyline every night', 'oxybutynin twice a day', 'diphenhydramine for sleep'] as const) : '', stop: q > 0.9 ? pick(R, ['neck radiation for a tonsil cancer', 'active hepatitis C'] as const) : '', who: `${pick(R, ['Woman', 'Woman', 'Man'] as const)}, ${28 + Math.floor(R() * 45)}` };
}
export const SJ_FLAGS = ['gland', 'nodes', 'raynaud', 'ro', 'rf', 'band', 'c4'] as const;
export const nhlGroup = (n: number) => (n <= 2 ? 3.8 : n <= 6 ? 39.9 : 100);

/* ═══ myositis ═══ */
export const HIGH = ['dm', 'tif', 'nxp', 'age', 'active', 'swallow', 'necrosis'] as const;
export const MID = ['cadm', 'pm', 'imnm', 'sae', 'hmgcr', 'mi2', 'mda5', 'male'] as const;
export type Tier = 'child' | 'high' | 'moderate' | 'standard';
export function cancerTier(f: Record<string, boolean>, child: boolean): { tier: Tier; high: number; mid: number } {
  const high = HIGH.filter((k) => f[k]).length, mid = MID.filter((k) => f[k]).length; return { high, mid, tier: child ? 'child' : high >= 2 ? 'high' : high === 1 || mid >= 2 ? 'moderate' : 'standard' };
}
export type CkKind = 'relapse' | 'steroid' | 'steady';
export interface CkCase { kind: CkKind; ck: [number, number][]; power: [number, number][]; pred: [number, number][]; mri: string; skin: string; who: string }
export function ckCase(seed: number): CkCase {
  const R = rng(seed * 37 + 8); const N = normals(seed * 7 + 2); const kind = pick(R, ['relapse', 'steroid', 'steady'] as const); const c0 = 2200 + R() * 3800; const M = Array.from({ length: 10 }, (_, i) => i);
  const turn = 5; const predAt = (m: number) => (kind === 'steroid' ? (m < 2 ? 60 : 50 - (m - 2) * 1.4) : kind === 'relapse' ? Math.max(5, 60 * Math.pow(0.58, m)) : Math.max(7.5, 60 * Math.pow(0.7, m)));
  const ckAt = (m: number) => { const q = 90 + (c0 - 90) * Math.pow(0.3, m); return kind === 'relapse' && m > turn ? q + c0 * 0.16 * (m - turn) : q; };
  const pw = (m: number) => { const q = 88 - 48 * Math.pow(0.55, m); return kind === 'relapse' && m > turn ? q - 8.5 * (m - turn) : kind === 'steroid' && m > 3 ? q - 5 * (m - 3) : q; };
  return { kind, ck: M.map((m) => [m, Math.round(clamp(ckAt(m) * (1 + N() * 0.06), 45, 8000))]), power: M.map((m) => [m, Math.round(clamp(pw(m) + N() * 1.5, 15, 100))]), pred: M.map((m) => [m, Math.round(predAt(m) * 2) / 2]), mri: kind === 'relapse' ? 'bright swelling in both thighs' : kind === 'steroid' ? 'thin muscle, no swelling' : 'no swelling', skin: kind === 'relapse' ? 'new violet rash on the eyelids' : 'clear', who: `${pick(R, ['Woman', 'Man'] as const)}, ${29 + Math.floor(R() * 40)}` };
}
export type WeakKind = 'prox' | 'ibm' | 'stiff' | 'nerve';
export interface WeakCase { kind: WeakKind; arm: number; rise: number; fist: number; foot: number; pain: boolean; ck: number; who: string; story: string }
export function weakCase(seed: number): WeakCase {
  const R = rng(seed * 41 + 6); const kind = pick(R, ['prox', 'ibm', 'stiff', 'nerve'] as const); const j = (v: number) => clamp(v + (R() - 0.5) * 0.12, 0.05, 1);
  const age = kind === 'ibm' ? 58 + Math.floor(R() * 20) : kind === 'stiff' ? 62 + Math.floor(R() * 20) : kind === 'prox' ? 8 + Math.floor(R() * 55) : 30 + Math.floor(R() * 40);
  const p = { prox: [0.45, 0.4, 0.97, 0.95], ibm: [0.85, 0.5, 0.3, 0.8], stiff: [0.97, 0.97, 1, 1], nerve: [1, 0.95, 0.6, 0.25] }[kind];
  return { kind, arm: j(p[0]), rise: j(p[1]), fist: j(p[2]), foot: j(p[3]), pain: kind === 'stiff', ck: Math.round(kind === 'prox' ? (R() < 0.2 ? 130 : 900 + R() * 7000) : kind === 'ibm' ? 260 + R() * 900 : 50 + R() * 110), who: `${age < 18 ? (R() < 0.6 ? 'Girl' : 'Boy') : pick(R, ['Woman', 'Man'] as const)}, ${age}`, story: { prox: 'Stairs and hair washing got harder over 3 months.', ibm: 'Falls and a weak grip, slowly worse over 4 years.', stiff: 'Cannot get out of bed for the first hour. Came on in 2 weeks.', nerve: 'Trips over the rug. Feet feel numb.' }[kind] };
}

/* ═══ doses for juvenile dermatomyositis ═══ */
export const bsa = (kg: number, cm: number) => Math.sqrt((Math.max(1, kg) * Math.max(30, cm)) / 3600);
export const capped = (v: number, cap: number) => Math.min(Math.max(0, v), cap);
export function jdmDoses(kg: number, cm: number, mtx: number, pred: number) {
  const b = bsa(kg, cm); return { bsa: b, pulse: Math.round(capped(30 * kg, 1000)), pred: Math.round(capped(pred * kg, 60)), mtx: Math.round(capped(mtx * b, 30) * 2) / 2, mtxRaw: mtx * b, ivig: r1(capped(2 * kg, 70)) };
}

const base: SscIn = { mcp: false, fingers: 1, tips: 0, tel: true, nail: true, lung: false, ray: true, ab: true };
export const TESTS: SelfTest[] = [
  ['SSc points: puffy 2, telangiectasia 2, nailfold 2, Raynaud 3, antibody 3', sscPoints(base), 12, 0],
  ['SSc points: thick skin past the MCP joints alone', sscPoints({ mcp: true, fingers: 0, tips: 0, tel: false, nail: false, lung: false, ray: false, ab: false }), 9, 0],
  ['SSc points: sclerodactyly 4 and pits 3', sscPoints({ mcp: false, fingers: 2, tips: 2, tel: false, nail: false, lung: false, ray: false, ab: false }), 7, 0],
  ['Sjogren points: Ro 3, strip 4 mm, cup 0.9 mL in 15 min', sjSum({ strip: 4, cup: 0.9, stain: 2, ro: true, focus: null, drug: '', stop: '' }), 5, 0],
  ['Sjogren points: cup of 1.5 mL is at the cut-off', sjPoints({ strip: 9, cup: 1.5, stain: 0, ro: false, focus: null, drug: '', stop: '' }).cup, 1, 0],
  ['FVC 94 over DLCO 48', ratio(94, 48), 1.958, 0.001],
  ['centromere lung pressure midway between 10 and 15 years', organAt('aca', 'ph', 12.5), 12.1, 0.001],
  ['IVIG 2 g/kg at 20 kg', jdmDoses(20, 112, 15, 2).ivig, 40, 0],
  ['IVIG cap at 50 kg', jdmDoses(50, 160, 15, 2).ivig, 70, 0],
  ['body surface 20 kg, 112 cm', bsa(20, 112), 0.789, 0.001],
  ['methotrexate 15 mg/m2 at 0.789 m2, to the nearest 0.5 mg', jdmDoses(20, 112, 15, 2).mtx, 12, 0],
  ['skin score ceiling', mrss(Object.fromEntries(AREAS.map((a) => [a, 3]))), 51, 0],
  ['skin areas', AREAS.length, 17, 0],
];
