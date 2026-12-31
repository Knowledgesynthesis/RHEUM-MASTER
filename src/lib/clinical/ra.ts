import type { SelfTest } from './types';
import { JOINT, SET28, count, both, one, finger, isSwollen, isTender, type Marks } from '@/lib/joints';
import type { HandState } from '@/components/joint/HandFilm';
import { approach, clamp, normals } from '@/lib/longrun';
import { rng } from '@/lib/skin';

/** Seeded numbers; the first draws are thrown away so that neighboring seeds differ. */
const gen = (seed: number) => { const r = rng(seed); r(); r(); return r; };
const pick = <T,>(r: () => number, a: T[]): T => a[Math.min(a.length - 1, Math.floor(r() * a.length))];
const int = (r: () => number, lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));
export const r1 = (v: number) => Math.round(v * 10) / 10;

/* ── 2010 points ── */
const SMALL = new Set(['wrist', 'mcp1', 'mcp2', 'mcp3', 'mcp4', 'mcp5', 'ip1', 'pip2', 'pip3', 'pip4', 'pip5', 'mtp2', 'mtp3', 'mtp4', 'mtp5']);
const LARGE = new Set(['shoulder', 'elbow', 'hip', 'knee', 'ankle']);
const OUT = new Set(['dip2', 'dip3', 'dip4', 'dip5', 'mtp1']);
export type Kind = 'small' | 'large' | 'out' | 'other';
export const kindOf = (id: string): Kind => { const b = JOINT[id]?.base ?? ''; return SMALL.has(b) ? 'small' : LARGE.has(b) ? 'large' : OUT.has(b) ? 'out' : 'other'; };
export type Sero = 'neg' | 'low' | 'high';
export interface PtsIn { marks: Marks; rf: Sero; acpa: Sero; apr: boolean; weeks: number; better: boolean; erosions: boolean }
export function points(p: PtsIn) {
  const ids = Object.keys(p.marks).filter((i) => p.marks[i] !== 'stiff'); const n: Record<Kind, number> = { small: 0, large: 0, out: 0, other: 0 };
  ids.forEach((i) => { n[kindOf(i)] += 1; });
  const total = n.small + n.large + n.other; const jt = n.small >= 1 && total > 10 ? 5 : n.small >= 4 ? 3 : n.small >= 1 ? 2 : n.large >= 2 ? 1 : 0;
  const v = { neg: 0, low: 2, high: 3 } as const; const se = Math.max(v[p.rf], v[p.acpa]); const ap = p.apr ? 1 : 0, du = p.weeks >= 6 ? 1 : 0;
  const entry = ids.some((i) => isSwollen(p.marks[i]) && kindOf(i) !== 'out'); const sum = jt + se + ap + du;
  return { n, jt, se, ap, du, sum, entry, definite: !p.better && ((entry && sum >= 6) || p.erosions) };
}

/* ── activity scores ── */
export interface Act { t: number; s: number; esr: number; crp: number /* mg/L */; pg: number /* 0-10 */; mg: number /* 0-10 */ }
export const dasTerms = (a: Act) => ({ tender: 0.56 * Math.sqrt(Math.max(0, a.t)), swollen: 0.28 * Math.sqrt(Math.max(0, a.s)), blood: 0.7 * Math.log(Math.max(1, a.esr)), global: 0.14 * a.pg });
export const dasEsr = (a: Act) => { const x = dasTerms(a); return x.tender + x.swollen + x.blood + x.global; };
export const dasCrp = (a: Act) => { const x = dasTerms(a); return x.tender + x.swollen + 0.36 * Math.log(Math.max(0, a.crp) + 1) + x.global + 0.96; };
export const cdai = (a: Act) => a.t + a.s + a.pg + a.mg;
export const sdai = (a: Act) => cdai(a) + a.crp / 10;
export type Band = 0 | 1 | 2 | 3;
export const BAND = ['remission', 'low', 'moderate', 'high'];
export const BAND_HUE = [150, 90, 38, 352];
export const dasBand = (v: number): Band => (v < 2.6 ? 0 : v < 3.2 ? 1 : v <= 5.1 ? 2 : 3);
export const cdaiBand = (v: number): Band => (v <= 2.8 ? 0 : v <= 10 ? 1 : v <= 22 ? 2 : 3);
export const sdaiBand = (v: number): Band => (v <= 3.3 ? 0 : v <= 11 ? 1 : v <= 26 ? 2 : 3);
export const boolean2 = (a: Act) => [a.t <= 1, a.s <= 1, a.crp / 10 <= 1, a.pg <= 2];
export const inBoolean = (a: Act) => boolean2(a).every(Boolean);

