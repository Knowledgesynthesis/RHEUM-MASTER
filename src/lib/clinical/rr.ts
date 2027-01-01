import { rng } from '../skin';
import type { HandState } from '@/components/joint/HandFilm';
import { both, one, type Marks } from '../joints';
import type { SelfTest } from './types';

const pick = <T,>(R: () => number, a: readonly T[]): T => a[Math.min(a.length - 1, Math.floor(R() * a.length))];
const mixUp = <T,>(R: () => number, a: readonly T[]): T[] => a.map((v) => ({ v, k: R() })).sort((p, q) => p.k - q.k).map((o) => o.v);
const between = (R: () => number, a: number, b: number) => Math.round(a + R() * (b - a));
const clamp = (v: number, lo: number, hi: number) => (Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : lo);

/* ── sarcoid: the two-year course after Löfgren syndrome ── */
export type Gene = 'unknown' | 'pos' | 'neg';
/** People of 100 still ill at 24 months. Unknown: about 10. DRB1*03: almost none (drawn as 3). Without it: 49. */
export const STAY: Record<Gene, number> = { unknown: 10, pos: 3, neg: 49 };
/** Of 100 people, how many still have disease at month t (ends exactly at STAY at 24 months). */
export function stillIll(g: Gene, t: number) { const m = clamp(t, 0, 24), e = Math.exp(-24 / 7); return STAY[g] + ((100 - STAY[g]) * (Math.exp(-m / 7) - e)) / (1 - e); }
/** Of 100, how many still have swollen ankles: half clear by 2 months, most between 6 and 10 weeks. */
export const ankles = (t: number) => { const m = clamp(t, 0, 24); const f = (v: number) => 1 / (1 + Math.exp((v - 1.9) / 0.32)); return (100 * f(m)) / f(0); };
export type LofAct = 'wait' | 'treat' | 'today' | 'done';
export const LOF_ACT: Record<LofAct, string> = { wait: 'NSAID, next visit', treat: 'Treat or refer soon', today: 'Hospital or eye doctor today', done: 'Clear: stop routine visits' };
export interface LofVisit { month: number; rows: [string, string][]; right: LofAct; why: string }
const LOF: ((R: () => number) => LofVisit)[] = [
  (R) => ({ month: 1, rows: [['Ankles', 'less swollen, still stiff'], ['Shin lumps', 'fading like bruises'], ['Film', 'nodes unchanged'], ['ECG, calcium', `normal, ${(9.2 + R() * 0.7).toFixed(1)} mg/dL`]], right: 'wait', why: 'This is the normal course. Joints take 6 to 10 weeks and nodes take months. Unchanged nodes at 1 month are no reason to treat or to sample.' }),
  (R) => ({ month: pick(R, [3, 5]), rows: [['Ankles', 'normal'], ['Film', 'nodes smaller, lungs clear'], ['Breath', 'normal'], ['Calcium', `${(9 + R() * 0.8).toFixed(1)} mg/dL`]], right: 'wait', why: 'The nodes shrink and nothing else is wrong. See the patient again at 6 to 12 months, sooner with new signs.' }),
  (R) => ({ month: pick(R, [2, 6, 9]), rows: [['Ankles', 'normal'], ['New', pick(R, ['fainted on the stairs', 'two spells of near-fainting'])], ['ECG', pick(R, ['PR 260 ms, right bundle block', 'second-degree block, rate 44'])], ['Film', 'nodes smaller']], right: 'today', why: 'Fainting with a new block is heart sarcoid until shown otherwise. It needs a monitor today, however good the film looks.' }),
  (R) => ({ month: pick(R, [1, 4, 8]), rows: [['Ankles', 'better'], ['New', pick(R, ['blurred sight and floaters in one eye', 'painful eye, light hurts'])], ['Film', 'nodes the same'], ['Calcium', 'normal']], right: 'today', why: 'Uveitis threatens sight. A slit-lamp examination the same day decides on drops or more.' }),
  (R) => ({ month: pick(R, [4, 7]), rows: [['Ankles', 'normal'], ['New', 'thirst, constipation, tired'], ['Calcium', `${(11.4 + R() * 1).toFixed(1)} mg/dL`], ['Creatinine', `${(1.4 + R() * 0.4).toFixed(1)} mg/dL`]], right: 'treat', why: 'Granulomas make active vitamin D. High calcium is already hurting the kidney: stop vitamin D and calcium tablets, give fluids and start treatment within days.' }),
  (R) => ({ month: pick(R, [9, 12]), rows: [['Breath', 'short on one flight of stairs'], ['Lung capacity', `${between(R, 62, 72)}% of predicted, was 88%`], ['Film', 'streaks in both upper lungs'], ['Ankles', 'normal']], right: 'treat', why: 'The disease has moved into the lung and costs capacity. This is the moment for prednisone or methotrexate through a lung clinic.' }),
  () => ({ month: 24, rows: [['Ankles', 'normal'], ['Film', 'clear'], ['Breath, eyes, ECG', 'normal'], ['Calcium', '9.4 mg/dL']], right: 'done', why: 'Two years, all clear: about 9 of 10 end here. Name the signs that should bring the person back: eye pain, fainting, breathlessness.' }),
];
export const lofVisit = (seed: number): LofVisit => { const R = rng(seed * 71 + 5); return LOF[(seed * 3 + 1) % LOF.length](R); };

