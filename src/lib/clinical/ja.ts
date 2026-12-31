import { phi } from '../growth';
import { approach, clamp, normals } from '../longrun';
import { both, finger, one, toe, type Marks } from '../joints';
import { rng } from '../skin';
import type { SelfTest } from './types';

// Pure functions for juvenile arthritis, its uveitis and Still disease. No React.
const pickOf = <T,>(R: () => number, a: readonly T[]): T => a[Math.min(a.length - 1, Math.floor(R() * a.length))];
const shuffle = <T,>(R: () => number, a: readonly T[]): T[] => { const o = [...a]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };
const between = (R: () => number, a: number, b: number) => a + (b - a) * R();
const int = (R: () => number, a: number, b: number) => Math.floor(between(R, a, b + 0.999));

/* ── the seven names (ILAR) ── */
export type JType = 'oligoP' | 'oligoE' | 'polyN' | 'polyP' | 'sys' | 'psa' | 'era' | 'und';
export const TYPE_NAME: Record<JType, string> = { oligoP: 'Oligo, persistent', oligoE: 'Oligo, extended', polyN: 'Poly, RF negative', polyP: 'Poly, RF positive', sys: 'Systemic', psa: 'Psoriatic', era: 'Enthesitis-related', und: 'Undifferentiated' };
export interface JFacts { age: number; boy: boolean; early: number; late: number; fever: boolean; sysSign: boolean; psor: boolean; dact: boolean; nail: boolean; psorFam: boolean; enth: boolean; si: boolean; b27: boolean; aau: boolean; famSpa: boolean; rf2: boolean }
const NONE: JFacts = { age: 4, boy: false, early: 1, late: 1, fever: false, sysSign: false, psor: false, dact: false, nail: false, psorFam: false, enth: false, si: false, b27: false, aau: false, famSpa: false, rf2: false };
const sum = (...b: boolean[]) => b.filter(Boolean).length;
/** Which exclusions a to e are present. */
export function exclusions(f: JFacts) {
  return { a: f.psor || f.psorFam, b: f.b27 && f.boy && f.age > 6, c: f.famSpa, d: f.rf2, e: f.fever && f.sysSign };
}
/** The ILAR name. More than one fit, or none, is undifferentiated. The named patterns (psoriatic, enthesitis-related) go before a plain joint count, as clinics do. */
export function classify(f: JFacts): { type: JType; hits: JType[]; blocked: string[] } {
  const x = exclusions(f); const hits: JType[] = []; const blocked: string[] = [];
  const put = (t: JType, fits: boolean, no: (keyof typeof x)[]) => { if (!fits) return; const hit = no.filter((k) => x[k]); if (hit.length) blocked.push(`${TYPE_NAME[t]} by exclusion ${hit.join(' and ')}`); else hits.push(t); };
  put('sys', f.fever && f.sysSign, ['a', 'b', 'c', 'd']);
  put(f.late > 4 ? 'oligoE' : 'oligoP', f.early >= 1 && f.early <= 4, ['a', 'b', 'c', 'd', 'e']);
  put('polyN', f.early >= 5 && !f.rf2, ['a', 'b', 'c', 'd', 'e']);
  put('polyP', f.early >= 5 && f.rf2, ['a', 'b', 'c', 'e']);
  put('psa', f.psor || sum(f.dact, f.nail, f.psorFam) >= 2, ['b', 'c', 'd', 'e']);
  put('era', (f.early > 0 && f.enth) || sum(f.si, f.b27, f.boy && f.age > 6, f.aau, f.famSpa) >= 2, ['a', 'd', 'e']);
  const named = hits.filter((h) => h === 'psa' || h === 'era' || h === 'sys'); const left = named.length ? named : hits;
  return { type: left.length === 1 ? left[0] : 'und', hits, blocked };
}
export interface JChild { f: JFacts; course: { m: number; marks: Marks }[]; ana: boolean; crp: number; type: JType; hits: JType[]; blocked: string[]; key: string }
const BIG = ['knee', 'ankle', 'elbow', 'wrist'] as const;
const pairs = (R: () => number, n: number) => shuffle(R, ['wrist', 'mcp2', 'mcp3', 'pip2', 'pip3', 'pip4', 'knee', 'ankle', 'elbow', 'hip', 'mcp4', 'mtp2']).slice(0, n);
/** A new child from a seed: joints that appear over 12 months, skin, family and blood. */
export function jiaChild(seed: number): JChild {
  const R = rng(seed * 7 + 3); const want = (['oligoP', 'polyN', 'era', 'sys', 'oligoE', 'psa', 'polyP', 'und'] as const)[(seed + Math.floor(R() * 3)) % 8]; const s = R() < 0.5 ? 'r' : 'l'; const o = s === 'r' ? 'l' : 'r';
  const f: JFacts = { ...NONE }; let course: JChild['course'] = []; let ana = false, crp = 3; let key = '';
  const add = (m: number, marks: Marks) => { if (Object.keys(marks).length) course.push({ m, marks }); };
  if (want === 'oligoP' || want === 'oligoE') {
    f.age = int(R, 1, 5); f.boy = R() < 0.25; ana = R() < 0.8; crp = pickOf(R, [1, 2, 4, 9]); const b = shuffle(R, BIG); add(1, one([want === 'oligoE' ? pickOf(R, ['ankle', 'wrist'] as const) : 'knee'], s)); if (R() < 0.6) add(4, one([b.find((k) => k !== 'knee' && k !== 'ankle' && k !== 'wrist') ?? 'elbow'], o));
    if (want === 'oligoE') { add(8, both(['pip2', 'knee'])); add(10, one(['mcp3'], o)); }
    key = want === 'oligoE' ? 'Few joints before month 6 and more than 4 after it.' : 'Never more than 4 joints.';
  } else if (want === 'polyN') {
    f.age = R() < 0.5 ? int(R, 1, 4) : int(R, 6, 12); f.boy = R() < 0.25; ana = R() < 0.5; crp = int(R, 8, 45); const p = pairs(R, 5); add(1, both(p.slice(0, 2))); add(3, both(p.slice(2, 4))); add(8, both(p.slice(4)));
    key = 'Five or more joints within 6 months, rheumatoid factor negative.';
  } else if (want === 'polyP') {
    f.age = int(R, 10, 15); f.boy = R() < 0.15; f.rf2 = true; ana = R() < 0.5; crp = int(R, 20, 70); add(1, both(['mcp2', 'mcp3', 'wrist'])); add(3, both(pairs(R, 6).filter((k) => !['mcp2', 'mcp3', 'wrist'].includes(k)).slice(0, 2)));
    key = 'Five or more joints and rheumatoid factor positive twice, 3 months apart.';
  } else if (want === 'sys') {
    f.age = int(R, 1, 11); f.boy = R() < 0.5; f.fever = true; f.sysSign = true; crp = int(R, 90, 210); add(1, both(['wrist'], 'tender')); add(2, both(R() < 0.5 ? ['wrist', 'knee'] : ['knee', 'ankle', 'wrist']));
    key = 'Daily fever spikes and rash decide, whatever the joint count.';
  } else if (want === 'psa') {
    f.age = int(R, 2, 13); f.boy = R() < 0.4; f.dact = true; if (R() < 0.5) f.nail = true; else f.psorFam = true; if (R() < 0.4) f.psor = true; ana = R() < 0.4; crp = int(R, 3, 25); add(1, R() < 0.5 ? toe(int(R, 2, 4), s) : finger(int(R, 2, 4), s)); add(3, one(['knee'], o));
    key = 'Arthritis with psoriasis, or with two of dactylitis, nail pits and psoriasis in a parent or sibling.';
  } else if (want === 'era') {
    f.age = int(R, 8, 15); f.boy = R() < 0.8; f.enth = true; f.b27 = R() < 0.7; f.si = R() < 0.5; f.famSpa = R() < 0.3; crp = int(R, 2, 40); add(1, { ...one([R() < 0.5 ? 'knee' : 'ankle'], s), ...one(['achilles'], s, 'tender') }); add(4, { ...one([R() < 0.5 ? 'hip' : 'midfoot'], o), ...both(['patella'], 'tender') });
    key = 'Arthritis together with tender tendon insertions.';
  } else {
    f.age = int(R, 2, 5); f.boy = R() < 0.4; f.psorFam = true; ana = R() < 0.7; crp = int(R, 1, 12); add(1, one(['knee'], s)); if (R() < 0.6) add(3, one(['ankle'], s));
    key = 'Looks like oligoarthritis, but psoriasis in a parent or sibling excludes it, and there is not enough for psoriatic arthritis.';
  }
  course = course.sort((a, b) => a.m - b.m); f.early = countAt(course, 6); f.late = countAt(course, 12);
  const c = classify(f);
  return { f, course, ana, crp, ...c, key };
}
export const marksAt = (course: JChild['course'], m: number): Marks => Object.assign({}, ...course.filter((c) => c.m <= m).map((c) => c.marks)) as Marks;
const ENTH = new Set(['achilles', 'patella', 'tubercle', 'epicondyle', 'trochanter']);
export const countAt = (course: JChild['course'], m: number) => Object.keys(marksAt(course, m)).filter((k) => !ENTH.has(k.replace(/-[rl]$/, ''))).length;