/* ── joint course: lining, erosion, space ── */
export interface CourseIn { start: number /* years until treatment, 99 = never */; act: number /* 0-1 untreated activity */; ab: boolean; reach: number /* activity left on treatment 0-1 */ }
/** Activity at year t: untreated level, then falling with a half-life of 2 months to what is left. */
export const activityAt = (c: CourseIn, t: number) => { const up = c.act * (1 - Math.pow(0.5, t / 0.12)); return t <= c.start ? up : approach(c.act * (1 - Math.pow(0.5, c.start / 0.12)), c.act * c.reach, 1 / 6, t - c.start); };
/** Damage load: activity added up over the years, faster with antibodies. */
export function load(c: CourseIn, t: number) { const n = Math.max(1, Math.ceil(t * 12)); let s = 0; for (let i = 0; i < n; i++) s += activityAt(c, ((i + 0.5) / n) * t) * (t / n); return s * (c.ab ? 1 : 0.6); }
export const erosionOf = (l: number) => clamp(1 - Math.exp(-Math.max(0, l - 0.35) / 3.2), 0, 1);
export const narrowOf = (l: number) => clamp(1 - Math.exp(-Math.max(0, l - 0.9) / 4), 0, 1);
/** Teaching estimate of the total Sharp/van der Heijde score; year one of a slow step-up start gives about 2. */
export const sharpOf = (l: number) => clamp(3.6 * l + 0.55 * l * l, 0, 200);
const SITE: [string, number, number][] = [['mcp2', 0, 1], ['wrist', 0.2, 1], ['mcp3', 0.4, 0.95], ['mcp5', 0.9, 0.8], ['pip3', 1.1, 0.8], ['pip2', 1.6, 0.75], ['mcp4', 2.2, 0.7], ['mcp1', 2.4, 0.7], ['pip4', 2.8, 0.7], ['ip1', 3.2, 0.5], ['pip5', 3.4, 0.6]];
export function filmState(c: CourseIn, t: number): { state: HandState; thin: number; load: number } {
  const l = load(c, t), a = activityAt(c, t); const late = clamp((l - 5) / 6, 0, 1);
  const state: HandState = Object.fromEntries(SITE.map(([id, lag, k]) => { const x = Math.max(0, l - lag); const mcp = /^mcp[2-5]$/.test(id);
    return [id, { swell: a * k, erosion: erosionOf(x) * k, narrow: narrowOf(x) * k, ...(mcp ? { bend: 17 * late, slip: 0.45 * late } : {}), ...(id === 'wrist' && l > 11 ? { fused: true } : {}) }]; }));
  return { state, thin: clamp(0.35 * a + l / 9, 0, 1), load: l };
}

