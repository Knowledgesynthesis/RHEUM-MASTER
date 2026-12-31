import type { SelfTest } from './types';
import { both, count, one, symmetry, toe, type Marks } from '@/lib/joints';
import { rng } from '@/lib/skin';

// The first look: joint patterns, stiffness over a day, swelling under the finger, joint fluid, injections, the hot joint.
export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, Number.isFinite(v) ? v : a));
export const round = (v: number, d = 0) => { const k = 10 ** d; return Math.round(v * k) / k; };
const pick = <T,>(R: () => number, a: T[]): T => a[Math.min(a.length - 1, Math.floor(R() * a.length))];
const span = (R: () => number, a: number, b: number) => Math.round(a + R() * (b - a));
const shuffle = <T,>(R: () => number, a: T[]) => { const o = [...a]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };

/* ───────── 1a. the pattern ───────── */
export type Num = 'mono' | 'oligo' | 'poly';
export type Tempo = 'once' | 'migratory' | 'additive' | 'intermittent';
export type Dx = 'ra' | 'parvo' | 'oa' | 'psa' | 'gout' | 'rea' | 'septic' | 'sle' | 'jia' | 'dgi' | 'arf';
export const numOf = (n: number): Num => (n <= 1 ? 'mono' : n <= 4 ? 'oligo' : 'poly');
interface Prof { name: string; link: string; num: Num[]; sym: boolean; age: [number, number]; days: [number, number]; stiff: [number, number]; tempo: Tempo; sites: string; clues: string[]; near: Dx[]; why: string }
export const DX: Record<Dx, Prof> = {
  ra: { name: 'Rheumatoid arthritis', link: 'ra-diagnosis', num: ['poly'], sym: true, age: [28, 70], days: [56, 200], stiff: [60, 160], tempo: 'additive', sites: 'MCP, PIP, wrist, MTP', clues: ['Tired. No rash, nails clean, bowels normal.', 'Smoker. No skin or nail change.'], near: ['parvo', 'sle', 'psa', 'oa'], why: 'Many small joints, the same on both sides, for more than 6 weeks, end joints spared.' },
  parvo: { name: 'Parvovirus arthritis', link: 'ra-diagnosis', num: ['poly'], sym: true, age: [24, 46], days: [5, 21], stiff: [45, 90], tempo: 'once', sites: 'PIP, MCP, wrist', clues: ['Her son had bright red cheeks two weeks ago.', 'Teaches first grade; a rash went round the class.'], near: ['ra', 'sle', 'dgi', 'psa'], why: 'The hands of rheumatoid arthritis, but all at once, days old, after a sick child.' },
  oa: { name: 'Osteoarthritis', link: 'osteoarthritis', num: ['poly', 'oligo'], sym: true, age: [58, 82], days: [700, 2500], stiff: [5, 20], tempo: 'additive', sites: 'DIP, PIP, knee', clues: ['The finger lumps are hard and cool. Worse after gardening.', 'Pain on stairs and at the end of the day. No warmth.'], near: ['ra', 'psa', 'gout', 'parvo'], why: 'End joints and knees, tender but hard and cool, stiff for minutes, over years.' },
  psa: { name: 'Psoriatic arthritis', link: 'psoriatic-arthritis', num: ['oligo', 'poly'], sym: false, age: [26, 60], days: [60, 300], stiff: [45, 100], tempo: 'additive', sites: 'DIP, whole digits, knee', clues: ['Pits in four nails and a scaly patch in the navel.', 'Flaking scalp for years; one nail lifts from its bed.'], near: ['ra', 'oa', 'rea', 'gout'], why: 'Lopsided, soft swelling of end joints, a whole swollen toe, and skin or nail signs.' },
  gout: { name: 'Gout', link: 'gout-attack', num: ['mono'], sym: false, age: [40, 78], days: [1, 6], stiff: [0, 30], tempo: 'intermittent', sites: 'big toe base, midfoot, ankle', clues: ['Two such attacks last year, well between them.', 'Woke at 3 am; the bed sheet hurts. Takes a thiazide.'], near: ['septic', 'oa', 'psa', 'rea'], why: 'One joint low in the leg, sudden, with full recovery between attacks. Still prove it with crystals.' },
  rea: { name: 'Reactive arthritis', link: 'reactive-arthritis', num: ['oligo'], sym: false, age: [18, 42], days: [14, 38], stiff: [40, 90], tempo: 'additive', sites: 'knee, ankle, toes', clues: ['Bloody diarrhea on a trip a month ago; now red eyes.', 'Burning urine three weeks ago, and a sore heel.'], near: ['dgi', 'psa', 'gout', 'jia'], why: 'A few large leg joints on one side, weeks after a gut or urinary infection.' },
  septic: { name: 'Bacterial (septic) arthritis', link: 'hot-joint', num: ['mono'], sym: false, age: [55, 88], days: [1, 5], stiff: [0, 60], tempo: 'once', sites: 'knee, hip, shoulder', clues: ['Diabetes, a foot ulcer, and chills last night.', 'Long rheumatoid arthritis, but only this joint is hot. No fever.'], near: ['gout', 'rea', 'oa', 'dgi'], why: 'One hot joint within days in a person with an open door for germs. Fever is absent in about 4 of 10.' },
  sle: { name: 'Lupus', link: 'lupus-diagnosis', num: ['poly'], sym: true, age: [17, 42], days: [50, 160], stiff: [30, 60], tempo: 'intermittent', sites: 'PIP, MCP, wrist', clues: ['A cheek rash after a beach day, and foamy urine.', 'Mouth ulcers, hair coming out, pain on deep breaths.'], near: ['ra', 'parvo', 'dgi', 'psa'], why: 'Hand joints on both sides that come and go, with skin, mouth, chest or urine signs.' },
  jia: { name: 'Juvenile idiopathic arthritis, oligoarticular', link: 'jia-types', num: ['oligo'], sym: false, age: [2, 5], days: [50, 150], stiff: [45, 120], tempo: 'additive', sites: 'knee, ankle', clues: ['Asks to be carried downstairs; runs by lunchtime. Says nothing hurts.', 'Slow and cross each morning. No fever, no rash.'], near: ['arf', 'septic', 'rea', 'psa'], why: 'A preschool child, one to four large joints, over 6 weeks, morning slowness and little complaint.' },
  dgi: { name: 'Disseminated gonococcal infection', link: 'hot-joint', num: ['oligo'], sym: false, age: [16, 32], days: [2, 7], stiff: [0, 40], tempo: 'migratory', sites: 'wrist, knee, ankle', clues: ['Six small pustules on the forearms; tendons of the hand hurt.', 'New partner. A few spots with a dark center on the shins.'], near: ['rea', 'parvo', 'arf', 'septic'], why: 'Young, days old, pain that moves, sore tendon sheaths and pustules on the limbs.' },
  arf: { name: 'Acute rheumatic fever', link: 'rheumatic-fever', num: ['oligo'], sym: false, age: [6, 14], days: [4, 16], stiff: [0, 40], tempo: 'migratory', sites: 'knee, ankle, elbow, wrist', clues: ['A sore throat three weeks ago; a new heart murmur.', 'Naproxen took the pain away in a day; heart rate 118 at rest.'], near: ['jia', 'septic', 'dgi', 'rea'], why: 'A school-age child, large joints one after another, 2 to 4 weeks after a sore throat.' },
};
export const DXS = Object.keys(DX) as Dx[];
export interface Pt { dx: Dx; age: number; sex: string; marks: Marks; days: number; stiff: number; clue: string; tempo: Tempo; bars: { name: string; runs: [number, number][] }[]; num: Num; sym: boolean; n: number; options: Dx[] }
const SHORT: Record<string, string> = { mcp2: 'index MCP', mcp3: 'middle MCP', pip2: 'index PIP', pip3: 'middle PIP', pip4: 'ring PIP', dip2: 'index DIP', dip3: 'middle DIP', dip4: 'ring DIP', mtp1: 'big toe base', mtp2: '2nd toe base', mtp3: '3rd toe base', mtp4: '4th toe base', toe4: '4th toe', toe3: '3rd toe' };
const lab = (id: string) => { const [b, s] = id.split('-'); return `${s === 'r' ? 'R' : 'L'} ${SHORT[b] ?? b}`; };
function marksFor(dx: Dx, R: () => number): Marks {
  const s = R() < 0.5 ? 'r' : 'l'; const o = s === 'r' ? 'l' : 'r';
  switch (dx) {
    case 'ra': return { ...both(['mcp2', 'mcp3', 'wrist']), ...(R() < 0.6 ? both(['pip3']) : {}), ...(R() < 0.6 ? both(['mtp3', 'mtp4'], 'tender') : {}), ...one(['pip2'], s, 'swollen') };
    case 'parvo': return { ...both(['pip2', 'pip3', 'mcp2', 'mcp3']), ...both(['wrist'], 'tender') };
    case 'oa': return R() < 0.7 ? { ...both(['dip2', 'dip3'], 'tender'), ...both(['knee'], 'tender') } : { ...both(['dip2', 'dip3'], 'tender') };
    case 'psa': return { ...one([pick(R, ['dip2', 'dip3']), 'dip4'], s), ...toe(4, o), ...(R() < 0.6 ? one(['knee'], o, 'swollen') : {}) };
    case 'gout': return one([pick(R, ['mtp1', 'mtp1', 'ankle', 'midfoot'])], s);
    case 'rea': return { ...one(['knee', 'ankle'], s), ...(R() < 0.5 ? toe(3, s) : {}) };
    case 'septic': return one([pick(R, ['knee', 'knee', 'shoulder', 'wrist'])], s);
    case 'sle': return { ...both(['pip2', 'pip3', 'mcp2']), ...both(['wrist'], 'tender') };
    case 'jia': return { ...one(['knee'], s, 'swollen'), ...one(['ankle'], R() < 0.5 ? s : o, 'swollen') };
    case 'dgi': return { ...one(['wrist'], s), ...one(['knee'], o), ...(R() < 0.5 ? one(['ankle'], s, 'tender') : {}) };
    default: return { ...one(['knee'], s), ...one(['ankle'], o), ...(R() < 0.5 ? one(['elbow'], s, 'tender') : {}) };
  }
}
/** Swelling over the course (0 to 1), one row per joint, for each tempo. */
function barsFor(ids: string[], tempo: Tempo): Pt['bars'] {
  const L = ids.slice(0, 5); const n = L.length;
  return L.map((id, i) => ({ name: lab(id), runs: tempo === 'once' ? [[0.04, 1]] : tempo === 'additive' ? [[(i / Math.max(1, n)) * 0.75, 1]] : tempo === 'migratory' ? [[(i / n) * 0.8, Math.min(1, (i / n) * 0.8 + 1.15 / n)]] : [[0.05, 0.16], [0.42, 0.54], [0.88, 1]] }));
}
export function patient(seed: number, kids?: boolean): Pt {
  const R = rng(seed * 7919 + 13); for (let i = 0; i < 3; i++) R();
  const pool = kids ? DXS.filter((d) => DX[d].age[0] < 18) : DXS; const dx = pick(R, pool); const P = DX[dx];
  const marks = marksFor(dx, R); const n = count(marks); const joints = new Set(Object.keys(marks)).size; void n;
  const age = kids ? span(R, P.age[0], Math.min(17, P.age[1])) : span(R, P.age[0], P.age[1]);
  const sex = dx === 'gout' ? (R() < 0.8 ? 'man' : 'woman') : dx === 'parvo' || dx === 'sle' ? (R() < 0.85 ? 'woman' : 'man') : R() < 0.5 ? 'woman' : 'man';
  const ids = Object.keys(marks).sort((a, b) => a.split('-')[0].localeCompare(b.split('-')[0]));
  const spread = dx === 'ra' || dx === 'parvo' || dx === 'sle' || dx === 'oa' ? ids.filter((_, i) => i % Math.max(1, Math.floor(ids.length / 5)) === 0) : ids;
  return {
    dx, age, sex: age < 13 ? (sex === 'woman' ? 'girl' : 'boy') : age < 18 ? (sex === 'woman' ? 'teenage girl' : 'teenage boy') : sex, marks, days: span(R, P.days[0], P.days[1]), stiff: Math.round(span(R, P.stiff[0], P.stiff[1]) / 5) * 5,
    clue: pick(R, P.clues), tempo: P.tempo, bars: barsFor(spread, P.tempo), num: numOf(joints), sym: joints > 1 && symmetry(marks) >= 0.6, n: joints, options: shuffle(R, [dx, ...shuffle(R, P.near).slice(0, 3)]),
  };
}
/** Points for each cause from the things the learner can see: a teaching count, not a probability. */
export function rankDx(p: Pt): { dx: Dx; pts: number; hits: string[] }[] {
  const inside = (v: number, [a, b]: [number, number], slack = 0) => v >= a * (1 - slack) && v <= b * (1 + slack);
  return DXS.map((dx) => {
    const P = DX[dx]; const hits: string[] = []; let pts = 0; const add = (ok: boolean, w: number, t: string) => { if (ok) { pts += w; hits.push(t); } };
    add(P.num.includes(p.num), 2, 'number'); add(P.sym === p.sym, 1, 'sides'); add(inside(p.days, P.days, 0.2), 2, 'weeks'); add(P.tempo === p.tempo, 2, 'tempo'); add(inside(p.age, P.age), 1, 'age'); add(inside(p.stiff, P.stiff), 1, 'stiffness'); add(P.clues.includes(p.clue), 3, 'the clue');
    return { dx, pts, hits };
  }).sort((a, b) => b.pts - a.pts);
}
export const spanText = (d: number) => (d < 14 ? `${d} day${d === 1 ? '' : 's'}` : d < 90 ? `${Math.round(d / 7)} weeks` : d < 730 ? `${Math.round(d / 30.4)} months` : `${Math.round(d / 365)} years`);

