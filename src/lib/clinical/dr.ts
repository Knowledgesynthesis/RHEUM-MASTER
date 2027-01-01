import { approach, clamp } from '@/lib/longrun';
import { rng } from '@/lib/skin';
import type { SelfTest } from './types';

// Drugs and safety: pure math and rules for the tools.
const gen = (seed: number) => { const r = rng(seed * 7919 + 31); r(); r(); return r; };
const pick = <T,>(r: () => number, a: readonly T[]): T => a[Math.min(a.length - 1, Math.floor(r() * a.length))];
const int = (r: () => number, lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));
export const r1 = (v: number) => Math.round(v * 10) / 10;
export const r0 = (v: number) => Math.round(v);

/* ═════════ methotrexate orders ═════════ */
export type Slot = 'dose' | 'often' | 'why' | 'strength' | 'supply' | 'other' | 'body';
export interface Opt { t: string; bad: 0 | 1 | 2; why: string }
export interface Line { slot: Slot; label: string; opts: Opt[]; start: number }
export interface Order { name: string; age: number; child: boolean; weight: number; lines: Line[]; worst: Slot }
const PEOPLE = [['Rosa', 77, 62], ['Dennis', 58, 91], ['Wei', 44, 57], ['Fatima', 66, 74], ['Carl', 81, 69], ['Nadine', 35, 66], ['Theo', 8, 27], ['Priya', 13, 44]] as const;
const OFTEN: Opt[] = [
  { t: 'every day', bad: 2, why: 'A weekly drug written as a daily one. This error has killed.' },
  { t: 'as directed', bad: 1, why: 'Nobody can check it, and daily is how most drugs are taken.' },
  { t: 'once a week', bad: 1, why: 'Right rhythm, but without a weekday it drifts.' },
  { t: 'once a week, on Monday', bad: 0, why: 'One named day. Clear for patient, pharmacy and ward.' },
];
const WHY: Opt[] = [
  { t: '(no reason given)', bad: 1, why: 'With a reason on the label the pharmacist can spot a daily cancer-type order.' },
  { t: 'for arthritis', bad: 0, why: 'The reason tells everyone that it must be weekly.' },
];
const STRENGTH: Opt[] = [
  { t: '2.5 mg and 10 mg tablets', bad: 1, why: 'Two strengths get mixed up: four times the dose.' },
  { t: '2.5 mg tablets only', bad: 0, why: 'One strength, one count.' },
];
const SUPPLY: Opt[] = [
  { t: '90 days, 3 refills', bad: 1, why: 'A large stock at home and a year without blood tests.' },
  { t: '4 weeks, next after blood tests', bad: 0, why: 'The refill is tied to the tests.' },
];
const OTHER: Opt[] = [
  { t: 'trimethoprim-sulfamethoxazole, 7 days', bad: 2, why: 'Two antifolates, and slower removal: fatal marrow failure has followed.' },
  { t: 'ibuprofen 800 mg three times a day', bad: 1, why: 'It can lower kidney function, and the kidney removes methotrexate.' },
  { t: 'no folic acid', bad: 1, why: 'Without it 25 instead of 10 of 100 stop the drug.' },
  { t: 'folic acid 1 mg daily', bad: 0, why: 'Right. Another antibiotic can replace the sulfa drug if one is needed.' },
];
const BODY: Opt[] = [
  { t: 'creatinine clearance 28 mL/min', bad: 2, why: 'The drug cannot leave. Use another drug.' },
  { t: 'vomiting for 2 days', bad: 2, why: 'Dry kidneys hold the drug back. Skip this week.' },
  { t: 'clearance 96 mL/min, well', bad: 0, why: 'Above 90 mL/min the label sees no extra kidney risk.' },
];
const doseOpts = (child: boolean, bsa: number, kg: number): Opt[] => child
  ? [{ t: `${kg} mg`, bad: 2, why: 'This counts kilograms. The child dose is per square meter.' }, { t: `${Math.round((bsa * 10) / 2.5) * 2.5} mg`, bad: 0, why: `10 mg per square meter times ${bsa} square meters, rounded to whole tablets.` }]
  : [{ t: '50 mg', bad: 2, why: 'Far above the arthritis range. Above 20 mg a week marrow harm already rises.' }, { t: '15 mg', bad: 0, why: 'Six tablets. Within the range: 7.5 to start, at least 15 by week 6.' }];
const DEADLY: Slot[] = ['often', 'other', 'body', 'dose'];
/** An order with exactly one deadly line and up to two weak ones. */
export function order(seed: number): Order {
  const r = gen(seed); const [name, age, weight] = pick(r, PEOPLE); const child = age < 18; const bsa = child ? r1(Math.sqrt((weight * (age < 10 ? 133 : 155)) / 3600)) : 0;
  const worst = DEADLY[(seed + int(r, 0, 1)) % DEADLY.length]; const weak = (['why', 'strength', 'supply', 'often', 'other'] as Slot[]).filter((s) => s !== worst); const w1 = pick(r, weak), w2 = pick(r, weak);
  const at = (slot: Slot, opts: Opt[]) => { const ok = opts.findIndex((o) => o.bad === 0); if (slot === worst) { const d = opts.map((o, i) => [o.bad, i]).filter(([b]) => b === 2); return pick(r, d)[1]; } if (slot === w1 || slot === w2) { const d = opts.map((o, i) => [o.bad, i]).filter(([b]) => b === 1); return d.length ? pick(r, d)[1] : ok; } return ok; };
  const L = (slot: Slot, label: string, opts: Opt[]): Line => ({ slot, label, opts, start: at(slot, opts) });
  return { name, age, child, weight, worst, lines: [L('strength', 'Methotrexate', STRENGTH), L('dose', 'Dose', doseOpts(child, bsa, weight)), L('often', 'How often', OFTEN), L('why', 'Reason', WHY), L('supply', 'Supply', SUPPLY), L('other', 'With', OTHER), L('body', 'Today', BODY)] };
}
/** Number of doses that reach the week, and a stack: each dose leaves cells with a half-life of 6 days (a model). */
export function stack(days: boolean[], weeks = 4) {
  const out: [number, number][] = []; let v = 0;
  for (let d = 0; d <= weeks * 7; d += 1) { if (d < weeks * 7 && days[d % 7]) v += 1; out.push([d, v]); v *= Math.pow(0.5, 1 / 6); }
  return out;
}