/* ── few joints now: will they stay few? ── */
export interface Spread { first: string[]; counts: number[]; ext: boolean; risk: boolean; chance: number; when: number }
/** Counts at month 0 to 24. Half extend; an early ankle or wrist raises the chance (our split: 65 vs 35 in 100). */
export function spread(seed: number): Spread {
  const R = rng(seed * 13 + 5); const risk = R() < 0.5; const chance = risk ? 65 : 35; const ext = R() * 100 < chance; const s = R() < 0.5 ? 'r' : 'l';
  const first = risk ? [`${R() < 0.5 ? 'ankle' : 'wrist'}-${s}`, ...(R() < 0.5 ? [`knee-${s}`] : [])] : [`knee-${s}`, ...(R() < 0.4 ? [`elbow-${s}`] : [])];
  const when = int(R, 7, 14); const top = ext ? int(R, 6, 11) : Math.min(4, first.length + int(R, 0, 2));
  const counts = Array.from({ length: 25 }, (_, m) => (m <= 6 ? Math.min(4, first.length + (m > 3 && top > first.length ? 1 : 0)) : ext && m >= when ? Math.min(top, 4 + Math.ceil(((m - when + 1) / 5) * (top - 4))) : Math.min(4, Math.max(first.length, Math.min(top, first.length + 1)))));
  return { first, counts, ext, risk, chance, when };
}

