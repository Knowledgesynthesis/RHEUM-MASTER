import { rng } from '@/lib/skin';
import { both, finger, one, toe, type Marks } from '@/lib/joints';
import { ACT, ACTIONS, DISEASES, DX, type Action, type Disease } from './data';

/** Chance of each answer in this disease: what is listed is used, the rest follows the background. */
export function chances(d: Disease, a: Action): number[] {
  const o = d.p[a.id]; if (!o) return a.base;
  const named = a.out.map((x) => o[x.id]); const used = named.reduce((s: number, v) => s + (v ?? 0), 0); const rest = a.base.reduce((s, b, i) => s + (named[i] === undefined ? b : 0), 0);
  const left = Math.max(0, 1 - used); return a.out.map((_, i) => (named[i] !== undefined ? (named[i] as number) : rest > 0 ? (left * a.base[i]) / rest : 0)).map((v, _, all) => { const t = all.reduce((s, x) => s + x, 0); return v / t; });
}
/** How well an age fits a disease, 0 to 1, spread over its range. */
export function ageFit(d: Disease, age: number) {
  const [a, b, c, e] = d.age; if (age < a || age > e) return 0.002; const v = age < b ? 0.25 + (0.75 * (age - a)) / Math.max(0.1, b - a) : age > c ? 0.25 + (0.75 * (e - age)) / Math.max(0.1, e - c) : 1;
  return v / (0.6 * (b - a) + (c - b) + 0.6 * (e - c));
}
export type Who = 'any' | 'adult' | 'child';
export interface Patient { seed: number; dx: string; age: number; sex: 'woman' | 'man' | 'girl' | 'boy' | 'baby girl' | 'baby boy'; female: boolean; say: string; answers: Record<string, number>; lines: Record<string, string> }

const weighted = (R: () => number, w: number[]) => { let x = R() * w.reduce((s, v) => s + v, 0); for (let i = 0; i < w.length; i++) { x -= w[i]; if (x < 0) return i; } return Math.max(0, w.length - 1); };
/** "{85-210}" becomes a whole number, "{9.8-11.2}" one decimal. */
export const fill = (s: string, R: () => number) => s.replace(/\{([\d.]+)-([\d.]+)\}/g, (_, a: string, b: string) => { const v = +a + R() * (+b - +a); return a.includes('.') ? v.toFixed(1) : Math.round(v).toLocaleString('en-US'); });

