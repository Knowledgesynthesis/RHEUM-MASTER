import type { SelfTest } from './types';
import { rng } from '@/lib/skin';

export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, Number.isFinite(v) ? v : a));
export const round = (v: number, d = 0) => { const k = 10 ** d; return Math.round(v * k) / k; };

/* ───────── odds: start at a chance, multiply by likelihood ratios (Rudwaleit 2004 and 2006) ───────── */
export const toOdds = (p: number) => clamp(p, 0.0001, 0.9999) / (1 - clamp(p, 0.0001, 0.9999));
export const toProb = (o: number) => o / (1 + o);
export const chain = (pre: number, lrs: number[]) => toProb(lrs.reduce((o, l) => o * l, toOdds(pre)));

export type Ans = 'yes' | 'no' | 'none';
export interface Clue { id: string; name: string; sens: number; spec: number; pos: number; neg: number; useNeg: boolean; test?: boolean; note: string }
export const CLUES: Clue[] = [
  { id: 'ibp', name: 'Inflammatory back pain', sens: 75, spec: 76, pos: 3.1, neg: 0.33, useNeg: true, note: 'Four of five: onset under 40, slow start, better with exercise, no better with rest, night pain.' },
  { id: 'heel', name: 'Heel pain (enthesitis)', sens: 37, spec: 89, pos: 3.4, neg: 0.71, useNeg: false, note: 'Pain where the Achilles tendon or sole meets the heel bone.' },
  { id: 'joint', name: 'Swollen limb joint', sens: 40, spec: 90, pos: 4, neg: 0.67, useNeg: false, note: 'Often one knee or ankle.' },
  { id: 'dact', name: 'Dactylitis', sens: 18, spec: 96, pos: 4.5, neg: 0.85, useNeg: false, note: 'A whole finger or toe swollen like a sausage.' },
  { id: 'eye', name: 'Anterior uveitis', sens: 22, spec: 97, pos: 7.3, neg: 0.8, useNeg: false, note: 'A red, painful, light-shy eye, confirmed by an eye doctor.' },
  { id: 'skin', name: 'Psoriasis', sens: 10, spec: 96, pos: 2.5, neg: 0.94, useNeg: false, note: 'Look at scalp, elbows, navel and nails.' },
  { id: 'gut', name: 'Crohn or ulcerative colitis', sens: 4, spec: 99, pos: 4, neg: 0.97, useNeg: false, note: 'With psoriasis or bowel disease HLA-B27 is a weaker clue (LR 5.0 and 0.56).' },
  { id: 'fam', name: 'Family history', sens: 32, spec: 95, pos: 6.4, neg: 0.72, useNeg: true, note: 'Axial spondyloarthritis, reactive arthritis, psoriasis, bowel disease or uveitis in a close relative.' },
  { id: 'nsaid', name: 'Clear relief with an NSAID', sens: 77, spec: 85, pos: 5.1, neg: 0.27, useNeg: true, note: 'Much better within 48 hours of a full dose.' },
  { id: 'crp', name: 'Raised CRP or ESR', sens: 50, spec: 80, pos: 2.5, neg: 0.63, useNeg: true, test: true, note: 'Half of patients are normal.' },
  { id: 'b27', name: 'HLA-B27', sens: 90, spec: 90, pos: 9, neg: 0.11, useNeg: true, test: true, note: 'Values for people of European descent.' },
  { id: 'mri', name: 'Sacroiliitis on MRI', sens: 90, spec: 90, pos: 9, neg: 0.11, useNeg: true, test: true, note: 'Convincing only when edema is wide or deep, or erosions are there.' },
];
export const CLUE = Object.fromEntries(CLUES.map((c) => [c.id, c])) as Record<string, Clue>;
export type Answers = Record<string, Ans>;
/** Likelihood ratio in use for one answer. B27 weakens with psoriasis or bowel disease; absent late features count as 1. */
export function lrOf(id: string, a: Ans, all: Answers) {
  const c = CLUE[id]; if (!c || a === 'none') return 1;
  const weak = id === 'b27' && (all.skin === 'yes' || all.gut === 'yes');
  if (a === 'yes') return weak ? 5 : c.pos;
  return c.useNeg ? (weak ? 0.56 : c.neg) : 1;
}
export interface OddsStep { id: string; lr: number; p: number }
export function climb(pre: number, order: string[], all: Answers): OddsStep[] {
  let o = toOdds(pre);
  return order.filter((id) => CLUE[id] && (all[id] ?? 'none') !== 'none').map((id) => { const lr = lrOf(id, all[id], all); o *= lr; return { id, lr, p: toProb(o) }; });
}
export interface Case1 { age: number; sex: 'woman' | 'man'; job: string; ax: boolean; ans: Answers }
const JOBS = ['nurse', 'line cook', 'student', 'roofer', 'teacher', 'driver', 'soldier', 'gardener', 'programmer', 'cashier'];
/** A new person from a seed: features drawn from the published sensitivity and specificity. */
export function person(seed: number): Case1 {
  const R = rng(seed * 13 + 5); const ax = R() < 0.5; const ans: Answers = {};
  const age = 19 + Math.floor(R() * 24); const sex = R() < 0.5 ? 'woman' as const : 'man' as const; const job = JOBS[Math.floor(R() * JOBS.length)];
  for (const c of CLUES) ans[c.id] = R() * 100 < (ax ? c.sens : 100 - c.spec) ? 'yes' : 'no';
  return { age, sex, job, ax, ans };
}