/* ── not JIA ── */
export type Mimic = 'jia' | 'leukemia' | 'septic' | 'bleed' | 'grow' | 'thorn';
export const MIMIC_NAME: Record<Mimic, string> = { jia: 'JIA', leukemia: 'Leukemia', septic: 'Joint or bone infection', bleed: 'Bleeding disorder', grow: 'Growing pains', thorn: 'Splinter in the joint' };
export interface MimicCase { dx: Mimic; age: number; boy: boolean; weeks: string; marks: Marks; hours: number[]; rows: [string, string, boolean][]; clue: string; next: string }
/** Pain over the 24 hours, 0 to 10, by cause. */
const DAY: Record<Mimic, (h: number) => number> = {
  jia: (h) => (h >= 6 && h < 11 ? 7 - (h - 6) * 1.2 : h >= 11 && h < 20 ? 1.6 : h < 6 ? 0.6 : 2), leukemia: (h) => (h < 6 || h >= 22 ? 8 : 4), septic: () => 9,
  bleed: (h) => (h >= 15 && h < 24 ? 7.5 : 3.5), grow: (h) => (h >= 19 && h < 24 ? 6.5 - Math.abs(h - 21) * 1.5 : 0), thorn: (h) => (h >= 8 && h < 21 ? 4 : 2),
};
export function mimicCase(seed: number): MimicCase {
  const R = rng(seed * 11 + 1); const dx = (['jia', 'leukemia', 'grow', 'septic', 'jia', 'bleed', 'thorn', 'leukemia'] as const)[(seed + Math.floor(R() * 2)) % 8]; const s = R() < 0.5 ? 'r' : 'l'; const o = s === 'r' ? 'l' : 'r';
  const j = pickOf(R, ['knee', 'ankle', 'elbow'] as const); const wbc = (a: number, b: number) => `${between(R, a, b).toFixed(1)} ×10⁹/L`; const plt = (a: number, b: number) => `${int(R, a, b)} ×10⁹/L`; const crp = (a: number, b: number) => `${int(R, a, b)} mg/L`;
  const hours = Array.from({ length: 24 }, (_, h) => clamp(DAY[dx](h), 0, 10));
  const base = { dx, hours, boy: dx === 'bleed' ? true : R() < 0.5 };
  if (dx === 'jia') return { ...base, age: int(R, 2, 9), weeks: `${int(R, 7, 16)} weeks`, marks: { ...one([j], s), ...(R() < 0.5 ? one(['ankle'], o) : {}) }, rows: [['Fever', 'none', false], ['Night', 'sleeps', false], ['White cells', wbc(6, 10), false], ['Platelets', plt(280, 430), false], ['CRP', crp(1, 18), false]], clue: 'Stiff in the morning, better by noon, a swollen joint for more than 6 weeks, a well child.', next: 'Slit lamp exam and rheumatology.' };
  if (dx === 'leukemia') return { ...base, age: int(R, 3, 10), weeks: `${int(R, 3, 9)} weeks`, marks: { ...one([j], s), ...both(['hip', 'shoulder'], 'tender') }, rows: [['Fever', '100.8 °F (38.2 °C)', true], ['Night', 'wakes and cries', true], ['White cells', wbc(2.4, 3.9), true], ['Platelets', plt(150, 225), true], ['CRP', crp(35, 95), true]], clue: 'Night pain, low white cells, and platelets that are not high although the CRP is. No blasts does not clear the child.', next: 'Smear and marrow before any steroid.' };
  if (dx === 'septic') return { ...base, age: int(R, 1, 8), weeks: `${int(R, 1, 3)} days`, marks: one([j], s), rows: [['Fever', '103.1 °F (39.5 °C)', true], ['Movement', 'holds the joint still, no weight on it', true], ['White cells', wbc(15, 22), true], ['Platelets', plt(350, 480), false], ['CRP', crp(80, 190), true]], clue: 'Days, not weeks. One joint, fever, and a child who will not let it move.', next: 'Aspirate the joint and give antibiotics in hospital today.' };
  if (dx === 'bleed') return { ...base, age: int(R, 1, 6), weeks: 'started this afternoon, third time', marks: one([j], s), rows: [['Fever', 'none', false], ['Skin', 'large bruises on the shins', true], ['Mother\'s brother', 'bled after a tooth was pulled', true], ['White cells', wbc(6, 10), false], ['aPTT', `${int(R, 62, 95)} seconds`, true]], clue: 'A joint that fills within hours after little or no fall, bruises, and a boy with an affected uncle.', next: 'Factor VIII and IX. Do not put a needle in before hematology is called.' };
  if (dx === 'grow') return { ...base, age: int(R, 4, 10), weeks: `${int(R, 4, 12)} months, on and off`, marks: {}, rows: [['Fever', 'none', false], ['Place', 'both shins and calves', false], ['Morning', 'runs to school', false], ['Limp', 'never', false], ['Examination', 'normal', false]], clue: 'Both legs, evenings only, never a limp, never a swollen joint, normal examination.', next: 'Massage and reassurance. No blood tests if the examination is normal.' };
  return { ...base, age: int(R, 3, 11), weeks: `${int(R, 4, 10)} weeks`, marks: one(['knee'], s), rows: [['Fever', 'none', false], ['Story', 'fell in the palm garden 2 months ago', true], ['Antibiotics', 'better for a week, then back', true], ['White cells', wbc(6, 11), false], ['CRP', crp(4, 22), false]], clue: 'One joint, a fall into plants, better and worse with antibiotics. Film normal: thorns do not show.', next: 'Ultrasound for the splinter, then surgical wash-out.' };
}

/* ── leg length ── */
/** Difference in cm at an age: positive = the leg with arthritis is longer. Teaching model with the 1981 series as anchor: overgrowth up to 3 cm before 9, early closure after. */
export function legDiff(onset: number, activeYears: number, age: number, boy: boolean): number {
  const t = Math.max(0, age - onset), act = Math.max(0, activeYears); if (t <= 0 || act <= 0) return 0;
  if (onset < 9) { const top = 3 - (onset - 1) * 0.13; const run = Math.min(t, act); const peak = top * (1 - Math.pow(0.5, run / 1.6)); return Math.max(0, peak * Math.pow(0.93, Math.max(0, t - act))); }
  const end = boy ? 16 : 14; const closed = Math.max(0, Math.min(age, end) - (onset + 1)); return act < 1 ? 0 : -Math.min(5, closed * 1.6 * Math.min(1, act / 3));
}
export const legAdvice = (d: number) => (Math.abs(d) < 0.5 ? 'No action. Measure again in 6 months.' : Math.abs(d) < 2 ? 'A shoe lift if the child needs it. Measure every 6 months: it can shrink.' : 'Orthopedic opinion: slowing the growth plate of the longer leg at the right age.');

