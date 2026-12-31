import type { SelfTest } from './types';
import { rng } from '@/lib/skin';

export const clamp = (v: number, lo: number, hi: number) => (Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : lo);
export const round = (v: number, d = 0) => { const k = 10 ** d; return Math.round(v * k) / k; };
const pickOf = <T,>(R: () => number, a: T[]) => a[Math.min(a.length - 1, Math.floor(R() * a.length))];
const between = (R: () => number, a: number, b: number, d = 0) => round(a + R() * (b - a), d);
/** Shuffled copy, fixed by the random source. */
export function shuffle<T>(R: () => number, a: T[]): T[] { const o = [...a]; for (let i = o.length - 1; i > 0; i--) { const j = Math.min(i, Math.floor(R() * (i + 1))); [o[i], o[j]] = [o[j], o[i]]; } return o; }

/* ── 1. the vessel ladder ── */
export const SEGMENTS = [
  { name: 'Aorta', size: 'large', signs: ['bruit over the back or belly', 'leaking aortic valve', 'aneurysm, found late'], test: 'MR or CT angiography, PET', tissue: 'Seldom taken, except at surgery' },
  { name: 'Main branches', size: 'large', signs: ['weak pulse, one arm pressure lower', 'arm, leg or jaw pain with use', 'loss of sight, stroke'], test: 'Both arm pressures, ultrasound, MR angiography', tissue: 'Temporal artery' },
  { name: 'Main artery of an organ', size: 'medium', signs: ['high blood pressure from a renal artery', 'belly pain after meals', 'coronary aneurysm in a child'], test: 'CT or catheter angiography, echocardiogram', tissue: 'Rarely possible' },
  { name: 'Small artery', size: 'medium', signs: ['tender nodule, ulcer, netlike purple skin', 'foot drop, then wrist drop', 'dead fingertip'], test: 'Nerve conduction study, CK, hepatitis B', tissue: 'Nerve with muscle, or deep skin' },
  { name: 'Arteriole', size: 'small', signs: ['kidney failure over weeks', 'small ulcers', 'nerve patches'], test: 'Urine microscopy, creatinine, ANCA', tissue: 'Kidney' },
  { name: 'Capillary', size: 'small', signs: ['red cell casts in the urine', 'bleeding into the lung', 'falling hemoglobin'], test: 'Urine microscopy, ANCA, anti-GBM, chest film', tissue: 'Kidney' },
  { name: 'Venule', size: 'small', signs: ['raised purpura on the legs', 'hives that last over a day and bruise', 'gut bleeding'], test: 'Urine, complement, cryoglobulins, hepatitis C', tissue: 'Skin, 24 to 48 hours old, with immunofluorescence' },
] as const;
export interface Band { id: string; name: string; lo: number; hi: number; kind: 'granuloma' | 'necrosis' | 'anca' | 'complex' | 'mixed'; line: string; link?: string }
/** Which segments each disease hits most, 0 aorta to 6 venule. After Chapel Hill 2012. */
export const BANDS: Band[] = [
  { id: 'gca', name: 'Giant cell arteritis', lo: 0, hi: 1.6, kind: 'granuloma', line: 'Over 50. Aorta and its branches, often those of the carotid.', link: 'giant-cell-arteritis' },
  { id: 'tak', name: 'Takayasu arteritis', lo: 0, hi: 2.2, kind: 'granuloma', line: 'Usually under 50. Aorta and main branches, renal arteries too.', link: 'takayasu' },
  { id: 'pan', name: 'Polyarteritis nodosa', lo: 1.8, hi: 3.6, kind: 'necrosis', line: 'Medium and small arteries. No glomerulonephritis, no ANCA.', link: 'polyarteritis' },
  { id: 'kd', name: 'Kawasaki disease', lo: 1.7, hi: 3.5, kind: 'necrosis', line: 'Young children. Coronary arteries are the danger.', link: 'kawasaki' },
  { id: 'gpa', name: 'GPA and microscopic polyangiitis', lo: 3, hi: 6.4, kind: 'anca', line: 'ANCA. Kidney and lung; sinuses and granulomas in GPA.', link: 'anca-vasculitis' },
  { id: 'egpa', name: 'Eosinophilic GPA', lo: 3, hi: 6.4, kind: 'anca', line: 'Asthma, eosinophils, nerve and heart.', link: 'egpa' },
  { id: 'cryo', name: 'Cryoglobulinemic vasculitis', lo: 3.7, hi: 6.4, kind: 'complex', line: 'Hepatitis C, low C4, purpura, nerve.', link: 'behcet-cryo' },
  { id: 'iga', name: 'IgA vasculitis', lo: 4, hi: 6.4, kind: 'complex', line: 'Mostly children. Skin, joints, gut, kidney.', link: 'iga-vasculitis' },
  { id: 'gbm', name: 'Anti-GBM disease', lo: 4.7, hi: 5.5, kind: 'complex', line: 'Capillaries of kidney and lung only.' },
  { id: 'beh', name: 'Behçet disease', lo: 0, hi: 6.4, kind: 'mixed', line: 'Any size, arteries and veins.', link: 'behcet-cryo' },
];
export const segAt = (s: number) => SEGMENTS[Math.round(clamp(s, 0, 6))];
export const hits = (s: number) => BANDS.filter((b) => s >= b.lo - 0.01 && s <= b.hi + 0.01);