/* ───────── 1b. pain round the clock ───────── */
export type Pain = 'inflam' | 'mech' | 'wide';
/** Half-hour steps from midnight. Asleep 22:30 to wake; one rest of 2 hours; load 0 to 10. A teaching model. */
export function dayPain(kind: Pain, wake: number, rest: number, load: number): { t: number; pain: number; still: boolean }[] {
  let s = 0.55, m = 0.3; const out: { t: number; pain: number; still: boolean }[] = [];
  for (let k = -48; k < 48; k++) {
    const t = (((k % 48) + 48) % 48) / 2; const asleep = t < wake || t >= 22.5; const resting = t >= rest && t < rest + 2; const still = asleep || resting;
    if (still) { s += (1 - s) * (asleep ? 0.16 : 0.28); m *= asleep ? 0.82 : 0.76; } else { s *= 0.66 - load * 0.012; m += (1 - m) * (0.02 + load * 0.011); }
    if (k >= 0) out.push({ t, still, pain: clamp(kind === 'inflam' ? 1.2 + 7.3 * s : kind === 'mech' ? 0.6 + 8.6 * m : 5.8 + 0.5 * Math.sin(t) + 0.06 * load, 0, 10) });
  }
  return out;
}
/** Minutes after waking until pain has fallen to 4 of 10 (0 if it starts below that). */
export function stiffMin(kind: Pain, wake: number, rest: number, load: number) {
  if (kind === 'mech') return 10; if (kind === 'wide') return 45;
  const d = dayPain(kind, wake, rest, load).filter((p) => p.t >= wake); const i = d.findIndex((p) => p.pain <= 4); return i < 0 ? 240 : Math.max(30, i * 30 + 30);
}

