import type { SelfTest } from './types';
import { approach, clamp } from '@/lib/longrun';
import { rng } from '@/lib/skin';

/** Seeded numbers; the first draws are thrown away so that neighboring seeds differ. */
const gen = (seed: number) => { const r = rng(seed); r(); r(); return r; };
const pick = <T,>(r: () => number, a: readonly T[]): T => a[Math.min(a.length - 1, Math.floor(r() * a.length))];
const int = (r: () => number, lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));
export const round = (v: number, d = 0) => { const k = 10 ** d; return Math.round(v * k) / k; };
const frac = (v: number) => v - Math.floor(v);
const ease = (q: number) => q * q * (3 - 2 * q);
const mixn = (a: number, b: number, q: number) => a + (b - a) * q;

/* ── gait ── */
export type Gait = 'normal' | 'pain' | 'trend' | 'waddle' | 'toe' | 'stiff' | 'drop';
export type Side = 'r' | 'l';
interface Timing { start: number; dur: number }
/** When each foot is on the ground, as a share of one cycle. */
export function timing(g: Gait): Record<Side, Timing> {
  if (g === 'pain') return { r: { start: 0, dur: 0.46 }, l: { start: 0.36, dur: 0.74 } };
  if (g === 'stiff') return { r: { start: 0, dur: 0.54 }, l: { start: 0.44, dur: 0.68 } };
  return { r: { start: 0, dur: 0.6 }, l: { start: 0.5, dur: 0.6 } };
}
export interface Leg { stance: boolean; hip: number; knee: number; foot: number; out: number }
/** Joint angles in degrees at cycle time t (0 to 1). Hip forward positive, knee bend positive, foot up positive. */
export function legAt(g: Gait, side: Side, t: number): Leg {
  const T = timing(g)[side], u = frac(t - T.start), bad = side === 'r'; const stance = u < T.dur; const q = stance ? u / T.dur : (u - T.dur) / (1 - T.dur);
  const short = g === 'pain' && !bad; const front = g === 'pain' ? (short ? 15 : 22) : g === 'waddle' ? 18 : 24; const back = g === 'pain' && bad ? -7 : g === 'waddle' ? -12 : -18;
  let hip = stance ? mixn(front, back, q) : mixn(back, front, ease(q)); let knee = stance ? 6 + 10 * Math.sin(Math.PI * Math.min(1, q * 2)) + (q > 0.8 ? (q - 0.8) * 130 : 0) : 32 * (1 - q) + 42 * Math.sin(Math.PI * Math.min(1, q * 1.25)) + 4 * q;
  let foot = stance ? (q < 0.12 ? 10 * (1 - q / 0.12) : q > 0.7 ? -(q - 0.7) * 70 : 0) : mixn(-20, 10, Math.min(1, q * 2)); let out = 0;
  if (g === 'toe') { foot = stance ? -34 : -28; knee += stance ? 6 : 0; }
  if (g === 'stiff' && bad) { knee = 3; out = stance ? 0 : 16 * Math.sin(Math.PI * q); foot = stance ? 0 : 4; }
  if (g === 'drop' && bad) { if (!stance) { hip += 16 * Math.sin(Math.PI * q); knee += 26 * Math.sin(Math.PI * q); foot = -36; } else foot = q < 0.14 ? -34 * (1 - q / 0.14) : foot; }
  if (g === 'pain' && bad && stance) { knee = Math.max(knee, 14); foot *= 0.4; }
  return { stance, hip, knee, foot, out };
}
/** Pelvis drop toward the patient's left (positive) and trunk lean toward the right (positive), degrees. */
export function tilt(g: Gait, t: number): { drop: number; lean: number } {
  const r = legAt(g, 'r', t).stance, l = legAt(g, 'l', t).stance; const T = timing(g); const u = frac(t); const mid = r && !l ? Math.sin(Math.PI * clamp((u - 0.1) / Math.max(0.1, T.r.dur - 0.1), 0, 1)) : 0; const ml = l && !r ? Math.sin(Math.PI * clamp(frac(t - T.l.start) / T.l.dur, 0, 1)) : 0;
  if (g === 'trend') return { drop: 13 * mid - 2 * ml, lean: 15 * mid - 2 * ml };
  if (g === 'waddle') return { drop: 11 * mid - 11 * ml, lean: 14 * mid - 14 * ml };
  if (g === 'pain') return { drop: 1, lean: 5 * mid - 2 * ml };
  if (g === 'stiff') return { drop: 6 * ml + 1.5 * mid, lean: 2 * mid - 5 * ml };
  return { drop: 2 * mid - 2 * ml, lean: 2 * mid - 2 * ml };
}
export const TH = 46, SH = 44, FT = 17;
const rad = (d: number) => (d * Math.PI) / 180;
/** One leg in side view from the hip at (0,0), walking to the right: knee, ankle, heel and toe. */
export function legPts(a: Leg) {
  const th = rad(a.hip), sh = rad(a.hip - a.knee), fo = sh + rad(a.foot); const kx = Math.sin(th) * TH, ky = Math.cos(th) * TH; const ax = kx + Math.sin(sh) * SH, ay = ky + Math.cos(sh) * SH;
  const ux = Math.cos(fo), uy = -Math.sin(fo), dx = Math.sin(fo), dy = Math.cos(fo);
  return { kx, ky, ax, ay, hx: ax - ux * 4 + dx * 6, hy: ay - uy * 4 + dy * 6, tx: ax + ux * FT + dx * 6, ty: ay + uy * FT + dy * 6 };
}
/** Height of the hip above the ground so that the lowest foot touches it. */
export function hipHeight(g: Gait, t: number) { const low = (['r', 'l'] as Side[]).map((s) => { const p = legPts(legAt(g, s, t)); return Math.max(p.hy, p.ty); }); return Math.max(...low); }
export const stanceShare = (g: Gait, s: Side) => timing(g)[s].dur;
export const GAITS: { v: Gait; l: string; look: string; why: string; then: string }[] = [
  { v: 'normal', l: 'Normal', look: 'Equal time on each foot, level pelvis.', why: 'Each foot is down for about 60% of the cycle.', then: 'Let the child run and hop: a mild limp may show only then.' },
  { v: 'pain', l: 'Antalgic (pain)', look: 'The right foot leaves the ground early. The left step is quick and short.', why: 'Loading hurts somewhere from the toe to the spine.', then: 'Press each bone, move each joint, look at the sole.' },
  { v: 'trend', l: 'Trendelenburg', look: 'Standing on the right, the pelvis falls on the left and the trunk leans to the right.', why: 'Right hip abductors are weak or have a poor lever: dysplasia, SCFE, Perthes, nerve.', then: 'Turn the hips inward; film both hips.' },
  { v: 'waddle', l: 'Waddling', look: 'The trunk swings to each side in turn.', why: 'Both hips: weak pelvic muscles (muscular dystrophy, myositis) or dysplasia on both sides.', then: 'Watch the child rise from the floor; CK and hip films.' },
  { v: 'toe', l: 'Toe walking', look: 'The heels never touch.', why: 'Short Achilles, cerebral palsy, heel pain, or habit. On one side only: look for a cause.', then: 'Check ankle range, tone and reflexes; squeeze the heel.' },
  { v: 'stiff', l: 'Stiff knee', look: 'The right knee stays straight and the leg swings out in a half circle.', why: 'A swollen or blocked knee, or a longer leg.', then: 'Compare knees for warmth and fluid; measure leg length.' },
  { v: 'drop', l: 'Foot drop (steppage)', look: 'The right knee lifts high and the toes hang, then slap down.', why: 'Weak ankle lift: peroneal nerve, root, or neuropathy.', then: 'Ask the child to walk on the heels; test feeling on top of the foot.' },
];
export const gaitCase = (seed: number): Gait => pick(gen(seed * 53 + 11), ['pain', 'trend', 'waddle', 'toe', 'stiff', 'drop', 'pain', 'normal'] as Gait[]);