/* ═════════ blood results on methotrexate ═════════ */
export type Call = 'go' | 'repeat' | 'hold';
export interface Labs { alt: number /* times ULN */; wbc: number; plt: number; egfr0: number; egfr: number; sign: string; cough: boolean; sores: boolean }
export function labCall(x: Labs): { call: Call; why: string[] } {
  const hold: string[] = [], rep: string[] = [];
  if (x.cough) hold.push('New dry cough with short breath: stop and image today, for pneumonitis and infection.');
  if (x.alt > 3) hold.push('ALT above 3 times normal: hold, look for alcohol, virus and other drugs.');
  else if (x.alt > 2) rep.push('ALT between 2 and 3 times normal: same or lower dose, repeat in 2 to 4 weeks, draw it just before a dose.');
  if (x.wbc < 3.5) hold.push('White cells under 3.5: hold, look at neutrophils, repeat within days.');
  if (x.plt < 140) hold.push('Platelets under 140: hold and repeat.');
  const fall = 1 - x.egfr / Math.max(1, x.egfr0);
  if (x.egfr < 30) hold.push('eGFR under 30: this drug is the wrong one.');
  else if (fall > 0.23) hold.push('Kidney function fell by a quarter: hold until the cause is found.');
  else if (x.egfr < 60) rep.push('eGFR under 60: lower the dose and watch more often.');
  if (x.sores && !hold.length) rep.push('Mouth sores: check the weekly rhythm and the counts, raise folic acid, lower the dose if they stay.');
  return hold.length ? { call: 'hold', why: [...hold, ...rep] } : rep.length ? { call: 'repeat', why: rep } : { call: 'go', why: ['All within limits. Next set in 2 to 3 months (children 3 to 4), sooner after a dose change.'] };
}
const SIGNS = ['feels well', 'tired on Tuesdays', 'hair a little thinner', 'nausea after the dose', 'no complaints'];
export function labs(seed: number): Labs {
  const r = gen(seed + 400); const kind = (seed * 3 + int(r, 0, 1)) % 8; const egfr0 = int(r, 62, 105);
  const x: Labs = { alt: r1(0.4 + r() * 0.9), wbc: r1(4.4 + r() * 4), plt: int(r, 170, 340), egfr0, egfr: Math.round(egfr0 * (0.94 + r() * 0.08)), sign: pick(r, SIGNS), cough: false, sores: false };
  if (kind === 0) x.alt = r1(3.3 + r() * 2); if (kind === 1) x.alt = r1(2.2 + r() * 0.7); if (kind === 2) x.wbc = r1(1.9 + r() * 1.4); if (kind === 3) x.egfr = Math.round(egfr0 * (0.45 + r() * 0.25));
  if (kind === 4) { x.egfr0 = int(r, 50, 57); x.egfr = x.egfr0 - int(r, 0, 3); } if (kind === 5) { x.cough = true; x.sign = 'dry cough for 4 days, short of breath'; } if (kind === 6 && r() < 0.6) { x.sores = true; x.sign = 'sores in the mouth'; }
  return x;
}

/* ═════════ test calendar ═════════ */
export interface Check { id: string; drug: string; what: string; hue: number; first: number[]; later: number[]; note: string }
const every = (n: number, from = 0) => Array.from({ length: 12 }, (_, i) => i).filter((i) => i >= from && (i - from) % n === 0);
const all = every(1);
export const CHECKS: Check[] = [
  { id: 'mtx', drug: 'Methotrexate', what: 'Counts, ALT, creatinine', hue: 48, first: [0, 1, 2, 4, 6, 8, 10], later: every(3), note: 'UK: every 1 to 2 weeks until stable, then every 2 to 3 months. US children: at 1 to 2 months, then every 3 to 4.' },
  { id: 'lef', drug: 'Leflunomide', what: 'ALT, counts, blood pressure', hue: 20, first: [0, 1, 2, 3, 4, 5, 6, 8, 10], later: every(2), note: 'Monthly for 6 months, then every 6 to 8 weeks (label).' },
  { id: 'ssz', drug: 'Sulfasalazine', what: 'Counts, liver tests', hue: 32, first: [0, 1, 2, 3, 4, 5, 8, 11], later: every(3), note: 'Every second week for 3 months, monthly for 3, then every 3 months (label).' },
  { id: 'aza', drug: 'Azathioprine', what: 'Counts', hue: 262, first: all, later: all, note: 'Gene test first. Weekly for a month, twice a month for two, then monthly (label).' },
  { id: 'hcq', drug: 'Hydroxychloroquine', what: 'Eyes (OCT)', hue: 204, first: [0], later: [0], note: 'At the start, then yearly, at the latest from year 5; earlier with kidney disease or tamoxifen.' },
  { id: 'tcz', drug: 'Tocilizumab', what: 'Neutrophils, platelets, ALT, lipids', hue: 168, first: [0, 1, 4, 7, 10], later: every(3), note: 'At 4 to 8 weeks, then every 3 months (label).' },
  { id: 'jak', drug: 'Tofacitinib', what: 'Counts, lipids, liver', hue: 330, first: [0, 1, 4, 7, 10], later: every(3), note: 'At 4 to 8 weeks, then every 3 months. Skin check each year (label).' },
];

/* ═════════ kidney ═════════ */
/** Cockcroft-Gault, mL/min. */
export const crcl = (age: number, kg: number, cr: number, female: boolean) => ((140 - age) * kg * (female ? 0.85 : 1)) / (72 * Math.max(0.2, cr));
export interface KDrug { id: string; name: string; zones: [number, 'go' | 'care' | 'stop', string][] }
/** zones from high to low: [lower bound of the zone, state, text] */
export const KIDNEY: KDrug[] = [
  { id: 'mtx', name: 'Methotrexate', zones: [[90, 'go', 'Usual dose.'], [60, 'care', 'Label: risk starts under 90. Watch closely.'], [30, 'care', 'Lower dose or another drug. Serious events were twice as frequent as on hydroxychloroquine under 60, 2.8 times under 45.'], [0, 'stop', 'Use another drug.']] },
  { id: 'nsaid', name: 'NSAIDs', zones: [[60, 'go', 'Shortest course that works.'], [30, 'care', 'Avoid long courses, above all beside methotrexate or an ACE inhibitor.'], [0, 'stop', 'Avoid.']] },
  { id: 'hcq', name: 'Hydroxychloroquine', zones: [[60, 'go', 'Up to 5 mg/kg a day.'], [0, 'care', 'Builds up: lower dose, and eye checks each year from the start.']] },
  { id: 'voc', name: 'Voclosporin', zones: [[46, 'go', 'Check eGFR every 2 weeks for a month, then monthly.'], [0, 'stop', 'Label: not at 45 or less unless benefit exceeds risk.']] },
  { id: 'upa', name: 'Upadacitinib', zones: [[15, 'go', 'No change for arthritis.'], [0, 'stop', 'Not recommended under 15.']] },
  { id: 'bio', name: 'Antibodies, -cepts', zones: [[0, 'go', 'Not removed by the kidney: no change.']] },
];
export const zoneOf = (d: KDrug, v: number) => d.zones.find(([lo]) => v >= lo) ?? d.zones[d.zones.length - 1];

/* ═════════ thiopurine genes ═════════ */
export type Gene = 'n' | 'i' | 'p';
export function thiopurine(t: Gene, n: Gene): { lo: number; hi: number; kind: string; drug: boolean } {
  if (t === 'p' || n === 'p') return { lo: 0, hi: 0, kind: 'poor', drug: false };
  if (t === 'i' && n === 'i') return { lo: 0.2, hi: 0.5, kind: 'both intermediate', drug: true };
  if (t === 'i' || n === 'i') return { lo: 0.3, hi: 0.8, kind: 'one intermediate', drug: true };
  return { lo: 1, hi: 1, kind: 'normal', drug: true };
}
export function azaDose(kg: number, perKg: number, t: Gene, n: Gene, allo: boolean) {
  const g = thiopurine(t, n); const full = kg * perKg; const a: [number, number] = allo ? [1 / 4, 1 / 3] : [1, 1];
  return { ...g, full, from: full * g.lo * a[0], to: full * g.hi * a[1] };
}

