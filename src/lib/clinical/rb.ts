import { normals, clamp } from '../longrun';
import { rng } from '../skin';
import type { SelfTest } from './types';

// Rheumatoid arthritis treatment and the disease outside the joints: pure math for the tools.
export const r1 = (v: number) => Math.round(v * 10) / 10;

/* ── methotrexate exposure ── */
/** Injected over tablet exposure at the same dose (Schiff 2014): 121, 114, 131, 141%. */
const RATIO: [number, number][] = [[10, 1.21], [15, 1.14], [20, 1.31], [25, 1.41]];
export function scOverOral(dose: number) {
  if (dose <= 10) return 1.21; if (dose >= 25) return 1.41;
  const i = RATIO.findIndex(([d]) => d >= dose); const [a, ra] = RATIO[i - 1], [b, rb] = RATIO[i];
  return ra + ((dose - a) / (b - a)) * (rb - ra);
}
export type Route = 'oral' | 'split' | 'sc';
/** Milligrams that arrive, counted as if injected. Split = two halves, each absorbed like a small dose (a model). */
export const arrives = (dose: number, route: Route) => (route === 'sc' ? dose : route === 'oral' ? dose / scOverOral(dose) : 2 * ((dose / 2) / scOverOral(dose / 2)));
/** Dose in a given week of a plan that starts at `start` and rises by `step` every `every` weeks to `top`. */
export const doseAt = (week: number, start: number, step: number, every: number, top: number) => Math.min(Math.max(start, top), start + step * Math.floor(Math.max(0, week) / Math.max(1, every)));
export const bsa = (kg: number, cm: number) => Math.sqrt((kg * cm) / 3600);

