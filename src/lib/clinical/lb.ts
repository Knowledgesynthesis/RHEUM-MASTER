import type { SelfTest } from './types';
import { rng } from '../skin';
import { clamp, normals } from '../longrun';

// Lupus nephritis, antiphospholipid syndrome, lupus in children and newborns: math and generators, no React.

const pick = <T,>(R: () => number, a: readonly T[]) => a[Math.min(a.length - 1, Math.floor(R() * a.length))];
const r1 = (v: number) => Math.round(v * 10) / 10;
export const r2 = (v: number) => Math.round(v * 100) / 100;

/* ── urine ── */
/** Protein-creatinine ratio in g/g from two values in mg/dL. */
export const upcr = (protein: number, creat: number) => (creat > 0 ? protein / creat : 0);
/** One cup of urine: grams a day of protein and creatinine, liters a day. Returns mg/dL. */
export function cup(proteinG: number, creatG: number, liters: number) {
  const dl = Math.max(0.1, liters) * 10; return { p: (proteinG * 1000) / dl, c: (creatG * 1000) / dl };
}
export const STRIP: [number, string][] = [[1000, '4+'], [300, '3+'], [100, '2+'], [30, '1+'], [15, 'trace']];
export const strip = (mgdl: number) => STRIP.find(([v]) => mgdl >= v)?.[1] ?? 'negative';
export type AgeBand = 'infant' | 'child' | 'adult';
export function readUpcr(v: number, age: AgeBand): 'normal' | 'raised' | 'biopsy' | 'nephrotic' {
  if (v > (age === 'adult' ? 3.5 : 2)) return 'nephrotic';
  if (v > 0.5) return 'biopsy';
  return v <= (age === 'infant' ? 0.5 : 0.2) ? 'normal' : 'raised';
}

