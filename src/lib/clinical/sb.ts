import type { SelfTest } from './types';
import { both, count, finger, one, toe, type Marks } from '@/lib/joints';
import type { HandState } from '@/components/joint/HandFilm';
import { clamp } from '@/lib/longrun';
import { rng } from '@/lib/skin';

const gen = (seed: number) => { const r = rng(seed * 7 + 3); r(); r(); return r; };
const pick = <T,>(r: () => number, a: T[]): T => a[Math.min(a.length - 1, Math.floor(r() * a.length))];
const int = (r: () => number, lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));
/** Every kind comes up once per round of a.length seeds, in a new order each round. */
export function deal<T>(a: T[], seed: number): T {
  const n = a.length, k = Math.max(0, Math.round(seed) - 1); const r = gen(Math.floor(k / n) + 41); const p = [...a];
  for (let i = n - 1; i > 0; i--) { const j = Math.min(i, Math.floor(r() * (i + 1))); [p[i], p[j]] = [p[j], p[i]]; }
  return p[k % n];
}

/* ── CASPAR ── */
export type Psor = 'none' | 'now' | 'past' | 'family';
export interface CasparIn { entry: boolean; psor: Psor; nail: boolean; dact: boolean; rfNeg: boolean; bone: boolean }
export const PSOR_PTS: Record<Psor, number> = { none: 0, now: 2, past: 1, family: 1 };
export function caspar(c: CasparIn) {
  const parts = { psor: PSOR_PTS[c.psor], nail: +c.nail, dact: +c.dact, rf: +c.rfNeg, bone: +c.bone };
  const sum = parts.psor + parts.nail + parts.dact + parts.rf + parts.bone;
  return { parts, sum, met: c.entry && sum >= 3 };
}

/* ── DAPSA and MDA ── */
export const dapsa = (t: number, s: number, pain10: number, glob10: number, crpMgDl: number) => t + s + pain10 + glob10 + crpMgDl;
export const dapsaBand = (v: number): 0 | 1 | 2 | 3 => (v <= 4 ? 0 : v <= 14 ? 1 : v <= 28 ? 2 : 3);
export interface MdaIn { marks: Marks; skin: number /* % body */; pain: number /* 0-100 */; global: number /* 0-100 */; haq: number; crp: number /* mg/dL */ }
/** Tender joints of 68, swollen of 66 (hips cannot be judged for swelling), tender entheses. */
export function mda(m: MdaIn) {
  const c = count(m.marks); const hips = ['hip-r', 'hip-l'].filter((h) => m.marks[h] === 'swollen' || m.marks[h] === 'both').length;
  const ent = Object.keys(m.marks).filter((i) => /^(achilles|patella|tubercle|epicondyle|trochanter)-/.test(i)).length;
  const t = c.tender, s = Math.max(0, c.swollen - hips);
  const ok = [t <= 1, s <= 1, ent <= 1, m.skin <= 3, m.pain <= 15, m.global <= 20, m.haq <= 0.5];
  const n = ok.filter(Boolean).length; const d = dapsa(t, s, m.pain / 10, m.global / 10, m.crp);
  return { t, s, ent, ok, n, met: n >= 5, dapsa: d, band: dapsaBand(d) };
}