/* ── JADAS ── */
export const esrPts = (esr: number) => clamp((esr - 20) / 10, 0, 10);
export const jadas10 = (doc: number, par: number, joints: number, esr: number) => clamp(doc, 0, 10) + clamp(par, 0, 10) + Math.min(10, Math.max(0, joints)) + esrPts(esr);
export const cjadas10 = (doc: number, par: number, joints: number) => clamp(doc, 0, 10) + clamp(par, 0, 10) + Math.min(10, Math.max(0, joints));
export type Band = 'inactive' | 'minimal' | 'moderate' | 'high';
export const CUTS = { jadas: { few: [1.4, 4, 13], many: [2.7, 6, 17] }, cjadas: { few: [1.1, 4, 12], many: [2.5, 5, 16] } } as const;
export const bandOf = (v: number, cuts: readonly number[]): Band => { const x = Math.round(v * 10) / 10; return x <= cuts[0] ? 'inactive' : x <= cuts[1] ? 'minimal' : x <= cuts[2] ? 'moderate' : 'high'; };

/* ── doses ── */
export const bsa = (kg: number, cm: number) => Math.sqrt((Math.max(1, kg) * Math.max(30, cm)) / 3600);
export interface Dose { id: string; name: string; kind: string; from: number; minKg: number; how: (kg: number, m2: number) => { mg: number; unit: string; every: string; rule: string }; note: string; src: string }
const steps = (kg: number, s: [number, number][]) => s.reduce((a, [w, d]) => (kg >= w ? d : a), s[0][1]);
export const DOSES: Dose[] = [
  { id: 'mtx', name: 'Methotrexate', kind: 'csDMARD', from: 2, minKg: 0, how: (_, m2) => ({ mg: 10 * m2, unit: 'mg by mouth', every: 'once a WEEK', rule: `10 mg/m² × ${m2.toFixed(2)} m²` }), note: 'Label start. Above 20 mg/m² marrow harm rises. With folic acid. Never daily.', src: 'ja-mtx' },
  { id: 'etn', name: 'Etanercept', kind: 'TNF blocker', from: 2, minKg: 0, how: (kg) => ({ mg: Math.min(50, 0.8 * kg), unit: 'mg under the skin', every: 'every week', rule: `0.8 mg/kg, max 50 mg` }), note: 'Good for joints and heels, poor for uveitis and bowel disease.', src: 'ja-etn' },
  { id: 'ada', name: 'Adalimumab', kind: 'TNF blocker', from: 2, minKg: 10, how: (kg) => ({ mg: steps(kg, [[0, 10], [15, 20], [30, 40]]), unit: 'mg under the skin', every: 'every 2 weeks', rule: 'steps at 15 and 30 kg' }), note: 'First choice when the eye is inflamed.', src: 'ja-ada' },
  { id: 'gol', name: 'Golimumab IV', kind: 'TNF blocker', from: 2, minKg: 0, how: (_, m2) => ({ mg: 80 * m2, unit: 'mg by vein', every: 'weeks 0 and 4, then every 8 weeks', rule: `80 mg/m² × ${m2.toFixed(2)} m²` }), note: 'Clinic infusion: useful when injections at home fail.', src: 'ja-kan' },
  { id: 'tocp', name: 'Tocilizumab IV, many joints', kind: 'IL-6 blocker', from: 2, minKg: 0, how: (kg) => ({ mg: (kg < 30 ? 10 : 8) * kg, unit: 'mg by vein', every: 'every 4 weeks', rule: `${kg < 30 ? 10 : 8} mg/kg` }), note: 'Hides fever and CRP. The rule changes at 30 kg.', src: 'ja-toc' },
  { id: 'tocs', name: 'Tocilizumab IV, systemic', kind: 'IL-6 blocker', from: 2, minKg: 0, how: (kg) => ({ mg: (kg < 30 ? 12 : 8) * kg, unit: 'mg by vein', every: 'every 2 weeks', rule: `${kg < 30 ? 12 : 8} mg/kg` }), note: 'Higher and twice as often as for joints alone.', src: 'ja-toc' },
  { id: 'aba', name: 'Abatacept', kind: 'T-cell signal blocker', from: 2, minKg: 10, how: (kg) => ({ mg: steps(kg, [[0, 50], [25, 87.5], [50, 125]]), unit: 'mg under the skin', every: 'every week', rule: 'steps at 25 and 50 kg' }), note: 'No routine blood tests needed.', src: 'ja-aba' },
  { id: 'sec', name: 'Secukinumab', kind: 'IL-17 blocker', from: 2, minKg: 15, how: (kg) => ({ mg: kg >= 50 ? 150 : 75, unit: 'mg under the skin', every: 'weeks 0, 1, 2, 3, 4, then every 4 weeks', rule: 'step at 50 kg' }), note: 'Psoriatic from 2, enthesitis-related from 4. Caution with bowel disease.', src: 'ja-sec' },
  { id: 'tof', name: 'Tofacitinib', kind: 'JAK inhibitor', from: 2, minKg: 10, how: (kg) => ({ mg: steps(kg, [[0, 3.2], [20, 4], [40, 5]]), unit: 'mg by mouth', every: 'twice a day', rule: 'steps at 20 and 40 kg' }), note: 'Only after a TNF blocker.', src: 'ja-kan' },
  { id: 'upa', name: 'Upadacitinib solution', kind: 'JAK inhibitor', from: 2, minKg: 10, how: (kg) => ({ mg: steps(kg, [[0, 3], [20, 4], [30, 6]]), unit: 'mg by mouth', every: 'twice a day', rule: 'steps at 20 and 30 kg' }), note: 'Only after a TNF blocker. From 30 kg also as a 15 mg tablet once a day; the forms are not exchangeable.', src: 'ja-upa' },
  { id: 'can', name: 'Canakinumab, Still disease', kind: 'IL-1 blocker', from: 2, minKg: 7.5, how: (kg) => ({ mg: Math.min(300, 4 * kg), unit: 'mg under the skin', every: 'every 4 weeks', rule: '4 mg/kg, max 300 mg' }), note: 'For systemic disease, not for joints alone.', src: 'ja-ila' },
  { id: 'ank', name: 'Anakinra, Still disease', kind: 'IL-1 blocker', from: 1, minKg: 10, how: (kg) => ({ mg: kg >= 50 ? 100 : 2 * kg, unit: 'mg under the skin', every: 'every day', rule: kg >= 50 ? '100 mg from 50 kg' : '2 mg/kg (range 1 to 2, up to 4)' }), note: 'European label. Off label for Still disease in the US.', src: 'ja-kin' },
  { id: 'inj', name: 'Triamcinolone hexacetonide, knee', kind: 'joint injection', from: 0, minKg: 0, how: (kg) => ({ mg: Math.min(40, kg), unit: 'mg into the knee', every: 'once', rule: '1 mg/kg, max 40 mg' }), note: 'Ankle or elbow: half of it, max 20 mg. From a published series.', src: 'ja-inj' },
];
export const round = (v: number) => (v >= 100 ? Math.round(v) : Math.round(v * 10) / 10);