/* ── organ map: sarcoid, IgG4, GPA, tuberculosis ── */
export type Dz = 'sarc' | 'igg4' | 'gpa' | 'tb';
export const DZ: Record<Dz, { name: string; hue: number; tissue: string; test: string }> = {
  sarc: { name: 'Sarcoidosis', hue: 100, tissue: 'Tight balls of macrophages with giant cells, no dead center, few lymphocytes around them.', test: 'Biopsy of the easiest lesion, stains and culture for tuberculosis and fungi, calcium, ECG, eye examination.' },
  igg4: { name: 'IgG4-related disease', hue: 265, tissue: 'Scar fibers in cartwheel swirls, many plasma cells (IgG4 brown), closed veins. No granuloma.', test: 'Core or open biopsy with IgG4 and IgG stains, serum IgG4, C3 and C4, CT of chest and abdomen.' },
  gpa: { name: 'GPA (granulomatosis with polyangiitis)', hue: 8, tissue: 'Map-shaped dead zones with dark debris, scattered giant cells and a small vessel with a dying wall.', test: 'ANCA by PR3 and MPO immunoassay, urine with microscopy, creatinine, CT of chest and sinuses, biopsy.' },
  tb: { name: 'Tuberculosis', hue: 42, tissue: 'A granuloma with a dead, cheese-like center, a wall of macrophages and a collar of lymphocytes.', test: 'Three sputum samples or tissue for smear, culture and PCR; skin or blood test; HIV test. Before any steroid or TNF inhibitor.' },
};
export interface Organ { id: string; name: string; at: Partial<Record<Dz, [1 | 2, string]>> }
export const ORGANS: Organ[] = [
  { id: 'brain', name: 'Brain and lining', at: { sarc: [1, 'Facial palsy, pituitary failure, thick lining at the base.'], igg4: [1, 'Thick dura with headache; pituitary swelling.'], gpa: [1, 'Thick dura, nerve palsies.'], tb: [1, 'Meningitis at the base over weeks.'] } },
  { id: 'eye', name: 'Eye', at: { sarc: [2, 'Uveitis, often silent: slit lamp for all.'], gpa: [1, 'Scleritis; a mass that pushes the eye forward.'], igg4: [1, 'Thick eye muscles and orbit tissue; the eye bulges, sight is often kept.'] } },
  { id: 'tear', name: 'Tear glands', at: { igg4: [2, 'Both swollen, painless, little dryness.'], sarc: [1, 'Swollen and dry.'] } },
  { id: 'nose', name: 'Nose and sinuses', at: { gpa: [2, 'Crusts, bleeding, a bridge that sinks.'], sarc: [1, 'Stuffy nose, lupus pernio on the skin.'], igg4: [1, 'Polyps and allergy-like sinus disease.'] } },
  { id: 'saliva', name: 'Salivary glands', at: { igg4: [2, 'Both submandibular glands firm and large.'], sarc: [1, 'Parotids; with uveitis and facial palsy: Heerfordt.'], gpa: [1, 'Seldom a swollen parotid.'] } },
  { id: 'thyroid', name: 'Thyroid', at: { igg4: [1, 'Riedel thyroid: stone hard, presses on the airway.'] } },
  { id: 'nodes', name: 'Nodes at the lung root', at: { sarc: [2, 'Equal on both sides, large, painless.'], tb: [2, 'One side, may have a dead center on CT.'], igg4: [1, 'Mildly enlarged, many groups.'] } },
  { id: 'lung', name: 'Lungs', at: { sarc: [2, 'Small nodules along the airways, upper half.'], gpa: [2, 'Nodules that hollow out; bleeding.'], tb: [2, 'Cavity at the top, night sweats.'], igg4: [1, 'Thick airway walls, nodules.'] } },
  { id: 'heart', name: 'Heart', at: { sarc: [2, 'Block, fainting, weak pump: ECG for all.'], tb: [1, 'Pericarditis that stiffens.'] } },
  { id: 'aorta', name: 'Aorta and back wall of the belly', at: { igg4: [2, 'A cuff around the lower aorta that catches both ureters.'] } },
  { id: 'pancreas', name: 'Pancreas and bile ducts', at: { igg4: [2, 'Sausage shape with a rim; painless jaundice.'] } },
  { id: 'liver', name: 'Liver and spleen', at: { sarc: [1, 'Raised alkaline phosphatase, large spleen.'], tb: [1, 'Small nodules in spread disease.'] } },
  { id: 'kidney', name: 'Kidneys', at: { gpa: [2, 'Crescents: blood, protein and casts in urine, creatinine climbs in days.'], igg4: [1, 'Low complement, patchy cortex.'], sarc: [1, 'Stones and damage from calcium.'], tb: [1, 'White cells in urine without the usual bacteria.'] } },
  { id: 'skin', name: 'Skin', at: { sarc: [2, 'Shin lumps (Löfgren), lupus pernio, bumps in old scars.'], gpa: [1, 'Purpura, ulcers.'], tb: [1, 'Erythema nodosum; lupus vulgaris.'] } },
  { id: 'joint', name: 'Joints and bone', at: { sarc: [2, 'Ankles; later lacy finger bones.'], gpa: [1, 'Joints that hurt and move about.'], tb: [1, 'One hip, knee or the spine, slowly.'] } },
];
export interface OrganCase { dx: Dz; on: string[]; who: string; lab: string; why: string }
const OC_LAB: Record<Dz, string[]> = {
  sarc: ['Calcium 11.1 mg/dL, ANCA negative', 'ACE normal, calcium 24-hour urine high', 'Interferon test negative, lymphocytes low'],
  igg4: ['IgG4 690 mg/dL, C3 low, ANCA negative', 'Eosinophils slightly high, CRP normal, IgG4 410 mg/dL', 'CRP normal, creatinine up with both ureters narrowed'],
  gpa: ['PR3 antibody strongly positive, CRP 148 mg/L', 'Urine with red cell casts, creatinine 2.1 mg/dL', 'CRP 120 mg/L, platelets 560,000, red cells in urine'],
  tb: ['Interferon test positive, weight down 15 lb', 'Night sweats for 6 weeks, ESR 88 mm/h', 'Contact with a sick uncle, CRP 60 mg/L'],
};
export function organCase(seed: number): OrganCase {
  const R = rng(seed * 137 + 11); const dx = (['igg4', 'sarc', 'gpa', 'tb'] as Dz[])[(seed * 5 + Math.floor(seed / 4)) % 4];
  const strong = mixUp(R, ORGANS.filter((o) => o.at[dx]?.[0] === 2).map((o) => o.id)), weak = mixUp(R, ORGANS.filter((o) => o.at[dx]?.[0] === 1).map((o) => o.id));
  const on = [...strong.slice(0, 2), ...weak.slice(0, 1)];
  const best = ORGANS.find((o) => o.id === strong[0]);
  return { dx, on, who: `${between(R, dx === 'igg4' ? 48 : 16, dx === 'igg4' ? 76 : 62)}-year-old ${pick(R, ['teacher', 'cook', 'driver', 'farm worker', 'nurse', 'welder', 'student adviser'])}`, lab: pick(R, OC_LAB[dx]), why: best ? `${best.name}: ${best.at[dx]?.[1]}` : DZ[dx].tissue };
}

/* ── IgG4 classification (2019), points ── */
export interface Ig4In { entry: boolean; excl: string[]; hist: number; stain: number; serum: number; gland: number; chest: number; panc: number; kid: number; retro: number }
export const IG4: { id: 'hist' | 'stain' | 'serum' | 'gland' | 'chest' | 'panc' | 'kid' | 'retro'; name: string; hue: number; opts: [number, string][] }[] = [
  { id: 'hist', name: 'Tissue', hue: 265, opts: [[0, 'none or unhelpful'], [4, 'dense lymphocytes'], [6, '+ closed veins'], [13, '+ cartwheel scar']] },
  { id: 'stain', name: 'IgG4 stain', hue: 30, opts: [[0, 'few'], [7, 'share or count raised'], [14, 'both raised'], [16, 'over 70% and over 50 cells']] },
  { id: 'serum', name: 'Serum IgG4', hue: 205, opts: [[0, 'normal or not done'], [4, 'up to 2 × limit'], [6, '2 to 5 ×'], [11, 'over 5 ×']] },
  { id: 'gland', name: 'Glands, both sides', hue: 330, opts: [[0, 'none'], [6, 'one pair'], [14, 'two pairs or more']] },
  { id: 'chest', name: 'Chest', hue: 185, opts: [[0, 'none'], [4, 'thick airway walls'], [10, 'band beside the spine']] },
  { id: 'panc', name: 'Pancreas', hue: 48, opts: [[0, 'none'], [8, 'swollen all over'], [11, '+ capsule-like rim'], [19, '+ bile ducts']] },
  { id: 'kid', name: 'Kidney', hue: 8, opts: [[0, 'none'], [6, 'low complement'], [8, 'thick renal pelvis'], [10, 'dark patches, both']] },
  { id: 'retro', name: 'Behind the belly', hue: 145, opts: [[0, 'none'], [4, 'thick aortic wall'], [8, 'cuff around the lower aorta']] },
];
export const IG4_EXCL = ['Fever', 'No answer to steroid', 'PR3 or MPO ANCA', 'Ro or La antibody', 'Eosinophils over 3,000', 'Low white cells and platelets', 'Necrosis or granuloma in tissue', 'Cancer not excluded'];
export const IG4_CUT = 20;
export function ig4(p: Ig4In) { const sum = IG4.reduce((a, d) => a + (Number.isFinite(p[d.id]) ? p[d.id] : 0), 0); return { sum, out: !p.entry ? 'entry' as const : p.excl.length ? 'excluded' as const : sum >= IG4_CUT ? 'yes' as const : 'short' as const }; }
export function ig4Case(seed: number): Ig4In {
  const R = rng(seed * 53 + 7); const p: Ig4In = { entry: true, excl: [], hist: 0, stain: 0, serum: 0, gland: 0, chest: 0, panc: 0, kid: 0, retro: 0 };
  mixUp(R, IG4).slice(0, 3 + Math.floor(R() * 2)).forEach((d) => { p[d.id] = pick(R, d.opts.slice(1))[0]; });
  if (R() < 0.3) p.excl = [pick(R, IG4_EXCL)];
  return p;
}