/* ── patterns ── */
export type Pat = 'oligo' | 'poly' | 'dip' | 'axial' | 'mutilans' | 'ra' | 'oa' | 'gout';
export const PATS: Pat[] = ['oligo', 'poly', 'dip', 'axial', 'mutilans', 'ra', 'oa', 'gout'];
export const PAT: Record<Pat, { name: string; tell: string[]; next: string }> = {
  oligo: { name: 'Psoriatic: few, uneven', tell: ['Under 5 joints, one side more than the other', 'A whole toe swollen: dactylitis', 'Tender Achilles insertion', 'Fluffy bone at one finger joint only'], next: 'Look for skin and nails. NSAID and an injection if mild; methotrexate if dactylitis, nails, high CRP or damage.' },
  poly: { name: 'Psoriatic: many, both sides', tell: ['Looks like rheumatoid disease, but end finger joints take part', 'No bone thinning around the joints', 'Fluffy new bone; antibodies negative'], next: 'Methotrexate early; a biologic if not at target by 3 to 6 months.' },
  dip: { name: 'Psoriatic: end joints', tell: ['End finger joints swell next to diseased nails', 'Soft swelling, not hard knobs', 'On film bites and fluff, not hooks'], next: 'Nails and end joints share one insertion: choose a drug that covers both.' },
  axial: { name: 'Psoriatic: spine', tell: ['Stiff back and one sacroiliac joint more than the other', 'Heel insertions tender', 'The hand film can be normal'], next: 'Sacroiliac MRI. NSAID, then a TNF, IL-17 or JAK blocker. Methotrexate does not help the spine.' },
  mutilans: { name: 'Psoriatic: mutilans', tell: ['Pencil-in-cup ends and shortened digits', 'One joint fused beside one dissolved', 'Fingers telescope when pulled'], next: 'Lost bone does not come back. A strong biologic now protects the other digits; hand surgery opinion.' },
  ra: { name: 'Rheumatoid arthritis', tell: ['Knuckles and wrists, both sides, end joints free', 'Bites at the joint edge with thin bone around', 'No new bone'], next: 'RF, anti-CCP, methotrexate.' },
  oa: { name: 'Osteoarthritis', tell: ['Hard knobs at end and middle joints', 'Hooks of bone at the edges, space narrowed', 'Stiff for minutes, not hours'], next: 'No drug for the immune system. Pads, exercise, pain care.' },
  gout: { name: 'Gout', tell: ['Big toe base and midfoot, in attacks', 'Punched-out bite with an overhanging lip away from the joint space', 'A dense lump in the soft tissue'], next: 'Needle and polarized light, then urate-lowering to target.' },
};
export interface PatCase { dx: Pat; marks: Marks; story: string; skin: string; blood: string; seed: number }
export function patMarks(dx: Pat, seed: number): Marks {
  const r = gen(seed + 100); const s = pick(r, ['r', 'l'] as const), o = s === 'r' ? 'l' : 'r';
  switch (dx) {
    case 'oligo': return { ...toe(int(r, 3, 4), s), ...one(['knee'], o, 'swollen'), ...one([`pip${int(r, 2, 4)}`], 'r'), [`achilles-${o}`]: 'tender' };
    case 'poly': return { ...both(['mcp2', 'pip3', 'wrist']), ...both(['dip2', 'dip3']), ...one(['pip4', 'dip4', 'knee'], s), ...one(['mcp4', 'mtp4'], o) };
    case 'dip': return { ...one([`dip${int(r, 2, 3)}`, 'dip4'], 'r'), ...one([`dip${int(r, 2, 4)}`], 'l'), [`epicondyle-${s}`]: 'tender' };
    case 'axial': return { lspine: 'stiff', tspine: 'stiff', [`si-${s}`]: 'tender', [`achilles-${s}`]: 'tender', [`achilles-${o}`]: 'tender', ...one(['mtp3'], o) };
    case 'mutilans': return { ...finger(2, 'r'), ...finger(4, 'r'), ...one(['pip3', 'ip1'], 'r', 'swollen'), ...finger(3, 'l'), ...one(['mtp2', 'mtp4'], s) };
    case 'ra': return { ...both(['mcp2', 'mcp3', 'wrist', 'pip3', 'mtp4']), ...one(['mcp4', 'pip2'], s), ...one(['mtp5'], o) };
    case 'oa': return { ...both(['dip2', 'dip3'], 'tender'), ...one(['dip4', 'pip3'], s, 'tender'), ...both(['mtp1'], 'tender'), ...one(['knee'], o, 'tender') };
    default: return { ...one(['mtp1'], s), ...one(['midfoot'], s), ...one(['dip3'], 'r', 'swollen') };
  }
}
/** Hand film for a pattern after some years: 0 fresh, 20 late. */
export function patFilm(dx: Pat, years: number, seed: number): { state: HandState; thin: number } {
  const y = clamp(years, 0, 20), k = clamp(1 - Math.exp(-y / 6), 0, 1), l = clamp((y - 6) / 12, 0, 1), m = patMarks(dx, seed); const has = (b: string) => !!m[`${b}-r`];
  const st: HandState = {}; const put = (b: string, v: HandState[string]) => { st[b] = { ...st[b], ...v }; };
  const digs = ['mcp2', 'mcp3', 'mcp4', 'mcp5', 'pip2', 'pip3', 'pip4', 'pip5', 'dip2', 'dip3', 'dip4', 'dip5', 'ip1', 'wrist'];
  if (dx === 'axial') return { state: {}, thin: 0 };
  digs.filter(has).forEach((b) => put(b, { swell: 0.7 - 0.3 * l }));
  if (dx === 'oligo') digs.filter(has).forEach((b) => put(b, { fluff: k, narrow: 0.4 * k, erosion: 0.4 * k }));
  if (dx === 'poly') digs.filter(has).forEach((b) => put(b, b === 'wrist' ? { narrow: 0.5 * k, erosion: 0.4 * k } : { fluff: 0.9 * k, erosion: 0.6 * k, narrow: 0.6 * k }));
  if (dx === 'dip') digs.filter(has).forEach((b) => put(b, { fluff: k, erosion: 0.75 * k, narrow: 0.7 * k, pencil: 0.35 * l }));
  if (dx === 'mutilans') { put('dip2', { pencil: k }); put('pip4', { pencil: 0.9 * k, slip: 0.3 * l }); put('mcp2', { erosion: 0.6 * k, fluff: 0.6 * k }); put('ip1', { pencil: 0.8 * k }); put('pip3', { narrow: k, fused: y > 7 }); put('dip4', { erosion: 0.8 * k, fluff: 0.7 * k }); put('pip2', { bend: 14 * l, erosion: 0.5 * k }); }
  if (dx === 'ra') digs.filter(has).forEach((b) => put(b, { erosion: 0.85 * k, narrow: 0.7 * k, ...(/^mcp/.test(b) ? { bend: 14 * l } : {}) }));
  if (dx === 'oa') { ['dip2', 'dip3', 'dip4', 'pip3', 'dip5'].forEach((b, i) => put(b, { swell: 0.15, spur: k * (1 - i * 0.1), narrow: 0.8 * k * (1 - i * 0.1), ...(b === 'dip3' ? { gull: 0.6 * l } : {}) })); }
  if (dx === 'gout') { put('dip3', { overhang: 0.9 * k, tophus: 0.9 * k, swell: 0.5 }); put('mcp2', { overhang: 0.55 * l, tophus: 0.5 * l }); }
  return { state: st, thin: dx === 'ra' ? 0.35 + 0.55 * k : 0 };
}
export function patCase(seed: number): PatCase {
  const dx = deal(PATS, seed); const r = gen(seed); const age = { oligo: int(r, 28, 50), poly: int(r, 35, 58), dip: int(r, 30, 55), axial: int(r, 24, 42), mutilans: int(r, 45, 66), ra: int(r, 38, 64), oa: int(r, 58, 78), gout: int(r, 44, 70) }[dx];
  const job = pick(r, ['bus driver', 'nurse', 'roofer', 'cook', 'teacher', 'mechanic', 'cashier', 'gardener', 'programmer', 'home aide']);
  const why = { oligo: 'one toe too thick for the shoe and a swollen knee', poly: 'stiff hands until 10 a.m.', dip: 'fingertips that throb and swell', axial: 'back pain that wakes at 4 a.m.', mutilans: 'fingers that have grown shorter over 15 years', ra: 'a weak grip and an hour and a half of morning stiffness', oa: 'knobby fingers, stiff for ten minutes', gout: 'attacks of foot pain, and now a lump on a finger' }[dx];
  const psorSkin = pick(r, ['Scaly plaque behind the ear; 5 nail pits', 'Violet-brown plaques on both elbows; lifted nails', 'Red scaly buttock cleft; oil-drop spots in two nails', 'Clear skin; 9 nail pits; mother has psoriasis']);
  const skin = { ra: 'Clear skin and nails; a firm lump at the elbow', oa: 'Clear skin and nails', gout: 'Clear skin; white-yellow lump at the finger' }[dx as 'ra'] ?? psorSkin;
  const blood = { ra: 'CRP 28 mg/L, anti-CCP high', oa: 'CRP 2 mg/L, antibodies negative', gout: 'Uric acid 9.8 mg/dL, CRP 12 mg/L' }[dx as 'ra'] ?? `CRP ${int(r, 3, 24)} mg/L, RF and anti-CCP negative`;
  return { dx, marks: patMarks(dx, seed), story: `Age ${age}, ${job}: ${why}.`, skin, blood, seed };
}