export type Size = 'large' | 'medium' | 'small';
const POOL: Record<Size, { s: string; w: string }[]> = {
  large: [
    { s: 'one arm pressure 30 mm Hg lower', w: 'a subclavian or axillary artery is narrow' }, { s: 'a bruit under the left collarbone', w: 'fast flow through a narrow main branch' }, { s: 'jaw pain after ten bites', w: 'the chewing muscle lacks flow' }, { s: 'an arm that aches when hanging laundry', w: 'claudication: a main limb artery is narrow' }, { s: 'a missing radial pulse', w: 'a main arm artery is closed' }, { s: 'an aortic valve that leaks, with a wide aortic root', w: 'the aortic wall has stretched' },
  ],
  medium: [
    { s: 'a foot drop, then a wrist drop two weeks later', w: 'the arteries that feed single nerves are closed' }, { s: 'tender nodules along the calf', w: 'inflamed arteries in the fat' }, { s: 'a dead, black fingertip', w: 'a finger artery is closed' }, { s: 'a wedge-shaped kidney infarct on CT, with clean urine', w: 'an artery inside the kidney is closed, the filters are spared' }, { s: 'belly pain 30 minutes after each meal', w: 'the mesenteric arteries cannot raise flow' }, { s: 'pain in one testicle without infection', w: 'a small organ artery is inflamed' },
  ],
  small: [
    { s: 'raised purple spots on both shins', w: 'venules leak red cells' }, { s: 'red cell casts in the urine', w: 'the kidney filters are inflamed' }, { s: 'coughing blood with hemoglobin down by 3', w: 'lung capillaries bleed' }, { s: 'creatinine up from 0.9 to 2.4 in two weeks', w: 'glomeruli are closing' }, { s: 'hives that last two days and leave a bruise', w: 'venules, with immune complexes' }, { s: 'blood in the stool with sore ankles and purpura', w: 'small gut vessels leak' },
  ],
};
export const SIZE_TEST: Record<Size, string> = { large: 'Pressures in all four limbs, then ultrasound, MR angiography or PET.', medium: 'Angiography, or tissue from nerve and muscle or deep skin. Hepatitis B test.', small: 'Urine microscopy and creatinine today; ANCA, complement, cryoglobulins, cultures. Tissue from skin or kidney.' };
export interface SignPt { age: number; who: string; size: Size; signs: { s: string; w: string }[]; crp: number }
export function signPt(seed: number): SignPt {
  const R = rng(seed * 7 + 3); const size = pickOf<Size>(R, ['large', 'medium', 'small']);
  const age = size === 'large' ? (R() < 0.5 ? between(R, 17, 38) : between(R, 62, 84)) : size === 'medium' ? between(R, 24, 71) : (R() < 0.4 ? between(R, 5, 16) : between(R, 35, 78));
  return { age, who: R() < 0.5 ? 'woman' : 'man', size, signs: shuffle(R, POOL[size]).slice(0, 2), crp: between(R, 1.8, 11, 1) };
}