/* ═════════ steroids ═════════ */
export interface Steroid { id: string; name: string; eq: number; hours: [number, number]; tab: number }
export const STEROIDS: Steroid[] = [
  { id: 'hc', name: 'Hydrocortisone', eq: 20, hours: [8, 12], tab: 5 }, { id: 'pred', name: 'Prednisone', eq: 5, hours: [12, 36], tab: 1 }, { id: 'mp', name: 'Methylprednisolone', eq: 4, hours: [12, 36], tab: 4 },
  { id: 'tri', name: 'Triamcinolone', eq: 4, hours: [12, 36], tab: 4 }, { id: 'dex', name: 'Dexamethasone', eq: 0.5, hours: [36, 72], tab: 0.5 },
];
const sOf = (id: string) => STEROIDS.find((s) => s.id === id) ?? STEROIDS[1];
export const toPred = (id: string, mg: number) => (mg / sOf(id).eq) * 5;
export const swap = (from: string, mg: number, to: string) => (mg / sOf(from).eq) * sOf(to).eq;
export const doseWord = (p: number) => (p <= 0 ? 'none' : p <= 7.5 ? 'low' : p <= 30 ? 'medium' : p <= 100 ? 'high' : p < 250 ? 'very high' : 'pulse');
/** Serious infections in one year of 100 (George 2020): Medicare and Optum. */
export const INFECT = { older: [8.6, 11.0, 14.4, 17.7], younger: [4.0, 5.2, 8.1, 10.6] } as const;
export const infBand = (p: number) => (p <= 0 ? 0 : p <= 5 ? 1 : p <= 10 ? 2 : 3);
/** First-year cardiovascular disease, of 100 (Pujades-Rodriguez 2020). */
export const heartRisk = (p: number) => (p <= 0 ? 1.4 : p < 5 ? 3.8 : p < 15 ? 4.8 : p < 25 ? 7.2 : 8.9);
export interface Organ { id: string; name: string; level: 0 | 1 | 2 | 3; text: string }
export function harms(p: number, months: number): Organ[] {
  const on = p > 0; const L = (c: number): 0 | 1 | 2 | 3 => (!on ? 0 : clamp(c, 0, 3) as 0 | 1 | 2 | 3); const long = months >= 1;
  return [
    { id: 'eye', name: 'Eyes', level: L((months >= 6 ? 1 : 0) + (p > 7.5 ? 1 : 0) + (months >= 24 ? 1 : 0)), text: 'Cataract is seen even under 5 mg a day; glaucoma above 7.5 mg. 15% of long users reported a cataract. Eye visit each year.' },
    { id: 'mind', name: 'Mood, sleep', level: L(p > 30 ? 3 : p > 7.5 ? 2 : 1), text: 'Poor sleep rises with each step; low mood above 7.5 mg. With high doses it can begin within days.' },
    { id: 'face', name: 'Face, weight', level: L((p >= 5 ? 1 : 0) + (long && p > 7.5 ? 1 : 0) + (months >= 3 && p > 7.5 ? 1 : 0)), text: 'Weight gain from 5 mg a day; a round face rises with the dose. 70% of long users report weight gain.' },
    { id: 'lung', name: 'Infection', level: L(infBand(p)), text: `Serious infection in a year, older adults: ${INFECT.older[infBand(p)]} of 100, and 8.6 without steroid.${p >= 30 && long ? ' At this dose and time think of Pneumocystis prevention.' : ''}` },
    { id: 'heart', name: 'Heart', level: L(p < 5 ? 1 : p < 15 ? 2 : 3), text: `Heart or vessel disease in the first year: ${heartRisk(p)} of 100, and 1.4 without steroid. Part of the gap is the disease itself.` },
    { id: 'sugar', name: 'Sugar, pressure', level: L(p > 30 ? 3 : p > 7.5 ? 2 : 1), text: 'Sugar climbs in the afternoon after a morning dose: check it after lunch. Blood pressure rises above 7.5 mg.' },
    { id: 'gland', name: 'Adrenal gland', level: L(months < 1 ? 0 : p < 4 ? 1 : months < 6 ? 2 : 3), text: months < 1 ? 'Under 3 to 4 weeks the gland wakes by itself.' : 'After a month or more the gland may sleep. In asthma 1% failed a test under 28 days and 27% after a year. Never stop at once.' },
    { id: 'bone', name: 'Bone', level: L((p >= 2.5 ? 1 : 0) + (months >= 3 ? 1 : 0) + (p > 7.5 && months >= 3 ? 1 : 0)), text: 'Bone is lost fastest in the first months. 12% of long users reported a fracture. Plan protection when 3 months are likely.' },
    { id: 'skin', name: 'Skin, muscle', level: L((p > 5 ? 1 : 0) + (months >= 6 ? 1 : 0) + (p > 20 ? 1 : 0)), text: 'Bruises and thin skin rise with dose and time. Weak thighs without raised CK suggest steroid myopathy.' },
  ];
}
export interface Step { week: number; dose: number }
/** Taper from ESE/ES 2024. pace 0 = fastest allowed, 1 = slowest allowed. Ends at 0. */
export function taper(start: number, pace: number): Step[] {
  const out: Step[] = [{ week: 0, dose: start }]; let d = start, w = 0; const slow = Math.round(1 + clamp(pace, 0, 1) * 3);
  for (let i = 0; i < 120 && d > 0; i++) {
    const [cut, wait] = d > 40 ? [pace < 0.5 ? 10 : 5, 1] : d > 20 ? [5, 1] : d > 10 ? [2.5, slow] : d > 5 ? [1, slow] : [1, 4];
    const floor = d > 40 ? 40 : d > 20 ? 20 : d > 10 ? 10 : d > 5 ? 5 : 0; w += wait; d = Math.max(floor, r1(d - cut)); out.push({ week: w, dose: d });
  }
  return out;
}
export const grams = (s: Step[]) => s.slice(1).reduce((a, x, i) => a + s[i].dose * 7 * (x.week - s[i].week), 0) / 1000;
export const doseOn = (s: Step[], week: number) => { let d = s[0].dose; s.forEach((x) => { if (week >= x.week) d = x.dose; }); return d; };
/** Morning cortisol after reaching a physiologic dose: starts low, returns with a half-time that grows with months of use (a model). */
export const halfBack = (months: number) => clamp(0.4 + months * 0.13, 0.4, 5);
export const cortisol = (months: number, t: number, factor = 1) => approach(months < 1 ? 11 : Math.max(1.5, 7 - months * 0.3), 15, halfBack(months) * factor, Math.max(0, t));
export const cortZone = (v: number) => (v > 10 ? 2 : v >= 5 ? 1 : 0);

