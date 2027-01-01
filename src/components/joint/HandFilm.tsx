// A schematic hand and wrist film, drawn from numbers. Not a radiograph of anyone.
import type { ReactElement } from 'react';
import { cn } from '@/lib/utils';

/** What has happened at one joint. Everything is optional; 0 is normal, 1 is severe. */
export interface JointState {
  /** cartilage loss: 0 normal space, 1 bone on bone */ narrow?: number;
  /** bites at the joint margin (rheumatoid) */ erosion?: number;
  /** punched-out bite away from the joint with an overhanging edge (gout) */ overhang?: number;
  /** bone growth at the margin (osteoarthritis) */ spur?: number;
  /** central collapse with side spurs, "gull wing" (erosive osteoarthritis) */ gull?: number;
  /** proximal bone whittled to a point in a cup (psoriatic arthritis mutilans) */ pencil?: number;
  /** fluffy new bone beside the joint (psoriatic arthritis) */ fluff?: number;
  /** joint fused into one bone */ fused?: boolean;
  /** soft tissue swelling around the joint */ swell?: number;
  /** calcium line in the cartilage (CPPD) */ calc?: number;
  /** urate lump beside the bone, slightly dense */ tophus?: number;
  /** sideways bend in degrees, toward the little finger positive */ bend?: number;
  /** slip of the distal bone sideways, 0 to 1 of the bone width, toward the little finger positive */ slip?: number;
}
export type HandState = Record<string, JointState>;
const FILM = '#0d1218', BONE = '#cfd6da', EDGE = '#f4f7f8', SOFT = '#38424d';
const cl = (v: number | undefined, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, Number.isFinite(v) ? (v as number) : 0));

interface Ray { x: number; y: number; a: number; len: number[]; w: number; ids: string[] }
// base x,y of each metacarpal, direction in degrees from straight up (negative = toward the thumb), segment lengths
const RAYS: Ray[] = [
  { x: 74, y: 246, a: -42, len: [44, 34, 26], w: 7.4, ids: ['mcp1', 'ip1'] },
  { x: 92, y: 232, a: -9, len: [64, 42, 26, 19], w: 7, ids: ['mcp2', 'pip2', 'dip2'] },
  { x: 109, y: 229, a: -1, len: [62, 47, 30, 20], w: 7, ids: ['mcp3', 'pip3', 'dip3'] },
  { x: 125, y: 232, a: 7, len: [56, 43, 28, 20], w: 6.4, ids: ['mcp4', 'pip4', 'dip4'] },
  { x: 139, y: 238, a: 17, len: [51, 34, 20, 18], w: 6, ids: ['mcp5', 'pip5', 'dip5'] },
];
const CARPALS: [number, number, number, number, string][] = [[80, 268, 9, 11, 'scaphoid'], [97, 273, 8, 8, 'lunate'], [112, 270, 7, 8, 'triquetrum'], [118, 262, 5, 5, 'pisiform'], [77, 251, 8, 7, 'trapezium'], [90, 248, 6.5, 6.5, 'trapezoid'], [105, 251, 8, 11, 'capitate'], [122, 249, 9, 8.5, 'hamate']];

/** Bone from (0,0) up to (0,-L): base and head flare, thin waist. taper whittles the head, cup hollows the base. */
function bone(L: number, w: number, taper: number, cup: number) {
  const h = w * (1 - 0.86 * taper), m = w * 0.62 * (1 - 0.3 * taper), b = w * (1 + 0.3 * cup);
  return `M${-b},0Q${-m * 1.1},${-L * 0.2} ${-m},${-L * 0.5}Q${-m},${-L * 0.8} ${-h},${-L + h * 0.7}Q${-h * 0.9},${-L} 0,${-L}Q${h * 0.9},${-L} ${h},${-L + h * 0.7}Q${m},${-L * 0.8} ${m},${-L * 0.5}Q${m * 1.1},${-L * 0.2} ${b},0Q0,${-2.5 - 7 * cup} ${-b},0Z`;
}

