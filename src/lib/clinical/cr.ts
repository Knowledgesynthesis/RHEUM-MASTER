import { rng } from '@/lib/skin';
import { slide, tint, type CrystalKind } from '@/lib/micro';
import { both, one, type Marks } from '@/lib/joints';
import type { SelfTest } from './types';

export const clamp = (v: number, lo: number, hi: number) => (Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : lo);
export const round = (v: number, d = 0) => { const k = Math.pow(10, d); return Math.round((Number.isFinite(v) ? v : 0) * k) / k; };
export const umol = (mgdl: number) => Math.round(mgdl * 59.48);
export const SAT = 6.8;

/* ── the attack: pain over 14 days ── */
export type Rx = 'none' | 'anti' | 'allo';
/** Untreated pain 0 to 10: peak within a day, half gone every 3 days after that. */
export const natural = (h: number) => (h <= 0 ? 0 : 9.6 * (1 - Math.exp(-h / 6)) * (h <= 24 ? 1 : Math.pow(0.5, (h - 24) / 72)));
/** Extra half-life of pain on treatment: about 60 hours when started within 12 hours, 130 hours when started after 2 days. */
export const extraHalf = (start: number) => 60 + 70 * clamp((start - 12) / 36, 0, 1);
export const pain = (h: number, rx: Rx, start: number) => natural(h) * (rx === 'anti' && h > start ? Math.pow(0.5, (h - start) / extraHalf(start)) : 1);
/** Hours spent at pain 4 or more over two weeks. */
export function badHours(rx: Rx, start: number) { let n = 0; for (let h = 0; h < 336; h++) if (pain(h, rx, start) >= 4) n++; return n; }
/** Neutrophils in the drawing, 0 to 26: they lag the pain by a few hours. */
export const swarm = (h: number, rx: Rx, start: number) => Math.round(26 * pain(Math.max(0, h - 4), rx, start) / 9.6);

/* ── microscope ── */
export type Slide2 = { kind: CrystalKind | 'none'; seed: number };
/** Angle (0 to 90) and tint of the first drawn crystal at a stage position. */
export function lead(kind: CrystalKind, seed: number, n: number, stage: number) {
  const c = slide(seed, kind, n).crystals[0]; const raw = (((c?.angle ?? 0) + stage) % 180 + 180) % 180; const a = raw > 90 ? 180 - raw : raw;
  return { angle: Math.round(a), v: tint(c?.sign ?? 0, 1, a) };
}
export const colorWord = (v: number) => (v > 0.35 ? 'yellow' : v < -0.35 ? 'blue' : 'almost the background color');