/* ── limp by age ── */
export interface Cause { id: string; name: string; a: number; b: number; c: number; d: number; tags: string[]; clue: string; test: string; urgent?: boolean }
/** a..d: fit rises from a to b, is full to c, falls to d (years). Ranges from the cited reviews. */
export const CAUSES: Cause[] = [
  { id: 'syn', name: 'Transient synovitis', a: 2, b: 3, c: 9, d: 11, tags: ['cold'], clue: 'Well child, often after a cold, hip turns with mild pain.', test: 'None if well and afebrile; see again in 1 to 2 days.' },
  { id: 'tod', name: 'Toddler fracture', a: 0.7, b: 1, c: 3, d: 5, tags: ['injury'], clue: 'Twist or trip, will not stand, tender shin.', test: 'Films of both lower legs; repeat in 2 to 3 weeks if normal.' },
  { id: 'sep', name: 'Septic hip or osteomyelitis', a: 0, b: 1, c: 17, d: 19, tags: ['fever', 'weight'], clue: 'Fever, will not put weight on it, hip held bent and still.', test: 'CRP, culture, ultrasound and tap today.', urgent: true },
  { id: 'per', name: 'Perthes disease', a: 3, b: 5, c: 9, d: 12, tags: [], clue: 'Weeks of a limp with little pain, less inward turn.', test: 'Front and frog-leg films; MRI if normal.' },
  { id: 'scfe', name: 'Slipped epiphysis (SCFE)', a: 8, b: 11, c: 15, d: 17.5, tags: ['weight'], clue: 'Groin, thigh or knee pain, foot points out.', test: 'Off the leg, both views of both hips, orthopedics today.', urgent: true },
  { id: 'leu', name: 'Leukemia', a: 1, b: 2, c: 10, d: 18, tags: ['night', 'fever'], clue: 'Night pain, pallor, bruises, several bones.', test: 'Blood count with smear, ESR, LDH. No steroid.', urgent: true },
  { id: 'jia', name: 'Juvenile arthritis', a: 0.8, b: 1.5, c: 16, d: 18, tags: ['morning'], clue: 'Worst in the morning, swollen joint, child may not complain.', test: 'Examine all joints; eye visit if confirmed.' },
  { id: 'ddh', name: 'Missed hip dysplasia', a: 0.8, b: 1, c: 3, d: 8, tags: [], clue: 'Painless limp since the first steps, short leg, poor spreading.', test: 'Pelvis film.' },
  { id: 'osg', name: 'Osgood-Schlatter', a: 8, b: 10, c: 15, d: 17, tags: ['sport'], clue: 'One finger on the bump below the kneecap, worse with jumping.', test: 'None if the hip is normal.' },
  { id: 'disc', name: 'Discitis', a: 0.5, b: 1, c: 5, d: 9, tags: ['fever'], clue: 'Will not sit or bend; cries when the spine is moved.', test: 'CRP, MRI of the spine.', urgent: true },
  { id: 'tum', name: 'Bone tumor', a: 5, b: 10, c: 18, d: 19, tags: ['night'], clue: 'One-sided pain day and night, a lump.', test: 'Film now, MRI, tumor center.', urgent: true },
  { id: 'nai', name: 'Inflicted injury', a: 0, b: 0.3, c: 3, d: 8, tags: ['story'], clue: 'The story changes or does not fit; other bruises.', test: 'Whole skin, films as advised, report the same day.', urgent: true },
];
export const TAGS: { v: string; l: string }[] = [{ v: 'fever', l: 'Fever' }, { v: 'weight', l: 'Will not stand on it' }, { v: 'night', l: 'Wakes at night' }, { v: 'cold', l: 'Cold last week' }, { v: 'injury', l: 'Twist or fall' }, { v: 'morning', l: 'Worst in the morning' }, { v: 'sport', l: 'Worse with jumping' }, { v: 'story', l: 'Story does not fit' }];
export const ageFit = (k: Pick<Cause, 'a' | 'b' | 'c' | 'd'>, y: number) => (y <= k.a || y >= k.d ? 0 : y < k.b ? (y - k.a) / (k.b - k.a) : y <= k.c ? 1 : (k.d - y) / (k.d - k.c));
/** Fit of a cause: age first, then each sign that belongs to it. Not a probability. */
export const causeFit = (k: Cause, y: number, tags: string[]) => { const f = ageFit(k, y); if (f <= 0) return 0; const hit = tags.filter((t) => k.tags.includes(t)).length, miss = tags.length - hit; return clamp(f * (0.45 + 0.3 * hit - 0.07 * miss), 0.03, 1); };