/* ── finger in side view ── */
export type Fail = 'none' | 'plate' | 'slip' | 'end' | 'thumb';
/** Joint angles in degrees, bending toward the palm positive: [MCP, PIP, DIP] (thumb: [MCP, IP]). */
export function fingerAngles(f: Fail, k: number): number[] { const q = clamp(k, 0, 1); return f === 'plate' ? [12 + 23 * q, 8 - 55 * q, 6 + 58 * q] : f === 'slip' ? [12 - 22 * q, 8 + 62 * q, 6 - 36 * q] : f === 'end' ? [12, 8 - 8 * q, 6 + 49 * q] : f === 'thumb' ? [10 + 45 * q, 6 - 51 * q] : [12, 8, 6]; }
/** Chain of points for segments of given lengths starting at (x, y) heading right; positive angles turn down (palm side). */
export function chain(x: number, y: number, len: number[], ang: number[]) { let h = -8; const out = [{ x, y, h }]; len.forEach((L, i) => { if (i > 0) h += ang[i - 1] ?? 0; const p = out[out.length - 1]; const r = (h * Math.PI) / 180; out[out.length - 1] = { ...p, h }; out.push({ x: p.x + Math.cos(r) * L, y: p.y + Math.sin(r) * L, h }); }); return out; }
export function fingerCase(seed: number): { f: Fail; k: number } { const r = gen(seed * 31 + 7); return { f: pick(r, ['plate', 'slip', 'end', 'thumb'] as Fail[]), k: 0.55 + 0.45 * r() }; }

/* ── neck ── */
export interface Neck { gap: number /* front gap in flexion, mm */; room: number /* back gap with the head level and no slip, mm */; pannus: number; flexed: boolean }
export function neck(n: Neck) { const front = n.flexed ? n.gap : 2 + (Math.max(2, n.gap) - 2) * 0.35; const back = Math.max(0, n.room - (front - 2)); return { front: r1(front), back: r1(back), free: r1(Math.max(0, back - n.pannus)) }; }
export const frontWord = (v: number) => (v < 3 ? 'normal' : v <= 5 ? 'slip' : 'unstable');

