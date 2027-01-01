import type { SelfTest } from './types';
import { dasCrp } from './ra';
import { approach, clamp } from '@/lib/longrun';
import { rng } from '@/lib/skin';

/** Seeded numbers; the first draws are thrown away so that neighboring seeds differ. */
const gen = (seed: number) => { const r = rng(seed); r(); r(); return r; };
const pick = <T,>(r: () => number, a: T[]): T => a[Math.min(a.length - 1, Math.floor(r() * a.length))];
const int = (r: () => number, lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));
export const r1 = (v: number) => Math.round(v * 10) / 10;

/* ═════ osteoarthritis ═════ */
/** Newtons of compressive knee force per kilogram of body weight lost (Messier 2005): 40.6 N for 9.8 N of weight. */
export const loadRatio = 40.6 / 9.8;
export const loadSaved = (kgLost: number) => Math.max(0, kgLost) * loadRatio;
export const bmi = (kg: number, cm: number) => kg / Math.pow(Math.max(50, cm) / 100, 2);

export interface KneeIn { bmi: number; injury: boolean; strong: number /* 0-1 */; lining: number /* 0-1 */; nerves: number /* 0-1, poor sleep and worry */ }
/** Share of cartilage lost after t years. A teaching model: weight and injury raise the speed. */
export const wornAt = (k: KneeIn, t: number) => clamp(1 - Math.exp(-0.022 * (1 + Math.max(0, k.bmi - 24) * 0.06) * (k.injury ? 2.6 : 1) * (1.25 - 0.4 * k.strong) * t), 0, 0.97);
/** Pain 0 to 10. Structure gives at most 3 points of it. */
export const kneePain = (k: KneeIn, worn: number) => { const p = { joint: 3 * worn, lining: 3 * k.lining * (0.35 + 0.65 * clamp(worn * 3, 0, 1)), load: 1.6 * clamp((k.bmi - 22) / 20, 0, 1) * clamp(worn * 3, 0, 1), nerves: 2.6 * k.nerves, muscle: -1.8 * k.strong }; return { p, sum: clamp(p.joint + p.lining + p.load + p.nerves + p.muscle + 0.6, 0, 10) }; };

export interface KneeFilm { spur: number; narrow: number; scler: number; deform: number }
/** Kellgren-Lawrence grade from drawn features. */
export const klOf = (f: KneeFilm): number => (f.narrow >= 0.8 && f.spur >= 0.6 ? 4 : f.narrow >= 0.35 && f.spur >= 0.3 ? 3 : f.spur >= 0.3 ? 2 : f.spur >= 0.08 || f.narrow >= 0.08 ? 1 : 0);
export function klCase(seed: number): KneeFilm & { grade: number } {
  const r = gen(seed * 7 + 3); const g = int(r, 0, 4); const u = (a: number, b: number) => a + r() * (b - a);
  const f: KneeFilm = g === 0 ? { spur: 0, narrow: 0, scler: 0, deform: 0 } : g === 1 ? { spur: u(0.13, 0.2), narrow: u(0, 0.1), scler: 0, deform: 0 } : g === 2 ? { spur: u(0.36, 0.52), narrow: u(0, 0.16), scler: u(0, 0.1), deform: 0 }
    : g === 3 ? { spur: u(0.5, 0.72), narrow: u(0.45, 0.66), scler: u(0.3, 0.5), deform: u(0, 0.3) } : { spur: u(0.85, 1), narrow: u(0.92, 1), scler: u(0.8, 1), deform: u(0.7, 1) };
  return { ...f, grade: klOf(f) };
}