/* ── the first year ── */
export type Add = 'none' | 'hcq' | 'triple' | 'bio';
export interface Plan { dose: number; route: Route; folate: boolean; add: Add; pred: 0 | 5 | 10 }
export interface Pt { seed: number; name: string; age: number; job: string; cdai0: number; m: number; t: number; b: number; gut: number; liv: number }
export interface Visit { month: number; cdai: number; under: number; nausea: boolean; alt: number; plan: Plan | null; harm: number }
const NAMES: [string, string][] = [['Andre', 'line cook'], ['Lucia', 'school bus driver'], ['Pham', 'nail technician'], ['Joyce', 'retired teacher'], ['Marek', 'roofer'], ['Keisha', 'nurse on nights'], ['Ravi', 'pharmacist'], ['Ana', 'mother of twins'], ['Tom', 'citrus grower'], ['Leila', 'graduate student']];
export function patient(seed: number): Pt {
  const R = rng(seed * 7919 + 13); const [name, job] = NAMES[Math.floor(R() * NAMES.length) % NAMES.length];
  const age = job === 'retired teacher' ? 66 + Math.floor(R() * 9) : job === 'graduate student' ? 23 + Math.floor(R() * 6) : 31 + Math.floor(R() * 28);
  return { seed, name, job, age, cdai0: Math.round(23 + R() * 20), m: 0.35 + R() * 0.6, t: 0.2 + R() * 0.45, b: 0.3 + R() * 0.55, gut: R(), liv: R() };
}
/** Score the plan aims at once the drugs have settled, before any steroid. */
export function settles(p: Pt, q: Plan, sick: boolean) {
  const mg = arrives(q.dose, q.route) * (sick ? 0.75 : 1); let left = 1 - p.m * Math.pow(Math.min(1, mg / 18), 0.6);
  if (q.add === 'hcq') left *= 0.88; if (q.add === 'triple') left *= 1 - p.t; if (q.add === 'bio') left *= 1 - p.b;
  return p.cdai0 * left;
}
const PRED = { 0: 1, 5: 0.7, 10: 0.52 } as const;
/** Monthly visits. plans[i] is what was taken between visit i and i + 1. */
export function course(p: Pt, plans: Plan[]): Visit[] {
  const N = normals(p.seed + 41); let under = p.cdai0, harm = 0;
  const out: Visit[] = [{ month: 0, cdai: p.cdai0, under, nausea: false, alt: 22, plan: null, harm }];
  plans.forEach((q, i) => {
    const risk = (q.dose / 25) * (q.route === 'oral' ? 0.6 : q.route === 'split' ? 0.4 : 0.25) * (q.folate ? 0.74 : 1);
    const nausea = q.dose > 0 && p.gut < risk; const badLiver = q.dose > 0 && p.liv < (q.folate ? 0.06 : 0.24) * (q.dose / 15);
    const aim = settles(p, q, nausea); under = aim + (under - aim) * 0.5;
    const cdai = clamp(Math.round((under * PRED[q.pred] + N() * 1.4) * 1), 0, 76); harm += Math.max(0, cdai - 10) / 100;
    out.push({ month: i + 1, cdai, under, nausea, alt: Math.round(badLiver ? 74 + p.liv * 60 : 20 + ((p.seed * 5 + i * 3) % 12)), plan: q, harm });
  });
  return out;
}
export interface Coach { rule: string; text: string; next: Partial<Plan> }
/** What a treat-to-target reader would do at this visit. */
export function coach(v: Visit[], q: Plan): Coach {
  const now = v[v.length - 1]; const mo = now.month; const predRun = [...v].reverse().findIndex((x) => !x.plan || x.plan.pred === 0); const predMonths = predRun < 0 ? mo : predRun;
  const full = v.filter((x) => x.plan && x.plan.route === 'sc' && x.plan.dose >= 20).length; const addRun = [...v].reverse().findIndex((x) => !x.plan || x.plan.add !== q.add);
  if (mo === 0) return { rule: 'Day 1', text: 'Start methotrexate now with folic acid and set the date for 15 mg or more.', next: { dose: 10, route: 'oral', folate: true, add: 'none' } };
  if (now.alt > 60) return { rule: 'Liver', text: 'Liver enzyme raised: hold or halve the dose, give folic acid, ask about alcohol and other drugs, repeat in 2 weeks.', next: { dose: Math.max(7.5, Math.min(q.dose, 10)), folate: true } };
  if (!q.folate && q.dose > 0) return { rule: 'Folate', text: 'Methotrexate without folic acid: add it today.', next: { folate: true } };
  if (predMonths >= 3) return { rule: '3-month steroid limit', text: 'Prednisone for 3 months: stop it now. If the score then rises, the DMARD is too weak.', next: { pred: 0 } };
  if (now.nausea && q.route !== 'sc') return { rule: 'Nausea', text: 'Nausea makes people skip doses. Split the dose or inject it before you give up on the drug.', next: { route: 'sc' } };
  if (q.dose < 15) return { rule: '15 mg by week 6', text: 'The dose is still under 15 mg. Raise it: this is the commonest false failure.', next: { dose: 15 } };
  if (now.cdai <= 10 && q.pred > 0) return { rule: 'At target on steroid', text: 'At target, but on a crutch. Lower the prednisone and see whether it holds.', next: { pred: q.pred === 10 ? 5 : 0 } };
  if (now.cdai <= 10) return { rule: 'At target', text: 'Low activity or better. Keep the plan. Talk about less only after 6 months at target.', next: {} };
  if (mo >= 2 && (q.route !== 'sc' || q.dose < 20)) return { rule: 'Use the drug fully', text: 'Above target. Tablets flatten at 15 mg: inject, and go to 20 to 25 mg.', next: { route: 'sc', dose: Math.min(25, Math.max(20, q.dose + 5)) } };
  if (full >= 3 && q.add !== 'bio' && q.add !== 'triple') return { rule: 'Step up', text: 'Full injected dose and still above target after 3 to 6 months: add a biologic (preferred) or two more pills.', next: { add: 'bio' } };
  if (full >= 3 && (addRun < 0 ? mo : addRun) >= 4) return { rule: 'Second look', text: 'The added drug has had 4 months. Check that this is active disease, then change to another target.', next: { add: q.add === 'triple' ? 'bio' : q.add } };
  return { rule: 'Give it its time', text: 'A change was made. It needs about 3 months; look again next month.', next: {} };
}
export function autopilot(p: Pt): Visit[] {
  const plans: Plan[] = []; let q: Plan = { dose: 0, route: 'oral', folate: true, add: 'none', pred: 0 };
  for (let i = 0; i < 12; i++) { q = { ...q, ...coach(course(p, plans), q).next }; plans.push(q); }
  return course(p, plans);
}
/** 0 to 100: time at target from month 4, long steroid use, neglected folate. */
export function grade(v: Visit[]) {
  const late = v.filter((x) => x.month >= 4); const at = late.filter((x) => x.cdai <= 10).length; const pred = v.filter((x) => (x.plan?.pred ?? 0) > 0).length; const noFol = v.filter((x) => x.plan && x.plan.dose > 0 && !x.plan.folate).length;
  const share = late.length ? at / late.length : 0; return { share, pred, noFol, points: Math.round(clamp(100 * share - 8 * Math.max(0, pred - 3) - 4 * noFol, 0, 100)) };
}