/* ── generated patients ── */
export type Dx = 'ra' | 'parvo' | 'psa' | 'sle' | 'iron' | 'pmr' | 'oa';
export const DXS: { v: Dx; l: string }[] = [{ v: 'ra', l: 'Rheumatoid arthritis' }, { v: 'parvo', l: 'Parvovirus' }, { v: 'psa', l: 'Psoriatic arthritis' }, { v: 'sle', l: 'Lupus' }, { v: 'iron', l: 'Hemochromatosis' }, { v: 'pmr', l: 'Polymyalgia' }, { v: 'oa', l: 'Osteoarthritis' }];
export interface MimicPt { dx: Dx; who: string; weeks: number; stiff: string; marks: Marks; rows: [string, string][]; why: string; next: string }
export function mimic(seed: number): MimicPt {
  const r = gen(seed * 97 + 13); const dx = pick(r, ['ra', 'ra', 'parvo', 'psa', 'sle', 'iron', 'pmr', 'oa'] as Dx[]); const job = pick(r, ['nurse', 'roofer', 'teacher', 'bus driver', 'cook', 'accountant', 'farm worker']);
  const fem = r() < 0.6 ? 'woman' : 'man'; const w = (a: number, b: number, s: string = fem) => { const n = int(r, a, b); return `${n}-year-old ${s}, ${n > 67 ? 'retired ' : ''}${job}`; };
  if (dx === 'ra') { const sero = r() < 0.7; const M = both(pick(r, [['mcp2', 'mcp3', 'wrist', 'pip3'], ['mcp2', 'mcp3', 'mcp4', 'wrist', 'mtp3'], ['mcp2', 'pip2', 'pip3', 'wrist', 'mtp4', 'mtp5']]));
    return { dx, who: w(28, 74), weeks: int(r, 7, 30), stiff: pick(r, ['90 minutes', '2 hours', 'until noon']), marks: { ...M, ...one(['knee'], r() < 0.5 ? 'r' : 'l', 'swollen') }, rows: [['RF', sero ? pick(r, ['86 IU/mL (under 14)', '140 IU/mL (under 14)']) : 'negative'], ['Anti-CCP', sero ? pick(r, ['over 200 U/mL (under 20)', '96 U/mL (under 20)']) : 'negative'], ['CRP', `${int(r, 12, 48)} mg/L`], ['Film', pick(r, ['thin bone beside the knuckles', 'one bite at the margin of MTP 5', 'normal'])], ['Skin and nails', 'normal']], why: sero ? 'Same small joints on both sides for over 6 weeks, long stiffness, high antibodies, raised CRP. End joints are free.' : 'Both antibodies are negative, and it is still the pattern: small joints of both sides for over 6 weeks, long stiffness, raised CRP, clean skin and nails. Seronegative is a type, not a reason to wait.', next: 'Films of hands and feet, hepatitis tests, rheumatology within weeks.' }; }
  if (dx === 'parvo') return { dx, who: w(24, 44, 'woman'), weeks: int(r, 1, 3), stiff: '1 hour', marks: both(['mcp2', 'mcp3', 'pip2', 'pip3', 'wrist']), rows: [['RF', pick(r, ['19 IU/mL (under 14)', 'negative'])], ['Anti-CCP', 'negative'], ['CRP', `${int(r, 2, 9)} mg/L`], ['Film', 'normal'], ['Story', pick(r, ['her son had red cheeks two weeks ago', 'a child-care group with a lace-like rash', 'fever and a faint lacy rash last week'])]], why: 'The joints are right for rheumatoid arthritis but the time is wrong: under 3 weeks, with a child’s rash in the story. RF can be positive for a while.', next: 'Parvovirus IgM, an NSAID if safe, look again in 4 to 6 weeks. Ask about pregnancy and sickle cell disease at home.' };
  if (dx === 'psa') { const s = r() < 0.5 ? 'r' : 'l'; return { dx, who: w(30, 58), weeks: int(r, 8, 60), stiff: '1 hour', marks: { ...finger(int(r, 2, 4), s), ...one(['knee', 'dip5'], s === 'r' ? 'l' : 'r'), ...one(['mtp4', 'toe4'], s) }, rows: [['RF', 'negative'], ['Anti-CCP', 'negative'], ['CRP', `${int(r, 4, 26)} mg/L`], ['Film', 'fluffy new bone beside an end joint'], ['Skin and nails', pick(r, ['pits in three nails', 'scaly plaque behind the ear', 'nail lifting at two fingers'])]], why: 'One whole finger is swollen, an end joint is hit and the sides do not match. Nails and scalp give the name.', next: 'Look at scalp, navel and nails; ask about back pain and red eyes.' }; }
  if (dx === 'sle') return { dx, who: w(18, 40, 'woman'), weeks: int(r, 6, 40), stiff: '45 minutes', marks: both(['pip2', 'pip3', 'pip4', 'knee'], 'tender'), rows: [['RF', 'negative'], ['ANA', '1:1,280, homogeneous'], ['CRP', '4 mg/L'], ['CBC', 'white cells 2.9, platelets 118 (thousand/µL)'], ['Urine', pick(r, ['protein 2+', 'normal'])], ['Film', 'no erosion']], why: 'Joints ache more than they swell, CRP is low, and the blood is involved: low white cells and platelets with a high ANA.', next: 'Anti-dsDNA, anti-Sm, C3, C4, creatinine and a urine protein ratio this week.' };
  if (dx === 'iron') return { dx, who: w(46, 66, 'man'), weeks: int(r, 40, 200), stiff: '15 minutes', marks: both(['mcp2', 'mcp3'], 'both'), rows: [['RF', 'negative'], ['CRP', '3 mg/L'], ['ALT', `${int(r, 58, 96)} U/L`], ['Film', 'hook-shaped spurs at MCP 2 and 3, chalk line in the wrist'], ['Other', pick(r, ['new diabetes', 'low sex drive, tanned skin', 'brother with liver disease'])]], why: 'Only the second and third knuckles, short stiffness, hooks instead of bites, and a raised liver test.', next: 'Transferrin saturation and ferritin, then the HFE gene. Blood removal protects liver and heart.' };
  if (dx === 'pmr') return { dx, who: w(66, 82), weeks: int(r, 2, 8), stiff: '2 hours', marks: both(['shoulder', 'hip'], 'tender'), rows: [['RF', 'negative'], ['Anti-CCP', 'negative'], ['ESR', `${int(r, 58, 98)} mm/h`], ['Hands and feet', 'no swelling'], ['Asked about', 'no headache, no jaw pain, normal sight']], why: 'Over 65, both shoulders and hips, long stiffness, high ESR and quiet hands. If small joints swell later or anti-CCP is positive, think again: late rheumatoid arthritis starts like this.', next: 'Ask about headache, jaw and eyes at each visit: the danger is giant cell arteritis.' };
  return { dx, who: w(56, 80, 'woman'), weeks: int(r, 100, 500), stiff: '10 minutes', marks: both(['dip2', 'dip3', 'pip3'], 'tender'), rows: [['RF', pick(r, ['18 IU/mL (under 14)', 'negative'])], ['Anti-CCP', 'negative'], ['CRP', '2 mg/L'], ['Feel', 'hard bony knobs, no warmth'], ['Film', 'spurs and uneven space at the end joints']], why: 'End joints, hard knobs, minutes of stiffness and normal CRP. A weak RF is common at this age and means nothing here.', next: 'Hand exercises, topical NSAID, splint for the thumb base. No antibody follow-up.' };
}