/* ── which drug class covers which place ── */
export const DOMS = ['joints', 'spine', 'heel', 'digit', 'skin', 'nail', 'eye', 'gut'] as const;
export type Dom = (typeof DOMS)[number];
export const DOM_NAME: Record<Dom, string> = { joints: 'Limb joints', spine: 'Spine', heel: 'Insertions', digit: 'Whole digit', skin: 'Skin', nail: 'Nails', eye: 'Uveitis', gut: 'Active bowel disease' };
/** 2 first-line backing, 1 weaker or later, 0 not recommended, -1 avoid (may harm or fails there), 9 too little data. */
export type Lvl = 2 | 1 | 0 | -1 | 9;
export interface DrugRow { id: string; name: string; dose: string; jak?: boolean; preg?: boolean; lv: Record<Dom, Lvl> }
const L = (...v: Lvl[]): Record<Dom, Lvl> => Object.fromEntries(DOMS.map((d, i) => [d, v[i]])) as Record<Dom, Lvl>;
export const DRUGS: DrugRow[] = [
  { id: 'mtx', name: 'Methotrexate', dose: '20 to 25 mg once a week, never daily, with folic acid', preg: true, lv: L(2, 0, 1, 1, 1, 1, 1, 1) },
  { id: 'tnf', name: 'TNF antibody', dose: 'Adalimumab 40 mg every 2 weeks, or infliximab 5 mg/kg at weeks 0, 2, 6, then every 8', lv: L(2, 2, 2, 2, 1, 2, 2, 2) },
  { id: 'etn', name: 'Etanercept', dose: '50 mg once a week', lv: L(2, 2, 2, 2, 1, 2, -1, -1) },
  { id: 'il17', name: 'IL-17 blocker', dose: 'Secukinumab 150 mg weekly for weeks 0 to 4, then every 4 weeks (300 mg with marked skin disease); ixekizumab 160 mg, then 80 mg every 4 weeks; bimekizumab 160 mg every 4 weeks', lv: L(2, 2, 2, 2, 2, 2, 9, -1) },
  { id: 'il23', name: 'IL-23 blocker', dose: 'Guselkumab 100 mg at weeks 0 and 4, then every 8 weeks; risankizumab 150 mg at weeks 0 and 4, then every 12', lv: L(2, 0, 2, 2, 2, 2, 9, 2) },
  { id: 'il12', name: 'Ustekinumab (IL-12/23)', dose: '45 mg at weeks 0 and 4, then every 12 weeks', lv: L(2, 0, 2, 2, 2, 2, 9, 2) },
  { id: 'jak', name: 'JAK inhibitor', dose: 'Upadacitinib 15 mg daily or tofacitinib 5 mg twice daily', jak: true, preg: true, lv: L(1, 2, 2, 2, 1, 1, 9, 2) },
  { id: 'apr', name: 'Apremilast', dose: '30 mg twice daily after a stepwise start', preg: true, lv: L(1, 0, 1, 1, 1, 2, 9, 0) },
];
export function rankDrugs(doms: Dom[], jakRisk: boolean, preg: boolean) {
  return DRUGS.map((d) => {
    const v = doms.map((q) => d.lv[q]); const avoid = v.includes(-1) || (preg && !!d.preg); const full = v.filter((q) => q === 2).length; const some = v.filter((q) => q === 1).length;
    const score = full * 3 + some - (v.includes(0) ? 2 : 0) - (d.jak ? (jakRisk ? 4 : 1) : 0) - (avoid ? 100 : 0);
    return { d, v, avoid, covers: full + some, full, score };
  }).sort((a, b) => b.score - a.score);
}

