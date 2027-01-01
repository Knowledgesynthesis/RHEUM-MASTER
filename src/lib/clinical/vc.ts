import { clamp } from '@/lib/longrun';
import { rng } from '@/lib/skin';
import type { SelfTest } from './types';

// Kawasaki disease, MIS-C, IgA vasculitis. Pure functions; every generated child is a teaching model.
export { clamp };
export const round = (v: number, d = 0) => { const k = 10 ** d; return Number.isFinite(v) ? Math.round(v * k) / k : 0; };
const pick = <T,>(R: () => number, xs: readonly T[]): T => xs[Math.min(xs.length - 1, Math.floor(R() * xs.length))];
const span = (R: () => number, a: number, b: number) => a + (b - a) * R();

/* ───────── body surface and coronary Z ───────── */
/** Haycock body surface area in square meters. */
export const haycock = (kg: number, cm: number) => 0.024265 * Math.pow(Math.max(1, kg), 0.5378) * Math.pow(Math.max(30, cm), 0.3964);
export type Artery = 'lad' | 'rca' | 'lmca';
export const PHN: Record<Artery, { mean: number; sd: number; name: string }> = {
  lad: { mean: 1.9, sd: 0.34, name: 'left anterior descending (LAD)' }, rca: { mean: 2.32, sd: 0.55, name: 'right coronary (RCA)' }, lmca: { mean: 2.95, sd: 0.57, name: 'left main' },
};
export const coroZ = (mm: number, bsa: number, a: Artery) => (Math.max(0, mm) / Math.pow(Math.max(0.05, bsa), 0.45) - PHN[a].mean) / PHN[a].sd;
export const coroMm = (z: number, bsa: number, a: Artery) => Math.pow(Math.max(0.05, bsa), 0.45) * (PHN[a].mean + z * PHN[a].sd);
export type Band = 0 | 1 | 2 | 3 | 4;
export const band = (z: number, mm: number): Band => (z >= 10 || mm >= 8 ? 4 : z >= 5 ? 3 : z >= 2.5 ? 2 : z >= 2 ? 1 : 0);
export const BANDS: { name: string; drugs: string; next: string; hue: number }[] = [
  { name: 'No involvement', drugs: 'Low-dose aspirin for 6 to 8 weeks, then stop.', next: 'Echo 1 to 2 weeks after discharge.', hue: 150 },
  { name: 'Dilation only', drugs: 'Low-dose aspirin for 6 to 8 weeks.', next: 'Echo at 1 to 2 weeks and again at 4 to 6 weeks.', hue: 70 },
  { name: 'Small aneurysm', drugs: 'Low-dose aspirin for as long as it is there.', next: 'In the first illness: echo twice a week until it stops growing. Counts as high risk at the first echo.', hue: 45 },
  { name: 'Medium aneurysm', drugs: 'Low-dose aspirin plus clopidogrel.', next: 'Echo twice a week until stable, then cardiology for the long term.', hue: 25 },
  { name: 'Large or giant aneurysm', drugs: 'Low-dose aspirin plus an anticoagulant: warfarin, low-molecular-weight heparin or a direct oral one.', next: 'Cardiologist for life, with tests for poor flow.', hue: 352 },
];