/* ── hip film ── */
export type HipDx = 'scfe' | 'perthes' | 'fluid' | 'normal';
export interface HipCase { dx: HipDx; bad: Side; slip: number; flat: number; fluid: number; age: number; story: string; why: string; next: string }
export function hipCase(seed: number): HipCase {
  const r = gen(seed * 71 + 5); const dx = pick(r, ['scfe', 'scfe', 'perthes', 'fluid', 'normal'] as HipDx[]); const bad: Side = r() < 0.5 ? 'r' : 'l'; const s = bad === 'r' ? 'right' : 'left'; const sex = r() < 0.6 ? 'boy' : 'girl';
  if (dx === 'scfe') { const slip = pick(r, [0.18, 0.25, 0.4, 0.6]); const age = int(r, 11, 15); return { dx, bad, slip, flat: 0, fluid: 0.3, age, story: `${age}-year-old ${sex}, ${pick(r, ['knee', 'groin', 'thigh'])} pain on the ${s} for ${int(r, 2, 8)} weeks, foot points outward.`, why: `The neck has moved up and out by ${Math.round(slip * 100)}% of its width: ${slipGrade(slip)}. The head stays in the socket.`, next: 'Wheelchair, orthopedics today, one screw. Watch the other hip for 18 months.' }; }
  if (dx === 'perthes') { const age = int(r, 5, 9); return { dx, bad, slip: 0, flat: 0.45 + 0.5 * r(), fluid: 0.2, age, story: `${age}-year-old ${sex}, limp on the ${s} for ${int(r, 2, 5)} months, little pain, less inward turn.`, why: 'The head is dense, flat and broken into pieces, and the joint space looks wide. The growth plate is in line with the neck.', next: 'Pediatric orthopedics; keep motion. Healing takes 2 to 3 years.' }; }
  if (dx === 'fluid') { const age = int(r, 3, 8); const hot = r() < 0.45; return { dx, bad, slip: 0, flat: 0, fluid: 1, age, story: hot ? `${age}-year-old ${sex}, fever 39.1 °C (102.4 °F), will not stand on the ${s} leg since yesterday, CRP 8 mg/dL.` : `${age}-year-old ${sex}, limps on the ${s} since this morning, cold last week, no fever, CRP normal.`, why: 'Both films are normal. Only the ultrasound shows it: a front space over 5 mm and over 2 mm more than the other side.', next: hot ? 'The scan cannot tell pus from clear fluid. Fever, no weight on the leg and CRP of 8 decide: tap the joint today.' : 'Transient synovitis fits: ibuprofen, and a visit in 1 to 2 days.' }; }
  const age = int(r, 10, 14); return { dx, bad, slip: 0, flat: 0, fluid: 0, age, story: `${age}-year-old ${sex}, sore bump below the ${s} kneecap after basketball, hips turn freely.`, why: 'Heads round, plates in line, equal Klein lines, no fluid.', next: 'Osgood-Schlatter: ease the jumping, stretch thigh muscles. Film again if the hip ever loses inward turn.' };
}
export const slipGrade = (s: number) => (s <= 0 ? 'none' : s < 1 / 3 ? 'mild' : s <= 0.5 ? 'moderate' : 'severe');
export const HIP = { R: 24, neck: 32, mm: 0.9 };
/** Part of the slip that a front view shows, as a share of the neck width. */
export const shownSlip = (s: number, view: 'ap' | 'frog') => s * (view === 'ap' ? 0.5 : 1);
/** Head outside the line along the top of the neck, in mm. */
export const kleinMm = (s: number, view: 'ap' | 'frog', flat = 0) => round(Math.max(0, HIP.R * (1 - 0.3 * flat) - HIP.neck / 2 - shownSlip(s, view) * HIP.neck) * HIP.mm, 1);
export const gapMm = (fluid: number, seed: number) => round(3 + 0.6 * gen(seed * 7 + 3)() + 4.2 * fluid, 1);

/* ── growing pains or not ── */
export interface LegStory { who: string; rows: [string, string][]; marks: Record<string, number>; hours: number[]; broken: string[]; ok: boolean; next: string }
export function legStory(seed: number): LegStory {
  const r = gen(seed * 41 + 23); const ok = r() < 0.42; const age = int(r, 3, 11); const name = pick(r, ['Mateo', 'Zoe', 'Jamal', 'Emma', 'Hana', 'Luca', 'Aaliyah', 'Ben']); const shin = { 'leg-r': 0.8, 'leg-l': 0.8, 'thigh-r': 0.4, 'thigh-l': 0.4 };
  const eve = [19, 20, 21]; const base = { who: `${name}, ${age}`, months: int(r, 2, 14) };
  const mk = (rows: [string, string][], marks: Record<string, number>, hours: number[], broken: string[], next: string): LegStory => ({ who: base.who, rows, marks, hours, broken, ok: broken.length === 0, next });
  if (ok) return mk([['Where', 'both calves and shins, between the joints'], ['When', pick(r, ['evenings, 2 to 3 times a week', 'wakes at 11 pm, asleep again in 30 minutes'])], ['Next morning', 'runs to the bus'], ['Examination', 'normal'], ['For', `${base.months} months, on and off`]], shin, r() < 0.5 ? eve : [22, 23], [], 'Explain, rub, stretch, warm the legs. Come back if it stays on one side, if a limp shows, or if the child looks unwell.');
  const k = int(r, 0, 5);
  if (k === 0) return mk([['Where', 'left thigh only'], ['When', 'each night at 2 am; ibuprofen stops it at once'], ['Next morning', 'fine'], ['Examination', 'thigh muscle a little thin'], ['For', '3 months']], { 'thigh-l': 1 }, [1, 2, 3], ['one side'], 'Film of the femur: night pain on one side that melts with ibuprofen suggests an osteoid osteoma.');
  if (k === 1) return mk([['Where', 'both legs and back'], ['When', 'all night, all day'], ['Next morning', 'wants to be carried'], ['Examination', 'pale, two small bruises'], ['For', '4 weeks']], { ...shin, 'back-low': 0.7 }, [0, 1, 2, 3, 4, 9, 14, 20, 23], ['day pain', 'looks unwell', 'abnormal examination'], 'Blood count with smear, ESR, LDH today. No steroid.');
  if (k === 2) return mk([['Where', 'right knee and ankle'], ['When', 'on waking, gone by lunch'], ['Next morning', 'limps for an hour'], ['Examination', 'right knee puffy'], ['For', '7 weeks']], { 'knee-r': 1, 'foot-r': 0.5 }, [6, 7, 8, 9], ['morning limp', 'in the joint', 'abnormal examination'], 'Juvenile arthritis: examine all joints, rheumatology, eye visit.');
  if (k === 3) return mk([['Where', 'groin and thigh, right'], ['When', 'after play'], ['Next morning', 'slight limp'], ['Examination', 'right hip turns inward half as far'], ['For', '2 months']], { 'thigh-r': 1, groin: 0.8 }, [15, 16, 17, 18], ['one side', 'limp', 'abnormal examination'], 'Front and frog-leg films of both hips; MRI if normal (Perthes).');
  if (k === 4) return mk([['Where', 'both shins'], ['When', 'evenings'], ['Next morning', 'fine'], ['Examination', 'climbs up his own legs to stand; large calves'], ['For', `${base.months} months`]], shin, eve, ['abnormal examination'], 'CK now: weakness is never part of growing pains.');
  return mk([['Where', 'left heel'], ['When', 'after soccer'], ['Next morning', 'walks on the toes of that foot'], ['Examination', 'squeezing the heel hurts'], ['For', '5 weeks']], { 'foot-l': 1 }, [16, 17, 18], ['one side', 'morning limp', 'abnormal examination'], 'Sever disease if the age is 8 to 12 and the child is well: heel cups, stretching, less running. Younger or feverish: film and CRP.');
}