/* ───────── HLA-B27 in 1,000 people ───────── */
export function b27Table(n: number, pre: number, sens: number, spec: number) {
  const ill = n * pre, tp = ill * sens, fn = ill - tp, fp = (n - ill) * (1 - spec), tn = n - ill - fp;
  return { ill, tp, fn, fp, tn, ppv: tp + fp > 0 ? tp / (tp + fp) : 0, npv: tn + fn > 0 ? tn / (tn + fn) : 0 };
}

/* ───────── pain over 24 hours: shapes for teaching, 0 to 10 ───────── */
export type Pattern = 'inflam' | 'mech' | 'cancer' | 'disc';
export const PATTERNS: Record<Pattern, { name: string; hue: number; why: string; next: string }> = {
  inflam: { name: 'Inflammatory', hue: 28, why: 'Peaks in the second half of the night and on waking, then movement loosens it. A long sit brings it back.', next: 'Ask for the other clues and build the odds.' },
  mech: { name: 'Mechanical', hue: 212, why: 'Nights are quiet. Load builds the pain through the day and rest settles it.', next: 'Stay active, exercise, no picture in the first 6 weeks.' },
  cancer: { name: 'Cancer or infection', hue: 350, why: 'There day and night, worse lying down, and neither rest nor movement gives relief.', next: 'Ask about past cancer, weight loss and fever. Scan soon.' },
  disc: { name: 'Pressed nerve root', hue: 280, why: 'Shoots below the knee with sitting, bending and coughing. Lying with bent knees helps.', next: 'Test strength, reflexes and the saddle area. New bladder trouble means same-day MRI.' },
};
const bump = (h: number, c: number, w: number) => { const d = Math.min(Math.abs(h - c), 24 - Math.abs(h - c)); return Math.exp(-(d * d) / (2 * w * w)); };
export function painAt(p: Pattern, h: number, still = 0) {
  if (p === 'inflam') return clamp(1.6 + 5.6 * bump(h, 5, 2.2) + 1.2 * bump(h, 21, 2) + still * 2, 0, 10);
  if (p === 'mech') return clamp(1 + 4.8 * bump(h, 17, 3.6) + 1 * bump(h, 11, 2.5) - still * 1.6, 0, 10);
  if (p === 'cancer') return clamp(6 + 1.7 * bump(h, 2, 3.2) + 0.4 * Math.sin(h), 0, 10);
  return clamp(2.2 + 3.6 * bump(h, 10, 1.4) + 4 * bump(h, 14.5, 1.6) + 2.2 * bump(h, 19.5, 1.2) + still * 0.8, 0, 10);
}
export const PATS: Pattern[] = ['inflam', 'mech', 'cancer', 'disc'];
export const nightCase = (seed: number) => { const R = rng(seed * 7 + 2); const p = PATS[Math.floor(R() * 4)]; const amp = 0.85 + R() * 0.3; const lag = (R() - 0.5) * 1.4; const noise = Array.from({ length: 25 }, () => (R() - 0.5) * 0.7); return { p, at: (h: number) => clamp(painAt(p, (h + lag + 24) % 24) * amp + noise[Math.floor(clamp(h, 0, 24))] * 0.6, 0, 10) }; };

