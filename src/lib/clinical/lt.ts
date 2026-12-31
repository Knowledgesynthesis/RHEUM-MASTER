import { rng } from '@/lib/skin';
import type { HandState, JointState } from '@/components/joint/HandFilm';
import type { AnaPattern } from '@/components/joint/Hep2';
import type { SelfTest } from './types';

// Tests and pictures: pure math, generators and rules. Sources in content/domains/lt.ts.
export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, Number.isFinite(v) ? v : lo));
export const round = (v: number, d = 0) => { const k = 10 ** d; return Math.round((Number.isFinite(v) ? v : 0) * k) / k; };
const pick = <T,>(R: () => number, a: readonly T[]): T => a[Math.min(a.length - 1, Math.floor(R() * a.length))];
const between = (R: () => number, lo: number, hi: number, d = 0) => round(lo + R() * (hi - lo), d);
/** n choices that hold the right one, in a seeded order */
function choices<T>(R: () => number, all: readonly T[], right: T, n: number): T[] {
  const rest = all.filter((x) => x !== right).map((x) => ({ x, k: R() })).sort((a, b) => a.k - b.k).slice(0, n - 1).map((o) => o.x);
  return [...rest, right].map((x) => ({ x, k: R() })).sort((a, b) => a.k - b.k).map((o) => o.x);
}

/* ───────── CRP, ESR ───────── */
export const HALF = 19;
/** what is left of a CRP after h hours with no new synthesis */
export const crpAfter = (c0: number, h: number) => c0 * 2 ** (-Math.max(0, h) / HALF);
/** hours for CRP to fall from a to b */
export const hoursTo = (a: number, b: number) => (a <= b || b <= 0 ? 0 : HALF * Math.log2(a / b));
export type Sex = 'f' | 'm';
/** upper limit of ESR: men age/2, women (age + 10)/2, children 10 */
export const esrLimit = (age: number, sex: Sex) => (age < 18 ? 10 : sex === 'm' ? age / 2 : (age + 10) / 2);

export type Cell = 'normal' | 'sickle' | 'small';
export interface Tube { hct: number; fib: number; igg: number; cell: Cell }
/** Teaching model of the 1-hour fall in mm: glue (fibrinogen, IgG) times room to fall (hematocrit) times stackable shape. */
export function tubeEsr({ hct, fib, igg, cell }: Tube) {
  const glue = 6 * Math.max(0, (fib - 150) / 150) ** 1.6 + 10 * Math.max(0, (igg - 700) / 1000) ** 1.2;
  const room = clamp((62 - hct) / 20, 0.05, 2.4) ** 1.5; const shape = cell === 'sickle' ? 0.12 : cell === 'small' ? 0.6 : 1;
  return clamp(1 + glue * room * shape, 1, 150);
}
const sig = (x: number) => 1 / (1 + Math.exp(-x));
/** share of the hour's fall that is done after m minutes: stacking first, then the drop, then packing */
export const fallShare = (m: number) => clamp((sig((m - 24) / 8) - sig(-3)) / (sig(4.5) - sig(-3)), 0, 1);

export interface Race { peak: number; stop: number; hct: number; igg: number; heavy: boolean }
/** CRP in mg/L on day d; the trigger starts at day 0 and stops at day `stop` */
export function crpOn(r: Race, d: number) {
  const h = Math.max(0, d * 24), s = r.stop * 24, base = r.heavy ? 9 : 2; const on = (x: number) => (x <= 5 ? 0 : 1 - 2 ** (-(x - 5) / HALF));
  return base + r.peak * (h <= s ? on(h) : on(s) * 2 ** (-(h - s) / HALF));
}
export function fibOn(r: Race, d: number) {
  const top = 520 * Math.min(1, r.peak / 160) ** 0.7; const on = (x: number) => (x <= 1 ? 0 : 1 - 2 ** (-(x - 1) / 2.5));
  return 300 + top * (d <= r.stop ? on(d) : on(r.stop) * 2 ** (-(d - r.stop) / 6));
}
export const esrOn = (r: Race, d: number) => tubeEsr({ hct: r.hct, fib: fibOn(r, d), igg: r.igg, cell: 'normal' });