/* ── fevers ── */
export type Syn = 'pfapa' | 'fmf' | 'traps' | 'mkd' | 'cyclic' | 'colds';
export interface SynDef { v: Syn; l: string; len: [number, number]; gap: [number, number]; hue: number; signs: string[]; why: string; next: string }
/** len: days of fever. gap: days from the start of one attack to the next. */
export const SYNS: SynDef[] = [
  { v: 'pfapa', l: 'PFAPA', len: [3, 6], gap: [26, 30], hue: 12, signs: ['sore throat, culture negative', 'sore neck nodes', 'mouth ulcers'], why: 'Equal gaps of about 4 weeks, 3 to 6 days each, throat and nodes, and a child who grows.', next: 'Neutrophils in and between attacks; then one steroid dose at the next start.' },
  { v: 'fmf', l: 'FMF', len: [1, 3], gap: [14, 75], hue: 36, signs: ['severe belly pain', 'one-sided chest pain', 'hot red patch over the ankle'], why: 'Short attacks of 1 to 3 days with belly, chest or joint pain, and no rhythm.', next: 'SAA on a well day, MEFV gene, daily colchicine.' },
  { v: 'traps', l: 'TRAPS', len: [8, 20], gap: [55, 110], hue: 275, signs: ['muscle pain that moves down the arm', 'red patch moving with it', 'swelling around one eye'], why: 'Long attacks of 1 to 3 weeks, few per year, with a moving rash and eye swelling.', next: 'TNFRSF1A gene; ask about relatives.' },
  { v: 'mkd', l: 'MKD (HIDS)', len: [4, 6], gap: [25, 65], hue: 325, signs: ['belly pain and diarrhea', 'spotted rash', 'painful neck nodes', 'began two days after a vaccine'], why: 'Start in infancy, 4 to 6 days, gut and rash, set off by a vaccine or a small injury.', next: 'MVK gene and urine mevalonate in an attack. Normal IgD does not exclude it.' },
  { v: 'cyclic', l: 'Cyclic neutropenia', len: [2, 4], gap: [20, 22], hue: 210, signs: ['mouth ulcers', 'sore gums', 'neutrophils 150'], why: 'A beat of 21 days, and the neutrophils fall each time.', next: 'Counts 2 to 3 times a week for 6 weeks; ELANE gene; hematology.' },
  { v: 'colds', l: 'One cold after another', len: [1, 4], gap: [10, 70], hue: 150, signs: ['runny nose', 'cough', 'brother ill too', 'ear pain'], why: 'No rhythm, mostly in the cold months, a new set of signs each time, others ill as well.', next: 'Growth chart and reassurance. Serious or odd infections would change that.' },
];
export const SYN = Object.fromEntries(SYNS.map((s) => [s.v, s])) as Record<Syn, SynDef>;
export interface Attack { start: number; len: number; sign: string }
export interface FeverYear { syn: Syn; who: string; attacks: Attack[]; well: string }
export function feverYear(seed: number): FeverYear {
  const r = gen(seed * 89 + 31); const syn = pick(r, ['pfapa', 'pfapa', 'fmf', 'fmf', 'traps', 'mkd', 'cyclic', 'colds'] as Syn[]); const d = SYN[syn]; const attacks: Attack[] = []; let t = int(r, 2, syn === 'colds' ? 10 : 20);
  while (t < 360 && attacks.length < 22) { const winter = t < 90 || t > 280; if (syn !== 'colds' || winter || r() < 0.3) attacks.push({ start: t, len: int(r, ...d.len), sign: pick(r, d.signs) }); t += int(r, ...d.gap); }
  const age = syn === 'pfapa' ? int(r, 2, 4) : syn === 'fmf' ? int(r, 4, 14) : syn === 'traps' ? int(r, 5, 16) : syn === 'mkd' ? int(r, 1, 3) : syn === 'cyclic' ? int(r, 1, 6) : int(r, 1, 4);
  const first = syn === 'mkd' ? '7 months' : syn === 'cyclic' ? '8 months' : syn === 'pfapa' ? `${Math.max(1, age - 1)} ${age > 2 ? 'years' : 'year'}` : syn === 'colds' ? 'start of daycare' : `${Math.max(2, age - 3)} years`;
  return { syn, who: `Age ${age}, first fever at ${first}`, attacks, well: syn === 'cyclic' ? 'CRP normal, gums red' : syn === 'traps' ? 'CRP 14 mg/L, mild aches' : syn === 'colds' ? 'well, CRP normal' : 'well, grows on the usual line, CRP normal' };
}
export const median = (a: number[]) => { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y), m = Math.floor(s.length / 2); return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
export function measure(a: Attack[]) { const gaps = a.slice(1).map((x, i) => x.start - a[i].start); const m = median(gaps); return { n: a.length, len: median(a.map((x) => x.len)), gap: m, lo: gaps.length ? Math.min(...gaps) : 0, hi: gaps.length ? Math.max(...gaps) : 0, even: gaps.length > 2 && Math.max(...gaps) - Math.min(...gaps) <= Math.max(3, 0.2 * m) }; }