/* ═════════ names ═════════ */
export type Mol = 'decoy' | 'mab' | 'peg' | 'jak' | 'new';
export interface DrugName { name: string; cut: [string, string, string]; mol: Mol; target: string; how: string; real: boolean }
const REAL: DrugName[] = [
  { name: 'etanercept', cut: ['eta', 'ner', 'cept'], mol: 'decoy', target: 'TNF', how: 'Under the skin once a week', real: true },
  { name: 'abatacept', cut: ['aba', 'ta', 'cept'], mol: 'decoy', target: 'CD80/86 (T-cell signal)', how: 'Under the skin weekly, or IV every 4 weeks', real: true },
  { name: 'adalimumab', cut: ['ada', 'li', 'mumab'], mol: 'mab', target: 'TNF', how: 'Under the skin every 2 weeks', real: true },
  { name: 'infliximab', cut: ['inf', 'li', 'ximab'], mol: 'mab', target: 'TNF', how: 'IV every 4 to 8 weeks', real: true },
  { name: 'golimumab', cut: ['go', 'li', 'mumab'], mol: 'mab', target: 'TNF', how: 'Under the skin monthly, or IV', real: true },
  { name: 'certolizumab pegol', cut: ['certo', 'lizumab', ' pegol'], mol: 'peg', target: 'TNF', how: 'Under the skin every 2 or 4 weeks', real: true },
  { name: 'tocilizumab', cut: ['toci', 'li', 'zumab'], mol: 'mab', target: 'IL-6 receptor', how: 'IV every 4 weeks, or under the skin every 1 or 2 weeks', real: true },
  { name: 'rituximab', cut: ['ri', 'tu', 'ximab'], mol: 'mab', target: 'CD20 (B cells)', how: 'IV twice, 2 weeks apart', real: true },
  { name: 'secukinumab', cut: ['secu', 'ki', 'numab'], mol: 'mab', target: 'IL-17', how: 'Under the skin every 4 weeks, or IV', real: true },
  { name: 'guselkumab', cut: ['gusel', 'k', 'umab'], mol: 'mab', target: 'IL-23', how: 'Under the skin every 8 weeks', real: true },
  { name: 'belimumab', cut: ['be', 'li', 'mumab'], mol: 'mab', target: 'BLyS (B-cell growth)', how: 'Under the skin weekly, or IV monthly', real: true },
  { name: 'anifrolumab', cut: ['ani', 'fro', 'lumab'], mol: 'mab', target: 'Interferon receptor', how: 'IV every 4 weeks, or under the skin weekly', real: true },
  { name: 'tofacitinib', cut: ['tofa', 'ci', 'tinib'], mol: 'jak', target: 'JAK1 and JAK3', how: 'By mouth twice a day', real: true },
  { name: 'upadacitinib', cut: ['upada', 'ci', 'tinib'], mol: 'jak', target: 'JAK1', how: 'By mouth once a day', real: true },
  { name: 'baricitinib', cut: ['bari', 'ci', 'tinib'], mol: 'jak', target: 'JAK1 and JAK2', how: 'By mouth once a day', real: true },
];
const HEAD = ['zor', 'vela', 'quin', 'talo', 'brexa', 'munti', 'oxa', 'rovi'];
export const TARGETS: Record<string, string[]> = { TNF: [], 'IL-6 receptor': [], 'IL-17': [], 'CD20 (B cells)': [], JAK1: [] };
export function drugName(seed: number): DrugName {
  const r = gen(seed + 90); if (seed % 4 !== 0) return REAL[(seed * 7 + 3) % REAL.length];
  const h = pick(r, HEAD); const end = pick(r, ['tug', 'bart', 'mig', 'ment'] as const);
  const t = { tug: 'a cytokine; natural antibody form', bart: 'a cytokine; engineered antibody', mig: 'two or more targets, one a cytokine', ment: 'a cytokine; antibody fragment' }[end];
  return { name: `${h}ki${end}`, cut: [h, 'ki', end], mol: 'new', target: t, how: 'An invented name, built by the rules since December 2021', real: false };
}
export const MOLS: { v: Mol; l: string; why: string }[] = [
  { v: 'decoy', l: 'Receptor decoy', why: '-cept: the catching end of a receptor on an antibody tail.' }, { v: 'mab', l: 'Antibody (old name)', why: '-mab: a whole antibody, named before December 2021.' },
  { v: 'peg', l: 'Fragment with PEG', why: 'pegol: a fragment without a tail, wrapped in polyethylene glycol.' }, { v: 'jak', l: 'JAK pill', why: '-citinib: a small molecule that blocks Janus kinases inside the cell.' },
  { v: 'new', l: 'Antibody (new name)', why: '-tug, -bart, -mig and -ment replaced -mab for names given since December 2021.' },
];

/* ═════════ who cannot have what ═════════ */
export type Cls = 'tnfab' | 'etn' | 'aba' | 'il6' | 'il17' | 'il23' | 'rtx' | 'jak';
export const CLS: { v: Cls; l: string; ex: string; hue: number }[] = [
  { v: 'tnfab', l: 'TNF antibody', ex: 'adalimumab', hue: 352 }, { v: 'etn', l: 'TNF decoy', ex: 'etanercept', hue: 20 }, { v: 'aba', l: 'T-cell brake', ex: 'abatacept', hue: 204 }, { v: 'il6', l: 'IL-6 blocker', ex: 'tocilizumab', hue: 168 },
  { v: 'il17', l: 'IL-17 blocker', ex: 'secukinumab', hue: 48 }, { v: 'il23', l: 'IL-23 blocker', ex: 'guselkumab', hue: 90 }, { v: 'rtx', l: 'B-cell remover', ex: 'rituximab', hue: 262 }, { v: 'jak', l: 'JAK inhibitor', ex: 'upadacitinib', hue: 330 },
];
export interface Hist { id: string; t: string; no: Partial<Record<Cls, string>> }
export const HIST: Hist[] = [
  { id: 'ms', t: 'optic neuritis 3 years ago', no: { tnfab: 'TNF blockers can start or worsen demyelinating disease.', etn: 'TNF blockers can start or worsen demyelinating disease.' } },
  { id: 'hf', t: 'heart failure, class III', no: { tnfab: 'New and worse heart failure is on the label.', etn: 'New and worse heart failure is on the label.', jak: 'With a sick heart the boxed warning for heart events weighs most.' } },
  { id: 'ibd', t: 'active Crohn disease', no: { il17: 'IL-17 blockers can start or worsen bowel disease.', etn: 'Etanercept does not treat the bowel.' } },
  { id: 'div', t: 'two bouts of diverticulitis', no: { il6: 'Gut perforation, mostly from diverticulitis.', jak: 'The label also names perforation in people with diverticulitis.' } },
  { id: 'clot', t: 'a leg clot last year, unprovoked', no: { jak: 'Clots are in the boxed warning.' } },
  { id: 'smoke', t: 'smokes 20 a day, age 68', no: { jak: 'Heart events, clots and lung cancer were concentrated in older people and smokers.' } },
  { id: 'hbv', t: 'HBsAg negative, core antibody positive, no antiviral yet', no: { rtx: 'High risk of hepatitis B reactivation: antiviral first.' } },
  { id: 'igg', t: 'IgG 380 mg/dL and repeated pneumonia', no: { rtx: 'Low IgG falls further without B cells.' } },
  { id: 'uve', t: 'uveitis, three attacks', no: { etn: 'Etanercept is weak in uveitis: take an antibody.', il17: 'IL-17 blockers do not control uveitis reliably.' } },
  { id: 'copd', t: 'COPD on oxygen', no: { aba: 'More serious events in people with COPD in the trials (27 vs 6%).' } },
];
export interface Dis { id: string; t: string; ok: Cls[] }
export const DIS: Dis[] = [
  { id: 'ra', t: 'rheumatoid arthritis, active on methotrexate', ok: ['tnfab', 'etn', 'aba', 'il6', 'rtx', 'jak'] },
  { id: 'psa', t: 'psoriatic arthritis, active on methotrexate', ok: ['tnfab', 'etn', 'il17', 'il23', 'aba', 'jak'] },
  { id: 'ax', t: 'axial spondyloarthritis, two NSAIDs failed', ok: ['tnfab', 'etn', 'il17', 'jak'] },
];
export interface Board { name: string; age: number; dis: Dis; hist: Hist[]; hadTnf: boolean }
const WHO = ['Lorna', 'Hector', 'Sunil', 'Grace', 'Pavel', 'Amina', 'Joe', 'Yuki', 'Camille', 'Ruben'];
export function verdicts(b: Board): Record<Cls, { s: 'ok' | 'use' | 'no'; why: string }> {
  const out = {} as Record<Cls, { s: 'ok' | 'use' | 'no'; why: string }>;
  CLS.forEach(({ v }) => {
    const h = b.hist.map((x) => x.no[v]).filter((x): x is string => !!x);
    if (!b.dis.ok.includes(v)) out[v] = { s: 'use', why: 'Does not treat this disease well enough, or is not approved for it.' };
    else if (h.length) out[v] = { s: 'no', why: h[0] };
    else if (v === 'jak' && !b.hadTnf) out[v] = { s: 'no', why: 'US label: only after a TNF blocker failed or was not tolerated.' };
    else out[v] = { s: 'ok', why: 'Nothing in this history speaks against it.' };
  });
  return out;
}
/** A patient for whom at least one class stays open and at least two are out. */
export function board(seed: number): Board {
  for (let k = 0; k < 40; k++) {
    const r = gen(seed * 41 + k + 700); const dis = pick(r, DIS); const a = pick(r, HIST), c = pick(r, HIST); const hist = a.id === c.id ? [a] : [a, c]; const old = hist.some((h) => h.id === 'smoke');
    const b: Board = { name: WHO[(seed + k) % WHO.length], age: old ? 68 : int(r, 27, 74), dis, hist, hadTnf: r() < 0.4 && !hist.some((h) => h.id === 'ms' || h.id === 'hf') }; const v = Object.values(verdicts(b));
    if (v.some((x) => x.s === 'ok') && v.filter((x) => x.s !== 'ok').length >= 2) return b;
  }
  return { name: 'Lorna', age: 50, dis: DIS[0], hist: [HIST[0]], hadTnf: false };
}