/* mimics */
export interface Mimic { true: boolean; name: string; story: (a: number) => string; lo: number; hi: number; rows: [string, string][]; tests: string[]; right: number; why: string }
export const MIMICS: Mimic[] = [
  { true: false, name: 'Infective endocarditis', lo: 28, hi: 66, story: (a) => `Age ${a}. Three weeks of fever and chills, purpura on the feet, new murmur.`, rows: [['Urine', 'red cells, protein 1+'], ['PR3-ANCA', 'low positive'], ['C3', 'low']], tests: ['Blood cultures, echocardiogram', 'Kidney biopsy today', 'PET scan'], right: 0, why: 'About 1 in 4 people with endocarditis has a positive ANCA. Fever, murmur and low complement speak for infection. Cultures before any drug.' },
  { true: false, name: 'Cholesterol emboli', lo: 62, hi: 84, story: (a) => `Age ${a}. Blue painful toes and a slow rise in creatinine, 5 weeks after a heart catheter. Foot pulses are full.`, rows: [['Eosinophils', '10%'], ['Urine', 'few cells, no casts'], ['ANCA', 'negative']], tests: ['Temporal artery ultrasound', 'Skin biopsy of the purple area', 'Bone marrow'], right: 1, why: 'Blue toes with full pulses after a catheter are emboli. Skin shows the clefts in about 92%.' },
  { true: false, name: 'Cocaine cut with levamisole', lo: 24, hi: 55, story: (a) => `Age ${a}. Dark purple patches on both ears and thighs, sore joints.`, rows: [['Neutrophils', '900'], ['MPO and PR3', 'both positive'], ['Urine', 'normal']], tests: ['Sinus CT', 'Aortic MR angiography', 'Ask about cocaine; urine drug test soon'], right: 2, why: 'Ear purpura, few neutrophils and two ANCA types at once point to the drug. It leaves the urine quickly, so test early.' },
  { true: false, name: 'Fibromuscular dysplasia', lo: 24, hi: 50, story: (a) => `Woman, age ${a}. New high blood pressure and a bruit in the right flank. She feels well.`, rows: [['ESR and CRP', 'normal'], ['Urine', 'normal'], ['CT', 'string of beads in the renal artery']], tests: ['CT or MR angiography, neck included', 'ANCA and complement', 'Steroid for 4 weeks, then rescan'], right: 0, why: 'Beads with normal CRP are fibromuscular dysplasia. It also affects the carotids, so look there. No steroid.' },
  { true: false, name: 'Reversible cerebral vasoconstriction', lo: 22, hi: 50, story: (a) => `Woman, age ${a}, 6 days after birth. Four headaches that peaked within a minute.`, rows: [['CRP', '0.3 mg/dL'], ['CT angiogram', 'narrow and wide segments'], ['Bleeding on CT', 'none']], tests: ['Brain biopsy', 'Repeat vessel imaging within 12 weeks', 'Cyclophosphamide now'], right: 1, why: 'Repeated thunderclap headaches after birth or with vessel-tightening drugs fit vasoconstriction. The arteries are normal again within 12 weeks. First rule out bleeding and aneurysm.' },
  { true: false, name: 'Calciphylaxis', lo: 48, hi: 74, story: (a) => `Age ${a}, on dialysis and warfarin. Very painful black plaques on both thighs.`, rows: [['CRP', '3.1 mg/dL'], ['ANCA', 'negative'], ['Calcium times phosphate', 'high']], tests: ['High-dose steroid', 'Cryoglobulins', 'Skin and wound team; stop warfarin if safe'], right: 2, why: 'Calcium in small skin arteries closes them. Dialysis, warfarin and pain out of proportion are the clues. Steroid makes infection more likely.' },
  { true: false, name: 'Antiphospholipid syndrome', lo: 20, hi: 48, story: (a) => `Woman, age ${a}. Netlike purple skin, a dead toe, two miscarriages.`, rows: [['CRP', '0.5 mg/dL'], ['Platelets', '96,000'], ['aPTT', 'long']], tests: ['Three antiphospholipid tests', 'Temporal artery biopsy', 'PET scan'], right: 0, why: 'Clots, not inflammation. Low platelets with a long aPTT and pregnancy loss lead to the antibody tests: lupus anticoagulant, anticardiolipin, anti-beta-2.' },
  { true: true, name: 'Microscopic polyangiitis', lo: 55, hi: 82, story: (a) => `Age ${a}. Six weeks of fatigue, a foot drop, cough with streaks of blood.`, rows: [['Creatinine', '2.8, was 1.0'], ['Urine', 'red cell casts'], ['Blood cultures', 'negative, three sets']], tests: ['Wait 4 weeks', 'ANCA and kidney biopsy', 'Skin patch test'], right: 1, why: 'Nerve, kidney and lung together, with casts and clean cultures, are small vessel vasculitis. This one is urgent.' },
  { true: true, name: 'Polyarteritis nodosa', lo: 32, hi: 66, story: (a) => `Age ${a}. Weight loss, belly pain after meals, a wrist drop, tender nodules on the shins.`, rows: [['Blood pressure', '168/102'], ['Urine', 'no casts'], ['ANCA', 'negative']], tests: ['Lumbar puncture', 'Vitamin B12 only', 'Hepatitis B test and angiography'], right: 2, why: 'Nerve, gut, skin and kidney arteries without glomerulonephritis and without ANCA. Hepatitis B changes the treatment.' },
  { true: true, name: 'IgA vasculitis', lo: 4, hi: 11, story: (a) => `Child, age ${a}. Raised purple spots on legs and buttocks, sore ankles, cramps.`, rows: [['Platelets', '340,000'], ['Temperature', 'normal'], ['CRP', '1.4 mg/dL']], tests: ['Urine and blood pressure', 'Skin biopsy for all', 'Angiography'], right: 0, why: 'The typical picture needs no biopsy. The kidney decides the outcome and is silent, so urine and pressure come first and are repeated.' },
];
export function mimicPt(seed: number) { const n = MIMICS.length; const round0 = Math.floor(Math.max(0, seed - 1) / n); const order = shuffle(rng(round0 * 13 + 5), MIMICS.map((_, i) => i)); const m = MIMICS[order[Math.max(0, seed - 1) % n]]; const R = rng(seed * 31 + 1); return { m, age: between(R, m.lo, m.hi) }; }