/** What a treatment adds over its comparison, in points of 100 pain (higher = more relief). */
export interface Effect { id: string; name: string; add: number; lo?: number; hi?: number; base?: number; when: string; vs: string; note: string; verdict: 'for' | 'maybe' | 'against'; src: string }
export const EFFECTS: Effect[] = [
  { id: 'ex', name: 'Exercise, knee', add: 8.7, lo: 5.7, hi: 11.7, when: 'after the program', vs: 'attention only', note: 'Function gained 11.3 points. Lasts while the person keeps moving. 139 trials.', verdict: 'for', src: 'ex' },
  { id: 'sema', name: 'Semaglutide, knee and obesity', add: 14.2, base: 27.5, when: '68 weeks', vs: 'placebo injection plus diet and exercise', note: 'Weight fell 13.7% against 3.2%. No interval in the abstract.', verdict: 'maybe', src: 'step9' },
  { id: 'ias', name: 'Steroid injection, knee', add: 10, lo: 5.5, hi: 14.5, when: 'pooled, mostly first weeks', vs: 'sham injection', note: '1 cm of 10. Gone at 26 weeks. The interval is scaled by us from the effect size (0.22 to 0.58).', verdict: 'for', src: 'ias' },
  { id: 'pred', name: 'Prednisolone 10 mg, inflamed hand', add: 16.5, lo: 6.9, hi: 26.1, base: 5.2, when: '6 weeks', vs: 'placebo', note: 'Only for a short flare. The gain is lost when it stops, and bone pays for long use.', verdict: 'maybe', src: 'hope' },
  { id: 'mtxh', name: 'Methotrexate, inflamed hand', add: 9.9, lo: 0.6, hi: 19.3, base: 7.7, when: '6 months', vs: 'placebo', note: '20 mg a week. The guideline supports it for erosive hand disease only.', verdict: 'maybe', src: 'methods' },
  { id: 'mtxk', name: 'Methotrexate, knee', add: 7.9, lo: 0.8, hi: 15.1, base: 6, when: '6 months', vs: 'placebo', note: 'Positive trial of 155, yet the 2026 summary advises against it for the knee.', verdict: 'against', src: 'promote' },
  { id: 'apap', name: 'Acetaminophen, knee and hip', add: 3.2, lo: 1, hi: 5.4, base: 23, when: '3 weeks to 3 months', vs: 'placebo', note: 'Too small for most people to feel.', verdict: 'maybe', src: 'apap' },
  { id: 'ha', name: 'Hyaluronic acid, knee', add: 2, when: 'large trials', vs: 'placebo injection', note: 'Serious events 3.7 against 2.5 of 100.', verdict: 'against', src: 'visc' },
];

/** Lifetime chance of a second operation in percent: read at age 52, about 60, and 70 or more (Bayliss 2017); straight lines between. */
const REV = { kneeM: [[52, 35], [60, 15], [70, 5], [90, 5]], hipM: [[52, 29.6], [60, 15], [70, 5], [90, 5]], kneeF: [[52, 20], [70, 5], [90, 5]] } as Record<string, [number, number][]>;
export type RevKey = 'kneeM' | 'hipM' | 'kneeF';
export function revision(key: RevKey, age: number) { const p = REV[key]; const a = clamp(age, p[0][0], 90); const i = Math.max(1, p.findIndex((q) => q[0] >= a)); const [x0, y0] = p[i - 1], [x1, y1] = p[i]; return y0 + ((a - x0) / (x1 - x0)) * (y1 - y0); }

/* ═════ soft tissue ═════ */
export type ShDx = 'cuff' | 'tear' | 'frozen' | 'ac' | 'worn';
export interface Shoulder { dx: ShDx; active: number; passive: number; er: number; arc: [number, number]; lag: boolean; film: string; story: string }
export function shoulder(dx: ShDx, seed: number): Shoulder {
  const r = gen(seed * 11 + 5);
  const S: Record<ShDx, () => Omit<Shoulder, 'dx'>> = {
    cuff: () => ({ active: int(r, 165, 176), passive: 178, er: int(r, 60, 75), arc: [int(r, 58, 66), int(r, 114, 124)], lag: false, film: 'normal', story: pick(r, ['painter, 46, night pain on the outer arm', 'swimmer, 17, pain after doubling the distance', 'nurse, 52, pain putting on a coat']) }),
    tear: () => ({ active: int(r, 40, 72), passive: 176, er: int(r, 62, 75), arc: [20, 75], lag: true, film: 'upper arm bone rides high', story: pick(r, ['man of 69 who fell on the ice and cannot lift the arm', 'woman of 74 who caught herself on a rail, weak since']) }),
    frozen: () => { const p = int(r, 75, 105); return { active: p - int(r, 2, 6), passive: p, er: int(r, 5, 22), arc: [int(r, 30, 45), p], lag: false, film: 'normal', story: pick(r, ['woman of 51 with diabetes, 4 months', 'man of 57 after weeks in a sling']) }; },
    ac: () => ({ active: int(r, 168, 178), passive: 178, er: int(r, 62, 75), arc: [int(r, 148, 154), 180], lag: false, film: 'small spurs at the collarbone end', story: pick(r, ['weight lifter of 38, pain on top of the shoulder', 'woman of 63, sore when she reaches across']) }),
    worn: () => { const p = int(r, 100, 125); return { active: p - int(r, 3, 8), passive: p, er: int(r, 18, 32), arc: [10, p], lag: false, film: 'space gone, spurs below', story: pick(r, ['retired mason of 73, 6 years of grinding', 'woman of 68 with an old fracture']) }; },
  };
  return { dx, ...S[dx]() };
}
export const shoulderCase = (seed: number): Shoulder => shoulder(pick(gen(seed * 5 + 1), ['cuff', 'tear', 'frozen', 'ac', 'worn'] as ShDx[]), seed);
/** The rule the hands follow: which finding decides. */
export function readShoulder(s: Pick<Shoulder, 'active' | 'passive' | 'er' | 'arc' | 'lag' | 'film'>): ShDx { if (s.passive < 150 && s.er < 45) return s.film === 'normal' ? 'frozen' : 'worn'; if (s.lag || s.passive - s.active > 50) return 'tear'; return s.arc[0] > 130 ? 'ac' : 'cuff'; }
export const postTest = (pre: number, lr: number) => { const p = clamp(pre, 0.001, 0.999); const o = (p / (1 - p)) * Math.max(0, lr); return o / (1 + o); };