/* ───────── immunoglobulin ───────── */
export const ivigDose = (kg: number, cap = 100) => Math.min(cap, 2 * Math.max(0, kg));
/** Volume in mL for a product of pct percent (10% holds 0.1 g in 1 mL). */
export const ivigMl = (g: number, pct: number) => g / (Math.max(1, pct) / 100);
/** Mean speed in mg/kg/min. */
export const ivigSpeed = (g: number, kg: number, h: number) => (g * 1000) / Math.max(1, kg) / (Math.max(0.5, h) * 60);
export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/* ───────── twelve days of fever ───────── */
export type Sign = 'eyes' | 'mouth' | 'rash' | 'hands' | 'node';
export const SIGNS: { id: Sign; name: string; say: string }[] = [
  { id: 'eyes', name: 'Eyes', say: 'dry red eyes' }, { id: 'mouth', name: 'Mouth', say: 'red cracked lips' }, { id: 'rash', name: 'Rash', say: 'rash' }, { id: 'hands', name: 'Hands, feet', say: 'red, puffy hands and feet' }, { id: 'node', name: 'Neck node', say: 'neck node 1.5 cm' },
];
export type Kind = 'complete' | 'incomplete' | 'infant' | 'virus';
export interface FeverChild { kind: Kind; who: string; months: number; kg: number; temp: number[]; on: Record<Sign, [number, number] | null>; odd: string; tone: number }
/** One child, 12 days. Each sign has a first and last day. */
export function feverChild(seed: number): FeverChild {
  const R = rng(seed * 37 + 5); const kind = (['complete', 'incomplete', 'virus', 'infant', 'complete', 'infant', 'virus', 'incomplete'] as const)[((seed % 8) + 8) % 8];
  const months = kind === 'infant' ? 2 + Math.floor(R() * 4) : 10 + Math.floor(R() * 50); const kg = round(months < 12 ? 4 + months * 0.55 : 9.5 + (months - 12) * 0.19, 1);
  const s = (a: number, b: number, len: number): [number, number] => { const q = Math.floor(span(R, a, b + 0.99)); return [q, Math.min(12, q + len + Math.floor(R() * 3))]; };
  const all: Record<Sign, [number, number]> = { eyes: s(1, 2, 5), mouth: s(2, 4, 4), rash: s(1, 4, 1), hands: s(3, 5, 4), node: s(2, 4, 3) };
  const none: Record<Sign, [number, number] | null> = { eyes: null, mouth: null, rash: null, hands: null, node: null }; const on = { ...none };
  const keep: Sign[] = kind === 'complete' ? pick(R, [['eyes', 'mouth', 'rash', 'hands'], ['eyes', 'mouth', 'rash', 'hands', 'node'], ['eyes', 'mouth', 'hands', 'node']] as Sign[][]) : kind === 'incomplete' ? pick(R, [['eyes', 'mouth'], ['mouth', 'rash', 'hands'], ['eyes', 'rash']] as Sign[][]) : kind === 'infant' ? pick(R, [[], ['rash'], []] as Sign[][]) : pick(R, [['eyes'], ['eyes', 'rash'], ['rash']] as Sign[][]);
  keep.forEach((k) => { on[k] = all[k]; });
  const end = kind === 'virus' ? 3 + Math.floor(R() * 2) : 12;
  const temp = Array.from({ length: 12 }, (_, i) => round(i + 1 <= end ? span(R, 38.6, 40.1) : span(R, 36.6, 37.2), 1));
  const who = kind === 'infant' ? `${months}-month-old baby` : months < 24 ? `${months}-month-old` : `${Math.floor(months / 12)}-year-old`;
  return { kind, who, months, kg, temp, on, odd: kind === 'virus' ? pick(R, ['thick pus from the eyes, a wet cough, a brother with the same', 'small ulcers on the gums, a runny nose', 'a red throat with white patches, hoarse voice']) : kind === 'infant' ? 'cries when held, nothing else' : 'very irritable', tone: Math.floor(R() * 6) };
}
export const signsOn = (c: FeverChild, day: number): Sign[] => SIGNS.filter((s) => { const r = c.on[s.id]; return r && day >= r[0] && day <= r[1]; }).map((s) => s.id);
export const signsSoFar = (c: FeverChild, day: number): Sign[] => SIGNS.filter((s) => { const r = c.on[s.id]; return r && day >= r[0]; }).map((s) => s.id);
export const febrile = (c: FeverChild, day: number) => c.temp[clamp(Math.round(day), 1, 12) - 1] >= 38;
export type Move = 'wait' | 'test' | 'treat';
/** What the rules ask for on a given day. Infant here means under 6 months. */
export function bestMove(c: FeverChild, day: number): Move {
  if (!febrile(c, day)) return 'wait'; const n = signsSoFar(c, day).length;
  if (n >= 4 && day >= 4) return 'treat'; if (n >= 2 && day >= 5) return 'test'; if (c.months < 12 && day >= 7) return 'test'; return 'wait';
}
/** First day with something to do, or null for the virus. */
export const keyDay = (c: FeverChild) => { for (let d = 1; d <= 12; d++) if (bestMove(c, d) !== 'wait') return d; return null; };
/** Out of 100 children: coronary change when treated on a day (0 = never). Ends are published, days 11 to 12 are a model. */
export function coronaryRisk(months: number, day: number) { const low = months < 6 ? 50 : 5; const high = months < 6 ? 50 : 25; if (day <= 0) return high; return day <= 10 ? low : round(low + (high - low) * clamp((day - 10) / 5, 0, 1)); }