/* ── 2. giant cell arteritis ── */
/** chance after a chain of likelihood ratios */
export const chain = (pre: number, lrs: number[]) => { const p = clamp(pre, 0.001, 0.999); const o = lrs.reduce((a, b) => a * b, p / (1 - p)); return o / (1 + o); };
export const LR = { jaw: [4.9, 0.68], limb: [6.01, 0.83], thick: [4.7, 0.61], pulse: [3.25, 0.7], scalp: [1.85, 0.77], headache: [1.33, 0.61], vision: [1.48, 0.92], double: [1.72, 0.97], platelets: [3.75, 0.62] } as const;
export const SCAN = { sens: 0.88, spec: 0.96 };
export const lrPos = (se: number, sp: number) => se / Math.max(1e-6, 1 - sp);
export const lrNeg = (se: number, sp: number) => (1 - se) / Math.max(1e-6, sp);
/** One factor for the blood: the stronger of ESR band and CRP, since both follow the same signal. */
export function bloodLR(esr: number, crp: number) { const e = esr > 100 ? 3.11 : esr > 60 ? 2.4 : esr > 40 ? 1.49 : 0.18; const c = crp >= 2.5 ? 1.73 : 0.38; if (e < 1 && c < 1) return Math.min(e, c); if (e >= 1 && c >= 1) return Math.max(e, c); return Math.sqrt(e * c); }

export interface Site { id: string; name: string; normal: [number, number]; gca: [number, number]; cut: number; lumen: number; px: number }
/** mean and SD of wall thickness, mm (Schafer 2017); lumen radius is drawn to scale only roughly */
export const SITES: Site[] = [
  { id: 'cst', name: 'common temporal artery', normal: [0.23, 0.04], gca: [0.65, 0.18], cut: 0.42, lumen: 0.85, px: 34 },
  { id: 'front', name: 'front branch of the temporal artery', normal: [0.19, 0.03], gca: [0.54, 0.18], cut: 0.34, lumen: 0.6, px: 42 },
  { id: 'ax', name: 'axillary artery', normal: [0.59, 0.1], gca: [1.7, 0.41], cut: 1.0, lumen: 2.4, px: 13 },
];
export type Wall = 'normal' | 'halo' | 'plaque';
export function haloPt(seed: number) {
  const R = rng(seed * 11 + 7); const site = pickOf(R, SITES); const kind = pickOf<Wall>(R, ['halo', 'normal', 'plaque', 'halo']);
  const g = () => (R() + R() + R() - 1.5) * 1.1; const [m, sd] = kind === 'halo' ? site.gca : site.normal;
  const w = kind === 'halo' ? Math.max(site.cut * 1.12, m + sd * g()) : kind === 'normal' ? Math.min(site.cut * 0.8, m + sd * g()) : site.normal[0] * 1.1;
  return { site, kind, wall: round(w, 2), age: between(R, 58, 86), side: R() < 0.5 ? 'right' : 'left', day: between(R, 0, 3) };
}
/** second-eye risk in percent after a delay in hours. Straight line from 9% (treated at once) to 41% (middle of 20 to 62%) at 14 days. */
export const eyeRisk = (hours: number) => round(9 + (41 - 9) * clamp(hours / 336, 0, 1), 0);