/* ═════════ infection on biologics ═════════ */
export const RATIO: { v: string; l: string; hr: number; ci: string }[] = [
  { v: 'etn', l: 'Etanercept', hr: 1, ci: 'the yardstick' }, { v: 'czp', l: 'Certolizumab', hr: 0.75, ci: '0.58 to 0.97, not robust' }, { v: 'tcz', l: 'Tocilizumab', hr: 1.22, ci: '1.02 to 1.47' },
];
/** Serious infections of 100 in a year: cohort base by steroid dose times the class ratio. */
export const infOf100 = (who: 'older' | 'younger', band: number, hr: number) => clamp(INFECT[who][clamp(Math.round(band), 0, 3)] * hr, 0, 100);

/* ═════════ JAK lanes ═════════ */
export type Jak = 'JAK1' | 'JAK2' | 'JAK3' | 'TYK2';
export interface Lane { id: string; name: string; pair: [Jak, Jak] | null; job: string; loss: string }
export const LANES: Lane[] = [
  { id: 'il6', name: 'IL-6', pair: ['JAK1', 'JAK2'], job: 'fever, CRP, joint swelling', loss: 'CRP falls and infection hides' },
  { id: 'ifna', name: 'IFN-alpha', pair: ['JAK1', 'TYK2'], job: 'virus defense, lupus', loss: 'shingles' },
  { id: 'ifng', name: 'IFN-gamma', pair: ['JAK1', 'JAK2'], job: 'wakes macrophages', loss: 'tuberculosis, shingles' },
  { id: 'il15', name: 'IL-2, IL-15', pair: ['JAK1', 'JAK3'], job: 'feeds T and NK cells', loss: 'few lymphocytes' },
  { id: 'il23', name: 'IL-12, IL-23', pair: ['JAK2', 'TYK2'], job: 'skin, gut, entheses', loss: 'less psoriasis' },
  { id: 'epo', name: 'EPO, GM-CSF', pair: ['JAK2', 'JAK2'], job: 'makes blood cells', loss: 'anemia, low neutrophils' },
  { id: 'tnf', name: 'TNF, IL-17', pair: null, job: 'joint and skin swelling', loss: 'not touched directly' },
];
export const JAKDRUG: Record<string, { l: string; f: Record<Jak, number> }> = {
  tofa: { l: 'Tofacitinib', f: { JAK1: 0.75, JAK2: 0.3, JAK3: 0.8, TYK2: 0.1 } }, bari: { l: 'Baricitinib', f: { JAK1: 0.75, JAK2: 0.65, JAK3: 0.1, TYK2: 0.25 } }, upa: { l: 'Upadacitinib', f: { JAK1: 0.85, JAK2: 0.2, JAK3: 0.1, TYK2: 0.05 } }, none: { l: 'No drug', f: { JAK1: 0, JAK2: 0, JAK3: 0, TYK2: 0 } },
};
/** Part of an enzyme that is blocked; more drug blurs the selectivity. dose 1 = label dose. */
export const blocked = (f: number, dose: number) => (f <= 0 || dose <= 0 ? 0 : (f * dose) / (f * dose + (1 - f)));
export const laneFlow = (l: Lane, f: Record<Jak, number>, dose: number) => (l.pair ? Math.min(1 - blocked(f[l.pair[0]], dose), 1 - blocked(f[l.pair[1]], dose)) : 1);

/* ═════════ screening list ═════════ */
export interface Test { id: string; l: string; need: (d: string, c: Ctx) => string | null }
export interface Ctx { tropics: boolean; fertile: boolean; child: boolean }
const TARG = ['tnf', 'il6', 'il17', 'aba', 'rtx', 'jak'];
export const SDRUGS: { v: string; l: string }[] = [{ v: 'mtx', l: 'Methotrexate' }, { v: 'pred', l: 'Prednisone 40 mg' }, { v: 'tnf', l: 'Adalimumab' }, { v: 'il6', l: 'Tocilizumab' }, { v: 'rtx', l: 'Rituximab' }, { v: 'jak', l: 'Upadacitinib' }, { v: 'aza', l: 'Azathioprine' }, { v: 'hcq', l: 'Hydroxychloroquine' }, { v: 'mmf', l: 'Mycophenolate' }];
export const TESTS_LIST: Test[] = [
  { id: 'tb', l: 'TB blood or skin test', need: (d, c) => (TARG.includes(d) ? 'Before every biologic and JAK inhibitor.' : d === 'pred' && c.tropics ? 'High-dose steroid and a birthplace with much TB: EULAR says consider it.' : null) },
  { id: 'hbv', l: 'Hepatitis B, three tests', need: (d) => (d === 'hcq' ? null : d === 'rtx' ? 'Highest risk of all: core antibody decides.' : 'HBsAg, anti-HBc and anti-HBs before any immune suppression.') },
  { id: 'cbc', l: 'Blood count', need: (d) => (d === 'hcq' || d === 'pred' ? null : 'A baseline, and a limit below which you do not start.') },
  { id: 'liver', l: 'ALT and creatinine', need: (d) => (d === 'hcq' ? 'Creatinine: weak kidneys raise the eye risk.' : d === 'pred' ? null : 'Liver and kidney set the dose and the choice.') },
  { id: 'lipid', l: 'Lipids', need: (d) => (d === 'jak' || d === 'il6' ? 'LDL rises by 13 to 25 mg/dL: you need the value before.' : null) },
  { id: 'igg', l: 'IgG level', need: (d) => (d === 'rtx' ? 'Low IgG can last; know the start value.' : null) },
  { id: 'gene', l: 'TPMT and NUDT15', need: (d) => (d === 'aza' ? 'Poor metabolizers lose their marrow on a normal dose.' : null) },
  { id: 'eye', l: 'Eye check', need: (d) => (d === 'hcq' ? 'A baseline in the first months, then yearly at the latest from year 5.' : null) },
  { id: 'preg', l: 'Pregnancy test', need: (d, c) => (c.fertile && ['mtx', 'jak', 'mmf'].includes(d) ? 'The drug can harm a fetus. Talk about contraception.' : null) },
  { id: 'worm', l: 'Strongyloides IgG', need: (d, c) => (c.tropics && d !== 'hcq' ? 'Born in the tropics: steroids can set the worm free.' : null) },
  { id: 'sugar', l: 'Glucose, blood pressure', need: (d) => (d === 'pred' ? 'Both rise; you need the start value.' : null) },
  { id: 'live', l: 'MMR, varicella record', need: (d, c) => (c.child && d !== 'hcq' ? 'The window for live vaccines closes with the first dose.' : null) },
];
export function screenCase(seed: number): { drug: string; ctx: Ctx; who: string } {
  const r = gen(seed + 1200); const child = r() < 0.3; const fertile = !child && r() < 0.5; const tropics = r() < 0.5; const age = child ? int(r, 4, 11) : fertile ? int(r, 19, 41) : int(r, 56, 79);
  const d = SDRUGS[(seed * 4 + int(r, 0, 1)) % SDRUGS.length]; const from = tropics ? pick(r, ['born in Haiti', 'born in Honduras', 'born in Vietnam']) : pick(r, ['born in Ohio', 'born in Tampa', 'born in Canada']);
  return { drug: d.v, ctx: { tropics, fertile, child }, who: `${child ? 'A child' : fertile ? 'A woman' : 'A man'} of ${age}, ${from}` };
}