/* ───────── 1c. clues outside the joints ───────── */
export type Clue = 'eye' | 'mouth' | 'dry' | 'nail' | 'sun' | 'cold' | 'cough' | 'pleura' | 'gut' | 'urine' | 'nerve' | 'purple' | 'shin' | 'pustule' | 'temple' | 'weak';
export const CLUE_DX: { id: string; name: string; link: string; w: Partial<Record<Clue, number>> }[] = [
  { id: 'sle', name: 'Lupus', link: 'lupus-diagnosis', w: { mouth: 2, sun: 3, pleura: 3, urine: 3, cold: 1, dry: 1, nerve: 1 } },
  { id: 'psa', name: 'Psoriatic arthritis', link: 'psoriatic-arthritis', w: { nail: 4, eye: 1, gut: 1 } },
  { id: 'spa', name: 'Bowel or reactive arthritis', link: 'gut-eye-joint', w: { gut: 3, eye: 3, mouth: 1, shin: 2 } },
  { id: 'beh', name: 'Behcet disease', link: 'behcet-cryo', w: { mouth: 3, eye: 3, shin: 2, gut: 1, nerve: 1, pustule: 1 } },
  { id: 'sjo', name: 'Sjogren disease', link: 'sjogren', w: { dry: 4, cough: 1, nerve: 1, cold: 1, purple: 1 } },
  { id: 'ssc', name: 'Systemic sclerosis', link: 'systemic-sclerosis', w: { cold: 3, cough: 3, gut: 1 } },
  { id: 'myo', name: 'Myositis', link: 'myositis', w: { weak: 4, cough: 2, sun: 2, cold: 1 } },
  { id: 'anca', name: 'ANCA vasculitis', link: 'anca-vasculitis', w: { urine: 3, cough: 3, nerve: 3, purple: 2, eye: 1 } },
  { id: 'iga', name: 'IgA vasculitis', link: 'iga-vasculitis', w: { purple: 4, gut: 3, urine: 2 } },
  { id: 'gca', name: 'Giant cell arteritis', link: 'giant-cell-arteritis', w: { temple: 5 } },
  { id: 'sar', name: 'Sarcoidosis', link: 'sarcoid-joints', w: { shin: 4, cough: 2, eye: 2, dry: 1 } },
  { id: 'dgi', name: 'Gonococcal infection', link: 'hot-joint', w: { pustule: 4 } },
  { id: 'ra', name: 'Rheumatoid arthritis', link: 'ra-beyond-joints', w: { dry: 1, cough: 1, pleura: 1, nerve: 1 } },
];
export function lightUp(on: Clue[]) {
  const all = CLUE_DX.map((d) => { const hit = on.filter((c) => d.w[c]); return { ...d, hit, pts: hit.reduce((a, c) => a + (d.w[c] ?? 0), 0), miss: on.length - hit.length }; });
  return all.filter((d) => d.pts > 0).sort((a, b) => b.pts - b.miss * 0.5 - (a.pts - a.miss * 0.5)).slice(0, 5);
}