/* ───────── when the two disagree ───────── */
export type Mis = 'early' | 'late' | 'igg' | 'thin' | 'sickle' | 'il6' | 'mas' | 'weight' | 'lupus' | 'both';
export const MIS: Record<Mis, { l: string; why: string; next: string }> = {
  early: { l: 'Young illness, ESR not there yet', why: 'CRP moves within 4 to 6 hours, ESR needs days.', next: 'Treat the CRP as the true signal. Look for infection now and repeat both tomorrow.' },
  late: { l: 'The illness is ending', why: 'CRP halves every 19 hours once the trigger stops. Fibrinogen and IgG stay for weeks.', next: 'If the person is better, no new test. ESR will follow in weeks.' },
  igg: { l: 'Too much IgG', why: 'IgG stacks red cells without any alarm at the liver, so CRP stays low.', next: 'Serum protein electrophoresis and light chains. A broad rise fits Sjögren disease; a single band fits myeloma.' },
  thin: { l: 'Few red cells or failing kidneys', why: 'With fewer cells in the way, stacks fall faster. Kidney failure raises ESR too, CRP not.', next: 'Work up the anemia and the kidneys. Do not chase the ESR.' },
  sickle: { l: 'Red cells that cannot stack', why: 'Sickled cells do not form rouleaux, so ESR stays low whatever the plasma holds.', next: 'Ignore the ESR. Use CRP, cultures and MRI.' },
  il6: { l: 'A drug has silenced the liver', why: 'IL-6 blockade stops CRP and fibrinogen. Low markers say nothing about infection.', next: 'Examine, image and culture as if there were no blood test.' },
  mas: { l: 'Fibrinogen is being used up', why: 'Macrophage activation syndrome: ESR falls while CRP and ferritin climb and platelets drop.', next: 'Emergency. Ferritin, AST, triglycerides, fibrinogen and the specialist team within the hour.' },
  weight: { l: 'Body fat makes IL-6', why: 'A steady small CRP rise is common with obesity.', next: 'Repeat in some weeks. Do not change arthritis drugs on this number alone.' },
  lupus: { l: 'Lupus flare without serositis', why: 'In lupus CRP often stays low in a flare unless serosa or joints are inflamed.', next: 'Urine, blood count, C3, C4 and dsDNA. If CRP jumps, look for infection.' },
  both: { l: 'Plain inflammation: they agree', why: 'Both are up. That is the ordinary picture after some days of any strong inflammation.', next: 'The tests are done talking. Go back to the joints to find the cause.' },
};
export interface MisCase { kind: Mis; who: string; age: number; sex: Sex; esr: number; crp: number; extra: [string, string][]; options: Mis[]; limit: number }
export function misCase(seed: number): MisCase {
  const R = rng(seed * 193 + 7); const kinds: Mis[] = ['early', 'late', 'igg', 'thin', 'sickle', 'il6', 'mas', 'weight', 'lupus', 'both']; const kind = kinds[(seed * 7 + 3) % 10]; const sex: Sex = R() < 0.5 ? 'f' : 'm';
  const G: Record<Mis, () => Omit<MisCase, 'kind' | 'options' | 'limit'>> = {
    early: () => { const age = between(R, 2, 14); return { age, sex, who: `${pick(R, ['fever and a hot knee', 'fever and a limp', 'fever and a stiff hip'])} since ${between(R, 7, 14)} hours`, esr: between(R, 4, 10), crp: between(R, 3.5, 9, 1), extra: [['Hemoglobin', `${between(R, 11.6, 13.2, 1)} g/dL`]] }; },
    late: () => ({ age: between(R, 25, 60), sex, who: `pneumonia treated ${between(R, 9, 16)} days ago, feels well`, esr: between(R, 52, 80), crp: between(R, 0.1, 0.6, 1), extra: [['Hemoglobin', `${between(R, 12.4, 14, 1)} g/dL`]] }),
    igg: () => ({ age: between(R, 45, 76), sex, who: pick(R, ['dry eyes, dry mouth and purpura on the shins', 'back pain and tiredness for 3 months']), esr: between(R, 88, 125), crp: between(R, 0.1, 0.5, 1), extra: [['Total protein', `${between(R, 9.2, 10.8, 1)} g/dL`], ['Albumin', `${between(R, 3, 3.6, 1)} g/dL`]] }),
    thin: () => ({ age: between(R, 50, 72), sex, who: 'no joint swelling, sent for “raised markers”', esr: between(R, 55, 78), crp: between(R, 0.1, 0.5, 1), extra: [['Hemoglobin', `${between(R, 7.6, 8.9, 1)} g/dL`], ['eGFR', `${between(R, 12, 26)} mL/min`]] }),
    sickle: () => ({ age: between(R, 6, 30), sex, who: 'sickle cell disease, shin pain and fever for 4 days', esr: between(R, 2, 8), crp: between(R, 9, 19, 1), extra: [['Hemoglobin', `${between(R, 7.4, 8.8, 1)} g/dL`]] }),
    il6: () => ({ age: between(R, 38, 70), sex, who: 'on tocilizumab for arthritis, cough and confusion for 2 days', esr: between(R, 2, 6), crp: 0.1, extra: [['Heart rate', `${between(R, 108, 126)}`]] }),
    mas: () => ({ age: between(R, 2, 15), sex, who: `systemic JIA, constant fever; last week ESR was ${between(R, 88, 116)}`, esr: between(R, 12, 30), crp: between(R, 11, 22, 1), extra: [['Platelets', `${between(R, 110, 180)},000`], ['Ferritin', `${between(R, 3, 14)},${between(R, 100, 900)} ng/mL`]] }),
    weight: () => ({ age: between(R, 30, 55), sex, who: 'BMI 41, sore knees, no swelling; same values 3 months ago', esr: between(R, 9, 15), crp: between(R, 1.1, 1.8, 1), extra: [['Hemoglobin', `${between(R, 13, 14.4, 1)} g/dL`]] }),
    lupus: () => ({ age: between(R, 13, 40), sex: 'f' as Sex, who: 'known lupus, new face rash and mouth sores for 2 weeks', esr: between(R, 54, 86), crp: between(R, 0.2, 0.8, 1), extra: [['C3', `${between(R, 42, 66)} mg/dL`], ['White cells', `${between(R, 2.1, 3.4, 1)}`]] }),
    both: () => ({ age: between(R, 30, 64), sex, who: `${pick(R, ['both hands and wrists swollen', 'knees and ankles swollen'])} for 6 weeks`, esr: between(R, 48, 76), crp: between(R, 3.2, 7, 1), extra: [['Platelets', `${between(R, 440, 560)},000`]] }),
  };
  const g = G[kind](); return { kind, ...g, limit: round(esrLimit(g.age, g.sex)), options: choices(R, kinds, kind, 4) };
}

/* ───────── ferritin ───────── */
export const RUNGS: { at: number; l: string; d: string; hue: number }[] = [
  { at: 1, l: 'Iron stores empty', d: 'Under 30 ng/mL: iron deficiency, whatever the CRP.', hue: 212 },
  { at: 30, l: 'Normal, or iron lack hidden by inflammation', d: '30 to 100 with a raised CRP: iron deficiency and inflammation together are likely. Check transferrin saturation and look for bleeding.', hue: 190 },
  { at: 100, l: 'Stores fine, or iron locked away', d: 'Over 100 with a low transferrin saturation: anemia of inflammation. Common in active arthritis, liver disease and obesity.', hue: 150 },
  { at: 684, l: 'Alarm line in systemic JIA', d: 'Over 684 with fever in systemic JIA: test for macrophage activation syndrome the same day.', hue: 38 },
  { at: 5000, l: 'Few causes left', d: 'In 495 hospital adults over 5,000: infection 38%, HLH 18%, acute hepatitis 14%, transfused iron 13%, cancer 6%, CAR T-cell reaction 3%, rheumatic disease 2%.', hue: 20 },
  { at: 10000, l: 'Think HLH, above all in a child', d: 'Over 10,000 in children: 90% sensitive and 96% specific for HLH in one hospital (10 cases). In adults infection, liver injury and iron share this level.', hue: 350 },
  { at: 25000, l: 'Four causes', d: 'Over 25,000 in adults: HLH in about half, then infection, acute hepatitis and cytokine release. About 6 in 10 had died at 6 months.', hue: 330 },
];
export const rungOf = (f: number) => RUNGS.reduce((k, r, i) => (f > r.at || (r.at === 1) ? i : k), 0);
export interface MasIn { ferritin: number; plt: number; ast: number; tg: number; fib: number }
export function mas(m: MasIn) {
  const items = [{ l: 'platelets', on: m.plt <= 181 }, { l: 'AST', on: m.ast > 48 }, { l: 'triglycerides', on: m.tg > 156 }, { l: 'fibrinogen', on: m.fib <= 360 }]; const n = items.filter((i) => i.on).length;
  return { gate: m.ferritin > 684, n, met: m.ferritin > 684 && n >= 2, items };
}