/* ── the steroid bridge ── */
export type Pool = 'older' | 'mixed';
/** 1-year chance of a hospital infection in percent by daily dose (George 2020). */
export const INF: Record<Pool, [number, number, number, number]> = { older: [8.6, 11.0, 14.4, 17.7], mixed: [4.0, 5.2, 8.1, 10.6] };
export const doseBand = (mg: number) => (mg <= 0 ? 0 : mg <= 5 ? 1 : mg <= 10 ? 2 : 3);
/** Share with an event over `weeks` when the 1-year share is p (percent), constant rate. */
export const overWeeks = (p: number, weeks: number) => 100 * (1 - Math.pow(1 - clamp(p, 0, 99.9) / 100, Math.max(0, weeks) / 52));
export function bridge(mg: number, weeks: number, pool: Pool) {
  const base = overWeeks(INF[pool][0], weeks), on = overWeeks(INF[pool][doseBand(mg)], weeks); return { base, on, extra: Math.max(0, on - base), grams: r1((mg * 7 * weeks) / 1000) };
}
/** CDAI while methotrexate builds up, with and without prednisone tapered to zero at `weeks`. */
export function bridgeCurve(mg: number, weeks: number, t: number) {
  const slow = 12 + (32 - 12) * Math.pow(0.5, t / 6); const now = t < weeks ? mg * (weeks <= 12 ? 1 - t / weeks : 1) : 0; return { without: slow, with: slow * (1 - 0.55 * (now / (now + 6))) };
}