/* ── choosing the flare drug ── */
export type Clash = 'none' | 'clarithromycin' | 'cyclosporine' | 'diltiazem' | 'verapamil';
export interface FP { age: number; sex: 'man' | 'woman'; egfr: number; dialysis: boolean; hf: boolean; dm: boolean; ulcer: boolean; thin: boolean; clash: Clash; recent: boolean; npo: boolean; marks: Marks; where: string; single: boolean }
export type Opt = 'full' | 'low' | 'nsaid' | 'pred' | 'shot' | 'il1';
export type Light = 'ok' | 'warn' | 'stop';
const SPOT: [string, Marks, boolean][] = [['the right big toe base', one(['mtp1'], 'r'), true], ['the left knee', one(['knee'], 'l'), true], ['the right ankle', one(['ankle'], 'r'), true], ['the left wrist', one(['wrist'], 'l'), true], ['both big toe bases and the left ankle', { ...both(['mtp1']), ...one(['ankle'], 'l') }, false], ['the left midfoot', one(['midfoot'], 'l'), true]];
export function flarePt(seed: number): FP {
  const R = rng(seed * 7919 + 13); const dialysis = R() < 0.1; const egfr = dialysis ? 8 : Math.round((R() < 0.45 ? 68 + R() * 34 : 18 + R() * 48)); const q = R(); const s = SPOT[Math.floor(R() * SPOT.length) % SPOT.length];
  const clash: Clash = dialysis ? 'none' : q < 0.14 ? 'clarithromycin' : q < 0.24 ? 'cyclosporine' : q < 0.34 ? 'diltiazem' : q < 0.42 ? 'verapamil' : 'none';
  return { age: Math.round(34 + R() * 52), sex: R() < 0.7 ? 'man' : 'woman', egfr, dialysis, hf: R() < 0.2, dm: R() < 0.32, ulcer: R() < 0.14, thin: R() < 0.2, clash, recent: egfr < 30 && R() < 0.35, npo: R() < 0.12, marks: s[1], where: s[0], single: s[2] };
}
export interface Dose { doses: number[]; barred?: string; gap: string }
/** Colchicine for a flare from the US label. */
export function colchFlare(p: Pick<FP, 'egfr' | 'dialysis' | 'clash' | 'recent'>): Dose {
  const blocker = p.clash === 'clarithromycin' || p.clash === 'cyclosporine';
  if (blocker && p.egfr < 60) return { doses: [], barred: `${p.clash} with reduced kidney function: contraindicated`, gap: '' };
  if (p.recent && p.egfr < 30) return { doses: [], barred: 'the last course was under 2 weeks ago and the kidney function is severely reduced', gap: '' };
  if (p.dialysis) return { doses: [0.6], gap: 'not again within 2 weeks' };
  if (p.clash === 'clarithromycin') return { doses: [0.6, 0.3], gap: 'not again within 3 days' };
  if (p.clash === 'cyclosporine') return { doses: [0.6], gap: 'not again within 3 days' };
  if (p.clash !== 'none') return { doses: [1.2], gap: 'not again within 3 days' };
  return { doses: [1.2, 0.6], gap: p.egfr < 30 ? 'not again within 2 weeks' : 'then stop; prevention dose from the next day if needed' };
}
export function judge(p: FP): Record<Opt, { light: Light; why: string }> {
  const c = colchFlare(p); const std = c.doses.length === 2 && c.doses[0] === 1.2; const text = c.doses.map((d) => `${d} mg`).join(', then one hour later ');
  const full: { light: Light; why: string } = p.npo ? { light: 'stop', why: 'Nothing by mouth today.' } : c.barred ? { light: 'stop', why: `Colchicine is out: ${c.barred}.` } : !std ? { light: 'stop', why: `The usual dose is too much here. Label dose: ${text}, ${c.gap}.` } : p.egfr < 30 ? { light: 'warn', why: 'Allowed at the usual flare dose in severe kidney disease, but not again within 2 weeks, and with a watch for weakness and diarrhea.' } : { light: 'ok', why: '1.2 mg, then 0.6 mg one hour later. Best within the first day.' };
  const low: { light: Light; why: string } = p.npo ? { light: 'stop', why: 'Nothing by mouth today.' } : c.barred ? { light: 'stop', why: `Not even a small dose: ${c.barred}.` } : std ? { light: 'warn', why: 'Nothing in this person calls for a cut; the usual course is 1.2 mg, then 0.6 mg.' } : { light: 'ok', why: `Label dose here: ${text}, ${c.gap}.` };
  const bad = [p.npo && 'nothing by mouth', p.egfr < 60 && `eGFR ${p.egfr}`, p.hf && 'heart failure', p.ulcer && 'an earlier ulcer bleed', p.thin && 'a blood thinner', p.age >= 75 && `age ${p.age}`].filter(Boolean) as string[];
  const nsaid: { light: Light; why: string } = bad.length ? { light: 'stop', why: `Against an NSAID: ${bad.join(', ')}.` } : { light: 'ok', why: 'Naproxen 500 mg twice daily for 5 days (the trial dose), with a stomach protector if at risk.' };
  const pred: { light: Light; why: string } = p.npo ? { light: 'stop', why: 'Nothing by mouth: the steroid goes in by injection.' } : p.dm ? { light: 'warn', why: '30 to 35 mg a day for 5 days works, but glucose will climb: extra checks and a plan.' } : { light: 'ok', why: '30 to 35 mg a day for 5 days; equal to naproxen in the trial.' };
  const shot: { light: Light; why: string } = p.single ? { light: 'ok', why: `One joint (${p.where}): drain it, send the fluid, inject a steroid.` } : p.npo ? { light: 'ok', why: 'Nothing by mouth and several joints: a steroid into muscle or vein.' } : { light: 'warn', why: 'Several joints: many needles for little gain, unless one of them is the worst.' };
  const simple = [full, low, nsaid, pred, shot].some((x) => x.light === 'ok');
  const il1: { light: Light; why: string } = simple ? { light: 'warn', why: 'An IL-1 blocker is for people in whom the simple drugs fail or are barred. Something simpler fits here.' } : { light: 'ok', why: 'All simple choices carry a price here, so this is a fair talk to have with rheumatology.' };
  return { full, low, nsaid, pred, shot, il1 };
}