/* ── after an infection ── */
export type Germ = 'salm' | 'campy' | 'shig' | 'yers' | 'ct' | 'strep' | 'parvo' | 'chik' | 'hbv';
export const GERMS: { id: Germ; name: string; story: string; lo: number; hi: number; use: [number, number]; share: number | null; test: string; note: string; hue: number }[] = [
  { id: 'salm', name: 'Salmonella', story: 'diarrhea', lo: 3, hi: 42, use: [7, 28], share: 4, test: 'Stool culture or gene panel', note: 'In one outbreak the median gap was 8.5 days.', hue: 28 },
  { id: 'campy', name: 'Campylobacter', story: 'diarrhea', lo: 3, hi: 42, use: [7, 28], share: 3, test: 'Stool culture or gene panel', note: 'Mostly mild; HLA-B27 plays little part.', hue: 44 },
  { id: 'shig', name: 'Shigella', story: 'bloody diarrhea', lo: 3, hi: 42, use: [7, 28], share: 1, test: 'Stool culture or gene panel', note: 'Fewer joints follow it than Salmonella.', hue: 352 },
  { id: 'yers', name: 'Yersinia', story: 'diarrhea, pain low on the right', lo: 3, hi: 42, use: [7, 28], share: 5, test: 'Stool culture (tell the laboratory)', note: 'Can imitate appendicitis; joint disease may last over 6 months.', hue: 12 },
  { id: 'ct', name: 'Chlamydia', story: 'burning, or nothing at all', lo: 3, hi: 42, use: [7, 28], share: 3, test: 'NAAT on urine or a swab', note: 'Often silent: test even when the answer is no.', hue: 262 },
  { id: 'strep', name: 'Streptococcal sore throat', story: 'sore throat', lo: 7, hi: 35, use: [14, 21], share: null, test: 'Throat test, ASO, anti-DNase B, ECG', note: 'This leads to rheumatic fever, with its own rules and penicillin for years.', hue: 204 },
  { id: 'parvo', name: 'Parvovirus B19', story: 'rash, mild fever', lo: 0, hi: 14, use: [5, 12], share: null, test: 'Parvovirus IgM', note: 'Joints come with or just after the rash, in the second week of illness.', hue: 330 },
  { id: 'chik', name: 'Chikungunya', story: 'high fever after a mosquito area', lo: 0, hi: 7, use: [0, 3], share: null, test: 'RT-PCR early, then IgM', note: 'Joints hurt from the first days and may stay for months.', hue: 180 },
  { id: 'hbv', name: 'Hepatitis B, before jaundice', story: 'tired, hives', lo: 0, hi: 28, use: [0, 14], share: null, test: 'HBsAg and anti-HBc IgM', note: 'Joints swell before the skin turns yellow and settle as it does.', hue: 90 },
];
export type Fit = 'usual' | 'window' | 'early' | 'late';
export function fits(g: Germ, day: number): Fit { const q = GERMS.find((x) => x.id === g) ?? GERMS[0]; return day < q.lo ? 'early' : day > q.hi ? 'late' : day >= q.use[0] && day <= q.use[1] ? 'usual' : 'window'; }
export interface Exposure { id: 'a' | 'b' | 'c'; day: number; what: string }
export function exposureCase(seed: number) {
  const r = gen(seed + 300); const true1 = pick(r, [{ w: 'Three days of diarrhea after a barbecue', g: 'a gut infection such as Salmonella' }, { w: 'Loose, bloody stools on a trip to Guatemala', g: 'a gut infection such as Shigella or Campylobacter' }, { w: 'Burning on passing urine after a new partner', g: 'chlamydia' }, { w: 'Belly cramps and diarrhea shared by the whole family', g: 'a gut infection such as Campylobacter' }]);
  const old = pick(r, ['Diarrhea on a cruise', 'A treated chlamydia infection', 'Food poisoning at a wedding']); const fresh = pick(r, ['A flu shot', 'A cold with a runny nose', 'A long run in new shoes', 'A twisted ankle on the other side']);
  const day = int(r, 8, 30); const rows = [{ day, what: true1.w, ok: true }, { day: int(r, 120, 300), what: old, ok: false }, { day: int(r, 0, 2), what: fresh, ok: false }];
  const sh = int(r, 0, 2); const ord = [rows[sh], rows[(sh + 1) % 3], rows[(sh + 2) % 3]]; const ids = ['a', 'b', 'c'] as const;
  const s = pick(r, ['r', 'l'] as const); const marks: Marks = { ...one(['knee'], s, 'swollen'), ...(r() < 0.6 ? one(['ankle'], s === 'r' ? 'l' : 'r', 'both') : {}), ...(r() < 0.5 ? toe(int(r, 2, 4), s) : {}), [`achilles-${s}`]: 'tender' };
  return { who: `${pick(r, ['Man', 'Woman'])}, ${int(r, 17, 48)}`, rows: ord.map((x, i): Exposure => ({ id: ids[i], day: x.day, what: x.what })), right: ids[ord.findIndex((x) => x.ok)], day, germ: true1.g, marks };
}