/* ───────── incomplete disease ───────── */
export interface Labs { crp: number; esr: number; hb: number; hbLow: number; plt: number; alb: number; alt: number; wbc: number; urine: number }
export interface IncCase { who: string; months: number; days: number; signs: number; labs: Labs; echoZ: number; }
export type IncAns = 'treat' | 'watch' | 'out';
export const inWorkup = (c: IncCase) => (c.days >= 5 && c.signs >= 2) || (c.months < 12 && c.days >= 7);
export const gate = (l: Labs) => l.crp >= 3 || l.esr >= 40;
export const extras = (c: IncCase) => { const l = c.labs; return [
  { id: 'hb', name: 'Hemoglobin', v: l.hb, u: 'g/dL', cut: l.hbLow, low: true, max: 15, hit: l.hb < l.hbLow }, { id: 'plt', name: 'Platelets', v: l.plt, u: 'x1,000', cut: 450, low: false, max: 900, hit: c.days > 7 && l.plt >= 450 },
  { id: 'alb', name: 'Albumin', v: l.alb, u: 'g/dL', cut: 3, low: true, max: 5, hit: l.alb <= 3 }, { id: 'alt', name: 'ALT', v: l.alt, u: 'U/L', cut: 40, low: false, max: 160, hit: l.alt > 40 },
  { id: 'wbc', name: 'White cells', v: l.wbc, u: 'x1,000', cut: 15, low: false, max: 30, hit: l.wbc >= 15 }, { id: 'urine', name: 'Urine cells', v: l.urine, u: 'per field', cut: 10, low: false, max: 40, hit: l.urine >= 10 },
]; };
export function incAnswer(c: IncCase): IncAns { if (!inWorkup(c)) return 'out'; if (!gate(c.labs)) return 'watch'; return extras(c).filter((e) => e.hit).length >= 3 || c.echoZ >= 2.5 ? 'treat' : 'watch'; }
export function incCase(seed: number): IncCase {
  const R = rng(seed * 53 + 11); const mode = ((seed % 6) + 6) % 6; // 0 labs, 1 echo, 2 gate closed, 3 labs short, 4 too early, 5 infant
  const months = mode === 5 ? 2 + Math.floor(R() * 8) : 13 + Math.floor(R() * 50); const days = mode === 4 ? 3 + Math.floor(R() * 2) : mode === 5 ? 7 + Math.floor(R() * 3) : 5 + Math.floor(R() * 5); const signs = mode === 4 ? 2 : mode === 5 ? Math.floor(R() * 2) : 2 + Math.floor(R() * 2);
  const many = mode === 0 || mode === 5 || (mode === 4 && R() < 0.5); const hot = mode !== 2; const hbLow = months < 24 ? 10.5 : 11.5;
  const bad = many ? [true, days > 7, true, R() < 0.5, true, R() < 0.5] : [R() < 0.5, false, false, false, R() < 0.5, false];
  return { months, days, signs, who: months < 24 ? `${months}-month-old` : `${Math.floor(months / 12)}-year-old`, echoZ: round(mode === 1 ? span(R, 2.6, 4.2) : mode === 0 && R() < 0.4 ? span(R, 2.5, 3.4) : span(R, 0.1, 1.8), 1), labs: {
    crp: round(hot ? span(R, 3.6, 16) : span(R, 0.4, 2.6), 1), esr: Math.round(hot ? span(R, 42, 95) : span(R, 12, 36)), hbLow, hb: round(bad[0] ? hbLow - span(R, 0.4, 2) : hbLow + span(R, 0.3, 1.8), 1), plt: Math.round(bad[1] ? span(R, 460, 780) : span(R, 240, 430)), alb: round(bad[2] ? span(R, 2.3, 3) : span(R, 3.3, 4.2), 1),
    alt: Math.round(bad[3] ? span(R, 55, 140) : span(R, 14, 36)), wbc: round(bad[4] ? span(R, 15.5, 25) : span(R, 7, 13.8), 1), urine: Math.round(bad[5] ? span(R, 12, 35) : span(R, 0, 6)) } };
}