/* ───────── ANA ───────── */
export const titerOf = (step: number) => 40 * 2 ** step;
export const stepsOf = (titer: number) => Math.round(Math.log2(titer / 40));
/** sensitivity and specificity for lupus (Leuchten 2018), share of healthy adults positive (Tan 1997) */
export const ANA_AT: Record<string, { sens: number; spec: number; healthy: number }> = { '40': { sens: 0.984, spec: 0.669, healthy: 0.317 }, '80': { sens: 0.978, spec: 0.747, healthy: 0.133 }, '160': { sens: 0.958, spec: 0.862, healthy: 0.05 }, '320': { sens: 0.86, spec: 0.966, healthy: 0.033 } };
export function tally(n: number, pre: number, sens: number, spec: number) {
  const sick = n * pre, tp = sick * sens, fp = (n - sick) * (1 - spec), fn = sick - tp, tn = n - sick - fp;
  return { sick, tp, fp, fn, tn, ppv: tp + fp > 0 ? tp / (tp + fp) : 0, npv: tn + fn > 0 ? tn / (tn + fn) : 0 };
}
export interface HepInfo { ac: string; targets: string; means: string; next: string; topic: string; tell: string }
export const HEP: Record<AnaPattern, HepInfo> = {
  none: { ac: 'AC-0', targets: 'none found', means: 'Lupus is unlikely. Ro60 and Jo-1 can still be missed.', next: 'Stop, unless the mouth is dry, muscles are weak or a baby had heart block: then ask for Ro or Jo-1 by name.', topic: 'autoantibodies', tell: 'Nuclei stay dark at 1:40.' },
  homogeneous: { ac: 'AC-1', targets: 'dsDNA, nucleosomes', means: 'Lupus, autoimmune hepatitis, JIA.', next: 'Anti-dsDNA with C3, C4, count and urine if lupus fits.', topic: 'lupus-diagnosis', tell: 'Even glow, and the plate of the dividing cell is bright and smooth.' },
  fine: { ac: 'AC-4', targets: 'Ro60, La, Mi-2, TIF1-gamma', means: 'Sjögren disease, lupus, sun-sensitive rash, myositis. At low titer also healthy people.', next: 'Anti-Ro and La. Myositis panel if skin or muscle fits.', topic: 'sjogren', tell: 'Tiny dots, and the plate stays dark.' },
  coarse: { ac: 'AC-5', targets: 'Sm, U1-RNP, RNA polymerase III', means: 'Lupus, mixed connective tissue disease, systemic sclerosis.', next: 'Anti-Sm, RNP, and RNA polymerase III if the skin is tight.', topic: 'lupus-diagnosis', tell: 'Large dots around dark holes (the nucleoli); the plate stays dark.' },
  'dense-fine': { ac: 'AC-2', targets: 'DFS70', means: 'Common in healthy people, even at high titer.', next: 'Confirm DFS70 alone, with no other nuclear antibody. Then stop testing.', topic: 'autoantibodies', tell: 'Uneven dense dots, and the plate is bright too.' },
  centromere: { ac: 'AC-3', targets: 'CENP-B', means: 'Limited systemic sclerosis; some with biliary cholangitis.', next: 'Confirm CENP-B. Ask about Raynaud, look at the nailfold, plan heart echo and lung function.', topic: 'systemic-sclerosis', tell: 'Separate countable dots that line up in the dividing cell.' },
  nucleolar: { ac: 'AC-8 to 10', targets: 'Th/To, PM-Scl, fibrillarin, NOR90', means: 'Systemic sclerosis and overlap with myositis.', next: 'Extended scleroderma panel if Raynaud or tight skin.', topic: 'systemic-sclerosis', tell: 'A few bright balls in a dark nucleus.' },
  envelope: { ac: 'AC-11, 12', targets: 'lamins, gp210', means: 'Autoimmune liver disease, above all biliary cholangitis with gp210.', next: 'Alkaline phosphatase, antimitochondrial antibody, gp210.', topic: 'autoantibodies', tell: 'A bright rim around each nucleus.' },
  dots: { ac: 'AC-6, 7', targets: 'Sp100, NXP-2; coilin', means: 'Biliary cholangitis (Sp100) or dermatomyositis (NXP-2).', next: 'Liver tests, Sp100; NXP-2 if skin or muscle fits.', topic: 'myositis', tell: 'A handful of round dots, far fewer than centromere.' },
  cytoplasmic: { ac: 'AC-20', targets: 'Jo-1 and other synthetases', means: 'Antisynthetase syndrome: myositis, lung disease, arthritis. Some labs report the ANA as negative.', next: 'Jo-1 with the full synthetase panel, CK, lung function.', topic: 'myositis', tell: 'The nuclei are dark; the cell body carries the dots.' },
};
export interface HepCase { pattern: AnaPattern; step: number; field: number; options: AnaPattern[] }
export function hepCase(seed: number): HepCase {
  const R = rng(seed * 577 + 11); const bag: AnaPattern[] = ['homogeneous', 'fine', 'dense-fine', 'centromere', 'coarse', 'nucleolar', 'cytoplasmic', 'fine', 'envelope', 'homogeneous', 'dots', 'dense-fine', 'none', 'coarse'];
  const pattern = bag[(seed * 5 + 2) % bag.length]; const step = pattern === 'none' ? -1 : between(R, 0, 6);
  const near: Partial<Record<AnaPattern, AnaPattern[]>> = { homogeneous: ['dense-fine', 'fine', 'coarse'], 'dense-fine': ['homogeneous', 'fine', 'coarse'], fine: ['dense-fine', 'coarse', 'homogeneous'], coarse: ['fine', 'centromere', 'nucleolar'], centromere: ['fine', 'dots', 'coarse'], dots: ['centromere', 'nucleolar', 'coarse'], nucleolar: ['dots', 'centromere', 'envelope'], envelope: ['homogeneous', 'nucleolar', 'cytoplasmic'], cytoplasmic: ['none', 'fine', 'envelope'], none: ['cytoplasmic', 'fine', 'envelope'] };
  return { pattern, step, field: seed * 31 + 5, options: choices(R, [...(near[pattern] ?? []), pattern], pattern, 4) };
}
/** brightness at a dilution step for a serum whose last glowing step is `end` */
export const glow = (end: number, dil: number) => (dil <= end ? clamp(0.34 + 0.17 * (end - dil), 0.34, 1) : 0.06);