/* ───────── 2a. swelling under the finger ───────── */
export type Lump = 'fluid' | 'lining' | 'bone' | 'bursa' | 'tendon';
export const LUMPS: Record<Lump, { name: string; feel: string; tell: string }> = {
  fluid: { name: 'Fluid in the joint', feel: 'Smooth and springy. As you press, the far side rises.', tell: 'Fluid moves inside one closed bag: press here, it lifts there.' },
  lining: { name: 'Thick lining (synovitis)', feel: 'Boggy, like dough. It dents slowly and nothing rises on the far side.', tell: 'Inflamed lining is tissue, not water. It gives way but does not shift.' },
  bone: { name: 'Bony overgrowth', feel: 'Hard. Your finger stops at once. Cool.', tell: 'Spurs widen the joint edge. Hard and cool means bone.' },
  bursa: { name: 'Bursa over the bone', feel: 'A soft lump on one side only. It dents, and the far side stays flat.', tell: 'The sac lies outside the capsule, off the joint line, so the joint itself moves freely.' },
  tendon: { name: 'Tendon sheath', feel: 'A long soft swelling. When the finger bends you feel it glide.', tell: 'It runs along the finger, past the joint, and moves with the tendon.' },
};
export const LUMP = Object.keys(LUMPS) as Lump[];
export const lumpOf = (seed: number): Lump => { const R = rng(seed * 101 + 7); R(); R(); return pick(R, LUMP); };
/** How far the near side dents and the far side rises (px) for a press of 0 to 10. */
export function press(k: Lump, p: number) { const q = clamp(p, 0, 10) / 10; return { dent: k === 'bone' ? q * 1.5 : k === 'lining' ? 13 * q * q : k === 'fluid' ? 15 * q : k === 'bursa' ? 16 * q : 9 * q, far: k === 'fluid' ? 11 * q : 0 }; }

/* ───────── 2b. joint, tendon or referred ───────── */
export type Src = 'joint' | 'tendon' | 'far';
export const REGION = { shoulder: { name: 'shoulder, lifting to the side', full: 170, far: 'the neck' }, hip: { name: 'hip, bending', full: 120, far: 'the lower back' }, knee: { name: 'knee, bending', full: 135, far: 'the hip' }, elbow: { name: 'elbow, bending', full: 145, far: 'the neck' } } as const;
export type Reg = keyof typeof REGION;
export function arcPt(seed: number) {
  const R = rng(seed * 577 + 3); R(); R(); const reg = pick(R, Object.keys(REGION) as Reg[]); const src = pick(R, ['joint', 'tendon', 'far'] as Src[]); const full = REGION[reg].full; const lim = Math.round((full * (0.45 + R() * 0.25)) / 5) * 5;
  return { reg, src, full, active: src === 'far' ? full : lim, passive: src === 'joint' ? Math.min(full, lim + 5) : full - (src === 'tendon' ? 5 : 0), age: span(R, 11, 76) };
}

/* ───────── 2c. the children's screen ───────── */
export interface GStep { id: string; say: string; bases: string[]; bad: string }
export const PGALS: GStep[] = [
  { id: 'heel', say: 'Walk on your heels, then on tiptoe', bases: ['ankle', 'midfoot', 'mtp1', 'mtp2', 'mtp3'], bad: 'cannot rise or stay up on one foot' },
  { id: 'fist', say: 'Hands out flat, turn them over, make a fist', bases: ['wrist', 'mcp2', 'mcp3', 'pip2', 'pip3', 'elbow'], bad: 'fingers do not tuck in, or the palm will not turn up' },
  { id: 'pinch', say: 'Touch each fingertip to your thumb', bases: ['pip2', 'pip3', 'pip4', 'ip1'], bad: 'one finger stays straight' },
  { id: 'squeeze', say: 'I squeeze across your knuckles', bases: ['mcp2', 'mcp3', 'mcp4', 'mcp5'], bad: 'pulls the hand away' },
  { id: 'pray', say: 'Palms together, then backs of hands together', bases: ['wrist', 'pip2', 'pip3', 'mcp2', 'mcp3'], bad: 'a gap stays between the palms' },
  { id: 'reach', say: 'Reach for the ceiling and look at it', bases: ['shoulder', 'elbow', 'wrist', 'cspine'], bad: 'one arm stays bent or lower' },
  { id: 'neck', say: 'Hands behind your neck', bases: ['shoulder', 'elbow'], bad: 'one elbow points forward' },
  { id: 'ear', say: 'Ear to shoulder, each side', bases: ['cspine'], bad: 'one side stops short' },
  { id: 'jaw', say: 'Open wide: three of your own fingers', bases: ['tmj'], bad: 'opens crooked, only two fingers fit' },
  { id: 'knee', say: 'Lying down: I check for fluid, then bend and straighten each knee', bases: ['knee'], bad: 'the inner hollow fills, and the knee will not lie flat' },
  { id: 'hip', say: 'Hip and knee bent, I swing the foot outward', bases: ['hip'], bad: 'internal rotation stops early' },
  { id: 'bend', say: 'Bend forward to touch your toes', bases: ['tspine', 'lspine'], bad: 'the back stays flat, or one side of the ribs is higher' },
];
export function galsKid(seed: number) {
  const R = rng(seed * 313 + 5); R(); R(); const s = R() < 0.5 ? 'r' : 'l'; const o = s === 'r' ? 'l' : 'r';
  const sets: string[][] = [[`knee-${s}`], [`ankle-${s}`, `knee-${s}`], [`wrist-${s}`, `ankle-${o}`], [`tmj-${s}`], [`hip-${s}`], [`elbow-${s}`, `knee-${o}`], ['wrist-r', 'wrist-l', 'knee-r', 'knee-l'], [`pip3-${s}`, `knee-${o}`], ['cspine', `wrist-${s}`], []];
  return { age: span(R, 4, 15), girl: R() < 0.55, bad: pick(R, sets) };
}
export const galsHits = (step: GStep, bad: string[]) => bad.filter((id) => step.bases.includes(id.split('-')[0]));