/* ───────── Kawasaki disease or MIS-C ───────── */
export interface Mix { age: number; plt: number; lymph: number; ferr: number; trop: number; gut: number; signs: number; weeks: number }
/** Weights on a teaching balance. Negative leans to Kawasaki disease, positive to MIS-C. Not a validated score. */
export function lean(m: Mix) { return [
  { k: 'Age', w: clamp((m.age - 5) / 2.5, -2, 2), t: m.age < 5 ? 'most Kawasaki disease is under 5' : 'MIS-C: median 7 to 9 years' },
  { k: 'Platelets', w: clamp((250 - m.plt) / 60, -2, 2), t: m.plt < 150 ? 'under 150,000: in 41 of 100 with MIS-C' : m.plt > 350 ? 'high: Kawasaki disease' : 'says little' },
  { k: 'Lymphocytes', w: clamp((1.6 - m.lymph) / 0.5, -1.5, 1.5), t: m.lymph < 1 ? 'under 1,000: a criterion of MIS-C' : 'not low' },
  { k: 'Ferritin', w: clamp((m.ferr - 250) / 250, -0.5, 1.5), t: m.ferr > 2000 ? 'very high: think of macrophage activation' : m.ferr > 500 ? 'median 610 in MIS-C' : 'near normal' },
  { k: 'Troponin', w: m.trop > 1 ? clamp(m.trop / 2, 0.5, 2) : -0.5, t: m.trop > 1 ? 'heart muscle injury' : 'normal' },
  { k: 'Gut', w: [-0.7, 0.7, 1.8][clamp(Math.round(m.gut), 0, 2)], t: ['no gut symptoms', 'some vomiting', 'severe belly pain: 90 of 100 with MIS-C have gut symptoms'][clamp(Math.round(m.gut), 0, 2)] },
  { k: 'Skin signs', w: clamp((2.5 - m.signs) * 0.9, -2.2, 1.2), t: m.signs >= 4 ? 'the full picture of Kawasaki disease' : `${m.signs} of 5 signs` },
  { k: 'Infection', w: m.weeks === 0 ? -0.8 : m.weeks >= 2 && m.weeks <= 6 ? 1.2 : 0, t: m.weeks === 0 ? 'none known' : m.weeks >= 2 && m.weeks <= 6 ? 'inside the window of 2 to 6 weeks' : 'outside the usual window' },
]; }
export const leanSum = (m: Mix) => lean(m).reduce((a, x) => a + x.w, 0);
export type Dx = 'kd' | 'misc' | 'tss' | 'mas' | 'appy';
export const DX: Record<Dx, string> = { kd: 'Kawasaki disease', misc: 'MIS-C', tss: 'Toxic shock syndrome', mas: 'Macrophage activation', appy: 'Appendicitis' };
export interface Look { dx: Dx; who: string; story: string; rows: { l: string; v: number; lo: number; hi: number; max: number; u: string }[]; why: string; now: string }
export function lookalike(seed: number): Look {
  const R = rng(seed * 71 + 3); const dx = (['misc', 'kd', 'tss', 'appy', 'misc', 'mas', 'kd'] as const)[((seed % 7) + 7) % 7];
  const age = { kd: 1 + Math.floor(R() * 4), misc: 6 + Math.floor(R() * 7), tss: 11 + Math.floor(R() * 6), mas: 2 + Math.floor(R() * 10), appy: 6 + Math.floor(R() * 9) }[dx];
  const story = { kd: pick(R, ['Fever for 6 days, dry red eyes, cracked lips, a fading rash, puffy feet. A cold 3 weeks ago.', 'Fever for 5 days, strawberry tongue, a groin rash, a large neck node, red soles. Antibodies to SARS-CoV-2 positive.']),
    misc: pick(R, ['Fever for 4 days, vomiting, belly pain all over, red eyes. Mild COVID-19 a month ago.', 'Fever for 5 days, diarrhea, headache, cold hands, a faint rash. The whole class had a virus 5 weeks ago.']),
    tss: pick(R, ['High fever since last night, red all over like a sunburn, dizzy, watery diarrhea. Her period began 2 days ago.', 'High fever since this morning, skin red all over, confused. A nasal pack after a nosebleed yesterday.']),
    mas: pick(R, ['Fever for 2 weeks with sore joints. Since yesterday bleeding gums, a large spleen, and the blood counts fall.', 'Treated for Kawasaki disease 5 days ago. Fever never stopped; now a big liver and spleen and bruises.']),
    appy: pick(R, ['Pain began at the navel last night and now sits in the right lower belly. One vomit, walks bent over.', 'Right lower belly pain for a day, hurts to jump. Fever began after the pain.']) }[dx];
  const g = (a: number, b: number, d = 0) => round(span(R, a, b), d);
  const P = { kd: [g(5, 14, 1), g(360, 620), g(2, 4.5, 1), g(90, 260), g(0.1, 0.8, 1), g(100, 115)], misc: [g(14, 32, 1), g(85, 170), g(0.4, 1, 1), g(420, 1300), g(2, 9, 1), g(74, 98)], tss: [g(12, 30, 1), g(50, 130), g(0.4, 1, 1), g(300, 900), g(0.3, 1.4, 1), g(66, 82)], mas: [g(6, 14, 1), g(40, 110), g(0.6, 1.6, 1), g(4200, 16000), g(0.1, 0.9, 1), g(92, 108)], appy: [g(3, 11, 1), g(250, 390), g(1.2, 2.4, 1), g(40, 160), g(0.1, 0.6, 1), g(102, 118)] }[dx];
  const S = [['CRP', 0, 0.5, 35, 'mg/dL'], ['Platelets', 150, 450, 700, 'x1,000'], ['Lymphocytes', 1.5, 6, 7, 'x1,000'], ['Ferritin', 10, 200, 16000, 'ng/mL'], ['Troponin', 0, 1, 10, 'x limit'], ['Systolic', 90, 125, 140, 'mmHg']] as [string, number, number, number, string][];
  return { dx, who: `${age}-year-old`, story, rows: S.map(([l, lo, hi, max, u], i) => ({ l, v: P[i], lo, hi, max, u })),
    why: { kd: 'Under 5, the skin and mouth signs are complete, platelets are normal or high and the heart enzyme is quiet. Antibodies or a cold weeks ago do not change that.', misc: 'School age, gut first, a few weeks after the virus, with low platelets, low lymphocytes and a raised troponin.', tss: 'It began within hours, the skin is red all over, the pressure is low and there is a source to remove.', mas: 'Ferritin in the thousands with falling counts and a big spleen. CRP can be lower than you expect.', appy: 'The pain moved and stays in one place. Blood counts, ferritin and troponin stay quiet.' }[dx],
    now: { kd: 'IVIG 2 g/kg and aspirin today, echo.', misc: 'Echo and ECG, IVIG and steroid, antibiotics until cultures are clear.', tss: 'Remove the source, antibiotics with clindamycin, intensive care.', mas: 'Call rheumatology and hematology today. Fibrinogen, triglycerides, smear.', appy: 'Ultrasound and the surgeon.' }[dx] };
}