/* ───────── sacroiliac joints ───────── */
export interface Joint { blur: number; erosions: { t: number; r: number; side: 1 | -1 }[]; scl: number; width: number; fused: number }
export function siJoint(grade: number, seed: number): Joint {
  const R = rng(seed * 31 + grade * 7 + 3); const n = [0, 0, 2 + Math.floor(R() * 2), 5 + Math.floor(R() * 3), 0][grade] ?? 0;
  return {
    blur: grade === 1 ? 1 : 0, scl: [0, 0.12, 0.45, 0.85, 0.2][grade] ?? 0,
    erosions: Array.from({ length: n }, (_, i) => ({ t: clamp((i + 0.4 + R() * 0.4) / n, 0.1, 0.92), r: grade === 2 ? 2.6 + R() * 1.2 : 4 + R() * 2.4, side: R() < 0.7 ? -1 as const : 1 as const })),
    width: grade === 3 ? (R() < 0.5 ? 1.7 : 0.45) : grade === 4 ? 0 : 1, fused: grade === 3 ? 0.3 : grade === 4 ? 1 : 0,
  };
}
export const mnyMet = (a: number, b: number) => (a >= 2 && b >= 2) || a >= 3 || b >= 3;
export const filmCase = (seed: number) => { const R = rng(seed * 17 + 9); const a = Math.floor(R() * 5); const b = R() < 0.6 ? a : clamp(a + (R() < 0.5 ? -1 : 1), 0, 4); return { r: a, l: b }; };
/** Marrow edema: eight quadrants, right and left, upper and lower, iliac and sacral side. */
export interface Edema { q: number[]; deep: boolean; erosions: number; who: string; sick: boolean }
export function edemaCase(seed: number): Edema {
  const R = rng(seed * 23 + 11); const sick = R() < 0.5; const q = Array(8).fill(0) as number[];
  const n = sick ? 4 + Math.floor(R() * 4) : Math.floor(R() * 3); const idx = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({ i, k: R() })).sort((a, b) => a.k - b.k).slice(0, n);
  idx.forEach(({ i }) => { q[i] = sick ? 0.7 + R() * 0.3 : 0.25 + R() * 0.2; });
  const who = sick ? ['Man, 28, wakes at 4 a.m. with back pain', 'Woman, 33, uveitis twice, stiff mornings', 'Girl, 14, stiff hip and sore heels', 'Man, 24, buttock pain that switches sides'][Math.floor(R() * 4)] : ['Runner, 29, ache after 20 miles', 'New mother, 31, pelvic pain on stairs', 'Healthy volunteer, 26, no pain', 'Warehouse worker, 40, pain on lifting'][Math.floor(R() * 4)];
  return { q, deep: sick, erosions: sick ? 1 + Math.floor(R() * 4) : 0, who, sick };
}
export const edemaCount = (e: Edema) => e.q.filter((x) => x > 0).length;

/* ───────── scores ───────── */
export const asdasCrp = (back: number, stiff: number, global: number, joint: number, crpMgL: number) => 0.12 * back + 0.06 * stiff + 0.11 * global + 0.07 * joint + 0.58 * Math.log(Math.max(2, crpMgL) + 1);
export const asdasBand = (v: number) => (v < 1.3 ? 0 : v < 2.1 ? 1 : v <= 3.5 ? 2 : 3);
export const BANDS = [{ name: 'Inactive', hue: 150 }, { name: 'Low', hue: 85 }, { name: 'High', hue: 32 }, { name: 'Very high', hue: 350 }];
export const basdai = (a: number[]) => (a[0] + a[1] + a[2] + a[3] + (a[4] + a[5]) / 2) / 5;
/** BASMI-10 component for the modified Schober gain in cm. */
export const schoberScore = (cm: number) => { const cut = [7, 6.35, 5.65, 4.95, 4.25, 3.55, 2.85, 2.15, 1.45, 0.75]; const i = cut.findIndex((c) => cm > c); return i < 0 ? 10 : i; };
/** Tape length between the marks on a lumbar curve: 15 cm standing plus the stretch. bend 0 to 1. */
export const tape = (bend: number, supple: number) => 15 + clamp(supple, 0, 7.5) * clamp(bend, 0, 1);