const line = (p: [number, number][], t: number) => { for (let i = 1; i < p.length; i++) if (t <= p[i][0]) { const [a, x] = p[i - 1], [b, y] = p[i]; return x + ((y - x) * (t - a)) / Math.max(1e-6, b - a); } return p[p.length - 1][1]; };
const T26: [number, number][] = [[0, 60], [2, 50], [4, 40], [6, 30], [8, 20], [12, 12], [16, 7.5], [20, 5], [24, 2], [26, 0]];
const T52: [number, number][] = [[0, 60], [4, 40], [8, 25], [12, 17.5], [20, 12.5], [28, 10], [36, 7], [44, 4], [52, 0]];
/** mg a day for each week of a taper that starts at the given dose */
export const taper = (start: number, weeks: 26 | 52): number[] => Array.from({ length: 53 }, (_, w) => round((line(weeks === 26 ? T26 : T52, w) * clamp(start, 20, 80)) / 60 * 2) / 2);
export const total = (perDay: number[]) => Math.round(perDay.reduce((a, b) => a + b * 7, 0));
export type Arm = 'p52' | 'p26' | 'toc' | 'upa';
export const ARMS: Record<Arm, { name: string; weeks: 26 | 52; flare: number; remission: number; dose: string; note: string }> = {
  p52: { name: 'Steroid alone, 52 weeks', weeks: 52, flare: 0.49, remission: 18, dose: '3,818 mg', note: 'GiACTA: 18 of 100 in lasting remission; 49 of 100 flared after a first remission.' },
  p26: { name: 'Steroid alone, 26 weeks', weeks: 26, flare: 0.68, remission: 14, dose: '3,296 mg', note: 'GiACTA: 14 of 100 in lasting remission; 68 of 100 flared. The quick taper alone is the worst plan.' },
  toc: { name: 'With tocilizumab', weeks: 26, flare: 0.23, remission: 56, dose: '1,862 mg', note: 'GiACTA, 162 mg weekly: 56 of 100 in lasting remission; 23 of 100 flared, nearly always with a normal CRP.' },
  upa: { name: 'With upadacitinib', weeks: 26, flare: 0.35, remission: 46, dose: 'lower than placebo', note: 'SELECT-GCA, 15 mg daily: 46 of 100 in lasting remission, against 29 on a 52-week taper in the same trial. The flare share in this drawing is our assumption.' },
};
/** One simulated year: dose for each week, and the week of a flare if one comes. */
export function gcaYear(seed: number, arm: Arm, start: number) {
  const R = rng(seed * 17 + 2); const a = ARMS[arm]; const luck = R(); const at = Math.round(12 + R() * 34); const major = R() < 0.25; const base = taper(start, a.weeks);
  if (luck >= a.flare) return { dose: base, flare: null as number | null, major: false };
  const up = major ? start : Math.max(10, base[Math.max(0, at - 6)] + 5);
  const dose = base.map((d, w) => { if (w < at) return d; const k = w - at; return round(Math.max(d, major ? line(T26, k) * start / 60 : up * Math.pow(0.5, k / 9)) * 2) / 2; });
  return { dose, flare: at, major };
}

/* ── 3. polymyalgia ── */
export interface PmrIn { stiff: boolean; hip: boolean; sero: boolean; clean: boolean; us: boolean; usOne: boolean; usBoth: boolean; age: number; both: boolean; marker: boolean }
export function pmrScore(i: PmrIn) { const base = (i.stiff ? 2 : 0) + (i.hip ? 1 : 0) + (i.sero ? 2 : 0) + (i.clean ? 1 : 0); const s = base + (i.us ? (i.usOne ? 1 : 0) + (i.usBoth ? 1 : 0) : 0); const cut = i.us ? 5 : 4; const entry = i.age >= 50 && i.both && i.marker; return { s, cut, max: i.us ? 8 : 6, entry, fits: entry && s >= cut }; }