/* ───────── antibody atlas ───────── */
export const DIS = ['sle', 'dil', 'sjs', 'lssc', 'dssc', 'mctd', 'myo', 'ra', 'gpa', 'mpa'] as const;
export type Dis = (typeof DIS)[number];
export const DISN: Record<Dis, string> = { sle: 'lupus', dil: 'drug lupus', sjs: 'Sjögren disease', lssc: 'limited sclerosis', dssc: 'diffuse sclerosis', mctd: 'mixed CTD', myo: 'myositis', ra: 'rheumatoid', gpa: 'GPA', mpa: 'MPA' };
/** share positive out of 100; 0 = linked, no checked number */
export interface Ab { id: string; l: string; in: Partial<Record<Dis, [number, string?]>>; spec: string; says: string; ask: string; pattern: AnaPattern | null }
export const ABS: Ab[] = [
  { id: 'ana', l: 'ANA 1:80', in: { sle: [98], dil: [0], sjs: [0], lssc: [0], dssc: [0], mctd: [0], myo: [0] }, spec: '75% for lupus', says: 'A gate, not a diagnosis. 13 of 100 healthy adults pass it.', ask: 'When signs fit a connective tissue disease.', pattern: 'homogeneous' },
  { id: 'dsdna', l: 'dsDNA', in: { sle: [49] }, spec: '95% (depends on the assay)', says: 'Lupus, often with kidney disease. Can rise before a flare.', ask: 'After a positive ANA with lupus signs, then at visits with the same assay.', pattern: 'homogeneous' },
  { id: 'sm', l: 'Sm', in: { sle: [16] }, spec: 'about 99%', says: 'Close to proof of lupus, but only a minority has it.', ask: 'Once, when lupus is suspected.', pattern: 'coarse' },
  { id: 'rnp', l: 'U1-RNP', in: { sle: [18], mctd: [85, '71 to 100'], lssc: [0] }, spec: '84 to 100%', says: 'Alone and at high level: mixed connective tissue disease. Raynaud, puffy hands, muscle, lungs.', ask: 'With Raynaud and puffy fingers.', pattern: 'coarse' },
  { id: 'ro60', l: 'Ro60', in: { sle: [43], sjs: [0] }, spec: 'not checked', says: 'Dryness, sun rash, and heart block in about 2 of 100 babies.', ask: 'Dry mouth, sun rash, pregnancy plans, a baby with heart block. Also with a negative ANA.', pattern: 'fine' },
  { id: 'ro52', l: 'Ro52', in: { sle: [32], sjs: [0], lssc: [0], dssc: [0], myo: [0] }, spec: 'low', says: 'A companion in many diseases. Alone, think of myositis and lung disease.', ask: 'When the lab reports only “SS-A”: ask which one.', pattern: 'fine' },
  { id: 'la', l: 'La', in: { sle: [15], sjs: [0] }, spec: 'not checked', says: 'Travels with Ro60. Rarely alone.', ask: 'Together with Ro.', pattern: 'fine' },
  { id: 'histone', l: 'Histone', in: { dil: [95, 'more than 95'], sle: [14] }, spec: 'low', says: 'Expected in lupus from hydralazine or procainamide, but does not prove it.', ask: 'Rarely changes care. The drug list matters more.', pattern: 'homogeneous' },
  { id: 'scl', l: 'Scl-70', in: { dssc: [43, 'about 43 of all with systemic sclerosis'] }, spec: 'near 100% by ELISA; bead kits overcall', says: 'Diffuse skin and lung fibrosis.', ask: 'Raynaud with puffy or tight fingers.', pattern: 'nucleolar' },
  { id: 'cen', l: 'Centromere', in: { lssc: [0] }, spec: 'high', says: 'Limited skin, pulmonary arterial hypertension years later.', ask: 'Read straight off the HEp-2 slide.', pattern: 'centromere' },
  { id: 'rnap', l: 'RNA pol III', in: { dssc: [0] }, spec: 'high', says: 'Fast skin, renal crisis, and cancer near the onset.', ask: 'Diffuse skin, or new high blood pressure with tight skin.', pattern: 'coarse' },
  { id: 'jo1', l: 'Jo-1', in: { myo: [0] }, spec: 'high', says: 'Myositis, lung disease, arthritis, cracked fingertips.', ask: 'Weakness or lung fibrosis with arthritis, even if the ANA is negative.', pattern: 'cytoplasmic' },
  { id: 'pr3', l: 'PR3', in: { gpa: [79, '77 to 81'] }, spec: '98 to 99%', says: 'Nose, sinus, lung nodules, kidney.', ask: 'Kidney, lung, nerve, eye or destructive nose signs.', pattern: null },
  { id: 'mpo', l: 'MPO', in: { mpa: [80, '71 to 88'], gpa: [10, '9 to 12'] }, spec: '96 to 99%', says: 'Kidney, lung bleeding, lung fibrosis, nerves.', ask: 'As for PR3. Check the drug list.', pattern: null },
  { id: 'rf', l: 'RF', in: { ra: [69], sjs: [60, '60 or more'] }, spec: '85%', says: 'Joint disease, but also age, hepatitis C, endocarditis and cryoglobulins.', ask: 'Swollen joints. Not for pain alone.', pattern: null },
  { id: 'ccp', l: 'Anti-CCP', in: { ra: [67] }, spec: '95%', says: 'Rheumatoid arthritis that erodes more.', ask: 'Swollen small joints.', pattern: null },
];
export const abOf = (id: string) => ABS.find((a) => a.id === id) ?? ABS[0];
const STORY: [string, string, string][] = [
  ['A 24-year-old with a face rash after sun, mouth sores and protein in the urine. ANA 1:640. Which antibody would come closest to proof?', 'sm', 'Sm is rare but about 99% specific.'],
  ['A 52-year-old with Raynaud, fast tight skin to the upper arms and a sudden rise in blood pressure.', 'rnap', 'RNA polymerase III goes with renal crisis. Renal crisis is an emergency.'],
  ['A newborn has a heart rate of 58. The mother is well. Which antibody do you look for in her?', 'ro60', 'Ro crosses the placenta and can scar the conduction system. Many of these mothers have no symptoms yet.'],
  ['A 61-year-old with crusting in the nose, coughing blood and red cell casts.', 'pr3', 'This is the picture of granulomatosis with polyangiitis: PR3 in about 8 of 10.'],
  ['A 57-year-old with weak thighs, cracked fingertips and dry crackles at both lung bases. ANA negative.', 'jo1', 'Jo-1 sits in the cytoplasm, so the ANA can read negative.'],
  ['A 44-year-old with 8 weeks of swollen knuckles and wrists. Hepatitis C is known.', 'ccp', 'RF is positive in 40 to 76 of 100 people with hepatitis C. Anti-CCP is the test that still means something.'],
  ['A 66-year-old on hydralazine with fever, pleurisy and joint pain. dsDNA is negative. Which antibody is expected?', 'histone', 'More than 95 of 100 with lupus from hydralazine have it. Stopping the drug is the treatment.'],
  ['A 38-year-old with Raynaud for 10 years, short threads of skin on the fingers and red spots on the lips. Skin of the arms is soft.', 'cen', 'Limited systemic sclerosis: centromere, with yearly checks for lung pressure.'],
  ['A 29-year-old with Raynaud, puffy hands, mild weakness and a coarse speckled ANA of 1:2,560.', 'rnp', 'High U1-RNP with this mix is mixed connective tissue disease.'],
  ['A 70-year-old with numb feet, falling kidney function and blood in the lungs. PR3 is negative.', 'mpo', 'Microscopic polyangiitis: MPO in 71 to 88 of 100.'],
  ['A 16-year-old with known lupus: ankle swelling and foamy urine. Which antibody level do you compare with last year?', 'dsdna', 'dsDNA and complement can move with kidney flares. ANA does not.'],
  ['A 47-year-old with Raynaud, tight skin to the chest and new dry cough. CT shows fibrosis at the bases.', 'scl', 'Scl-70 goes with diffuse skin and lung fibrosis. Confirm a bead result by another method.'],
];
export function abCase(seed: number) {
  const R = rng(seed * 811 + 3); const [q, right, why] = STORY[(seed * 5) % STORY.length]; return { q, right, why, options: choices(R, ABS.map((a) => a.id).filter((i) => i !== 'ana' && !(right === 'ro60' && i === 'ro52') && !(right === 'ccp' && i === 'rf') && !(right === 'ro60' && i === 'la')), right, 4) };
}