/* ───────── MIS-C: treatment by severity ───────── */
export interface MisC { organ: boolean; ef: number; pressors: number; plt: number; z: number; bleed: boolean; failed: boolean; kg: number }
export type Tier = 'watch' | 'first' | 'refractory';
export type Clot = 'hold' | 'aspirin' | 'full';
export const tier = (m: MisC): Tier => (m.failed ? 'refractory' : !m.organ && m.ef >= 55 && m.pressors === 0 ? 'watch' : 'first');
/** hold = no aspirin. With a low count and a reason for full anticoagulation the answer is still hold first: hematology decides. */
export const clot = (m: MisC): Clot => (m.bleed || m.plt <= 80 ? 'hold' : m.ef < 35 || m.z >= 10 ? 'full' : 'aspirin');
export function miscCase(seed: number): MisC & { who: string } {
  const R = rng(seed * 29 + 17); const k = ((seed % 6) + 6) % 6; const age = 3 + Math.floor(R() * 13); const kg = Math.round(12 + (age - 2) * 3.2);
  return { who: `${age}-year-old, ${kg} kg`, kg, organ: k !== 1, ef: k === 0 ? Math.round(span(R, 38, 52)) : k === 2 ? Math.round(span(R, 24, 33)) : k === 3 ? Math.round(span(R, 36, 48)) : Math.round(span(R, 56, 64)), pressors: k === 2 || k === 3 ? 1 + Math.floor(R() * 2) : k === 0 ? Math.floor(R() * 2) : 0, plt: k === 4 ? Math.round(span(R, 42, 78)) : Math.round(span(R, 95, 210)), z: k === 5 ? round(span(R, 10.2, 12), 1) : round(span(R, 0.2, 2), 1), bleed: false, failed: k === 3 };
}

/* ───────── MIS-C: recovery ───────── */
/** LVEF on a day: a model that reaches 55% about day 6 to 10 and levels off at 62%. */
export const efAt = (start: number, day: number) => { const s = clamp(start, 15, 62); const half = 2.6; return 62 - (62 - s) * Math.pow(0.5, Math.max(0, day) / half); };
/** Share of children with LVEF back at 55%: fitted to 91.0% at 30 days and 99.4% at 90 days. */
export const efShare = (day: number) => { const d = Math.max(0, day); const a = -Math.log(0.09), b = -Math.log(0.006); const p = Math.log(b / a) / Math.log(3); return 1 - Math.exp(-a * Math.pow(d / 30, p)); };
export type Play = 'rest' | 'gentle' | 'ready';
export const playNow = (day: number, hurt: boolean, tests: boolean): Play => (hurt ? (day < 42 ? 'rest' : day < 90 ? 'gentle' : tests ? 'ready' : 'gentle') : day < 14 ? 'rest' : tests ? 'ready' : 'gentle');