/* ── stopping a drug ── */
/** Share flared by month m after a TNF blocker stops: 37% at 8 months, constant monthly risk. */
export const flared = (m: number, at = 0.37, by = 8) => 1 - Math.pow(1 - at, Math.max(0, m) / by);
/** Share back to inactive disease by month m after restart: 55% at 6, 67% at 12 (straight lines between). */
export const regained = (m: number) => { const x = clamp(m, 0, 12); return x <= 6 ? (0.55 * x) / 6 : 0.55 + (0.12 * (x - 6)) / 6; };

/* ── the 2026 steps ── */
export type Kind = 'few' | 'many' | 'heel' | 'digit' | 'jaw' | 'sys';
export type Stage = 'new' | 'second' | 'third' | 'fourth';
export interface Rung { title: string; body: string; strong: boolean }
const DMARD_FIRST = 'Methotrexate by mouth once a week, a TNF blocker, or both together. A biologic need not wait for methotrexate to fail.';
const AFTER_CS: Rung = { title: 'Add a biologic', body: 'TNF blocker first, with methotrexate beside it.', strong: true };
const AFTER_TNF: Rung = { title: 'Raise, switch or change class', body: 'Higher dose of the first TNF blocker, a second one, or another mechanism (IL-6, abatacept, IL-17, JAK inhibitor). No order is preferred.', strong: false };
const FAST: Rung = { title: 'A DMARD now', body: `${DMARD_FIRST} Injection and NSAID help as add-ons.`, strong: true };
export const LADDER: Record<Kind, Rung[]> = {
  few: [{ title: 'Joint injection + scheduled NSAID', body: 'Triamcinolone hexacetonide is the preferred drug for the joint.', strong: true }, { title: 'Methotrexate, by mouth, weekly', body: 'Before leflunomide, sulfasalazine or hydroxychloroquine.', strong: true }, AFTER_CS, AFTER_TNF],
  many: [FAST, { ...AFTER_CS, title: 'Add a biologic if not yet on one' }, AFTER_TNF, { title: 'Next class, with an expert center', body: 'IL-6 blocker, abatacept or a JAK inhibitor, one at a time. Check that the drug is taken and that the pain is still from inflammation.', strong: false }],
  heel: [{ ...FAST, body: `${DMARD_FIRST} Methotrexate goes before sulfasalazine. NSAID as an add-on.` }, AFTER_CS, { title: 'Second TNF blocker or IL-17 blocker', body: 'IL-17 and IL-12/23 blockers follow TNF blockers. No IL-17 blocker with bowel disease.', strong: false }, { title: 'Next class, with an expert center', body: 'Look again for bowel disease and red-eye uveitis.', strong: false }],
  digit: [{ ...FAST, body: `${DMARD_FIRST} Inject the joint or the tendon sheath as an add-on.` }, AFTER_CS, { title: 'Second TNF blocker, IL-17 or IL-12/23 blocker', body: 'Skin and nails help to choose.', strong: false }, { title: 'Next class, with an expert center', body: 'JAK inhibitor is one option.', strong: false }],
  jaw: [{ ...FAST, body: `${DMARD_FIRST} An injection into the jaw is an add-on and not a series.` }, AFTER_CS, AFTER_TNF, { title: 'Expert center, with a jaw surgeon and orthodontist', body: 'Contrast MRI shows whether it is inflammation or old damage.', strong: false }],
  sys: [{ title: 'IL-1 or IL-6 blocker', body: 'As early as possible. Not NSAID, steroid or methotrexate alone.', strong: true }, { title: 'Fever still there: the other class', body: 'A different IL-1 or IL-6 blocker, then a JAK inhibitor.', strong: false }, { title: 'Only joints left: methotrexate or injection', body: 'Then another biologic (TNF blocker, abatacept), then a JAK inhibitor.', strong: false }, { title: 'Expert center', body: 'Look for macrophage activation and lung disease at every step.', strong: false }],
};
/** Where a child stands on the ladder: risk features with few joints allow one rung more. */
export const rungNow = (k: Kind, stage: Stage, risk: boolean) => { const i = (['new', 'second', 'third', 'fourth'] as const).indexOf(stage); return Math.min(3, k === 'few' && risk && i === 0 ? 1 : i); };

