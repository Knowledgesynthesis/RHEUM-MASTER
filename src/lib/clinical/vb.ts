import { clamp } from '@/lib/longrun';
import { rng } from '@/lib/skin';
import type { SelfTest } from './types';

// Small and medium vessel vasculitis. Pure functions; every simulated course is a teaching model.
export { clamp };
export const round = (v: number, d = 0) => { const k = 10 ** d; return Number.isFinite(v) ? Math.round(v * k) / k : 0; };
const pick = <T,>(R: () => number, xs: readonly T[]): T => xs[Math.min(xs.length - 1, Math.floor(R() * xs.length))];
const span = (R: () => number, a: number, b: number) => a + (b - a) * R();
/** Shuffled copy. */
export const mixUp = <T,>(R: () => number, xs: readonly T[]): T[] => { const a = [...xs]; for (let i = a.length - 1; i > 0; i--) { const j = Math.min(i, Math.floor(R() * (i + 1))); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ───────── ANCA: pattern, target, probability ───────── */
export type Pattern = 'c' | 'p' | 'atypical' | 'none';
export type Target = 'pr3' | 'mpo' | 'both' | 'none';
export const ACC = { pr3: { sens: 0.8, spec: 0.97 }, mpo: { sens: 0.58, spec: 0.956 } };
/** Post-test probability from a pretest probability (0 to 1). */
export function postTest(pre: number, sens: number, spec: number, positive: boolean) {
  const p = clamp(pre, 0.001, 0.999); const lr = positive ? sens / Math.max(1e-6, 1 - spec) : (1 - sens) / Math.max(1e-6, spec);
  const o = (p / (1 - p)) * lr; return o / (1 + o);
}
export interface AncaCase { story: string; pre: number; pattern: Pattern; target: Target; level: number; answer: 'treat' | 'mimic' | 'no'; why: string; src: string }
const STORIES: Omit<AncaCase, 'level'>[] = [
  { story: 'Man, 61: bloody nasal crusts for 3 months, lung nodules, red cell casts, creatinine up from 1.0 to 2.4 mg/dL.', pre: 0.75, pattern: 'c', target: 'pr3', answer: 'treat', why: 'The illness fits before the test. PR3 seals it: start treatment today and book the biopsy.', src: 'vb-acr' },
  { story: 'Woman, 72: weight loss, foot drop, blood in the urine, fine crackles, creatinine 3.1 mg/dL.', pre: 0.65, pattern: 'p', target: 'mpo', answer: 'treat', why: 'Kidney, nerve and lung fibrosis with MPO: MPA. Do not wait for the kidney biopsy to begin steroids.', src: 'vb-acr' },
  { story: 'Teen, 14: saddle nose, noisy breathing, blood in the urine.', pre: 0.8, pattern: 'c', target: 'pr3', answer: 'treat', why: 'Upper airway, larynx, kidney and ANCA are 4 of the 6 child criteria.', src: 'vb-printo' },
  { story: 'Man, 44: fever for 5 weeks, new murmur, dental abscess last spring, blood in the urine, C3 low.', pre: 0.1, pattern: 'c', target: 'pr3', answer: 'mimic', why: 'Endocarditis makes PR3 in about a fifth of cases, and low complement is the clue. Blood cultures and an echocardiogram first; steroids could spread it.', src: 'vb-endo' },
  { story: 'Woman, 38: propylthiouracil for 2 years, joint pain, purpura, normal urine.', pre: 0.2, pattern: 'p', target: 'both', answer: 'mimic', why: 'MPO with PR3 together points to a drug. Stop propylthiouracil, then see what is left.', src: 'vb-druganca' },
  { story: 'Man, 35: black, painful patches on both ears, low neutrophils, uses cocaine.', pre: 0.15, pattern: 'p', target: 'both', answer: 'mimic', why: 'Ear necrosis with a low neutrophil count is the levamisole picture. The treatment is to stop the exposure and support him.', src: 'vb-trojan' },
  { story: 'Woman, 29: tired for a year, normal urine, creatinine and CRP. A panel was sent "to be complete".', pre: 0.01, pattern: 'p', target: 'mpo', answer: 'no', why: 'From 1 in 100 before the test, a positive result still leaves most such people without vasculitis. Repeat the urine and creatinine, not the ANCA.', src: 'vb-ancameta' },
  { story: 'Man, 24: bloody diarrhea for 2 months, ulcerated colon, normal urine.', pre: 0.02, pattern: 'atypical', target: 'none', answer: 'no', why: 'An atypical rim with negative PR3 and MPO is common in ulcerative colitis. It is not vasculitis.', src: 'vb-anca17' },
  { story: 'Boy, 9: runny nose for 10 days, no blood, normal urine.', pre: 0.005, pattern: 'none', target: 'none', answer: 'no', why: 'A cold. The test should not have been sent, and its negative result adds nothing.', src: 'vb-anca17' },
  { story: 'Man, 66: crescents without immune deposits on kidney biopsy, ANCA negative twice.', pre: 0.85, pattern: 'none', target: 'none', answer: 'treat', why: 'About 1 in 10 people with this biopsy never have ANCA. The biopsy decides, not the blood test.', src: 'vb-kdigo' },
];
export function ancaCase(seed: number): AncaCase { const R = rng(seed * 7 + 3); const i = (seed * 3) % STORIES.length; const s = STORIES[i]; return { ...s, level: s.target === 'none' ? 0 : Math.round(span(R, 24, s.pre > 0.5 || s.target === 'both' ? 210 : 60)) }; }
export interface Cell { x: number; y: number; rot: number; grains: [number, number, number][] }
/** Neutrophils for the stain drawing. */
export function neutrophils(seed: number, n = 6): Cell[] {
  const R = rng(seed * 13 + 1); const at = [[62, 58], [178, 50], [296, 62], [70, 156], [186, 160], [300, 152]];
  return Array.from({ length: Math.min(n, 6) }, (_, i) => ({ x: at[i][0] + span(R, -9, 9), y: at[i][1] + span(R, -8, 8), rot: span(R, 0, 360), grains: Array.from({ length: 46 }, () => { const a = span(R, 0, Math.PI * 2); const r = 36 * Math.sqrt(R()); return [round(Math.cos(a) * r, 1), round(Math.sin(a) * r, 1), round(span(R, 1.2, 2.8), 1)] as [number, number, number]; }) }));
}

/* ───────── 2022 points ───────── */
export type AavKey = 'nose' | 'cartilage' | 'hearing' | 'nodules' | 'granuloma' | 'sinus' | 'gn' | 'pr3' | 'mpo' | 'eos' | 'fibrosis' | 'airway' | 'polyps' | 'tissueEos' | 'nerve' | 'hematuria';
export const AAV: { k: AavKey; l: string; gpa: number; mpa: number; egpa: number }[] = [
  { k: 'nose', l: 'Nose: blood, crusts or blockage', gpa: 3, mpa: -3, egpa: 0 }, { k: 'cartilage', l: 'Cartilage: saddle nose, ear, airway', gpa: 2, mpa: 0, egpa: 0 },
  { k: 'hearing', l: 'Hearing loss', gpa: 1, mpa: 0, egpa: 0 }, { k: 'sinus', l: 'Sinuses clouded on imaging', gpa: 1, mpa: 0, egpa: 0 },
  { k: 'nodules', l: 'Lung nodules, mass or cavity', gpa: 2, mpa: 0, egpa: 0 }, { k: 'fibrosis', l: 'Lung fibrosis', gpa: 0, mpa: 3, egpa: 0 },
  { k: 'gn', l: 'Pauci-immune nephritis', gpa: 1, mpa: 3, egpa: 0 }, { k: 'granuloma', l: 'Granuloma or giant cells', gpa: 2, mpa: 0, egpa: 0 },
  { k: 'pr3', l: 'PR3 or c-ANCA', gpa: 5, mpa: -1, egpa: -3 }, { k: 'mpo', l: 'MPO or p-ANCA', gpa: -1, mpa: 6, egpa: 0 },
  { k: 'eos', l: 'Eosinophils 1,000/uL or more', gpa: -4, mpa: -4, egpa: 5 }, { k: 'airway', l: 'Asthma or blocked airways', gpa: 0, mpa: 0, egpa: 3 },
  { k: 'polyps', l: 'Nasal polyps', gpa: 0, mpa: 0, egpa: 3 }, { k: 'tissueEos', l: 'Eosinophils in tissue', gpa: 0, mpa: 0, egpa: 2 },
  { k: 'nerve', l: 'Mononeuritis multiplex', gpa: 0, mpa: 0, egpa: 1 }, { k: 'hematuria', l: 'Blood in the urine', gpa: 0, mpa: 0, egpa: -1 },
];
export const CUT = { gpa: 5, mpa: 5, egpa: 6 };
export type Dz = keyof typeof CUT;
export const aavScore = (on: AavKey[], d: Dz) => AAV.reduce((s, i) => s + (on.includes(i.k) ? i[d] : 0), 0);

/* ───────── Doses ───────── */
/** Body surface area, Mosteller, m2. */
export const bsa = (cm: number, kg: number) => Math.sqrt((Math.max(30, cm) * Math.max(2, kg)) / 3600);
export const rituxInduction = (m2: number) => 375 * m2;
export const rituxFollow = (m2: number, child: boolean) => (child ? 250 * m2 : 500);
/** IV cyclophosphamide per pulse, mg/kg: KDIGO 2024. */
export const cycPerKg = (age: number, gfr: number) => (age >= 70 ? 10 : age >= 60 ? 12.5 : 15) - (gfr < 30 ? 2.5 : 0);

/** One pulse in mg, capped at 1.2 g as in the PEXIVAS protocol. */
export const cycPulse = (age: number, gfr: number, kg: number) => Math.min(1200, cycPerKg(age, gfr) * Math.max(0, kg));

/* ───────── PEXIVAS steroid schedules ───────── */
export type Band = 0 | 1 | 2;
export const bandOf = (kg: number): Band => (kg < 50 ? 0 : kg <= 75 ? 1 : 2);
/** [first week, last week, standard x3, reduced x3] in mg a day */
const SCHED: [number, number, [number, number, number], [number, number, number]][] = [
  [1, 1, [50, 60, 75], [50, 60, 75]], [2, 2, [50, 60, 75], [25, 30, 40]], [3, 4, [40, 50, 60], [20, 25, 30]], [5, 6, [30, 40, 50], [15, 20, 25]], [7, 8, [25, 30, 40], [12.5, 15, 20]],
  [9, 10, [20, 25, 30], [10, 12.5, 15]], [11, 12, [15, 20, 25], [7.5, 10, 12.5]], [13, 14, [12.5, 15, 20], [6, 7.5, 10]], [15, 18, [10, 10, 15], [5, 5, 7.5]], [19, 20, [7.5, 7.5, 10], [5, 5, 5]], [21, 22, [7.5, 7.5, 7.5], [5, 5, 5]], [23, 52, [5, 5, 5], [5, 5, 5]],
];
export const pred = (week: number, band: Band, reduced: boolean) => { const w = clamp(Math.round(week), 1, 52); const r = SCHED.find((s) => w >= s[0] && w <= s[1]) ?? SCHED[SCHED.length - 1]; return r[reduced ? 3 : 2][band]; };
/** Total oral prednisone in mg to the end of this week. */
export const predSum = (week: number, band: Band, reduced: boolean) => { let t = 0; for (let w = 1; w <= clamp(Math.round(week), 1, 52); w++) t += 7 * pred(w, band, reduced); return t; };

/* ───────── Crescents: a teaching model ───────── */
export interface Kid { t: number; cell: number; scar: number; gone: number; cr: number }
/** Share of glomeruli with fresh crescents and with scar over days. Fresh crescents still heal; scarred ones do not. */
export function crescents(treat: number | null, speed = 1, days = 60): Kid[] {
  const out: Kid[] = []; let cell = 0.06, scar = 0;
  for (let t = 0; t <= days; t++) {
    const on = treat !== null && t >= treat; const free = Math.max(0, 1 - cell - scar); const grow = 0.075 * speed * free * (cell + 0.1) * 2.2; const toScar = cell * 0.045 * speed;
    const gfrLeft = Math.max(0.05, 1 - scar - cell * 0.85); out.push({ t, cell, scar, gone: cell + scar, cr: clamp(0.9 / gfrLeft, 0.9, 11) });
    const effect = on ? clamp((t - (treat ?? 0)) / 7, 0, 1) : 0;
    cell = clamp(cell + grow * (1 - effect) - toScar * (1 - 0.6 * effect) - cell * 0.055 * effect, 0, 1); scar = clamp(scar + toScar * (1 - 0.6 * effect), 0, 1 - cell);
  }
  return out;
}

/* ───────── Relapse: a teaching model set to MAINRITSAN at 28 months ───────── */
export type Keep = 'none' | 'aza' | 'rtx' | 'rtxstop';
/** Yearly hazard of major relapse. azathioprine 29% and rituximab 5% by month 28 for an average person. */
export function relapseRate(keep: Keep, year: number, pr3: boolean, prior: boolean) {
  const m = (pr3 ? 1.25 : 0.65) * (prior ? 1.5 : 1); const aza = 0.147, rtx = 0.022, none = 0.3;
  if (keep === 'none') return none * m; if (keep === 'aza') return aza * m; if (keep === 'rtx') return rtx * m;
  return (year < 2 ? rtx : year < 3 ? rtx + (none * 0.75 - rtx) * (year - 2) : none * 0.75) * m;
}
export function relapseFree(keep: Keep, pr3: boolean, prior: boolean, years = 5): [number, number][] {
  const out: [number, number][] = [[0, 100]]; let s = 1; const h = 1 / 12;
  for (let i = 1; i <= Math.round(years * 12); i++) { s *= Math.exp(-relapseRate(keep, (i - 1) * h, pr3, prior) * h); out.push([i * h, s * 100]); }
  return out;
}
export interface Visit { rows: [string, string, boolean][]; answer: 'relapse' | 'watch' | 'infection' | 'scar'; why: string }
export function visit(seed: number): Visit {
  const R = rng(seed * 11 + 5); const kind = pick(R, ['relapse', 'relapse', 'watch', 'watch', 'infection', 'scar'] as const); const base = round(span(R, 0.9, 1.7), 1);
  const cr = kind === 'relapse' ? round(base * span(R, 1.4, 2), 1) : kind === 'scar' ? round(base + 0.1, 1) : base; const anca = kind === 'watch' ? Math.round(span(R, 40, 120)) : kind === 'relapse' ? Math.round(span(R, 0, 90)) : Math.round(span(R, 0, 12));
  const crp = kind === 'infection' ? Math.round(span(R, 90, 220)) : kind === 'relapse' ? Math.round(span(R, 20, 80)) : Math.round(span(R, 1, 6));
  const say = { relapse: pick(R, ['bloody crusts are back, ankles ache', 'new purple spots on the shins', 'numb hand since last week']), watch: 'feels well, works full time', infection: 'shaking chills since last night, cough with yellow sputum', scar: 'feels well, ankles swell in the evening' }[kind];
  const rows: [string, string, boolean][] = [['Says', say, false], ['Creatinine, mg/dL', `${base.toFixed(1)} to ${cr.toFixed(1)}`, kind === 'relapse'], ['Urine red cells', kind === 'relapse' ? 'many, casts' : 'none', kind === 'relapse'], ['Urine protein, g/day', kind === 'scar' ? '1.1, steady for a year' : kind === 'relapse' ? '1.6, new' : '0.1', kind === 'scar' || kind === 'relapse'], ['ANCA, U/mL (under 5)', String(anca), anca >= 5], ['CRP, mg/L', String(crp), crp > 10]];
  const why = { relapse: `New symptoms with red cells and casts in the urine are active vasculitis${anca < 5 ? ', even with a negative ANCA' : ''}. Induction again.`, watch: 'Only the antibody rose. See the patient sooner, repeat the urine, change nothing else.', infection: 'Chills, sputum and a very high CRP on immunosuppression: treat an infection first. The urine is quiet.', scar: 'Steady protein without red cells is scar from the first attack. It needs kidney protection, not cyclophosphamide.' }[kind];
  return { rows, answer: kind, why };
}

/* ───────── Eosinophils ───────── */
/** Absolute eosinophils per uL from the white count (thousands per uL) and the percentage. */
export const eosCount = (wbc: number, pct: number) => clamp(wbc, 0, 500) * 1000 * clamp(pct, 0, 100) / 100;
export type Act = 'nose' | 'eos' | 'vessel';
export interface Step { age: number; text: string; eos: number; act: Act; why: string }
export interface Journey { who: string; steps: Step[] }
export function journey(seed: number): Journey {
  const R = rng(seed * 17 + 2); const a0 = Math.round(span(R, 32, 52)); const gap = Math.round(span(R, 3, 7)); const name = pick(R, ['Rosa', 'Hank', 'Mei', 'Andre', 'Priya', 'Walt']);
  const n = (a: number, b: number) => Math.round(span(R, a, b) / 50) * 50;
  const e2 = pick(R, [['Cough. Shadows in both upper lungs that move by the next film.', 'Shifting lung shadows are eosinophils in the air spaces, not vasculitis yet.'], ['Cramps and diarrhea. Bowel biopsy full of eosinophils.', 'Eosinophils in tissue without a damaged vessel: the second act.']] as const);
  const e3 = pick(R, [['Wakes with a foot drop. Two weeks later the other hand goes numb.', 'One named nerve, then another: closed vessels. This is the vasculitis.'], ['Purple raised spots on the shins, blood and protein in the urine.', 'Purpura and nephritis are small vessel damage.'], ['Chest tightness, troponin raised, foot numb on one side.', 'Heart and nerve together: organ-threatening disease.']] as const);
  return { who: `${name}, seen over ${gap + 5} years`, steps: [
    { age: a0, text: 'Blocked nose all year. Smell is going.', eos: n(200, 450), act: 'nose', why: 'Chronic rhinosinusitis often comes first, years before anything else.' },
    { age: a0 + 2, text: 'First asthma attack ever. Polyps on endoscopy.', eos: n(450, 900), act: 'nose', why: 'Asthma that starts in adult life with polyps is the classic opening. Count the eosinophils.' },
    { age: a0 + 2 + gap, text: e2[0], eos: n(2200, 6000), act: 'eos', why: e2[1] },
    { age: a0 + 3 + gap, text: e3[0], eos: n(6000, 14000), act: 'vessel', why: e3[1] },
  ] };
}
export type EosDx = 'egpa' | 'hes' | 'abpa' | 'worm' | 'dress' | 'atopy';
export const EOS_NAME: Record<EosDx, string> = { egpa: 'EGPA', hes: 'Hypereosinophilic syndrome', abpa: 'ABPA (Aspergillus)', worm: 'Worm infection', dress: 'Drug reaction (DRESS)', atopy: 'Allergy and asthma' };
export interface EosCase { dx: EosDx; who: string; wbc: number; pct: number; clues: string[]; why: string }
export function eosCase(seed: number): EosCase {
  const R = rng(seed * 19 + 4); const order: EosDx[] = ['egpa', 'worm', 'atopy', 'dress', 'hes', 'abpa']; const dx = order[(seed * 5 + Math.floor(seed / 6)) % 6]; const kid = R() < 0.4; const age = kid && dx !== 'egpa' ? Math.round(span(R, 5, 16)) : Math.round(span(R, 24, 68));
  const d: Record<EosDx, { w: [number, number]; p: [number, number]; clues: string[]; why: string }> = {
    egpa: { w: [11, 19], p: [22, 55], clues: ['asthma since adult life, polyps', pick(R, ['foot drop', 'purpura on the shins', 'numb hand and foot, different sides']), pick(R, ['MPO positive', 'ANCA negative']), 'IgE moderately raised'], why: 'Late asthma, polyps and a vessel sign. ANCA can be negative.' },
    hes: { w: [14, 30], p: [30, 65], clues: ['no asthma, no polyps', 'heart scar with clot in the left ventricle', 'spleen felt, vitamin B12 high', 'ANCA negative, stool clean'], why: 'Six months or more above 1,500 with organ damage and no asthma. Test the PDGFRA fusion: that form answers to imatinib.' },
    abpa: { w: [8, 12], p: [9, 18], clues: [pick(R, ['asthma, worse every autumn', 'cystic fibrosis']), 'brown sputum plugs', 'total IgE 3,400 IU/mL, Aspergillus IgE positive', 'widened central airways on CT'], why: 'Asthma or cystic fibrosis with a huge IgE, Aspergillus antibodies and central bronchiectasis.' },
    worm: { w: [8, 14], p: [14, 40], clues: [pick(R, ['grew up in rural Honduras', 'served in Southeast Asia', 'barefoot on a farm in Haiti']), 'belly cramps, itchy moving streak on the thigh', 'no asthma', 'about to start prednisone'], why: 'Strongyloides can live for decades. Serology and treatment before any steroid.' },
    dress: { w: [9, 18], p: [12, 30], clues: [`${pick(R, ['carbamazepine', 'allopurinol', 'phenytoin', 'minocycline'])} started 4 weeks ago`, 'fever, swollen face, rash over half the body', 'ALT 380 U/L', 'swollen lymph nodes'], why: 'Rash, fever, liver and eosinophils 2 to 8 weeks into a new drug. Stop the drug today.' },
    atopy: { w: [6, 9], p: [7, 11], clues: ['asthma and eczema since early childhood', 'sneezes every spring', 'well between attacks', 'normal urine, creatinine and nerves'], why: 'A count of 500 to 900 with lifelong allergy. Allergy alone rarely passes 1,500.' },
  };
  const q = d[dx]; return { dx, who: `${age} years old`, wbc: round(span(R, q.w[0], q.w[1]), 1), pct: Math.round(span(R, q.p[0], q.p[1])), clues: q.clues, why: q.why };
}

/* ───────── Five-Factor Score ───────── */
export interface Ffs { age: number; heart: boolean; gut: boolean; creat: number; protein: boolean; brain: boolean; ent: boolean; nerve: boolean; bleed: boolean }
export const ffs96 = (f: Ffs) => Number(f.protein) + Number(f.creat > 1.58) + Number(f.gut) + Number(f.heart) + Number(f.brain);
export const ffs09 = (f: Ffs) => Number(f.age > 65) + Number(f.heart) + Number(f.gut) + Number(f.creat >= 1.7) + Number(!f.ent);
export const death96 = (s: number) => (s <= 0 ? 12 : s === 1 ? 26 : 46);
export const death09 = (s: number) => (s <= 0 ? 9 : s === 1 ? 21 : 40);
export const egpaSevere = (f: Ffs) => f.heart || f.gut || f.brain || f.creat > 1.58 || f.nerve || f.bleed;

/* ───────── Angiogram ───────── */
export type Film = 'pan' | 'fmd' | 'athero' | 'normal';
export const FILM_NAME: Record<Film, string> = { pan: 'PAN', fmd: 'Fibromuscular dysplasia', athero: 'Atherosclerosis', normal: 'Normal' };
export interface Limb { d: string; order: number; cut: boolean; end: [number, number] }
export interface Angio { film: Film; bed: 'kidney' | 'gut'; limbs: Limb[]; sacs: { x: number; y: number; r: number }[]; tight: [number, number][]; dead: [number, number][]; crp: number; who: string }
const outline = (p: [number, number][], w: number[]) => {
  const L: string[] = [], Q: string[] = [];
  p.forEach((a, i) => { const b = p[Math.min(p.length - 1, i + 1)], c = p[Math.max(0, i - 1)]; const dx = b[0] - c[0], dy = b[1] - c[1]; const m = Math.hypot(dx, dy) || 1; const h = w[i] / 2; L.push(`${(a[0] - (dy / m) * h).toFixed(1)},${(a[1] + (dx / m) * h).toFixed(1)}`); Q.unshift(`${(a[0] + (dy / m) * h).toFixed(1)},${(a[1] - (dx / m) * h).toFixed(1)}`); });
  return `M${L.join('L')}L${Q.join('L')}Z`;
};
export function angiogram(seed: number, force?: Film, bedForce?: 'kidney' | 'gut'): Angio {
  const R = rng(seed * 23 + 6); const film = force ?? (['pan', 'fmd', 'normal', 'pan', 'athero'] as Film[])[(seed * 2) % 5]; const bed = bedForce ?? (film === 'fmd' || film === 'athero' ? 'kidney' : R() < 0.5 ? 'kidney' : 'gut');
  const limbs: Limb[] = [], sacs: Angio['sacs'] = [], tight: [number, number][] = [], dead: [number, number][] = [];
  const grow = (x: number, y: number, a: number, len: number, w: number, o: number) => {
    const N = o === 0 ? 40 : 14; const pts: [number, number][] = [], ws: number[] = []; const bend = span(R, -0.28, 0.28) * (o ? 1 : 0.35); const narrow = film === 'pan' && o >= 1 && R() < 0.42 ? span(R, 0.3, 0.75) : -1; const cut = film === 'pan' && o >= 2 && R() < 0.2; let px = x, py = y;
    for (let i = 0; i <= N; i++) {
      const u = i / N; if (i) { px += Math.cos(a + bend * u) * (len / N); py += Math.sin(a + bend * u) * (len / N); } let q = w * (1 - 0.2 * u);
      if (film === 'fmd' && o === 0 && u > 0.38 && u < 0.92) q = w * (0.93 + 0.52 * Math.sin((u - 0.38) * 62)); if (film === 'athero' && o === 0) q = w * (1 - 0.72 * Math.exp(-(((u - 0.1) / 0.08) ** 2)));
      if (narrow > 0) q *= 1 - 0.68 * Math.exp(-(((u - narrow) / 0.14) ** 2)); if (cut && u > 0.5) q = u > 0.62 ? 0.01 : q * 0.45; pts.push([px, py]); ws.push(Math.max(0.01, q)); if (narrow > 0 && Math.abs(u - narrow) < 0.5 / N) tight.push([px, py]);
    }
    limbs.push({ d: outline(pts, ws), order: o, cut, end: [px, py] }); if (cut) dead.push([px, py]);
    if (film === 'pan' && o >= 1 && R() < 0.5 && !cut) { const k = Math.round(span(R, 0.55, 1) * N); sacs.push({ x: pts[k][0] + span(R, -2, 2), y: pts[k][1] + span(R, -2, 2), r: span(R, 2.6, 5) }); }
    if (cut || o >= 3) return; const kids = o === 0 ? 4 : 2; const fan = o === 0 ? 2 : 0.8;
    for (let k = 0; k < kids; k++) { const da = (k / (kids - 1) - 0.5) * fan; const j = o === 0 && bed === 'gut' ? Math.round(N * (0.35 + 0.2 * k)) : N; const s = pts[Math.min(N, j)]; grow(s[0], s[1], a + bend + da + span(R, -0.12, 0.12), len * (o === 0 ? 0.42 : 0.68) * span(R, 0.85, 1.1), w * (o === 0 ? 0.52 : 0.66), o + 1); }
  };
  if (bed === 'kidney') grow(14, 122, -0.05, 138, 13, 0); else grow(180, 14, Math.PI / 2, 118, 13, 0);
  if (film === 'pan' && sacs.length < 3) limbs.filter((l) => l.order >= 1 && !l.cut).slice(0, 4).forEach((l) => sacs.push({ x: l.end[0], y: l.end[1], r: span(R, 3, 5) }));
  const who = { pan: pick(R, ['Man, 53: weight loss, pain after meals, 176/102', 'Boy, 12: fever, calf pain, 158/96', 'Woman, 47: foot drop, belly pain, 164/98']), fmd: pick(R, ['Woman, 44: high blood pressure, whoosh in the ear', 'Woman, 36: 168/104, flank bruit']), athero: 'Man, 71: smoker, 172/88, angina', normal: pick(R, ['Woman, 25: possible kidney donor', 'Man, 39: belly pain, scan after an accident']) }[film];
  return { film, bed, limbs, sacs, tight, dead, crp: Math.round(film === 'pan' ? span(R, 58, 160) : span(R, 1, 5)), who };
}

/* ───────── PAN plan ───────── */
export interface PanIn { hbv: boolean; ada2: boolean; organ: boolean; skin: boolean; strep: boolean }
export interface Bar { name: string; from: number; to: number; hue: number; open?: boolean }
export interface PanOut { title: string; bars: Bar[]; say: string[]; avoid: string; src: string[] }
/** Months 0 to 24. */
export function panPlan(p: PanIn): PanOut {
  if (p.ada2) return { title: 'DADA2: a TNF blocker for life', bars: [{ name: 'TNF blocker', from: 0, to: 24, hue: 262, open: true }, { name: 'Steroid, only as a bridge', from: 0, to: 3, hue: 32 }], say: ['Tuberculosis test first, then etanercept, adalimumab or infliximab.', 'Test every brother and sister.', 'Marrow failure or no response: discuss a stem cell transplant.'], avoid: 'Avoid aspirin, clopidogrel and anticoagulants: brain bleeds are part of this disease.', src: ['vb-dada23', 'vb-dadatnf', 'vb-acrpan'] };
  if (p.hbv) return { title: 'Hepatitis B PAN: treat the virus', bars: [{ name: 'Prednisone', from: 0, to: 0.5, hue: 32 }, { name: 'Plasma exchange', from: 0.3, to: 2.5, hue: 212 }, { name: 'Antiviral', from: 0.4, to: 24, hue: 150, open: true }], say: ['About 2 weeks of prednisone for the vessels, then stop.', 'Antiviral with the liver team; plasma exchange clears the complexes.', 'No relapse was seen once the virus was controlled with seroconversion.'], avoid: 'Avoid long steroids, cyclophosphamide and rituximab: they feed the virus.', src: ['vb-hbvpan', 'vb-acrpan'] };
  if (p.skin && !p.organ) return { title: 'Skin-limited PAN: start small', bars: [...(p.strep ? [{ name: 'Penicillin', from: 0, to: 24, hue: 150, open: true }] : []), { name: 'NSAID or short steroid', from: 0, to: 2, hue: 32 }], say: [p.strep ? 'Treat the strep. Some centers go on with penicillin prevention in children.' : 'Look for strep, hepatitis B and C, and drugs.', 'Next steps if it returns: colchicine, methotrexate or IVIG by a specialist.', 'Check blood pressure, urine and nerves at each visit.'], avoid: 'Avoid cyclophosphamide: no organ is at risk.', src: ['vb-medkids', 'vb-dada23'] };
  if (p.organ) return { title: 'Organ at risk: cyclophosphamide first', bars: [{ name: 'IV steroid pulse', from: 0, to: 0.3, hue: 350 }, { name: 'Prednisone, tapering', from: 0.1, to: 6, hue: 32 }, { name: 'Cyclophosphamide', from: 0, to: 4.5, hue: 300 }, { name: 'Azathioprine or methotrexate', from: 4.5, to: 18, hue: 212 }], say: ['Cyclophosphamide for 3 to 6 months, then a milder drug.', 'Stop at 18 months of treatment if remission holds.', 'Children: mycophenolate did about as well in a trial of 11.'], avoid: 'Avoid routine plasma exchange: no benefit shown without hepatitis B.', src: ['vb-acrpan', 'vb-mypan'] };
  return { title: 'No organ at risk: steroid plus a mild drug', bars: [{ name: 'Prednisone, tapering', from: 0, to: 6, hue: 32 }, { name: 'Azathioprine or methotrexate', from: 0, to: 18, hue: 212 }], say: ['A second drug from the start spares steroid.', 'Stop at 18 months if remission holds.', 'Repeat belly imaging only if the belly was involved or pain returns.'], avoid: 'Avoid steroid alone when a second drug is possible.', src: ['vb-acrpan'] };
}

/* ───────── Nerves ───────── */
export type NerveId = 'median' | 'ulnar' | 'radial' | 'peroneal' | 'tibial' | 'sural';
export const NERVES: Record<NerveId, { name: string; weak: string; numb: string }> = {
  median: { name: 'Median', weak: 'thumb cannot rise off the palm', numb: 'thumb to middle finger, palm side' }, ulnar: { name: 'Ulnar', weak: 'weak spread of the fingers', numb: 'little finger and half the ring finger' }, radial: { name: 'Radial', weak: 'wrist drop', numb: 'back of the hand near the thumb' },
  peroneal: { name: 'Peroneal (fibular)', weak: 'foot drop', numb: 'top of the foot, outer shin' }, tibial: { name: 'Tibial', weak: 'cannot stand on tiptoe', numb: 'sole' }, sural: { name: 'Sural', weak: 'no weakness', numb: 'outer edge of the foot' },
};
export type NervePat = 'multi' | 'poly' | 'single' | 'root';
export const PAT_NAME: Record<NervePat, string> = { multi: 'Mononeuritis multiplex', poly: 'Length-dependent polyneuropathy', single: 'One trapped nerve', root: 'Nerve root' };
export interface NerveCase { pat: NervePat; hits: string[]; story: string; why: string }
export function nerveCase(seed: number): NerveCase {
  const R = rng(seed * 29 + 8); const pat = (['multi', 'poly', 'multi', 'single', 'root', 'multi', 'poly'] as NervePat[])[(seed * 4 + Math.floor(seed / 7)) % 7]; const side = R() < 0.5 ? 'r' : 'l'; const other = side === 'r' ? 'l' : 'r'; const W: Record<string, string> = { r: 'right', l: 'left' };
  if (pat === 'poly') return { pat, hits: ['peroneal-r', 'peroneal-l', 'sural-r', 'sural-l', 'tibial-r', 'tibial-l'], story: 'Both feet burn, sole and toes alike. It crept up over 2 years. Ankle reflexes gone on both sides.', why: 'Symmetric, slow and longest nerves first. Diabetes, alcohol, B12. Mixed cryoglobulins can look like this too.' };
  if (pat === 'single') { const n = pick(R, ['median', 'ulnar', 'peroneal'] as NerveId[]); return { pat, hits: [`${n}-${side}`], story: `${W[side][0].toUpperCase()}${W[side].slice(1)} side only: ${NERVES[n].numb} numb, ${NERVES[n].weak}. No fever, normal CRP, months.`, why: 'One nerve at a place where nerves get squeezed, and no inflammation. Vasculitis is possible but unlikely until a second nerve joins.' }; }
  if (pat === 'root') return { pat, hits: [`peroneal-${side}`], story: `Back pain shooting down the ${W[side]} leg. Foot drop AND weak turning-in of the ankle. Straight leg raise hurts.`, why: 'Weak inversion comes from L5, not from the peroneal nerve, and the back pain agrees. Think disc.' };
  const arm = pick(R, ['median', 'ulnar', 'radial'] as NerveId[]), leg = pick(R, ['peroneal', 'tibial'] as NerveId[]); const third = R() < 0.5; const hits = [`${leg}-${side}`, `${arm}-${other}`, ...(third ? [`sural-${other}`] : [])];
  return { pat, hits, story: `Day 1: sudden pain, then ${NERVES[leg].weak} on the ${W[side]}. Day ${Math.round(span(R, 5, 16))}: ${NERVES[arm].weak} on the ${W[other]}.${third ? ` Then the outer edge of the ${W[other]} foot goes numb.` : ''} CRP ${Math.round(span(R, 40, 140))} mg/L.`, why: 'Named nerves in different limbs, sudden, painful, step by step, with inflammation. Each is a small infarct. Look for PAN, GPA, MPA, EGPA, cryoglobulins.' };
}

/* ───────── Behcet ───────── */
export type IcbdKey = 'eye' | 'mouth' | 'genital' | 'skin' | 'brain' | 'vessel' | 'pathergy';
export const ICBD: { k: IcbdKey; l: string; pts: number; hue: number; d: string }[] = [
  { k: 'mouth', l: 'Mouth ulcers', pts: 2, hue: 350, d: 'painful, round, return again and again' }, { k: 'genital', l: 'Genital ulcers', pts: 2, hue: 320, d: 'deep, often leave a scar' }, { k: 'eye', l: 'Eye', pts: 2, hue: 212, d: 'uveitis, retinal vasculitis' }, { k: 'skin', l: 'Skin', pts: 1, hue: 32, d: 'erythema nodosum, pustules' },
  { k: 'brain', l: 'Brain', pts: 1, hue: 262, d: 'brain stem attacks, sinus clot' }, { k: 'vessel', l: 'Vessel', pts: 1, hue: 180, d: 'vein clots, artery aneurysm' }, { k: 'pathergy', l: 'Pathergy', pts: 1, hue: 100, d: 'papule 24 to 48 hours after a needle' },
];
export const icbd = (on: IcbdKey[]) => ICBD.reduce((s, i) => s + (on.includes(i.k) ? i.pts : 0), 0);

export type Ulcer = 'behcet' | 'aphthae' | 'herpes' | 'lupus' | 'crohn';
export const ULCER_NAME: Record<Ulcer, string> = { behcet: 'Behcet', aphthae: 'Simple aphthae', herpes: 'Herpes simplex', lupus: 'Lupus', crohn: 'Crohn disease' };
export interface UlcerCase { dx: Ulcer; who: string; clues: string[]; why: string; spots: { x: number; y: number; r: number; asp: number; deep: number; seed: number }[]; place: string }
export function ulcerCase(seed: number): UlcerCase {
  const R = rng(seed * 31 + 9); const dx = (['aphthae', 'behcet', 'crohn', 'herpes', 'lupus'] as Ulcer[])[(seed * 3 + Math.floor(seed / 5)) % 5]; const kid = R() < 0.5; const age = dx === 'lupus' ? Math.round(span(R, 13, 40)) : kid ? Math.round(span(R, 4, 16)) : Math.round(span(R, 19, 45));
  const d: Record<Ulcer, { n: [number, number]; r: [number, number]; asp: number; deep: number; place: string; clues: string[]; why: string }> = {
    aphthae: { n: [1, 3], r: [9, 13], asp: 1.1, deep: 0.35, place: 'inner lip', clues: ['3 to 4 times a year since childhood', 'heals in a week, no scar', 'eyes, skin and genitals clear', 'well between'], why: 'Few small ulcers on movable lining and nothing else. By far the commonest reason for recurring ulcers.' },
    behcet: { n: [4, 6], r: [10, 18], asp: 1.1, deep: 0.8, place: 'cheek, tongue and palate', clues: ['every month for 2 years', pick(R, ['a genital ulcer that left a scar', 'two painful genital ulcers last spring']), pick(R, ['red painful eye in March', 'pustules at every blood draw', 'tender lumps on the shins']), 'no diarrhea'], why: 'Mouth plus genital ulcers plus a third organ. Send to the eye clinic now.' },
    herpes: { n: [9, 13], r: [3.5, 6], asp: 1, deep: 0.3, place: 'gum and hard palate', clues: ['first attack, 4 days of fever', 'began as tiny blisters in clusters', 'gums swollen and bleeding', kid ? 'drools and will not drink' : 'a partner had a cold sore'], why: 'Clusters of tiny blisters on gum and palate with fever. A virus, not an immune disease.' },
    lupus: { n: [1, 2], r: [15, 21], asp: 1.6, deep: 0.25, place: 'hard palate', clues: ['she had not noticed it: no pain', 'cheek rash after the beach', 'joints stiff in the morning', 'low platelets'], why: 'A painless sore on the hard palate with rash, joints and blood signs. Send ANA and a urine test.' },
    crohn: { n: [2, 4], r: [9, 13], asp: 2.6, deep: 0.9, place: 'groove between cheek and gum', clues: ['swollen lips', '4 kg lost, belly pain', 'skin tag and a fissure at the anus', 'ferritin 6, calprotectin 900'], why: 'Long, slit-like sores in the cheek groove with weight loss and anal disease. Look at the bowel.' },
  };
  const q = d[dx]; const n = Math.round(span(R, q.n[0], q.n[1])); const spots: UlcerCase['spots'] = [];
  for (let i = 0, guard = 0; spots.length < n && guard < 200; guard++) { const s = { x: dx === 'herpes' ? span(R, 110, 250) : span(R, 60, 300), y: dx === 'herpes' ? span(R, 55, 125) : span(R, 45, 135), r: span(R, q.r[0], q.r[1]), asp: q.asp, deep: q.deep, seed: seed * 40 + ++i }; if (spots.every((o) => Math.hypot(o.x - s.x, o.y - s.y) > (o.r + s.r) * Math.max(1.15, q.asp * 0.8))) spots.push(s); }
  return { dx, who: `${age} years old`, clues: q.clues, why: q.why, spots, place: q.place };
}

/* ───────── Cryoglobulins ───────── */
export type Tube = 'warm' | 'gel' | 'purple';
export interface CryoIn { tube: Tube; temp: number; days: number }
/** Share of the cryoglobulin still in the serum after the trip: 1 at 37 C, almost none in the cold. Teaching model. */
export const kept = (temp: number, tube: Tube) => clamp((clamp(temp, 0, 40) - 8) / 27, 0.03, 1) * (tube === 'warm' ? 1 : tube === 'gel' ? 0.55 : 0.4);
/** Share that has fallen out after so many days at 4 C. */
export const fallen = (days: number) => 1 - Math.exp(-clamp(days, 0, 14) / 2.2);
export const cryocrit = (truth: number, c: CryoIn) => truth * kept(c.temp, c.tube) * fallen(c.days);
export type CryoType = 1 | 2 | 3;
export interface CryoCase { type: CryoType; truth: number; who: string; clues: string[]; rf: string; c4: number; why: string }
export function cryoCase(seed: number): CryoCase {
  const R = rng(seed * 37 + 10); const type = ([2, 1, 3, 2] as CryoType[])[seed % 4]; const age = Math.round(span(R, 41, 76));
  if (type === 1) return { type, truth: round(span(R, 8, 22), 0), who: `${age} years old`, clues: ['fingertips black after a winter walk', 'nosebleeds, blurred vision', pick(R, ['back pain, IgG spike', 'big spleen, IgM spike'])], rf: 'negative', c4: Math.round(span(R, 18, 32)), why: 'One heavy band and nothing else: type I. Look for myeloma, Waldenstrom disease or lymphoma. It plugs vessels.' };
  if (type === 2) return { type, truth: round(span(R, 3, 9), 0), who: `${age} years old`, clues: ['purpura on both shins', 'burning feet, tired legs', pick(R, ['hepatitis C RNA positive', 'blood transfusion in 1985', 'hepatitis C found last year'])], rf: 'very high', c4: Math.round(span(R, 1, 6)), why: 'A monoclonal IgM on a smear of normal IgG: type II. Hepatitis C first, then Sjogren disease and lymphoma.' };
  return { type, truth: round(span(R, 1, 3), 0), who: `${age} years old`, clues: ['dry eyes and mouth', 'a few purple spots after long standing', 'Ro (SSA) positive'], rf: 'high', c4: Math.round(span(R, 6, 13)), why: 'Smears without a sharp band: type III. Autoimmune disease or long infection, often in small amounts.' };
}

/* ───────── Purpura ───────── */
/** Chance that a biopsy of a spot this old still shows the vessel damage (0 to 1). Teaching model with the peak at 24 to 48 h. */
export const vesselYield = (h: number) => { const x = clamp(h, 0, 240); return x < 24 ? 0.35 + 0.6 * (x / 24) : x <= 48 ? 0.95 : Math.max(0.1, 0.95 * Math.exp(-(x - 48) / 62)); };
/** Same for antibody deposits on immunofluorescence: best in the first day. */
export const depositYield = (h: number) => { const x = clamp(h, 0, 240); return x <= 24 ? 0.9 : Math.max(0.05, 0.9 * Math.exp(-(x - 24) / 34)); };
export interface Spot { id: number; h: number; x: number; y: number; r: number; seed: number }
export function crop(seed: number): Spot[] {
  const R = rng(seed * 41 + 12); const ages = mixUp(R, [Math.round(span(R, 6, 14)), Math.round(span(R, 28, 44)), Math.round(span(R, 78, 100)), Math.round(span(R, 130, 160)), Math.round(span(R, 190, 230))]);
  const at = [[58, 60], [138, 118], [186, 48], [256, 116], [312, 56]]; return ages.map((h, i) => ({ id: i, h, x: at[i][0] + span(R, -8, 8), y: at[i][1] + span(R, -6, 6), r: span(R, 17, 23), seed: seed * 9 + i }));
}

const at60 = (treat: number | null) => crescents(treat)[60];
export const TESTS: SelfTest[] = [
  ['vb: GPA points, PR3 + nose + nodules', aavScore(['pr3', 'nose', 'nodules'], 'gpa'), 10, 0],
  ['vb: MPA points, MPO + GN', aavScore(['mpo', 'gn'], 'mpa'), 9, 0],
  ['vb: EGPA points, eos + asthma - hematuria', aavScore(['eos', 'airway', 'hematuria', 'mpo'], 'egpa'), 7, 0],
  ['vb: BSA 160 cm 45 kg', bsa(160, 45), 1.414, 0.001],
  ['vb: rituximab at 1.4 m2', rituxInduction(1.4), 525, 0.01],
  ['vb: cyclophosphamide at 71 y, GFR 12, 80 kg', cycPerKg(71, 12) * 80, 600, 0],
  ['vb: cyclophosphamide pulse is capped, 50 y, 95 kg', cycPulse(50, 60, 95), 1200, 0],
  ['vb: FFS 1996 with heart and creatinine 2', ffs96({ age: 50, heart: true, gut: false, creat: 2, protein: false, brain: false, ent: true, nerve: false, bleed: false }), 2, 0],
  ['vb: FFS 2009 at 70 y without ENT', ffs09({ age: 70, heart: false, gut: false, creat: 1, protein: false, brain: false, ent: false, nerve: false, bleed: false }), 2, 0],
  ['vb: eosinophils 12.0 x 25%', eosCount(12, 25), 3000, 0],
  ['vb: post-test PR3 from 10%', postTest(0.1, 0.8, 0.97, true), 0.7477, 0.001],
  ['vb: reduced steroid 60 kg week 6', pred(6, 1, true), 20, 0],
  ['vb: standard steroid sum 2 weeks at 60 kg', predSum(2, 1, false), 840, 0],
  ['vb: azathioprine relapse by month 28', 100 - 100 * Math.exp(-0.147 * (28 / 12)), 29, 0.1],
  ['vb: rituximab relapse by month 28', 100 - 100 * Math.exp(-0.022 * (28 / 12)), 5, 0.1],
  ['vb: ICBD mouth, skin, pathergy', icbd(['mouth', 'skin', 'pathergy']), 4, 0],
  ['vb: early treatment leaves less scar', at60(2).scar < at60(20).scar && at60(20).scar < at60(null).scar ? 1 : 0, 1, 0],
  ['vb: warm sample keeps the cryoglobulin', kept(37, 'warm'), 1, 0],
];