/* ───────── IgA vasculitis: urine ───────── */
/** mg/mg to mg/mmol (113.1 g creatinine per mol). */
export const toMmol = (mgmg: number) => mgmg * 113.1;
export const DAYS = [7, 14, 30, 60, 90, 120, 180];
export interface Visit { day: number; pcr: number; blood: number; sbp: number; gfr: number; rash: boolean }
export type Urine = 'plan' | 'recheck' | 'team' | 'now';
export const bpHigh = (age: number) => (age >= 13 ? 130 : 102 + 2 * clamp(age, 1, 12));
export interface Course { age: number; who: string; kind: string; visits: Visit[]; end: string }
export const padText = (pcr: number) => (pcr < 0.2 ? 'negative' : pcr < 0.5 ? '1+' : pcr < 2 ? '2+' : '3+');
/** The step a visit calls for. Limits from KDIGO 2025; the wording of the pathway is ours. */
export function urineStep(vs: Visit[], i: number, age: number): Urine {
  const v = vs[i]; if (!v) return 'plan'; if (v.pcr > 2 || v.gfr < 90) return 'now'; if (v.sbp >= bpHigh(age)) return v.pcr >= 0.2 || v.blood >= 2 ? 'now' : 'team';
  const long = (min: number, days: number) => { let j = i; while (j > 0 && vs[j - 1].pcr >= min) j--; return v.pcr >= min && v.day - vs[j].day >= days; };
  if (v.pcr >= 1) return 'team'; if (long(0.2, 28)) return 'team'; if (v.pcr >= 0.2 || v.blood >= 1) return 'recheck'; return 'plan';
}
export function urineCourse(seed: number): Course {
  const R = rng(seed * 41 + 7); const age = 4 + Math.floor(R() * 9); const k = ((seed % 6) + 6) % 6; const base = bpHigh(age) - 18;
  const T: Record<number, { kind: string; p: number[]; b: number[]; g: number[]; bp: number[]; end: string }> = {
    0: { kind: 'stayed clean', p: [0.1, 0.08, 0.1, 0.12, 0.09, 0.1, 0.08], b: [0, 0, 0, 0, 0, 0, 0], g: [], bp: [], end: 'Clean for 6 months: follow-up ends. No child like this had lasting damage in a review of 1,133.' },
    1: { kind: 'nephrotic range at week 4', p: [0.1, 0.35, 2.7, 1.6, 0.7, 0.4, 0.25], b: [0, 1, 3, 3, 2, 1, 1], g: [118, 116, 82, 96, 104, 110, 112], bp: [0, 2, 22, 10, 4, 0, 0], end: 'Biopsy and steroids brought it down. Follow-up runs for 5 years or more.' },
    2: { kind: 'small change that cleared', p: [0.1, 0.3, 0.16, 0.1, 0.1, 0.08, 0.1], b: [0, 2, 1, 0, 0, 0, 0], g: [], bp: [], end: 'A small, short change. Lasting damage followed in 1.6 of 100 such children, so finish the 6 months.' },
    3: { kind: 'low protein that lasted', p: [0.12, 0.3, 0.42, 0.48, 0.45, 0.35, 0.3], b: [0, 1, 2, 2, 1, 1, 1], g: [], bp: [], end: 'Protein for more than 3 months: an ACE inhibitor or similar was added by the kidney team.' },
    4: { kind: 'pressure alone', p: [0.1, 0.1, 0.1, 0.14, 0.1, 0.08, 0.1], b: [0, 0, 0, 0, 0, 0, 0], g: [], bp: [0, 0, 20, 4, 0, 0, 0], end: 'The raised pressure came without a urine change. It settled, and it still earned a call.' },
    5: { kind: 'relapse at month 3', p: [0.1, 0.1, 0.1, 0.1, 0.3, 1.3, 0.6], b: [0, 0, 0, 0, 2, 2, 1], g: [], bp: [], end: 'The relapse brought the kidney in late. Recurrence triples the odds of nephritis and restarts the clock.' } };
  const q = T[k]; const jit = (v: number, s: number) => v * (1 + (R() - 0.5) * s);
  return { age, who: `${age}-year-old`, kind: q.kind, end: q.end, visits: DAYS.map((day, i) => ({ day, pcr: round(jit(q.p[i], 0.16), 2), blood: q.b[i], gfr: Math.round(jit(q.g[i] ?? 114, 0.05)), sbp: Math.round(base + (q.bp[i] ?? 0) + (R() - 0.5) * 6), rash: i === 0 || (k === 5 && i === 4) })) };
}