/* ───────── thirty years of one spine (teaching model) ───────── */
export interface Life { crp: number; smoke: boolean; b: 'none' | 'late' | 'early'; b27?: boolean }
/** Damage 0 to 100 at year t. Speed doubles and more with CRP, smoking and bridges already there; a TNF or IL-17 blocker about halves it. */
export function damage(l: Life, year: number) {
  let d = 0.6; const dt = 0.25;
  for (let t = 0; t < clamp(year, 0, 30) - 1e-9; t += dt) {
    const on = l.b === 'early' ? t >= 2 : l.b === 'late' ? t >= 12 : false;
    const crp = on ? Math.min(l.crp, 4) : l.crp;
    const v = 0.42 * (1 + 2.6 * clamp((crp - 3) / 25, 0, 1)) * (l.smoke ? 1.7 : 1) * (1 + 1.9 * Math.min(1, d / 14)) * (on ? 0.55 : 1);
    d += v * dt * (1 - d / 104);
  }
  return clamp(d, 0, 100);
}
/** Bone built at each of n levels, 0 to 1: starts at the thoracolumbar junction, then spreads. */
export function bridges(d: number, n = 21) {
  const first = 16; return Array.from({ length: n }, (_, i) => clamp((d - 6 - Math.abs(i - first) * 3.3) / 24, 0, 1));
}
export interface Vert { x: number; y: number; a: number; w: number; h: number; name: string }
/** Side view of 22 vertebrae from L5 up to C3, facing right. k is the stoop, 0 to 1. a = lean in degrees. */
export function spineShape(k: number, x0 = 92, y0 = 392): Vert[] {
  const q = clamp(k, 0, 1); const mixk = (a: number, b: number) => a + (b - a) * q; let x = x0, y = y0; const out: Vert[] = [];
  for (let i = 0; i < 22; i++) {
    const L = i < 5, T = i < 17; const f = L ? i / 4 : T ? (i - 5) / 11 : (i - 17) / 4; const seg = L ? 21 : T ? 14.5 : 11;
    const a = L ? mixk(24 - 42 * f, 14 - 14 * f) : T ? mixk(-19 + 43 * f, 2 + 50 * f) : mixk(24 - 26 * f, 53 - 8 * f);
    const r = (a * Math.PI) / 180; x += (Math.sin(r) * seg) / 2; y -= (Math.cos(r) * seg) / 2;
    out.push({ x, y, a, w: L ? 27 : T ? 21 - 4 * f : 14, h: seg * 0.74, name: L ? `L${5 - i}` : T ? `T${17 - i}` : `C${24 - i}` });
    x += (Math.sin(r) * seg) / 2; y -= (Math.cos(r) * seg) / 2;
  }
  return out;
}
/** Side view of a forward bend. bend 0 to 1, supple = Schober gain in cm at full bend, hip = hip bend in degrees at full bend. */
export function bendShape(bend: number, supple: number, hip: number) {
  const b = clamp(bend, 0, 1); let x = 118, y = 196; let a = hip * b; const P: { x: number; y: number; a: number }[] = [{ x, y, a }];
  const lum = supple * 8.5 * b, tho = 24 * b;
  for (let i = 0; i < 22; i++) { a += i < 10 ? lum / 10 : tho / 12; const r = (a * Math.PI) / 180; const s = i < 10 ? 5.4 : 5.8; x += Math.sin(r) * s; y -= Math.cos(r) * s; P.push({ x, y, a }); }
  const sh = P[18]; const reach = clamp(312 - (sh.y + 104), 0, 200); return { P, sh, floor: round(reach * 0.5) };
}
export const kyphosis = (d: number, active: boolean) => clamp((d - 20) / 80, 0, 1) * (active ? 0.55 : 1);
export const phaseOf = (d: number) => (d < 5 ? 'Corners inflamed, no bone yet' : d < 15 ? 'Shiny corners, squaring' : d < 40 ? 'First syndesmophytes' : d < 75 ? 'Bridges at many levels' : 'Bamboo spine');