/* ───────── complement ───────── */
export const LO3 = 80, LO4 = 15;
export type Zone = 'both' | 'c4' | 'c3' | 'ok';
export const zoneOf = (c3: number, c4: number): Zone => (c3 < LO3 ? (c4 < LO4 ? 'both' : 'c3') : c4 < LO4 ? 'c4' : 'ok');
export const ZONES: Record<Zone, { l: string; d: string; path: string }> = {
  both: { l: 'C3 and C4 low', d: 'Immune complexes use the classical path. Lupus first. Also endocarditis, severe urticarial vasculitis (check C1q).', path: 'classical path, from C1 down' },
  c4: { l: 'C4 low, C3 near normal', d: 'Mixed cryoglobulins, C1-inhibitor deficiency, or early lupus. A few healthy people carry fewer C4 genes.', path: 'the first steps only' },
  c3: { l: 'C3 low, C4 normal', d: 'The alternative path skips C4. After streptococcus it recovers in 6 to 8 weeks; if it lasts past 12, think of C3 glomerulopathy.', path: 'alternative path' },
  ok: { l: 'Both in range', d: 'Does not exclude use: inflammation raises both and can cover a loss. Compare with the person’s own earlier values.', path: 'no clear loss' },
};
export type Comp = 'lupus' | 'cryo' | 'hae' | 'strep' | 'c3g' | 'birth' | 'flare';
export const COMPN: Record<Comp, string> = { lupus: 'Lupus nephritis', cryo: 'Mixed cryoglobulins', hae: 'C1-inhibitor deficiency', strep: 'After streptococcus', c3g: 'C3 glomerulopathy', birth: 'Component missing from birth', flare: 'Inflammation, no use' };
export function compCase(seed: number) {
  const R = rng(seed * 379 + 13); const all: Comp[] = ['lupus', 'cryo', 'hae', 'strep', 'c3g', 'birth', 'flare']; const kind = all[(seed * 3 + 1) % 7];
  const G: Record<Comp, () => { c3: number; c4: number; ch50: string; who: string; why: string }> = {
    lupus: () => ({ c3: between(R, 32, 62), c4: between(R, 3, 9), ch50: 'low', who: `${between(R, 14, 34)}-year-old, face rash, swollen ankles, protein and red cells in the urine`, why: 'C3 and C4 fall together: the classical path is running on immune complexes. dsDNA and a kidney biopsy next.' }),
    cryo: () => ({ c3: between(R, 82, 105), c4: between(R, 2, 5), ch50: 'low', who: `${between(R, 48, 70)}-year-old, crops of purpura on the shins, numb feet, RF ${between(R, 180, 600)}`, why: 'Very low C4 with C3 almost spared and a high RF. Send the tube warm and test for hepatitis C.' }),
    hae: () => ({ c3: between(R, 95, 135), c4: between(R, 3, 9), ch50: 'low to normal', who: `${between(R, 9, 22)}-year-old, swollen lips and belly pain for 2 days at a time, never hives; the father has it too`, why: 'Without its brake C1 burns C4. Measure C1-inhibitor level and function. Antihistamines, steroids and epinephrine do not work well here.' }),
    strep: () => ({ c3: between(R, 18, 45), c4: between(R, 18, 30), ch50: 'low', who: `${between(R, 5, 11)}-year-old, cola-colored urine and puffy eyes, sore throat ${between(R, 10, 18)} days ago`, why: 'Alternative path: C3 low, C4 spared. Check that C3 is back within 6 to 8 weeks.' }),
    c3g: () => ({ c3: between(R, 14, 38), c4: between(R, 18, 32), ch50: 'low', who: `${between(R, 11, 28)}-year-old, blood and protein in the urine for 5 months, C3 still low at each visit`, why: 'Past 12 weeks this is no longer post-streptococcal disease. A kidney biopsy decides.' }),
    birth: () => ({ c3: between(R, 100, 135), c4: between(R, 20, 32), ch50: 'near zero', who: `${between(R, 7, 19)}-year-old, second meningococcal infection`, why: 'C3 and C4 are there, but the chain does not work: a late part (C5 to C9) is missing. Repeat once on a cold, fresh sample, then vaccinate and test the family.' }),
    flare: () => ({ c3: between(R, 150, 185), c4: between(R, 34, 46), ch50: 'high', who: `${between(R, 35, 66)}-year-old, swollen hands, CRP 5 mg/dL`, why: 'Complement proteins rise with CRP. High values mean inflammation, and they can hide use in lupus.' }),
  };
  const g = G[kind](); return { kind, ...g, options: choices(R, all.filter((k) => kind !== 'strep' || k !== 'c3g'), kind, 4) };
}