export function patient(seed: number, who: Who = 'any', force?: string): Patient {
  const R = rng(seed); const pool = DISEASES.filter((d) => (who === 'any' ? true : who === 'adult' ? d.adult : d.child));
  const d = force ? DX[force] : pool[weighted(R, pool.map((x) => x.w))]; const [a, b, c, e] = d.age; let age = 0;
  for (let i = 0; i < 60; i++) { const u = R(); age = u < 0.12 ? a + R() * (b - a) : u > 0.9 ? c + R() * (e - c) : b + R() * (c - b); if (who === 'adult' ? age >= 18 : who === 'child' ? age < 18 : true) break; }
  if (who === 'adult') age = Math.max(18, age); if (who === 'child') age = Math.min(17, age);
  age = age < 2 ? Math.max(0.5, Math.round(age * 2) / 2) : Math.floor(age); const female = R() < d.f;
  const answers: Record<string, number> = {}, lines: Record<string, string> = {};
  for (const x of ACTIONS) { let i = weighted(R, chances(d, x)); if (x.id === 'fluid' && i === 0 && ['one', 'quiet', 'legs', 'move', 'toe'].includes(ACT.joints.out[answers.joints]?.id ?? '')) i = Math.max(1, weighted(R, chances(d, x).map((v, k) => (k ? v : 0)))); answers[x.id] = i; lines[x.id] = fill(x.out[i].say, R); }
  const sex = age < 2 ? (female ? 'baby girl' : 'baby boy') : age < 18 ? (female ? 'girl' : 'boy') : female ? 'woman' : 'man';
  const text = age < 7 && d.kid ? d.kid : d.say; const own = !/\b(I|my|My|me)\b/.test(text); const say = own ? text.replace(/\b(She|He)\b/g, female ? 'She' : 'He').replace(/\b(she|he)\b/g, female ? 'she' : 'he').replace(/\b(Her|His)\b/g, female ? 'Her' : 'His').replace(/\b(her|his)\b/g, female ? 'her' : 'his').replace(/\b(lift|touch) (her|his)\b/g, female ? '$1 her' : '$1 him') : text;
  return { seed, dx: d.id, age, sex, female, say, answers, lines };
}
/** Odds of every disease from age, sex and what has been asked so far. */
export function odds(age: number, female: boolean, known: Record<string, number>): { id: string; p: number }[] {
  const raw = DISEASES.map((d) => { let l = Math.log(d.w) + Math.log(ageFit(d, age)) + Math.log(female ? d.f : 1 - d.f); for (const k of Object.keys(known)) l += Math.log(Math.max(0.0015, chances(d, ACT[k])[known[k]] ?? 0.0015)); return { id: d.id, l }; });
  const top = Math.max(...raw.map((r) => r.l)); const e = raw.map((r) => ({ id: r.id, p: Math.exp(r.l - top) })); const t = e.reduce((s, r) => s + r.p, 0);
  return e.map((r) => ({ id: r.id, p: r.p / t })).sort((x, y) => y.p - x.p);
}
const entropy = (p: number[]) => -p.reduce((s, v) => s + (v > 1e-9 ? v * Math.log2(v) : 0), 0);
/** Expected information (bits) from one more question, given the odds now. */
export function gain(now: { id: string; p: number }[], a: Action) {
  const h0 = entropy(now.map((x) => x.p)); let h = 0; const c = now.map((x) => chances(DX[x.id], a));
  for (let o = 0; o < a.out.length; o++) { const j = now.map((x, i) => x.p * c[i][o]); const po = j.reduce((s, v) => s + v, 0); if (po > 1e-9) h += po * entropy(j.map((v) => v / po)); }
  return Math.max(0, h0 - h);
}
/** The questions still open, best first, by information for their cost. */
export function best(now: { id: string; p: number }[], known: Record<string, number>, n = 3) {
  return ACTIONS.filter((a) => known[a.id] === undefined).map((a) => ({ a, bits: gain(now, a), per: gain(now, a) / (0.6 + a.cost) })).sort((x, y) => y.per - x.per).slice(0, n);
}
/** Joint map for what the hand found. */
export function marksFor(out: string, seed: number, dx = ''): Marks {
  const R = rng(seed + 77); const s = R() < 0.5 ? 'r' : 'l'; const t = s === 'r' ? 'l' : 'r'; const big = R() < 0.7 ? 'knee' : 'ankle';
  switch (out) {
    case 'poly': return { ...both(['mcp2', 'mcp3', 'pip3', 'wrist'], 'both'), ...both(R() < 0.5 ? ['pip2', 'mcp5'] : ['pip4', 'mcp4'], 'tender'), ...(R() < 0.5 ? both(['mtp4', 'mtp5'], 'tender') : {}) };
    case 'ray': return { ...finger(2 + Math.floor(R() * 3), s), ...one(['dip2', 'dip5'], t), ...one(['knee'], s, 'swollen'), ...(R() < 0.4 ? toe(3, t) : {}) };
    case 'one': return one([dx === 'trans' ? 'hip' : dx === 'gout' ? (R() < 0.5 ? 'midfoot' : 'knee') : R() < 0.65 ? 'knee' : R() < 0.5 ? 'hip' : 'wrist'], s, 'both');
    case 'quiet': return { ...one([big], s, 'swollen'), ...(R() < 0.3 ? one(['ankle'], t, 'swollen') : {}) };
    case 'toe': return one(['mtp1'], s, 'both');
    case 'legs': return { ...one(['knee'], s, 'both'), ...both(['ankle'], R() < 0.5 ? 'both' : 'swollen'), ...both(['achilles'], 'tender') };
    case 'girdle': return both(['shoulder', 'hip'], 'stiff');
    case 'nodes': return both(['dip2', 'dip3', 'dip5', 'pip3', 'mcp1'], 'tender');
    case 'move': return { ...one(['knee'], s, 'both'), ...one(['ankle'], t, 'tender') };
    case 'sore': return both(['shoulder', 'elbow', 'hip', 'knee', 'wrist'], 'tender');
    default: return {};
  }
}
/** Three wrong first steps from other diseases plus the right one, in seeded order. */
export function steps(p: Patient) {
  const R = rng(p.seed + 901); const me = DX[p.dx]; const near = odds(p.age, p.female, {}).filter((o) => o.id !== me.id && DX[o.id].step !== me.step).slice(0, 9).map((o) => DX[o.id]);
  const pick: Disease[] = []; while (pick.length < 3 && near.length) pick.push(near.splice(Math.floor(R() * near.length), 1)[0]);
  return [me, ...pick].map((d) => ({ d, k: R() })).sort((x, y) => x.k - y.k).map((x) => x.d);
}
/** A careful player: always asks the best question, stops when sure. Used to test the clinic. */
export function play(p: Patient, limit = 14, sure = 0.93) {
  const known: Record<string, number> = {}; let now = odds(p.age, p.female, known); let n = 0, cost = 0;
  while (n < limit && now[0].p < sure) { const b = best(now, known, 1)[0]; if (!b) break; known[b.a.id] = p.answers[b.a.id]; cost += b.a.cost; now = odds(p.age, p.female, known); n++; }
  return { guess: now[0].id, right: now[0].id === p.dx, n, cost };
}