/* ───────── 3a. the bench ───────── */
export type Fl = 'oa' | 'gout' | 'cpp' | 'ra' | 'septic' | 'mixed' | 'gc' | 'lyme' | 'fracture' | 'bleed';
export const FL: Record<Fl, { name: string; look: string; hue: [number, number, number]; cloud: number; string: [number, number]; wbc: [number, number]; pmn: [number, number]; crystal: 'msu' | 'cpp' | 'none'; gram: number; fat?: boolean; story: string[]; why: string }> = {
  oa: { name: 'Osteoarthritis', look: 'straw, clear', hue: [48, 70, 72], cloud: 0.05, string: [5, 8], wbc: [250, 1500], pmn: [5, 22], crystal: 'none', gram: 0, story: ['68 years, both knees ache on stairs, one swollen for a month', '59 years, tile setter, cool swollen knee'], why: 'Few cells, few neutrophils and a long string: noninflammatory fluid.' },
  gout: { name: 'Gout', look: 'yellow, cloudy', hue: [46, 72, 58], cloud: 0.7, string: [0.5, 2], wbc: [9000, 45000], pmn: [70, 92], crystal: 'msu', gram: 0, story: ['57 years, knee pain since 3 am, second attack', '71 years, on a thiazide, hot ankle for 2 days'], why: 'Inflammatory count with thin needles that turn yellow along the slow axis. Culture still goes off.' },
  cpp: { name: 'CPPD (pseudogout)', look: 'yellow, cloudy', hue: [44, 65, 62], cloud: 0.6, string: [0.5, 2], wbc: [6000, 40000], pmn: [65, 90], crystal: 'cpp', gram: 0, story: ['82 years, hot wrist on day 4 after a hip fracture', '77 years, swollen knee, chalk line on the film'], why: 'Inflammatory count with short, blunt rods, blue along the slow axis.' },
  ra: { name: 'Rheumatoid or another sterile arthritis', look: 'yellow, cloudy', hue: [50, 68, 64], cloud: 0.5, string: [1, 3], wbc: [4000, 28000], pmn: [55, 82], crystal: 'none', gram: 0, story: ['44 years, both wrists and knuckles swollen for 3 months, knee now', '9 years, juvenile arthritis, same knee as last year'], why: 'Inflammatory count, no crystals, no germs, and other joints that explain it.' },
  septic: { name: 'Bacterial arthritis', look: 'thick, opaque', hue: [52, 45, 66], cloud: 1, string: [0, 1], wbc: [55000, 150000], pmn: [90, 98], crystal: 'none', gram: 0.7, story: ['66 years, diabetes, hot shoulder for 3 days', '3 years, will not walk since yesterday, hot knee'], why: 'Very high count, over 90% neutrophils. The Gram stain may show nothing; treat anyway.' },
  mixed: { name: 'Gout and infection together', look: 'thick, opaque', hue: [48, 50, 62], cloud: 1, string: [0, 1], wbc: [60000, 130000], pmn: [91, 98], crystal: 'msu', gram: 0.7, story: ['74 years, known gout, fever and one hot knee', '69 years, tophi, a wound over the elbow, hot wrist'], why: 'Needles are there, yet the count is far above usual gout. Crystals never exclude germs.' },
  gc: { name: 'Gonococcal arthritis', look: 'yellow, cloudy', hue: [50, 60, 62], cloud: 0.8, string: [0.5, 2], wbc: [34000, 68000], pmn: [80, 93], crystal: 'none', gram: 0.3, story: ['21 years, sore hand tendons, pustules on the shins, hot knee', '26 years, pain moved from wrist to ankle to knee in 5 days'], why: 'Counts of 34,000 to 68,000 in a young person with pustules or tendon pain. Fluid culture is often negative: swab the mucosa.' },
  lyme: { name: 'Lyme arthritis', look: 'yellow, cloudy', hue: [48, 66, 62], cloud: 0.6, string: [1, 3], wbc: [10000, 48000], pmn: [60, 88], crystal: 'none', gram: 0, story: ['10 years, big, barely painful knee, summer camp in Connecticut', '38 years, hiker from Maine, huge knee, walks on it'], why: 'A large, not very painful knee after time in tick country. Blood antibodies make the diagnosis.' },
  fracture: { name: 'Fracture into the joint', look: 'blood with floating fat', hue: [355, 75, 38], cloud: 0.9, string: [0, 1], wbc: [200, 1500], pmn: [40, 65], crystal: 'none', gram: 0, fat: true, story: ['31 years, fell off a ladder 2 hours ago, tense knee', '15 years, skateboard fall, swollen within the hour'], why: 'Fat drops on blood come from marrow: look for the fracture.' },
  bleed: { name: 'Bleeding without a fracture', look: 'evenly bloody', hue: [355, 75, 36], cloud: 0.9, string: [0, 1], wbc: [200, 1500], pmn: [40, 65], crystal: 'none', gram: 0, story: ['16 years, twisted knee with a pop, swollen in 3 hours', '19 years, hemophilia, tight elbow since this morning'], why: 'Blood without fat: ligament tear, hemophilia, a blood thinner or a lining tumor.' },
};
export const FLS = Object.keys(FL) as Fl[];
const FNEAR: Record<Fl, Fl[]> = { oa: ['ra', 'cpp', 'lyme'], gout: ['septic', 'cpp', 'mixed'], cpp: ['gout', 'septic', 'ra'], ra: ['oa', 'septic', 'cpp'], septic: ['mixed', 'gout', 'ra'], mixed: ['gout', 'septic', 'cpp'], gc: ['septic', 'lyme', 'gout'], lyme: ['septic', 'ra', 'oa'], fracture: ['bleed', 'septic', 'gout'], bleed: ['fracture', 'septic', 'gout'] };
export function fluidPt(seed: number) {
  const R = rng(seed * 4447 + 11); R(); R(); const kind = pick(R, FLS); const f = FL[kind]; const w = f.wbc[0] + (f.wbc[1] - f.wbc[0]) * R();
  return { kind, story: pick(R, f.story), wbc: Math.round(w / (w > 9999 ? 1000 : 50)) * (w > 9999 ? 1000 : 50), pmn: span(R, f.pmn[0], f.pmn[1]), string: round(f.string[0] + (f.string[1] - f.string[0]) * R(), 1), gram: R() < f.gram, options: shuffle(R, [kind, ...FNEAR[kind]]) };
}
export const bandOf = (w: number) => (w < 200 ? 'normal' : w < 2000 ? 'noninflammatory' : w <= 50000 ? 'inflammatory' : 'suspect infection');

