import { clamp, normals } from '@/lib/longrun';
import { rng } from '@/lib/skin';
import type { AnaPattern } from '@/components/joint/Hep2';
import type { SelfTest } from './types';

// Lupus: criteria, organs, flares, treatment. Pure functions; every simulated course is a teaching model.
export { clamp };
export const round = (v: number, d = 0) => { const k = 10 ** d; return Number.isFinite(v) ? Math.round(v * k) / k : 0; };
const pickOf = <T,>(R: () => number, xs: readonly T[]): T => xs[Math.min(xs.length - 1, Math.floor(R() * xs.length))];
const between = (R: () => number, a: number, b: number) => a + (b - a) * R();
export function shuffle<T>(seed: number, xs: readonly T[]): T[] { const R = rng(seed + 991); const a = [...xs]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

/* ───────── 1a. 2019 EULAR/ACR points ───────── */
export interface Item { id: string; name: string; pts: number; hint?: string }
export interface Dom { id: string; name: string; short: string; clinical: boolean; items: Item[] }
export const DOMS: Dom[] = [
  { id: 'fever', name: 'Whole body', short: 'Fever', clinical: true, items: [{ id: 'fever', name: 'Fever over 38.3 °C (101 °F)', pts: 2 }] },
  { id: 'blood', name: 'Blood cells', short: 'Blood', clinical: true, items: [{ id: 'leuk', name: 'White cells under 4,000 per mm³', pts: 3 }, { id: 'plt', name: 'Platelets under 100,000 per mm³', pts: 4 }, { id: 'hem', name: 'Hemolysis with a positive Coombs test', pts: 4 }] },
  { id: 'brain', name: 'Brain and mind', short: 'Brain', clinical: true, items: [{ id: 'delir', name: 'Delirium', pts: 2 }, { id: 'psych', name: 'Psychosis', pts: 3 }, { id: 'seiz', name: 'Seizure', pts: 5 }] },
  { id: 'skin', name: 'Skin and mouth', short: 'Skin', clinical: true, items: [{ id: 'alo', name: 'Hair loss without scars', pts: 2 }, { id: 'ulc', name: 'Mouth ulcers', pts: 2 }, { id: 'scle', name: 'Subacute or discoid rash', pts: 4 }, { id: 'acle', name: 'Acute rash (butterfly or widespread)', pts: 6 }] },
  { id: 'serosa', name: 'Linings of heart and lung', short: 'Linings', clinical: true, items: [{ id: 'eff', name: 'Fluid around lung or heart', pts: 5 }, { id: 'peri', name: 'Acute pericarditis', pts: 6 }] },
  { id: 'joints', name: 'Joints', short: 'Joints', clinical: true, items: [{ id: 'joint', name: 'Swelling in 2 joints, or 2 tender joints with 30 minutes of morning stiffness', pts: 6 }] },
  { id: 'kidney', name: 'Kidneys', short: 'Kidney', clinical: true, items: [{ id: 'prot', name: 'Urine protein over 0.5 g in 24 hours', pts: 4 }, { id: 'ln25', name: 'Biopsy: class II or V nephritis', pts: 8 }, { id: 'ln34', name: 'Biopsy: class III or IV nephritis', pts: 10 }] },
  { id: 'apl', name: 'Antiphospholipid antibodies', short: 'aPL', clinical: false, items: [{ id: 'apl', name: 'Any one positive', pts: 2 }] },
  { id: 'comp', name: 'Complement', short: 'C3, C4', clinical: false, items: [{ id: 'c1', name: 'C3 or C4 low', pts: 3 }, { id: 'c2', name: 'C3 and C4 low', pts: 4 }] },
  { id: 'ab', name: 'Lupus-specific antibodies', short: 'dsDNA, Sm', clinical: false, items: [{ id: 'ds', name: 'Anti-dsDNA', pts: 6 }, { id: 'sm', name: 'Anti-Sm', pts: 6 }] },
];
export interface Score { total: number; per: Record<string, number>; top: Record<string, string>; raw: number; clinical: boolean; classified: boolean; why: string }
/** ana: titer at least 1:80 at any time. other: another illness explains the findings better, so none counts. */
export function points(on: string[], ana: boolean, other: boolean): Score {
  const per: Record<string, number> = {}; const top: Record<string, string> = {}; let raw = 0; let total = 0; let clinical = false;
  for (const d of DOMS) {
    const hit = d.items.filter((i) => on.includes(i.id)); raw += hit.reduce((a, i) => a + i.pts, 0);
    const best = hit.reduce<Item | null>((a, i) => (!a || i.pts > a.pts ? i : a), null);
    per[d.id] = best ? best.pts : 0; if (best) top[d.id] = best.id;
    if (best) { total += best.pts; if (d.clinical) clinical = true; }
  }
  const classified = ana && !other && clinical && total >= 10;
  const why = !on.length ? 'Tap an organ to add what you found.' : !ana ? 'No ANA of 1:80 or more: the count never starts.' : other ? 'Another illness explains these findings better, so none of them counts.' : !clinical ? 'Blood tests alone never classify: at least one clinical item is needed.' : total >= 10 ? 'ANA, one clinical item and 10 points: classified as lupus.' : `${10 - total} more point${10 - total === 1 ? '' : 's'} needed.`;
  return { total, per, top, raw, clinical, classified, why };
}
export interface Trap { l: string; on: string[]; ana: boolean; other: boolean; say: string }
export const TRAPS: Trap[] = [
  { l: 'Zoe, 15: rash, knees, urine', on: ['acle', 'ulc', 'joint', 'prot', 'c2', 'ds'], ana: true, other: false, say: 'Six findings add up to 28, but the mouth ulcers sit in the same box as the rash. Counted: 26.' },
  { l: 'Four skin signs', on: ['alo', 'ulc', 'scle'], ana: true, other: false, say: 'Hair loss, ulcers and a discoid rash are 8 points on paper. One box, so 4 count. This may be skin lupus alone.' },
  { l: 'Biopsy only', on: ['ln34'], ana: true, other: false, say: 'Class III or IV nephritis with a positive ANA is enough by itself: 10 points.' },
  { l: 'Blood tests only', on: ['ds', 'c2'], ana: true, other: false, say: 'Ten points and no symptom. Not classified: follow the person, urine included.' },
  { l: 'Parvovirus', on: ['joint', 'leuk', 'c1'], ana: true, other: true, say: 'A 9-year-old with slapped cheeks last week. Points would reach 12, but the virus explains it all.' },
];

/* ───────── 1b. interferon loop ───────── */
export interface Brake { id: string; name: string; k: number; at: number; say: string }
/** at = arrow of the loop that the drug weakens (0..5). k = what is left of that arrow. Chosen for teaching, not measured. */
export const BRAKES: Brake[] = [
  { id: 'sun', name: 'Shade and sunscreen', k: 0.85, at: 0, say: 'Less UV, fewer dying skin cells, less loose DNA and RNA.' },
  { id: 'hcq', name: 'Hydroxychloroquine', k: 0.72, at: 2, say: 'Sits in the acid pocket of the cell where complexes meet the sensors TLR7 and TLR9. The complex is swallowed, but the alarm stays quiet.' },
  { id: 'anif', name: 'Anifrolumab', k: 0.55, at: 3, say: 'Blocks the receptor for all type I interferons.' },
  { id: 'bel', name: 'Belimumab', k: 0.68, at: 4, say: 'Catches BLyS (also called BAFF), the survival signal of B cells.' },
  { id: 'obi', name: 'Anti-CD20 (obinutuzumab, rituximab)', k: 0.5, at: 4, say: 'Removes B cells. Plasma cells carry no CD20, so old antibodies fade slowly.' },
  { id: 'mmf', name: 'Mycophenolate', k: 0.62, at: 4, say: 'Starves dividing lymphocytes of guanine, so fewer new plasma cells form.' },
  { id: 'gc', name: 'Prednisone', k: 0.45, at: 3, say: 'Turns down many genes at once, and fast. The price is paid by bone, vessels, mood, eyes and defense.' },
];
export const NODES = ['Dying cell', 'Loose DNA, RNA', 'Immune complex', 'Interferon', 'B cell', 'Antibody'];
export const ARROWS = ['cells spill DNA and RNA', 'antibodies stick to them', 'a plasmacytoid cell swallows the complex', 'interferon wakes B cells', 'B cells become antibody factories', 'antibodies inflame tissue, more cells die'];
export function loopGain(on: string[], uv: number, drive = 0.5) { return BRAKES.filter((b) => on.includes(b.id)).reduce((g, b) => g * b.k, 0.92 + 0.36 * clamp(uv, 0, 1) + 0.55 * clamp(drive, 0, 1)); }
/** Loop activity 0..100 over weeks: grows while the gain is over 1, dies down under 1. */
export function loopCourse(on: string[], uv: number, drive = 0.5, weeks = 24): [number, number][] {
  const g = loopGain(on, uv, drive); let a = 45; const out: [number, number][] = [[0, a]];
  for (let w = 1; w <= weeks; w++) { a = clamp(a + a * (g - 1) * 0.55 * (g > 1 ? 1 - a / 100 : 1), 2, 100); out.push([w, round(a, 1)]); }
  return out;
}

/* ───────── 1c. positive ANA referrals ───────── */
export const TITERS = [40, 80, 160, 320, 640] as const;
/** Pooled sensitivity and specificity of an ANA at or above each titer (Leuchten 2018); 1:640 is given the values of 1:320. */
const ANA_ACC: Record<number, [number, number]> = { 40: [0.984, 0.669], 80: [0.978, 0.747], 160: [0.958, 0.862], 320: [0.86, 0.966], 640: [0.86, 0.966] };
export const lrPos = (sens: number, spec: number) => sens / Math.max(0.001, 1 - spec);
export const postTest = (pre: number, lr: number) => { const o = (pre / Math.max(1e-6, 1 - pre)) * lr; return o / (1 + o); };
export const anaChance = (pre: number, titer: number) => { const [s, p] = ANA_ACC[titer] ?? ANA_ACC[80]; return postTest(pre, lrPos(s, p)); };
export type Next1 = 'lupus' | 'drug' | 'thyroid' | 'calm';
export interface Referral { kind: Next1; age: number; who: string; story: string; titer: number; pattern: AnaPattern; labs: { l: string; v: string; bad?: boolean }[]; pre: number; why: string }
export function referral(seed: number): Referral {
  const R = rng(seed * 7 + 3); const kind = pickOf(R, ['lupus', 'calm', 'drug', 'thyroid', 'lupus', 'calm'] as Next1[]);
  const kid = R() < 0.4 && kind !== 'drug'; const age = Math.round(kid ? between(R, 9, 17) : kind === 'drug' ? between(R, 48, 76) : between(R, 19, 58));
  const base = { cbc: 'normal', urine: 'no protein, no blood' };
  if (kind === 'lupus') {
    const v = pickOf(R, [
      { s: 'Six weeks of swollen knuckles, a rash over both cheeks that spares the folds beside the nose, and mouth ulcers.', l: [{ l: 'Blood count', v: `white cells ${round(between(R, 2.4, 3.7), 1)} thousand`, bad: true }, { l: 'Urine', v: '1+ protein', bad: true }], w: 'Joints 6, acute rash 6 and low white cells 3: past 10 points before any antibody is back.' },
      { s: 'Pain on breathing in, morning stiffness for an hour and hair coming out in the shower for two months.', l: [{ l: 'Blood count', v: `platelets ${Math.round(between(R, 62, 96))} thousand`, bad: true }, { l: 'Urine', v: base.urine }], w: 'Chest lining, joints and platelets: three organs with one story. The titer only opens the door; the organs make the case.' },
      { s: 'Ankles swell by evening. Tired for three months. Two joints were swollen in spring.', l: [{ l: 'Blood count', v: 'hemoglobin 10.4 g/dL', bad: true }, { l: 'Urine', v: `protein-creatinine ratio ${round(between(R, 0.9, 3.2), 1)} g/g, red cells`, bad: true }], w: 'Protein and red cells in the urine with a positive ANA: this one is urgent, kidney first.' },
    ]);
    return { kind, age, who: kid ? `${age}-year-old student` : `${age}-year-old`, story: v.s, titer: pickOf(R, [320, 640, 640] as const), pattern: pickOf(R, ['homogeneous', 'coarse'] as const), labs: v.l, pre: 0.5, why: v.w };
  }
  if (kind === 'drug') {
    const d = pickOf(R, ['hydralazine 75 mg three times a day for 11 months', 'infliximab for bowel disease for 9 months', 'procainamide for 8 months']);
    return { kind, age, who: `${age}-year-old`, story: `Aching wrists, low fever and pain on breathing in for five weeks. Takes ${d}.`, titer: pickOf(R, [320, 640] as const), pattern: 'homogeneous', labs: [{ l: 'Blood count', v: base.cbc }, { l: 'Urine', v: base.urine }, { l: 'Creatinine', v: 'normal' }], pre: 0.15, why: 'New lupus features on a known culprit, kidneys and brain spared. Stop the drug with the doctor who gave it, and watch: symptoms usually clear in weeks to months, the ANA may stay for years.' };
  }
  if (kind === 'thyroid') return { kind, age, who: kid ? `${age}-year-old student` : `${age}-year-old`, story: 'Tired, cold, constipated and 4 kg heavier since last year. Dry skin. No swollen joint, no rash, no ulcers.', titer: pickOf(R, [80, 160, 160] as const), pattern: pickOf(R, ['fine', 'homogeneous'] as const), labs: [{ l: 'Blood count', v: base.cbc }, { l: 'Urine', v: base.urine }, { l: 'TSH', v: `${round(between(R, 11, 46), 1)} mIU/L`, bad: true }], pre: 0.03, why: 'The TSH explains the whole story. A low ANA titer often travels with autoimmune thyroid disease. Treat the thyroid; do not chase the ANA.' };
  return { kind, age, who: kid ? `${age}-year-old student` : `${age}-year-old`, story: pickOf(R, ['Sore all over and sleeping badly for a year. No swelling, no rash, a normal examination.', 'Knees hurt after sport. The ANA was part of a panel nobody asked a question of.', 'A cousin has lupus. No symptoms at all.']), titer: pickOf(R, [40, 80, 80, 160] as const), pattern: pickOf(R, ['fine', 'dense-fine', 'dense-fine'] as const), labs: [{ l: 'Blood count', v: base.cbc }, { l: 'Urine', v: base.urine }], pre: 0.01, why: 'About 1 healthy adult in 8 has an ANA at 1:80 and 1 in 20 at 1:160. With a normal examination, blood count and urine, say so, do not repeat the ANA, and name the signs that should bring the person back.' };
}

/* ───────── 1d. drug lupus ───────── */
export type DrugKind = 'classic' | 'tnf' | 'skin' | 'mino' | 'real';
export const DRUG_KINDS: { v: DrugKind; l: string }[] = [{ v: 'classic', l: 'Hydralazine or procainamide' }, { v: 'tnf', l: 'TNF blocker' }, { v: 'skin', l: 'Drug-induced skin lupus' }, { v: 'mino', l: 'Minocycline' }, { v: 'real', l: 'Real lupus, not the drug' }];
export interface DrugCase { kind: DrugKind; start: number; onset: number; months: number; story: string; ab: { l: string; v: number }[]; organs: string; why: string }
export function drugCase(seed: number): DrugCase {
  const R = rng(seed * 13 + 5); const kind = pickOf(R, DRUG_KINDS).v; const j = () => between(R, -0.08, 0.08); const n = (v: number) => clamp(round(v + j(), 2), 0.02, 1);
  const mk = (h: number, d: number, ro: number, sm: number, anca: number) => [{ l: 'Histone', v: n(h) }, { l: 'dsDNA', v: n(d) }, { l: 'Ro', v: n(ro) }, { l: 'Sm', v: n(sm) }, { l: 'p-ANCA', v: n(anca) }];
  if (kind === 'classic') { const m = Math.round(between(R, 6, 16)); return { kind, start: 0, onset: m, months: 24, story: 'A 63-year-old with sore joints, fever and pain on breathing in.', ab: mk(0.9, 0.05, 0.08, 0.05, 0.15), organs: 'Joints and pleura. Kidneys and brain spared.', why: 'Histone antibodies in more than 95 of 100, dsDNA almost never. Up to 20 of 100 on long procainamide and 5 to 10 on long hydralazine get it, more over 200 mg a day of hydralazine.' }; }
  if (kind === 'tnf') { const m = Math.round(between(R, 4, 14)); return { kind, start: 0, onset: m, months: 24, story: 'A 34-year-old treated for bowel inflammation: new rash, new swelling of small joints.', ab: mk(0.35, 0.82, 0.12, 0.05, 0.05), organs: 'Skin and joints.', why: 'TNF blockers are the exception with dsDNA. Up to half of treated people grow an ANA or dsDNA; fewer than 1 in 100 get overt lupus.' }; }
  if (kind === 'skin') { const m = Math.round(between(R, 1, 5)); return { kind, start: 0, onset: m, months: 24, story: 'A 58-year-old with ring-shaped, scaly patches on the shoulders and arms after a new tablet.', ab: mk(0.15, 0.05, 0.92, 0.05, 0.05), organs: 'Skin only.', why: 'Anti-Ro in more than 80 of 100, and a quick start: 1 to 5 months after the drug. Up to a third of subacute skin lupus is drug-induced.' }; }
  if (kind === 'mino') { const m = Math.round(between(R, 10, 20)); return { kind, start: 0, onset: m, months: 24, story: 'A 17-year-old on long acne treatment: swollen fingers, fever, tired.', ab: mk(0.18, 0.4, 0.05, 0.05, 0.88), organs: 'Joints, sometimes liver.', why: 'p-ANCA with few histone antibodies fits minocycline. Think of it in teenagers with new joint pain.' }; }
  const m = -Math.round(between(R, 3, 9)); return { kind, start: 9, onset: 9 + m, months: 24, story: 'A 26-year-old: joints, cheeks, and protein in the urine.', ab: mk(0.5, 0.9, 0.45, 0.72, 0.05), organs: 'Kidney, skin and joints. C3 and C4 low.', why: 'The symptoms came before the drug, the kidney is in it, complement is low and anti-Sm is there. Drug lupus seldom does any of these.' };
}

/* ───────── 2a. organs in 100 people ───────── */
export interface Organ { id: string; name: string; at: number; ever: number; say: string; bw?: [number, number] }
/** 555 people followed in Greece (at diagnosis, ever). bw: Black and white patients in the Georgia registry, ACR definition. */
export const SHORT: Record<string, string> = { joints: 'Joints', skin: 'Rash', sun: 'Sun', ray: 'Raynaud', wbc: 'White cells', fever: 'Fever', mouth: 'Mouth', kidney: 'Kidney', serosa: 'Linings', brain: 'Brain', plt: 'Platelets', hem: 'Hemolysis' };
export const ORGANS: Organ[] = [
  { id: 'joints', name: 'Arthritis', at: 73.3, ever: 85.2, say: 'The commonest first sign, usually without erosions.', bw: [71.8, 69.5] },
  { id: 'skin', name: 'Acute skin rash', at: 65, ever: 70.8, say: 'Butterfly rash or a wider sun-exposed rash.' },
  { id: 'sun', name: 'Sun sensitivity', at: 50.8, ever: 53.5, say: 'Ask it as a story: what happened after a day at the beach?', bw: [41.4, 58.9] },
  { id: 'ray', name: 'Raynaud', at: 33, ever: 37, say: 'Often years ahead of the rest.' },
  { id: 'wbc', name: 'Low white cells', at: 23.8, ever: 35.3, say: 'Mostly lymphocytes. Rarely needs treatment by itself.' },
  { id: 'fever', name: 'Fever', at: 25, ever: 31, say: 'Never call it lupus before you looked for infection.' },
  { id: 'mouth', name: 'Mouth ulcers', at: 17.7, ever: 25.8, say: 'Often painless and on the palate, so look.', bw: [37.9, 48.2] },
  { id: 'kidney', name: 'Nephritis', at: 10.3, ever: 21.3, say: 'Doubles after diagnosis and gives no pain. Urine at every visit.', bw: [40.5, 18.8] },
  { id: 'serosa', name: 'Serositis', at: 11.5, ever: 18.7, say: 'Pain on breathing in, or relief on sitting forward.', bw: [45.9, 42.3] },
  { id: 'brain', name: 'Brain (caused by lupus)', at: 11.5, ever: 17.6, say: 'Counted only when lupus itself was the cause.', bw: [21.7, 14] },
  { id: 'plt', name: 'Low platelets', at: 12.3, ever: 15.9, say: 'Can come years before the other signs.' },
  { id: 'hem', name: 'Autoimmune hemolysis', at: 2.7, ever: 3.4, say: 'Rare, but it can drop hemoglobin in days.' },
];

/* ───────── 2b. organ hunt ───────── */
export type Urg = 'now' | 'soon' | 'visit';
export const URG: { v: Urg; l: string }[] = [{ v: 'now', l: 'Hospital today' }, { v: 'soon', l: 'Within days' }, { v: 'visit', l: 'Next visit' }];
export interface Hunt { id: string; organ: string; dx: string; story: string; other: string[]; test: string; tests: string[]; urg: Urg; why: string }
export const HUNTS: Hunt[] = [
  { id: 'dah', organ: 'lung', dx: 'Bleeding into the lungs', story: 'Breathless for two days, no blood coughed up. Hemoglobin fell from 11.2 to 7.9 g/dL. Hazy shadows on both sides of the film.', other: ['Shrinking lung', 'Pleurisy', 'Interstitial lung disease'], test: 'Chest CT, then bronchoscopy with washings', tests: ['Lung function tests', 'Rib films', 'Sputum culture and wait'], urg: 'now', why: 'Fewer than half cough blood on arrival (8 of 19 episodes). The falling hemoglobin is the clue. About half of patients in older series died.' },
  { id: 'shrink', organ: 'lung', dx: 'Shrinking lung', story: 'Slowly more breathless over a year. Clear lungs, both halves of the diaphragm stand high on the film.', other: ['Lung fibrosis', 'Pneumonitis', 'Low iron'], test: 'Lung function tests: small volumes', tests: ['Sputum culture', 'Bronchoscopy', 'Sinus CT'], urg: 'soon', why: 'Small lungs with clear tissue: the diaphragm moves too little. Fewer than 1 in 100 people with lupus get it, and most improve with steroids.' },
  { id: 'pleura', organ: 'lung', dx: 'Pleurisy', story: 'Sharp pain on breathing in for four days, both sides. Oxygen is normal, a small effusion shows on ultrasound.', other: ['Shrinking lung', 'Heart failure', 'Rib fracture'], test: 'Chest film or ultrasound, with a clot and infection check', tests: ['Endoscopy', 'Lung biopsy', 'ANA repeat'], urg: 'soon', why: 'The commonest lung sign: 45 to 60 of 100 have pleuritic pain at some time. A clot and pneumonia come first on the list, above all with antiphospholipid antibodies.' },
  { id: 'neph', organ: 'kidney', dx: 'Kidney inflammation', story: 'Feels well. Socks leave marks by evening. Urine: 2+ protein and red cells. Blood pressure 148/94.', other: ['Bladder infection', 'Heart failure', 'Kidney stone'], test: 'Protein-creatinine ratio, urine sediment, creatinine', tests: ['Urine culture alone', 'Kidney stone CT', 'Repeat in 6 months'], urg: 'soon', why: 'Nephritis is silent. A ratio over 0.5 g/g leads to a biopsy. The lupus nephritis page has the classes.' },
  { id: 'peri', organ: 'heart', dx: 'Pericarditis', story: 'Chest pain, worse lying down, better leaning forward. A scratchy sound at the left edge of the breastbone.', other: ['Heartburn', 'Heart attack', 'Rib joint pain'], test: 'ECG, troponin and echocardiogram', tests: ['Exercise test next month', 'Chest CT for tumor', 'Endoscopy'], urg: 'now', why: 'Troponin looks for the muscle, echo for fluid under pressure. The ACR 2025 plan starts with an NSAID, colchicine or both, with a low threshold for steroids.' },
  { id: 'libman', organ: 'heart', dx: 'Valve growths without infection', story: 'A short spell of slurred speech last week. New soft murmur at the apex. No fever, blood cultures clean, antiphospholipid antibodies positive.', other: ['Heart attack', 'Pericarditis', 'Migraine'], test: 'Transesophageal echo with blood cultures', tests: ['Surface echo alone', 'Ankle pressure', 'Neck film'], urg: 'now', why: 'Libman-Sacks lesions showed on 43 of 100 esophageal echoes and 11 of 100 surface echoes. Exclude infected valves first.' },
  { id: 'myel', organ: 'brain', dx: 'Spinal cord inflammation', story: 'Heavy legs since yesterday, a numb band around the waist, cannot pass urine.', other: ['Low potassium', 'Joint flare', 'Steroid muscle weakness'], test: 'MRI of the whole cord today', tests: ['Nerve tests next week', 'Knee films', 'CK alone'], urg: 'now', why: 'Hours count. ACR 2025: steroid pulses plus IV cyclophosphamide for lupus myelitis. Also send aquaporin-4 antibodies, since neuromyelitis optica changes the plan.' },
  { id: 'fog', organ: 'brain', dx: 'Slow thinking without inflammation', story: 'Loses words at work and sleeps 5 hours. Normal examination, quiet blood tests, mood low.', other: ['Myelitis', 'Meningitis', 'Seizures'], test: 'Sleep, mood, drug list, thyroid, B12, formal memory testing', tests: ['Cyclophosphamide trial', 'Lumbar puncture today', 'Steroid pulse'], urg: 'visit', why: 'Fog is common and rarely means active brain lupus. The ACR advises against extra immunosuppression for thinking trouble alone. Treat sleep, mood and pain.' },
  { id: 'enter', organ: 'gut', dx: 'Bowel vessel inflammation', story: 'Belly pain for two days with vomiting and loose stool. White cells low, C3 low, belly tender.', other: ['Reflux', 'Lactose intolerance', 'Irritable bowel'], test: 'CT of the belly with contrast', tests: ['Colonoscopy in a month', 'Stool diary', 'Food allergy tests'], urg: 'now', why: 'CT shows a swollen bowel wall, engorged vessels and fluid. Steroids work, but bowel can die, so the surgeon should know. Steroids already on board hide a rigid belly.' },
  { id: 'avn', organ: 'joints', dx: 'Dead bone in the hip', story: 'Groin pain on walking for a month, worse at night. Prednisone 40 mg last year. Hip film normal. No other joint hurts.', other: ['Lupus arthritis', 'Knee strain', 'Fibromyalgia'], test: 'MRI of both hips', tests: ['Repeat the film in a year', 'ANA titer', 'Uric acid'], urg: 'soon', why: 'Films stay normal for months. MRI finds silent disease in 14 of 100 hips, 18 of 100 on steroids. Rest the hip and see orthopedics before the head caves in.' },
  { id: 'hemo', organ: 'blood', dx: 'Red cells destroyed by antibodies', story: 'Yellow eyes, tired, heart rate 112. Hemoglobin 6.8 g/dL, reticulocytes high.', other: ['Iron deficiency', 'Low B12', 'Heavy periods'], test: 'Coombs test, LDH, haptoglobin, bilirubin, smear', tests: ['Iron pills and wait', 'Bone density', 'Colonoscopy'], urg: 'now', why: 'High reticulocytes mean loss, not failure to make. The smear also looks for broken cells of a clotting storm. ACR 2025: steroids with IVIG or anti-CD20.' },
  { id: 'jac', organ: 'joints', dx: 'Loose ligaments (Jaccoud)', story: 'Fingers drift to the side but lie flat when pressed on the table. Grip is weak. The film shows no erosions.', other: ['Rheumatoid erosions', 'Gout', 'Nerve palsy'], test: 'Hand films and, if in doubt, ultrasound', tests: ['Joint washout', 'Urgent surgery', 'Bone marrow test'], urg: 'visit', why: 'The deformity can be undone by hand: ligaments are loose, bone is whole. Splints and hand therapy, and treat any active arthritis.' },
];
export function hunt(seed: number) { const order = shuffle(Math.floor((seed - 1) / HUNTS.length) + 40, HUNTS); const h = order[(seed - 1 + HUNTS.length) % HUNTS.length]; return { h, dx: shuffle(seed, [h.dx, ...h.other]), tests: shuffle(seed + 7, [h.test, ...h.tests]) }; }

/* ───────── 2c. attribution board ───────── */
export type Cause = 'lupus' | 'infection' | 'steroid' | 'clot';
export const CAUSES: { v: Cause; l: string; hue: number }[] = [{ v: 'lupus', l: 'Lupus in the brain', hue: 300 }, { v: 'infection', l: 'Infection', hue: 28 }, { v: 'steroid', l: 'Steroid effect', hue: 200 }, { v: 'clot', l: 'Clot', hue: 350 }];
export interface Clue { id: string; name: string; text: string; w: Record<Cause, number> }
export interface Board { cause: Cause; story: string; clues: Clue[]; why: string }
const W = (l: number, i: number, s: number, c: number): Record<Cause, number> => ({ lupus: l, infection: i, steroid: s, clot: c });
export function board(seed: number): Board {
  const R = rng(seed * 17 + 11); const cause = pickOf(R, ['lupus', 'infection', 'steroid', 'clot'] as Cause[]);
  const pred = cause === 'steroid' ? Math.round(between(R, 5, 8)) * 10 : cause === 'infection' ? 40 : pickOf(R, [0, 5, 7.5]);
  const day = cause === 'steroid' ? Math.round(between(R, 4, 13)) : 90;
  const cells = cause === 'infection' ? Math.round(between(R, 160, 900)) : cause === 'lupus' ? Math.round(between(R, 6, 38)) : Math.round(between(R, 0, 4));
  const crp = cause === 'infection' ? round(between(R, 9, 22), 1) : round(between(R, 0.2, 1.6), 1);
  const story = { lupus: 'Hears voices and is frightened. Hair loss and new mouth ulcers since last month.', infection: 'Drowsy with headache since yesterday.', steroid: 'Has not slept for three nights, talks fast, spends money, thinks the neighbors listen.', clot: 'Right hand went weak within a minute at breakfast. Speech is slurred.' }[cause];
  return {
    cause, story: `${Math.round(between(R, 16, 47))}-year-old with lupus. ${story}`,
    clues: [
      { id: 'dose', name: 'Prednisone dose and start', text: pred >= 40 ? `${pred} mg a day, ${cause === 'steroid' ? `started ${day} days ago` : 'for ten weeks'}` : pred ? `${pred} mg a day for a year` : 'none', w: cause === 'steroid' ? W(-0.6, 0, 2, -0.6) : pred >= 40 ? W(-0.2, 0.9, 0.2, 0) : W(0.3, -0.2, -2, 0.2) },
      { id: 'crp', name: 'Temperature and CRP', text: `${cause === 'infection' ? '39.1' : '36.9'} °C, CRP ${crp} mg/dL`, w: cause === 'infection' ? W(-0.8, 1.8, -1, -0.6) : W(0.2, -1.2, 0.3, 0.2) },
      { id: 'csf', name: 'Spinal fluid', text: `${cells} white cells per mm³, glucose ${cause === 'infection' ? 'low' : 'normal'}, cultures ${cause === 'infection' ? 'running' : 'clean'}`, w: cause === 'infection' ? W(-0.8, 2.6, -2, -1.4) : cause === 'lupus' ? W(1.6, 0.2, -1.2, -0.6) : W(-0.4, -2, 0.7, 0.5) },
      { id: 'mri', name: 'Brain MRI', text: { lupus: 'Small white-matter spots, no stroke', infection: 'Bright lining of the brain after contrast', steroid: 'Normal', clot: 'Fresh wedge in one arterial territory' }[cause], w: { lupus: W(0.5, -0.4, 0, -1.2), infection: W(-0.5, 1.5, -1.2, -1), steroid: W(-0.1, -0.5, 0.6, -1.2), clot: W(-0.8, -0.6, -1.5, 2.8) }[cause] },
      { id: 'sero', name: 'C3, C4 and dsDNA', text: cause === 'lupus' ? 'C3 and C4 low, dsDNA three times its usual level' : 'As at the last three visits', w: cause === 'lupus' ? W(1.4, -0.4, -0.5, -0.4) : W(-1, 0.2, 0.3, 0.2) },
      { id: 'apl', name: 'Antiphospholipid antibodies', text: cause === 'clot' ? 'Lupus anticoagulant positive twice, 12 weeks apart' : 'negative', w: cause === 'clot' ? W(0, -0.5, -0.6, 1.8) : W(0, 0, 0, -1) },
    ],
    why: { lupus: 'Active organs, falling complement and mild cells in a clean spinal fluid: active brain inflammation. Infection is excluded first, then pulses with cyclophosphamide, mycophenolate or anti-CD20, plus an antipsychotic.', infection: 'Fever, high CRP and many cells with low glucose: treat for meningitis at once. A steroid dose this high opens the door to unusual germs too.', steroid: 'High dose, within two weeks of the start, quiet spinal fluid and MRI. In one hospital study 4.6 of 100 people had psychiatric effects over 40 mg a day and 18.4 over 80 mg. Lower the dose with the team; do not stop at once after long use.', clot: 'Sudden, one territory, lupus anticoagulant twice: a stroke. The treatment is stroke care and long anticoagulation, not more immunosuppression.' }[cause],
  };
}
/** Shares of belief in percent after the opened clues, from an even start. */
export function belief(b: Board, open: string[]): Record<Cause, number> {
  const s = CAUSES.map((c) => Math.exp(b.clues.filter((k) => open.includes(k.id)).reduce((a, k) => a + k.w[c.v], 0))); const t = s.reduce((a, v) => a + v, 0);
  return Object.fromEntries(CAUSES.map((c, i) => [c.v, round((100 * s[i]) / t)])) as Record<Cause, number>;
}

/* ───────── 3a. two years of visits ───────── */
/** Urine protein-creatinine ratio in g/g from spot values in mg/dL. */
export const upcr = (protein: number, creatinine: number) => (creatinine > 0 ? protein / creatinine : 0);
export type Move3 = 'stay' | 'close' | 'treat' | 'kidney';
export const MOVES3: { v: Move3; l: string }[] = [{ v: 'stay', l: 'Carry on' }, { v: 'close', l: 'Repeat in 4 weeks' }, { v: 'treat', l: 'Treat the flare' }, { v: 'kidney', l: 'Kidney work-up' }];
export interface Visit { m: number; c3: number; ds: number; up: number; prot: number; creat: number; pred: number; feel: string; event: 'quiet' | 'sero' | 'joint' | 'kidney' }
/** Nine visits, one every 3 months. Two to three events are placed by the seed; blood tests often move without a flare. */
export function year(seed: number): Visit[] {
  const R = rng(seed * 19 + 2); const N = normals(seed + 60); const ev: Visit['event'][] = Array.from({ length: 9 }, () => 'quiet');
  const slots = shuffle(seed + 5, [2, 3, 4, 5, 6, 7]); const kinds = shuffle(seed + 9, ['sero', 'kidney', 'sero', 'joint'] as Visit['event'][]);
  kinds.slice(0, 3).forEach((k, i) => { ev[slots[i]] = k; });
  let pred = 7.5;
  return ev.map((e, i) => {
    const c3 = Math.round(clamp((e === 'sero' ? 72 : e === 'kidney' ? 58 : e === 'joint' ? 84 : 98) + N() * 5, 40, 130));
    const ds = Math.round(clamp((e === 'sero' ? 96 : e === 'kidney' ? 150 : e === 'joint' ? 60 : 38) + N() * 9, 8, 220));
    const creat = Math.round(between(R, 60, 160)); const ratio = e === 'kidney' ? between(R, 0.75, 2.4) : between(R, 0.05, 0.17); const prot = Math.round(ratio * creat);
    const feel = e === 'joint' ? 'Three swollen finger joints and a new rash on the cheeks.' : e === 'kidney' ? pickOf(R, ['Feels well.', 'Feels well. Socks leave marks.']) : e === 'sero' ? 'Feels well. Joints, skin and chest normal.' : pickOf(R, ['Feels well.', 'Tired after a busy week. Examination normal.', 'Feels well. Back at the gym.']);
    const v: Visit = { m: i * 3, c3, ds, up: round(upcr(prot, creat), 2), prot, creat, pred, feel, event: e };
    pred = e === 'joint' ? 15 : e === 'kidney' ? 20 : Math.max(0, pred > 7.5 ? 7.5 : pred > 5 ? 5 : pred > 2.5 ? 2.5 : pred);
    return v;
  });
}
export const right3 = (v: Visit): Move3 => (v.event === 'kidney' ? 'kidney' : v.event === 'joint' ? 'treat' : v.event === 'sero' ? 'close' : 'stay');
export function judge3(v: Visit, m: Move3): { ok: boolean; say: string } {
  const r = right3(v); const ok = m === r;
  const base = { stay: 'Quiet joints, skin, blood and urine. Carry on, and use the calm to lower prednisone.', close: 'C3 fell and dsDNA rose, but nothing in the body moved. In people quiet for two years, such swings did not predict a flare. Repeat blood and urine in about 4 weeks; no steroid for a number.', treat: 'Swollen joints and a new rash are a flare. A short steroid course and a stronger steroid-sparing drug, after a look for missed doses, sun and infection.', kidney: `Protein ${v.prot} over creatinine ${v.creat} mg/dL is ${v.up.toFixed(2)} g/g, over 0.5. Check sediment, creatinine and pressure, confirm fast, and plan a biopsy even if the person feels well.` }[r];
  const miss = ok ? '' : m === 'treat' ? 'You treated a number, or skipped the kidney. ' : m === 'stay' ? 'You let something pass. ' : m === 'kidney' ? 'The urine ratio is under 0.5. ' : 'Waiting a month is not the best step here. ';
  return { ok, say: miss + base };
}

/* ───────── 3b. fever ───────── */
export type FeverDx = 'infection' | 'flare' | 'serositis';
export interface Fever { dx: FeverDx; who: string; temp: number; crp: number; esr: number; wbc: number; lymph: number; c3: string; pct: number; signs: string; count: number; why: string }
export function fever(seed: number): Fever {
  const R = rng(seed * 23 + 1); const dx = pickOf(R, ['infection', 'flare', 'serositis', 'infection', 'flare'] as FeverDx[]);
  const age = Math.round(between(R, 12, 58)); const who = `${age}-year-old with lupus, prednisone ${pickOf(R, [5, 10, 20])} mg a day`;
  if (dx === 'infection') { const crp = round(between(R, 9, 24), 1); return { dx, who, temp: round(between(R, 38.6, 40), 1), crp, esr: Math.round(clamp(crp * between(R, 0.9, 3.4), 20, 70)), wbc: round(between(R, 9.5, 17), 1), lymph: round(between(R, 0.5, 1), 1), c3: 'normal for this person', pct: round(between(R, 1.2, 8), 1), signs: pickOf(R, ['Cough with green sputum, one noisy lung base.', 'Flank pain and burning urine.', 'A hot red shin with a sharp edge.']), count: 1, why: 'High CRP, ESR low beside it, white cells up instead of down and one local focus. Cultures, then antibiotics the same hour if the person looks ill.' }; }
  if (dx === 'serositis') { const crp = round(between(R, 5.5, 11), 1); return { dx, who, temp: round(between(R, 38, 38.8), 1), crp, esr: Math.round(clamp(crp * between(R, 7, 11), 50, 118)), wbc: round(between(R, 3.4, 6.5), 1), lymph: round(between(R, 0.4, 0.9), 1), c3: 'lower than usual', pct: round(between(R, 0.1, 0.5), 1), signs: 'Pain on breathing in on both sides, small effusions, new mouth ulcers.', count: 3, why: 'The exception to the CRP rule: lupus of the linings raises it (mean 8.7 mg/dL against 3.6 without). Still exclude pneumonia and a clot before you settle on lupus.' }; }
  const crp = round(between(R, 0.6, 2.8), 1); return { dx, who, temp: round(between(R, 37.9, 38.6), 1), crp, esr: Math.round(clamp(crp * between(R, 20, 46), 45, 116)), wbc: round(between(R, 2.1, 3.9), 1), lymph: round(between(R, 0.3, 0.8), 1), c3: 'lower than usual', pct: round(between(R, 0.05, 0.3), 2), signs: 'Swollen wrists, cheeks red after a beach day, hair in the brush.', count: 3, why: 'ESR tall, CRP small, white cells and complement falling, several organs at once. A flare. Cultures cost little; take them if anything is unclear.' };
}
export const ratioSay = (esr: number, crp: number) => { const q = esr / Math.max(0.1, crp); return { q: round(q, 1), zone: q <= 2 ? 'points to infection' : q >= 15 ? 'points to flare' : 'the gray middle: other clues decide' }; };

/* ───────── 3c. SLEDAI-2K ───────── */
export interface Des { id: string; name: string; w: number; g: string; rule: string }
export const DES: Des[] = [
  { id: 'sz', name: 'Seizure', w: 8, g: 'brain', rule: 'New. Not from drugs, infection or salts.' }, { id: 'ps', name: 'Psychosis', w: 8, g: 'brain', rule: 'Not from drugs or uremia.' }, { id: 'ob', name: 'Acute confusion', w: 8, g: 'brain', rule: 'Fast change that comes and goes.' }, { id: 'cn', name: 'Cranial nerve palsy', w: 8, g: 'brain', rule: 'New.' }, { id: 'ha', name: 'Lupus headache', w: 8, g: 'brain', rule: 'Severe, lasting, not eased by opioids.' }, { id: 'cva', name: 'Stroke', w: 8, g: 'brain', rule: 'New, not from atherosclerosis.' },
  { id: 'vi', name: 'Retina or optic nerve', w: 8, g: 'eye', rule: 'Not from pressure, infection or drugs.' },
  { id: 'va', name: 'Vasculitis', w: 8, g: 'vessel', rule: 'Ulcers, dead tissue, tender nodules or proof on biopsy.' },
  { id: 'ar', name: 'Arthritis', w: 4, g: 'joints', rule: 'More than 2 joints with pain and inflammation.' }, { id: 'my', name: 'Myositis', w: 4, g: 'joints', rule: 'Weak near the trunk, with raised enzymes.' },
  { id: 'ca', name: 'Urine casts', w: 4, g: 'kidney', rule: 'Red-cell or heme-granular.' }, { id: 'hu', name: 'Blood in urine', w: 4, g: 'kidney', rule: 'Over 5 red cells a field, no stone or infection.' }, { id: 'pr', name: 'Protein in urine', w: 4, g: 'kidney', rule: 'Over 0.5 g in 24 hours.' }, { id: 'py', name: 'White cells in urine', w: 4, g: 'kidney', rule: 'Over 5 a field, no infection.' },
  { id: 'ra', name: 'Rash', w: 2, g: 'skin', rule: 'Inflamed.' }, { id: 'al', name: 'Hair loss', w: 2, g: 'skin', rule: 'Abnormal, patchy or diffuse.' }, { id: 'mu', name: 'Mouth or nose ulcers', w: 2, g: 'skin', rule: 'Any.' },
  { id: 'pl', name: 'Pleurisy', w: 2, g: 'serosa', rule: 'Pain with a rub, fluid or thickening.' }, { id: 'pe', name: 'Pericarditis', w: 2, g: 'serosa', rule: 'Pain with a rub, fluid, ECG or echo.' },
  { id: 'co', name: 'Low complement', w: 2, g: 'sero', rule: 'C3, C4 or CH50 under the lab limit.' }, { id: 'dn', name: 'Raised dsDNA', w: 2, g: 'sero', rule: 'Over the lab limit.' },
  { id: 'fe', name: 'Fever', w: 1, g: 'fever', rule: 'Over 38 °C, infection excluded.' }, { id: 'pt', name: 'Low platelets', w: 1, g: 'blood', rule: 'Under 100,000.' }, { id: 'wb', name: 'Low white cells', w: 1, g: 'blood', rule: 'Under 3,000, not from a drug.' },
];
export const sledai = (on: string[]) => DES.filter((d) => on.includes(d.id)).reduce((a, d) => a + d.w, 0);
export const clinicalSledai = (on: string[]) => DES.filter((d) => on.includes(d.id) && d.g !== 'sero').reduce((a, d) => a + d.w, 0);
export const band = (s: number) => (s === 0 ? 'none' : s <= 6 ? 'mild' : s <= 12 ? 'moderate' : 'severe');
/** EULAR 2023 severity from the figure footnotes: platelets per mm3, share of skin with rash, SLEDAI. */
export const severity = (score: number, plt: number, skin: number) => (score > 12 || plt < 20000 || skin > 18 ? 'severe' : score > 6 || plt < 50000 || skin > 9 ? 'moderate' : 'mild');
/** Change since the last visit, by the points of the flare index alone. */
export const flareBy = (now: number, last: number) => (now - last > 12 ? 'severe flare' : now - last > 3 ? 'mild or moderate flare' : 'no flare by points');

/* ───────── 3d. targets ───────── */
export interface Tgt { sledai: number; sero: number; major: boolean; fresh: boolean; pga: number; pred: number; stable: boolean }
export interface Light3 { l: string; low: boolean | null; rem: boolean | null }
export function targets(t: Tgt) {
  const total = t.sledai + t.sero;
  const rows: Light3[] = [
    { l: 'Activity score', low: total <= 4, rem: t.sledai === 0 }, { l: 'No kidney, brain, heart, lung or vessel activity', low: !t.major, rem: !t.major }, { l: 'Nothing new since the last visit', low: !t.fresh, rem: null },
    { l: 'Doctor’s overall mark', low: t.pga <= 1, rem: t.pga < 0.5 }, { l: 'Prednisone', low: t.pred <= 7.5, rem: t.pred <= 5 }, { l: 'Other drugs stable and tolerated', low: t.stable, rem: t.stable },
  ];
  return { total, rows, low: rows.every((r) => r.low !== false), rem: rows.every((r) => r.rem !== false) };
}

/* ───────── 4a. hydroxychloroquine ───────── */
export const hcqMax = (kg: number) => Math.min(400, 5 * kg);
/** Tablets of 200 mg a week whose average stays at or under the limit. */
export function hcqWeek(kg: number) { const tabs = clamp(Math.floor((hcqMax(kg) * 7) / 200 + 1e-9), 0, 14); const two = Math.max(0, tabs - 7); const days = Array.from({ length: 7 }, (_, i) => (tabs >= 7 ? 1 + ([0, 2, 4, 6, 1, 3, 5].indexOf(i) < two ? 1 : 0) : [0, 2, 4, 6, 1, 3, 5].indexOf(i) < tabs ? 1 : 0)); const mg = (tabs * 200) / 7; return { tabs, days, mg, perKg: mg / Math.max(1, kg) }; }
/** Chance of retinal harm after y years. Anchors at 4 to 5 mg/kg (Melles 2014 and the AAO): 1% at 5, 2% at 10, 20% at 20 years. Odds ratios: over 5 mg/kg 5.67, kidney disease 2.08, tamoxifen 4.59. */
export function retina(y: number, perKg: number, ckd: boolean, tam: boolean) {
  const base = y <= 0 ? 0 : y <= 5 ? 0.002 * y : y <= 10 ? 0.01 + 0.002 * (y - 5) : y <= 20 ? 0.02 * Math.pow(10, (y - 10) / 10) : Math.min(0.4, 0.2 + 0.02 * (y - 20));
  const or = (perKg > 5.05 ? 5.67 : 1) * (ckd ? 2.08 : 1) * (tam ? 4.59 : 1); const o = (base / (1 - base)) * or; return o / (1 + o);
}

/* ───────── 4b. getting off steroids ───────── */
export type AddOn = 'none' | 'mtx' | 'mmf' | 'bel' | 'anif' | 'obi';
/** calm = share of flare pressure that is left. Relative sizes follow the trials: hydroxychloroquine stop RR 2.5, obinutuzumab flare HR 0.58, the others between. */
export const ADDONS: { v: AddOn; l: string; calm: number; lag: number; inf: number }[] = [
  { v: 'none', l: 'Nothing', calm: 1, lag: 0, inf: 0 }, { v: 'mtx', l: 'Methotrexate or azathioprine', calm: 0.8, lag: 3, inf: 0.1 }, { v: 'mmf', l: 'Mycophenolate', calm: 0.7, lag: 3, inf: 0.2 },
  { v: 'bel', l: 'Belimumab', calm: 0.7, lag: 5, inf: 0.1 }, { v: 'anif', l: 'Anifrolumab', calm: 0.65, lag: 2, inf: 0.15 }, { v: 'obi', l: 'Obinutuzumab', calm: 0.58, lag: 4, inf: 0.25 },
];
export type Pace = 'slow' | 'six' | 'fast';
export const PACES: { v: Pace; l: string }[] = [{ v: 'slow', l: 'Slow: 5 mg by month 14' }, { v: 'six', l: '5 mg by month 6' }, { v: 'fast', l: 'Stop in 6 weeks' }];
export interface Plan4 { hcq: boolean; add: AddOn; pace: Pace; off: boolean }
export const predAt = (m: number, p: Plan4) => { const v = p.pace === 'fast' ? Math.max(0, 30 - 20 * m) : p.pace === 'six' ? (m >= 6 ? 5 : 30 * Math.pow(5 / 30, m / 6)) : m >= 14 ? 5 : 30 * Math.pow(5 / 30, m / 14); const w = p.off && p.pace !== 'fast' && m > (p.pace === 'six' ? 12 : 16) ? Math.max(0, v - 1.25 * (m - (p.pace === 'six' ? 12 : 16))) : v; return round(w, 1); };
export interface Month { m: number; act: number; pred: number; flare: boolean; infect: boolean; cum: number }
export function course4(seed: number, p: Plan4, months = 18): Month[] {
  const R = rng(seed * 29 + 7); const a = ADDONS.find((x) => x.v === p.add) ?? ADDONS[0]; const own = between(R, 0.7, 1.35); let extra = 0; let act = 9; let cum = 0; const out: Month[] = [];
  for (let m = 0; m <= months; m++) {
    const pred = round(Math.min(40, predAt(m, p) + extra), 1); const calm = 1 - (1 - a.calm) * clamp(a.lag ? m / a.lag : 1, 0, 1);
    const push = 0.056 * own * (p.hcq ? 1 : 2.2) * calm * (1 + 1.5 * clamp((7 - pred) / 7, 0, 1) - 0.72 * clamp(pred / 25, 0, 1)) * (p.pace === 'fast' && m < 6 ? 1.8 : 1);
    const r1 = R(), r2 = R(); const flare = m > 0 && r1 < push; const infect = m > 0 && r2 < 0.004 + 0.0011 * pred + 0.012 * a.inf;
    const rest = 8 * own * calm * (p.hcq ? 0.45 : 0.75) * (1 - 0.5 * clamp(pred / 25, 0, 1)); act = flare ? Math.min(20, act + 7) : rest + (act - rest) * 0.6;
    extra = flare ? 15 : extra * 0.45 < 1 ? 0 : extra * 0.45; cum += pred * 30; out.push({ m, act: round(act, 1), pred, flare, infect, cum: Math.round(cum) });
  }
  return out;
}
export function hundred(p: Plan4) { let flares = 0, inf = 0, low = 0, cum = 0; for (let s = 1; s <= 100; s++) { const c = course4(s + 500, p); if (c.some((x) => x.flare)) flares++; if (c.some((x) => x.infect)) inf++; const e = c[c.length - 1]; if (e.pred <= 5 && e.act <= 5) low++; cum += e.cum; } return { flares, inf, low, cum: Math.round(cum / 100) }; }

/* ───────── 4c. ladder ───────── */
export interface Rung { id: string; organ: string; sev: 'mild' | 'moderate' | 'severe'; name: string; acr: string; eular: string; first: string; wrong: string[]; note: string }
export const RUNGS: Rung[] = [
  { id: 'skinm', organ: 'skin', sev: 'mild', name: 'Rash on the cheeks, under 9% of the skin', first: 'Steroid or tacrolimus cream', wrong: ['IV cyclophosphamide', 'Prednisone 60 mg'], acr: 'Cream with hydroxychloroquine. If it stays: add quinacrine or change to chloroquine.', eular: 'Creams, hydroxychloroquine, sun protection; tablets of steroid only if needed.', note: 'SPF 50 or more for mineral, 70 or more for chemical blockers.' },
  { id: 'skins', organ: 'skin', sev: 'severe', name: 'Widespread rash, over 18% of the skin', first: 'Anifrolumab, belimumab, methotrexate or mycophenolate', wrong: ['Cream alone', 'Lenalidomide first'], acr: 'Add methotrexate, mycophenolate, anifrolumab or belimumab. Lenalidomide is the last resort.', eular: 'Anifrolumab is a first choice for severe skin disease.', note: 'Derm Master has the skin types.' },
  { id: 'joint', organ: 'joints', sev: 'moderate', name: 'Six swollen joints despite hydroxychloroquine', first: 'Methotrexate, azathioprine or mycophenolate', wrong: ['Prednisone 20 mg for a year', 'IVIG'], acr: 'Methotrexate, mycophenolate or azathioprine, with a low threshold for belimumab or anifrolumab.', eular: 'The same drugs or a biologic early, without waiting for all others to fail.', note: 'Azathioprine if a pregnancy is planned: methotrexate and mycophenolate harm the fetus.' },
  { id: 'sero', organ: 'serosa', sev: 'moderate', name: 'Pleurisy with small effusions', first: 'NSAID, colchicine or both', wrong: ['Cyclophosphamide', 'Plasma exchange'], acr: 'NSAID, colchicine or both; steroids soon if not better. If it returns: mycophenolate, azathioprine or a biologic.', eular: 'Serositis counts as moderate: steroids and a steroid-sparing drug.', note: 'No NSAID with nephritis or a falling kidney function.' },
  { id: 'plt', organ: 'blood', sev: 'severe', name: 'Platelets 15,000 with nosebleeds', first: 'Steroid pulses with IVIG or anti-CD20', wrong: ['Watch for 3 months', 'Methotrexate alone'], acr: 'Steroids with IVIG, anti-CD20 or both.', eular: 'High steroid dose with or without IVIG; rituximab may come early. TPO drugs before spleen removal, but not with antiphospholipid antibodies.', note: 'Treat at about 20,000 to 30,000, or at any count with bleeding.' },
  { id: 'psy', organ: 'brain', sev: 'severe', name: 'Psychosis from active lupus', first: 'Antipsychotic, steroid and an immunosuppressant', wrong: ['Belimumab alone', 'Antipsychotic alone'], acr: 'Antipsychotic plus steroids, and cyclophosphamide, mycophenolate or anti-CD20.', eular: 'Cyclophosphamide or rituximab for severe inflammatory forms. Not belimumab or anifrolumab.', note: 'Infection, drugs and steroids are excluded first.' },
  { id: 'myel', organ: 'brain', sev: 'severe', name: 'Spinal cord inflammation', first: 'Steroid pulses plus IV cyclophosphamide', wrong: ['Physical therapy first', 'Anifrolumab'], acr: 'Pulses plus IV cyclophosphamide.', eular: 'Pulses plus cyclophosphamide or rituximab.', note: 'Send aquaporin-4 antibodies. Add anticoagulation if clots or antiphospholipid antibodies explain it.' },
  { id: 'myo', organ: 'heart', sev: 'severe', name: 'Heart muscle inflammation', first: 'Steroid pulses plus a strong immunosuppressant', wrong: ['Colchicine alone', 'Methotrexate alone'], acr: 'Steroids plus cyclophosphamide, mycophenolate, anti-CD20 or IVIG.', eular: 'Organ-threatening: pulses and cyclophosphamide.', note: 'Heart failure care runs beside it.' },
];

/* ───────── 4d. trials ───────── */
export interface Trial4 { id: string; l: string; drug: string; n: string; end: string; act: number; pbo: number; ci: string; src: string }
export const TRIALS4: Trial4[] = [
  { id: 'b52', l: 'BLISS-52', drug: 'Belimumab IV', n: 'adults, belimumab label trial 3', end: 'SRI-4, week 52', act: 58, pbo: 44, ci: 'odds ratio 1.8 (1.3 to 2.6)', src: 'la-benlysta' },
  { id: 'b76', l: 'BLISS-76', drug: 'Belimumab IV', n: 'adults, belimumab label trial 2', end: 'SRI-4, week 52', act: 43, pbo: 34, ci: 'odds ratio 1.6 (1.1 to 2.2)', src: 'la-benlysta' },
  { id: 'bsc', l: 'BLISS-SC', drug: 'Belimumab under the skin', n: 'adults, belimumab label trial 7', end: 'SRI-4, week 52', act: 61, pbo: 48, ci: 'odds ratio 1.7 (1.3 to 2.3)', src: 'la-benlysta' },
  { id: 'emb', l: 'EMBRACE', drug: 'Belimumab IV', n: 'Black adults, belimumab label trial 4', end: 'SRI-4, week 52', act: 49, pbo: 42, ci: 'odds ratio 1.4 (0.9 to 2.1), not proven', src: 'la-benlysta' },
  { id: 'tu2', l: 'TULIP-2', drug: 'Anifrolumab IV', n: '362 adults', end: 'BICLA, week 52', act: 47.8, pbo: 31.5, ci: 'difference 16.3 points (6.3 to 26.3)', src: 'la-tulip2' },
  { id: 'tsc', l: 'TULIP-SC', drug: 'Anifrolumab under the skin', n: '220 adults at the interim look', end: 'BICLA, week 52', act: 59.4, pbo: 43.9, ci: 'difference 15.5 points (2.3 to 28.6)', src: 'la-tulipsc' },
  { id: 'all', l: 'ALLEGORY', drug: 'Obinutuzumab', n: '303 adults', end: 'SRI-4, week 52', act: 76.7, pbo: 53.5, ci: 'adjusted difference 23.1 points (12.5 to 33.6)', src: 'la-allegory' },
  { id: 'pho', l: 'PHOENYCS GO', drug: 'Dapirolizumab pegol (not approved)', n: '321 adults', end: 'BICLA, week 48', act: 49.5, pbo: 34.6, ci: 'P = 0.011; interval not in our source', src: 'la-phoenycs' },
];
export const nnt = (a: number, b: number) => (a > b ? Math.ceil(100 / (a - b)) : 0);

export const TESTS: SelfTest[] = [
  ['criteria: only the top item of a box counts', points(['alo', 'ulc', 'scle'], true, false).total, 4, 0],
  ['criteria: rash, joints, protein, complement, dsDNA', points(['acle', 'ulc', 'joint', 'prot', 'c2', 'ds'], true, false).total, 26, 0],
  ['criteria: 10 points without a clinical item is not classified', points(['ds', 'c2'], true, false).classified ? 1 : 0, 0, 0],
  ['criteria: theoretical maximum', points(DOMS.flatMap((d) => d.items.map((i) => i.id)), true, false).total, 51, 0],
  ['hydroxychloroquine cap at 100 kg', hcqMax(100), 400, 0],
  ['hydroxychloroquine, 50 kg: tablets a week', hcqWeek(50).tabs, 8, 0],
  ['hydroxychloroquine, 60 kg: mean mg a day', hcqWeek(60).mg, 285.71, 0.01],
  ['SLEDAI-2K: all 24 items', sledai(DES.map((d) => d.id)), 105, 0],
  ['SLEDAI-2K: arthritis, rash, low complement', sledai(['ar', 'ra', 'co']), 8, 0],
  ['EULAR band: platelets 15,000 is severe', severity(2, 15000, 0) === 'severe' ? 1 : 0, 1, 0],
  ['protein-creatinine ratio 150 over 100', upcr(150, 100), 1.5, 0.0001],
  ['ANA 1:160: positive likelihood ratio', lrPos(0.958, 0.862), 6.94, 0.01],
  ['TULIP-2 number needed to treat', nnt(47.8, 31.5), 7, 0],
  ['retina at 10 years, 5 mg/kg, kidney disease', retina(10, 5, true, false), 0.0407, 0.0005],
];