/* ───────── hand films ───────── */
export type FDx = 'ra' | 'psa' | 'eoa' | 'oa' | 'gout' | 'cppd' | 'ssc' | 'lupus';
export const FDXN: Record<FDx, string> = { ra: 'Rheumatoid arthritis', psa: 'Psoriatic arthritis', eoa: 'Erosive osteoarthritis', oa: 'Osteoarthritis', gout: 'Gout', cppd: 'CPPD arthropathy', ssc: 'Systemic sclerosis', lupus: 'Lupus' };
export type Sign = 'drift' | 'thin' | 'margin' | 'center' | 'punched' | 'tips' | 'spur' | 'fluff' | 'narrow' | 'line' | 'lump' | 'pulp';
export const SIGNS: { id: Sign; l: string; g: 'Alignment' | 'Bone' | 'Cartilage' | 'Soft tissue' }[] = [
  { id: 'drift', l: 'fingers drift or bend', g: 'Alignment' }, { id: 'thin', l: 'gray bone near joints', g: 'Bone' }, { id: 'margin', l: 'bites at the edge', g: 'Bone' }, { id: 'center', l: 'central collapse', g: 'Bone' }, { id: 'punched', l: 'bite with a lip', g: 'Bone' }, { id: 'tips', l: 'finger tips dissolve', g: 'Bone' }, { id: 'spur', l: 'spurs', g: 'Bone' }, { id: 'fluff', l: 'fluffy new bone', g: 'Bone' },
  { id: 'narrow', l: 'joint space lost', g: 'Cartilage' }, { id: 'line', l: 'calcium line', g: 'Cartilage' }, { id: 'lump', l: 'dense lump', g: 'Soft tissue' }, { id: 'pulp', l: 'calcium in the tips', g: 'Soft tissue' },
];
export interface FilmCase { dx: FDx; state: HandState; thin: number; tufts: number; calcs: number; who: string; signs: Sign[]; why: string }
export function signsOf(state: HandState, thin: number, tufts: number, calcs: number): Sign[] {
  const js = Object.values(state); const any = (f: (j: JointState) => boolean) => js.some(f);
  const t: Record<Sign, boolean> = { drift: any((j) => Math.abs(j.bend ?? 0) >= 10 || Math.abs(j.slip ?? 0) >= 0.3), thin: thin >= 0.4, margin: any((j) => (j.erosion ?? 0) >= 0.3), center: any((j) => (j.gull ?? 0) >= 0.3), punched: any((j) => (j.overhang ?? 0) >= 0.3), tips: tufts >= 0.4, spur: any((j) => (j.spur ?? 0) >= 0.3 || (j.gull ?? 0) >= 0.3), fluff: any((j) => (j.fluff ?? 0) >= 0.3), narrow: any((j) => (j.narrow ?? 0) >= 0.4), line: any((j) => (j.calc ?? 0) >= 0.4), lump: any((j) => (j.tophus ?? 0) >= 0.3), pulp: calcs >= 0.4 };
  return SIGNS.filter((s) => t[s.id]).map((s) => s.id);
}
export function filmCase(seed: number): FilmCase {
  const R = rng(seed * 271 + 19); const all: FDx[] = ['ra', 'psa', 'eoa', 'oa', 'gout', 'cppd', 'ssc', 'lupus']; const dx = all[(seed * 3 + 5) % 8]; const s: HandState = {}; const v = (lo: number, hi: number) => between(R, lo, hi, 2);
  let thin = 0, tufts = 0, calcs = 0, who = '', why = ''; const age = (a: number, b: number) => `${between(R, a, b)}-year-old`;
  const some = (ids: string[], n: number) => ids.map((id) => ({ id, k: R() })).sort((a, b) => a.k - b.k).slice(0, n).map((o) => o.id);
  if (dx === 'ra') { const drift = R() < 0.6; ['mcp2', 'mcp3', 'mcp4', 'mcp5'].forEach((id, i) => { s[id] = { erosion: i < 2 ? v(0.5, 0.95) : v(0.2, 0.7), narrow: v(0.5, 0.95), swell: v(0.3, 0.8), ...(drift ? { bend: v(12, 22) } : {}) }; }); some(['pip2', 'pip3', 'pip4', 'pip5'], 2).forEach((id) => { s[id] = { erosion: v(0.35, 0.7), narrow: v(0.4, 0.8), swell: v(0.3, 0.6) }; }); s.wrist = { erosion: v(0.5, 1), narrow: v(0.5, 1), swell: v(0.3, 0.8) }; thin = v(0.6, 1); who = `${age(34, 68)}, morning stiffness for 2 hours`; why = 'Knuckles and wrist, thin bone, bites at the edge, even space loss and no new bone. The end joints are clean.'; }
  if (dx === 'psa') { some(['dip2', 'dip3', 'dip4', 'pip3', 'pip4'], 3).forEach((id, i) => { s[id] = i === 0 && R() < 0.45 ? { pencil: v(0.6, 0.95), fluff: v(0.6, 1), erosion: 0.4, narrow: 0.5 } : { erosion: v(0.45, 0.8), fluff: v(0.7, 1), narrow: v(0.4, 0.8), swell: v(0.4, 0.8) }; }); who = `${age(24, 58)}, pitted nails, one sausage finger`; why = 'It destroys and builds: bites at the edge with fluffy new bone beside them, in end or middle joints, scattered, with normal bone density.'; }
  if (dx === 'eoa') { some(['dip2', 'dip3', 'dip4', 'dip5', 'pip2', 'pip3'], 4).forEach((id) => { s[id] = { gull: v(0.55, 1), narrow: v(0.6, 0.95) }; }); who = `${age(52, 74)}, sudden swelling of the end finger joints`; why = 'The bite is in the middle of the joint with spurs at both sides: the gull wing. Knuckles are spared.'; }
  if (dx === 'oa') { ['dip2', 'dip3', 'dip4'].forEach((id) => { s[id] = { spur: v(0.5, 1), narrow: v(0.5, 0.85) }; }); some(['dip5', 'pip2', 'pip3', 'pip4', 'ip1'], 2).forEach((id) => { s[id] = { spur: v(0.4, 0.8), narrow: v(0.42, 0.7) }; }); who = `${age(56, 82)}, hard knobs, stiff for 10 minutes`; why = 'Spurs and lost space in end and middle joints. Nothing is bitten and nothing is fluffy.'; }
  if (dx === 'gout') { some(['mcp2', 'pip2', 'dip3', 'pip4', 'mcp5', 'ip1'], 2 + Math.round(R())).forEach((id) => { s[id] = { overhang: v(0.5, 1), tophus: v(0.45, 0.95), narrow: v(0, 0.2) }; }); who = `${age(48, 78)}, attacks for 15 years, chalky lumps`; why = 'Punched-out bites beside the joint with a lip, a dense lump over them, and the joint space kept.'; }
  if (dx === 'cppd') { ['mcp2', 'mcp3'].forEach((id) => { s[id] = { narrow: v(0.55, 0.85), spur: v(0.5, 0.9), calc: v(0, 0.7) }; }); s.wrist = { calc: v(0.7, 1), narrow: v(0.3, 0.6) }; who = `${age(60, 86)}, sore knuckles, wrist attacks`; why = 'Wear in the wrong place: knuckles 2 and 3 with hooks, and a calcium line in the wrist triangle. Under age 60 ask for iron studies.'; }
  if (dx === 'ssc') { tufts = v(0.6, 1); calcs = v(0.6, 1); who = `${age(36, 66)}, blue fingers in the cold, tight skin`; why = 'The tips dissolve and calcium sits in the pulp. The joints themselves are nearly clean.'; }
  if (dx === 'lupus') { ['mcp2', 'mcp3', 'mcp4', 'mcp5'].forEach((id) => { s[id] = { bend: v(13, 22), slip: v(0.1, 0.35) }; }); some(['pip2', 'pip3', 'pip4', 'pip5'], 2).forEach((id) => { s[id] = { bend: -v(14, 24) }; }); who = `${age(19, 48)}, sun rash, fingers that can be pushed straight`; why = 'The fingers drift, yet no bone is bitten and no space is lost: loose ligaments, not erosion.'; }
  return { dx, state: s, thin, tufts, calcs, who, signs: signsOf(s, thin, tufts, calcs), why };
}
export interface Lab { swell: number; narrow: number; margin: number; fluff: number; spur: number; center: number; lip: number; pencil: number; calc: number }
export const LAB0: Lab = { swell: 0, narrow: 0, margin: 0, fluff: 0, spur: 0, center: 0, lip: 0, pencil: 0, calc: 0 };
export const labJoint = (l: Lab): JointState => ({ swell: l.swell, narrow: l.narrow, erosion: l.margin, fluff: l.fluff, spur: l.spur, gull: l.center, overhang: l.lip, tophus: l.lip * 0.9, pencil: l.pencil, calc: l.calc });
export type LabDx = 'normal' | 'swollen' | 'early' | 'ra' | 'raoa' | 'psa' | 'eoa' | 'oa' | 'gout' | 'cppd';
export const LABN: Record<LabDx, [string, string]> = {
  normal: ['A normal joint', 'Smooth edges, full space. Remember that a film stays like this for months while the lining is already inflamed.'],
  swollen: ['Soft tissue swelling only', 'Any arthritis can look like this at first. Ultrasound shows what the swelling is made of.'],
  early: ['Even space loss, no bite yet', 'Inflammation dissolves cartilage evenly on both sides. Look at the lining, and repeat the film within a year.'],
  ra: ['Rheumatoid pattern', 'Bites at the bare edge and no new bone. Pannus enters where cartilage does not cover the bone.'],
  raoa: ['Edge bites plus spurs', 'Old rheumatoid damage with wear on top, or psoriatic arthritis. Look for fluffy bone, the nails and the other joints.'],
  psa: ['Psoriatic pattern', 'It destroys and builds in one joint. The end stage is a pencil in a cup.'],
  eoa: ['Erosive osteoarthritis', 'The center caves in while spurs grow at the sides: a gull wing.'],
  oa: ['Osteoarthritis', 'Spurs, with space lost where the load is. No bites.'],
  gout: ['Gout', 'Urate piles up beside the joint, digs a bite and lifts a lip of bone. Cartilage is spared until late.'],
  cppd: ['Calcium pyrophosphate', 'A white line in the cartilage. With hooks at knuckles 2 and 3, add iron studies.'],
};
/** which pattern does this joint show? Ordered rules, most specific first. */
export function labDx(l: Lab): LabDx {
  if (l.pencil >= 0.4) return 'psa'; if (l.center >= 0.35) return 'eoa'; if (l.lip >= 0.3) return 'gout';
  if (l.margin >= 0.25) return l.fluff >= 0.25 ? 'psa' : l.spur >= 0.3 ? 'raoa' : 'ra';
  if (l.calc >= 0.35) return 'cppd'; if (l.fluff >= 0.25) return 'psa'; if (l.spur >= 0.25) return 'oa'; if (l.narrow >= 0.35) return 'early'; if (l.swell >= 0.25) return 'swollen'; return 'normal';
}
export const GOALS: LabDx[] = ['gout', 'ra', 'eoa', 'psa', 'cppd', 'oa'];