/* ── two years after reactive arthritis, 100 people ── */
export type Now = 'active' | 'well' | 'again' | 'chronic';
export interface Person { heal: number /* month */; chronic: boolean; back: number | null /* month of relapse */; dur: number }
/** Median recovery 3 to 4 months; about 20 of 100 never settle (35 when HLA-B27 positive: teaching value); 35 of 100 of the settled relapse. */
export function people(seed: number, b27: boolean): Person[] {
  const r = gen(seed + 500); const pc = b27 ? 0.35 : 0.2;
  return Array.from({ length: 100 }, (_, i) => { const chronic = i < Math.round(pc * 100); const heal = chronic ? 999 : 0.8 + 7 * Math.pow(r(), 1.6) * (b27 ? 1.3 : 1); const rel = r() < 0.38; return { chronic, heal, back: !chronic && rel ? heal + 2 + r() * 14 : null, dur: 1 + r() * 3 }; });
}
export function stateAt(p: Person, m: number): Now { if (p.chronic) return m >= 6 ? 'chronic' : 'active'; if (m < p.heal) return m >= 6 ? 'chronic' : 'active'; if (p.back !== null && m >= p.back && m < p.back + p.dur) return 'again'; return 'well'; }
export function tally(ps: Person[], m: number) { const t: Record<Now, number> = { active: 0, well: 0, again: 0, chronic: 0 }; ps.forEach((p) => { t[stateAt(p, m)] += 1; }); return t; }

/* ── virus or not ── */
export type Vdx = 'parvo' | 'chik' | 'hbv' | 'rea' | 'ra';
export const VDX: Vdx[] = ['parvo', 'chik', 'hbv', 'rea', 'ra'];
export const VTEST: Record<Vdx, { test: string; name: string; why: string; then: string }> = {
  parvo: { test: 'Parvovirus IgM', name: 'Parvovirus B19', why: 'Small hand joints on both sides within days of a mild rash, often from a child at home or school. RF can be weakly positive.', then: 'Ibuprofen and patience: usually gone in 3 weeks. Ask about pregnancy and blood disease, where the virus is dangerous.' },
  chik: { test: 'Chikungunya PCR or IgM', name: 'Chikungunya', why: 'High fever, rash and crippling pain in hands, wrists and ankles from the first days, after a mosquito area.', then: 'Over 40% still have symptoms after 3 months. Test for dengue as well before giving NSAIDs, because dengue can bleed. Report it.' },
  hbv: { test: 'HBsAg, anti-HBc IgM', name: 'Hepatitis B', why: 'Hives and symmetric joints with raised liver enzymes before any jaundice.', then: 'The arthritis fades as jaundice appears. Test and vaccinate contacts. No methotrexate.' },
  rea: { test: 'Joint fluid, NAAT, stool', name: 'Reactive arthritis', why: 'A few large leg joints on uneven sides and a heel, 1 to 4 weeks after gut or genital infection.', then: 'NSAID once the fluid is clean, treat the infection and partners if genital.' },
  ra: { test: 'RF, anti-CCP, films', name: 'Early rheumatoid arthritis', why: 'Knuckles, wrists and balls of the feet on both sides for over 6 weeks, no fever, no rash, no travel.', then: 'Rheumatology within weeks and methotrexate.' },
};
export function viralCase(seed: number) {
  const dx = deal(VDX, seed); const r = gen(seed + 700); const s = pick(r, ['r', 'l'] as const), o = s === 'r' ? 'l' : 'r';
  const marks: Marks = { parvo: both(['mcp2', 'mcp3', 'pip2', 'pip3', 'wrist'], r() < 0.5 ? 'tender' : 'both'), chik: { ...both(['wrist', 'mcp2', 'mcp3', 'pip3', 'ankle']), ...both(['mtp3'], 'tender') }, hbv: { ...both(['pip2', 'pip3', 'pip4', 'wrist']), ...both(['knee', 'ankle'], 'tender') }, rea: { ...one(['knee'], s), ...one(['ankle'], o, 'swollen'), ...toe(int(r, 2, 4), o), [`achilles-${s}`]: 'tender' as const }, ra: { ...both(['mcp2', 'mcp3', 'wrist', 'mtp4']), ...one(['pip3', 'mtp5'], s) } }[dx];
  const days = { parvo: int(r, 6, 16), chik: int(r, 5, 40), hbv: int(r, 6, 18), rea: int(r, 7, 30), ra: int(r, 50, 120) }[dx];
  const who = { parvo: pick(r, ['Woman, 31, day-care worker', 'Woman, 36, mother of a 5-year-old', 'Girl, 15, babysits her cousins']), chik: pick(r, ['Man, 52, back from Puerto Rico', 'Woman, 44, visited family in Brazil', 'Boy, 12, summer with grandparents in the Dominican Republic']), hbv: pick(r, ['Man, 38, new to town, never vaccinated', 'Woman, 47, shared injection equipment last fall', 'Man, 29, new partner this spring']), rea: pick(r, ['Man, 24, college runner', 'Girl, 11, after a class picnic', 'Woman, 33, back from hiking']), ra: pick(r, ['Woman, 46, hairdresser', 'Man, 61, retired welder', 'Woman, 53, nurse']) }[dx];
  const clue = { parvo: 'A lacy rash on the arms last week, no fever now', chik: 'Began with 103 °F (39.4 °C) and a rash; joints hurt from day one', hbv: 'Hives for a week, no appetite, urine a little dark', rea: pick(r, ['Diarrhea two weeks before; now one eye was sticky', 'Mild burning on passing urine three weeks before']), ra: 'No fever, no rash, no travel; stiff until 10 a.m.' }[dx];
  const lab = { parvo: 'RF weakly positive, hemoglobin a little low, CRP 6 mg/L', chik: 'Lymphocytes low, CRP 34 mg/L', hbv: 'ALT 640 U/L, bilirubin 1.1 mg/dL', rea: 'CRP 58 mg/L, urine: white cells, no nitrite', ra: 'CRP 22 mg/L, ALT normal' }[dx];
  return { dx, marks, days, who, clue, lab };
}