/** A map for the counting drill: 28-joint and other joints mixed. */
export function drill(seed: number): Marks {
  const r = gen(seed * 53 + 5); const out: Marks = {}; const inside = [...SET28], outside = Object.keys(JOINT).filter((i) => !SET28.includes(i) && kindOf(i) !== 'other' && !/-m$/.test(i));
  const put = (from: string[], n: number) => { for (let i = 0; i < n && from.length; i++) { const id = from.splice(Math.floor(r() * from.length), 1)[0]; out[id] = pick(r, ['tender', 'swollen', 'both', 'both']); } };
  put(inside, int(r, 4, 10)); put(outside, int(r, 2, 5)); return out;
}

export type Truth = 'active' | 'quiet' | 'drug' | 'pain' | 'feet';
export const TRUTHS: { v: Truth; l: string }[] = [{ v: 'active', l: 'Truly active' }, { v: 'quiet', l: 'Truly quiet' }, { v: 'drug', l: 'Drug hides activity' }, { v: 'pain', l: 'Pain, not inflammation' }, { v: 'feet', l: 'Feet were missed' }];
export interface TrapPt { truth: Truth; who: string; drug: string; a: Act; marks: Marks; note: string; why: string; next: string }
export function trap(seed: number): TrapPt {
  const r = gen(seed * 71 + 3); const truth = pick(r, ['active', 'quiet', 'drug', 'pain', 'feet'] as Truth[]); const age = int(r, 24, 78); const who = `${age}-year-old ${r() < 0.7 ? 'woman' : 'man'}`; const marks: Marks = {};
  const all = [...SET28]; const put = (n: number, m: 'tender' | 'swollen' | 'both') => { for (let i = 0; i < n && all.length; i++) marks[all.splice(Math.floor(r() * all.length), 1)[0]] = m; };
  const mk = (esr: number, crp: number, pg: number, mg: number): Act => { const c = count(marks, SET28); return { t: c.tender, s: c.swollen, esr, crp, pg, mg }; };
  if (truth === 'active') { put(int(r, 5, 9), 'both'); put(int(r, 1, 3), 'tender'); return { truth, who, drug: 'methotrexate', a: mk(int(r, 34, 70), int(r, 14, 45), int(r, 5, 8), int(r, 5, 7)), marks, note: 'Stiff until 10 in the morning.', why: 'Swollen joints, blood tests and both globals point the same way.', next: 'Change treatment now, see again in a month.' }; }
  if (truth === 'quiet') { put(r() < 0.5 ? 1 : 0, 'tender'); return { truth, who, drug: 'methotrexate and adalimumab', a: mk(int(r, 4, 11), int(r, 1, 3), int(r, 0, 2), 0), marks, note: 'Feet examined: normal. Works full time.', why: 'Every part of the score is low, the feet were checked, and the drug does not hide CRP by itself.', next: 'Stay the course. After a long time at target, reduce step by step.' }; }
  if (truth === 'drug') { put(int(r, 4, 6), 'swollen'); return { truth, who, drug: pick(r, ['tocilizumab', 'sarilumab']), a: mk(int(r, 1, 3), 1, int(r, 2, 4), int(r, 4, 5)), marks, note: 'Stiff for an hour each morning.', why: 'An interleukin 6 blocker takes ESR and CRP to the floor, so the DAS28 drops whatever the joints do. The swollen joints and the CDAI tell the truth.', next: 'Follow by CDAI. Not at target after 3 to 6 months: change the drug.' }; }
  if (truth === 'pain') { put(int(r, 10, 17), 'tender'); return { truth, who, drug: 'methotrexate and etanercept', a: mk(int(r, 5, 14), int(r, 1, 4), int(r, 7, 9), int(r, 1, 2)), marks, note: 'Sleeps badly, aches in muscles too, tired.', why: 'No joint is swollen and the blood is normal. Tender joints and the patient global carry the whole score: fibromyalgia, present in about 1 of 5, adds about 1.2 points.', next: 'Keep the arthritis drugs as they are. Explain, treat sleep, start graded movement.' }; }
  put(r() < 0.5 ? 1 : 0, 'tender'); return { truth, who, drug: 'methotrexate', a: mk(int(r, 8, 16), int(r, 3, 7), int(r, 2, 4), 1), marks: { ...marks, ...both(pick(r, [['mtp2', 'mtp3'], ['mtp4', 'mtp5'], ['ankle', 'mtp3']]), 'both') }, note: 'Walks "on pebbles". Bought wider shoes.', why: 'The 28 joints stop at the knee. The swollen joints are in the feet and count nowhere in DAS28 or CDAI.', next: 'Film the feet, treat as active, and count the feet at every visit.' };
}