/* ───────── spots on the skin ───────── */
export type Spot = 'igav' | 'itp' | 'mening' | 'injury' | 'ahei' | 'viral' | 'press';
export const SPOT: Record<Spot, { name: string; speed: 'now' | 'today' | 'calm'; why: string; next: string }> = {
  mening: { name: 'Meningococcal sepsis', speed: 'now', why: 'An ill child with spots that spread within hours. Some are large, dark and jagged.', next: 'Antibiotics at once, blood culture, fluids, intensive care. No test delays the first dose.' },
  igav: { name: 'IgA vasculitis', speed: 'today', why: 'Raised spots that do not fade, on legs and buttocks, in a fairly well child with sore ankles or belly pain.', next: 'Platelets, urine, blood pressure. Then the 6-month plan.' },
  itp: { name: 'Immune thrombocytopenia (ITP)', speed: 'today', why: 'Flat pinpoint spots and easy bruises everywhere, a well child, a bleeding gum.', next: 'Blood count and smear today. The platelet count settles it.' },
  injury: { name: 'Bruises that need a safe talk', speed: 'today', why: 'Flat bruises on soft places that seldom hit anything, in a child who does not yet walk.', next: 'Full examination, blood count and clotting, and your child protection team the same day. Record what you see, accuse nobody.' },
  ahei: { name: 'Acute hemorrhagic edema of infancy', speed: 'calm', why: 'Large target-like plaques on the face and limbs with swelling, in a happy infant.', next: 'Platelets and urine once, then wait. It heals in 1 to 3 weeks.' },
  viral: { name: 'A viral rash', speed: 'calm', why: 'Pink spots that fade under the glass: the blood is still inside the vessels.', next: 'No tests if the child is well. Look again if it stops fading.' },
  press: { name: 'Pressure from coughing or vomiting', speed: 'calm', why: 'Pinpoint spots only above the nipples after a coughing fit, in a well child.', next: 'Watch for new spots lower down. No tests in a well child.' },
};
export interface SpotCase { id: Spot; who: string; infant: boolean; story: string; marks: Record<string, number>; temp: number; fades: boolean; raised: boolean; size: [number, number]; n: number; seed: number }
export function spotCase(seed: number): SpotCase {
  const R = rng(seed * 83 + 29); const id = (['igav', 'mening', 'itp', 'viral', 'ahei', 'press', 'injury', 'igav', 'mening'] as const)[((seed % 9) + 9) % 9]; const q = (a: number, b: number) => round(span(R, a, b), 2);
  const M: Record<Spot, Record<string, number>> = {
    igav: { shin: 0.9, calf: 0.9, ankle: 0.8, buttocks: q(0.5, 0.9), foot: 0.4, thighB: q(0, 0.4) }, mening: { chest: q(0.3, 0.7), abdomen: 0.4, thighF: 0.7, shin: 0.9, forearmF: 0.5, lowerBack: 0.5, palm: 0.3 }, itp: { shin: 0.6, chest: 0.3, armF: 0.5, thighF: 0.4, lowerBack: 0.3, neck: 0.3 },
    viral: { chest: 0.7, abdomen: 0.7, upperBack: 0.7, lowerBack: 0.6, cheeks: 0.3 }, ahei: { cheeks: 0.9, foot: 0.7, shin: 0.7, forearmF: 0.5, handB: 0.5 }, press: { cheeks: 0.5, neck: 0.7, forehead: 0.3, chin: 0.4 }, injury: { cheeks: 0.6, upperBack: 0.7, buttocks: 0.5 } };
  const infant = id === 'ahei' || id === 'injury'; const mo = id === 'injury' ? 4 + Math.floor(R() * 4) : 7 + Math.floor(R() * 14); const y = 3 + Math.floor(R() * 7);
  const story: Record<Spot, string> = { igav: pick(R, ['Sore ankles since yesterday, cramps after supper. Plays when distracted.', 'A cold last week. Today he limps and has bumps on his legs.']), mening: pick(R, ['Fever since noon, vomited, cold feet, hard to wake. New spots in the last hour.', 'Was well at breakfast. Now gray, breathing fast, legs hurt.']), itp: 'A cold 2 weeks ago. Feels fine. Blood on the toothbrush.', viral: 'Fever for 2 days, runny nose, drinks well.', ahei: 'Mild fever, eats and smiles. The parents are terrified by the look.', press: 'Coughed until he vomited last night. Cheerful today.', injury: 'Brought for a cold. Does not roll or crawl yet. No fall is reported.' };
  return { id, who: infant ? `${mo}-month-old` : `${y}-year-old`, infant, story: story[id], marks: M[id], temp: round({ igav: span(R, 36.8, 37.6), mening: span(R, 38.9, 40.3), itp: span(R, 36.6, 37.2), viral: span(R, 38, 39), ahei: span(R, 37.6, 38.3), press: span(R, 36.7, 37.5), injury: span(R, 36.8, 37.6) }[id], 1), fades: id === 'viral', raised: id === 'igav' || id === 'ahei',
    size: ({ igav: [5, 11], mening: [3, 16], itp: [1.5, 3], viral: [3, 6], ahei: [20, 29], press: [1.4, 2.2], injury: [13, 20] } as Record<Spot, [number, number]>)[id], n: { igav: 24, mening: 20, itp: 34, viral: 26, ahei: 4, press: 30, injury: 3 }[id], seed: seed * 7 + 1 };
}