/* ── two scores ── */
export interface GP { marks: Marks; red: boolean; touch: boolean; walk: boolean; typical: 0 | 1 | 2; tophus: boolean; urate: number; fluid: 'none' | 'neg' | 'pos'; image: boolean; erosion: boolean; male: boolean; before: boolean; fast: boolean; heart: boolean }
export function score2015(g: GP) {
  const ids = Object.keys(g.marks); const has = (b: string) => ids.some((i) => i.startsWith(`${b}-`)); const few = ids.length > 0 && ids.length <= 4;
  const rows: [string, number][] = [
    ['Joints', few && has('mtp1') ? 2 : few && (has('ankle') || has('midfoot')) ? 1 : 0], ['Red, untouchable, cannot walk', [g.red, g.touch, g.walk].filter(Boolean).length], ['Typical episodes', g.typical], ['Tophus', g.tophus ? 4 : 0],
    ['Urate', g.urate < 4 ? -4 : g.urate < 6 ? 0 : g.urate < 8 ? 2 : g.urate < 10 ? 3 : 4], ['Fluid without crystals', g.fluid === 'neg' ? -2 : 0], ['Ultrasound or DECT', g.image ? 4 : 0], ['Erosion on film', g.erosion ? 4 : 0]];
  return { rows, total: rows.reduce((a, r) => a + r[1], 0), proved: g.fluid === 'pos' };
}
export function score7(g: GP) { const mtp = Object.keys(g.marks).some((i) => i.startsWith('mtp1-')); return (g.male ? 2 : 0) + (g.before ? 2 : 0) + (g.fast ? 0.5 : 0) + (g.red ? 1 : 0) + (mtp ? 2.5 : 0) + (g.heart ? 1.5 : 0) + (g.urate > 5.88 ? 3.5 : 0); }
export const band7 = (s: number) => (s <= 4 ? { pct: 4.5, of: '3 of 66', word: 'low', lr: 0.04 } : s < 8 ? { pct: 46, of: '75 of 162', word: 'middle', lr: 0.7 } : { pct: 87, of: '141 of 162', word: 'high', lr: 5.2 });
export const post = (pre: number, lr: number) => { const p = clamp(pre, 0.001, 0.999); const o = (p / (1 - p)) * lr; return o / (1 + o); };
/** Likelihood ratio for infection by joint fluid white cells (JAMA 2007). */
export const cellLR = (w: number) => (w > 100000 ? 28 : w > 50000 ? 7.7 : w >= 25000 ? 2.9 : 0.32);

/* ── the urate tank ── */
export type Diet = 'heavy' | 'usual' | 'dash';
export interface Tank { diet: Diet; egfr: number; keeper: boolean; thiazide: boolean; losartan: boolean; allo: number; proben: boolean }
export const FOOD: Record<Diet, number> = { heavy: 360, usual: 300, dash: 268 };
/** Share of production that allopurinol blocks; stronger per mg when the kidney clears it slowly. */
export const block = (mg: number, egfr: number) => 0.62 * (1 - Math.exp(-(mg * (1 + 0.5 * (1 - clamp(egfr / 90, 0, 1)))) / 420));
export function flows(t: Tank) {
  const made = 350, food = FOOD[t.diet]; const cut = block(t.allo, t.egfr);
  const fe = (t.keeper ? 0.04 : 0.065) * (t.thiazide ? 0.82 : 1) * (t.losartan ? 1.1 : 1) * (t.proben ? 1 + 0.7 * clamp((t.egfr - 20) / 60, 0, 1) : 1);
  const renal = t.egfr * fe, gut = 3; const input = (made + food) * (1 - cut); // mL/min cleared
  const su = input / ((renal + gut) * 14.4); return { made: made * (1 - cut), food: food * (1 - cut), input, su, kidney: (input * renal) / (renal + gut), gut: (input * gut) / (renal + gut), fe };
}
/** Crystal load: grows above 6.8, melts below it. 40 units melt in about 21 months at 4.7 mg/dL. */
export const loadAfter = (load0: number, su: number, months: number) => clamp(load0 + 0.92 * (su - SAT) * months, 0, 100);
/** Urate settles within weeks: half the way in 10 days. */
export const settle = (from: number, to: number, months: number) => to + (from - to) * Math.pow(0.5, (months * 30.4) / 10);