/* ── inflammasome ── */
export type Dis = 'none' | 'fmf' | 'mkd' | 'caps' | 'traps';
export type IlDrug = 'none' | 'colch' | 'nsaid' | 'pred' | 'anak' | 'cana' | 'rilo';
/** Flow through each station, 0 to 1. */
export function flow(d: Dis, x: IlDrug) {
  let pyrin = d === 'fmf' ? 1 : d === 'mkd' ? 0.85 : 0.08; const nlrp = d === 'caps' ? 1 : 0.08; const tnf = d === 'traps' ? 0.8 : 0.05; if (x === 'colch') pyrin *= d === 'fmf' ? 0.2 : 0.75;
  const casp = clamp(Math.max(pyrin, nlrp, tnf) * (x === 'pred' ? 0.5 : 1), 0, 1); const il1 = casp * (x === 'cana' || x === 'rilo' ? 0.08 : 1); const seen = il1 * (x === 'anak' ? 0.1 : 1);
  return { pyrin, nlrp, tnf, casp, il1, seen, fever: seen * (x === 'nsaid' ? 0.5 : 1), crp: seen };
}

/* ── FMF year ── */
export const colchRange = (age: number): [number, number] | null => (age < 4 ? null : age < 6 ? [0.3, 1.8] : age <= 12 ? [0.9, 1.8] : [1.2, 2.4]);
/** European start dose in mg a day. */
export const colchStart = (age: number) => (age < 5 ? 'up to 0.5' : age <= 10 ? '0.5 to 1' : '1 to 1.5');
export const DOSE50 = (age: number) => (age < 6 ? 0.45 : age <= 12 ? 0.65 : 0.85);
export interface FmfIn { age: number; dose: number; missed: number /* 0-1 */; il1: boolean; seed: number }
/** Attacks expected in a year and SAA on a well day (model): untreated 16 a year, SAA 90. */
export function fmfExpect(p: Omit<FmfIn, 'seed'>) { const e = Math.max(0, p.dose) * (1 - clamp(p.missed, 0, 1)); const k = Math.pow(0.5, e / DOSE50(p.age)); const c = p.il1 ? 0.15 : 1; return { eff: round(e, 2), attacks: round(16 * k * k * c, 1), saa: Math.max(2, Math.round(90 * Math.pow(k, 1.7) * (p.il1 ? 0.2 : 1))) }; }
export function fmfYear(p: FmfIn) { const r = gen(p.seed * 17 + 9); const x = fmfExpect(p); const n = Math.round(clamp(x.attacks + (r() - 0.5) * Math.min(3, x.attacks), 0, 24)); const days = Array.from({ length: n }, (_, i) => Math.round(((i + 0.15 + 0.7 * r()) / Math.max(1, n)) * 360)); const pts: [number, number][] = Array.from({ length: 73 }, (_, i) => { const d = i * 5; const near = days.some((q) => d >= q - 1 && d <= q + 6); return [d / 30.4, round(x.saa * (0.85 + 0.3 * r()) + (near ? 240 + 120 * r() : 0))]; }); return { ...x, n, days, pts }; }

/* ── amyloid ── */
/** Relative risk of death against SAA under 4 mg/L, drawn between two published points (3.9 at 4 to 9 and 17.7 at 155 or more). */
export const saaRisk = (s: number) => (s < 4 ? 1 : s >= 155 ? 17.7 : round(3.9 * Math.pow(17.7 / 3.9, clamp(Math.log(s / 6.5) / Math.log(155 / 6.5), 0, 1)), 1));
/** Model of amyloid load (0 to 100) at year t with SAA level a before year sw and b after it. */
export function amyloid(a: number, b: number, sw: number, t: number) { let v = 0; const dt = 0.25; for (let y = 0; y < t - 1e-9; y += dt) { const s = y < sw ? a : b; v += s >= 10 ? dt * 1.55 * Math.pow(s / 50, 0.75) * (1 - v / 110) : -dt * 0.09 * v; v = clamp(v, 0, 100); } return v; }
export const kidneyOf = (v: number) => clamp(100 - Math.max(0, v - 18) * 1.25, 5, 100);