/* ───────── which bridge? ───────── */
export type Bridge = 'synd' | 'osteo' | 'dish' | 'psa';
export const BRIDGE: Record<Bridge, { name: string; why: string; hue: number }> = {
  synd: { name: 'Syndesmophyte', hue: 28, why: 'Thin, starts at the corner and climbs at 45 degrees or less; the disc keeps its height; the SI joints are damaged.' },
  osteo: { name: 'Osteophyte', hue: 212, why: 'Thick claw that points outward at more than 45 degrees, beside a narrow disc.' },
  dish: { name: 'DISH', hue: 150, why: 'Flowing bone over four or more vertebrae, off the front of the bodies, discs kept, SI joints clean.' },
  psa: { name: 'Psoriatic bridge', hue: 300, why: 'Bulky, starts away from the corner, one side only, and skips levels.' },
};
export interface SpineCase { k: Bridge; seed: number; levels: number[]; lean: number; thick: number; hint: string }
export function bridgeCase(seed: number): SpineCase {
  const R = rng(seed * 41 + 7); const k = (['synd', 'osteo', 'dish', 'psa'] as Bridge[])[Math.floor(R() * 4)]; const age = { synd: 26 + Math.floor(R() * 20), osteo: 56 + Math.floor(R() * 24), dish: 55 + Math.floor(R() * 24), psa: 34 + Math.floor(R() * 25) }[k];
  const levels = k === 'dish' ? [0, 1, 2, 3] : k === 'psa' ? (R() < 0.5 ? [0, 3] : [1, 3]) : k === 'osteo' ? [1 + Math.floor(R() * 2)] : [1, 2, ...(R() < 0.5 ? [3] : [])];
  return { k, seed, levels, lean: R(), thick: R(), hint: `Age ${age}, ${R() < 0.5 ? 'man' : 'woman'}` };
}

/* ───────── fall in a fused spine ───────── */
export interface FallStep { at: string; see: string; ask: string; opts: { t: string; ok?: boolean; why: string; harm?: number; min: number }[] }
export const FALL: FallStep[] = [
  { at: 'Arrival', see: 'He slid from a chair. New pain low in the neck. All limbs move. His chin has faced his chest for ten years.', ask: 'How do you hold him?', opts: [
    { t: 'Flat on a board, neck straight', harm: 45, min: 5, why: 'A fused curve does not straighten. It breaks open.' },
    { t: 'Pillows and blocks to fit his usual curve', ok: true, min: 5, why: 'The usual posture is the safe one.' },
    { t: 'No support, since the exam is normal', harm: 25, min: 1, why: 'About 1 in 7 lose function after arrival.' } ] },
  { at: 'First picture', see: 'The plain film stops at C5 because the shoulders hide the rest.', ask: 'What now?', opts: [
    { t: 'Repeat the film with arms pulled down', harm: 10, min: 25, why: 'Time lost and the neck pulled. Plain film misses thin breaks.' },
    { t: 'Discharge with pain tablets', harm: 40, min: 60, why: 'Late diagnosis happened in 17 of 100, and it costs cords.' },
    { t: 'CT now', ok: true, min: 20, why: 'New pain in a fused spine means CT.' } ] },
  { at: 'CT back', see: 'A thin line runs through C6 to C7 and all three columns, shifted 1 mm.', ask: 'What else do you scan?', opts: [
    { t: 'The rest of the spine', ok: true, min: 10, why: 'About 1 in 10 have a second break.' },
    { t: 'Nothing: the cause is found', harm: 15, min: 2, why: 'A second break at T10 goes unseen until he sits up.' },
    { t: 'A bone density scan', harm: 10, min: 40, why: 'Useful next month, not tonight.' } ] },
  { at: 'A change', see: 'Forty minutes later his grip is weak and he cannot pass urine.', ask: 'What do you think of first?', opts: [
    { t: 'Pain and worry', harm: 35, min: 30, why: 'New weakness after a spine break is the cord until proven otherwise.' },
    { t: 'Hematoma or shift: emergency MRI and surgeon', ok: true, min: 15, why: 'An epidural hematoma comes with about 1 in 10 of these breaks.' },
    { t: 'Stroke: CT of the head', harm: 25, min: 30, why: 'Both hands and the bladder point to the cord.' } ] },
  { at: 'To the operating room', see: 'Long fixation from behind is planned.', ask: 'What must the anesthesiologist hear?', opts: [
    { t: 'Neck rigid, broken, and curved: plan the airway', ok: true, min: 5, why: 'Said early, so that the right people and tools are ready.' },
    { t: 'Only his drug list', harm: 20, min: 5, why: 'The neck is the danger. Leaving it out costs time in the worst place.' } ] },
];
export const cordLeft = (picks: number[]) => clamp(100 - picks.reduce((s, p, i) => s + (FALL[i]?.opts[p]?.harm ?? 0), 0), 0, 100);
export const minutes = (picks: number[]) => picks.reduce((s, p, i) => s + (FALL[i]?.opts[p]?.min ?? 0), 0);