/* ───────── 3b. odds ───────── */
export const post = (pre: number, lr: number) => { const p = clamp(pre, 0.001, 0.999); const o = (p / (1 - p)) * Math.max(0, lr); return o / (1 + o); };
/** Interval ratios (Carpenter 2011); above 100,000 the pooled 28 of JAMA 2007, because the interval was infinite in that sample. */
export const countLR = (w: number) => (w < 25000 ? 0.33 : w < 50000 ? 1.06 : w <= 100000 ? 3.59 : 28);
export const pmnLR = (p: number) => (p >= 90 ? 3.4 : 0.34);

/* ───────── 3c. drops ───────── */
export type Tube = 'culture' | 'gram' | 'crystal' | 'count' | 'chem';
export const TUBES: Record<Tube, { name: string; need: number; cap: string; why: string }> = {
  culture: { name: 'Culture', need: 4, cap: 'hsl(212 60% 50%)', why: 'the only test that names the germ' }, gram: { name: 'Gram stain', need: 1, cap: 'hsl(300 45% 50%)', why: 'positive in 60 to 80% of ordinary infections, within the hour' },
  crystal: { name: 'Crystals', need: 1, cap: 'hsl(150 55% 38%)', why: 'one drop under a cover slip proves gout or CPPD' }, count: { name: 'Cell count', need: 10, cap: 'hsl(275 50% 58%)', why: 'moves the odds of infection' }, chem: { name: 'Glucose, protein, LDH', need: 20, cap: 'hsl(0 0% 55%)', why: 'adds little: glucose finds only 20% of inflamed joints' },
};
export const TUBE = Object.keys(TUBES) as Tube[];
export function pour(order: Tube[], drops: number) { let left = Math.max(0, drops); const got: Record<Tube, boolean> = { culture: false, gram: false, crystal: false, count: false, chem: false }; const lost: Tube[] = []; for (const t of order) { if (left >= TUBES[t].need) { left -= TUBES[t].need; got[t] = true; } else lost.push(t); } return { got, lost, left }; }
export const dropsOf = (seed: number) => { const R = rng(seed * 71 + 9); R(); R(); return pick(R, [3, 5, 6, 8, 12, 16, 20, 30, 40]); };

/* ───────── 3d. injections ───────── */
export const SHOT: Record<string, { name: string; adult?: [number, number]; needle?: string; kid?: number }> = {
  knee: { name: 'Knee', adult: [20, 20], needle: '25 G, 1.5 to 2 in (18 G to draw thick fluid)', kid: 1 }, shoulder: { name: 'Shoulder joint', adult: [20, 20], needle: '22 or 25 G, 1.5 to 2 in' }, ac: { name: 'AC joint', adult: [10, 20], needle: '25 G, 1 to 1.5 in' },
  hip: { name: 'Hip', kid: 1 }, ankle: { name: 'Ankle', kid: 0.5 }, wrist: { name: 'Wrist', kid: 0.5 }, elbow: { name: 'Elbow', kid: 0.5 },
};
export const kidDose = (base: string, kg: number) => { const k = SHOT[base]?.kid; return k ? round(k * clamp(kg, 5, 60), 1) : null; };