/* ── bowel and joint over two years ── */
export type Gut = 't1' | 't2' | 'ax';
export const GUT: Record<Gut, { name: string; what: string; tx: string }> = {
  t1: { name: 'Type 1: rides with the bowel', what: 'Each joint rise follows a bowel flare and is gone within about 10 weeks. Few large leg joints.', tx: 'Treat the flare. An injection if one knee stays. No drug just for the joints.' },
  t2: { name: 'Type 2: own clock, small joints', what: 'The joint line stays up for months whether the bowel is calm or not. Five or more joints, mostly hands.', tx: 'Sulfasalazine or methotrexate, then a TNF antibody. Exclude rheumatoid arthritis with anti-CCP.' },
  ax: { name: 'Axial: own clock, the back', what: 'Morning back stiffness climbs slowly and ignores the bowel.', tx: 'TNF antibody, a JAK inhibitor as the next option. Not vedolizumab or ustekinumab for the back.' },
};
const bump = (t: number, c: number, w: number, h: number) => h * Math.exp(-Math.pow((t - c) / w, 2));
export function gutCase(seed: number) {
  const dx = deal(['t1', 't2', 'ax'] as Gut[], seed); const r = gen(seed + 900); const f = [3 + r() * 3, 10.5 + r() * 3, 18 + r() * 3]; const hs = f.map(() => 45 + r() * 45); const wob = r() * 6; const b0 = 25 + r() * 15; const mid = [f[0] + 3.9, f[1] + 4.1]; const s = pick(r, ['r', 'l'] as const), o = s === 'r' ? 'l' : 'r';
  const marks: Marks = dx === 't1' ? { ...one(['knee'], s), ...one(['ankle'], o) } : dx === 't2' ? { ...both(['mcp2', 'mcp3', 'pip2', 'pip3', 'wrist']) } : { lspine: 'stiff', tspine: 'stiff', 'si-r': 'tender', 'si-l': 'tender' };
  /** Months 0 to 24, 0 to 100 of the worst. calmed: bowel flares after month 12 are prevented. */
  const bowel = (t: number, calmed = false) => clamp(6 + f.reduce((a, c, i) => a + bump(t, c, 1.1, calmed && c > 11 ? hs[i] * 0.05 : hs[i]), 0), 0, 100);
  const joint = (t: number, calmed = false) => clamp(dx === 't1' ? 3 + f.reduce((a, c, i) => a + bump(t, c + 0.35, 1.05, (calmed && c > 11 ? 0.05 : 1) * hs[i] * 0.9), 0) : dx === 't2' ? 12 + 52 / (1 + Math.exp(-(t - 3) * 1.3)) + 9 * Math.sin(t * 0.9 + wob) + bump(t, mid[0], 1.4, 18) : b0 + 1.7 * t + 6 * Math.sin(t * 0.5 + wob) + bump(t, mid[1], 1.6, 14), 0, 100);
  return { dx, marks, bowel, joint, flares: f };
}