export interface PmrPt { name: string; age: number; n0: number; half: number; gcaAt: number | null }
const NAMES = ['Mrs. Rivera', 'Mr. Cohen', 'Mrs. Johnson', 'Mr. Petrov', 'Mrs. Nguyen', 'Mr. Haddad', 'Mrs. Murphy', 'Mr. Osei'];
export function pmrPt(seed: number): PmrPt { const R = rng(seed * 23 + 11); return { name: NAMES[(Math.max(1, Math.round(seed)) - 1) % NAMES.length], age: between(R, 58, 84), n0: 10 + R() * 5, half: 6 + R() * 17, gcaAt: seed % 3 === 0 ? 3 + Math.floor(R() * 4) : null }; }
/** daily prednisone, mg, that would just hold the disease in this week */
export const need = (p: PmrPt, week: number, drug: boolean) => { const v = p.n0 * Math.pow(0.5, week / p.half) * (drug ? 0.35 : 1); return v < 1.5 ? 0 : v; };
export function pmrState(p: PmrPt, week: number, dose: number, drug: boolean) { const gap = clamp(need(p, week, drug) - dose, 0, 6); const stiff = Math.round((10 + gap * 28) / 5) * 5; return { stiff, crp: drug ? 0.1 : round(0.4 + gap * 1.1, 1), flare: gap > 1.2, spare: dose - need(p, week, drug) }; }
/** 2015 plan: 15, 12.5, 10, then 1 mg less every 4 weeks */
export const plan15 = (visit: number) => (visit === 0 ? 15 : visit === 1 ? 12.5 : Math.max(0, 12 - visit));
export function plannedRelapse(n = 300) { let k = 0; for (let s = 1; s <= n; s++) { const p = pmrPt(s); let bad = false; for (let v = 0; v <= 12; v++) if (pmrState(p, v * 4, plan15(v), false).flare) bad = true; if (bad) k++; } return (100 * k) / n; }

export type Girdle = 'pmr' | 'myo' | 'frozen' | 'ra' | 'thyroid';
export const GIRDLE: Record<Girdle, { name: string; next: string; why: string }> = {
  pmr: { name: 'Polymyalgia rheumatica', next: 'Ask about head, jaw, eyes and arms. Then prednisone 15 to 25 mg.', why: 'Long stiffness and high CRP with full power and a normal CK. You can move the arm further than the person can.' },
  myo: { name: 'Myositis', next: 'Test swallowing and breathing today; myositis antibodies, stop a statin, call rheumatology.', why: 'Loss of power with a high CK. Stiffness is short. PMR never lowers true power.' },
  frozen: { name: 'Frozen shoulders', next: 'Film, glucose and thyroid test; exercise or an injection into the joint.', why: 'The joint itself is blocked: your hand cannot move it further than the person can. CRP is normal.' },
  ra: { name: 'Rheumatoid arthritis that starts late', next: 'Anti-CCP, hand and foot films, methotrexate plan.', why: 'Wrists and knuckles are swollen. Shoulders can look exactly like PMR for weeks.' },
  thyroid: { name: 'Low thyroid', next: 'TSH and free T4, then levothyroxine.', why: 'Aching and mild weakness with a modest CK rise, normal CRP, cold skin and slow reflexes.' },
};
export function girdlePt(seed: number) {
  const R = rng(seed * 19 + 4); const kind = pickOf<Girdle>(R, ['pmr', 'myo', 'frozen', 'ra', 'pmr', 'thyroid']); const act = between(R, 70, 100) ;
  const inflamed = kind === 'pmr' || kind === 'ra';
  return { kind, age: kind === 'pmr' ? between(R, 60, 83) : between(R, 44, 79), power: kind === 'myo' ? pickOf(R, [3, 3.5, 4]) : kind === 'thyroid' ? 4.5 : 5, act, pass: kind === 'frozen' ? Math.min(180, act + 5) : kind === 'myo' ? 175 : Math.min(175, act + between(R, 45, 70)), stiff: Math.round((inflamed ? between(R, 60, 150) : between(R, 5, 30)) / 5) * 5, crp: inflamed ? between(R, 2.4, 8.5, 1) : between(R, 0.1, 0.8, 1), ck: kind === 'myo' ? between(R, 1800, 9000) : kind === 'thyroid' ? between(R, 280, 620) : between(R, 45, 160), hands: kind === 'ra' };
}