/* ───────── belly pain ───────── */
export type Gut = 'mild' | 'wall' | 'small' | 'ileocolic';
export interface GutCase { id: Gut; who: string; pain: number; blood: boolean; mass: boolean; bile: boolean; every: number; hr: number; ring: number; len: number; rings: number; seed: number }
export const needScan = (c: GutCase) => c.pain >= 7 || c.blood || c.mass || c.bile;
export function gutCase(seed: number): GutCase {
  const R = rng(seed * 61 + 13); const id = (['small', 'mild', 'wall', 'ileocolic', 'small', 'mild', 'wall'] as const)[((seed % 7) + 7) % 7]; const tele = id === 'small' || id === 'ileocolic';
  return { id, who: `${3 + Math.floor(R() * 7)}-year-old`, pain: id === 'mild' ? 2 + Math.floor(R() * 3) : id === 'wall' ? 7 + Math.floor(R() * 2) : 6 + Math.floor(R() * 4), blood: tele ? R() < 0.55 || id === 'small' : id === 'wall' && R() < 0.3, mass: tele && R() < 0.5, bile: tele && R() < 0.3, every: tele ? 8 + Math.floor(R() * 10) : 0, hr: Math.round(id === 'mild' ? span(R, 84, 102) : span(R, 112, 146)), ring: id === 'small' ? round(span(R, 1.5, 2.4), 1) : id === 'ileocolic' ? round(span(R, 2.8, 4.2), 1) : 0, len: id === 'small' ? round(span(R, 2, 6), 1) : round(span(R, 4, 9), 1), rings: tele ? 4 : 1, seed: seed + 3 };
}
export type GutDo = 'calm' | 'steroid' | 'surgeon' | 'enema';
export const gutDo = (c: GutCase): GutDo => ({ mild: 'calm', wall: 'steroid', small: 'surgeon', ileocolic: 'enema' } as const)[c.id];

/* ───────── kidney odds ───────── */
const FR: [number, number][] = [[0, 0], [1, 0.4], [2, 0.64], [4, 0.85], [6, 0.91], [26, 0.97]];
/** Share of all urine changes that have shown up by a week. Weeks 4, 6 and 26 are published; the rest is drawn between. */
export function shown(week: number) { const w = clamp(week, 0, 26); for (let i = 1; i < FR.length; i++) if (w <= FR[i][0]) { const [a, p] = FR[i - 1], [b, q] = FR[i]; return p + ((q - p) * (w - a)) / (b - a); } return 0.97; }
/** Out of n children by a week: small change, nephritic or nephrotic, and lasting damage later. */
export function kidney(n: number, week: number) { const all = n * 0.342 * shown(week); const big = all / 5; const small = all - big; return { all, big, small, last: small * 0.016 + big * 0.195 }; }
export const riskByFactors = (k: number) => (k >= 3 ? 87 : k === 2 ? 63 : 46);

const child = (k: Kind) => { for (let s = 1; s < 40; s++) { const c = feverChild(s); if (c.kind === k) return c; } return feverChild(1); };
export const TESTS: SelfTest[] = [
  ['vc: Haycock 13 kg, 90 cm', haycock(13, 90), 0.5738, 0.001],
  ['vc: Haycock 70 kg, 170 cm', haycock(70, 170), 1.8265, 0.01],
  ['vc: LAD 2.5 mm at 13 kg 90 cm (published 3.85)', coroZ(2.5, haycock(13, 90), 'lad'), 3.85, 0.02],
  ['vc: Z and mm undo each other', coroZ(coroMm(5, 0.8, 'rca'), 0.8, 'rca'), 5, 1e-9],
  ['vc: band at Z 7 but 8.2 mm is giant', band(7, 8.2), 4, 0],
  ['vc: band at Z 2.5', band(2.5, 2), 2, 0],
  ['vc: IVIG 12 kg', ivigDose(12), 24, 0],
  ['vc: IVIG 62 kg is capped', ivigDose(62), 100, 0],
  ['vc: 24 g of a 10% product', ivigMl(24, 10), 240, 0.001],
  ['vc: 2 g/kg over 10 h in mg/kg/min', ivigSpeed(24, 12, 10), 3.333, 0.001],
  ['vc: nephrotic limit 2 mg/mg in mg/mmol', toMmol(2), 226.2, 0.1],
  ['vc: LVEF back by 30 days', efShare(30), 0.91, 0.001],
  ['vc: LVEF back by 90 days', efShare(90), 0.994, 0.001],
  ['vc: complete disease acts by day 5', (keyDay(child('complete')) ?? 99) <= 5 ? 1 : 0, 1, 0],
  ['vc: infant acts on day 7 at the latest', (keyDay(child('infant')) ?? 99) <= 7 ? 1 : 0, 1, 0],
  ['vc: the virus never needs IVIG', Array.from({ length: 12 }, (_, i) => bestMove(child('virus'), i + 1)).every((m) => m === 'wait') ? 1 : 0, 1, 0],
  ['vc: lasting kidney damage per 1,000', kidney(1000, 26).last, 17.2, 0.2],
  ['vc: aspirin held at 70,000', clot({ organ: true, ef: 30, pressors: 0, plt: 70, z: 1, bleed: false, failed: false, kg: 20 }) === 'hold' ? 1 : 0, 1, 0],
];