/* ── climbing ── */
export const startDose = (egfr: number) => (egfr > 60 ? { mg: 100, text: '100 mg a day' } : egfr > 30 ? { mg: 50, text: '50 mg a day' } : egfr > 15 ? { mg: 25, text: '50 mg every other day' } : { mg: 14, text: '50 mg twice a week' });
export const startCap = (egfr: number) => 1.5 * egfr;
export interface Visit { mg: number; cover: boolean }
export interface VisitOut { month: number; mg: number; cover: boolean; su: number; flares: number }
/** One visit a month. base = untreated urate; flares follow 0.61 a month without and 0.35 with cover, fading once urate is under 6. */
export function climb(seed: number, base: number, egfr: number, plan: Visit[]): VisitOut[] {
  const R = rng(seed * 101 + 7); let under = 0; let prevCover = false;
  return plan.map((v, i) => { const noise = (R() - 0.5) * 0.6, roll = R(); const su = round(clamp(base * (1 - block(v.mg, egfr)) + noise, 1.5, 15), 1); under = su < 6 ? under + 1 : 0; const rebound = prevCover && !v.cover && under < 9 ? 1.25 : 1; prevCover = v.cover; const rate = (v.cover ? 0.35 : 0.61) * rebound * Math.pow(0.85, Math.max(0, under - 2)); const flares = roll < rate * rate * 0.35 ? 2 : roll < rate ? 1 : 0; return { month: i + 1, mg: v.mg, cover: v.cover, su, flares }; });
}

/* ── melting a tophus ── */
export const meltSpeed = (su: number) => clamp((SAT - su) * 0.541, 0, 1.53);
export const meltMonths = (mm: number, su: number) => { const v = meltSpeed(su); return v < 0.02 ? 999 : mm / v; };

/* ── HLA-B*58:01 ── */
export const ANC = [
  { id: 'white', name: 'White or Hispanic, US', carry: 0.007, risk: 1 / 3846 }, { id: 'black', name: 'Black, US', carry: 0.038, risk: 1 / 735 },
  { id: 'asian', name: 'Asian, US', carry: 0.074, risk: 1 / 336 }, { id: 'taiwan', name: 'Taiwan', carry: 0.196, risk: 0.003 },
] as const;
export const screen = (carry: number, risk: number, share: number) => { const s = clamp(share, 0.05, 1); return { nns: 1 / (risk * s), barred: carry / (risk * s), inCarrier: (risk * s) / carry, inOther: (risk * (1 - s)) / (1 - carry) }; };