/* ── CNO ── */
export type BoneId = 'skull' | 'jaw' | 'clav-r' | 'clav-l' | 'stern' | 'hum-r' | 'hum-l' | 'hand-r' | 'hand-l' | 'spine' | 'pelv-r' | 'pelv-l' | 'femu-r' | 'femu-l' | 'femd-r' | 'femd-l' | 'tibp-r' | 'tibp-l' | 'tibd-r' | 'tibd-l' | 'foot-r' | 'foot-l';
export const BONE: Record<string, { name: string; share: string; note: string }> = {
  skull: { name: 'Skull', share: 'rare', note: 'Alone it earns 0 points. Think of Langerhans cells, infection, tumor.' }, jaw: { name: 'Lower jaw', share: '16 points', note: 'Swollen cheek without a tooth cause. Often needs a TNF blocker or pamidronate.' },
  clav: { name: 'Collarbone', share: '35% in Prague', note: 'The most telling site: 16 points. A hard lump that lasts.' }, stern: { name: 'Breastbone and ribs', share: 'typical in adults', note: 'The front of the chest is the home of SAPHO.' }, hum: { name: 'Upper arm', share: 'less common', note: 'Look near the growth plate.' },
  hand: { name: 'Hand', share: 'rare', note: 'Alone it earns 0 points.' }, spine: { name: 'Spine', share: '18% in Colorado, 38% in Prague', note: 'Can flatten a vertebra without much pain. Treat at once.' }, pelv: { name: 'Pelvis', share: '36% and 59%', note: 'Beside the sacroiliac joint or the hip.' },
  femu: { name: 'Upper thigh bone', share: 'thigh bone 49% in Prague', note: 'Hip pain and a limp.' }, femd: { name: 'Lower thigh bone', share: 'thigh bone 49% in Prague', note: 'Just above the knee, beside the growth plate.' }, tibp: { name: 'Upper shin bone', share: 'shin bone 43% in Prague', note: 'The end of a long bone: home ground.' },
  tibd: { name: 'Lower shin bone', share: 'shin bone 43% in Prague', note: 'A frequent first spot.' }, foot: { name: 'Foot', share: 'common', note: 'Heel and midfoot bones light up on MRI.' },
};
export const boneBase = (id: string) => id.replace(/-[rl]$/, '');
export interface CnoIn { sites: string[]; whole: boolean; onset: number; biopsy: 'none' | 'both' | 'scar' | 'inflam' | 'neither'; mate: 'none' | 'ibd' | 'skin' | 'axial'; hb: number; fever: boolean; esr: number; crp: number; plt: number; ldh: boolean }
export function cnoScore(p: CnoIn) {
  const b = p.sites.map(boneBase); const good = b.some((x) => x === 'clav' || x === 'jaw'); const other = b.some((x) => !['clav', 'jaw', 'skull', 'hand'].includes(x)); const sym = p.sites.some((s) => s.endsWith('-r') && p.sites.includes(s.replace(/-r$/, '-l')));
  const parts: [string, number][] = [['Age at start', p.onset >= 3 ? 17 : 0], ['Site', good ? 16 : other ? 9 : 0], ['Pattern', sym ? 9 : p.sites.length >= 2 ? 7 : p.sites.length === 1 && !p.whole ? 3 : 0], ['Biopsy', { none: 0, both: 17, scar: 11, inflam: 9, neither: 0 }[p.biopsy]], ['Companion', { none: 0, ibd: 9, skin: 8, axial: 5 }[p.mate]], ['Hemoglobin 10 or more', p.hb >= 10 ? 8 : 0], ['No fever', p.fever ? 0 : 8], ['ESR under 60', p.esr < 60 ? 8 : 0], ['CRP under 30 mg/L', p.crp < 30 ? 8 : 0]];
  const sum = p.sites.length ? parts.reduce((s, [, v]) => s + v, 0) : 0; const stop = p.plt < 100 || p.ldh; return { parts, sum, stop, met: p.sites.length > 0 && !stop && sum >= 55 };
}
export type CnoAns = 'treat' | 'biopsy' | 'marrow';
export interface CnoCase extends CnoIn { who: string; film: string; right: CnoAns; dx: string; why: string }
export function cnoCase(seed: number): CnoCase {
  const r = gen(seed * 61 + 17); const k = pick(r, ['cno', 'cno', 'cno', 'ewing', 'leuk', 'lch', 'infect'] as const); const s = r() < 0.5 ? 'r' : 'l'; const age = int(r, 6, 14); const sex = r() < 0.6 ? 'girl' : 'boy';
  const base: CnoIn = { sites: [], whole: true, onset: age, biopsy: 'none', mate: 'none', hb: round(11.5 + 2 * r(), 1), fever: false, esr: int(r, 8, 42), crp: int(r, 1, 22), plt: int(r, 240, 420), ldh: false };
  if (k === 'cno') { const sites = pick(r, [[`clav-${s}`, 'tibd-r', 'tibd-l', 'pelv-r'], ['femd-r', 'femd-l', 'tibp-r', `clav-${s}`], ['spine', `pelv-${s}`, 'tibd-r', 'tibd-l', 'foot-r'], [`femu-${s}`, 'tibp-r', 'tibp-l', 'spine']]); const mate = pick(r, ['none', 'skin', 'ibd', 'none'] as const); return { ...base, sites, mate, who: `${age}-year-old ${sex}, bone pain on and off for ${int(r, 3, 11)} months, plays between spells`, film: 'edema beside growth plates, no mass, cortex whole', right: 'treat', dx: 'CNO', why: `Several typical bones in a well child with normal counts.${sites.includes('spine') ? ' The spine is active, so start with the second step, not with an NSAID alone.' : ' Start a regular NSAID and look again at 4 weeks.'}` }; }
  if (k === 'ewing') return { ...base, sites: [`femu-${s}`], esr: int(r, 40, 80), crp: int(r, 20, 60), fever: r() < 0.6, ldh: true, who: `${age + 3}-year-old ${sex}, night pain for 6 weeks, lost 3 kg`, film: 'moth-eaten shaft, layers of new bone, soft-tissue mass', right: 'biopsy', dx: 'Ewing sarcoma', why: 'One destructive lesion with a mass. The biopsy is planned at the center that will operate.' };
  if (k === 'leuk') return { ...base, onset: int(r, 3, 8), sites: ['tibp-r', 'tibp-l', 'femd-r', 'femd-l', 'spine'], hb: round(7.5 + 1.5 * r(), 1), plt: int(r, 40, 96), esr: int(r, 60, 110), crp: int(r, 15, 50), fever: r() < 0.5, ldh: true, who: `${int(r, 4, 7)}-year-old ${sex}, wants to be carried, pain all night for 3 weeks`, film: 'pale bands across the growth ends of many bones', right: 'marrow', dx: 'Acute leukemia', why: 'Many bones on both sides, but platelets and hemoglobin are low and LDH is high. A smear and marrow test come before any bone biopsy or steroid.' };
  if (k === 'lch') return { ...base, sites: ['skull'], onset: int(r, 2, 6), whole: true, who: `${int(r, 3, 6)}-year-old ${sex}, tender lump on the head for 5 weeks, drinks a lot`, film: 'punched-out hole in the skull with a sharp edge', right: 'biopsy', dx: 'Langerhans cell histiocytosis', why: 'The skull alone earns no site points. A punched-out hole needs tissue, and thirst asks about the pituitary.' };
  return { ...base, sites: [`tibp-${s}`], fever: true, esr: int(r, 55, 90), crp: int(r, 60, 180), plt: int(r, 420, 600), whole: false, who: `${age}-year-old ${sex}, fever and one hot, sore shin for 5 days`, film: 'edema with a small abscess', right: 'biopsy', dx: 'Bacterial osteomyelitis', why: 'Days, not weeks; fever, one site, very high CRP. Blood culture, then drain and culture the bone.' };
}
export const bsa = (kg: number, cm: number) => Math.sqrt((Math.max(1, kg) * Math.max(30, cm)) / 3600);
export const cnoDoses = (kg: number, cm: number) => ({ naproxen: Math.round((kg * 15) / 2 / 25) * 25, mtx: round(Math.min(25, 15 * bsa(kg, cm)), 1), ssz: Math.round((50 * kg) / 250) * 250, ada: kg < 30 ? 20 : 40, pam: round(Math.min(60, kg), 0), pamYear: round(11.5 * kg, 0) });