/* ── the red eye ── */
export type Eye = 'uveitis' | 'conj' | 'epi' | 'angle' | 'herpes';
export type Urg = 'today' | 'week' | 'home';
export interface EyeLook { ring: number /* redness at the iris edge */; pink: number /* diffuse */; patch: number /* one sector */; pupil: number /* radius 5-20 */; stuck: number /* 0-1 */; cells: number /* per 1x1 mm */; hypo: number /* 0-1 */; goo: number /* 0-1 */; haze: number /* 0-1 cornea */; dend: boolean }
export const EYE: Record<Eye, { name: string; urg: Urg; why: string; next: string }> = {
  uveitis: { name: 'Acute anterior uveitis', urg: 'today', why: 'Redness deepest around the iris, a small pupil, cells floating in the beam, no discharge. It aches and light hurts.', next: 'Steroid drops hourly while awake and a pupil-widening drop, started by the eye doctor. Then ask about the back.' },
  conj: { name: 'Conjunctivitis', urg: 'home', why: 'Even pinkness, sticky lashes, normal pupil, clear chamber, clear sight after blinking.', next: 'Wash hands, warm water, mostly no antibiotic. Contact lens wearers and newborns are seen the same day.' },
  epi: { name: 'Episcleritis', urg: 'week', why: 'One red sector, hardly any pain, normal pupil and sight. In bowel disease it follows the gut.', next: 'Eye visit within days and a question about the bowel. Severe boring pain would be scleritis: then today.' },
  angle: { name: 'Acute angle closure', urg: 'today', why: 'Hazy cornea, a mid-wide pupil that does not move, headache and vomiting, halos around lights, an eye hard as stone.', next: 'Emergency department now. Do not widen the pupil.' },
  herpes: { name: 'Herpes of the cornea', urg: 'today', why: 'A branching line that stains green, tearing, a gritty eye that hates light.', next: 'Antiviral treatment by an eye doctor. Steroid drops started blindly make it worse: the reason for the slit lamp.' },
};
export const cellGrade = (n: number) => (n < 1 ? 0 : n <= 5 ? 0.5 : n <= 15 ? 1 : n <= 25 ? 2 : n <= 50 ? 3 : 4);
export const gradeWord = (g: number) => (g === 0 ? 'no cells' : g === 0.5 ? 'trace (0.5+)' : `${g}+`);
export function eyeCase(seed: number): { dx: Eye; look: EyeLook; who: string; says: string } {
  const dx = deal(['uveitis', 'conj', 'epi', 'angle', 'herpes', 'uveitis'] as Eye[], seed); const r = gen(seed + 1100); const base: EyeLook = { ring: 0, pink: 0.1, patch: 0, pupil: 11, stuck: 0, cells: 0, hypo: 0, goo: 0, haze: 0, dend: false };
  const look: EyeLook = { ...base, ...(dx === 'uveitis' ? { ring: 0.7 + 0.3 * r(), pink: 0.25, pupil: 6 + 2 * r(), stuck: r() < 0.6 ? 0.4 + 0.5 * r() : 0, cells: int(r, 8, 58), hypo: r() < 0.3 ? 0.5 : 0 } : dx === 'conj' ? { pink: 0.75, goo: 0.8 } : dx === 'epi' ? { patch: 0.8 } : dx === 'angle' ? { ring: 0.6, pink: 0.45, pupil: 17, haze: 0.75 } : { ring: 0.35, pink: 0.4, dend: true, cells: int(r, 0, 3) }) };
  const who = { uveitis: pick(r, ['Man, 27, with old back pain', 'Boy, 14, with heel pain', 'Woman, 35, with psoriasis', 'Man, 41, with Crohn disease']), conj: pick(r, ['Girl, 6, from kindergarten', 'Teacher, 29', 'Man, 33, with a cold']), epi: pick(r, ['Woman, 31, with ulcerative colitis', 'Man, 45, with Crohn disease']), angle: pick(r, ['Woman, 68, far-sighted', 'Man, 72, new cold tablets']), herpes: pick(r, ['Man, 38, with cold sores', 'Woman, 52, with one watery eye']) }[dx];
  const says = { uveitis: '"It aches, and I can’t stand the light."', conj: '"It itches and sticks shut in the morning."', epi: '"It looks awful but hardly hurts."', angle: '"My head is splitting, I threw up, and lamps have rainbows."', herpes: '"Like sand in it, and light hurts."' }[dx];
  return { dx, look, who, says };
}
/** n points inside a w by h box. */
export function dots(n: number, seed: number, w: number, h: number): [number, number, number][] { const r = gen(seed + 1300); return Array.from({ length: Math.max(0, Math.round(n)) }, () => [r() * w, r() * h, 0.7 + r() * 0.6]); }