/* ── the mirror hand ── */
export type MDx = 'iron' | 'pth' | 'acro' | 'hoa' | 'cheiro' | 'rs3pe' | 'sarcoid' | 'mrh' | 'oa' | 'ra';
export interface Bone { x: number; y: number; a: number; L: number; w: number }
// the same geometry as the hand film, so that extra signs land on the bones
const RAY: [number, number, number, number[], number][] = [[74, 246, -42, [44, 34, 26], 7.4], [92, 232, -9, [64, 42, 26, 19], 7], [109, 229, -1, [62, 47, 30, 20], 7], [125, 232, 7, [56, 43, 28, 20], 6.4], [139, 238, 17, [51, 34, 20, 18], 6]];
/** Bone i (0 metacarpal, 1 proximal, 2 middle, 3 end) of ray r (0 thumb to 4 little) in film units, for a straight hand. */
export function boneAt(r: number, i: number, narrow = 0): Bone {
  const [x0, y0, a, len, w] = RAY[clamp(r, 0, 4)]; const k = clamp(i, 0, len.length - 1); const t = (a * Math.PI) / 180; let x = x0, y = y0; const gap = 3.6 * (1 - 0.92 * clamp(narrow, 0, 1));
  for (let n = 0; n < k; n++) { x += Math.sin(t) * (len[n] + gap); y -= Math.cos(t) * (len[n] + gap); }
  return { x, y, a, L: len[k], w: w * [1, 0.86, 0.72, 0.6][k] };
}
export interface Mirror { name: string; test: string; trap: string; sign: string; next: string; src: string[] }
export const MIRROR: Record<MDx, Mirror> = {
  iron: { name: 'Hemochromatosis', test: 'Transferrin saturation', trap: 'osteoarthritis', sign: 'Hooks on the thumb side of metacarpal heads 2 and 3, space lost there, a chalk line at the wrist. End joints clean.', next: 'Over 45%: ferritin, then the HFE test. Weekly blood removal to ferritin 50 to 150. Test close relatives.', src: ['rr-iron', 'rr-hook'] },
  pth: { name: 'Hyperparathyroidism', test: 'Calcium with PTH', trap: 'rheumatoid arthritis', sign: 'Lace-like bites along the thumb side of middle phalanges 2 and 3 and thin finger tips. The joints themselves are intact or look wide.', next: 'High calcium with a PTH that is not low makes the diagnosis. Ask about stones and a kidney disease.', src: ['rr-pth'] },
  acro: { name: 'Acromegaly', test: 'IGF-1', trap: 'osteoarthritis', sign: 'Spaces too wide, thick soft tissue, big square spurs and broad finger tips. Osteoarthritis narrows the space; this widens it first.', next: 'IGF-1, then a glucose load test and an MRI of the pituitary. Ask about ring and shoe size.', src: ['rr-acro'] },
  hoa: { name: 'Hypertrophic osteoarthropathy', test: 'Chest film', trap: 'early rheumatoid arthritis', sign: 'A second line of new bone runs along the shafts. Joint spaces are normal and the finger ends are bulbous.', next: 'Film the chest today. In a child think of lung, heart, bowel and the inherited form.', src: ['rr-hoa', 'rr-hoa2'] },
  cheiro: { name: 'Diabetic stiff hand', test: 'Hemoglobin A1c', trap: 'scleroderma', sign: 'Nothing wrong in bone or joint. The fingers cannot straighten: stiff collagen.', next: 'Check eyes and kidneys: the stiff hand travels with small-vessel damage. Therapy, better glucose.', src: ['rr-cheiro'] },
  rs3pe: { name: 'RS3PE', test: 'CRP and a cancer search by age and signs', trap: 'seronegative rheumatoid arthritis', sign: 'Thick soft tissue over the whole hand back, clean bones.', next: 'Prednisone in a modest dose works within days. 16 of 100 had a cancer; a relapse should restart the search.', src: ['rr-rs3'] },
  sarcoid: { name: 'Sarcoid bone disease', test: 'Calcium and a chest film', trap: 'psoriatic arthritis', sign: 'Round holes and a lacy pattern inside the phalanges of a swollen finger. The joint space is kept.', next: 'Biopsy of skin is the easiest proof. Eye examination and ECG.', src: ['rr-sarcjoint', 'rr-organs'] },
  mrh: { name: 'Multicentric reticulohistiocytosis', test: 'Skin biopsy of a bead', trap: 'psoriatic arthritis', sign: 'Sharp bites at the joint edges of end and middle joints without new bone, and lumps in the skin near the nails.', next: 'Look for cancer: 21 of 100 reported cases had one. Treat early; the joint damage stays.', src: ['rr-mrh'] },
  oa: { name: 'Osteoarthritis', test: 'None needed', trap: 'psoriatic arthritis', sign: 'Spurs and lost space at the end joints and one middle joint, knuckles clean.', next: 'No blood test improves this diagnosis. Hand therapy, splint for the thumb, topical NSAID.', src: ['rr-hook'] },
  ra: { name: 'Rheumatoid arthritis', test: 'Anti-CCP with RF', trap: 'sarcoid', sign: 'Thin bone beside the joints, bites at the edges of knuckles 2 and 3 and the wrist, even space loss.', next: 'Treat this week: methotrexate and a plan to a target.', src: ['rr-hook'] },
};
export interface MirrorCase { dx: MDx; state: HandState; thin: number; tufts: number; marks: Marks; who: string; clues: string[]; options: MDx[]; tests: string[] }
export function mirrorCase(seed: number): MirrorCase {
  const all: MDx[] = ['iron', 'hoa', 'pth', 'cheiro', 'acro', 'sarcoid', 'rs3pe', 'oa', 'mrh', 'ra'];
  return mirrorOf(all[(seed * 3 + Math.floor(seed / 10)) % 10], seed);
}
export function mirrorOf(dx: MDx, seed: number): MirrorCase {
  const R = rng(seed * 311 + 17); const v = (a: number, b: number) => a + R() * (b - a); const s: HandState = {}; let thin = 0, tufts = 0, marks: Marks = {}, who = '', clues: string[] = []; const age = (a: number, b: number) => `${between(R, a, b)}-year-old`;
  const all4 = ['2', '3', '4', '5'];
  if (dx === 'iron') { ['mcp2', 'mcp3'].forEach((id) => { s[id] = { narrow: v(0.55, 0.85) }; }); s.wrist = { calc: v(0.7, 1) }; marks = both(['mcp2', 'mcp3'], 'both'); who = `${age(38, 62)} ${pick(R, ['plumber', 'coach', 'engineer'])}`; clues = ['Cannot shake hands', 'Tired, loss of sex drive', pick(R, ['New diabetes', 'ALT 74 U/L'])]; }
  if (dx === 'pth') { tufts = v(0.45, 0.8); marks = both(['pip2', 'pip3'], 'tender'); who = `${age(44, 70)} ${pick(R, ['accountant', 'baker', 'seamstress'])}`; clues = ['Aching bones, tired', 'Kidney stone last year', 'Constipation, thirst']; }
  if (dx === 'acro') { all4.forEach((n) => { s[`mcp${n}`] = { narrow: -1, spur: v(0.35, 0.6), swell: 0.25 }; s[`dip${n}`] = { spur: v(0.5, 0.8) }; s[`pip${n}`] = { spur: v(0.25, 0.5), swell: 0.3 }; }); marks = { ...both(['mcp2', 'mcp3', 'knee'], 'tender'), ...both(['hip'], 'tender') }; who = `${age(36, 58)} ${pick(R, ['bus driver', 'singer', 'carpenter'])}`; clues = ['Rings no longer fit', 'Carpal tunnel in both hands', 'Snores, sweats, new gap between the teeth']; }
  if (dx === 'hoa') { marks = { ...both(['wrist', 'ankle', 'knee'], 'both') }; who = R() < 0.3 ? `${age(13, 17)} student with cystic fibrosis` : `${age(52, 71)} ${pick(R, ['retired printer', 'truck driver'])}, smoked 30 years`; clues = ['Shins ache when the legs hang down', 'Finger ends like drumsticks', 'Cough for 3 months']; }
  if (dx === 'cheiro') { all4.forEach((n) => { s[`pip${n}`] = { swell: 0 }; }); marks = both(['pip2', 'pip3', 'pip4', 'pip5', 'mcp5'], 'stiff'); who = `${age(17, 48)} ${pick(R, ['student', 'clerk', 'mechanic'])}, type 1 diabetes for ${between(R, 9, 22)} years`; clues = ['Palms will not press flat together', 'Skin of the fingers thick and waxy', 'No pain, no swelling, fingers stay warm in the cold']; }
  if (dx === 'rs3pe') { all4.forEach((n) => { s[`mcp${n}`] = { swell: v(0.8, 1) }; s[`pip${n}`] = { swell: v(0.6, 0.9) }; }); s.wrist = { swell: 1 }; marks = both(['wrist', 'mcp2', 'mcp3', 'mcp4', 'mcp5', 'pip2', 'pip3', 'pip4'], 'both'); who = `${age(66, 84)} ${pick(R, ['retired farmer', 'grandfather of six', 'retired teacher'])}`; clues = ['Began within two days', 'Thumb leaves a pit on the back of the hand', 'RF and anti-CCP negative']; }
  if (dx === 'sarcoid') { s.pip2 = { swell: 0.9 }; s.dip2 = { swell: 0.6 }; s.pip4 = { swell: 0.6 }; marks = { ...both(['ankle'], 'tender'), ...one(['pip2', 'dip2', 'pip4'], 'r', 'swollen') }; who = `${age(29, 56)} ${pick(R, ['nurse', 'chef', 'pastor'])}`; clues = ['Two fat fingers, little pain', 'Violet plaque on the nose', 'Dry cough']; }
  if (dx === 'mrh') { ['dip2', 'dip3', 'dip4', 'dip5', 'pip2', 'pip3'].forEach((id) => { s[id] = { erosion: v(0.55, 0.9), narrow: v(0.2, 0.5), swell: 0.3 }; }); marks = both(['dip2', 'dip3', 'dip4', 'dip5', 'pip2', 'pip3', 'knee'], 'both'); who = `${age(38, 62)} ${pick(R, ['florist', 'hairdresser', 'librarian'])}`; clues = ['Red-brown beads along the nail folds', 'Lumps on ears and hands that itch', 'No psoriasis, nails smooth']; }
  if (dx === 'oa') { ['dip2', 'dip3', 'dip5'].forEach((id) => { s[id] = { spur: v(0.6, 0.95), narrow: v(0.6, 0.9) }; }); s.pip3 = { spur: 0.5, narrow: 0.6 }; marks = both(['dip2', 'dip3', 'dip5', 'pip3'], 'tender'); who = `${age(56, 78)} ${pick(R, ['gardener', 'pianist', 'cashier'])}`; clues = ['Stiff for 10 minutes', 'Hard bumps, mother had them too', 'Feels well']; }
  if (dx === 'ra') { all4.forEach((n, i) => { s[`mcp${n}`] = { erosion: i < 2 ? v(0.5, 0.9) : 0.3, narrow: v(0.45, 0.8), swell: 0.6 }; }); s.wrist = { erosion: v(0.5, 0.9), narrow: 0.6, swell: 0.6 }; thin = 0.8; marks = both(['mcp2', 'mcp3', 'mcp4', 'wrist'], 'both'); who = `${age(32, 66)} ${pick(R, ['cleaner', 'dentist', 'packer'])}`; clues = ['Stiff for 2 hours', 'Cannot close the fist', 'Better with movement']; }
  const others = mixUp(R, (Object.keys(MIRROR) as MDx[]).filter((d) => d !== dx)); const options = mixUp(R, [dx, ...others.slice(0, 3)]);
  return { dx, state: s, thin, tufts, marks, who, clues, options, tests: mixUp(R, options.map((d) => MIRROR[d].test)) };
}