/* ── a year of treatment ── */
export type Rx = 'nsaid' | 'mtx' | 'combo' | 'tnf' | 'next';
export const RX_NAME: Record<Rx, string> = { nsaid: 'NSAID only', mtx: 'Methotrexate', combo: 'Methotrexate + TNF blocker', tnf: 'TNF blocker alone', next: 'Second biologic + methotrexate' };
/** What part of the disease is left on each drug: seeded, so that 43, 59 and 47 of 100 reach zero (STOP-JIA cJADAS results). */
export function residual(seed: number, d: Rx): number {
  const i = ({ nsaid: 1, mtx: 2, combo: 3, tnf: 4, next: 5 } as const)[d]; const child = normals(seed * 17 + 2)(); const own = normals((Math.floor(rng(seed * 17 + 9)() * 1e6) ^ (i * 7919)) + 1); // some children resist every drug: shared part 0.85
  const u = phi(0.85 * child + 0.527 * own()), v = phi(own());
  const p = ({ nsaid: 0.03, mtx: 0.43, combo: 0.59, tnf: 0.47, next: 0.5 } as const)[d];
  return u < p ? 0.03 * v : u < p + 0.27 ? 0.25 + 0.2 * v : d === 'nsaid' ? 0.75 + 0.2 * v : 0.5 + 0.25 * v;
}
export const START = 20;
/** cJADAS10 at month t with one drug choice per quarter. Methotrexate is slower than a biologic. */
export function yearAt(seed: number, plan: Rx[], t: number): number {
  let v = START; for (let q = 0; q < 4; q++) { const s = q * 3; if (t <= s) break; const d = plan[q] ?? plan[plan.length - 1] ?? 'nsaid'; v = approach(v, START * residual(seed, d), d === 'mtx' ? 1.3 : d === 'nsaid' ? 1 : 0.7, Math.min(3, t - s)); }
  return Math.max(0, v);
}
export const quietMonths = (seed: number, plan: Rx[]) => Array.from({ length: 121 }, (_, i) => yearAt(seed, plan, i / 10)).filter((v) => v <= 2.5).length / 10;
/** What a treat-to-target clinic would do: change at each visit that is not at 2.5 or falling to it. */
export function autopilot(seed: number, first: Rx): Rx[] {
  const plan: Rx[] = [first]; const up: Record<Rx, Rx> = { nsaid: 'mtx', mtx: 'combo', combo: 'next', tnf: 'combo', next: 'next' };
  for (let q = 1; q < 4; q++) plan.push(yearAt(seed, plan, q * 3) <= 5 && residual(seed, plan[q - 1]) < 0.1 ? plan[q - 1] : up[plan[q - 1]]); return plan;
}