/* ── 4. Takayasu ── */
export const TERR = ['thoracic', 'abdominal', 'mesenteric', 'carotid-l', 'carotid-r', 'subclavian-l', 'subclavian-r', 'renal-l', 'renal-r'];
export interface TakIn { age: number; female: boolean; angina: boolean; claud: boolean; bruit: boolean; pulse: boolean; carotid: boolean; diff: number; arteries: string[] }
export function takScore(i: TakIn) {
  const hit = TERR.filter((t) => i.arteries.includes(t)); const terr = Math.min(3, hit.length);
  const pair = ['carotid', 'subclavian', 'renal'].some((b) => i.arteries.includes(`${b}-l`) && i.arteries.includes(`${b}-r`));
  const belly = i.arteries.includes('abdominal') && ['mesenteric', 'renal-l', 'renal-r'].some((x) => i.arteries.includes(x));
  const rows: [string, number][] = [['Female', i.female ? 1 : 0], ['Angina', i.angina ? 2 : 0], ['Pain in arm or leg with use', i.claud ? 2 : 0], ['Bruit', i.bruit ? 2 : 0], ['Weak arm pulse', i.pulse ? 2 : 0], ['Weak or tender carotid', i.carotid ? 2 : 0], ['Arm difference 20 mm Hg or more', i.diff >= 20 ? 1 : 0], [`Territories: ${hit.length}`, terr], ['A matching pair', pair ? 1 : 0], ['Belly aorta with renal or mesenteric', belly ? 3 : 0]];
  const s = rows.reduce((a, r) => a + r[1], 0); const entry = i.age <= 60 && hit.length > 0; return { s, rows, entry, fits: entry && s >= 5, n: hit.length };
}
export type Limb = 'ra' | 'la' | 'rl' | 'll';
/** Pressure in each limb from the central pressure and the narrowed arteries. A teaching model. */
export function limbs(central: number, les: string[], drop = 40): Record<Limb, number> {
  const has = (x: string) => les.includes(x); const arm = (s: string) => central - (has(`subclavian-${s}`) || has(`axillary-${s}`) ? drop : 0);
  const leg = (s: string) => central + 12 - (has('thoracic') || has('abdominal') ? drop + 14 : 0) - (has(`iliac-${s}`) ? drop + 8 : 0);
  return { ra: arm('r'), la: arm('l'), rl: Math.max(56, leg('r')), ll: Math.max(56, leg('l')) };
}
export const HUNT = ['carotid-r', 'carotid-l', 'subclavian-r', 'subclavian-l', 'axillary-r', 'axillary-l', 'thoracic', 'abdominal', 'renal-r', 'renal-l', 'iliac-r', 'iliac-l'];
const PATTERNS = [['subclavian-l'], ['abdominal', 'renal-l'], ['subclavian-r', 'subclavian-l'], ['axillary-r'], ['renal-r'], ['thoracic'], ['carotid-l', 'subclavian-l'], ['iliac-l'], ['subclavian-r', 'carotid-r'], ['abdominal'], ['axillary-l', 'axillary-r'], ['renal-l', 'renal-r'], ['iliac-r', 'renal-r']];
export function huntPt(seed: number) {
  const n = PATTERNS.length; const i = Math.max(0, Math.round(seed) - 1); const les = shuffle(rng(Math.floor(i / n) * 7 + 9), PATTERNS)[i % n]; const R = rng(seed * 29 + 6);
  const renal = les.some((x) => x.startsWith('renal') || x === 'thoracic' || x === 'abdominal'); const central = between(R, 112, 126) + (renal ? between(R, 28, 44) : 0);
  return { les, age: between(R, 9, 34), who: R() < 0.8 ? 'girl' : 'boy', central, bp: limbs(central, les, between(R, 32, 46)) };
}
/** what a hand and a stethoscope find over an artery */
export function feel(id: string, les: string[]): { pulse: string | null; bruit: string | null } {
  const s = id.endsWith('-r') ? 'r' : id.endsWith('-l') ? 'l' : ''; const b = id.replace(/-[rl]$/, ''); const has = (x: string) => les.includes(x);
  const armLow = has(`subclavian-${s}`) || has(`axillary-${s}`); const legLow = has('thoracic') || has('abdominal') || has(`iliac-${s}`);
  if (b === 'arm') return { pulse: armLow ? 'weak and late' : 'full', bruit: null };
  if (b === 'femoral') return { pulse: legLow ? 'weak, later than the radial' : 'full', bruit: null };
  if (b === 'carotid') return { pulse: has(id) ? 'weak, tender' : 'full', bruit: has(id) ? 'bruit' : 'silent' };
  if (HUNT.includes(id)) return { pulse: null, bruit: has(id) ? 'bruit' : 'silent' };
  return { pulse: null, bruit: 'silent' };
}
export const armDiff = (a: number, b: number) => Math.abs(a - b);