/* ═════════ TB ═════════ */
export type Igra = 'neg' | 'pos' | 'ind';
export const REGIMENS = [{ v: 'r4', l: 'Rifampin, 4 months', days: 120 }, { v: 'hp', l: 'Weekly pair, 12 doses', days: 84 }, { v: 'h9', l: 'Isoniazid, 9 months', days: 270 }] as const;
export function tbPlan(x: { igra: Igra; film: boolean; cough: boolean }): { start: number | null; treat: boolean; tone: 'ok' | 'warn' | 'stop'; title: string; text: string } {
  if (x.cough || x.film) return { start: null, treat: false, tone: 'stop', title: 'Look for active TB first', text: 'Sputum tests and a mask now. One drug alone would breed resistance. The biologic waits until active disease is excluded or treated.' };
  if (x.igra === 'ind') return { start: null, treat: false, tone: 'warn', title: 'The test failed: repeat it', text: 'Indeterminate is no answer. Repeat, or do the other test. Steroid and low lymphocytes are the usual cause.' };
  if (x.igra === 'pos') return { start: 30, treat: true, tone: 'warn', title: 'Sleeping TB: treat, then start after one month', text: 'Start treatment today. The biologic may begin after about 30 days and runs beside the rest of the treatment.' };
  return { start: 0, treat: false, tone: 'ok', title: 'Start when the rest of the list is done', text: 'No sign of TB. Ask about contacts, travel and cough at each visit: early cases appear in the first 8 months.' };
}

/* ═════════ hepatitis B ═════════ */
export type Pat = 'inf' | 'past' | 'vac' | 'naive';
export const PAT: Record<Pat, { s: boolean; c: boolean; a: boolean; l: string }> = {
  inf: { s: true, c: true, a: false, l: 'Infected now' }, past: { s: false, c: true, a: true, l: 'Past infection, virus asleep' }, vac: { s: false, c: false, a: true, l: 'Vaccinated' }, naive: { s: false, c: false, a: false, l: 'Not protected' },
};
export const HDRUG: { v: string; l: string; inf: 0 | 1 | 2; past: 0 | 1 | 2; note: string }[] = [
  { v: 'rtx', l: 'Rituximab', inf: 2, past: 2, note: 'the highest risk in both patterns' }, { v: 'tnf', l: 'TNF blocker', inf: 2, past: 0, note: 'about 33% if HBsAg positive, 0.2% in past infection' }, { v: 'jak', l: 'JAK inhibitor', inf: 2, past: 1, note: 'about 33% if HBsAg positive, 1.8% in past infection' },
  { v: 'il17', l: 'IL-17 or IL-23', inf: 2, past: 1, note: 'about 26% if HBsAg positive, 1.3% in past infection' }, { v: 'il6', l: 'IL-6 blocker', inf: 2, past: 1, note: 'graded with little data' }, { v: 'aba', l: 'Abatacept', inf: 1, past: 1, note: 'about 4.6% in past infection' },
  { v: 'pred', l: 'Prednisone 20 mg, 8 weeks', inf: 2, past: 1, note: 'above 10 mg for 4 weeks or more' }, { v: 'mtx', l: 'Methotrexate', inf: 0, past: 0, note: 'low in both patterns' },
];
export type Act = 'vax' | 'none' | 'watch' | 'lean' | 'cover';
export function hbvPlan(p: Pat, drug: string): { act: Act; risk: 0 | 1 | 2 | null } {
  if (p === 'naive') return { act: 'vax', risk: null }; if (p === 'vac') return { act: 'none', risk: null };
  const d = HDRUG.find((x) => x.v === drug) ?? HDRUG[0]; const k = p === 'inf' ? d.inf : d.past; return { act: k === 2 ? 'cover' : k === 1 ? 'lean' : 'watch', risk: k };
}
export function hbvCase(seed: number): { pat: Pat; drug: string } {
  const r = gen(seed + 2100); const pat = (['past', 'inf', 'past', 'vac', 'past', 'naive', 'inf'] as Pat[])[(seed + int(r, 0, 1)) % 7]; return { pat, drug: HDRUG[(seed * 3 + int(r, 0, 2)) % HDRUG.length].v };
}

/* ═════════ vaccine window ═════════ */
export type VDrug = 'mtx' | 'rtx' | 'tnf' | 'jak';
export type Vax = 'flu' | 'other' | 'live';
export const VD: Record<VDrug, { l: string; every: number; before: number; note: string }> = {
  mtx: { l: 'Methotrexate', every: 1, before: 4, note: 'every week' }, rtx: { l: 'Rituximab', every: 26, before: 26, note: 'every 26 weeks' }, tnf: { l: 'Adalimumab', every: 2, before: 2, note: 'every 2 weeks' }, jak: { l: 'JAK inhibitor', every: 1, before: 1, note: 'daily' },
};
export const WEEKS = 40;
export interface VPlan { doses: number[]; held: number[]; moved: number | null; tone: 'ok' | 'warn' | 'stop'; title: string; text: string }
/** Weeks 0 to 40. The last rituximab was in week 0. */
export function vaxPlan(d: VDrug, v: Vax, wk: number): VPlan {
  const e = VD[d].every; const base = Array.from({ length: Math.floor(WEEKS / e) + 1 }, (_, i) => i * e); const w = clamp(Math.round(wk), 0, WEEKS);
  if (v === 'live') {
    const b = VD[d].before; const held = base.filter((x) => x > w - b && x < w + 4 && !(d === 'rtx' && x === 0)); const doses = base.filter((x) => !held.includes(x)); const next = d === 'rtx' ? Math.max(26, w + 4) : null;
    if (d === 'rtx' && w < 26) return { doses: [0, next ?? 26], held: [], moved: next, tone: 'stop', title: `Too early: only ${w} weeks after rituximab`, text: 'A live vaccine needs 6 months after the last dose, then 4 weeks before the next.' };
    return { doses: d === 'rtx' ? [0, next ?? 30] : doses, held: d === 'rtx' ? (w >= 26 ? [26] : []) : held, moved: next, tone: 'warn', title: d === 'rtx' ? 'Possible now, and the next dose waits 4 weeks' : `Stop ${b === 1 ? '1 week' : `${b} weeks`} before, restart 4 weeks after`, text: 'Each pause risks a flare. Do it only when the vaccine is needed, as in an outbreak, and with the specialist. Shortening is possible for low-dose methotrexate, azathioprine or steroid.' };
  }
  if (d === 'mtx' && v === 'flu') { const held = base.filter((x) => x >= w && x < w + 2); return { doses: base.filter((x) => !held.includes(x)), held, moved: null, tone: 'ok', title: 'Give it now, skip the next two doses', text: 'If the joints allow it. No pause before the vaccine.' }; }
  if (d === 'rtx') {
    if (v === 'flu') { const next = Math.max(26, w + 2); return { doses: [0, next], held: next > 26 ? [26] : [], moved: next > 26 ? next : null, tone: 'ok', title: 'Flu vaccine: give it in season, at any point', text: `Do not wait for the next dose. Rituximab at least 2 weeks later${next > 26 ? `: week ${next}` : ''}.` }; }
    const next = Math.max(26, w + 2); const good = w >= 20;
    return { doses: [0, next], held: next > 26 ? [26] : [], moved: next > 26 ? next : null, tone: good ? 'ok' : 'warn', title: good ? 'Good place: the next dose is due' : 'Poor answer expected: B cells are gone', text: good ? `B cells are coming back. Then wait at least 2 weeks: rituximab in week ${next}.` : 'Move the vaccine toward week 22 to 26, when the next dose is due. If the season or a risk forces it, give it anyway.' };
  }
  return { doses: base, held: [], moved: null, tone: 'ok', title: 'Give it now and change nothing', text: d === 'mtx' ? 'The 2-week pause is for flu vaccine only.' : 'Non-live vaccines need no pause with this drug.' };
}
/** B cells back in the blood after rituximab, 0 to 1 (a model: half by about 7 months). */
export const bcells = (weeks: number) => (weeks <= 0 ? 0 : 1 / (1 + Math.exp(-(weeks - 30) / 4.5)));