/* ── clue trio quiz ── */
export interface Mimic { id: string; name: string; clues: string[]; test: string; link: string }
export const MIMICS: Mimic[] = [
  { id: 'iron', name: 'Hemochromatosis', clues: ['pain on a handshake, knuckles 2 and 3', 'hooks on a hand film', 'tanned skin in winter and new diabetes', 'ALT 80 without alcohol', 'a brother with liver cirrhosis at 50'], test: 'Transferrin saturation', link: 'two knuckles plus liver and sugar: iron' },
  { id: 'leuk', name: 'Leukemia in a child', clues: ['6 years old, leg pain wakes the child', 'white cells 3,500', 'platelets 180,000 with ESR 75', 'pain far worse than the swelling', 'pale and tired for a month'], test: 'Smear and bone marrow', link: 'night pain and counts that do not rise with inflammation' },
  { id: 'hoa', name: 'Hypertrophic osteoarthropathy', clues: ['finger ends like drumsticks', 'shins ache when the legs hang down', 'double line along the shaft on film', 'a new cough at 60', 'wrists swollen, RF negative'], test: 'Chest film or CT', link: 'clubbing plus bone shafts: look in the chest' },
  { id: 'rp', name: 'Relapsing polychondritis', clues: ['red ear, lobe normal', 'hoarse voice', 'the bridge of the nose has sunk', 'noisy breathing', 'arthritis without erosions'], test: 'Breathing flow test and expiratory CT', link: 'cartilage in ear, nose and airway' },
  { id: 'vexas', name: 'VEXAS', clues: ['68-year-old man with fevers', 'red cells large (MCV 109)', 'painful red skin lumps', 'ear chondritis', 'relapses each time prednisone goes below 15 mg'], test: 'UBA1 gene test on blood', link: 'older man, inflammation and a macrocytic anemia' },
  { id: 'scurvy', name: 'Scurvy', clues: ['eats only white foods', 'purple swollen gums', 'corkscrew hairs', 'a child who stopped walking', 'dense white line at the growth plate'], test: 'Vitamin C level and a trial of vitamin C', link: 'diet, gums and growth plate' },
  { id: 'hemo', name: 'Hemophilia joint bleed', clues: ['a 2-year-old boy with one tight knee', 'bruises since he began to crawl', 'tingling before the swelling', 'an uncle who "bled a lot"', 'long PTT'], test: 'PTT, then factor VIII and IX', link: 'a boy, bruises and a sudden full joint' },
  { id: 'sickle', name: 'Sickle cell hand-foot syndrome', clues: ['9 months old, all fingers swollen', 'cries when the feet are touched', 'hemoglobin 7.9 with many young red cells', 'parents from Haiti', 'no fever, film normal at first'], test: 'Hemoglobin analysis or the newborn screen result', link: 'puffy hands and feet in an anemic baby' },
  { id: 'tgct', name: 'Tenosynovial giant cell tumor', clues: ['one knee swells again and again for 2 years', 'brown joint fluid', 'CRP normal', 'dark folds on MRI', '32 years old, no injury'], test: 'MRI with iron-sensitive pictures', link: 'one joint, bloody fluid, quiet blood tests' },
  { id: 'al', name: 'AL amyloid', clues: ['firm, bulky shoulders', 'carpal tunnel in both hands', 'large tongue', 'kappa light chains high', 'easy bruising around the eyes'], test: 'Light chains and protein electrophoresis, blood and urine', link: 'shoulder pads, wrists and a protein from plasma cells' },
  { id: 'acro', name: 'Acromegaly', clues: ['shoe size up by two', 'rings cut off', 'joint spaces too wide on film', 'sweating and a deep voice', 'big square spurs at 42'], test: 'IGF-1', link: 'growth in an adult' },
  { id: 'charcot', name: 'Charcot foot', clues: ['warm swollen foot with little pain', 'cannot feel a monofilament', 'foot 4 °C warmer than the other side', 'no wound, no fever', 'diabetes for 20 years'], test: 'Film of the foot, then MRI', link: 'heat without feeling' },
  { id: 'ici', name: 'Checkpoint inhibitor arthritis', clues: ['nivolumab for 3 months', 'knees and wrists swollen, RF negative', 'rash and a thyroid that failed last month', 'kidney cancer in remission', 'stiff for 2 hours each morning'], test: 'Ask for the drug list; grade it', link: 'new arthritis after a cancer drug that frees T cells' },
  { id: 'mrh', name: 'Multicentric reticulohistiocytosis', clues: ['beads along the nail folds', 'fingers that shorten', 'end joints eaten without new bone', 'itching lumps on hands and ears', '50-year-old woman, nails smooth'], test: 'Skin biopsy', link: 'coral beads with destructive end-joint disease' },
];
export function trio(seed: number) {
  const R = rng(seed * 193 + 29); const m = MIMICS[(seed * 5 + 3 + Math.floor(seed / 14)) % MIMICS.length]; const order = mixUp(R, m.clues);
  return { m, clues: order.slice(0, 3), options: mixUp(R, [m, ...mixUp(R, MIMICS.filter((x) => x.id !== m.id)).slice(0, 3)]) };
}

/* ── checkpoint inhibitor arthritis ── */
export type Limit = 'none' | 'tasks' | 'self';
export interface IciIn { limit: Limit; damage: boolean; life: boolean; kg: number }
export const iciGrade = (p: IciIn): 1 | 2 | 3 | 4 => (p.life ? 4 : p.limit === 'self' || p.damage ? 3 : p.limit === 'tasks' ? 2 : 1);
/** Starting prednisone in mg a day: [low, high]. Grade 2: 10 to 20. Grade 3 and 4: 0.5 to 1 mg/kg, rounded to 5 mg, at most 80. */
export function iciDose(g: number, kg: number): [number, number] { const r = (v: number) => Math.min(80, Math.max(5, Math.round(v / 5) * 5)); const w = clamp(kg, 30, 150); return g <= 1 ? [0, 0] : g === 2 ? [10, 20] : [r(w * 0.5), r(w)]; }
/** A straight taper from the start dose to zero over the chosen weeks, in steps of 2.5 mg. First week at full dose. */
export const iciTaper = (start: number, weeks: number, w: number) => { const k = Math.max(2, weeks); return w < 1 ? start : Math.max(0, Math.round((start * (1 - (Math.min(k, Math.floor(w)) / k))) / 2.5) * 2.5); };
/** First week with 10 mg or less: when the cancer drug may come back if the joints are grade 1. */
export function restartWeek(start: number, weeks: number) { for (let w = 0; w <= weeks; w++) if (iciTaper(start, weeks, w) <= 10) return w; return weeks; }