/* ── a year of visits ── */
export const STEPS = ['no drug yet', 'methotrexate 15 mg a week', 'methotrexate 25 mg by injection', 'combination of 2 to 3 drugs', 'methotrexate and a biologic'];
const EFF = [0, 0.5, 0.72, 0.86, 0.97];
/** Usual care acts only above this CDAI. With it about 63 of 100 on the rule and 17 of 100 on usual care end at CDAI 4 or less (TICORA remission: 65% and 16%). */
export const USUAL = 9;
export interface YearPt { base: number; resp: number; seed: number }
export const yearPt = (seed: number): YearPt => { const r = gen(seed * 41 + 11); return { base: int(r, 28, 46), resp: 0.82 + 0.26 * r(), seed }; };
/** CDAI month by month. steps[m] is the treatment step during month m to m + 1. */
export function yearCourse(p: YearPt, steps: number[]) { const N = normals(p.seed + 100); const out: number[] = [p.base]; let v = p.base; steps.forEach((s) => { const goal = p.base * (1 - Math.min(0.98, EFF[clamp(Math.round(s), 0, 4)] * p.resp)); v = approach(v, goal, 1.3, 1); out.push(r1(clamp(v + N() * 0.9, 0, 76))); }); return out; }
/** Autopilot. rule: monthly look, step up when a step has had 2 months and CDAI is over 2.8. usual: looks every 4 months, steps up only when over USUAL. */
export function autopilot(p: YearPt, how: 'rule' | 'usual', months = 18) { const steps: number[] = []; let s = 1, since = 0; for (let m = 0; m < months; m++) { const c = yearCourse(p, steps); const now = c[c.length - 1]; if (m > 0 && s < 4) { if (how === 'rule' ? since >= 2 && now > 2.8 : m % 4 === 0 && now > USUAL) { s += 1; since = 0; } } steps.push(s); since += 1; } return { steps, cdai: yearCourse(p, steps) }; }