/**
 * state: joint id (mcp1..5, ip1, pip2..5, dip2..5, wrist) to what is wrong there.
 * thin 0..1 greys the bone near the joints (periarticular bone loss). calcs puts calcium lumps in finger tips (systemic sclerosis).
 * tufts 0..1 resorbs the finger tips. onPick makes joints tappable; ring outlines some.
 */
export function HandFilm({ state = {}, thin = 0, tufts = 0, calcs = 0, title, onPick, ring = [], className }: { state?: HandState; thin?: number; tufts?: number; calcs?: number; title: string; onPick?: (id: string) => void; ring?: string[]; className?: string }) {
  const marks: { id: string; x: number; y: number }[] = [];
  const rays = RAYS.map((R, ri) => {
    let x = R.x, y = R.y, a = R.a; const parts: ReactElement[] = []; const soft: string[] = [`M${x},${y}`];
    R.len.forEach((L0, i) => {
      const last = i === R.len.length - 1; const w = R.w * [1, 0.86, 0.72, 0.6][i]; const j = state[R.ids[i]] ?? {}; const prev = i ? state[R.ids[i - 1]] ?? {} : {};
      const L = last ? L0 * (1 - 0.45 * cl(tufts)) : L0; const pen = cl(j.pencil), cup = cl(prev.pencil); const rad = (a * Math.PI) / 180;
      const key = `${ri}-${i}`;
      parts.push(
        <g key={key} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(1)})`}>
          <path d={bone(L, w, last ? 0.35 : pen, cup)} fill={BONE} stroke={EDGE} strokeWidth={0.9} />
          {!last && thin > 0 && <ellipse cx={0} cy={-L + w * 0.8} rx={w * 0.8} ry={w * 0.9} fill={FILM} opacity={0.42 * cl(thin)} />}
          {i > 0 && thin > 0 && <ellipse cx={0} cy={-w * 0.5} rx={w * 0.8} ry={w * 0.7} fill={FILM} opacity={0.42 * cl(thin)} />}
          {!last && cl(j.erosion) > 0 && [-1, 1].map((s) => <circle key={s} cx={s * w * 0.92} cy={-L + w * (s < 0 ? 0.75 : 0.95)} r={w * (0.18 + 0.5 * cl(j.erosion)) * (s < 0 ? 1 : 0.72)} fill={FILM} />)}
          {!last && cl(j.overhang) > 0 && <g><circle cx={-w * 0.95} cy={-L + w * 1.7} r={w * (0.25 + 0.62 * cl(j.overhang))} fill={FILM} /><path d={`M${-w * 0.8},${-L + w * 0.75}q${-w * 0.8 * cl(j.overhang)},${w * 0.1} ${-w * 1.15 * cl(j.overhang)},${w * 0.8}`} fill="none" stroke={EDGE} strokeWidth={1.5} strokeLinecap="round" /></g>}
          {!last && cl(j.gull) > 0 && <path d={`M${-w * 0.55},${-L}Q0,${-L + w * 1.1 * cl(j.gull)} ${w * 0.55},${-L}Z`} fill={FILM} />}
          {!last && Math.max(cl(j.spur), cl(j.gull)) > 0 && [-1, 1].map((s) => <path key={`s${s}`} d={`M${s * w * 0.8},${-L + w * 0.85}q${s * w * 0.9 * Math.max(cl(j.spur), cl(j.gull))},${-w * 0.15} ${s * w * 0.75 * Math.max(cl(j.spur), cl(j.gull))},${-w * 0.85}l${-s * w * 0.6},${w * 0.35}Z`} fill={BONE} stroke={EDGE} strokeWidth={0.7} />)}
          {i > 0 && cl(prev.spur) > 0 && [-1, 1].map((s) => <path key={`b${s}`} d={`M${s * w * 0.95},${-w * 0.7}q${s * w * 0.8 * cl(prev.spur)},${w * 0.2} ${s * w * 0.6 * cl(prev.spur)},${w * 0.75}l${-s * w * 0.5},${-w * 0.2}Z`} fill={BONE} stroke={EDGE} strokeWidth={0.7} />)}
          {i > 0 && cl(prev.erosion) > 0.35 && <circle cx={-w * 0.95} cy={-w * 0.25} r={w * 0.42 * cl(prev.erosion)} fill={FILM} />}
          {!last && cl(j.fluff) > 0 && [-1, 1].flatMap((s) => [0, 1, 2].map((q) => <circle key={`f${s}${q}`} cx={s * w * (0.95 + 0.16 * (q % 2))} cy={-L + w * (1.1 + q * 0.62)} r={w * 0.24 * cl(j.fluff)} fill={BONE} opacity={0.85} />))}
          {last && calcs > 0 && [0, 1, 2].map((q) => <circle key={`c${q}`} cx={(q - 1) * w * 0.85} cy={-L - w * (0.3 + 0.45 * (q % 2))} r={w * 0.36 * cl(calcs)} fill={EDGE} />)}
        </g>);
      const hx = x + Math.sin(rad) * L, hy = y - Math.cos(rad) * L; soft.push(`L${hx.toFixed(1)},${hy.toFixed(1)}`);
      if (last) return;
      const gap = j.fused ? -1.5 : 3.6 * (1 - 0.92 * cl(j.narrow)) - (pen > 0 ? 4 * pen : 0);
      marks.push({ id: R.ids[i], x: hx, y: hy });
      const sw = cl(j.swell); const tp = cl(j.tophus);
      parts.unshift(<g key={`h${key}`}>{sw > 0 && <ellipse cx={hx} cy={hy} rx={w * (1.6 + 1.1 * sw)} ry={w * (1.4 + 0.9 * sw)} fill={SOFT} />}{tp > 0 && <ellipse cx={hx - w * 1.7} cy={hy + w * 0.9} rx={w * (0.7 + 1.2 * tp)} ry={w * (0.8 + 1.4 * tp)} fill="#64707b" />}</g>);
      if (j.fused) parts.push(<rect key={`u${key}`} x={hx - w * 0.72} y={hy - 4.5} width={w * 1.44} height={8} rx={2} fill={BONE} transform={`rotate(${a.toFixed(1)} ${hx.toFixed(1)} ${hy.toFixed(1)})`} />);
      if (cl(j.calc) > 0) parts.push(<path key={`k${key}`} d={`M${-w * 0.8},0H${w * 0.8}`} transform={`translate(${hx.toFixed(1)} ${(hy - 1.6).toFixed(1)}) rotate(${a.toFixed(1)})`} stroke="#ffffff" strokeWidth={1.7} strokeDasharray="2.2 1" opacity={0.5 + 0.5 * cl(j.calc)} />);
      const sl = cl(j.slip, -1, 1) * w * 1.5; const na = a + cl(j.bend, -60, 60); const nr = (na * Math.PI) / 180;
      x = hx + Math.sin(nr) * gap + Math.cos(rad) * sl; y = hy - Math.cos(nr) * gap + Math.sin(rad) * sl; a = na;
    });
    return { parts, soft: soft.join(''), w: R.w };
  });
  const W = state.wrist ?? {}; const wn = cl(W.narrow), we = cl(W.erosion); marks.push({ id: 'wrist', x: 98, y: 279 });
  return (
    <svg viewBox="-16 8 236 312" className={cn('mx-auto h-auto w-full max-w-[300px] rounded-xl', className)} role={onPick ? 'group' : 'img'} aria-label={title}>
      <title>{title}</title>
      <rect x={-16} y={8} width={236} height={312} rx={8} fill={FILM} />
      <g stroke={SOFT} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={0.75}>
        {rays.map((r, i) => <path key={i} d={r.soft} strokeWidth={r.w * 3} />)}
        <path d="M88,232L132,236L128,268L84,268Z" fill={SOFT} strokeWidth={16} /><path d="M97,280V318" strokeWidth={50} />
      </g>
      {cl(W.swell) > 0 && <ellipse cx={99} cy={266} rx={36 + 10 * cl(W.swell)} ry={24} fill={SOFT} />}
      <g fill={BONE} stroke={EDGE} strokeWidth={0.9}>
        <path d="M70,290Q74,281 88,284L104,286Q108,294 103,300L100,322H78L74,302Z" /><path d="M112,290Q119,284 126,290L125,300L123,322H113L111,300Z" />
        {CARPALS.map(([cx, cy, rx, ry, n], i) => <ellipse key={n} cx={cx + (99 - cx) * 0.12 * wn} cy={cy + (i < 3 ? 4 : 0) * wn} rx={rx * (1 + 0.14 * wn)} ry={ry * (1 + 0.1 * wn)} />)}
      </g>
      {thin > 0 && <ellipse cx={99} cy={262} rx={30} ry={20} fill={FILM} opacity={0.32 * cl(thin)} />}
      {we > 0 && <g fill={FILM}><circle cx={126} cy={288} r={1.2 + 4 * we} /><circle cx={73} cy={262} r={1 + 3.2 * we} /><circle cx={90} cy={281} r={1 + 2.6 * we} /><circle cx={116} cy={276} r={1 + 2.8 * we} /></g>}
      {W.fused && <ellipse cx={99} cy={262} rx={29} ry={19} fill={BONE} opacity={0.8} />}
      {cl(W.calc) > 0 && <path d="M108,283L122,280" stroke="#ffffff" strokeWidth={2.6} strokeDasharray="3 1.2" strokeLinecap="round" opacity={0.5 + 0.5 * cl(W.calc)} />}
      {rays.map((r, i) => <g key={i}>{r.parts}</g>)}
      {ring.map((id) => { const m = marks.find((k) => k.id === id); return m ? <circle key={id} cx={m.x} cy={m.y} r={id === 'wrist' ? 26 : 12} fill="none" stroke="#ffd166" strokeWidth={1.6} strokeDasharray="4 3" /> : null; })}
      {onPick && marks.map((m) => <circle key={m.id} cx={m.x} cy={m.y} r={m.id === 'wrist' ? 20 : 10} fill="transparent" role="button" tabIndex={0} aria-label={m.id.toUpperCase()} className="cursor-pointer outline-none focus-visible:stroke-amber-300" onClick={() => onPick(m.id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick(m.id); } }} />)}
    </svg>
  );
}

/** One joint, large: two bone ends with cartilage, lining and fluid. Same numbers as HandFilm. film = true draws it as a film, false as a colored section. */
export function JointFilm({ j = {}, film = true, title, className }: { j?: JointState; film?: boolean; title: string; className?: string }) {
  const n = cl(j.narrow), e = cl(j.erosion), o = cl(j.overhang), s = Math.max(cl(j.spur), cl(j.gull)), g = cl(j.gull), p = cl(j.pencil), sw = cl(j.swell), f = cl(j.fluff), k = cl(j.calc), t = cl(j.tophus);
  const gap = j.fused ? 0 : 20 * (1 - 0.92 * n); const slip = cl(j.slip, -1, 1) * 34; const bg = film ? FILM : 'hsl(var(--muted))'; const bn = film ? BONE : 'hsl(42 45% 82%)', ed = film ? EDGE : 'hsl(38 30% 55%)';
  const w = 44 * (1 - 0.72 * p); const top = 98 - gap / 2, bot = 98 + gap / 2; const hole = film ? FILM : 'hsl(352 55% 62%)';
  return (
    <svg viewBox="0 0 220 196" className={cn('mx-auto h-auto w-full max-w-[340px] rounded-xl', className)} role="img" aria-label={title}>
      <title>{title}</title>
      <rect width={220} height={196} rx={8} fill={bg} />
      <path d={`M${72 - 10 * sw},0Q${66 - 34 * sw},98 ${72 - 10 * sw},196H${148 + 10 * sw}Q${154 + 34 * sw},98 ${148 + 10 * sw},0Z`} fill={film ? SOFT : 'hsl(18 45% 78%)'} opacity={0.8} />
      {!film && <path d={`M${60 - 14 * sw},${84 - 10 * sw}Q${46 - 24 * sw},98 ${60 - 14 * sw},${112 + 10 * sw}L${160 + 14 * sw},${112 + 10 * sw}Q${174 + 24 * sw},98 ${160 + 14 * sw},${84 - 10 * sw}Z`} fill={`hsl(352 ${40 + 30 * sw}% ${70 - 12 * sw}%)`} />}
      {t > 0 && <ellipse cx={48} cy={76} rx={10 + 18 * t} ry={12 + 22 * t} fill={film ? '#64707b' : 'hsl(48 60% 88%)'} />}
      {/* proximal bone above, distal bone below */}
      <g fill={bn} stroke={ed} strokeWidth={1.4}>
        <path d={`M82,0Q84,40 ${110 - w},${top - 22 + 14 * p}Q${110 - w - 2},${top - 2} 110,${top + 14 * p}Q${110 + w + 2},${top - 2} ${110 + w},${top - 22 + 14 * p}Q136,40 138,0Z`} />
        <g transform={`translate(${slip} 0) rotate(${cl(j.bend, -45, 45)} 110 ${bot + 20})`}><path d={`M84,196Q86,150 ${64 - 8 * p},${bot + 16}Q${64 - 8 * p},${bot + 2 - 10 * p} ${70 - 8 * p},${bot + 1 - 12 * p}Q110,${bot + 7 + 20 * p} ${150 + 8 * p},${bot + 1 - 12 * p}Q${156 + 8 * p},${bot + 2 - 10 * p} ${156 + 8 * p},${bot + 16}Q134,150 136,196Z`} />
          {s > 0 && [-1, 1].map((q) => <path key={q} d={`M${110 + q * 44},${bot + 16}l${q * 22 * s},${-6}l${-q * 16 * s},${-9}Z`} />)}</g>
        {s > 0 && [-1, 1].map((q) => <path key={`t${q}`} d={`M${110 + q * 42},${top - 18}l${q * 24 * s},${8}l${-q * 14 * s},${10}Z`} />)}
        {j.fused && <rect x={72} y={80} width={76} height={36} rx={6} stroke="none" />}
      </g>
      {!film && !j.fused && n < 0.97 && <g fill="none" strokeLinecap="round" stroke="hsl(204 60% 82%)" strokeWidth={Math.max(1, 6 * (1 - n))}><path d={`M${112 - w},${top - 3}Q110,${top + 6} ${108 + w},${top - 3}`} /><path d={`M72,${bot + 3}Q110,${bot + 9} 148,${bot + 3}`} transform={`translate(${slip} 0)`} /></g>}
      {g > 0 && <path d={`M86,${top - 2}Q110,${top - 24 * g} 134,${top - 2}Q110,${top + 8} 86,${top - 2}Z`} fill={hole} />}
      {e > 0 && <g fill={hole} stroke={film ? 'none' : ed}><circle cx={68} cy={top - 12} r={4 + 11 * e} /><circle cx={153} cy={top - 14} r={3 + 8 * e} />{e > 0.4 && <circle cx={67} cy={bot + 12} r={9 * e} />}</g>}
      {o > 0 && <g><circle cx={66} cy={top - 34} r={6 + 14 * o} fill={hole} /><path d={`M70,${top - 14}q${-18 * o},${-2} ${-26 * o},${-20}`} fill="none" stroke={ed} strokeWidth={4} strokeLinecap="round" /></g>}
      {f > 0 && [-1, 1].flatMap((q) => [0, 1, 2, 3].map((i) => <circle key={`${q}${i}`} cx={110 + q * (47 + (i % 2) * 6)} cy={top - 26 - i * 9} r={5.5 * f} fill={bn} />))}
      {k > 0 && !j.fused && <path d={`M74,98Q110,${98 + 7} 146,98`} fill="none" stroke={film ? '#ffffff' : 'hsl(204 30% 30%)'} strokeWidth={3} strokeDasharray="6 3" opacity={0.4 + 0.6 * k} />}
    </svg>
  );
}