/* ── CPPD ── */
export interface CP { age: number; persist: boolean; episodes: 0 | 1 | 2; marks: Marks; metabolic: boolean; fluid: 'none' | 'neg1' | 'neg2' | 'pos'; crowned: boolean; wear: 'none' | 'wrist' | 'mcp'; scan: 'film' | 'scan' }
/** marks: tender = a typical attack there, swollen = calcium on imaging there, both = both. */
export function scoreCppd(c: CP) {
  const ids = Object.keys(c.marks); const hurt = ids.filter((i) => c.marks[i] !== 'swollen'), calc = ids.filter((i) => c.marks[i] === 'swollen' || c.marks[i] === 'both'); const at = (b: string) => hurt.some((i) => i.startsWith(`${b}-`));
  const site = !hurt.length || !c.episodes ? 0 : at('knee') ? 9 : at('wrist') ? 8 : hurt.some((i) => !i.startsWith('mtp1-')) ? 5 : -6; const here = ids.some((i) => c.marks[i] === 'both');
  const rows: [string, number][] = [
    ['Age over 60 at the first symptom', c.age > 60 ? 4 : 0], ['Episodes', c.episodes === 2 ? 16 : c.episodes === 1 ? 12 : c.persist ? 9 : 0], ['Site of the attacks', site], ['Metabolic disease', c.metabolic ? 6 : 0],
    ['Fluid without crystals', c.fluid === 'neg2' ? -7 : c.fluid === 'neg1' ? -1 : 0], ['Wear in odd places', c.wear === 'mcp' ? 7 : c.wear === 'wrist' ? 2 : 0], ['Calcium in a painful joint', here ? 16 : c.scan === 'scan' ? -4 : 0], ['Joints with calcium', calc.length >= 4 ? 25 : calc.length >= 2 ? 23 : calc.length === 1 ? 16 : 0]];
  return { rows, total: rows.reduce((a, r) => a + r[1], 0), enough: c.crowned || c.fluid === 'pos' };
}
export type Cause = 'age' | 'pth' | 'iron' | 'mg' | 'alp';
export const CAUSE: Record<Cause, { name: string; sign: string; next: string }> = {
  age: { name: 'Age and wear alone', sign: 'every test is normal and age is over 60', next: 'No more tests. Treat the joint.' },
  pth: { name: 'Primary hyperparathyroidism', sign: 'calcium is high, phosphate low, and parathyroid hormone is not switched off', next: 'Endocrine referral; an operation lowers calcium, but the lines in the cartilage stay.' },
  iron: { name: 'Hemochromatosis', sign: 'ferritin and transferrin saturation are both high', next: 'HFE gene test, liver check, bloodletting, and relatives tested.' },
  mg: { name: 'Low magnesium', sign: 'magnesium is low', next: 'Look for diuretics, proton pump inhibitors, gut loss and Gitelman syndrome; replace it.' },
  alp: { name: 'Hypophosphatasia', sign: 'alkaline phosphatase is LOW, which laboratories rarely flag', next: 'ALPL gene test and a bone specialist; ask about early loss of baby teeth.' },
};
export interface Work { age: number; sex: 'man' | 'woman'; cause: Cause; labs: { name: string; v: number; unit: string; lo: number; hi: number }[] }
export function workPt(seed: number): Work {
  const R = rng(seed * 4241 + 5); const cs: Cause[] = ['iron', 'age', 'mg', 'pth', 'alp']; const cause = cs[(seed + Math.floor(R() * 3)) % 5]; const u = (a: number, b: number, d = 0) => round(a + R() * (b - a), d);
  return { age: cause === 'age' ? u(66, 86) : u(29, 58), sex: R() < 0.5 ? 'man' : 'woman', cause, labs: [
    { name: 'Calcium', v: cause === 'pth' ? u(10.7, 11.8, 1) : u(8.9, 9.9, 1), unit: 'mg/dL', lo: 8.5, hi: 10.2 }, { name: 'Phosphate', v: cause === 'pth' ? u(1.8, 2.3, 1) : u(2.8, 4.1, 1), unit: 'mg/dL', lo: 2.5, hi: 4.5 },
    { name: 'Parathyroid hormone', v: cause === 'pth' ? u(82, 160) : u(22, 58), unit: 'pg/mL', lo: 15, hi: 65 }, { name: 'Magnesium', v: cause === 'mg' ? u(1.0, 1.4, 1) : u(1.8, 2.2, 1), unit: 'mg/dL', lo: 1.7, hi: 2.4 },
    { name: 'Ferritin', v: cause === 'iron' ? u(620, 1900) : u(40, 190), unit: 'ng/mL', lo: 15, hi: 300 }, { name: 'Transferrin saturation', v: cause === 'iron' ? u(58, 88) : u(18, 38), unit: '%', lo: 15, hi: 45 },
    { name: 'Alkaline phosphatase', v: cause === 'alp' ? u(12, 28) : u(52, 108), unit: 'U/L', lo: 40, hi: 130 }] };
}