/* ═════════ pregnancy ═════════ */
export const STAGES = ['6 months before', '1 month before', 'Weeks 1 to 13', 'Weeks 14 to 27', 'Weeks 28 to birth', 'Breastfeeding'];
export type Sig = 'go' | 'care' | 'stop';
export interface PDrug { id: string; l: string; w: Sig[]; m: Sig; why: string[]; man: string }
const same = (s: Sig, n = 6) => Array<Sig>(n).fill(s);
const t6 = (s: string) => Array<string>(6).fill(s);
export const PREG: PDrug[] = [
  { id: 'hcq', l: 'Hydroxychloroquine', w: same('go'), m: 'go', why: t6('Keep it. Fewer lupus flares, and advised for every woman with anti-Ro.'), man: 'No limit.' },
  { id: 'ssz', l: 'Sulfasalazine', w: same('go'), m: 'care', why: t6('Compatible. Add folic acid, since the drug blocks its uptake.'), man: 'Continue. If conception is slow, test the semen: the count recovers off the drug.' },
  { id: 'aza', l: 'Azathioprine', w: same('go'), m: 'go', why: t6('Compatible at the usual dose, also while breastfeeding.'), man: 'Compatible.' },
  { id: 'czp', l: 'Certolizumab', w: same('go'), m: 'go', why: t6('Compatible throughout: it has no tail for the placenta to carry.'), man: 'Compatible.' },
  { id: 'tnf', l: 'Other TNF blockers', w: ['go', 'go', 'go', 'go', 'care', 'go'], m: 'go', why: ['Go on.', 'Go on.', 'Go on.', 'Go on.', 'US 2020: many stop now, since the drug crosses late. Europe 2024: may go on when needed.', 'Compatible.'], man: 'Compatible.' },
  { id: 'oth', l: 'IL-6, IL-17, abatacept', w: ['go', 'care', 'care', 'care', 'care', 'go'], m: 'go', why: ['Go on while you plan.', 'US 2020: stop at conception. Europe 2024: may go on if needed.', 'Only if nothing better holds the disease.', 'Only if needed.', 'Only if needed; the baby is exposed.', 'Compatible.'], man: 'Compatible (Europe 2024).' },
  { id: 'rtx', l: 'Rituximab', w: ['care', 'care', 'care', 'care', 'care', 'go'], m: 'go', why: ['Label: 12 months apart. Guidelines allow it closer if the disease demands it.', 'Many give the last dose now for severe disease.', 'Only for life or organ.', 'Only for life or organ: the baby may be born without B cells.', 'Only for life or organ. Rotavirus vaccine then waits past 6 months.', 'Compatible.'], man: 'Compatible.' },
  { id: 'pred', l: 'Prednisone', w: same('care'), m: 'go', why: t6('10 mg or less when needed; from 20 mg add another drug and come down.'), man: 'No limit for conception.' },
  { id: 'nsaid', l: 'NSAIDs', w: ['go', 'care', 'care', 'care', 'stop', 'go'], m: 'go', why: ['Fine.', 'Stop if conception is slow: they can delay ovulation.', 'Short courses of ibuprofen or naproxen.', 'From week 20 only if truly needed; ultrasound after 48 hours.', 'None from week 30: the duct near the heart can close.', 'Ibuprofen is a good choice.'], man: 'No limit.' },
  { id: 'asa', l: 'Aspirin 81 mg', w: ['care', 'care', 'care', 'go', 'go', 'care'], m: 'go', why: ['Only with antiphospholipid antibodies or another reason.', 'Only with a reason.', 'Start around week 12 in lupus or aPL.', 'Go on: 15% less preeclampsia in high-risk women.', 'Go on; the obstetric team sets the last day.', 'Only with a reason.'], man: 'Not needed.' },
  { id: 'mtx', l: 'Methotrexate', w: ['care', 'stop', 'stop', 'stop', 'stop', 'stop'], m: 'care', why: ['Time to stop by the US label (6 months); the ACR says 1 to 3 months.', 'Must be out: folic acid, and a drug that can stay.', 'Loss and malformations. If exposed: stop, folic acid 5 mg, high-risk obstetrics.', 'Not in pregnancy.', 'Not in pregnancy.', 'Not while breastfeeding, nor for a week after.'], man: 'Label: contraception until 3 months after. ACR and EULAR: may continue.' },
  { id: 'lef', l: 'Leflunomide', w: ['stop', 'stop', 'stop', 'stop', 'stop', 'stop'], m: 'go', why: ['Wash out now: cholestyramine 11 days, two levels under 0.02 mg/L.', 'Level must be proven low.', 'If exposed: stop and wash out at once.', 'Not in pregnancy.', 'Not in pregnancy.', 'Not while breastfeeding.'], man: 'Compatible by EULAR 2024.' },
  { id: 'mmf', l: 'Mycophenolate', w: ['care', 'stop', 'stop', 'stop', 'stop', 'stop'], m: 'go', why: ['Switch to azathioprine and watch that the kidney stays quiet.', 'Must be off for more than 6 weeks.', 'About 1 in 5 exposed babies had a malformation.', 'Not in pregnancy.', 'Not in pregnancy.', 'Not while breastfeeding.'], man: 'Compatible by EULAR 2024.' },
  { id: 'cyc', l: 'Cyclophosphamide', w: ['care', 'stop', 'stop', 'care', 'care', 'stop'], m: 'stop', why: ['Last dose at least 3 months before.', 'Must be off for 3 months.', 'Malformations and loss.', 'Only for danger to life or organ.', 'Only for danger to life or organ.', 'Not while breastfeeding.'], man: 'Stop 12 weeks before; bank sperm before the first dose.' },
  { id: 'jak', l: 'JAK inhibitors', w: ['care', 'stop', 'stop', 'stop', 'stop', 'stop'], m: 'care', why: ['Plan the switch.', 'Upadacitinib must be off for 4 weeks.', 'Harm in animals; few human data.', 'Not in pregnancy.', 'Not in pregnancy.', 'Not while breastfeeding (upadacitinib: nor for 6 days after).'], man: 'Few data: ask the specialist.' },
];
/** Lupus flares per 100 person-years (Hopkins): outside, pregnancy, 3 months after, up to 12 months after. */
export const LUPFLARE = { hcq: [38.0, 42.1, 44.6, 35.3], none: [45.3, 84.3, 79.5, 46.0] } as const;
/** One generated woman with RA: 60.3% improve in pregnancy, 46.7% flare after birth. Months -3 to 12, birth at 9. */
export function raMom(seed: number): { pts: [number, number][]; better: boolean; flare: boolean } {
  const r = gen(seed + 3300); const a = 8 + r() * 8; const better = r() < 0.603, flare = r() < 0.467; const low = better ? a * (0.25 + r() * 0.3) : a * (0.9 + r() * 0.4); const high = flare ? Math.max(a, low) * (1.35 + r() * 0.5) : low + (a - low) * 0.5;
  const pts = Array.from({ length: 61 }, (_, i) => { const m = -3 + i * 0.3; const v = m <= 0 ? a : m <= 9 ? a + (low - a) * (1 - Math.exp(-m / 2.4)) : m <= 12.5 ? low + (high - low) * (1 - Math.exp(-(m - 9) / 0.9)) : high + (a - high) * (1 - Math.exp(-(m - 12.5) / 2)); return [r1(m), r1(clamp(v, 0, 40))] as [number, number]; });
  return { pts, better, flare };
}