/* ── eyes ── */
export type EyeType = 'oligo' | 'polyN' | 'psa' | 'und' | 'era' | 'polyP' | 'sys';
export function eyeInterval(type: EyeType, ana: boolean, onset: number, years: number) {
  const risky = ['oligo', 'polyN', 'psa', 'und'].includes(type); const why = [!risky && 'the type is low risk', !ana && 'ANA is negative', onset >= 7 && 'onset at 7 or later', years > 4 && 'more than 4 years since onset'].filter(Boolean) as string[];
  return { high: why.length === 0, months: why.length === 0 ? 3 : 12, why };
}
export const sunGrade = (n: number) => (n < 1 ? '0' : n <= 5 ? '0.5+' : n <= 15 ? '1+' : n <= 25 ? '2+' : n <= 50 ? '3+' : '4+');
export const SUN = ['0', '0.5+', '1+', '2+', '3+', '4+'];
export interface Eye { cells: number; flare: number; syn: number; band: boolean; dots: { x: number; y: number; r: number }[] }
export function eyeCase(seed: number): Eye {
  const R = rng(seed * 19 + 7); const g = (seed * 5 + Math.floor(R() * 2)) % 6; const cells = [0, int(R, 1, 5), int(R, 6, 15), int(R, 16, 25), int(R, 27, 48), int(R, 54, 66)][g];
  const flare = g === 0 ? 0 : Math.min(4, Math.max(0, g - 1 + (R() < 0.3 ? 1 : 0))); const syn = g >= 3 ? int(R, 1, 4) : g === 2 && R() < 0.3 ? 1 : 0;
  const side = Math.max(3, Math.ceil(Math.sqrt(cells * 1.3))); const slots = shuffle(R, Array.from({ length: side * side }, (_, i) => i)).slice(0, cells);
  return { cells, flare, syn, band: g >= 4 && R() < 0.6, dots: slots.map((i) => ({ x: ((i % side) + 0.5 + (R() - 0.5) * 0.5) / side, y: (Math.floor(i / side) + 0.5 + (R() - 0.5) * 0.5) / side, r: 0.85 + R() * 0.3 })) };
}
export type EyeAct = 'taper' | 'mtx' | 'both' | 'ada' | 'raise' | 'keep' | 'wean';
export const EYE_ACT: Record<EyeAct, string> = { taper: 'Taper the drops', mtx: 'Add methotrexate', both: 'Methotrexate + TNF antibody now', ada: 'Add adalimumab', raise: 'Raise the adalimumab dose', keep: 'No change, eye check in 3 months', wean: 'Start to taper the DMARD' };
export type EyeDrug = 'none' | 'mtx' | 'ada';
export interface EyeState { drug: EyeDrug; drops: number; need: boolean; months: number; threat: boolean; quiet: number }
export function eyeStep(s: EyeState): { act: EyeAct; why: string } {
  if (s.drug === 'none') return s.threat ? { act: 'both', why: 'Sight is at risk: a csDMARD and a TNF antibody start together, with the drops.' } : { act: 'mtx', why: 'One or two drops a day are still needed and there is no DMARD. That is the point to add one.' };
  if (s.need && s.drops >= 1 && s.months >= 3) return s.drug === 'mtx' ? { act: 'ada', why: 'Three months on methotrexate and still 1 to 2 drops a day: change or raise the DMARD. Adalimumab is first in line.' } : { act: 'raise', why: 'On standard adalimumab the dose or the frequency goes up before you change to another drug.' };
  if (s.drops > 0) return { act: 'taper', why: 'The eye is quiet on a DMARD: the drops go first. Look again within 1 month of each step.' };
  return s.quiet >= 24 ? { act: 'wean', why: 'At least 2 quiet years without drops: a taper can be offered. Exam within 2 months of the change; relapse is common.' } : { act: 'keep', why: 'Quiet without drops, but for less than 2 years. Too early to taper the drug. Slit lamp at least every 3 months.' };
}
export interface EyeCourse { s: EyeState; age: number; drops: [number, number][]; cells: [number, number][] }
export function eyeCourse(seed: number): EyeCourse {
  const R = rng(seed * 23 + 11); const k = (seed + Math.floor(R() * 2)) % 7; const kind = (['mtx', 'ada', 'both', 'taper', 'raise', 'keep', 'wean'] as const)[k];
  const s: EyeState = { drug: kind === 'mtx' || kind === 'both' ? 'none' : kind === 'raise' ? 'ada' : kind === 'ada' ? 'mtx' : pickOf(R, ['mtx', 'ada'] as const), drops: kind === 'keep' || kind === 'wean' ? 0 : kind === 'both' ? 6 : int(R, 1, 2), need: ['mtx', 'ada', 'raise', 'both'].includes(kind), months: kind === 'taper' ? 2 : int(R, 3, 6), threat: kind === 'both', quiet: kind === 'wean' ? int(R, 25, 40) : kind === 'keep' ? int(R, 7, 16) : 0 };
  const g = (m: number) => (kind === 'keep' || kind === 'wean' ? 0 : kind === 'both' ? 3 : kind === 'taper' ? Math.max(0, 2 - m) : m === 0 ? 2 : m === 2 || m === 4 ? 1 : 0);
  const d = (m: number) => (kind === 'keep' || kind === 'wean' ? 0 : kind === 'both' ? (m === 6 ? 6 : 0) : kind === 'taper' ? Math.max(s.drops, 6 - m) : m === 0 ? 6 : m === 1 ? 3 : m === 2 || m === 4 ? Math.max(0, s.drops - 1) : s.drops);
  const ms = kind === 'both' ? [6] : [0, 1, 2, 3, 4, 5, 6]; return { s, age: int(R, 3, 9), drops: ms.map((m) => [m, d(m)]), cells: ms.map((m) => [m, g(m)]) };
}

/* ── fever ── */
export type Fever = 'daily' | 'twice' | 'constant' | 'swing' | 'spell';
export const FEVER_NAME: Record<Fever, string> = { daily: 'One spike a day', twice: 'Two spikes a day', constant: 'Constant', swing: 'Swings, never normal', spell: 'Days of fever, then gone' };
export const FEVER_FITS: Record<Fever, string> = { daily: 'Quotidian: the mark of Still disease. Infection and lymphoma can copy it, so the work-up still runs.', twice: 'Double quotidian: seen in Still disease too, in Kawasaki disease and in some infections. Look for both.', constant: 'Sustained fever: think of infection, and in known Still disease of macrophage activation.', swing: 'Remittent: common in sepsis, abscess and viral illness. It never touches normal, which argues against Still disease.', spell: 'A few days of fever that stop by themselves and return weeks later: a periodic fever syndrome.' };
const bump = (h: number, at: number, w: number) => Math.exp(-(((h - at) / w) ** 2));
/** Temperature in °C at hour t of a 7-day chart. */
export function temp(kind: Fever, t: number, shift = 0, noise = 0): number {
  const h = ((t % 24) + 24) % 24, d = Math.floor(t / 24); const base = 36.6 + 0.3 * bump(h, 17, 5) + noise;
  if (kind === 'daily') return base + 3 * (bump(h, 19 + shift, 2.6) + bump(h - 24, 19 + shift, 2.6)) - 0.3 * bump(h, 8, 3);
  if (kind === 'twice') return base + 2.9 * (bump(h, 19 + shift, 2.1) + bump(h, 7 + shift, 2.1) * 0.85);
  if (kind === 'constant') return 39.4 + 0.25 * bump(h, 18, 5) + noise;
  if (kind === 'swing') return 38.1 + 1.6 * bump(h, 18 + shift, 4) + 0.5 * bump(h, 4, 3) + noise;
  return d >= 1 && d <= 4 ? 39.1 + 0.5 * bump(h, 18, 5) + noise - (d === 4 ? Math.min(2.4, h * 0.14) : 0) - (d === 1 ? Math.max(0, 2.4 - h * 0.5) : 0) : base;
}
export interface FeverCase { kind: Fever; pts: [number, number][]; rash: boolean; shift: number }
export function feverCase(seed: number): FeverCase {
  const R = rng(seed * 29 + 13); const kind = (['daily', 'constant', 'spell', 'twice', 'daily', 'swing'] as const)[(seed + Math.floor(R() * 2)) % 6]; const shift = Math.round(between(R, -2, 2));
  return { kind, shift, rash: kind === 'daily' || (kind === 'twice' && R() < 0.5), pts: Array.from({ length: 85 }, (_, i) => [i * 2, Math.round(temp(kind, i * 2, shift, (R() - 0.5) * 0.3) * 10) / 10]) };
}
/** Strength of the rash at hour t, 0 to 1: it follows the temperature above 38 °C. */
export const rashAt = (c: FeverCase, t: number) => (c.rash ? clamp((temp(c.kind, t, c.shift) - 38) / 1.3, 0, 1) : 0);
export const toF = (c: number) => (c * 9) / 5 + 32;