export type Lvv = 'gca' | 'tak' | 'plaque';
export function lvvPt(seed: number) {
  const R = rng(seed * 37 + 8); const kind = pickOf<Lvv>(R, ['gca', 'tak', 'plaque', 'tak', 'gca']);
  const maps: Record<Lvv, Record<string, 'narrow' | 'bulge' | 'thick'>[]> = {
    gca: [{ 'axillary-l': 'narrow', 'axillary-r': 'narrow', thoracic: 'thick' }, { 'temporal-l': 'thick', 'temporal-r': 'thick', 'axillary-r': 'narrow' }, { ascending: 'bulge', arch: 'thick', 'axillary-l': 'narrow', 'axillary-r': 'narrow' }],
    tak: [{ 'subclavian-l': 'narrow', 'carotid-l': 'narrow', 'carotid-r': 'thick', arch: 'thick' }, { abdominal: 'narrow', 'renal-l': 'narrow', 'renal-r': 'narrow', mesenteric: 'narrow' }, { 'subclavian-l': 'narrow', 'subclavian-r': 'narrow', thoracic: 'narrow', 'renal-r': 'narrow' }],
    plaque: [{ 'iliac-l': 'narrow', 'femoral-r': 'narrow', 'carotid-r': 'narrow' }, { abdominal: 'bulge', 'iliac-r': 'narrow', 'femoral-l': 'narrow' }],
  };
  const age = kind === 'gca' ? between(R, 56, 83) : kind === 'tak' ? between(R, 10, 42) : between(R, 58, 82);
  return { kind, age, who: R() < (kind === 'tak' ? 0.8 : kind === 'gca' ? 0.67 : 0.4) ? 'female' : 'male', marks: pickOf(R, maps[kind]), crp: kind === 'plaque' ? between(R, 0.1, 0.7, 1) : between(R, 2.2, 9.5, 1), extra: kind === 'gca' ? pickOf(R, ['jaw tires with meat', 'stiff shoulders each morning', 'fever and weight loss for 3 months']) : kind === 'tak' ? pickOf(R, ['faints with raised arms', 'headaches, high pressure for a year', 'fever and fatigue for 3 months']) : pickOf(R, ['smoked for 40 years, diabetes', 'LDL 178, calf pain on hills']) };
}

export const TESTS: SelfTest[] = [
  ['LR chain: 30% with jaw 4.9', chain(0.3, [4.9]), 0.677, 0.001],
  ['LR chain: 30.5% then ESR 0.18', chain(0.305, [0.18]), 0.0732, 0.0005],
  ['scan LR positive 88/96', lrPos(0.88, 0.96), 22, 0.01],
  ['scan LR negative 88/96', lrNeg(0.88, 0.96), 0.125, 0.001],
  ['total steroid 60, 60, 50 for a week each', total([60, 60, 50]), 1190, 0],
  ['52-week taper reaches 17.5 at week 12', taper(60, 52)[12], 17.5, 0],
  ['26-week taper ends at zero', taper(60, 26)[26], 0, 0],
  ['26-week taper from 60 mg, total', total(taper(60, 26)), 3465, 0],
  ['PMR points, all without ultrasound', pmrScore({ stiff: true, hip: true, sero: true, clean: true, us: false, usOne: true, usBoth: true, age: 70, both: true, marker: true }).s, 6, 0],
  ['PMR model: relapse on the 2015 plan near 43 of 100', plannedRelapse(), 43, 8],
  ['Takayasu: girl 11, bruit, subclavian, belly aorta, renal, 36 apart', takScore({ age: 11, female: true, angina: false, claud: false, bruit: true, pulse: false, carotid: false, diff: 36, arteries: ['subclavian-l', 'abdominal', 'renal-l'] }).s, 10, 0],
  ['arm difference 142 and 104', armDiff(142, 104), 38, 0],
  ['left subclavian narrow: left arm 40 lower', limbs(130, ['subclavian-l']).ra - limbs(130, ['subclavian-l']).la, 40, 0],
  ['second eye at 14 days', eyeRisk(336), 41, 0],
];