/* ───────── which picture ───────── */
export type Mod = 'film' | 'us' | 'mri' | 'ct' | 'dect' | 'scan' | 'pet';
export const MODS: Record<Mod, { l: string; dose: number; doseText: string; sees: Record<'cortex' | 'marrow' | 'cartilage' | 'lining' | 'fluid' | 'crystal', number>; best: string; blind: string }> = {
  film: { l: 'Film', dose: 0.001, doseText: 'under 0.001 mSv for a hand or foot; 1.4 for a lumbar spine', sees: { cortex: 1, marrow: 0.15, cartilage: 0.35, lining: 0.1, fluid: 0.15, crystal: 0.45 }, best: 'Damage, alignment, calcium, and the record from year to year.', blind: 'Lining, marrow and the first months of disease.' },
  us: { l: 'Ultrasound', dose: 0, doseText: 'none', sees: { cortex: 0.75, marrow: 0, cartilage: 0.7, lining: 1, fluid: 1, crystal: 0.85 }, best: 'Lining, fluid, tendons, arteries near the skin, urate on cartilage, and guiding a needle.', blind: 'Inside bone and behind it. Depends on the hands that hold it.' },
  mri: { l: 'MRI', dose: 0, doseText: 'none', sees: { cortex: 0.6, marrow: 1, cartilage: 0.95, lining: 1, fluid: 1, crystal: 0.1 }, best: 'Marrow, lining, cartilage, cord. Spine, sacroiliac joints, jaw, deep hip, bone infection.', blind: 'Small calcium and crystals. Small children may need sedation.' },
  ct: { l: 'CT', dose: 8.8, doseText: '8.8 mSv for the spine', sees: { cortex: 1, marrow: 0.3, cartilage: 0.1, lining: 0.1, fluid: 0.25, crystal: 0.7 }, best: 'Fine bone: breaks, fused spines, calcium around the dens.', blind: 'Lining and marrow edema.' },
  dect: { l: 'Dual-energy CT', dose: -1, doseText: 'low for a hand or foot, since only the limb is exposed (no checked figure)', sees: { cortex: 1, marrow: 0.35, cartilage: 0.1, lining: 0.05, fluid: 0.2, crystal: 1 }, best: 'Urate in gout that has lasted 2 years or more.', blind: 'First attacks (finds about 36 of 100), and inflammation.' },
  scan: { l: 'Bone scan', dose: 6.3, doseText: '6.3 mSv', sees: { cortex: 0.35, marrow: 0.5, cartilage: 0, lining: 0.25, fluid: 0, crystal: 0 }, best: 'Many bones at once when MRI is not possible.', blind: 'Which disease it is. Growth plates always light up in children.' },
  pet: { l: 'PET with CT', dose: 22.7, doseText: '22.7 mSv for the whole body', sees: { cortex: 0.3, marrow: 0.45, cartilage: 0, lining: 0.7, fluid: 0, crystal: 0 }, best: 'Large artery walls, hidden cancer or infection behind fever.', blind: 'Small detail. A high dose for a question that a probe could answer.' },
};
export const ASKS: { q: string; right: Mod; near: Mod[]; why: string }[] = [
  { q: 'A 38-year-old with 7 weeks of swollen knuckles. You want a baseline for damage.', right: 'film', near: ['mri', 'ct', 'scan'], why: 'Films of hands and feet: cheap, whole hand, comparable for 20 years. A normal one does not rule out arthritis.' },
  { q: 'Same person, different question: are these puffy knuckles really synovitis?', right: 'us', near: ['film', 'ct', 'dect'], why: 'Against MRI, ultrasound finds 70 of 100 inflamed finger joints and hands-on examination 40.' },
  { q: 'A 14-year-old boy with 5 months of buttock pain that wakes him. Uncle with a stiff spine.', right: 'mri', near: ['film', 'scan', 'ct'], why: 'In children MRI comes first: films of growing sacroiliac joints are hard to read and add dose to the pelvis. No contrast is needed.' },
  { q: 'A 49-year-old with a first hot big toe, 2 days. Uric acid 6.9. The needle is not possible today.', right: 'us', near: ['dect', 'film', 'mri'], why: 'Early disease holds little urate: DECT finds about 36 of 100 first attacks. Ultrasound can show the coat on the cartilage and fluid to tap tomorrow.' },
  { q: 'A 66-year-old, 9 years of toe and ankle attacks, no lump to sample, dry taps twice.', right: 'dect', near: ['us', 'mri', 'scan'], why: 'After 2 years of disease DECT finds 93 of 100. It can stand in for the needle when infection is not in question.' },
  { q: 'A 4-year-old, fever, will not walk, hip held bent.', right: 'us', near: ['ct', 'scan', 'film'], why: 'Is there fluid, and where to put the needle? Trained emergency doctors find 90 of 100 effusions. Fluid with fever and a high CRP is tapped now.' },
  { q: 'A 70-year-old with a fused spine fell from a chair. New neck pain, films “unchanged”.', right: 'ct', near: ['film', 'us', 'scan'], why: 'A fused spine snaps like a long bone and films miss it. CT of the whole spine, collar in the position he holds.' },
  { q: 'An 81-year-old with fever and sudden neck pain, cannot turn the head. Known knee calcium.', right: 'ct', near: ['film', 'us', 'dect'], why: 'Calcium around the dens (crowned dens) shows on CT. Exclude meningitis first if the picture allows it.' },
  { q: 'A 9-year-old with JIA. Quiet knees. The chin has moved to one side.', right: 'mri', near: ['film', 'us', 'ct'], why: 'The jaw joint is inflamed without pain. MRI with contrast finds about 2.5 times what examination finds.' },
  { q: 'A 73-year-old with a new temple headache and jaw pain on chewing. The probe is at hand.', right: 'us', near: ['pet', 'mri', 'ct'], why: 'Look for the halo in temporal and armpit arteries within days of the first steroid dose. Never delay the steroid.' },
  { q: 'A 12-year-old with 10 days of fever and pain above the knee, not in the joint. CRP 9 mg/dL.', right: 'mri', near: ['scan', 'film', 'ct'], why: 'Bone infection shows in marrow long before a film changes, and MRI finds the abscess that needs a surgeon.' },
  { q: 'A 69-year-old, 6 weeks of fever and weight loss, CRP 12, normal temples on ultrasound, arm pressures differ.', right: 'pet', near: ['film', 'us', 'scan'], why: 'The aorta and its branches are out of reach for the probe. PET shows inflamed walls, and hidden cancer or infection. The dose is accepted at 69; at 19 choose MRI.' },
];
export function askCase(seed: number) { const R = rng(seed * 449 + 23); const a = ASKS[(seed * 5 + 3) % ASKS.length]; return { ...a, options: choices(R, [...a.near, a.right], a.right, 4) }; }