/* ── macrophage activation syndrome ── */
export interface Labs { fever: boolean; ferritin: number; platelets: number; ast: number; tg: number; fibrinogen: number }
export function mas2016(l: Labs) {
  const items = { platelets: l.platelets <= 181, ast: l.ast > 48, tg: l.tg > 156, fibrinogen: l.fibrinogen <= 360 }; const n = sum(...Object.values(items)); const entry = l.fever && l.ferritin > 684;
  return { items, n, entry, met: entry && n >= 2 };
}
export type Path = 'storm' | 'flare' | 'better';
export const PATH_NAME: Record<Path, string> = { storm: 'Macrophage activation', flare: 'Still disease, active', better: 'Still disease, settling' };
export interface Day extends Labs { d: number; t: number; esr: number }
export interface MasCase { path: Path; days: Day[]; turn: number; firstMet: number }
/** Ten days of labs for a child with Still disease. In the storm the counts turn 1 to 3 days before the 2016 rule is met. */
export function masCase(seed: number): MasCase {
  const R = rng(seed * 31 + 17); const path = (['storm', 'better', 'storm', 'flare'] as const)[(seed + Math.floor(R() * 2)) % 4]; const turn = int(R, 3, 4); const p0 = int(R, 480, 640), f0 = int(R, 900, 2600), fib0 = int(R, 560, 720), e0 = int(R, 85, 115);
  const n = () => 1 + (R() - 0.5) * 0.08;
  const days = Array.from({ length: 10 }, (_, d): Day => {
    const k = Math.max(0, d - turn); const s = path === 'storm' ? Math.min(1, k / 4.5) : 0; const b = path === 'better' ? Math.min(1, d / 8) : 0;
    const t = path === 'storm' ? 39.3 + 0.5 * s : path === 'better' ? Math.max(36.8, 39.4 - d * 0.7) : 39.4; const mix = (a: number, z: number, q: number) => a * Math.pow(z / a, q);
    return { d, t: Math.round((t + (R() - 0.5) * 0.3) * 10) / 10, fever: path === 'better' ? d < 3 : true, ferritin: Math.round(mix(mix(f0, 18000, s), 140, b) * n()), platelets: Math.round(mix(mix(p0, 95, s), 340, b) * n()), ast: Math.round(mix(mix(30, 340, s), 24, b) * n()), tg: Math.round(mix(mix(115, 330, s), 95, b) * n()), fibrinogen: Math.round(mix(mix(fib0, 150, s), 320, b) * n()), esr: Math.round(mix(mix(e0, 22, s), 18, b) * n()) };
  });
  const firstMet = days.findIndex((x) => mas2016(x).met);
  return { path, days, turn, firstMet };
}

export const TESTS: SelfTest[] = [
  ['JADAS10: 3 + 4 + 12 joints (cap 10) + ESR 45', jadas10(3, 4, 12, 45), 19.5, 0.001],
  ['cJADAS10: 3 + 2 + 1', cjadas10(3, 2, 1), 6, 0.001],
  ['ESR points stop at 10', esrPts(150), 10, 0],
  ['body surface 16 kg, 102 cm', bsa(16, 102), 0.673, 0.002],
  ['methotrexate 10 mg/m2 at 1.2 m2', DOSES[0].how(36, 1.2).mg, 12, 0.001],
  ['etanercept at 70 kg is capped', DOSES[1].how(70, 1.8).mg, 50, 0],
  ['adalimumab at 29.9 kg', DOSES[2].how(29.9, 1).mg, 20, 0],
  ['canakinumab at 80 kg is capped', DOSES[10].how(80, 1.9).mg, 300, 0],
  ['eye: ANA+, onset 3, 2 years, oligo', eyeInterval('oligo', true, 3, 2).months, 3, 0],
  ['eye: same child after 5 years', eyeInterval('oligo', true, 3, 5).months, 12, 0],
  ['MAS rule: ferritin 900, platelets 170, AST 60', Number(mas2016({ fever: true, ferritin: 900, platelets: 170, ast: 60, tg: 100, fibrinogen: 400 }).met), 1, 0],
  ['MAS rule fails under ferritin 684', Number(mas2016({ fever: true, ferritin: 600, platelets: 90, ast: 300, tg: 300, fibrinogen: 120 }).met), 0, 0],
  ['toddler, one knee, father with psoriasis is undifferentiated', Number(classify({ ...NONE, psorFam: true }).type === 'und'), 1, 0],
  ['heel and ankle in a boy of 9 is enthesitis-related', Number(classify({ ...NONE, age: 9, boy: true, enth: true, famSpa: true }).type === 'era'), 1, 0],
  ['flares by 8 months after a TNF blocker, percent', flared(8) * 100, 37, 0.01],
  ['SUN 20 cells is grade index', SUN.indexOf(sunGrade(20)), 3, 0],
  ['every generated child gets the name its story was built for: undifferentiated share of 80', Array.from({ length: 80 }, (_, i) => jiaChild(i + 1)).filter((c) => c.type === 'und').length, 10, 4],
];