/* ── regimen board ── */
export type Prior = 'none' | 'low' | 'full' | 'tnf' | 'two';
export interface Reg { active: boolean; prior: Prior; preg: boolean; hf: boolean; hbc: boolean; lung: 'no' | 'mild' | 'worse'; lymph: boolean; smoke: boolean; infect: boolean }
export type Light = 'first' | 'ok' | 'care' | 'no';
export interface Tile { id: string; name: string; light: Light; why: string }
export const DRUGS: [string, string][] = [['hcq', 'Hydroxychloroquine'], ['ssz', 'Sulfasalazine'], ['mtx', 'Methotrexate'], ['lef', 'Leflunomide'], ['tnf', 'TNF blocker'], ['aba', 'Abatacept'], ['il6', 'IL-6 blocker'], ['rtx', 'Rituximab'], ['jak', 'JAK inhibitor']];
export function board(x: Reg): Tile[] {
  const late = x.prior === 'full' || x.prior === 'tnf' || x.prior === 'two'; const t: Record<string, [Light, string]> = {
    hcq: x.active ? ['ok', 'Mostly as part of triple therapy at this activity.'] : ['first', 'Preferred at low activity (conditional).'],
    ssz: x.active ? ['ok', 'Part of triple therapy, or when methotrexate is barred.'] : ['ok', 'Second choice at low activity (conditional).'],
    mtx: x.prior === 'none' ? (x.active ? ['first', 'First drug at moderate or high activity (strong).'] : ['ok', 'After the two milder pills at low activity.']) : x.prior === 'low' ? ['first', 'Not failed yet: raise to 15 mg or more, then inject.'] : ['ok', 'Keep it beside the new drug.'],
    lef: ['ok', 'After methotrexate (conditional). Watch the liver.'],
    tnf: x.prior === 'full' ? ['first', 'Add to methotrexate; any biologic is accepted here.'] : x.prior === 'tnf' ? ['care', 'Another class is preferred after a failure (conditional).'] : x.prior === 'two' ? ['care', 'Look for a target not yet tried.'] : ['care', 'Not before methotrexate at a full dose.'],
    aba: late ? ['first', 'Other target than TNF.'] : ['care', 'Not before methotrexate at a full dose.'], il6: late ? ['first', 'Best evidence when methotrexate cannot be used.'] : ['care', 'Not before methotrexate at a full dose.'],
    rtx: x.prior === 'tnf' || x.prior === 'two' ? ['first', 'US label: after a TNF blocker failed.'] : ['care', 'US label: only after a TNF blocker failed.'],
    jak: x.prior === 'tnf' || x.prior === 'two' ? ['ok', 'US label allows it now. Weigh heart, cancer, clots.'] : ['no', 'US label: only after a TNF blocker failed.'],
  };
  const set = (id: string, l: Light, why: string) => { const rank = { first: 0, ok: 1, care: 2, no: 3 }; if (rank[l] >= rank[t[id][0]]) t[id] = [l, why]; };
  const drop = (id: string) => { if (t[id][0] === 'first') t[id][0] = 'ok'; };
  if (x.smoke) set('jak', 'care', x.prior === 'tnf' || x.prior === 'two' ? 'Age 65 or more, or ever smoked: more heart attacks and cancers than with a TNF blocker.' : t.jak[1]);
  if (x.hf) { set('tnf', 'no', 'Heart failure class III or IV: another class (conditional).'); set('jak', 'care', t.jak[1]); }
  if (x.hbc) set('rtx', 'care', 'Positive core antibody: antiviral cover first (strong).');
  if (x.lymph) { (['tnf', 'aba', 'il6'] as const).forEach(drop); set('jak', 'no', 'Past lymphoma: rituximab is preferred; the class carries a cancer warning.'); if (late) t.rtx = [x.hbc ? 'care' : 'first', x.hbc ? 'Preferred after lymphoma, with antiviral cover first.' : 'Preferred after a past lymphoma (conditional).']; }
  if (x.infect) { ['tnf', 'aba', 'il6', 'rtx', 'jak'].forEach((i) => set(i, 'care', 'Serious infection within 12 months: add a conventional pill first (conditional).')); if (late) { t.ssz = ['first', 'After a serious infection, adding pills comes before a biologic (conditional).']; if (!x.preg) t.hcq = ['first', 'After a serious infection, adding pills comes before a biologic (conditional).']; } }
  if (x.lung === 'mild' && !x.preg) { if (t.mtx[0] !== 'first') t.mtx[1] = 'Mild stable lung disease: still preferred for the joints (conditional).'; else t.mtx[1] += ' Mild stable lung disease does not bar it.'; set('lef', 'care', 'Advised against as lung treatment; many avoid it here.'); }
  if (x.lung === 'worse') { set('mtx', 'care', 'Lung disease is moving: decide with the lung clinic.'); set('lef', 'no', 'Advised against with active lung scarring.'); set('tnf', 'care', 'Advised against as lung treatment.'); set('aba', 'care', 'Advised against as lung treatment in the US guideline.'); if (!x.infect) t.rtx = [x.hbc ? 'care' : 'first', x.hbc ? 'Serves lung and joints, with antiviral cover first.' : 'Serves lung and joints.']; }
  if (x.preg) {
    set('mtx', 'no', 'Harms a pregnancy. Stop at least 1 to 3 months before trying.'); set('lef', 'no', 'Harms a pregnancy. Needs a washout first.'); set('jak', 'no', 'Not in pregnancy: no safe data.');
    set('aba', 'care', 'May be used while trying, stop at conception (conditional).'); set('il6', 'care', 'May be used while trying, stop at conception (conditional).'); set('rtx', 'care', 'Only for organ-threatening disease in pregnancy.');
    t.hcq = ['first', 'Compatible (strong).']; t.ssz = ['first', 'Compatible (strong). Folic acid beside it.'];
    if (x.active && !x.hf && !x.infect && !x.lymph) t.tnf = ['first', 'Certolizumab hardly crosses the placenta (strong).'];
  }
  return DRUGS.map(([id, name]) => ({ id, name, light: t[id][0], why: t[id][1] }));
}