export interface IciCase { who: string; text: string; g: 1 | 2 | 3 | 4; why: string }
export function iciCase(seed: number): IciCase {
  const R = rng(seed * 97 + 13); const drug = pick(R, ['pembrolizumab', 'nivolumab', 'ipilimumab with nivolumab', 'atezolizumab']); const can = pick(R, ['melanoma', 'lung cancer', 'kidney cancer', 'bladder cancer']); const who = `${between(R, 41, 79)}-year-old on ${drug} for ${can}, month ${between(R, 2, 7)}`;
  const all: [1 | 2 | 3 | 4, string[], string][] = [
    [1, ['Stiff fingers for 20 minutes, two slightly swollen knuckles. Does everything as before.', 'One knee a little swollen. Walks the dog, cooks, drives.'], 'Mild, nothing given up: NSAID if the kidneys allow, keep the cancer drug, look again in 2 to 4 weeks.'],
    [2, ['Both wrists and one knee swollen. No longer shops or cooks, but washes and dresses alone.', 'Swollen hands. Stopped driving and typing; manages the shower and clothes.'], 'Tasks outside self-care are lost: prednisone 10 to 20 mg, a pause of the cancer drug is an option, rheumatology within weeks.'],
    [3, ['Ten swollen joints. His wife buttons his shirt and cuts his food.', 'Needs help to stand up, wash and dress. Shoulders, knees and hands swollen.', 'Six swollen joints; the new hand film shows fresh erosions.'], 'Self-care is lost or the joint is being damaged: hold, prednisone 0.5 to 1 mg/kg, rheumatology now. No better in 2 weeks: a second drug.'],
    [4, ['Joint pain with drooping lids, weak neck and breathlessness. Troponin is raised.'], 'This is no longer only arthritis. Muscle and heart are inflamed: hospital today, and the drug stops for good.'],
  ];
  const k = all[(seed * 3 + Math.floor(seed / 4)) % 4]; return { who, text: pick(R, k[1]), g: k[0], why: k[2] };
}

/* ── cartilage map and breathing ── */
export const MCADAM = ['ear', 'nose', 'airway', 'eye', 'inner', 'joint'] as const;
export type Cart = (typeof MCADAM)[number];
export function rpCount(on: string[], biopsy: boolean, steroid: boolean) { const n = MCADAM.filter((c) => on.includes(c)).length; return { n, mcadam: n >= 3, damiani: n >= 3 || (n >= 1 && biopsy) || (n >= 2 && steroid) }; }
/** Flow at volume v (0 full lung, 1 empty) in liters a second. fixed and floppy 0 to 1. Breathing out is positive. */
export function flowOut(v: number, fixed: number, floppy: number) { const x = clamp(v, 0, 1); const base = x < 0.1 ? 9 * (x / 0.1) : 9 * (1 - (x - 0.1) / 0.9); const cap = 9 * (1 - 0.72 * clamp(fixed, 0, 1)) * (1 - 0.72 * clamp(floppy, 0, 1) * Math.min(1, x / 0.15)); return Math.max(0, Math.min(base, cap)); }
export function flowIn(v: number, fixed: number, larynx: number) { const x = clamp(v, 0, 1); return -Math.min(6 * Math.sqrt(Math.max(0, 1 - (2 * x - 1) ** 2)), 6 * (1 - 0.72 * clamp(fixed, 0, 1)) * (1 - 0.72 * clamp(larynx, 0, 1))); }