/* ═════ fibromyalgia ═════ */
export interface Area { id: string; name: string; region: 0 | 1 | 2 | 3 | 4; counts: boolean }
/** Regions: 0 left upper, 1 right upper, 2 left lower, 3 right lower, 4 axis. Jaw, chest and abdomen do not count toward regions. */
export const AREAS: Area[] = [
  ...(['l', 'r'] as const).flatMap((s, i) => { const w = s === 'l' ? 'left' : 'right'; const up = i as 0 | 1, lo = (i + 2) as 2 | 3; return [
    { id: `jaw-${s}`, name: `${w} jaw`, region: up, counts: false }, { id: `sho-${s}`, name: `${w} shoulder`, region: up, counts: true }, { id: `uarm-${s}`, name: `${w} upper arm`, region: up, counts: true }, { id: `larm-${s}`, name: `${w} lower arm`, region: up, counts: true },
    { id: `hip-${s}`, name: `${w} hip or buttock`, region: lo, counts: true }, { id: `uleg-${s}`, name: `${w} upper leg`, region: lo, counts: true }, { id: `lleg-${s}`, name: `${w} lower leg`, region: lo, counts: true }]; }),
  { id: 'neck', name: 'neck', region: 4, counts: true }, { id: 'uback', name: 'upper back', region: 4, counts: true }, { id: 'lback', name: 'lower back', region: 4, counts: true }, { id: 'chest', name: 'chest', region: 4, counts: false }, { id: 'belly', name: 'abdomen', region: 4, counts: false },
];
export const AREA: Record<string, Area> = Object.fromEntries(AREAS.map((a) => [a.id, a]));
export const sss = (x: { tired: number; wake: number; think: number; head: boolean; gut: boolean; low: boolean }) => x.tired + x.wake + x.think + Number(x.head) + Number(x.gut) + Number(x.low);
export function fmRule(ids: string[], score: number, months: number) {
  const on = ids.filter((i) => AREA[i]); const wpi = on.length; const regions = new Set(on.filter((i) => AREA[i].counts).map((i) => AREA[i].region)).size;
  const points = (wpi >= 7 && score >= 5) || (wpi >= 4 && wpi <= 6 && score >= 9); return { wpi, regions, points, spread: regions >= 4, time: months >= 3, met: points && regions >= 4 && months >= 3 };
}
export interface Knob { sleep: number; stress: number; still: number /* inactivity */; other: number /* another painful disease */ }
/** How far the pain system turns signals up: 1 is normal. A teaching model. */
export const gainTarget = (k: Knob) => 1 + 0.6 * k.sleep + 0.45 * k.stress + 0.5 * k.still + 0.3 * k.other;
export const gainAt = (from: Knob, to: Knob, week: number) => approach(gainTarget(from), gainTarget(to), 5, week);
export const heard = (signal: number, gain: number) => clamp(signal * gain, 0, 10);
export const nnt = (drug: number, control: number) => (drug - control > 0.01 ? 100 / (drug - control) : 0);
export interface FmDrug { id: string; name: string; d30?: [number, number]; d50?: [number, number]; dose: string; harm: string; src: string }
export const FMDRUGS: FmDrug[] = [
  { id: 'preg', name: 'Pregabalin', d30: [39, 28], d50: [23, 14], dose: '75 mg twice a day, 150 mg twice a day within a week, at most 225 mg twice a day. Less in kidney disease.', harm: 'Dizzy 38 v 9 of 100, sleepy 20 v 4, weight up 11 v 2. Taper over an extended period.', src: 'preg' },
  { id: 'miln', name: 'Milnacipran', d30: [40, 30], dose: '12.5 mg on day 1, up over a week to 50 mg twice a day. At most 200 mg a day.', harm: 'Nausea 37 v 20 of 100. Faster pulse, higher pressure. Boxed warning on suicidal thoughts.', src: 'miln' },
  { id: 'teen', name: 'Duloxetine, 13 to 17 years', d30: [52, 36], d50: [40, 24], dose: '30 mg a day, may rise to 60 mg.', harm: 'Nausea 25 v 15, vomiting 15 v 5 of 100. The main result missed (p 0.052). Watch mood closely.', src: 'duloteen' },
  { id: 'ton1', name: 'Cyclobenzaprine under the tongue', d30: [46, 27], d50: [23, 13], dose: '2.8 mg at bedtime for 14 days, then 5.6 mg. From age 65 stay at 2.8 mg.', harm: 'Numb mouth 23 v 1 of 100, sleepy 6 v 2. Numbers from RESILIENT. One of three trials was negative. Avoid around conception and in the first trimester.', src: 'ton2' },
];
export type PlusDx = 'inflamed' | 'amplified' | 'both';
export interface PlusCase { dx: PlusDx; tender: number; swollen: number; crp: number; pg: number; stiff: number; wpi: number; sss: number; scan: string; das: number; das0: number }
export function plusCase(seed: number): PlusCase {
  const r = gen(seed * 13 + 2); const dx = pick(r, ['inflamed', 'amplified', 'both'] as PlusDx[]); const hot = dx !== 'amplified', amp = dx !== 'inflamed';
  const swollen = hot ? int(r, 5, 10) : int(r, 0, 1); const tender = hot && !amp ? swollen + int(r, 0, 2) : hot ? int(r, 17, 25) : int(r, 12, 22); const crp = hot ? int(r, 16, 48) : int(r, 1, 4); const pg = amp ? int(r, 7, 9) : int(r, 4, 6);
  const v = { esr: 20, mg: 0 }; return { dx, tender, swollen, crp, pg, stiff: hot ? int(r, 60, 120) : int(r, 10, 45), wpi: amp ? int(r, 9, 16) : int(r, 1, 4), sss: amp ? int(r, 6, 11) : int(r, 1, 4), scan: hot ? 'blood flow in the lining of 4 or more joints' : 'no blood flow, no thick lining', das: dasCrp({ t: tender, s: swollen, crp, pg, ...v }), das0: dasCrp({ t: Math.min(tender, swollen + 1), s: swollen, crp, pg: Math.min(pg, 4), ...v }) };
}