/* ── response rates ── */
export interface Trial { id: string; drug: string; who: string; when: string; on: [number, number, number]; off: [number, number, number]; src: string }
export const TRIALS: Trial[] = [
  { id: 'ada', drug: 'Adalimumab', who: 'after methotrexate', when: 'month 6', on: [63, 39, 21], off: [30, 10, 3], src: 'rb-ada' },
  { id: 'tcz', drug: 'Tocilizumab 8 mg/kg', who: 'after methotrexate', when: 'week 24', on: [59, 44, 22], off: [27, 11, 2], src: 'rb-tcz13' },
  { id: 'aba', drug: 'Abatacept', who: 'after methotrexate', when: 'month 6', on: [68, 40, 20], off: [40, 17, 7], src: 'rb-aba' },
  { id: 'upa', drug: 'Upadacitinib', who: 'after methotrexate', when: 'week 12', on: [71, 45, 25], off: [36, 15, 5], src: 'rb-upa20' },
  { id: 'rtx', drug: 'Rituximab', who: 'after a TNF blocker', when: 'week 24', on: [51, 27, 12], off: [18, 5, 1], src: 'rb-reflex' },
  { id: 'tcz2', drug: 'Tocilizumab 8 mg/kg', who: 'after a TNF blocker', when: 'week 24', on: [50, 29, 12], off: [10, 4, 1], src: 'rb-tcz13' },
  { id: 'aba2', drug: 'Abatacept', who: 'after a TNF blocker', when: 'month 6', on: [50, 20, 10], off: [20, 4, 2], src: 'rb-aba' },
  { id: 'upa2', drug: 'Upadacitinib', who: 'after a biologic', when: 'week 12', on: [65, 34, 12], off: [28, 12, 7], src: 'rb-upa20' },
];
export const nnt = (a: number, b: number) => (a > b ? 100 / (a - b) : 0);

/* ── JAK rates ── */
export type Out = 'mace' | 'cancer' | 'lung' | 'death' | 'dvt';
/** Events per 100 patient-years: tofacitinib 5 mg twice a day, TNF blocker (US label). */
export const JAK: Record<Out, { l: string; tofa: number; tnf: number }> = {
  mace: { l: 'heart attack, stroke or heart death', tofa: 0.91, tnf: 0.79 }, cancer: { l: 'cancer (without skin)', tofa: 1.13, tnf: 0.77 }, lung: { l: 'lung cancer, ever smoked', tofa: 0.48, tnf: 0.27 }, death: { l: 'death', tofa: 0.88, tnf: 0.69 }, dvt: { l: 'leg vein clot', tofa: 0.22, tnf: 0.16 },
};
/** People out of `n` with an event after `years` at a rate per 100 patient-years. */
export const people = (rate: number, years: number, n = 1000) => n * (1 - Math.exp((-rate / 100) * Math.max(0, years)));

/* ── tapering ── */
export type Taper = 'keepT' | 'stopT' | 'taperT' | 'keepC' | 'halfC';
export const TAPER: Record<Taper, { l: string; p: number; hue: number; src: string }> = {
  keepT: { l: 'TNF blocker kept', p: 18.2, hue: 150, src: 'POET' }, stopT: { l: 'TNF blocker stopped', p: 51.2, hue: 352, src: 'POET' }, taperT: { l: 'TNF blocker tapered to a stop', p: 63, hue: 20, src: 'ARCTIC REWIND' }, keepC: { l: 'Pills kept', p: 6, hue: 150, src: 'ARCTIC REWIND' }, halfC: { l: 'Pills halved', p: 25, hue: 38, src: 'ARCTIC REWIND' },
};
/** Months to flare for 100 people so that about p of 100 flare in 12 months; 99 = none seen. */
export function flares(p: number, seed: number) {
  const k = -Math.log(1 - clamp(p, 0, 99) / 100) / 12; const R = rng(seed * 131 + 7); const u = Array.from({ length: 100 }, (_, i) => (i + 0.5) / 100);
  for (let i = 99; i > 0; i--) { const j = Math.floor(R() * (i + 1)) % (i + 1); [u[i], u[j]] = [u[j], u[i]]; }
  return u.map((v) => { const t = k > 0 ? -Math.log(1 - v) / k : 99; return t <= 12 ? t : 99; });
}