/* ───────── ultrasound ───────── */
export type Grade = 0 | 1 | 2 | 3;
/** Doppler grade from the share of thickened lining that is colored */
export const ppg = (share: number): Grade => (share <= 0 ? 0 : share < 9 ? 1 : share <= 50 ? 2 : 3);
export interface Knee { fluid: number; lining: number; flow: number }
/** what the screen shows under probe pressure: fluid slides away and flow is choked, lining stays */
export const pressed = (k: Knee, press: number): Knee => { const p = clamp(press, 0, 100) / 100; return { fluid: k.fluid * (1 - 0.85 * p), lining: k.lining, flow: k.lining < 8 ? 0 : k.flow * Math.max(0, 1 - 1.35 * p) }; };
export function kneeCase(seed: number) {
  const R = rng(seed * 673 + 29); const g = ((seed * 3 + 2) % 4) as Grade; const flow = g === 0 ? 0 : g === 1 ? between(R, 3, 7) : g === 2 ? between(R, 20, 42) : between(R, 62, 85);
  return { k: { fluid: between(R, 10, 90), lining: g === 0 ? pick(R, [0, 0, 35]) : between(R, 45, 90), flow }, grade: g, press: R() < 0.5 ? between(R, 72, 85) : 0, who: pick(R, ['a 6-year-old, stiff each morning', 'a 44-year-old with swollen hands too', 'a 67-year-old after a long walk', 'a 31-year-old with psoriasis', 'a 12-year-old after a fall']) };
}

export const TESTS: SelfTest[] = [
  ['CRP 160 after two half-lives', crpAfter(160, 38), 40, 1e-9],
  ['hours for CRP to fall from 100 to 10 mg/L: 19 x log2(10)', hoursTo(100, 10), 63.12, 0.01],
  ['ESR limit, woman of 78', esrLimit(78, 'f'), 44, 0],
  ['ESR limit, man of 60', esrLimit(60, 'm'), 30, 0],
  ['ANA 1:80 at 1 in 100: positive value 0.978 / (0.978 + 99 x 0.253)', tally(100, 0.01, 0.978, 0.747).ppv, 0.0376, 0.0002],
  ['ANA 1:80 at 30 in 100', tally(100, 0.3, 0.978, 0.747).ppv, 0.6236, 0.0005],
  ['titer steps: 1:1,280 is 5 doublings from 1:40', stepsOf(1280), 5, 0],
  ['titer after 6 doublings', titerOf(6), 2560, 0],
  ['MAS: ferritin 8,900, platelets 176, AST 212, fibrinogen 180, triglycerides 140', mas({ ferritin: 8900, plt: 176, ast: 212, tg: 140, fib: 180 }).n, 3, 0],
  ['Doppler share 51 of 100 is grade 3', ppg(51), 3, 0],
];