/* ── Jones ── */
export type Joints = 'none' | 'pain1' | 'painN' | 'arth1' | 'arthN';
export interface JonesIn { high: boolean; again: boolean; strep: boolean; joints: Joints; card: 'none' | 'echo' | 'murmur'; chorea: boolean; ring: boolean; nodule: boolean; temp: number; esr: number; crp: number /* mg/dL */; pr: boolean }
export function jones(p: JonesIn) {
  const major: string[] = [], minor: string[] = [];
  if (p.card !== 'none') major.push(p.card === 'echo' ? 'carditis on echo' : 'carditis');
  const jm = p.joints === 'arthN' || (p.high && (p.joints === 'arth1' || p.joints === 'painN')); if (jm) major.push(p.joints === 'arthN' ? 'arthritis of several joints' : p.joints === 'arth1' ? 'arthritis of one joint' : 'pain in several joints');
  if (p.chorea) major.push('chorea'); if (p.ring) major.push('ring rash'); if (p.nodule) major.push('nodules');
  if (!jm && p.joints === (p.high ? 'pain1' : 'painN')) minor.push(p.high ? 'pain in one joint' : 'pain in several joints');
  if (p.temp >= (p.high ? 38 : 38.5)) minor.push('fever'); if (p.esr >= (p.high ? 30 : 60) || p.crp > 3) minor.push('ESR or CRP'); if (p.pr && p.card === 'none') minor.push('long PR interval');
  const rule = major.length >= 2 || (major.length === 1 && minor.length >= 2) || (p.again && minor.length >= 3); const proof = p.strep || p.chorea;
  return { major, minor, rule, met: rule && proof, proof };
}

/* ── after the throat ── */
/** Titers as multiples of the upper limit, by weeks after the sore throat (model: ASO peak week 4 to 5; DNase B later and longer). */
export const asoAt = (w: number) => (w <= 1 ? 0.5 : w < 4.5 ? 0.5 + 3 * ease((w - 1) / 3.5) : approach(3.5, 0.5, 7, w - 4.5));
export const dnaseAt = (w: number) => (w <= 1.5 ? 0.45 : w < 6.5 ? 0.45 + 2.9 * ease((w - 1.5) / 5) : approach(3.35, 0.45, 15, w - 6.5));
export const WINDOWS: { id: string; l: string; a: number; b: number; hue: number; note: string }[] = [
  { id: 'psra', l: 'Post-strep arthritis', a: 1, b: 9, hue: 262, note: 'starts at 7 to 10 days, same joints for about 2 months' }, { id: 'arth', l: 'Moving arthritis', a: 2, b: 5, hue: 24, note: 'starts at 2 to 3 weeks, gone within weeks' }, { id: 'card', l: 'Carditis', a: 2, b: 10, hue: 350, note: 'with the joints; the leak can stay for life' }, { id: 'chor', l: 'Chorea', a: 6, b: 26, hue: 210, note: 'weeks to months late, lasts 3 to 6 months' },
];

/* ── prevention ── */
export type Valve = 'none' | 'healed' | 'valve';
/** Age at which prevention may stop, counted from the last attack. */
export const stopAge = (attack: number, v: Valve) => (v === 'none' ? Math.max(attack + 5, 21) : v === 'healed' ? Math.max(attack + 10, 21) : Math.max(attack + 10, 40));
export const bpg = (kg: number, nz = false) => (kg <= (nz ? 20 : 27) && !(nz && kg === 20) ? 600000 : 1200000);
export const relapseOdds = (given: number) => (given < 0.8 ? 4 : 1);

/* ── Beighton ── */
export const beightonCut = (age: number, grown: boolean) => (age < 5 ? null : !grown ? 6 : age <= 50 ? 5 : 4);
export interface BTest { id: string; name: string; kind: 'finger' | 'thumb' | 'elbow' | 'knee' | 'floor'; side: string; val: number; limit: number; unit: string; pos: boolean }
export function bendy(seed: number): { age: number; grown: boolean; sex: string; tests: BTest[]; score: number } {
  const r = gen(seed * 37 + 3); const age = pick(r, [7, 9, 11, 13, 19, 28, 41, 56]); const loose = r(); const t = (id: string, name: string, kind: BTest['kind'], side: string, lo: number, hi: number, limit: number, unit: string): BTest => { let val = Math.round(lo + (hi - lo) * clamp(loose * 0.75 + r() * 0.45 - 0.1, 0, 1)); if (val === limit) val += 2; return { id, name, kind, side, val, limit, unit, pos: val > limit }; };
  const tests = [...['right', 'left'].flatMap((s) => [t(`f${s}`, 'Little finger', 'finger', s, 55, 112, 90, '° back'), t(`e${s}`, 'Elbow', 'elbow', s, -4, 19, 10, '° past straight'), t(`k${s}`, 'Knee', 'knee', s, -3, 18, 10, '° past straight')])];
  for (const s of ['right', 'left']) { const gap = Math.round(clamp(6 - 9 * (loose * 0.8 + r() * 0.35), 0, 6)); tests.push({ id: `t${s}`, name: 'Thumb', kind: 'thumb', side: s, val: gap, limit: 0, unit: gap === 0 ? 'touches' : ' cm from the forearm', pos: gap === 0 }); }
  const fl = Math.round(clamp(22 - 30 * (loose * 0.8 + r() * 0.35), 0, 22)); tests.push({ id: 'floor', name: 'Palms to floor', kind: 'floor', side: '', val: fl, limit: 0, unit: fl === 0 ? 'flat' : ' cm short', pos: fl === 0 });
  return { age, grown: age >= 18, sex: r() < 0.5 ? 'girl or woman' : 'boy or man', tests, score: tests.filter((x) => x.pos).length };
}