/* ───────── 4a. the hot joint against the clock ───────── */
export type HotKind = 'well' | 'ill' | 'gout' | 'metal';
export type Act = 'blood' | 'tap' | 'film' | 'mri' | 'abx' | 'surgeon' | 'wash' | 'home';
/** Minutes each step takes: teaching values. */
export const ACTS: Record<Act, { name: string; min: number }> = { blood: { name: 'Blood cultures and CRP', min: 10 }, tap: { name: 'Tap the joint', min: 30 }, film: { name: 'Plain film', min: 30 }, mri: { name: 'MRI', min: 240 }, abx: { name: 'IV antibiotic', min: 15 }, surgeon: { name: 'Call the joint surgeon', min: 10 }, wash: { name: 'Washout in the operating room', min: 120 }, home: { name: 'Gout tablets and home', min: 10 } };
export interface HotPt { kind: HotKind; age: number; child: boolean; who: string; signs: string; lab: string }
export function hotPt(seed: number): HotPt {
  const R = rng(seed * 6151 + 17); R(); R(); const kind = pick(R, ['well', 'ill', 'gout', 'metal', 'well', 'ill'] as HotKind[]); const child = kind !== 'metal' && kind !== 'gout' && R() < 0.5; const age = child ? span(R, 1, 14) : span(R, 58, 84);
  const T = kind === 'ill' ? 'Temperature 103.1 °F (39.5 °C), drowsy, cool hands, heart rate ' + (child ? 178 : 128) : kind === 'well' ? `Temperature ${R() < 0.45 ? '98.8 °F (37.1 °C)' : '101.1 °F (38.4 °C)'}, looks well` : kind === 'gout' ? 'Temperature 100.2 °F (37.9 °C), looks well' : 'Temperature 99.3 °F (37.4 °C), looks well, clinic visit';
  return { kind, age, child, who: kind === 'metal' ? 'painful, warm knee replacement for 5 days, 2 years after surgery' : kind === 'gout' ? 'hot knee since last night, two like it before' : child ? 'one hot knee, will not walk since yesterday' : 'one hot, swollen knee for a day, diabetes', signs: T, lab: kind === 'gout' ? '22,000 cells per µL, 84% neutrophils, urate needles, Gram stain empty' : kind === 'metal' ? 'not yours to take' : '96,000 cells per µL, 95% neutrophils, no crystals, Gram stain ' + (R() < 0.6 ? 'with cocci' : 'empty') };
}
/** Cartilage matrix lost at three weeks, %, by hours from infection to the first antibiotic. Anchored on one rabbit study: none if given before, 18 at 4 to 12 h, over half from 24 h. */
export function matrixLoss(h: number) { const x = Math.max(0, h); return x <= 4 ? 4.5 * x : x <= 12 ? 18 : x <= 24 ? 18 + ((x - 12) / 12) * 35 : Math.min(65, 53 + ((x - 24) / 144) * 12); }
export interface Ev { a: Act; t: number }
/** What the order of steps earned. t is minutes from arrival, at the end of each step. */
export function review(p: HotPt, ev: Ev[]): { ok: boolean; t: string }[] {
  const at = (a: Act) => ev.find((e) => e.a === a)?.t; const before = (a: Act, b: Act) => { const x = at(a), y = at(b); return x !== undefined && (y === undefined || x < y); }; const out: { ok: boolean; t: string }[] = []; const add = (ok: boolean, y: string, n: string) => out.push({ ok, t: ok ? y : n });
  const abx = at('abx'), wash = at('wash');
  if (at('home') !== undefined) add(p.kind === 'gout' && before('tap', 'home') && before('blood', 'home'), 'Gout proved by crystals before he went home, with the culture still running.', p.kind === 'gout' ? 'It was gout, but he left before fluid and cultures could prove it was only that.' : 'Sent home with an infected joint: the worst outcome here.');
  if (p.kind === 'metal') { add(at('tap') === undefined, 'You kept the needle out of the artificial joint.', 'A clinic tap of an artificial joint: leave that to its surgeon, under sterile conditions.'); add(at('surgeon') !== undefined, 'The surgeon knows today.', 'Nobody called the surgeon who owns this joint.'); add(abx === undefined, 'No antibiotic before the surgical samples in a stable person.', 'An antibiotic now can hide the germ. In a stable person samples come first.'); return out; }
  add(before('blood', 'abx'), 'Blood cultures came before any antibiotic.', 'Blood cultures were missing or came after the antibiotic.');
  if (p.kind === 'ill') { add(abx !== undefined && abx <= 60, `Antibiotic within the hour (${abx ?? 0} min). Right for an ill person.`, abx === undefined ? 'No antibiotic in a person with sepsis.' : `Antibiotic only after ${abx} minutes. In sepsis it does not wait for the tap or a scan.`); add(at('tap') !== undefined, 'The joint was sampled.', 'The joint was never sampled.'); }
  else { add(before('tap', 'abx'), 'The joint was tapped first, so the culture can speak.', at('tap') === undefined ? 'No fluid, no diagnosis.' : 'Antibiotic before the tap in a well person: the culture may stay silent.'); if (p.kind === 'well') add(abx !== undefined && abx <= 240, 'Antibiotic soon after the tap.', abx === undefined ? 'The antibiotic is missing.' : 'The antibiotic came late.'); }
  if (p.kind !== 'gout') { add(wash !== undefined && wash <= 1440, 'Drained within 24 hours.', wash === undefined ? 'The pus is still in the joint: arrange a washout.' : 'Washout after 24 hours: more repeat surgery.'); add(!before('mri', 'abx') || at('mri') === undefined, 'No time lost to a scan.', 'The MRI cost 4 hours before treatment.'); }
  else add(wash === undefined, 'No surgery for gout.', 'A washout for proven gout was not needed.');
  return out;
}

/* ───────── 4b. the hip score ───────── */
export const KOCHER = [0.2, 3, 40, 93.1, 99.6];
export const CAIRD: Record<number, number> = { 3: 83, 4: 93, 5: 98 };
/** Ratio implied by St. Louis: 47 of 165 hips infected, 59% with all four findings. */
export const LUHM_LR = (0.59 / 0.41) / ((47 / 165) / (118 / 165));