/* ── the family ── */
export const FEATS = ['psoriasis', 'bowel', 'infection', 'eye', 'spine', 'heel', 'digit', 'b27'] as const;
export type Feat = (typeof FEATS)[number];
export const FEAT: Record<Feat, string> = { psoriasis: 'Psoriasis', bowel: 'Bowel disease', infection: 'Infection before', eye: 'Uveitis', spine: 'Inflamed back', heel: 'Heel, insertion', digit: 'Whole digit', b27: 'HLA-B27' };
export type Fam = 'psa' | 'rea' | 'ibd' | 'ax' | 'era' | 'und';
export const FAMS: Fam[] = ['psa', 'rea', 'ibd', 'ax', 'era', 'und'];
export const FAM: Record<Fam, { name: string; hue: number; typical: Feat[]; key: string }> = {
  psa: { name: 'Psoriatic arthritis', hue: 14, typical: ['psoriasis', 'digit', 'heel', 'spine'], key: 'Psoriasis in the patient or a close relative, nails, whole digits.' },
  rea: { name: 'Reactive arthritis', hue: 352, typical: ['infection', 'heel', 'digit', 'eye', 'b27'], key: 'A gut or genital infection 3 days to 6 weeks earlier.' },
  ibd: { name: 'Bowel disease arthritis', hue: 120, typical: ['bowel', 'spine', 'eye'], key: 'Crohn disease or ulcerative colitis, known or found by looking.' },
  ax: { name: 'Axial spondyloarthritis', hue: 40, typical: ['spine', 'b27', 'eye', 'heel'], key: 'Back pain over 3 months begun before 45, with sacroiliitis or HLA-B27.' },
  era: { name: 'Enthesitis-related (child)', hue: 204, typical: ['heel', 'b27', 'spine', 'eye'], key: 'Onset before 16: heels, knees, hips; the back often later.' },
  und: { name: 'Undifferentiated', hue: 275, typical: ['heel', 'digit'], key: 'Meets the peripheral rule, but no trigger or partner disease yet. Look again in 6 to 12 months.' },
};
/** ASAS peripheral rule. arthritis, enthesitis or dactylitis to enter; one major feature, or two of the others. */
export function asasPeripheral(f: Feat[], arthritis: boolean, family = false) {
  const has = (x: Feat) => f.includes(x); const entry = arthritis || has('heel') || has('digit'); const major = (['psoriasis', 'bowel', 'infection', 'b27', 'eye'] as Feat[]).filter(has);
  // the "other" features must be additional to the entry feature
  const minor = [arthritis, has('heel'), has('digit')].filter(Boolean).length - 1 + +has('spine') + +family;
  return { entry, major, minor: Math.max(0, minor), met: entry && (major.length > 0 || minor >= 2) };
}
export function famCase(seed: number) {
  const dx = deal(FAMS, seed); const r = gen(seed + 1500); const must: Record<Fam, Feat[]> = { psa: ['psoriasis'], rea: ['infection'], ibd: ['bowel'], ax: ['spine', 'b27'], era: ['heel'], und: ['heel', 'digit'] }; const opt: Record<Fam, Feat[]> = { psa: ['digit', 'heel', 'spine', 'eye'], rea: ['heel', 'digit', 'b27', 'eye'], ibd: ['spine', 'eye', 'heel'], ax: ['eye', 'heel'], era: ['b27', 'spine', 'eye'], und: ['spine'] };
  let f = [...must[dx], ...opt[dx].filter(() => r() < 0.5)]; if (dx === 'era' && f.length < 2) f = [...f, 'b27']; if (dx === 'psa' && f.length < 2) f = [...f, 'digit'];
  const arthritis = dx === 'ax' ? r() < 0.3 : true; const age = dx === 'era' ? int(r, 8, 15) : dx === 'ax' ? int(r, 22, 40) : int(r, 19, 58);
  const say: Record<Feat, string> = { psoriasis: pick(r, ['scaly scalp for years', 'plaques on the elbows', 'pitted nails and a father with psoriasis']), bowel: pick(r, ['Crohn disease since age 20', 'ulcerative colitis in remission', 'months of loose stools, calprotectin 900 µg/g']), infection: pick(r, ['diarrhea 2 weeks before', 'chlamydia found last week']), eye: 'a painful red eye last year', spine: pick(r, ['night back pain that eases with walking', 'alternating buttock pain']), heel: pick(r, ['heels sore on the first steps', 'tender kneecap insertions']), digit: 'one whole swollen toe', b27: 'HLA-B27 positive' };
  return { dx, f: FEATS.filter((x) => f.includes(x)), arthritis, age, lines: FEATS.filter((x) => f.includes(x)).map((x) => say[x]) };
}

const T0: MdaIn = { marks: { 'knee-r': 'both' }, skin: 2, pain: 35, global: 30, haq: 0.4, crp: 0.3 };
export const TESTS: SelfTest[] = [
  ['CASPAR: psoriasis now 2 + nails + digit + RF negative', caspar({ entry: true, psor: 'now', nail: true, dact: true, rfNeg: true, bone: false }).sum, 5, 0],
  ['CASPAR: family history only counts 1', caspar({ entry: true, psor: 'family', nail: true, dact: true, rfNeg: true, bone: false }).sum, 4, 0],
  ['CASPAR: no inflamed joint, not met', +caspar({ entry: false, psor: 'now', nail: true, dact: true, rfNeg: true, bone: true }).met, 0, 0],
  ['DAPSA 6 + 4 + 5 + 4 + 1.2', dapsa(6, 4, 5, 4, 1.2), 20.2, 1e-9],
  ['DAPSA band at 14 is low', dapsaBand(14), 1, 0], ['DAPSA band at 28.1 is high', dapsaBand(28.1), 3, 0],
  ['MDA 5 of 7 with pain and global missed', mda(T0).n, 5, 0], ['MDA met at 5', +mda(T0).met, 1, 0],
  ['DAPSA of the same patient', mda(T0).dapsa, 8.8, 1e-9],
  ['Salmonella at 14 days is the usual gap', +(fits('salm', 14) === 'usual'), 1, 0], ['Salmonella at 60 days is too late', +(fits('salm', 60) === 'late'), 1, 0], ['Chlamydia at 40 days is still in the window', +(fits('ct', 40) === 'window'), 1, 0],
  ['20 cells per field is grade 2', cellGrade(20), 2, 0], ['two-year crowd adds to 100', Object.values(tally(people(1, false), 12)).reduce((a, b) => a + b, 0), 100, 0],
  ['ASAS peripheral: arthritis + heel + digit meets by two others', +asasPeripheral(['heel', 'digit'], true).met, 1, 0], ['ASAS peripheral: arthritis alone does not', +asasPeripheral([], true).met, 0, 0],
];