/* ── scoring a film ── */
export interface SharpFilm { state: HandState; ero: string[]; nar: string[]; fake: string[] }
export function sharpFilm(seed: number): SharpFilm {
  const r = gen(seed * 67 + 19); const pool = ['mcp1', 'mcp2', 'mcp3', 'mcp4', 'mcp5', 'ip1', 'pip2', 'pip3', 'pip4', 'pip5']; const take = (n: number) => { const p = [...pool]; return Array.from({ length: n }, () => p.splice(Math.floor(r() * p.length), 1)[0]); };
  const ero = take(int(r, 2, 4)); const nar = take(int(r, 1, 3)); const fake = r() < 0.6 ? [pick(r, ['dip2', 'dip3', 'dip4'])] : []; const state: HandState = {};
  ero.forEach((i) => { state[i] = { ...state[i], erosion: 0.65 + 0.35 * r(), swell: 0.5 }; }); nar.forEach((i) => { state[i] = { ...state[i], narrow: 0.95 }; }); fake.forEach((i) => { state[i] = { spur: 0.9, narrow: 0.7 }; });
  return { state, ero, nar, fake };
}
export const grade = (mine: string[], truth: string[]) => ({ hit: mine.filter((i) => truth.includes(i)).length, miss: truth.filter((i) => !mine.includes(i)), extra: mine.filter((i) => !truth.includes(i)) });
export { isTender, isSwollen };

const EX: Act = { t: 6, s: 4, esr: 28, crp: 20, pg: 5, mg: 4 };
const P0: PtsIn = { marks: both(['mcp2', 'mcp3', 'wrist']), rf: 'neg', acpa: 'high', apr: true, weeks: 9, better: false, erosions: false };
export const TESTS: SelfTest[] = [
  ['DAS28-ESR: 6 tender, 4 swollen, ESR 28, global 50', dasEsr(EX), 4.964, 0.002],
  ['DAS28-CRP: same, CRP 20 mg/L', dasCrp(EX), 4.688, 0.002],
  ['CDAI same patient', cdai(EX), 19, 0], ['SDAI with CRP 20 mg/L = 2 mg/dL', sdai(EX), 21, 0],
  ['CDAI 2.8 is remission', cdaiBand(2.8), 0, 0], ['CDAI 10.1 is moderate', cdaiBand(10.1), 2, 0], ['DAS28 5.1 is moderate', dasBand(5.1), 2, 0],
  ['2010: 6 small joints, ACPA high, CRP, 9 weeks', points(P0).sum, 8, 0],
  ['2010: 11 joints with a small one give 5', points({ ...P0, marks: { ...both(['mcp2', 'mcp3', 'mcp4', 'pip2', 'pip3']), ...one(['knee'], 'l') } }).jt, 5, 0],
  ['2010: DIP and big toe base give 0', points({ ...P0, marks: both(['dip2', 'mtp1']) }).jt, 0, 0],
  ['2010: two knees give 1', points({ ...P0, marks: both(['knee']) }).jt, 1, 0],
  ['Boolean 2.0: 1, 1, CRP 10 mg/L, global 2', inBoolean({ t: 1, s: 1, esr: 10, crp: 10, pg: 2, mg: 1 }) ? 1 : 0, 1, 0],
  ['Boolean 2.0 fails at global 2.5', inBoolean({ t: 1, s: 1, esr: 10, crp: 10, pg: 2.5, mg: 1 }) ? 1 : 0, 0, 0],
  ['neck: gap 9 bent, room 19, back gap', neck({ gap: 9, room: 19, pannus: 0, flexed: true }).back, 12, 0.001],
];