/* ── heart ── */
export const heart = (base: number, counted: boolean) => clamp(counted ? base : base * 1.5, 0, 100);

/* ── lungs ── */
export interface Lung { late: boolean; male: boolean; smoke: boolean; ab: boolean; active: boolean; heavy: boolean; cough: boolean }
export const lungCount = (x: Lung) => [x.late, x.male, x.smoke, x.ab, x.active, x.heavy].filter(Boolean).length;
export type Slice = 'normal' | 'uip' | 'nsip' | 'emph';
export const SLICES: Slice[] = ['uip', 'nsip', 'normal', 'emph'];
/** Marks inside one lung drawn as an ellipse with half-axes 1: x, y, size, kind. */
export function slice(kind: Slice, seed: number) {
  const R = rng(seed * 977 + SLICES.indexOf(kind) * 17 + 3); const out: { x: number; y: number; r: number; k: 'hole' | 'line' | 'haze' | 'void' | 'vessel' }[] = [];
  const put = (n: number, f: () => { x: number; y: number; r: number; k: 'hole' | 'line' | 'haze' | 'void' | 'vessel' }) => { for (let i = 0; i < n; i++) out.push(f()); };
  put(16, () => { const a = R() * 6.283, d = 0.12 + R() * 0.6; return { x: Math.cos(a) * d, y: Math.sin(a) * d, r: 0.02 + R() * 0.025, k: 'vessel' }; });
  const low = () => 0.15 + R() * 2.84; // angle on the back half (y down)
  if (kind === 'uip') { put(46, () => { const a = low(), d = 0.74 + R() * 0.17; return { x: Math.cos(a) * d, y: Math.sin(a) * d, r: 0.045 + R() * 0.035, k: 'hole' }; }); put(18, () => { const a = low(), d = 0.5 + R() * 0.22; return { x: Math.cos(a) * d, y: Math.sin(a) * d, r: 0.09 + R() * 0.08, k: 'line' }; }); }
  if (kind === 'nsip') { put(34, () => { const a = low(), d = 0.32 + R() * 0.38; return { x: Math.cos(a) * d, y: Math.sin(a) * d, r: 0.13 + R() * 0.09, k: 'haze' }; }); put(16, () => { const a = low(), d = 0.35 + R() * 0.3; return { x: Math.cos(a) * d, y: Math.sin(a) * d, r: 0.07 + R() * 0.06, k: 'line' }; }); }
  if (kind === 'emph') put(20, () => { const a = R() * 6.283, d = R() * 0.72; return { x: Math.cos(a) * d, y: Math.sin(a) * d, r: 0.06 + R() * 0.09, k: 'void' }; });
  return out;
}
/** Shuffled pick from a list that never repeats twice in a row. */
export function pick<T>(list: T[], seed: number): T {
  const n = list.length; const round = Math.floor(seed / n); const R = rng(round * 271 + 5); const a = list.map((_, i) => i);
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)) % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return list[a[((seed % n) + n) % n]];
}

export const TESTS: SelfTest[] = [
  ['methotrexate 7.5 mg, +2.5 mg every 2 weeks, week 6', doseAt(6, 7.5, 2.5, 2, 25), 15, 0.001],
  ['methotrexate 20 mg by mouth, injected equivalent', arrives(20, 'oral'), 15.27, 0.01],
  ['child 41 kg, 150 cm, 10 mg per square meter', 10 * bsa(41, 150), 13.07, 0.01],
  ['number needed to treat, ACR20 63 vs 30', nnt(63, 30), 3.03, 0.01],
  ['rate 1.13 per 100 patient-years, 1,000 people, 4 years', people(1.13, 4), 44.19, 0.05],
  ['1-year 14.4% over 26 weeks', overWeeks(14.4, 26), 7.48, 0.01],
  ['heart score 8% times 1.5', heart(8, false), 12, 0.001],
  ['flares in 12 months at 51.2%', flares(51.2, 3).filter((t) => t <= 12).length, 51, 0.5],
];