/* ── one drop, two fields ── */
export type DropAns = 'gout' | 'cpp' | 'both' | 'none';
export interface Drop { ans: DropAns; a: Slide2; b: Slide2; cells: number; gram: boolean; fever: boolean; infected: boolean }
export function drop(seed: number): Drop {
  const R = rng(seed * 6151 + 3); const ans = (['gout', 'cpp', 'none', 'both'] as DropAns[])[(seed + Math.floor(R() * 2)) % 4]; const infected = ans === 'none' ? R() < 0.75 : R() < 0.22; const gram = infected && R() < 0.5;
  const cells = Math.round((infected ? 52 + R() * 90 : 4 + R() * 40) * 10) * 100; const k = (x: 'msu' | 'cpp' | 'none'): Slide2 => ({ kind: x, seed: 1 + Math.floor(R() * 900) });
  const [a, b] = ans === 'gout' ? [k('msu'), k('msu')] : ans === 'cpp' ? [k('cpp'), k('cpp')] : ans === 'none' ? [k('none'), k('none')] : [k('msu'), k('cpp')]; const swap = R() < 0.5;
  return { ans, a: swap ? b : a, b: swap ? a : b, cells, gram, fever: infected ? R() < 0.6 : R() < 0.2, infected };
}
/** Hold the joint as possibly infected when the stain shows germs, the count is over 50,000, or there is fever without crystals. */
export const holdInfected = (d: Drop) => d.gram || d.cells > 50000 || (d.ans === 'none' && d.fever);

/* ── azathioprine ── */
/** Active thioguanine products relative to the usual dose alone (1.0). Weights: xanthine oxidase 6, TPMT 1, the active road 1. */
export function activeMP(share: number, blocked: boolean) { const xo = blocked ? 0.2 : 6; return (share * (1 / (xo + 2))) / (1 / 8); }

/* ── gout in the young ── */
export type Why = 'hprt' | 'umod' | 'gsd' | 'abcg2' | 'lead' | 'csa';
export const WHY: Record<Why, { name: string; key: string; next: string }> = {
  hprt: { name: 'HPRT deficiency (partial)', key: 'a boy or man who makes too much urate: high excretion, stones, perhaps mild stiffness', next: 'HPRT enzyme test, allopurinol, plenty of fluid, carrier tests in the family.' },
  umod: { name: 'UMOD kidney disease', key: 'low excretion, creatinine already up, bland urine, a parent with gout or dialysis', next: 'UMOD gene test, nephrology, allopurinol, testing for relatives.' },
  gsd: { name: 'Glycogen storage disease type I', key: 'low glucose after a short fast, high lactate, a big liver, short stature', next: 'Metabolic center; diet with cornstarch is the main treatment.' },
  abcg2: { name: 'ABCG2 transporter variant', key: 'low excretion with normal kidneys and early gout in relatives', next: 'Long-term urate lowering; check HLA-B*58:01 before allopurinol where it is common.' },
  lead: { name: 'Lead', key: 'low excretion with an exposure at work or at home', next: 'Blood lead level, stop the source, test the household, above all small children.' },
  csa: { name: 'Cyclosporine after a transplant', key: 'the drug holds urate back in the kidney', next: 'Talk to the transplant team; no NSAID, care with colchicine.' },
};
export interface Young { why: Why; age: number; sex: 'boy' | 'girl' | 'man' | 'woman'; fe: number; uucr: number; su: number; cr: number; glucose: number; lactate: number; story: string }
export function youngPt(seed: number): Young {
  const R = rng(seed * 3571 + 11); const ws: Why[] = ['umod', 'hprt', 'abcg2', 'gsd', 'lead', 'csa']; const why = ws[(seed * 5 + Math.floor(R() * 2)) % 6]; const u = (a: number, b: number, d = 0) => round(a + R() * (b - a), d);
  const age = why === 'gsd' ? u(15, 19) : why === 'hprt' ? u(13, 24) : why === 'umod' ? u(15, 27) : why === 'abcg2' ? u(13, 24) : why === 'lead' ? u(22, 34) : u(12, 29); const male = why === 'hprt' || R() < 0.6;
  const story = { hprt: ['He passed two kidney stones. His mother says he was slow to walk and is a little clumsy.', 'He has had red sandy urine since childhood. His maternal uncle had kidney stones and gout as a teenager.'], umod: ['A parent had gout at 25 and started dialysis at 48. The urine strip is clean.', 'Two aunts and a grandfather lost their kidneys. No one had blood or protein in the urine.'], gsd: ['Always the shortest in class, eats every 3 hours, and the liver edge is felt well below the ribs.', 'Shaky and sweaty when a meal is late since infancy; the belly is large.'], abcg2: ['The father, a grandfather and an uncle all had gout before 35. The kidneys are healthy.', 'Several cousins had gout in their twenties. No drugs, no stones, no other illness.'], lead: ['Works in a battery recycling yard and has had belly cramps for months.', 'Runs an indoor firing range and casts bullets at home.'], csa: ['Received a kidney 4 years ago and takes cyclosporine and prednisone.', 'Received a heart as a small child and still takes cyclosporine.'] }[why][Math.floor(R() * 2) % 2];
  const adult = age >= 18;
  return { why, age, sex: adult ? (male ? 'man' : 'woman') : male ? 'boy' : 'girl', fe: why === 'hprt' ? u(9, 14, 1) : why === 'gsd' ? u(5.5, 8, 1) : u(2, 3.9, 1), uucr: why === 'hprt' ? u(1.3, 2.4, 1) : u(0.2, 0.6, 1), su: u(8.2, 11.6, 1), cr: why === 'umod' ? u(1.4, 2.1, 1) : why === 'csa' ? u(1.2, 1.7, 1) : why === 'lead' ? u(1.0, 1.3, 1) : u(0.6, 0.9, 1), glucose: why === 'gsd' ? u(42, 56) : u(78, 98), lactate: why === 'gsd' ? u(4.5, 8, 1) : u(0.7, 1.6, 1), story };
}