/* ── biopsy ── */
export type LnClass = 'I' | 'II' | 'III' | 'IV' | 'V' | 'VI' | 'IV+V';
export const LN_CLASSES: LnClass[] = ['I', 'II', 'III', 'IV', 'V', 'VI', 'IV+V'];
export type Glom = 'ok' | 'fire' | 'scar';
/** Share of glomeruli hit decides III, IV and VI. */
export function classOf(g: Glom[], subepi: boolean, mesangial: boolean): LnClass {
  const n = Math.max(1, g.length), hit = g.filter((x) => x !== 'ok').length / n, scar = g.filter((x) => x === 'scar').length / n;
  if (scar >= 0.9) return 'VI';
  if (hit >= 0.5) return subepi ? 'IV+V' : 'IV';
  if (hit > 0) return 'III';
  return subepi ? 'V' : mesangial ? 'II' : 'I';
}
export interface Biopsy { cls: LnClass; gloms: Glom[]; crescent: boolean; upcr: number; seed: number }
export function biopsy(seed: number, want?: LnClass): Biopsy {
  const R = rng(seed * 31 + 7); const cls = want ?? pick(R, LN_CLASSES); const n = 12 + Math.floor(R() * 9);
  const frac = cls === 'III' ? 0.12 + R() * 0.28 : cls === 'IV' || cls === 'IV+V' ? 0.58 + R() * 0.37 : cls === 'VI' ? 0.94 : 0;
  const hit = cls === 'III' ? clamp(Math.round(frac * n), 1, Math.ceil(n / 2) - 1) : cls === 'VI' ? Math.ceil(0.9 * n) : frac ? clamp(Math.round(frac * n), Math.ceil(n / 2), n) : 0;
  const order = Array.from({ length: n }, (_, i) => [R(), i] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  const gloms: Glom[] = Array.from({ length: n }, () => 'ok');
  order.slice(0, hit).forEach((i, k) => { gloms[i] = cls === 'VI' ? 'scar' : k % 5 === 4 ? 'scar' : 'fire'; });
  const u = { I: 0.1 + R() * 0.2, II: 0.2 + R() * 0.6, III: 0.7 + R() * 1.4, IV: 1.5 + R() * 3.5, V: 2.4 + R() * 4, VI: 0.8 + R() * 1.6, 'IV+V': 3 + R() * 4 }[cls];
  return { cls, gloms, crescent: (cls === 'IV' || cls === 'IV+V') && R() > 0.45, upcr: r1(u), seed };
}
/** Modified NIH activity (0 to 24): necrosis and cell crescents count double. Each item 0 to 3. */
export const activity = (i: { endo: number; neut: number; nec: number; wire: number; cres: number; inter: number }) => i.endo + i.neut + 2 * i.nec + i.wire + 2 * i.cres + i.inter;

/* ── response road ── */
export type RoadKind = 'good' | 'slow' | 'missed' | 'fail' | 'scar' | 'crash';
export const ROAD: Record<RoadKind, { end: number; half: number; name: string; act: 'stay' | 'talk' | 'biopsy' | 'change' }> = {
  good: { end: 0.09, half: 2.6, name: 'on the road', act: 'stay' },
  slow: { end: 0.16, half: 4.3, name: 'slow, still on the road', act: 'stay' },
  missed: { end: 0.78, half: 3, name: 'tablets missed', act: 'talk' },
  fail: { end: 0.82, half: 4, name: 'no response', act: 'change' },
  scar: { end: 0.45, half: 2, name: 'a plateau', act: 'biopsy' },
  crash: { end: 0.9, half: 3, name: 'function falling fast', act: 'change' },
};
export interface Road { kind: RoadKind; base: number; pts: [number, number][]; gfr: [number, number][]; taken: number; see: number; dna: 'high' | 'normal' }
export const roadAt = (k: RoadKind, base: number, t: number) => base * (ROAD[k].end + (1 - ROAD[k].end) * Math.pow(0.5, Math.max(0, t) / ROAD[k].half));
export function road(seed: number, want?: RoadKind): Road {
  const R = rng(seed * 17 + 3), N = normals(seed + 40); const kind = want ?? pick(R, Object.keys(ROAD) as RoadKind[]);
  const base = r1((kind === 'slow' ? 3.6 : 1.8) + R() * 2.6); const see = kind === 'crash' ? 3 : kind === 'scar' ? 12 : 6;
  const ts = [0, 1, 2, 3, 4, 5, 6, 8, 10, 12].filter((t) => t <= see);
  const pts = ts.map((t) => [t, r2(Math.max(0.05, roadAt(kind, base, t) * (1 + (t === 0 || t === see ? 0 : 0.07) * clamp(N(), -2, 2))))] as [number, number]);
  const g0 = Math.round(62 + R() * 45), slope = kind === 'crash' ? -9 : kind === 'scar' ? -0.7 : 0.4;
  return { kind, base, pts, gfr: ts.map((t) => [t, Math.round(clamp(g0 + slope * t + N() * 1.2, 12, 125))]), taken: kind === 'missed' ? Math.round(45 + R() * 20) : Math.round(88 + R() * 11), see, dna: kind === 'scar' ? 'normal' : 'high' };
}
/** EULAR 2025 marks: the share of the first value allowed at 3 and 6 months, and 0.7 g/g at 12. */
export const goalAt = (base: number, m: number) => (m >= 12 ? 0.7 : m >= 6 ? base * 0.5 : m >= 3 ? base * 0.75 : base);
export const fall = (base: number, v: number) => (base > 0 ? Math.round((1 - v / base) * 100) : 0);
export const onRoad = (base: number, v: number, m: number) => v <= goalAt(base, m) + 1e-9;

/* ── first treatment ── */
export interface LnIn { cls: 'II' | 'III/IV' | 'V' | 'IV+V'; upcr: number; gfr: number; bp: boolean; extra: boolean; scar: boolean; child: boolean; baby: boolean }
export type Fit = 'best' | 'ok' | 'no';
export interface Plan { id: 'cni' | 'bel' | 'obi' | 'cyc'; name: string; dose: string; fit: Fit; why: string[]; crr?: [number, number]; trial?: string }
export function lnPlans(i: LnIn): { need: boolean; plans: Plan[] } {
  const need = i.cls === 'III/IV' || i.cls === 'IV+V' || (i.cls === 'V' && i.upcr >= 1);
  const cniNo: string[] = [], pro: string[] = [], bel: string[] = [], obi: string[] = [];
  if (i.gfr <= 45) cniNo.push('eGFR 45 or less'); if (i.bp) cniNo.push('pressure over 165/105'); if (i.scar) cniNo.push('much scar');
  if (i.upcr >= 3) pro.push('protein 3 g/g or more: the CNI acts fastest on the leak'); if (i.cls === 'V' || i.cls === 'IV+V') pro.push('membranous part: the CNI seals the podocyte');
  if (i.extra) bel.push('joints, skin or blood are active too'); if (cniNo.length) bel.push(`a CNI does not fit (${cniNo.join(', ')})`);
  if (i.child) bel.push('approved from age 5');
  const cniFit: Fit = cniNo.length ? 'no' : pro.length && !(i.extra && i.upcr < 3 && i.cls !== 'V') ? 'best' : 'ok';
  const belFit: Fit = i.cls === 'V' ? 'ok' : bel.length && !(cniFit === 'best' && !i.extra) ? 'best' : cniFit === 'best' ? 'ok' : 'best';
  obi.push(i.child ? 'not approved for lupus under 18' : 'EULAR 2025 names it beside the others; the ACR text of 2024 is older than its approval'); obi.push('hepatitis B test first; more serious infections in the trial');
  return { need, plans: [
    { id: 'cni', name: 'Calcineurin inhibitor', dose: i.child ? 'tacrolimus by level with a kidney specialist (voclosporin is for adults only)' : 'voclosporin 23.7 mg twice a day, or tacrolimus 0.05 to 0.1 mg/kg a day to a trough of 4 to 6 ng/mL', fit: cniFit, why: cniNo.length ? cniNo : pro.length ? pro : ['fits, no special reason for it'], crr: [41, 23], trial: 'AURORA 1, 52 weeks' },
    { id: 'bel', name: 'Belimumab', dose: 'IV 10 mg/kg every 2 weeks three times, then every 4 weeks; under the skin doses by weight', fit: belFit, why: bel.length ? bel : ['fits, no special reason for it'], crr: [30, 20], trial: 'BLISS-LN, 104 weeks' },
    { id: 'obi', name: 'Obinutuzumab', dose: i.child ? 'no approved dose' : '1,000 mg at weeks 0, 2, 24, 26, then every 6 months', fit: i.child ? 'no' : 'ok', why: obi, crr: [46, 33], trial: 'REGENCY, 76 weeks' },
    { id: 'cyc', name: 'Cyclophosphamide instead of mycophenolate', dose: '500 mg IV every 2 weeks, 6 doses, with belimumab', fit: i.cls === 'V' ? 'no' : 'ok', why: i.baby ? ['harms eggs and sperm less at this low total (3 g) than older plans; still protect fertility'] : ['useful when tablets do not work out: every dose is seen'] },
  ] };
}

/* ── mixing bench ── */
export type Plasma = 'normal' | 'f8' | 'f12' | 'inhib' | 'la' | 'heparin';
export const PLASMA: Record<Plasma, { name: string; base: [number, number]; mix: [number, number]; warm: [number, number]; lipid: [number, number]; bleeds: string }> = {
  normal: { name: 'Nothing wrong', base: [28, 33], mix: [28, 32], warm: [29, 33], lipid: [27, 32], bleeds: 'no' },
  f8: { name: 'Factor VIII or IX is missing', base: [62, 88], mix: [30, 34], warm: [31, 35], lipid: [60, 85], bleeds: 'joints and muscles' },
  f12: { name: 'Factor XII is missing', base: [90, 125], mix: [30, 34], warm: [31, 35], lipid: [88, 122], bleeds: 'never' },
  inhib: { name: 'Factor VIII inhibitor', base: [72, 98], mix: [33, 38], warm: [66, 84], lipid: [70, 95], bleeds: 'big bruises, new in an adult' },
  la: { name: 'Lupus anticoagulant', base: [48, 66], mix: [46, 60], warm: [47, 61], lipid: [31, 36], bleeds: 'no' },
  heparin: { name: 'Heparin in the tube', base: [70, 110], mix: [52, 70], warm: [52, 70], lipid: [66, 104], bleeds: 'no' },
};
export type Step = 'base' | 'mix' | 'warm' | 'lipid';
export interface Tubes { kind: Plasma; t: Record<Step, number>; story: string }
const STORIES: Record<Plasma, string[]> = {
  normal: ['A healthy woman of 40 before gallbladder surgery.'],
  f8: ['A boy of 2 with a swollen knee after a small fall.', 'A boy of 14 months who bruises where he is held.'],
  f12: ['A man of 55 before hip surgery. Two operations before without bleeding.', 'A girl of 10 before tooth surgery. No bleeding ever.'],
  inhib: ['A man of 74 with a bruise from armpit to hip. He never bled before.', 'A woman of 31, four months after birth, with large new bruises.'],
  la: ['A girl of 6 before tonsil surgery, after a cold.', 'A woman of 33 with a clot in the left leg.', 'A man of 41 with a stroke, before any drug.'],
  heparin: ['A man of 66 in intensive care. The sample came from a flushed line.', 'A newborn; blood was drawn from the arterial catheter.'],
};
export function tubes(seed: number, want?: Plasma): Tubes {
  const R = rng(seed * 13 + 5); const kind = want ?? pick(R, Object.keys(PLASMA) as Plasma[]); const p = PLASMA[kind]; const at = ([a, b]: [number, number]) => Math.round(a + R() * (b - a));
  return { kind, t: { base: at(p.base), mix: at(p.mix), warm: at(p.warm), lipid: at(p.lipid) }, story: pick(R, STORIES[kind]) };
}
/** Teaching cut: over 40 seconds stays long. */
export const LONG = 40;
export function readTubes(t: Record<Step, number>): Plasma {
  if (t.base <= LONG) return 'normal';
  if (t.lipid <= LONG) return 'la';
  if (t.mix > LONG) return 'heparin';
  return t.warm > LONG ? 'inhib' : 'f8';
}

/* ── APS points 2023 ── */
export interface ApsIn {
  vte: 'no' | 'risk' | 'yes'; art: 'no' | 'risk' | 'yes'; micro: 'no' | 'sus' | 'est'; ob: 'no' | 'loss' | 'one' | 'both'; valve: 'no' | 'thick' | 'veg'; plt: boolean;
  la: 'no' | 'once' | 'lasting'; igg: 'no' | 'mod' | 'high' | 'both'; igm: boolean; near: boolean;
}
export const APS0: ApsIn = { vte: 'no', art: 'no', micro: 'no', ob: 'no', valve: 'no', plt: false, la: 'no', igg: 'no', igm: false, near: true };
export function apsPoints(i: ApsIn) {
  const clin = { vte: { no: 0, risk: 1, yes: 3 }[i.vte], art: { no: 0, risk: 2, yes: 4 }[i.art], micro: { no: 0, sus: 2, est: 5 }[i.micro], ob: { no: 0, loss: 1, one: 3, both: 4 }[i.ob], valve: { no: 0, thick: 2, veg: 4 }[i.valve], plt: i.plt ? 2 : 0 };
  const labs = { la: { no: 0, once: 1, lasting: 5 }[i.la], elisa: Math.max({ no: 0, mod: 4, high: 5, both: 7 }[i.igg], i.igm ? 1 : 0) };
  const c = Object.values(clin).reduce((a, b) => a + b, 0), l = labs.la + labs.elisa;
  return { clin, labs, c, l, entry: i.near && c > 0 && l > 0, yes: i.near && c >= 3 && l >= 3 };
}

/* ── clot odds ── */
export type Prof = 'mixed' | 'triple' | 'after';
/** Share of 100 people with a clot by year t (0 to 10). Constant yearly risk through the published points. */
export function clotShare(p: Prof, t: number, hr = 1) {
  const y = clamp(t, 0, 10); let h: number;
  if (p === 'mixed') h = (79 / 3469) * y;
  else if (p === 'triple') h = (-Math.log(1 - 0.371) / 10) * y;
  else { const k: [number, number][] = [[0, 0], [1, 0.122], [5, 0.261], [10, 0.442]].map(([a, b]) => [a, -Math.log(1 - b)]); const j = Math.max(1, k.findIndex(([a]) => y <= a)); const [a, b] = [k[j - 1], k[j]]; h = a[1] + ((y - a[0]) / (b[0] - a[0])) * (b[1] - a[1]); }
  return (1 - Math.exp(-h * hr)) * 100;
}

/* ── drug after the event ── */
export type Rx = 'w23' | 'w34' | 'asa' | 'hepP' | 'hepF' | 'doac';
export const RX: Record<Rx, string> = { w23: 'Warfarin, INR 2 to 3', w34: 'Warfarin 2 to 3 plus aspirin, or INR 3 to 4', asa: 'Aspirin alone', hepP: 'Aspirin + low-dose heparin', hepF: 'Aspirin + full-dose heparin', doac: 'A direct anticoagulant' };
export interface ApsPt { story: string; best: Rx; why: string; inr: [number, number] | null; not: string }
export const APS_PTS: ApsPt[] = [
  { story: 'Man, 44. First clot in the thigh without a cause. All three tests positive, twice.', best: 'w23', inr: [2, 3], why: 'First vein clot: INR 2 to 3, no end date. Aiming higher brought no gain (6 of 56 clotted again at 3.1 to 4, 2 of 58 at 2 to 3).', not: 'Rivaroxaban failed in this very group: 7 of 59 clotted, 0 of 61 on warfarin.' },
  { story: 'Woman, 36. Stroke, no other vessel risks. All three tests positive at 14 weeks. Not pregnant.', best: 'w34', inr: [2, 4], why: 'Arterial event: EULAR allows INR 2 to 3, 3 to 4, or 2 to 3 with aspirin. Bleeding risk decides.', not: 'Direct anticoagulants made arterial clots five times as likely.' },
  { story: 'Woman, 29. Lupus with lasting lupus anticoagulant. Never a clot. Not pregnant.', best: 'asa', inr: null, why: 'High-risk carrier with lupus: aspirin 75 to 100 mg beside hydroxychloroquine.', not: 'Full anticoagulation is for people who had a clot.' },
  { story: 'Woman, 32, 6 weeks pregnant. Lost a fetus at 18 weeks. Lupus anticoagulant twice. Never a clot.', best: 'hepP', inr: null, why: 'Obstetric APS: aspirin and preventive heparin, heparin until 6 to 12 weeks after birth.', not: 'Warfarin harms the fetus early; full dose is for women who had a clot.' },
  { story: 'Woman, 30, 5 weeks pregnant, on warfarin since a clot in the leg. Two tests positive.', best: 'hepF', inr: null, why: 'She had a clot: full-dose heparin with aspirin, changed from warfarin before week 6.', not: 'The preventive dose is too little for her.' },
  { story: 'Boy, 14. Clot in the calf after a long flight. Three tests positive at 13 weeks.', best: 'w23', inr: [2, 3], why: 'Lasting high-risk antibodies and a clot: long-term anticoagulation in children too, usually warfarin at 2 to 3.', not: 'Easier tablets are tempting at 14. The labels advise against them for triple positive people.' },
  { story: 'Man, 58. Second stroke with INR readings of 2.4, 2.6 and 2.5. Takes every tablet.', best: 'w34', inr: [3, 4], why: 'Clot despite a true INR: look for other causes, then aim for 3 to 4, add aspirin, or change to heparin injections.', not: 'Staying the same after failure at a good INR is not enough.' },
  { story: 'Woman, 51. Anticardiolipin IgM 32 units once, after pneumonia. Clot in the leg after a knee replacement. Second test negative.', best: 'doac', inr: null, why: 'No APS: the antibody did not last and the clot had a cause. Usual treatment, for a set time.', not: 'Lifelong warfarin would come from one passing test.' },
];
export const apsPt = (seed: number) => APS_PTS[Math.floor(Math.abs(seed)) % APS_PTS.length];

/* ── childhood ── */
/** Body surface (Mosteller), m². */
export const bsa = (cm: number, kg: number) => Math.sqrt((Math.max(1, cm) * Math.max(1, kg)) / 3600);
export function csleDose(kg: number, cm: number) {
  const m2 = bsa(cm, kg); const day = Math.min(400, 5 * kg); const tabs = clamp(Math.floor((day * 7) / 200 + 1e-9), 1, 14);
  const raw = 600 * m2; const mmf = Math.min(1500, raw); const mmf250 = Math.max(250, Math.min(1500, Math.round(mmf / 250) * 250));
  return { m2, day, tabs, real: (tabs * 200) / 7 / kg, week: Array.from({ length: 7 }, (_, i) => Math.floor(((i + 1) * tabs) / 7) - Math.floor((i * tabs) / 7)), mmf, mmf250, mmfCap: raw > 1500, pulse: Math.min(1000, 30 * kg), pulseCap: 30 * kg > 1000, pred: [r1(0.6 * kg), r1(kg)] as [number, number], bel: kg < 15 ? 'IV only: 10 mg/kg' : kg < 40 ? '200 mg every 2 weeks' : '200 mg every week' };
}
export interface Feat { id: string; name: string; rr: number; lo: number; hi: number }
/** Adult risk divided by child risk, meta-analysis of 10,261 people. */
export const FEATS: Feat[] = [
  { id: 'vasc', name: 'Vasculitis', rr: 0.51, lo: 0.36, hi: 0.74 }, { id: 'seiz', name: 'Seizures', rr: 0.57, lo: 0.47, hi: 0.7 }, { id: 'neuro', name: 'Brain and nerves', rr: 0.6, lo: 0.44, hi: 0.8 }, { id: 'kid', name: 'Kidney', rr: 0.65, lo: 0.55, hi: 0.77 },
  { id: 'hemo', name: 'Hemolysis', rr: 0.69, lo: 0.58, hi: 0.81 }, { id: 'fever', name: 'Fever', rr: 0.78, lo: 0.68, hi: 0.89 }, { id: 'malar', name: 'Butterfly rash', rr: 0.84, lo: 0.75, hi: 0.94 }, { id: 'plt', name: 'Low platelets', rr: 0.85, lo: 0.76, hi: 0.96 },
  { id: 'joint', name: 'Arthritis', rr: 1.04, lo: 0.98, hi: 1.11 }, { id: 'sun', name: 'Sun sensitivity', rr: 1.08, lo: 1.01, hi: 1.17 }, { id: 'ray', name: 'Raynaud', rr: 1.29, lo: 1.04, hi: 1.6 }, { id: 'pleu', name: 'Pleurisy', rr: 1.45, lo: 1.17, hi: 1.79 },
];
export const side = (f: Feat): 'child' | 'adult' | 'same' => (f.hi < 1 ? 'child' : f.lo > 1 ? 'adult' : 'same');

/** Heart block in 100 exposed pregnancies. */
export const blockRisk = (prior: boolean, hcq: boolean) => (prior ? (hcq ? 7.4 : 18) : 2);
/** Teaching curve for antibody in the fetus, % of the mother's level: from about week 13 to 100 at term. */
export const igg = (w: number) => (w <= 13 ? 0 : 100 * Math.pow(clamp((w - 13) / 27, 0, 1), 1.9));
/** Share of blocks that have appeared by week w: most between 18 and 24, 1 in 8 after 24. */
export const blockBy = (w: number) => 100 / (1 + Math.exp(-(w - 21.4) / 1.35));
export type Block = 'none' | 'first' | 'second' | 'third';
/** Times of P waves and beats (seconds) in a strip of `len` seconds. */
export function beats(b: Block, len = 4) {
  const pp = 60 / 140; const p: number[] = [], q: number[] = []; const pr = b === 'first' ? 0.2 : 0.11;
  for (let t = 0.12, i = 0; t < len - 0.05; t += pp, i++) { p.push(r2(t)); if (b !== 'third' && !(b === 'second' && i % 2 === 1)) q.push(r2(t + pr)); }
  if (b === 'third') for (let t = 0.35; t < len; t += 60 / 56) q.push(r2(t));
  return { p, q: q.filter((x) => x < len), atria: 140, rate: b === 'third' ? 56 : b === 'second' ? 70 : 140 };
}

export type RashKind = 'nle' | 'tinea' | 'seb' | 'urt';
export const RASH: Record<RashKind, { name: string; why: string; next: string }> = {
  nle: { name: 'Neonatal lupus', why: 'Rings around the eyes and on the scalp in the first weeks, often after sun, no itch, and a mother with anti-Ro or dry eyes.', next: 'ECG today, blood count, liver tests, anti-Ro and La in mother and child.' },
  tinea: { name: 'Ringworm', why: 'One or two rings, scale at the edge, growing from the outside, with an animal or a sibling who has it. A scraping shows threads.', next: 'Scraping, then a cream. No ECG, unless the mother has anti-Ro or the scraping is empty.' },
  seb: { name: 'Seborrheic dermatitis', why: 'Greasy yellow scale on the scalp, brows and folds. Patches, not rings. The baby is happy.', next: 'Oil and a soft brush. No ECG.' },
  urt: { name: 'Annular hives', why: 'Rings that move: each one is gone within a day and new ones come, after a virus or a new drug.', next: 'Draw around one and look tomorrow. No ECG when it has moved.' },
};
export interface RashPt { kind: RashKind; weeks: number; tone: number; rows: [string, string][]; seed: number }
export function rashPt(seed: number, want?: RashKind): RashPt {
  const R = rng(seed * 23 + 11); const kind = want ?? pick(R, ['nle', 'tinea', 'nle', 'seb', 'urt'] as const); const weeks = kind === 'nle' ? 2 + Math.floor(R() * 9) : kind === 'tinea' ? 9 + Math.floor(R() * 14) : kind === 'seb' ? 3 + Math.floor(R() * 7) : 12 + Math.floor(R() * 12);
  const rows: Record<RashKind, [string, string][]> = {
    nle: [['Started', pick(R, ['after a sunny day', 'slowly, two weeks ago', 'at 10 days of life'])], ['Itch', 'none'], ['One mark over 3 days', 'stays in place'], ['Mother', pick(R, ['gritty eyes for years', 'no complaints at all', 'lupus, takes hydroxychloroquine', 'sore fingers since spring'])]],
    tinea: [['Started', 'one spot, growing'], ['Itch', 'some'], ['One mark over 3 days', 'wider, clearer inside'], ['Home', pick(R, ['a new kitten with bald spots', 'a brother with a bald scaly patch'])]],
    seb: [['Started', 'with crusts on the crown'], ['Itch', 'none'], ['One mark over 3 days', 'the same, greasy'], ['Mother', 'well']],
    urt: [['Started', pick(R, ['overnight, after a cold', 'on day 6 of an antibiotic'])], ['Itch', 'some'], ['One mark over 3 days', 'gone by morning, new ones elsewhere'], ['Mother', 'well']],
  };
  return { kind, weeks, tone: Math.floor(R() * 6), rows: rows[kind], seed };
}

export const TESTS: SelfTest[] = [
  ['lb UPCR 96 over 120', upcr(96, 120), 0.8, 1e-9],
  ['lb UPCR does not change with water', upcr(cup(1.5, 1.2, 1).p, cup(1.5, 1.2, 1).c) - upcr(cup(1.5, 1.2, 4).p, cup(1.5, 1.2, 4).c), 0, 1e-9],
  ['lb cup 1.5 g in 1.5 L is 100 mg/dL', cup(1.5, 1.2, 1.5).p, 100, 1e-9],
  ['lb activity index maximum', activity({ endo: 3, neut: 3, nec: 3, wire: 3, cres: 3, inter: 3 }), 24, 0],
  ['lb generated biopsies read back to their class', Array.from({ length: 70 }, (_, i) => biopsy(i, LN_CLASSES[i % 7])).filter((b) => classOf(b.gloms, b.cls.includes('V') && b.cls !== 'IV' && b.cls !== 'VI', b.cls === 'II') !== b.cls).length, 0, 0],
  ['lb goal at 6 months from 3.0', goalAt(3, 6), 1.5, 1e-9],
  ['lb fall 3.0 to 2.1', fall(3, 2.1), 30, 0],
  ['lb generated roads agree with the goals', Array.from({ length: 90 }, (_, i) => road(i, (['good', 'slow', 'fail', 'missed', 'scar', 'crash'] as const)[i % 6])).filter((x) => onRoad(x.base, x.pts[x.pts.length - 1][1], x.see) !== (ROAD[x.kind].act === 'stay')).length, 0, 0],
  ['lb APS clot after surgery, lasting LA: clinical side', apsPoints({ ...APS0, vte: 'risk', la: 'lasting' }).c, 1, 0],
  ['lb APS stroke, vegetation, platelets, LA, both high', apsPoints({ ...APS0, art: 'yes', valve: 'veg', plt: true, la: 'lasting', igg: 'both' }).c * 100 + apsPoints({ ...APS0, art: 'yes', valve: 'veg', plt: true, la: 'lasting', igg: 'both' }).l, 1012, 0],
  ['lb IgM alone never reaches 3', apsPoints({ ...APS0, art: 'yes', igm: true }).yes ? 1 : 0, 0, 0],
  ['lb triple carriers at 10 years', clotShare('triple', 10), 37.1, 0.01],
  ['lb after an event at 5 years', clotShare('after', 5), 26.1, 0.01],
  ['lb BSA 140 cm 36 kg', bsa(140, 36), 1.1832, 0.0005],
  ['lb HCQ 38 kg: tablets a week', csleDose(38, 145).tabs, 6, 0],
  ['lb HCQ never over 5 mg/kg', Array.from({ length: 80 }, (_, i) => csleDose(12 + i, 150)).filter((d) => d.real > 5.0001).length, 0, 0],
  ['lb MMF cap', csleDose(125, 190).mmf, 1500, 0],
  ['lb heart block after an affected child, of 54, with HCQ', (blockRisk(true, true) / 100) * 54, 4, 0.01],
  ['lb tubes read back', Array.from({ length: 60 }, (_, i) => tubes(i, (['normal', 'f8', 'inhib', 'la', 'heparin'] as const)[i % 5])).filter((x) => readTubes(x.t) !== x.kind).length, 0, 0],
];