/* ═════════ contraception (US MEC 2024) ═════════ */
export const METHODS = [{ id: 'cu', l: 'Copper IUD', f: 1 }, { id: 'lng', l: 'Hormone IUD', f: 1 }, { id: 'imp', l: 'Implant', f: 1 }, { id: 'dmpa', l: 'Depot shot', f: 6 }, { id: 'pop', l: 'Progestin-only pill', f: 8 }, { id: 'chc', l: 'Pill, patch, ring with estrogen', f: 8 }] as const;
export interface PillIn { apl: 'neg' | 'pos'; clot: boolean; active: boolean; supp: boolean; mmf: boolean; bone: boolean }
export function mec(p: PillIn): { cat: number[]; why: string[] } {
  let c = [1, 1, 1, 1, 1, 1]; const why = t6('No limit from this disease.'); const up = (v: number[], w: string) => { c = c.map((x, i) => { if (v[i] > x) { why[i] = w; return v[i]; } return x; }); };
  up([1, 2, 2, 2, 2, 2], 'Lupus: benefit is larger than risk.'); if (p.supp) up([2, 2, 2, 2, 2, 2], 'Immunosuppression: fine, category 2 at the start.');
  if (p.bone) up([1, 2, 2, 3, 2, 2], 'Steroids or weak bone: avoid long use (ACR).'); if (p.mmf) up([1, 1, 1, 1, 3, 3], 'Mycophenolate may weaken the pill: only with a second method (ACR).');
  if (p.active) up([1, 2, 2, 2, 2, 3], 'Active lupus or nephritis: no estrogen (ACR).'); if (p.clot) up([1, 2, 2, 3, 2, 4], 'Past clot with a high chance of another: estrogen is ruled out.');
  if (p.apl === 'pos') up([1, 2, 2, 3, 2, 4], 'Antiphospholipid antibodies: estrogen adds clot risk.'); return { cat: c, why };
}

/* ═════════ surgery ═════════ */
export type SKind = 'go' | 'cycle' | 'jak' | 'rtx' | 'week';
export interface SDrug { id: string; l: string; kind: SKind; days: number }
export const SURG: SDrug[] = [
  { id: 'mtx', l: 'Methotrexate', kind: 'go', days: 7 }, { id: 'etn', l: 'Etanercept, weekly', kind: 'cycle', days: 7 }, { id: 'ada', l: 'Adalimumab, every 2 weeks', kind: 'cycle', days: 14 }, { id: 'sec', l: 'Secukinumab, every 4 weeks', kind: 'cycle', days: 28 },
  { id: 'inf', l: 'Infliximab, every 8 weeks', kind: 'cycle', days: 56 }, { id: 'ust', l: 'Ustekinumab, every 12 weeks', kind: 'cycle', days: 84 }, { id: 'jak', l: 'JAK inhibitor, daily', kind: 'jak', days: 1 }, { id: 'rtx', l: 'Rituximab, every 6 months', kind: 'rtx', days: 182 }, { id: 'mmf', l: 'Mycophenolate, daily (lupus)', kind: 'week', days: 1 },
];
/** First and last good day for the operation, counted from the last dose (day 0). severe = lupus with organ danger. */
export function surgWindow(d: SDrug, severe = false): [number, number] | null {
  if (d.kind === 'go') return null; if (d.kind === 'cycle') return [d.days, d.days + 6]; if (d.kind === 'jak') return [4, 10];
  if (d.kind === 'rtx') return severe ? [91, 182] : [183, 213]; return severe ? null : [7, 13];
}
export function surgCall(d: SDrug, day: number, severe = false): { tone: 'ok' | 'warn' | 'stop'; title: string; text: string } {
  const w = surgWindow(d, severe);
  if (!w) return { tone: 'ok', title: 'Any day: the drug goes on', text: d.kind === 'go' ? 'Stopping raises flares and does not lower infections.' : 'In severe lupus the organ needs its drug more than the wound needs the pause.' };
  if (day < w[0]) return { tone: 'stop', title: 'Too early', text: `The drug is still at work. First good day: day ${w[0]}.` };
  if (day > w[1]) return { tone: 'warn', title: 'Later than needed', text: 'Safe for the wound, but more days without the drug mean more flares.' };
  return { tone: 'ok', title: 'Good day', text: `Skip the dose that falls here. Restart about day ${day + 14}, when the wound is closed and dry.` };
}

export const TESTS: SelfTest[] = [
  ['dr: prednisone 20 = methylprednisolone 16', swap('pred', 20, 'mp'), 16, 0.001],
  ['dr: dexamethasone 4 mg = prednisone 40', toPred('dex', 4), 40, 0.001],
  ['dr: hydrocortisone 100 = prednisone 25', toPred('hc', 100), 25, 0.001],
  // 60 y, 72 kg, creatinine 1.0, man: 80*72/72 = 80; woman 68
  ['dr: clearance man', crcl(60, 72, 1, false), 80, 0.001], ['dr: clearance woman', crcl(60, 72, 1, true), 68, 0.001],
  ['dr: adalimumab surgery day 14', surgWindow(SURG[2])![0], 14, 0], ['dr: JAK surgery day 4', surgWindow(SURG[6])![0], 4, 0],
  ['dr: flu vaccine in week 10 holds 2 methotrexate doses', vaxPlan('mtx', 'flu', 10).held.length, 2, 0], ['dr: pneumococcal week 25, rituximab week 27', vaxPlan('rtx', 'other', 25).moved ?? 0, 27, 0],
  ['dr: live vaccine on methotrexate week 10 holds 7 to 13', vaxPlan('mtx', 'live', 10).held.length, 7, 0],
  // 70 kg x 2 mg/kg = 140; one intermediate 30% = 42, 80% = 112
  ['dr: azathioprine low end', azaDose(70, 2, 'i', 'n', false).from, 42, 0.001], ['dr: azathioprine high end', azaDose(70, 2, 'i', 'n', false).to, 112, 0.001],
  // 20 mg fastest: 4 weeks to 10 (2.5 a week), 5 weeks to 5, 5 x 4 = 20 weeks to 0
  ['dr: fast taper from 20 mg takes 29 weeks', taper(20, 0).slice(-1)[0].week, 29, 0],
  ['dr: infection on tocilizumab over 10 mg', infOf100('older', 3, 1.22), 21.594, 0.001], ['dr: MEC estrogen with aPL', mec({ apl: 'pos', clot: false, active: false, supp: false, mmf: false, bone: false }).cat[5], 4, 0],
  ['dr: core-only with TNF is watch', hbvPlan('past', 'tnf').risk ?? -1, 0, 0], ['dr: every order has one deadly line', Array.from({ length: 60 }, (_, i) => order(i).lines.filter((l) => l.opts[l.start].bad === 2).length).reduce((a, b) => a + b, 0), 60, 0],
];