const G0: GP = { marks: one(['mtp1'], 'r'), red: true, touch: true, walk: true, typical: 2, tophus: false, urate: 8.4, fluid: 'none', image: false, erosion: false, male: true, before: true, fast: true, heart: false };
export const GOUT0 = G0;
export const TESTS: SelfTest[] = [
  ['urate needle along the slow axis is yellow', tint(-1, 1, 0), 1, 1e-6],
  ['CPP rod along the slow axis is blue', tint(1, 1, 0), -1, 1e-6],
  ['urate 6.8 mg/dL in micromol/L', umol(6.8), 404, 1],
  ['2015 score: toe 2, three signs 3, repeats 2, urate 8.4 gives 3', score2015(G0).total, 10, 0],
  ['seven-item rule: 2+2+0.5+1+2.5+0+3.5', score7(G0), 11.5, 0],
  ['odds: 50% before, LR 7.7', post(0.5, 7.7), 0.885, 0.001],
  ['tank: usual diet, eGFR 80, keeper', flows({ diet: 'usual', egfr: 80, keeper: true, thiazide: false, losartan: false, allo: 0, proben: false }).su * 100, 728, 2],
  ['melting 23.6 mm at urate 4.7 takes about 21 months', meltMonths(23.6, 4.7), 20.8, 0.2],
  ['tests to prevent one case, US Asian, all cases in carriers', screen(0.074, 1 / 336, 1).nns, 336, 0.01],
  ['CPPD: 74 y, two attacks in a knee with calcium: 4+16+9+16+16', scoreCppd({ age: 74, persist: false, episodes: 2, marks: one(['knee'], 'r'), metabolic: false, fluid: 'none', crowned: false, wear: 'none', scan: 'film' }).total, 61, 0],
  ['colchicine total in a flare, normal kidneys', colchFlare({ egfr: 90, dialysis: false, clash: 'none', recent: false }).doses.reduce((a, b) => a + b, 0), 1.8, 1e-6],
  ['active azathioprine products with allopurinol at a quarter dose', activeMP(0.25, true), 0.909, 0.001],
  ['safe start limit at eGFR 40', startCap(40), 60, 0],
];