/* ───────── guideline walker ───────── */
export type Act = 'nsaid1' | 'nsaid2' | 'tnf' | 'il17' | 'either' | 'jak' | 'swap' | 'taper' | 'keep' | 'rethink' | 'gut';
export const ACTS: Record<Act, string> = {
  nsaid1: 'Full-dose NSAID and exercise', nsaid2: 'Change to a second NSAID', tnf: 'TNF antibody', il17: 'IL-17 blocker', either: 'TNF or IL-17 blocker, either one', jak: 'JAK inhibitor',
  swap: 'Change to the other class', taper: 'Stretch the interval', keep: 'Keep going, no change', rethink: 'Ask if this is inflammation at all', gut: 'Fecal calprotectin before a biologic',
};
export interface Visit { who: string; lines: string[]; asdas: number; crp: number; right: Act; opts: Act[]; why: string }
export function visit(seed: number): Visit {
  const R = rng(seed * 53 + 19); const pick = <T,>(a: T[]) => a[Math.floor(R() * a.length)];
  const youth = R() < 0.25; const age = youth ? 13 + Math.floor(R() * 4) : 21 + Math.floor(R() * 35); const who = `${youth ? pick(['Boy', 'Girl']) : pick(['Man', 'Woman'])}, ${age}`;
  const hi = () => round(2.4 + R() * 1.5, 1); const crpHi = 8 + Math.floor(R() * 28);
  const mk = (lines: string[], asdas: number, crp: number, right: Act, wrong: Act[], why: string): Visit => { const opts = [right, ...wrong].map((x) => ({ x, k: R() })).sort((a, b) => a.k - b.k).map((o) => o.x); return { who, lines, asdas, crp, right, opts, why }; };
  switch (Math.floor(R() * 10)) {
    case 0: return mk(['New diagnosis, MRI positive, normal spine film', 'No NSAID taken yet, healthy kidneys'], hi(), 6, 'nsaid1', ['either', 'jak', 'taper'], 'An NSAID at full dose with exercise comes first in most people.');
    case 1: return mk(['Naproxen at full dose for 3 weeks: little help', 'No side effects'], hi(), 7, 'nsaid2', ['either', 'swap', 'jak'], 'One NSAID is half a trial. Change it; never add a second one on top.');
    case 2: return mk(['Two NSAIDs at full dose have failed', 'Three attacks of uveitis in 2 years'], hi(), crpHi, 'tnf', ['il17', 'jak', 'nsaid2'], 'Repeated uveitis: a TNF antibody is preferred.');
    case 3: return mk(['Two NSAIDs have failed', 'Crohn disease, active'], hi(), crpHi, 'tnf', ['il17', 'nsaid2', 'rethink'], 'A TNF antibody treats both. IL-17 blockers are avoided in active bowel disease.');
    case 4: return mk(['Two NSAIDs have failed', 'Thick plaque psoriasis over trunk and scalp', 'No eye or bowel disease'], hi(), crpHi, 'il17', ['jak', 'nsaid2', 'taper'], 'IL-17 blockers equal TNF blockers for the spine and do more for skin.');
    case 5: return mk(['Two NSAIDs have failed', 'No eye, bowel or skin disease'], hi(), crpHi, 'either', ['jak', 'nsaid2', 'rethink'], 'The two classes are rated equal. Choose together by schedule, cost and preference.');
    case 6: return mk(['On a TNF antibody for 16 weeks', `ASDAS was 3.6; MRI still shows wide edema`, 'No missed doses'], 3.2, crpHi, 'swap', ['nsaid2', 'taper', 'keep'], 'A fall under 1.1 with proven inflammation: change class rather than drug.');
    case 7: return mk(['On an IL-17 blocker, second class tried', 'MRI quiet, pain all over, wakes tired'], 2.4, 2, 'rethink', ['jak', 'swap', 'taper'], 'Two classes tried, normal CRP, quiet MRI: look for fibromyalgia, sleep and mood first.');
    case 8: return mk(['On a TNF blocker, in remission for 12 months', 'Asks to stop'], 0.9, 2, 'taper', ['swap', 'jak', 'rethink'], 'Stretching the interval kept 79 in 100 free of flare; stopping, 20 in 100.');
    default: return mk(['Two NSAIDs have failed', 'Loose stools for 2 months, 3 kg lost, no bowel diagnosis'], hi(), crpHi, 'gut', ['il17', 'jak', 'nsaid2'], 'Symptoms of bowel disease change the drug choice, so test first.');
  }
}