/* ───────── 4c. germ and first drug by age ───────── */
export const AGES: { l: string; y: number }[] = [{ l: '2 weeks', y: 0.04 }, { l: '3 months', y: 0.25 }, { l: '9 months', y: 0.75 }, { l: '18 months', y: 1.5 }, { l: '3 years', y: 3 }, { l: '6 years', y: 6 }, { l: '11 years', y: 11 }, { l: '17 years', y: 17 }, { l: '24 years', y: 24 }, { l: '40 years', y: 40 }, { l: '60 years', y: 60 }, { l: '72 years', y: 72 }, { l: '86 years', y: 86 }];
export function germs(y: number, o: { ill: boolean; sex: boolean; frail: boolean }) {
  const baby = y < 0.085, tot = y >= 0.5 && y <= 4, kid = y < 18, teen = y >= 13; const g: { name: string; w: number; why: string }[] = [];
  g.push({ name: 'Staphylococcus aureus', w: tot ? 0.55 : 0.9, why: 'first or near it at every age, and the most destructive' });
  g.push({ name: 'Streptococci', w: baby ? 0.7 : 0.4, why: baby ? 'group B from birth' : 'groups A, B and pneumococcus' });
  if (tot) g.push({ name: 'Kingella kingae', w: 0.95, why: 'about half of cases from 6 months to 4 years' });
  if (baby || y >= 65 || o.frail) g.push({ name: 'Gram-negative rods', w: baby ? 0.5 : 0.5, why: baby ? 'gut bacteria from birth' : '23 to 30% in older adults; injection drug use, weak immunity' });
  if (teen && (o.sex || (y < 30 && y > 15))) g.push({ name: 'Neisseria gonorrhoeae', w: o.sex ? 0.75 : 0.3, why: 'sexually active: look for pustules and sore tendons' });
  g.sort((a, b) => b.w - a.w);
  const drug = baby ? 'Newborn: a hospital plan with infectious diseases. No dose here.' : kid ? (o.ill ? 'Cefazolin plus vancomycin' : 'Cefazolin') : o.frail || y >= 65 || o.sex || o.ill ? 'Vancomycin plus ceftriaxone 2 g IV daily' : 'Vancomycin; add ceftriaxone if Gram-negative or gonococcal risk';
  return { g, drug, kid: kid && !baby };
}
export const cefazolin = (kg: number) => Math.min(2000, Math.round(50 * clamp(kg, 1, 150)));
export const vanco = (kg: number) => Math.round(15 * clamp(kg, 1, 150));

/* ───────── 4d. the Lyme knee ───────── */
export type Land = 'high' | 'travel' | 'none';
export type Sero = 'none' | 'neg' | 'one' | 'two';
export function lymePlan(land: Land, anc: number, esr: number, sero: Sero, ill: boolean): { tone: 'ok' | 'warn' | 'stop' | 'info'; title: string; body: string; treat: boolean } {
  const risk = anc >= 10 || esr >= 40;
  if (ill) return { tone: 'stop', title: 'Tap today and treat as septic', body: 'Fever with an ill child, or one who will not move the knee, is not the usual Lyme picture. Lyme tests can go along.', treat: false };
  if (sero === 'two') return { tone: 'ok', title: 'Lyme arthritis: 28 days by mouth', body: `Both steps positive with a swollen knee make the diagnosis.${risk ? ' The high blood tests still ask for a tap if the knee is hot or movement hurts.' : ''}`, treat: true };
  if (sero === 'one') return { tone: 'warn', title: 'Wait for the second test', body: 'A positive first test alone is common in other illness. The second step confirms or cancels it.', treat: false };
  if (risk) return { tone: 'stop', title: 'High-risk blood tests: tap the knee', body: `Neutrophils ${anc >= 10 ? 'at 10,000 or more' : 'under 10,000'}, ESR ${esr >= 40 ? '40 or more' : 'under 40'}. Every septic knee in the study had at least one of these.`, treat: false };
  if (sero === 'neg') return { tone: 'info', title: 'Not Lyme: look on', body: 'By the time the knee swells, antibodies are almost always there. Think of juvenile arthritis, reactive arthritis, injury and bleeding.', treat: false };
  return land === 'none' ? { tone: 'info', title: 'Lyme is unlikely without travel', body: 'A test here would more often be falsely than truly positive. Look for other causes first.', treat: false } : { tone: 'ok', title: 'Low risk of pus: send Lyme antibodies', body: 'In tick country none of 278 children with both blood tests low had septic arthritis. Antibodies now, a review in 1 to 2 days, a tap only if things change.', treat: false };
}
/** CDC oral doses for 28 days. */
export function lymeDose(y: number, kg: number) { const w = clamp(kg, 5, 120); return { doxy: y >= 8 ? Math.min(100, Math.round((4.4 * w) / 2)) : null, amox: Math.min(500, Math.round((50 * w) / 3)), cefu: Math.min(500, Math.round((30 * w) / 2)) }; }

export const TESTS: SelfTest[] = [
  ['st: matrix loss at 8 h', matrixLoss(8), 18, 0], ['st: matrix loss past half at 24 h', matrixLoss(24), 53, 0], ['st: Kocher, two findings', KOCHER[2], 40, 0],
  ['st: St. Louis ratio for four findings', LUHM_LR, 3.61, 0.01], ['st: four findings where 5% are infected', post(0.05, LUHM_LR), 0.16, 0.002],
  ['st: Kingella leads at 18 months', germs(1.5, { ill: false, sex: false, frail: false }).g[0].name === 'Kingella kingae' ? 1 : 0, 1, 0], ['st: cefazolin, 12 kg', cefazolin(12), 600, 0], ['st: cefazolin cap', cefazolin(60), 2000, 0],
  ['st: Lyme amoxicillin, 21 kg', lymeDose(6, 21).amox, 350, 0], ['st: Lyme doxycycline, 30 kg', lymeDose(9, 30).doxy ?? 0, 66, 0],
  ['st: own cause ranks first in 200 patients', Array.from({ length: 200 }, (_, i) => patient(i + 1)).filter((p) => rankDx(p)[0].dx === p.dx).length, 200, 0],
  ['st: chance after 27% and ratio 7.7', post(0.27, 7.7), 0.7401, 0.001],
  ['st: chance after 50% and ratio 0.33', post(0.5, 0.33), 0.2481, 0.001],
  ['st: ratio at 62,000 cells', countLR(62000), 3.59, 0],
  ['st: four joints is oligo', numOf(4) === 'oligo' && numOf(5) === 'poly' ? 1 : 0, 1, 0],
  ['st: hexacetonide, knee, 20 kg', kidDose('knee', 20) ?? 0, 20, 0],
  ['st: hexacetonide, ankle, 18 kg', kidDose('ankle', 18) ?? 0, 9, 0],
  ['st: six drops cover culture, Gram and crystals', TUBE.filter((t) => pour(['culture', 'gram', 'crystal', 'count', 'chem'], 6).got[t]).length, 3, 0],
];