/* ═════ bones ═════ */
/** Fracture rate against people not on steroids, by daily dose (van Staa 2000). */
export const fracRatio = (mg: number) => (mg <= 0 ? { spine: 1, hip: 1 } : mg < 2.5 ? { spine: 1.55, hip: 0.99 } : mg < 7.5 ? { spine: 2.59, hip: 1.77 } : { spine: 5.18, hip: 2.27 });
const LOSS: [number, number][] = [[0, 0], [2.5, 1.5], [5, 2.5], [7.5, 5], [10, 7], [20, 10], [30, 12], [60, 12]];
/** Percent of spine density lost in the first year at a steady dose: a teaching curve that ends at the 12% of the reviews. */
export function yearOneLoss(mg: number) { const a = clamp(mg, 0, 60); const i = Math.max(1, LOSS.findIndex((q) => q[0] >= a)); const [x0, y0] = LOSS[i - 1], [x1, y1] = LOSS[i]; return y0 + ((a - x0) / (x1 - x0)) * (y1 - y0); }
export type Drug = 'none' | 'oral' | 'zol' | 'deno' | 'teri';
const GAIN: Record<Drug, number> = { none: 0, oral: 2.5, zol: 4.1, deno: 4.4, teri: 4.8 };
export interface BoneIn { dose: number; months: number; drug: Drug; start: number; stop: number /* month the bone drug ends, 99 = goes on */; follow: boolean }
/** Spine density, percent of the start, month by month to month m. */
export function bonePath(b: BoneIn, end = 72): [number, number][] {
  let v = 100, won = 0; const out: [number, number][] = [[0, 100]]; const end2 = b.drug === 'none' ? 0 : b.stop;
  for (let m = 1; m <= end; m++) {
    const on = m <= b.months, tx = b.drug !== 'none' && m > b.start && m <= end2; let d = on ? -(m <= 12 ? yearOneLoss(b.dose) : yearOneLoss(b.dose) / 3.5) / 12 : m > b.months && v < 97 ? 0.9 / 12 : -0.3 / 12;
    if (tx) { const yr = (m - b.start) / 12; const g = (GAIN[b.drug] * (yr <= 1.5 ? 1 : 0.4)) / 12; d = Math.min(0, d) * 0.25 + g; won += g; }
    const off = m - end2; if (b.drug === 'deno' && !b.follow && off > 0 && off <= 12) d -= won / 12;
    if (b.drug === 'teri' && !b.follow && off > 0 && off <= 12) d -= (won * 0.6) / 12;
    v = clamp(v + d, 60, 125); out.push([m, v]);
  }
  return out;
}
export type Tier = 'low' | 'moderate' | 'high' | 'very high';
export interface TierIn { group: 'child' | 'young' | 'older'; dose: number; months: number; t: number; z: number; major: number; hip: number; fx: boolean }
export const fraxAdj = (major: number, hip: number, mg: number) => (mg > 7.5 ? { major: major * 1.15, hip: hip * 1.2 } : { major, hip });
export const gramsYear = (mg: number, months: number) => (mg * 30.4 * Math.min(12, months)) / 1000;
export function tier(x: TierIn): { tier: Tier; why: string[] } {
  const g = gramsYear(x.dose, x.months); const why: string[] = []; const big = x.dose >= 30 && x.months > 1;
  if (x.fx) why.push('past fragility fracture'); if (x.group !== 'child' && big) why.push('30 mg a day or more'); if (x.group !== 'child' && g >= 5) why.push(`${r1(g)} g in a year (5 or more)`);
  if (x.group === 'child') return x.fx ? { tier: 'high', why } : { tier: 'low', why: ['no fracture'] };
  if (x.group === 'young') return why.length ? { tier: 'very high', why } : x.dose >= 7.5 && x.months >= 6 && x.z < -3 ? { tier: 'moderate', why: ['7.5 mg for 6 months and Z-score under −3'] } : { tier: 'low', why: ['no other risk than the steroid'] };
  const f = fraxAdj(x.major, x.hip, x.dose);
  if (x.t <= -3.5) why.push('T-score −3.5 or lower'); if (f.major >= 30) why.push('FRAX major 30% or more'); if (f.hip >= 4.5) why.push('FRAX hip 4.5% or more');
  if (why.length) return { tier: 'very high', why };
  if (x.t <= -2.5) why.push('T-score −2.5 or lower'); if (f.major >= 20) why.push('FRAX major 20% or more'); if (f.hip >= 3) why.push('FRAX hip 3% or more');
  if (why.length) return { tier: 'high', why };
  if (x.t <= -1) why.push('T-score −1 to −2.4'); if (f.major >= 10) why.push('FRAX major 10% or more'); if (f.hip > 1) why.push('FRAX hip over 1%');
  return why.length ? { tier: 'moderate', why } : { tier: 'low', why: ['all values under the lines'] };
}
export const genant = (loss: number) => (loss < 20 ? 0 : loss < 25 ? 1 : loss <= 40 ? 2 : 3);
export type Shape = 'wedge' | 'biconcave' | 'crush';
export interface Vert { id: string; loss: number; shape: Shape }
export function spineCase(seed: number): { verts: Vert[]; bad: number } {
  const r = gen(seed * 17 + 9); const names = ['T10', 'T11', 'T12', 'L1', 'L2']; const bad = int(r, 0, 4); const loss = pick(r, [0, int(r, 21, 24), int(r, 28, 37), int(r, 44, 56)]);
  return { bad: loss ? bad : -1, verts: names.map((id, i) => ({ id, loss: i === bad && loss ? loss : int(r, 0, 7), shape: pick(r, ['wedge', 'biconcave', 'crush'] as Shape[]) })) };
}
export type Arco = 'I' | 'II' | 'IIIA' | 'IIIB' | 'IV';
export const ARCO: Arco[] = ['I', 'II', 'IIIA', 'IIIB', 'IV'];
export const arcoOf = (x: { film: boolean; crack: boolean; drop: number; worn: boolean }): Arco => (x.worn ? 'IV' : x.crack ? (x.drop > 2 ? 'IIIB' : 'IIIA') : x.film ? 'II' : 'I');
export function avnCase(seed: number) { const r = gen(seed * 19 + 4); const s = pick(r, ARCO); const who = pick(r, ['lupus, 27 years, prednisone 50 mg last year', 'leukemia, 14 years, dexamethasone pulses', 'kidney transplant, 41 years', 'dermatomyositis, 12 years, prednisone for 9 months', 'sickle cell disease, 19 years']); return { stage: s, who, size: r() < 0.5 ? 'small' : 'large' }; }