/* ───────── which drug fits ───────── */
export interface Drug { id: string; name: string; cls: string; r: [number, number] | null; nr: [number, number] | null; eye: number; gut: number; skin: number; note: string; child: string }
// eye, gut, skin: -2 avoid, -1 weak, 0 unknown, 1 helps, 2 preferred
export const DRUGS: Drug[] = [
  { id: 'ada', name: 'Adalimumab', cls: 'TNF antibody', r: [36, 18], nr: null, eye: 2, gut: 2, skin: 1, note: '40 mg every 2 weeks. Uveitis 4.0 per 100 patient-years in Sweden.', child: 'TNF blockers: strong recommendation in youth.' },
  { id: 'eta', name: 'Etanercept', cls: 'TNF receptor', r: null, nr: null, eye: -1, gut: -1, skin: 1, note: 'Works for the spine; uveitis 7.5 per 100 patient-years, and no effect on Crohn disease.', child: 'TNF blockers: strong recommendation in youth.' },
  { id: 'sec', name: 'Secukinumab', cls: 'IL-17A', r: [36, 11], nr: null, eye: -1, gut: -2, skin: 2, note: '150 mg every 4 weeks after a weekly start.', child: 'US label: AS from 12 years, enthesitis-related arthritis from 4.' },
  { id: 'ixe', name: 'Ixekizumab', cls: 'IL-17A', r: [48, 18], nr: [35, 19], eye: 0, gut: -2, skin: 2, note: '80 mg every 4 weeks; 160 mg first dose in AS.', child: 'No childhood spine label found.' },
  { id: 'bim', name: 'Bimekizumab', cls: 'IL-17A and F', r: [45, 23], nr: [48, 21], eye: 1, gut: -2, skin: 2, note: '160 mg every 4 weeks. Uveitis 1.8 against 15.4 per 100 patient-years on placebo. Thrush is common.', child: 'No childhood spine label found.' },
  { id: 'upa', name: 'Upadacitinib', cls: 'JAK inhibitor', r: [52, 26], nr: [45, 23], eye: 0, gut: 1, skin: 1, note: '15 mg daily, after a TNF blocker. Boxed warning.', child: 'Conditional option in youth; no childhood AS label.' },
  { id: 'tof', name: 'Tofacitinib', cls: 'JAK inhibitor', r: [41, 13], nr: null, eye: 0, gut: 1, skin: 1, note: '5 mg twice daily, after a TNF blocker, AS only. Boxed warning.', child: 'Conditional option in youth; no childhood AS label.' },
];
export interface Need { eye: boolean; gut: boolean; skin: boolean; tnfFailed: boolean; heart: boolean; nr: boolean }
export function fits(d: Drug, n: Need): { score: number; why: string[] } {
  let s = 5; const why: string[] = []; const jak = d.cls === 'JAK inhibitor'; const tnf = d.cls.startsWith('TNF');
  if (n.gut) { if (d.gut === -2) { s = -9; why.push('IL-17 blockers are avoided in active bowel disease'); } else if (d.gut === -1) { s -= 6; why.push('does not treat the bowel'); } else if (d.gut === 2) { s += 3; why.push('treats the bowel as well'); } }
  if (n.eye) { if (d.eye === 2) { s += 3; why.push('fewest uveitis attacks'); } else if (d.eye < 0) { s -= 3; why.push('more uveitis in the Swedish register'); } else if (d.eye === 1) { s += 1; why.push('low uveitis rate in trials, no head-to-head'); } }
  if (n.skin && d.skin === 2) { s += 2; why.push('strongest on psoriasis'); }
  if (jak && !n.tnfFailed) { s -= 8; why.push('US label asks for a failed TNF blocker first'); }
  if (jak && n.heart) { s -= 5; why.push('boxed warning: heart attack, stroke, clots'); }
  if (n.tnfFailed && tnf) { s -= 3; why.push('same class as the drug that failed'); }
  if (n.nr && d.id === 'tof') { s -= 8; why.push('no label for non-radiographic disease'); }
  if (!why.length) why.push('nothing against it here');
  return { score: s, why };
}
export const TRIALS = [
  { id: 'ixe', name: 'Ixekizumab every 4 weeks', trial: 'COAST-V', wk: 16, on: 48, pbo: 18, who: '341 adults, radiographic, no earlier biologic', src: 'sa-coastv' },
  { id: 'ada', name: 'Adalimumab', trial: 'COAST-V', wk: 16, on: 36, pbo: 18, who: '341 adults, radiographic, no earlier biologic', src: 'sa-coastv' },
  { id: 'ixn', name: 'Ixekizumab, non-radiographic', trial: 'COAST-X', wk: 16, on: 35, pbo: 19, who: '303 adults, film not definite', src: 'sa-coastx' },
  { id: 'sec', name: 'Secukinumab 150 mg', trial: 'MEASURE 2', wk: 16, on: 36, pbo: 11, who: '219 adults, radiographic', src: 'sa-cosentyx' },
  { id: 'bir', name: 'Bimekizumab', trial: 'BE MOBILE 2', wk: 16, on: 45, pbo: 23, who: '332 adults, radiographic', src: 'sa-bimzelx' },
  { id: 'bin', name: 'Bimekizumab, non-radiographic', trial: 'BE MOBILE 1', wk: 16, on: 48, pbo: 21, who: '254 adults, film not definite', src: 'sa-bimzelx' },
  { id: 'upr', name: 'Upadacitinib', trial: 'SELECT-AXIS 1', wk: 14, on: 52, pbo: 26, who: '187 adults, radiographic, no earlier biologic', src: 'sa-axis1' },
  { id: 'upn', name: 'Upadacitinib, non-radiographic', trial: 'SELECT-AXIS 2', wk: 14, on: 45, pbo: 23, who: '313 adults, film not definite', src: 'sa-axis2' },
  { id: 'tof', name: 'Tofacitinib', trial: 'Phase 3', wk: 16, on: 41, pbo: 13, who: '269 adults, radiographic', src: 'sa-tofa' },
];
export const nnt = (on: number, off: number) => (on > off ? Math.ceil(100 / (on - off)) : 0);