/* ── tissue red flags ── */
export const MARF: { id: string; l: string; p: number }[] = [{ id: 'tw', l: 'Thumb and wrist sign', p: 3 }, { id: 'carin', l: 'Keeled chest', p: 2 }, { id: 'excav', l: 'Sunken chest', p: 1 }, { id: 'heel', l: 'Heels turned out', p: 2 }, { id: 'flat', l: 'Flat feet', p: 1 }, { id: 'lung', l: 'Lung collapse', p: 2 }, { id: 'limb', l: 'Arms long for height', p: 1 }, { id: 'scol', l: 'Scoliosis', p: 1 }, { id: 'elbow', l: 'Elbows do not straighten', p: 1 }, { id: 'stri', l: 'Stretch marks', p: 1 }, { id: 'myop', l: 'Short sight over 3 diopters', p: 1 }, { id: 'mvp', l: 'Mitral valve prolapse', p: 1 }];
export const marfScore = (ids: string[]) => MARF.filter((m) => ids.includes(m.id)).reduce((s, m) => s + m.p, 0);
export type Tissue = 'benign' | 'marfan' | 'vascular';
export interface TisCase { dx: Tissue; who: string; h: number; span: number; beighton: number; marf: string[]; rows: [string, string][]; why: string; next: string }
export function tisCase(seed: number): TisCase {
  const r = gen(seed * 83 + 29); const dx = pick(r, ['benign', 'benign', 'marfan', 'vascular'] as Tissue[]); const age = int(r, 9, 17); const sex = r() < 0.5 ? 'girl' : 'boy';
  if (dx === 'marfan') { const h = int(r, 176, 194); const marf = ['tw', 'limb', pick(r, ['carin', 'excav']), pick(r, ['heel', 'lung']), 'myop', ...(r() < 0.5 ? ['scol'] : []), ...(r() < 0.4 ? ['elbow'] : [])]; const s = marfScore(marf); return { dx, who: `${age + 1}-year-old ${sex}, sent for knee pain`, h, span: Math.round(h * (1.06 + 0.03 * r())), beighton: int(r, 1, 7), marf, rows: [['Family', pick(r, ['father needed a new aortic root at 41', 'uncle died suddenly at 36', 'no one known'])], ['Skin', 'usual'], ['Eyes', 'strong glasses since age 6']], why: `Systemic score ${s}${s >= 7 ? ', 7 or more is positive' : ', just under 7, but the build and the eyes are enough to look'}. The Beighton score does not decide.`, next: 'Echo of the aortic root this week, slit lamp, FBN1 gene, relatives. No contact sport until the echo is read.' }; }
  if (dx === 'vascular') { const h = int(r, 140, 168); return { dx, who: `${age}-year-old ${sex}, sent for "easy bruising and bendy fingers"`, h, span: h + int(r, -2, 2), beighton: int(r, 2, 5), marf: r() < 0.4 ? ['lung'] : [], rows: [['Family', pick(r, ['mother died of a torn bowel at 39', 'aunt bled to death when her uterus ruptured', 'father: torn artery at 44'])], ['Skin', 'thin; veins show on chest and belly; large bruises'], ['Born with', pick(r, ['clubfoot', 'dislocated hip', 'nothing special'])]], why: 'Thin skin with visible veins, large bruises and a relative with a torn organ or artery. Large joints may be normal.', next: 'Genetics this month: COL3A1. No contact sport. Urgent scan for sudden chest, belly or flank pain.' }; }
  const h = int(r, 135, 170); return { dx, who: `${age}-year-old ${sex}, knees and ankles ache after sport`, h, span: h + int(r, -3, 2), beighton: int(r, 5, 9), marf: r() < 0.5 ? ['flat'] : [], rows: [['Family', 'mother was "double-jointed"; grandparents in their 70s'], ['Skin', pick(r, ['soft, heals well', 'usual'])], ['Eyes', 'no glasses']], why: 'Flexible, usual build, usual skin, nobody lost early. A trait, or a hypermobility spectrum disorder if it hurts often.', next: 'No echo and no gene test. Strength and balance training; say that the joints are safe.' };
}

/* ── amplified pain: eight weeks ── */
export type Plan = 'graded' | 'rest' | 'boom';
/** Function (share of a usual day, 0 to 100) and pain (0 to 100) by week. Model scaled to a program in which pain fell from 66 to 25 in a year. */
export function painWeek(p: Plan, rate: number, sleep: boolean, w: number): { fn: number; pain: number } {
  const t = Math.max(0, w); if (p === 'rest') return { fn: clamp(18 - 1.2 * t, 5, 100), pain: clamp(66 + 0.9 * t, 0, 90) };
  if (p === 'boom') { const s = Math.sin(t * Math.PI); return { fn: clamp(20 + 24 * Math.abs(s) * (Math.floor(t) % 2 ? 0.25 : 1), 5, 100), pain: clamp(66 + 12 * s, 0, 95) }; }
  const fast = rate > 20; const r = fast ? 20 - (rate - 20) * 0.5 : rate; const fn = clamp(18 * Math.pow(1 + r / 100, t), 18, 100); const base = 66 + (fast ? 8 : 4) * Math.sin(Math.min(Math.PI, (t / 3) * Math.PI)); const drop = (sleep ? 1.2 : 0.8) * Math.max(0, t - 2.5) * (1.1 + 1.5 * clamp((fn - 24) / 12, 0, 1)); return { fn, pain: clamp(base - drop, 18, 90) };
}

export const TESTS: SelfTest[] = [
  ['jb Jones: one swollen joint, 38.2, ESR 52 at high risk is met', +jones({ high: true, again: false, strep: true, joints: 'arth1', card: 'none', chorea: false, ring: false, nodule: false, temp: 38.2, esr: 52, crp: 1, pr: false }).met, 1, 0],
  ['jb Jones: the same child at low risk is not met', +jones({ high: false, again: false, strep: true, joints: 'arth1', card: 'none', chorea: false, ring: false, nodule: false, temp: 38.2, esr: 52, crp: 1, pr: false }).met, 0, 0],
  ['jb Jones: PR interval does not count beside carditis', jones({ high: false, again: false, strep: true, joints: 'none', card: 'echo', chorea: false, ring: false, nodule: false, temp: 37, esr: 70, crp: 1, pr: true }).minor.length, 1, 0],
  ['jb Beighton cut-off at 9 years', beightonCut(9, false) ?? 0, 6, 0],
  ['jb Beighton cut-off at 60 years', beightonCut(60, true) ?? 0, 4, 0],
  ['jb prevention: carditis healed, attack at 9, stop at 21', stopAge(9, 'healed'), 21, 0],
  ['jb prevention: valve disease, attack at 35, stop at 45', stopAge(35, 'valve'), 45, 0],
  ['jb prevention: no carditis, attack at 18, stop at 23', stopAge(18, 'none'), 23, 0],
  ['jb colchicine label maximum at 5 years', colchRange(5)?.[1] ?? 0, 1.8, 0],
  ['jb colchicine label minimum at 14 years', colchRange(14)?.[0] ?? 0, 1.2, 0],
  ['jb CNO points: 17 + 16 + 9 + 32', cnoScore({ sites: ['clav-r', 'tibp-r', 'tibp-l'], whole: true, onset: 9, biopsy: 'none', mate: 'none', hb: 12, fever: false, esr: 20, crp: 11, plt: 300, ldh: false }).sum, 74, 0],
  ['jb Marfan points 3 + 2 + 2 + 1 + 1', marfScore(['tw', 'carin', 'heel', 'myop', 'limb']), 9, 0],
  ['jb methotrexate 15 mg/m2 at 30 kg and 120 cm is 15 mg', cnoDoses(30, 120).mtx, 15, 0.05],
  ['jb Klein: normal hip 7.2 mm outside the line', kleinMm(0, 'ap'), 7.2, 0.05],
  ['jb Klein: slip of a quarter neck, front view 3.6 mm', kleinMm(0.25, 'ap'), 3.6, 0.05],
];