const T0: TierIn = { group: 'older', dose: 10, months: 6, t: -1.5, z: 0, major: 18, hip: 2.6, fx: false };
export const TESTS: SelfTest[] = [
  ['wr load ratio 1 kg', loadSaved(1), 4.143, 0.001], ['wr BMI 95 kg 170 cm', bmi(95, 170), 32.87, 0.01],
  ['wr fm WPI 8 SSS 7', Number(fmRule(['neck', 'sho-l', 'sho-r', 'uarm-l', 'uarm-r', 'lback', 'hip-l', 'hip-r'], 7, 8).met), 1, 0], ['wr fm WPI 5 SSS 8', Number(fmRule(['neck', 'sho-l', 'sho-r', 'hip-l', 'hip-r'], 8, 8).met), 0, 0], ['wr fm WPI 5 SSS 9', Number(fmRule(['neck', 'sho-l', 'sho-r', 'hip-l', 'hip-r'], 9, 3).met), 1, 0],
  ['wr fm jaw is no region', fmRule(['jaw-l', 'jaw-r', 'chest', 'belly', 'neck', 'sho-l', 'uarm-l'], 9, 9).regions, 2, 0], ['wr 19 areas', AREAS.length, 19, 0],
  ['wr FRAX major 18 at 10 mg', fraxAdj(18, 2.6, 10).major, 20.7, 0.001], ['wr FRAX hip 2.6 at 10 mg', fraxAdj(18, 2.6, 10).hip, 3.12, 0.001], ['wr FRAX at 7.5 mg', fraxAdj(18, 2.6, 7.5).major, 18, 0],
  ['wr tier high after correction', Number(tier(T0).tier === 'high'), 1, 0], ['wr tier moderate at 5 mg', Number(tier({ ...T0, dose: 5 }).tier === 'moderate'), 1, 0], ['wr tier fracture', Number(tier({ ...T0, dose: 5, fx: true }).tier === 'very high'), 1, 0],
  ['wr NNT 52.2 v 36.3', nnt(52.2, 36.3), 6.289, 0.001], ['wr post-test 50% LR 7.2', postTest(0.5, 7.2), 0.878, 0.001], ['wr genant 30%', genant(30), 2, 0], ['wr revision men 70', revision('kneeM', 70), 5, 0], ['wr revision men 56', revision('kneeM', 56), 25, 0.001],
  ['wr bone 30 mg one year', bonePath({ dose: 30, months: 24, drug: 'none', start: 0, stop: 99, follow: false }, 12)[12][1], 88, 0.01],
  ['wr KL drawings keep their grade', [1, 2, 3, 4, 5, 6, 7, 8].filter((s) => klCase(s).grade !== klOf(klCase(s))).length, 0, 0], ['wr shoulders read back', Array.from({ length: 30 }, (_, i) => shoulderCase(i + 1)).filter((s) => readShoulder(s) !== s.dx).length, 0, 0],
];