/* ───────── a year of NSAID, per 1,000 people (ratios: CNT 2013) ───────── */
export type Ns = 'nap' | 'ibu' | 'dic' | 'cox';
export const NSAIDS: Record<Ns, { name: string; mve: number; gi: number }> = {
  nap: { name: 'Naproxen', mve: 0.93, gi: 4.22 }, ibu: { name: 'Ibuprofen', mve: 1.44, gi: 3.97 }, dic: { name: 'Diclofenac', mve: 1.41, gi: 1.89 }, cox: { name: 'Celecoxib', mve: 1.37, gi: 1.81 },
};
/** Extra events per 1,000 people in a year of daily use. mve0 and gi0: events per 1,000 without an NSAID. use: 1 daily, 0.4 on demand. */
export function nsaidYear(drug: Ns, mve0: number, gi0: number, use: number) {
  const n = NSAIDS[drug]; const mve = mve0 * Math.max(0, n.mve - 1) * use; const gi = gi0 * (n.gi - 1) * use;
  return { mve, gi, mveAll: mve0 + mve, giAll: gi0 + gi };
}

export const TESTS: SelfTest[] = [
  ['sa ASDAS-CRP 6,5,6,3 CRP 18', asdasCrp(6, 5, 6, 3, 18), 3.598, 0.002],
  ['sa ASDAS-CRP low CRP entered as 2', asdasCrp(2, 1, 2, 0, 0.4), 1.157, 0.002],
  ['sa LR chain 5% x 3.1', chain(0.05, [3.1]), 0.1403, 0.0005],
  ['sa LR chain 5% x 3.1 x 9', chain(0.05, [3.1, 9]), 0.5949, 0.0005],
  ['sa LR chain x 7.3 uveitis', chain(0.05, [3.1, 9, 7.3]), 0.9147, 0.0005],
  ['sa B27 PPV at 5%', b27Table(1000, 0.05, 0.9, 0.9).ppv, 45 / 140, 1e-9],
  ['sa B27 PPV at 1%', b27Table(1000, 0.01, 0.9, 0.947).ppv, 9 / 61.47, 1e-6],
  ['sa Schober tape full bend', tape(1, 6.5) - 15, 6.5, 1e-9],
  ['sa BASMI Schober 6.5 cm', schoberScore(6.5), 1, 0],
  ['sa BASDAI 5,6,4,3,6,4', basdai([5, 6, 4, 3, 6, 4]), 4.6, 1e-9],
  ['sa NNT 48 v 18', nnt(48, 18), 4, 0],
  ['sa damage slower on early drug', damage({ crp: 20, smoke: false, b: 'early' }, 30) < damage({ crp: 20, smoke: false, b: 'none' }, 30) ? 1 : 0, 1, 0],
];