/* ── the night on call ── */
export type Cls = 'now' | 'today' | 'week' | 'routine';
export const CLS: { v: Cls; l: string; say: string; hue: number }[] = [
  { v: 'now', l: 'Now', say: 'within the hour, emergency team', hue: 350 }, { v: 'today', l: 'Today', say: 'seen before the day ends', hue: 26 }, { v: 'week', l: 'This week', say: 'a booked urgent visit', hue: 205 }, { v: 'routine', l: 'Routine', say: 'next free visit, advice by phone', hue: 150 },
];
export const clsIx = (c: Cls) => CLS.findIndex((x) => x.v === c);
interface CallT { id: string; who: [string, number, number, string][]; t: string[]; right: Cls; organ: string; why: string; call: string }
// who: [unit, from, to, noun]
const CALLS: CallT[] = [
  { id: 'gca', organ: 'sight', who: [['-year-old', 62, 88, 'woman'], ['-year-old', 62, 86, 'man']], t: ['New headache for 2 weeks, jaw hurts when chewing. One eye went dark for 10 minutes this evening.', 'Sore scalp for a month. Since lunch the lower half of the sight in one eye is gone.'], right: 'now', why: 'Giant cell arteritis is taking sight. Steroid goes in tonight, before any biopsy.', call: 'Emergency doctor, eye doctor, rheumatology' },
  { id: 'scler', organ: 'sight', who: [['-year-old', 44, 72, 'person with rheumatoid arthritis']], t: ['Deep, boring eye pain that wakes at night. The white of the eye looks violet, and light hurts.'], right: 'today', why: 'Scleritis can melt the wall of the eye. It needs a slit lamp today; a see-through patch makes it now.', call: 'Eye doctor on call, then rheumatology' },
  { id: 'dah', organ: 'lung', who: [['-year-old', 14, 19, 'girl with lupus'], ['-year-old', 48, 74, 'man with ANCA vasculitis']], t: ['Breathless since yesterday, pale, no blood coughed. Hemoglobin fell by 3 g/dL since last week.', 'Streaks of blood in the sputum, oxygen 88% on room air, urine like cola.'], right: 'now', why: 'Lung bleeding, with or without blood in the sputum. It can become massive within hours.', call: 'Emergency team, intensive care, rheumatology, nephrology' },
  { id: 'src', organ: 'kidney', who: [['-year-old', 36, 64, 'person with early diffuse systemic sclerosis']], t: ['Headache and blurred sight. Home blood pressure 176/106; it was always 110/70.'], right: 'now', why: 'Scleroderma renal crisis until the creatinine says otherwise. An ACE inhibitor starts in hospital at once.', call: 'Emergency team, nephrology' },
  { id: 'rpgn', organ: 'kidney', who: [['-year-old', 33, 77, 'person with nose crusts and aching joints']], t: ['Lab calls: creatinine 2.9 mg/dL, 1.1 three weeks ago. Urine full of red cells. Breathing is fine.'], right: 'today', why: 'A kidney with crescents loses ground each day. Bed today, ANCA, nephrology, steroid before the biopsy result.', call: 'Nephrology, rheumatology' },
  { id: 'cord', organ: 'cord', who: [['-year-old', 17, 42, 'woman with lupus']], t: ['Legs heavy since morning, now cannot walk. Has not passed urine for 10 hours. Numb below the navel.'], right: 'now', why: 'The spinal cord is failing: MRI of the whole spine and steroid within hours. Myelitis, clot or abscess.', call: 'Emergency team, neurology' },
  { id: 'neck', organ: 'cord', who: [['-year-old', 55, 79, 'person with 25 years of rheumatoid arthritis']], t: ['Neck pain for weeks. Since yesterday hands are clumsy, drops cups, electric shock down the back when looking down.'], right: 'now', why: 'The first two neck bones may have slipped onto the cord. Keep the neck still, MRI tonight.', call: 'Emergency team, spine surgeon' },
  { id: 'hot', organ: 'joint', who: [['-year-old', 3, 9, 'boy'], ['-year-old', 51, 84, 'person with diabetes']], t: ['One knee red, hot and full since last night. Will not let anyone move it. Temperature 102 °F.'], right: 'now', why: 'One hot joint with fever is infected until the fluid says no. Cartilage is lost within days.', call: 'Emergency doctor with a needle, orthopedics' },
  { id: 'mas', organ: 'blood', who: [['-year-old', 3, 15, 'child with Still disease']], t: ['Fever no longer comes and goes, it stays. New bruises, sleepy, will not eat.'], right: 'now', why: 'Macrophage activation. Ferritin, platelets, fibrinogen and steroid tonight.', call: 'Pediatric emergency, intensive care, rheumatology' },
  { id: 'caps', organ: 'clot', who: [['-year-old', 24, 56, 'person with antiphospholipid syndrome']], t: ['Stopped the blood thinner for a tooth a week ago. Now purple toes, breathless and confused.'], right: 'now', why: 'Three organs in a week: catastrophic clotting. Heparin, steroid and plasma exchange together.', call: 'Emergency team, hematology, intensive care' },
  { id: 'myo', organ: 'breath', who: [['-year-old', 9, 14, 'girl with dermatomyositis'], ['-year-old', 42, 69, 'person with myositis']], t: ['Food comes back through the nose since yesterday, the voice is wet, the head falls back when lifted from the pillow.'], right: 'now', why: 'Swallow and breath muscles are failing. Nothing by mouth, vital capacity now. Oxygen stays normal until late.', call: 'Emergency team, intensive care, neurology or rheumatology' },
  { id: 'neut', organ: 'infection', who: [['-year-old', 28, 68, 'person on methotrexate and a biologic']], t: ['Temperature 101.5 °F, mouth ulcers. Neutrophils this morning: 380.'], right: 'now', why: 'Fever with neutrophils under 500: antibiotic within 60 minutes.', call: 'Emergency team' },
  { id: 'addis', organ: 'hormone', who: [['-year-old', 31, 76, 'person on prednisone for 2 years']], t: ['Vomiting for a day, no tablet stayed down. Dizzy, cannot stand, very sleepy.'], right: 'now', why: 'Adrenal crisis. Hydrocortisone 100 mg and saline before any result.', call: '911 or the emergency team' },
  { id: 'perf', organ: 'belly', who: [['-year-old', 49, 77, 'person on tocilizumab and prednisone']], t: ['New ache in the lower belly since this morning, pulse 104, no fever.'], right: 'now', why: 'Perforation with the alarm switched off. CT tonight, surgeon aware.', call: 'Emergency doctor, surgeon' },
  { id: 'kd', organ: 'infant', who: [['-month-old', 2, 9, 'baby']], t: ['Eighth day of fever. Two antibiotics did nothing. Slightly red eyes, otherwise no sign.'], right: 'today', why: 'Kawasaki disease in an infant may show nothing but fever. CRP, ESR and an echo today.', call: 'Pediatric hospital team, cardiology' },
  { id: 'nn', organ: 'infant', who: [['-day-old', 1, 6, 'newborn of a mother with anti-Ro antibody']], t: ['The nurse counts a regular pulse of 54. The baby feeds poorly.'], right: 'now', why: 'Heart block from neonatal lupus. ECG and a children’s heart center tonight.', call: 'Neonatal team, pediatric cardiology' },
  { id: 'iga', organ: 'skin', who: [['-year-old', 4, 10, 'child']], t: ['Purple spots on both legs for 2 days, sore ankles. Plays, eats, no belly pain. Blood pressure and urine normal today.'], right: 'week', why: 'IgA vasculitis without belly or kidney signs. Urine and blood pressure again within a week; belly pain changes it to now.', call: 'Pediatric clinic' },
  { id: 'newra', organ: 'joint', who: [['-year-old', 29, 66, 'person']], t: ['Swollen knuckles and wrists for 7 weeks, stiff until 11 AM. No fever.', 'Six swollen finger joints for 2 months, cannot close the fist. Feels well otherwise.'], right: 'week', why: 'Probably new rheumatoid arthritis. Early treatment saves joints: an urgent visit within days, not tonight.', call: 'Rheumatology early-arthritis clinic' },
  { id: 'gout', organ: 'joint', who: [['-year-old', 47, 78, 'man with known gout']], t: ['Big toe attack since midday, just like the last three. No fever, toe skin intact. Asks which of his tablets to take.'], right: 'routine', why: 'A known attack with a known plan: treat early by phone, review urate later. Fever or a new joint would change it.', call: 'Advice by phone' },
  { id: 'osteo', organ: 'joint', who: [['-year-old', 58, 81, 'person']], t: ['Knee hurts on stairs for a year, a little worse after gardening. Not hot, walks.'], right: 'routine', why: 'Osteoarthritis. Exercise and topical NSAID, a normal visit.', call: 'Family doctor' },
  { id: 'ray', organ: 'skin', who: [['-year-old', 16, 31, 'person']], t: ['Fingers turn white, then blue in the cold for 3 winters. No sores. Feels well.'], right: 'routine', why: 'Raynaud without ulcers: keep warm, ANA and nail fold look at a normal visit. A black or open fingertip would be today.', call: 'Family doctor' },
  { id: 'hcq', organ: 'other', who: [['-year-old', 22, 58, 'person with quiet lupus']], t: ['Ran out of hydroxychloroquine 4 days ago. No new symptoms. Wants a refill.'], right: 'routine', why: 'The drug lasts for weeks in the body. Refill tomorrow, and ask about joints, skin and urine.', call: 'Clinic message' },
  { id: 'ana', organ: 'other', who: [['-year-old', 20, 52, 'person']], t: ['Read a positive ANA 1:80 online and is frightened. No rash, joints or ulcers. Urine normal.'], right: 'routine', why: 'A low titer without signs is common in healthy people. Explain, look at the whole story at a normal visit.', call: 'Family doctor' },
  { id: 'cta', organ: 'joint', who: [['-year-old', 2, 5, 'girl']], t: ['One knee swollen for 3 weeks, limps in the morning, plays by noon. No fever, no night pain.'], right: 'week', why: 'Likely juvenile arthritis. Examination, blood count and a slit-lamp check within days, since uveitis is silent.', call: 'Pediatric rheumatology, eye clinic' },
];
export interface Call { id: string; at: number; who: string; text: string; right: Cls; organ: string; why: string; call: string }
/** A night of 8 calls from 6 PM to 6 AM, minutes after 6 PM. At least 3 of them belong to now. */
export function night(seed: number): Call[] {
  const R = rng(seed * 401 + 31); const now = mixUp(R, CALLS.filter((c) => c.right === 'now')).slice(0, 3), mid = mixUp(R, CALLS.filter((c) => c.right === 'today')).slice(0, 2), slow = mixUp(R, CALLS.filter((c) => c.right === 'week' || c.right === 'routine')).slice(0, 3);
  const list = mixUp(R, [...now, ...mid, ...slow]);
  return list.map((c, i) => { const w = pick(R, c.who); return { id: c.id, at: Math.round(i * 82 + 6 + R() * 50), who: `${between(R, w[1], w[2])}${w[0]} ${w[3]}`, text: pick(R, c.t), right: c.right, organ: c.organ, why: c.why, call: c.call }; });
}
/** 2 points for the right class, 1 for one step too early, 0 for anything later or far off. */
export const triPoints = (given: Cls, right: Cls) => { const d = clsIx(right) - clsIx(given); return d === 0 ? 2 : d === 1 ? 1 : 0; };
/** Clock time from minutes after 6 PM. */
export const clockOf = (m: number) => { const t = (18 * 60 + Math.round(clamp(m, 0, 1440))) % 1440; const h = Math.floor(t / 60); return `${h % 12 === 0 ? 12 : h % 12}:${String(t % 60).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; };

/* ── the first hour ── */
export interface HourStep { l: string; min: number; why: string }
export const HOURS: { id: string; name: string; steps: HourStep[]; never: string; src: string[] }[] = [
  { id: 'gca', name: 'GCA, sight threatened', never: 'Wait for the biopsy.', src: ['rr-gcaacr', 'rr-gcaeular'], steps: [
    { l: 'Check sight in each eye, pulses, jaw and scalp', min: 5, why: 'A baseline of sight takes two minutes and guides everything.' }, { l: 'ESR, CRP, platelets, glucose: draw and go on', min: 10, why: 'Draw before steroid. Do not wait for the results.' }, { l: 'Methylprednisolone by vein, or 60 mg prednisone by mouth if it takes time', min: 25, why: 'This step saves the other eye.' }, { l: 'Eye doctor looks at the optic nerve', min: 45, why: 'A pale swollen nerve confirms the cause.' }, { l: 'Book ultrasound or biopsy within days', min: 60, why: 'The artery keeps its changes for days to weeks.' }] },
  { id: 'dah', name: 'Lung bleeding', never: 'Send home because no blood is coughed.', src: ['rr-dah', 'rr-kdigo'], steps: [
    { l: 'Oxygen, sit up, monitor, two large lines', min: 5, why: 'Breath first. Bleeding can double within an hour.' }, { l: 'CBC, type and screen, clotting, creatinine, urine with microscopy', min: 10, why: 'Blood in the bank and a look at the kidney.' }, { l: 'ANCA, anti-GBM, ANA, complements, cultures', min: 15, why: 'Before steroid and plasma exchange change them.' }, { l: 'Methylprednisolone with antibiotic cover', min: 40, why: 'Infection cannot be excluded in the first hour, so cover both.' }, { l: 'Intensive care, lavage, nephrology about plasma exchange', min: 60, why: 'Lavage proves it; anti-GBM disease needs the exchange.' }] },
  { id: 'src', name: 'Scleroderma renal crisis', never: 'Give high-dose steroid.', src: ['rr-src'], steps: [
    { l: 'Repeat the pressure in both arms, look at the back of the eye', min: 5, why: 'One reading can be wrong; a swollen nerve makes it worse.' }, { l: 'Creatinine, potassium, platelets, smear, urine', min: 15, why: 'Kidney failure and broken red cells complete the picture.' }, { l: 'Call nephrology and arrange a monitored bed', min: 25, why: 'Half of the patients need dialysis at some point.' }, { l: 'Start an ACE inhibitor', min: 40, why: 'The step that changed survival from 15 to 76 of 100 at 1 year. It goes on even if creatinine rises at first.' }, { l: 'Review the drug list: steroid down, NSAID out', min: 60, why: 'Steroid of 15 mg or more raises the risk about fourfold.' }] },
  { id: 'mas', name: 'Macrophage activation', never: 'Read a falling ESR as recovery.', src: ['rr-hlh', 'rr-mas16'], steps: [
    { l: 'Breathing, pulse, mental state, bruises, liver edge', min: 5, why: 'Confusion and bleeding decide where the child sleeps tonight.' }, { l: 'CBC, ferritin, fibrinogen, clotting, AST, triglycerides, ESR, CRP', min: 15, why: 'Ferritin up while counts and fibrinogen fall.' }, { l: 'Cultures, EBV, smear for blasts', min: 25, why: 'Infection is the commonest trigger, lymphoma the one to fear. Before steroid.' }, { l: 'Call rheumatology, hematology, intensive care', min: 35, why: 'A third of such children need intensive care.' }, { l: 'Methylprednisolone and anakinra, antibiotic cover', min: 60, why: 'Start on suspicion. Repeat all markers each day.' }] },
  { id: 'adr', name: 'Adrenal crisis', never: 'Wait for cortisol.', src: ['rr-crisis', 'rr-gcai'], steps: [
    { l: 'Blood pressure, glucose at the bedside, steroid card', min: 3, why: 'Low pressure, low sugar and a steroid history make the diagnosis.' }, { l: 'Hydrocortisone 100 mg IV or IM (child 50 to 100 mg/m²)', min: 8, why: 'A muscle injection works when no vein is found.' }, { l: 'Saline 1 L (child 20 mL/kg), sugar if low', min: 20, why: 'The vessels answer once cortisol is back.' }, { l: 'Sodium, potassium, look for the infection', min: 35, why: 'Something set it off: stomach bug, pneumonia, a missed dose.' }, { l: 'Hydrocortisone 200 mg over the next 24 hours', min: 60, why: 'One dose fades within hours.' }] },
  { id: 'cord', name: 'Weak legs, full bladder', never: 'Call it a pinched nerve and book a visit.', src: ['rr-myel'], steps: [
    { l: 'Strength, sensory level, reflexes, bladder scan', min: 10, why: 'A level on the trunk means cord.' }, { l: 'Bladder catheter, neck still if the neck may be the cause', min: 15, why: 'A stretched bladder is damaged for good.' }, { l: 'MRI of the whole spine, with contrast', min: 40, why: 'Abscess, slipped neck or clot need another team at once.' }, { l: 'Spinal fluid, aquaporin-4, antiphospholipid, cultures', min: 50, why: 'Once the picture shows no block.' }, { l: 'Methylprednisolone 1 g, neurology, treat infection in parallel', min: 60, why: 'In one small series the worst point came within 6 to 72 hours.' }] },
  { id: 'joint', name: 'One hot joint, fever', never: 'Give the antibiotic before the needle in a stable person.', src: ['rr-septic'], steps: [
    { l: 'Pulse, pressure, other joints, skin sores', min: 5, why: 'Shock changes the order: then cultures and antibiotic first.' }, { l: 'Blood cultures, CBC, CRP', min: 15, why: 'Blood grows the germ when the joint does not.' }, { l: 'Needle: cell count, Gram stain, culture, crystals', min: 30, why: 'Crystals do not exclude infection. Both can share a knee.' }, { l: 'Antibiotic by vein', min: 40, why: 'Right after the sample.' }, { l: 'Orthopedics for washing out', min: 60, why: 'Pus dissolves cartilage whatever the antibiotic.' }] },
  { id: 'caps', name: 'Catastrophic clotting', never: 'Stop the blood thinner because platelets are low.', src: ['rr-capsrev', 'rr-caps'], steps: [
    { l: 'Count the organs: toes, lungs, kidney, brain, heart', min: 5, why: 'Three organs in a week make the name.' }, { l: 'Platelets, smear, creatinine, troponin, clotting, lupus anticoagulant', min: 15, why: 'Heparin disturbs the lupus test, so draw first.' }, { l: 'Heparin with hematology', min: 30, why: 'The engine is clotting, even with low platelets.' }, { l: 'Methylprednisolone; treat the infection that set it off', min: 40, why: 'Infection is the commonest trigger.' }, { l: 'Plasma exchange or IVIG, intensive care', min: 60, why: 'With all three 29 of 100 died, with none 75.' }] },
];
/** Steps in a mixed order that is never the right one. */
export function shuffled(n: number, seed: number) { const R = rng(seed * 19 + 3); const a = mixUp(R, Array.from({ length: n }, (_, i) => i)); return a.every((v, i) => v === i) ? [...a].reverse() : a; }

/* ── blood in the lung? ── */
export type Film = 'clear' | 'one' | 'both'; export type Urine = 'clean' | 'cells' | 'casts'; export type Clue = 'none' | 'nose' | 'lupus' | 'gbm' | 'apl' | 'inr' | 'valve' | 'pus';
export interface HemIn { was: number; now: number; film: Film; dlco: number; urine: Urine; cough: boolean; clue: Clue }
/** How strongly the findings speak for lung bleeding, 0 to 10. A teaching score, not a validated one. */
export function hemScore(p: HemIn) { const drop = Math.max(0, p.was - p.now); let s = Math.min(4, Math.floor(drop * 1.5)); if (p.film === 'both') s += 3; if (p.film === 'one') s += 1; if (p.dlco >= 120) s += 2; if (p.cough) s += 1; if (p.urine === 'casts') s += 1; if (p.clue === 'pus') s -= 2; return clamp(s, 0, 10); }
export const hemBand = (s: number) => (s >= 6 ? 'likely' : s >= 3 ? 'possible' : 'unlikely') as 'likely' | 'possible' | 'unlikely';
export const CAUSE: Record<Clue, { name: string; test: string; act: string }> = {
  none: { name: 'No clue yet', test: 'ANCA, anti-GBM, ANA, clotting, cultures, echo', act: 'Send the whole list at once; lavage decides.' },
  nose: { name: 'ANCA vasculitis', test: 'PR3 and MPO', act: 'Methylprednisolone, then rituximab or cyclophosphamide. Plasma exchange is considered when oxygen is low.' },
  lupus: { name: 'Lupus', test: 'Anti-DNA, C3, C4', act: 'Methylprednisolone with cyclophosphamide or rituximab; infection cover.' },
  gbm: { name: 'Anti-GBM disease', test: 'Anti-GBM antibody', act: 'Plasma exchange, cyclophosphamide and steroid at once. Smoking makes the lung bleed.' },
  apl: { name: 'Antiphospholipid syndrome', test: 'Lupus anticoagulant, cardiolipin, beta-2 glycoprotein', act: 'Hard balance between clot and bleed: hematology at the bedside, steroid first.' },
  inr: { name: 'Blood thinner', test: 'INR, drug level', act: 'Reverse with hematology. Look for a second cause all the same.' },
  valve: { name: 'Mitral stenosis or a failing heart', test: 'Echo, BNP', act: 'Treat the heart. Steroid does not help.' },
  pus: { name: 'Infection', test: 'Cultures, viral PCR, Pneumocystis', act: 'Antibiotic first. Infection also makes vasculitic lungs bleed.' },
};
export type HemDx = 'bleed' | 'pneu' | 'heart';
export interface HemCase { dx: HemDx; rows: [string, string][]; why: string }
export function hemCase(seed: number): HemCase {
  const R = rng(seed * 61 + 23); const dx = (['bleed', 'pneu', 'bleed', 'heart'] as HemDx[])[(seed * 3 + Math.floor(seed / 4)) % 4]; const f = (v: number) => `${v.toFixed(1)} g/dL`; const was = 10.5 + R() * 2.5;
  if (dx === 'bleed') return { dx, rows: [['Patient', pick(R, ['17-year-old with lupus', '63-year-old with nose crusts', '24-year-old who smokes', '9-year-old, pale for months'])], ['Hemoglobin', `${f(was)} last week, ${f(was - 2.4 - R() * 1.6)} now`], ['Film', 'shadows on both sides'], ['Temperature', pick(R, ['99.1 °F', '100.2 °F'])], ['Sputum', pick(R, ['none', 'none', 'pink streaks'])], ['Urine', pick(R, ['red cells and casts', 'red cells'])]], why: 'A fall of more than 2 g/dL within days and shadows on both sides: the blood went into the lungs. Lack of coughed blood does not matter.' };
  if (dx === 'pneu') return { dx, rows: [['Patient', pick(R, ['58-year-old on adalimumab', '12-year-old on methotrexate', '71-year-old on prednisone 15 mg'])], ['Hemoglobin', `${f(was)} last week, ${f(was - 0.3)} now`], ['Film', 'dense shadow in one lower lobe'], ['Temperature', pick(R, ['102.6 °F', '101.8 °F'])], ['Sputum', 'yellow-green'], ['Urine', 'clean']], why: 'Hemoglobin holds, one lobe is dense, sputum is colored. Treat pneumonia, hold the immune drug, never the steroid.' };
  return { dx, rows: [['Patient', pick(R, ['66-year-old with systemic sclerosis', '59-year-old with long hypertension', '48-year-old, rheumatic fever as a child'])], ['Hemoglobin', `${f(was)} last week, ${f(was - 0.2)} now`], ['Film', 'shadows at the center, fluid at both bases'], ['Temperature', '98.2 °F'], ['BNP', `${between(R, 1100, 3400)} pg/mL`], ['Lying flat', 'not possible, legs swollen']], why: 'Hemoglobin is steady and the heart marker is high: water, not blood. An echo looks at pump and mitral valve.' };
}

/* ── fever on immune drugs ── */
export type Place = 'er' | 'day' | 'home';
export const PLACE: Record<Place, { l: string; hue: number }> = { er: { l: 'Emergency department now', hue: 350 }, day: { l: 'Seen today', hue: 26 }, home: { l: 'Home, call back in 24 h', hue: 150 } };
export type Drug = 'pred' | 'mtx' | 'tnf' | 'il6' | 'jak' | 'rtx';
export const DRUG: { v: Drug; l: string; hides: number; germs: string; hold: string }[] = [
  { v: 'pred', l: 'Prednisone over 10 mg', hides: 0.45, germs: 'Bacteria, Pneumocystis, thrush, shingles', hold: 'Never stop. Double or triple the dose on sick days, by vein when vomiting.' },
  { v: 'mtx', l: 'Methotrexate', hides: 0, germs: 'Bacteria, shingles; low counts when kidneys fail', hold: 'Hold until well. Check counts and creatinine.' },
  { v: 'tnf', l: 'TNF inhibitor', hides: 0.15, germs: 'Tuberculosis, Listeria, Legionella, histoplasma (river valleys)', hold: 'Hold until well.' },
  { v: 'il6', l: 'Tocilizumab, sarilumab', hides: 0.8, germs: 'Skin, lung, bowel perforation', hold: 'Hold. CRP and fever stay low for weeks.' },
  { v: 'jak', l: 'JAK inhibitor', hides: 0.35, germs: 'Shingles, bacteria, tuberculosis, bowel perforation', hold: 'Hold; it leaves the body within a day or two.' },
  { v: 'rtx', l: 'Rituximab in the last year', hides: 0, germs: 'Hepatitis B, long COVID-19, chest infections with low IgG', hold: 'Cannot be taken back. Measure IgG.' },
];
export type Sign = 'joint' | 'breath' | 'belly' | 'drowsy' | 'shingles' | 'vomit';
export const SIGNS: { v: Sign; l: string }[] = [{ v: 'drowsy', l: 'Confused, very weak, mottled skin' }, { v: 'breath', l: 'Breathless' }, { v: 'joint', l: 'One hot joint' }, { v: 'belly', l: 'New belly pain' }, { v: 'vomit', l: 'Cannot keep tablets down' }, { v: 'shingles', l: 'Blisters in a band' }];
export interface FevIn { f: number; pulse: number; anc: number; drugs: Drug[]; signs: Sign[] }
export const toC = (f: number) => ((f - 32) * 5) / 9;
/** How much of fever and CRP the drugs hide, 0 to 1. */
export const hidden = (d: Drug[]) => 1 - DRUG.filter((x) => d.includes(x.v)).reduce((a, x) => a * (1 - x.hides), 1);
export function feverPlan(p: FevIn): { place: Place; rule: string } {
  const c = toC(p.f); const has = (s: Sign) => p.signs.includes(s); const sup = p.drugs.length > 0;
  if (has('drowsy')) return { place: 'er', rule: 'Confusion or mottled skin means sepsis until shown otherwise.' };
  if (p.anc < 500 && c >= 37.95) return { place: 'er', rule: 'Neutrophils under 500 with 100.4 °F or more: antibiotic within 60 minutes.' };
  if (has('joint')) return { place: 'er', rule: 'One hot joint needs a needle now.' };
  if (has('breath')) return { place: 'er', rule: 'Breathless with an immune drug on board: pneumonia, Pneumocystis, lung bleeding.' };
  if (has('belly') && (p.drugs.includes('il6') || p.drugs.includes('jak') || p.drugs.includes('pred'))) return { place: 'er', rule: 'Belly pain with a drug that hides perforation: CT now.' };
  if (has('vomit') && p.drugs.includes('pred')) return { place: 'er', rule: 'Steroid cannot be kept down: adrenal crisis is near. Injection now.' };
  if (p.pulse >= 120) return { place: 'er', rule: 'A pulse of 120 or more at rest is a warning of sepsis.' };
  if (has('belly') || has('vomit')) return { place: 'day', rule: 'Belly signs need hands on the belly today.' };
  if (has('shingles')) return { place: 'day', rule: 'Shingles on immune drugs: antiviral within 72 hours; an eye or ear involved means now.' };
  if (sup && c >= 37.95) return { place: 'day', rule: 'Fever of 100.4 °F or more on an immune drug: examine and test today.' };
  if (sup && p.pulse >= 100) return { place: 'day', rule: 'The pulse is fast although the temperature is not. The drugs may hide the fever.' };
  if (p.anc < 1000) return { place: 'day', rule: 'Neutrophils under 1,000 need a repeat count and a drug check today.' };
  if (c >= 39) return { place: 'day', rule: 'A temperature over 102 °F deserves an examination today.' };
  return { place: 'home', rule: 'No warning sign. Fluids, a second reading tonight, and a clear list of reasons to call.' };
}
export function fevCase(seed: number): FevIn & { who: string } {
  const R = rng(seed * 83 + 41); const sg = R() < 0.55 ? [pick(R, SIGNS).v] : []; const d = mixUp(R, DRUG.map((x) => x.v)).slice(0, 1 + Math.floor(R() * 2)); const f = Math.round((98 + R() * 5) * 10) / 10;
  return { who: `${between(R, 19, 80)}-year-old with ${pick(R, ['arthritis', 'lupus', 'vasculitis', 'psoriatic arthritis'])}`, f, pulse: between(R, 76, 132), anc: pick(R, [300, 850, 2400, 4200, 6800, 7600]), drugs: d, signs: sg };
}

/* ── breathing muscles ── */
export const FVC_LIMIT = 20;
export const fvcAlarm = (liters: number, kg: number, before: number) => (kg > 0 && (liters * 1000) / kg < FVC_LIMIT) || (before > 0 && (before - liters) / before > 0.3);

export const TESTS: SelfTest[] = [
  ['rr: Löfgren without DRB1*03, still ill at 24 months', stillIll('neg', 24), 49, 0.001],
  ['rr: Löfgren start', stillIll('unknown', 0), 100, 0.001],
  ['rr: IgG4 points, pancreas with ducts plus serum up to 2 ×', ig4({ entry: true, excl: [], hist: 0, stain: 0, serum: 4, gland: 0, chest: 0, panc: 19, kid: 0, retro: 0 }).sum, 23, 0],
  ['rr: IgG4 exclusion blocks', ig4({ entry: true, excl: ['Fever'], hist: 13, stain: 16, serum: 0, gland: 0, chest: 0, panc: 0, kid: 0, retro: 0 }).out === 'excluded' ? 1 : 0, 1, 0],
  ['rr: IgG4 19 points fall short', ig4({ entry: true, excl: [], hist: 0, stain: 0, serum: 0, gland: 0, chest: 0, panc: 19, kid: 0, retro: 0 }).out === 'short' ? 1 : 0, 1, 0],
  ['rr: checkpoint arthritis, cannot dress: grade 3', iciGrade({ limit: 'self', damage: false, life: false, kg: 70 }), 3, 0],
  ['rr: grade 3 upper dose at 70 kg', iciDose(3, 70)[1], 70, 0],
  ['rr: 60 mg over 6 weeks, first week at 10 mg', restartWeek(60, 6), 5, 0],
  ['rr: McAdam 3 of 6', rpCount(['ear', 'nose', 'joint'], false, false).mcadam ? 1 : 0, 1, 0],
  ['rr: one site plus biopsy counts (Damiani and Levine)', rpCount(['ear'], true, false).damiani ? 1 : 0, 1, 0],
  ['rr: triage, sight loss called "today" earns nothing', triPoints('today', 'now'), 0, 0],
  ['rr: triage, one step too early earns 1', triPoints('now', 'today'), 1, 0],
  ['rr: every night holds 3 calls for now', night(4).filter((c) => c.right === 'now').length, 3, 0],
  ['rr: 1.2 L at 70 kg is under 20 mL/kg', fvcAlarm(1.2, 70, 1.3) ? 1 : 0, 1, 0],
  ['rr: 2.0 L at 70 kg, before 2.3 L, no alarm', fvcAlarm(2.0, 70, 2.3) ? 1 : 0, 0, 0],
  ['rr: neutrophils 380 and 101.5 F go to the emergency department', feverPlan({ f: 101.5, pulse: 90, anc: 380, drugs: ['mtx'], signs: [] }).place === 'er' ? 1 : 0, 1, 0],
  ['rr: lung bleeding score, drop of 3.4, both lungs, casts', hemScore({ was: 10.8, now: 7.4, film: 'both', dlco: 0, urine: 'casts', cough: false, clue: 'lupus' }), 8, 0],
];
