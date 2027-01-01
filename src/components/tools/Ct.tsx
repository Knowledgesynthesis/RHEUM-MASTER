/* eslint-disable react-refresh/only-export-components */
import { useEffect, useMemo, useState, type ReactElement, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Pause, Play, RotateCcw, Shuffle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Segmented, Slider, Toggle, Verdict, type Tone } from '@/components/ui/Controls';
import { Trend, Key } from '@/components/care/Trend';
import { Crowd } from '@/components/care/Crowd';
import { Timeline, type Stop } from '@/components/care/Timeline';
import { BodyMap } from '@/components/skin/BodyMap';
import { Hep2 } from '@/components/joint/Hep2';
import { useClock } from '@/lib/useClock';
import { TONES, lesionColor, rng } from '@/lib/skin';
import { cn, ink } from '@/lib/utils';
import { Frame, Stat } from './Frame';
import { Sorter } from './Kit';
import {
  AREAS, COLD_END, COLD_OFF, COLD_ON, CRISIS_DAYS, HIGH, MID, SJ_FLAGS, SSC_GROUP, abCase, cancerTier, ckCase, coldFlow, coldPhase, crisisCase, crisisCreat, fastTrack, jdmDoses, lungCase, mrss, nailCase, nailfold, nhlGroup, organAt, ratio, road, sjCall, sjCase, sjPoints, sjSum, skinKind, sscCase, sscParts, sscPoints, weakCase,
  type CkKind, type HandKind, type LungKind, type Nail, type NailKind, type Organ, type Phase, type RoadIn, type SjCall, type SscGroup, type SscIn, type Tier, type WeakKind,
} from '@/lib/clinical/ct';

const hsl = (h: number, s = 65, l = 50) => `hsl(${h} ${s}% ${l}%)`;
const Go = ({ id, children }: { id: string; children: ReactNode }) => <Link to={`/learn/${id}`} className="font-medium text-primary hover:underline">{children}</Link>;
function Chip({ on, onClick, children, disabled, tone }: { on: boolean; onClick: () => void; children: ReactNode; disabled?: boolean; tone?: 'right' | 'wrong' }) {
  return <button type="button" aria-pressed={on} disabled={disabled} onClick={onClick} className={cn('rounded-xl border px-2.5 py-1.5 text-left text-xs transition sm:text-sm', on ? 'border-primary bg-primary/15 font-semibold' : 'hover:bg-muted', tone === 'right' && 'border-emerald-500 ring-2 ring-emerald-500', tone === 'wrong' && 'border-rose-500 ring-2 ring-rose-500')}>{children}</button>;
}
function Presets<T>({ items, onPick, label = 'Try:' }: { items: { l: string; v: T }[]; onPick: (v: T) => void; label?: string }) {
  return (
    <div className="mb-3 flex flex-wrap items-center gap-1.5 text-xs">
      <span className="text-muted-foreground">{label}</span>
      {items.map((p) => <button key={p.l} type="button" onClick={() => onPick(p.v)} className="rounded-full border px-2.5 py-1 font-medium transition hover:border-primary hover:bg-primary/5">{p.l}</button>)}
    </div>
  );
}
function useQuiz<T extends string>(first = 1) {
  const [seed, setSeed] = useState(first); const [guess, setGuess] = useState<T | null>(null); const [n, setN] = useState(0); const [ok, setOk] = useState(0);
  return { seed, guess, n, ok, answer: (g: T, right: T) => { if (guess) return; setGuess(g); setN((v) => v + 1); if (g === right) setOk((v) => v + 1); }, next: () => { setSeed((s) => s + 1); setGuess(null); } };
}
function Guess<T extends string>({ q, options, right, ask }: { q: ReturnType<typeof useQuiz<T>>; options: { v: T; l: string }[]; right: T; ask: string }) {
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-2 text-sm"><span className="font-medium">{ask}</span><span className="shrink-0 text-xs text-muted-foreground" aria-live="polite">{q.ok} of {q.n} right</span></div>
      <div className="flex flex-wrap gap-1.5">
        {options.map((o) => <Chip key={o.v} on={q.guess === o.v} disabled={!!q.guess} tone={q.guess ? (o.v === right ? 'right' : o.v === q.guess ? 'wrong' : undefined) : undefined} onClick={() => q.answer(o.v, right)}>{o.l}</Chip>)}
      </div>
    </div>
  );
}
const PlayBar = ({ c, label = 'Run' }: { c: ReturnType<typeof useClock>; label?: string }) => (
  <div className="flex flex-wrap gap-2">
    <Button variant="soft" onClick={() => c.setRunning(!c.running)}>{c.running ? <><Pause className="h-4 w-4" /> Pause</> : <><Play className="h-4 w-4" /> {label}</>}</Button>
    <Button variant="outline" onClick={c.reset}><RotateCcw className="h-4 w-4" /> Reset</Button>
  </div>
);
const Next = ({ onClick, children = 'Next patient' }: { onClick: () => void; children?: ReactNode }) => <Button variant="outline" onClick={onClick}><Shuffle className="h-4 w-4" /> {children}</Button>;
const Rows = ({ rows }: { rows: [string, string][] }) => <dl className="space-y-1 text-sm">{rows.map(([a, b]) => <div key={a} className="flex justify-between gap-3 border-b border-dashed pb-1"><dt className="shrink-0 text-muted-foreground">{a}</dt><dd className="text-right font-medium">{b}</dd></div>)}</dl>;
const tap = (f: () => void) => ({ role: 'button', tabIndex: 0, className: 'cursor-pointer outline-none focus-visible:opacity-70', onClick: f, onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } } });

/* ───────────── nailfold drawing ───────────── */
const RED = 'hsl(352 62% 42%)';
function NailPic({ nail, title, ruler = true }: { nail: Nail; title: string; ruler?: boolean }) {
  return (
    <svg viewBox="0 0 360 190" className="h-auto w-full rounded-xl" role="img" aria-label={title}>
      <title>{title}</title>
      <rect width={360} height={190} fill="hsl(22 52% 80%)" /><rect width={360} height={22} fill="hsl(30 30% 90%)" /><path d="M0,22Q180,30 360,22" fill="none" stroke="hsl(20 30% 60%)" strokeWidth={2} />
      <path d="M0,172Q90,166 180,172T360,172" fill="none" stroke="hsl(352 40% 62%)" strokeWidth={5} opacity={0.35} />
      {nail.loops.map((l, i) => {
        const a = l.x - l.gap, b = l.x + l.gap, top = l.top + l.gap, foot = 168; const k = l.lean;
        const col = l.kind === 'giant' ? 'hsl(350 66% 40%)' : RED;
        if (l.kind === 'bushy') {
          const R = rng(l.seed); const tips = Array.from({ length: 5 }, (_, j) => [l.x + (j - 2) * 8 + (R() - 0.5) * 5, l.top + 4 + R() * 20] as const);
          return <g key={i} stroke={RED} strokeWidth={1.8} fill="none" strokeLinecap="round"><path d={`M${l.x - 2},168Q${l.x - 3},130 ${l.x},112`} strokeWidth={2.6} />{tips.map(([x, y], j) => <path key={j} d={`M${l.x},112Q${(l.x + x) / 2 + 3},${(112 + y) / 2 + 8} ${x.toFixed(1)},${y.toFixed(1)}q3,-3 5,2`} />)}</g>;
        }
        const mid = (top + foot) / 2;
        const d = l.kind === 'twist' ? `M${a},${foot}C${a - 7},${mid + 20} ${b + 7},${mid + 8} ${a + k},${mid - 8}S${a + k - 2},${top + 6} ${l.x + k},${l.top}S${b + k + 2},${top + 8} ${b + k},${mid - 8}S${a - 5},${mid + 20} ${b},${foot}` : `M${a},${foot}C${a},${mid} ${a + k},${mid} ${a + k},${top}A${l.gap},${l.gap} 0 0 1 ${b + k},${top}C${b + k},${mid} ${b},${mid} ${b},${foot}`;
        return <path key={i} d={d} fill="none" stroke={col} strokeWidth={l.w} strokeLinecap="round" opacity={0.92} />;
      })}
      {nail.bleeds.map((b, i) => <ellipse key={`b${i}`} cx={b.x} cy={b.y} rx={b.r * 1.5} ry={b.r} fill="hsl(8 70% 24%)" />)}
      {ruler && <g><rect x={91} y={173} width={178} height={16} rx={4} fill="hsl(30 30% 94%)" /><path d="M95,178V184M95,181H265M265,178V184" stroke="hsl(220 20% 20%)" strokeWidth={1.5} fill="none" /><rect x={160} y={174} width={40} height={14} fill="hsl(30 30% 94%)" /><text x={180} y={185} fontSize={11} fontWeight={600} textAnchor="middle" fill="hsl(220 20% 20%)">1 mm</text></g>}
    </svg>
  );
}
const NAIL: Record<NailKind, { l: string; say: string; means: string }> = {
  normal: { l: 'Normal', say: 'Seven or more slim hairpins per millimeter, side by side. One or two are twisted: that is allowed.', means: 'With a negative antinuclear antibody, Raynaud is primary.' },
  early: { l: 'Early', say: 'Two giant loops and a few bleeds. The number is still kept.', means: 'One giant loop is enough. Send the specific antibodies and take a baseline of the lungs and heart.' },
  active: { l: 'Active', say: 'Many giants, many bleeds, and the row has begun to thin out.', means: 'In the Montreal study the diagnosis came close in time to this loss of loops.' },
  late: { l: 'Late', say: 'Wide empty ground. What is left branches like a bush. Giants are few or gone.', means: 'Lost vessels go with ulcers and organ disease.' },
  dm: { l: 'Dermatomyositis', say: 'Giants, bleeds, empty ground and bushy loops all at once.', means: 'In a child with weak legs and a rash on the knuckles this picture supports juvenile dermatomyositis. It can return to normal with treatment.' },
};
type NailCall = 'normal' | 'early' | 'active' | 'late';
function NailTool() {
  const [mode, setMode] = useState<'see' | 'test'>('see'); const [kind, setKind] = useState<NailKind>('early'); const [seed, setSeed] = useState(3); const q = useQuiz<NailCall>(2);
  const right = nailCase(q.seed); const nail = mode === 'see' ? nailfold(seed, kind) : nailfold(q.seed + 50, right); const odd = nail.giants + nail.bushy > 0; const scl = fastTrack(nail.perMm, nail.giants, odd); const show = mode === 'see' || !!q.guess; const k = mode === 'see' ? kind : right;
  return (
    <Frame id="nailfold" title="Read the nailfold" sub="Two millimeters of skin at the base of a nail, drawn fresh each time. Count the loops over the 1 mm bar, look for giants, then name the pattern." src={['ct-fast', 'ct-fast2', 'ct-cap', 'ct-koenig']}>
      <Segmented value={mode} options={[{ v: 'see', l: 'Learn the patterns' }, { v: 'test', l: 'Test yourself' }]} onChange={setMode} />
      <div className="mt-3"><NailPic nail={nail} title={show ? `Nailfold, ${NAIL[k].l} pattern, ${nail.perMm} loops per millimeter` : 'Nailfold to read'} /></div>
      <div className="mt-3 space-y-3">
        {mode === 'see' ? <><Segmented value={kind} options={(Object.keys(NAIL) as NailKind[]).map((v) => ({ v, l: v === 'dm' ? 'Dermato.' : NAIL[v].l }))} onChange={setKind} label="Pattern" /><Next onClick={() => setSeed((s) => s + 1)}>Another finger</Next></>
          : <><Guess q={q} right={right} ask="Which pattern?" options={[{ v: 'normal', l: 'Not a scleroderma pattern' }, { v: 'early', l: 'Early' }, { v: 'active', l: 'Active' }, { v: 'late', l: 'Late' }]} /><Next onClick={q.next}>Next finger</Next></>}
        {show && <>
          <div className="grid grid-cols-3 gap-2"><Stat label="Loops per mm" value={nail.perMm} tone={nail.perMm < 7 ? hsl(352) : hsl(150)} /><Stat label="Giants in 2 mm" value={nail.giants} tone={nail.giants ? hsl(352) : undefined} /><Stat label="Bleeds" value={nail.bleeds.length} /></div>
          <Verdict tone={scl ? (k === 'early' ? 'warn' : 'stop') : 'ok'} title={`${NAIL[k].l}: ${scl ? 'scleroderma pattern' : 'not a scleroderma pattern'}`}><p>{NAIL[k].say}</p><p className="mt-1">{scl ? `Rule: ${nail.giants > 0 ? 'a giant loop (limb over 50 micrometers)' : '3 or fewer per millimeter with odd shapes'}. ` : 'Rule: 7 or more per millimeter and no giant. '}{NAIL[k].means}</p></Verdict>
        </>}
      </div>
    </Frame>
  );
}

/* ───────────── a hand, for color and skin ───────────── */
const DIGIT: { x: number; y: number; len: number; w: number; a: number }[] = [{ x: 46, y: 128, len: 44, w: 17, a: -42 }, { x: 62, y: 86, len: 56, w: 15, a: -8 }, { x: 81, y: 80, len: 63, w: 15, a: -1 }, { x: 100, y: 84, len: 57, w: 14.5, a: 6 }, { x: 117, y: 94, len: 44, w: 13, a: 15 }];
function Hand({ tone, tips, title, puff = 0, tight = 0, mark }: { tone: number; tips?: string[]; title: string; puff?: number; tight?: number; mark?: 'ulcer' | 'pits' }) {
  const t = TONES[tone];
  return (
    <svg viewBox="0 0 170 210" className="mx-auto h-auto w-full max-w-[220px]" role="img" aria-label={title}>
      <title>{title}</title>
      <path d="M52,90Q82,74 124,94Q134,128 120,168L116,206H62L58,168Q40,142 52,90Z" fill={t.base} stroke={t.line} strokeWidth={1.2} />
      {DIGIT.map((d, i) => { const w = d.w * (1 + 0.32 * puff - 0.2 * tight); return (
        <g key={i} transform={`translate(${d.x} ${d.y}) rotate(${d.a})`}>
          <rect x={-w / 2} y={-d.len} width={w} height={d.len + 12} rx={w / 2} fill={t.base} stroke={t.line} strokeWidth={1.2} />
          {tips && tips[i] !== 'none' && <rect x={-w / 2 + 0.6} y={-d.len + 0.6} width={w - 1.2} height={d.len * 0.62} rx={w / 2 - 0.6} fill={tips[i]} />}
          <rect x={-w * 0.27} y={-d.len + 2.5} width={w * 0.54} height={9} rx={3.4} fill={tips && tips[i] !== 'none' ? tips[i] : lesionColor(tone, 'pale', 0.7)} stroke={t.line} strokeWidth={0.7} />
          {tight > 0 && <path d={`M${-w * 0.18},${-d.len * 0.72}V${-d.len * 0.15}`} stroke="hsl(0 0% 100% / .55)" strokeWidth={2.6} strokeLinecap="round" />}
          {!tight && !puff && <path d={`M${-w * 0.3},${-d.len * 0.45}h${w * 0.6}M${-w * 0.3},${-d.len * 0.08}h${w * 0.6}`} stroke={t.line} strokeWidth={0.8} />}
          {mark === 'ulcer' && (i === 1 || i === 2) && <ellipse cx={w * 0.2} cy={-d.len + 15} rx={3.2} ry={3.6} fill={t.hues.black} stroke={t.hues.red} strokeWidth={1.6} />}
          {mark === 'pits' && i > 0 && <circle cx={-w * 0.12} cy={-d.len + 14} r={1.7} fill={t.line} />}
        </g>); })}
    </svg>
  );
}

const PHASE: Record<Phase, { l: string; why: string }> = {
  usual: { l: 'Usual color', why: 'Warm skin, artery open.' },
  cool: { l: 'Cool, same color', why: 'The artery narrows to save heat. This is what healthy fingers do.' },
  white: { l: 'White', why: 'The artery is shut. No blood, no color. On dark skin this looks ashen or gray.' },
  blue: { l: 'Blue', why: 'A trickle of blood stands still and gives up its oxygen.' },
  red: { l: 'Red', why: 'The artery reopens wide. Throbbing and tingling belong to this phase.' },
};
function ColdTool() {
  const [kind, setKind] = useState<HandKind>('primary'); const [drug, setDrug] = useState(false); const [gloves, setGloves] = useState(false); const [tone, setTone] = useState(3); const c = useClock({ rate: 2.5, max: COLD_END }); const t = c.t;
  const f = coldFlow(kind, drug, gloves, t), ph = coldPhase(kind, drug, gloves, t); const line = useMemo(() => Array.from({ length: 91 }, (_, i) => [i / 2, coldFlow(kind, drug, gloves, i / 2) * 100] as [number, number]), [kind, drug, gloves]);
  const col = ph === 'usual' || ph === 'cool' ? 'none' : lesionColor(tone, ph === 'white' ? (tone > 2 ? 'gray' : 'white') : ph, ph === 'white' ? (tone > 2 ? 0.55 : 0.95) : ph === 'blue' ? 0.62 : 0.5);
  const back = line.find(([m, v]) => m > COLD_OFF && v > (kind === 'ssc' ? 45 : 75))?.[0]; const shut = line.some(([, v]) => v < 12);
  const wall = kind === 'ssc' ? 23 : 9; const lumen = 30 * Math.sqrt(Math.min(1.5, f)) * (kind === 'ssc' ? 0.75 : 1); const r = Math.max(1.5, lumen);
  return (
    <Frame id="cold-hand" title="Ten minutes of cold" sub="Play it and watch the finger artery and the skin together. A teaching model: the 15 to 20 minute recovery of primary Raynaud sets its pace." src={['ct-ccjm', 'ct-msd', 'ct-ccb2']}>
      <Segmented value={kind} options={[{ v: 'healthy', l: 'Healthy' }, { v: 'primary', l: 'Primary Raynaud' }, { v: 'ssc', l: 'Systemic sclerosis' }]} onChange={setKind} />
      <div className="mt-3 grid grid-cols-2 items-center gap-2">
        <Hand tone={tone} title={`Hand at minute ${t.toFixed(0)}: ${PHASE[ph].l}`} tips={DIGIT.map((_, i) => (i === 0 && kind !== 'ssc' ? 'none' : col))} tight={kind === 'ssc' ? 0.6 : 0} />
        <svg viewBox="0 0 170 190" className="h-auto w-full" role="img" aria-label="Finger artery in cross-section"><title>{`Finger artery, flow ${Math.round(f * 100)} percent`}</title>
          <circle cx={85} cy={88} r={Math.min(72, r + wall + 9)} fill="hsl(18 45% 62%)" /><circle cx={85} cy={88} r={Math.min(66, r + wall)} fill={kind === 'ssc' ? 'hsl(44 40% 76%)' : 'hsl(12 50% 74%)'} /><circle cx={85} cy={88} r={r} fill={ph === 'blue' ? 'hsl(262 42% 42%)' : 'hsl(354 70% 46%)'} />
          <text x={85} y={178} textAnchor="middle" fontSize={12} fill="currentColor">{kind === 'ssc' ? 'wall thick with scar' : 'muscle wall normal'}</text></svg>
      </div>
      <div className="mt-2 space-y-3">
        <Verdict tone={ph === 'white' || ph === 'blue' ? 'warn' : ph === 'red' ? 'info' : 'ok'} title={`Minute ${t.toFixed(0)}, ${t < COLD_ON ? 'warm room' : t < COLD_OFF ? 'in the cold' : 'back indoors'}: ${PHASE[ph].l}`}>{PHASE[ph].why}</Verdict>
        <PlayBar c={c} label="Go outside" />
        <Slider label="Minute" value={Math.round(t * 2) / 2} min={0} max={COLD_END} step={0.5} unit=" minutes" onChange={(v) => { c.setRunning(false); c.setT(v); }} />
        <Trend h={170} x={[0, COLD_END]} y={[0, 160]} xLabel="Minutes" yLabel="Flow in the finger, % of warm healthy" title="Finger blood flow through cold and rewarming" now={t} series={[{ name: 'flow', pts: line, hue: 352 }]} marks={[{ t: COLD_ON, label: 'cold', hue: 204 }, { t: COLD_OFF, label: 'indoors', hue: 28 }]} yTicks={[0, 50, 100, 150]} />
        <div className="grid gap-2 sm:grid-cols-2"><Toggle label="Calcium channel blocker" hint="relaxes the muscle wall" on={drug} onChange={setDrug} /><Toggle label="Warm coat, hat and mittens" on={gloves} onChange={setGloves} /></div>
        <Slider label="Skin tone in the drawing" value={tone + 1} min={1} max={6} onChange={(v) => setTone(v - 1)} />
        <p className="text-sm" aria-live="polite">{gloves ? 'Warmth of the whole body stops the spasm before it starts. That is why it comes before any tablet.' : kind === 'healthy' ? 'The healthy artery narrows but never shuts.' : `${shut ? 'The artery shuts' : 'The artery narrows but stays open'}${back ? ` and flow is back about ${Math.round(back - COLD_OFF)} minutes after going indoors` : ' and flow is not back by the end of the run'}. ${kind === 'ssc' ? 'Here a scarred wall leaves little room: small spasms close it, and the tip can ulcer.' : 'The wall itself is normal, so nothing is damaged.'}${drug ? ' The drug softens attacks: trials found about 2 to 3 fewer a week, not an end to them.' : ''}`}</p>
      </div>
    </Frame>
  );
}

/* ───────────── the road ───────────── */
function RoadTool() {
  const [x, setX] = useState<RoadIn>({ ana: true, ab: true, cap: false, puffy: false }); const r = road(x); const set = (p: Partial<RoadIn>) => setX((o) => ({ ...o, ...p }));
  const cell = (ab: boolean, cap: boolean) => road({ ana: ab || x.ana, ab, cap, puffy: x.puffy });
  return (
    <Frame id="raynaud-road" title="Where does this Raynaud lead?" sub="Tap a square: the nailfold runs across, the antibody down. The number is how many of 100 people with Raynaud develop systemic sclerosis." src={['ct-koenig', 'ct-valentini', 'ct-vedoss']}>
      <Presets<RoadIn> label="Patient:" items={[{ l: 'Girl, 14, all normal', v: { ana: false, ab: false, cap: false, puffy: false } }, { l: 'ANA found by chance', v: { ana: true, ab: false, cap: false, puffy: false } }, { l: 'Centromere only', v: { ana: true, ab: true, cap: false, puffy: false } }, { l: 'Both signs', v: { ana: true, ab: true, cap: true, puffy: false } }]} onPick={setX} />
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <svg viewBox="0 0 360 232" className="h-auto w-full" role="group" aria-label="Antibody against nailfold">
            <title>Antibody against nailfold</title>
            <text x={140} y={14} fontSize={12} textAnchor="middle" fill="currentColor">nailfold normal</text><text x={280} y={14} fontSize={12} textAnchor="middle" fill="currentColor">nailfold abnormal</text>
            {[false, true].map((ab, j) => <g key={`r${j}`}><text x={4} y={68 + j * 106} fontSize={12} fill="currentColor">{ab ? 'specific' : 'no specific'}</text><text x={4} y={83 + j * 106} fontSize={12} fill="currentColor">antibody</text>
              {[false, true].map((cap, i) => { const v = cell(ab, cap); const on = x.ab === ab && x.cap === cap; const hue = v.n >= 70 ? 352 : v.n >= 31 ? 32 : 150; return (
                <g key={`c${i}`} {...tap(() => set({ ab, cap, ana: ab || x.ana }))} aria-pressed={on} aria-label={`${ab ? 'Antibody' : 'No antibody'}, nailfold ${cap ? 'abnormal' : 'normal'}: ${v.n} of 100`}>
                  <rect x={74 + i * 140} y={22 + j * 106} width={132} height={98} rx={12} fill={`hsl(${hue} 65% 50% / ${on ? 0.45 : 0.16})`} stroke={on ? 'hsl(var(--foreground))' : hsl(hue)} strokeWidth={on ? 2.5 : 1} />
                  <text x={140 + i * 140} y={72 + j * 106} fontSize={30} fontWeight={700} textAnchor="middle" fill="currentColor">{v.n === 0 ? '≈ 0' : v.n}</text><text x={140 + i * 140} y={94 + j * 106} fontSize={11} textAnchor="middle" fill="currentColor">{v.n === 0 ? 'ruled out' : 'of 100 by 5 years'}</text></g>); })}
            </g>)}
          </svg>
          <div className="mt-3 grid gap-2"><Toggle label="Antinuclear antibody positive" on={x.ana} onChange={(ana) => set({ ana, ab: ana && x.ab })} /><Toggle label="Puffy fingers" hint="rings no longer fit, all day" on={x.puffy} onChange={(puffy) => set({ puffy })} /></div>
        </div>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <div><Hep2 pattern={x.ab ? 'centromere' : x.ana ? 'fine' : 'none'} title={x.ab ? 'Centromere pattern' : x.ana ? 'Fine speckled pattern' : 'Negative test'} /><p className="text-center text-xs text-muted-foreground">{x.ab ? 'centromere' : x.ana ? 'speckled, no specific antibody' : 'negative'}</p></div>
            <div className="self-center"><NailPic nail={nailfold(4, x.cap ? 'early' : 'normal')} ruler={false} title={x.cap ? 'Nailfold with giant loops' : 'Normal nailfold'} /><p className="text-center text-xs text-muted-foreground">{x.cap ? 'giant loops' : 'even hairpins'}</p></div>
          </div>
          <Crowd title={`${r.n} of 100 develop systemic sclerosis`} groups={[{ count: r.n, label: `develop it ${r.when}`, hue: r.n >= 70 ? 352 : 32 }]} />
          <Verdict tone={r.tone} title={r.n === 0 ? 'Practically ruled out' : `${r.n} of 100 ${r.when}`}>{r.note} <span className="opacity-80">(Source: {r.from})</span></Verdict>
        </div>
      </div>
      <div className="mt-4"><Trend h={180} x={[0, 15]} y={[0, 100]} xLabel="Years since the first attack" yLabel="% with systemic sclerosis" title="Progress of people with at least one sign" xTicks={[0, 5, 10, 15]} series={[{ name: 'at least one sign', pts: [[0, 0], [5, 47], [10, 69], [15, 79]], hue: 352, dots: true }]} /><p className="text-xs text-muted-foreground">People with Raynaud and at least one of the two signs, Montreal: 47, 69 and 79% at 5, 10 and 15 years. VEDOSS counted five years from the clinic visit, and fewer than half were followed that long.</p></div>
    </Frame>
  );
}

/* ───────────── antibody and organ timeline ───────────── */
const ORGAN: { id: Organ; l: string; hue: number }[] = [{ id: 'lung', l: 'lung scarring', hue: 204 }, { id: 'ph', l: 'lung artery pressure', hue: 275 }, { id: 'kidney', l: 'renal crisis', hue: 352 }, { id: 'heart', l: 'heart disease', hue: 32 }];
const GROUPS = Object.keys(SSC_GROUP) as SscGroup[];
function OrganFig({ v, kind }: { v: Record<Organ, number>; kind: 'limited' | 'diffuse' | 'either' }) {
  const o = (p: number) => 0.14 + 0.86 * Math.min(1, Math.sqrt(p / 85)); const skin = 'hsl(178 50% 45%)';
  const lab = (x: number, y: number, a: 'start' | 'end', t: string) => <text x={x} y={y} fontSize={11} textAnchor={a} fill="currentColor">{t}</text>;
  const num = (x: number, y: number, a: 'start' | 'end', p: number) => <text x={x} y={y + 15} fontSize={14} fontWeight={700} textAnchor={a} fill="currentColor">{p < 1 && p > 0 ? 'under 1%' : `${Math.round(p)}%`}</text>;
  return (
    <svg viewBox="0 0 360 250" className="h-auto w-full" role="img" aria-label="Organs, darker where more people are affected">
      <title>Organs, darker where more people are affected</title>
      <g stroke="currentColor" strokeOpacity={0.35} strokeWidth={1.2}>
        <ellipse cx={180} cy={26} rx={19} ry={23} fill={skin} fillOpacity={0.28} /><rect x={134} y={54} width={92} height={150} rx={22} fill={skin} fillOpacity={kind === 'diffuse' ? 0.34 : 0.05} />
        {[-1, 1].map((s) => <g key={s}><rect x={180 + s * 59 - 9} y={60} width={18} height={68} rx={9} fill={skin} fillOpacity={kind === 'diffuse' ? 0.34 : 0.05} /><rect x={180 + s * 59 - 8} y={126} width={16} height={62} rx={8} fill={skin} fillOpacity={0.34} /><rect x={180 + s * 59 - 9} y={188} width={18} height={24} rx={7} fill={skin} fillOpacity={0.6} /></g>)}
      </g>
      <path d="M172,72Q150,70 146,104Q142,132 152,134Q170,132 174,120Z" fill={hsl(204)} fillOpacity={o(v.lung)} stroke={hsl(204)} /><path d="M190,72Q212,70 215,104Q218,132 208,134Q196,130 194,112Z" fill={hsl(204)} fillOpacity={o(v.lung)} stroke={hsl(204)} />
      <path d="M182,106V84M182,84Q172,80 160,90M182,84Q192,80 204,90" fill="none" stroke={hsl(275)} strokeOpacity={o(v.ph * 2.6)} strokeWidth={5} strokeLinecap="round" />
      <path d="M182,106Q198,104 198,120Q194,138 182,142Q170,132 172,116Z" fill={hsl(32)} fillOpacity={o(v.heart * 3)} stroke={hsl(32)} />
      {[-1, 1].map((s) => <ellipse key={s} cx={180 + s * 20} cy={170} rx={9} ry={14} fill={hsl(352)} fillOpacity={o(v.kidney * 2.4)} stroke={hsl(352)} />)}
      <g stroke="currentColor" strokeOpacity={0.4} fill="none"><path d="M88,86H148M272,78H196M272,126H198M88,166H152" /></g>
      {lab(84, 78, 'end', 'lung scarring')}{num(84, 78, 'end', v.lung)}{lab(276, 66, 'start', 'lung artery')}{num(276, 66, 'start', v.ph)}{lab(276, 120, 'start', 'heart')}{num(276, 120, 'start', v.heart)}{lab(84, 160, 'end', 'renal crisis')}{num(84, 160, 'end', v.kidney)}
      <text x={180} y={236} fontSize={11.5} textAnchor="middle" fill="currentColor">{kind === 'limited' ? 'skin: hands, forearms, face' : kind === 'diffuse' ? 'skin: also upper arms, thighs or trunk' : 'skin: limited or diffuse'}</text>
    </svg>
  );
}
type AbCall = 'aca' | 'scl' | 'rnap' | 'u3';
function AntibodyTool() {
  const [mode, setMode] = useState<'see' | 'test'>('see'); const [g, setG] = useState<SscGroup>('rnap'); const q = useQuiz<AbCall>(3); const c = useClock({ rate: 1.6, max: 20 }); const { setT } = c; useEffect(() => setT(5), [setT]);
  const cur = mode === 'see' ? g : abCase(q.seed); const G = SSC_GROUP[cur]; const t = c.t; const v = Object.fromEntries((['lung', 'ph', 'kidney', 'heart', 'alive'] as Organ[]).map((o) => [o, organAt(cur, o, t)])) as Record<Organ, number>;
  const right: AbCall = cur === 'aca' ? 'aca' : cur === 'rnap' ? 'rnap' : cur === 'u3' ? 'u3' : 'scl'; const show = mode === 'see' || !!q.guess;
  const top = [...ORGAN].sort((a, b) => organAt(cur, b.id, 10) - organAt(cur, a.id, 10))[0];
  return (
    <Frame id="ssc-antibody" title="The antibody writes the timeline" sub="Organ trouble over 20 years in a London cohort. Pick an antibody, press play, and see what comes first." src={['ct-nihty', 'ct-sscab']}>
      <Segmented value={mode} options={[{ v: 'see', l: 'Pick an antibody' }, { v: 'test', l: 'Guess the antibody' }]} onChange={setMode} />
      <div className="mt-3">{mode === 'see' ? <div className="flex flex-wrap gap-1.5">{GROUPS.map((k) => <Chip key={k} on={g === k} onClick={() => setG(k)}>{SSC_GROUP[k].name}</Chip>)}</div>
        : <Guess q={q} right={right} ask="Whose organs are these?" options={[{ v: 'aca', l: 'Centromere' }, { v: 'scl', l: 'Scl-70' }, { v: 'rnap', l: 'RNA polymerase III' }, { v: 'u3', l: 'U3-RNP' }]} />}</div>
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div><OrganFig v={v} kind={show ? G.skin : 'either'} /></div>
        <div className="space-y-3">
          <Trend x={[0, 20]} y={[0, 100]} xLabel="Years of disease" yLabel="% of people affected" title={`Organ disease over 20 years${show ? `, ${G.name}` : ''}`} now={t} xTicks={[0, 5, 10, 15, 20]} series={ORGAN.map((o) => ({ name: o.l, hue: o.hue, pts: [0, 5, 10, 15, 20].map((y) => [y, organAt(cur, o.id, y)] as [number, number]) }))} />
          <Key items={ORGAN.map((o) => ({ label: o.l, hue: o.hue }))} />
          <PlayBar c={c} label="Play 20 years" />
          <Slider label="Year" value={Math.round(t * 2) / 2} min={0} max={20} step={0.5} unit=" years" onChange={(y) => { c.setRunning(false); c.setT(y); }} />
        </div>
      </div>
      <div className="mt-3">{show ? <Verdict tone={mode === 'test' ? (q.guess === right ? 'ok' : 'warn') : 'info'} title={`${G.name}: watch the ${top.id === 'lung' ? 'lung tissue' : top.id === 'ph' ? 'lung arteries' : top.id === 'kidney' ? 'kidney' : 'heart'} first`}><p>{G.say}</p><p className="mt-1">Alive at year {t.toFixed(0)}: {Math.round(v.alive)} of 100. Straight lines join the published years 5, 10, 15 and 20{cur === 'scl-d' ? '; year 20 for lung scarring was not printed, so the line stays level' : ''}.</p></Verdict> : <p className="text-sm text-muted-foreground">Look at which line jumps in the first five years, and which one climbs slowly.</p>}</div>
      {mode === 'test' && <div className="mt-3"><Next onClick={() => { q.next(); c.reset(); }} /></div>}
    </Frame>
  );
}

/* ───────────── skin score ───────────── */
const AREA_BOX: Record<string, [number, number, number, number, number]> = (() => {
  const o: Record<string, [number, number, number, number, number]> = { face: [155, 6, 50, 46, 22], chest: [136, 60, 88, 48, 12], abdomen: [140, 110, 80, 48, 10] };
  ([['upper arm', 42, 62, 24, 50], ['forearm', 46, 114, 22, 46], ['hand', 46, 162, 24, 24], ['fingers', 46, 188, 26, 24], ['thigh', -1, 162, 34, 54], ['lower leg', -1, 218, 30, 46], ['foot', -1, 266, 36, 18]] as [string, number, number, number, number][]).forEach(([n, dx, y, w, h]) => {
    (['r', 'l'] as const).forEach((s) => { const k = s === 'r' ? -1 : 1; const cx = dx < 0 ? 180 + k * 21 : 180 + k * (44 + dx * 0.5); o[`${n}-${s}`] = [cx - w / 2, y, w, h, 8]; });
  });
  return o;
})();
const areaName = (a: string) => a.replace('-r', ', right').replace('-l', ', left');
const GRADE = ['normal', 'mild: folds easily', 'moderate: hard to fold', 'severe: cannot be folded'];
const fill = (bases: string[], v: number) => Object.fromEntries(AREAS.filter((a) => bases.some((b) => a.startsWith(b))).map((a) => [a, v]));
const SKINS: { l: string; v: Record<string, number> }[] = [
  { l: 'Limited', v: { ...fill(['fingers'], 2), ...fill(['hand'], 1), face: 1 } },
  { l: 'Diffuse, year 1', v: { ...fill(['fingers', 'hand'], 3), ...fill(['forearm'], 2), ...fill(['upper arm', 'chest', 'face'], 1), ...fill(['lower leg', 'foot'], 1) } },
  { l: 'Child, 12, diffuse', v: { ...fill(['fingers'], 3), ...fill(['hand', 'forearm'], 2), ...fill(['upper arm'], 1), face: 1 } },
  { l: 'Soft skin', v: {} },
];
function SkinTool() {
  const [m, setM] = useState<Record<string, number>>(SKINS[1].v); const [was, setWas] = useState<number | null>(null); const [last, setLast] = useState('fingers-r'); const s = mrss(m), k = skinKind(m); const d = was === null ? 0 : s - was;
  const bump = (a: string) => { setM((o) => ({ ...o, [a]: ((o[a] ?? 0) + 1) % 4 })); setLast(a); };
  return (
    <Frame id="skin-score" title="Pinch 17 places" sub="Tap an area to raise it from 0 to 3, and once more to clear it. The sum is the modified Rodnan skin score." src={['ct-mrss', 'ct-focus', 'ct-desires']}>
      <Presets label="Patient:" items={SKINS} onPick={(v) => { setM(v); setWas(null); }} />
      <div className="grid gap-4 md:grid-cols-2">
        <svg viewBox="80 0 200 290" className="mx-auto h-auto w-full max-w-[300px]" role="group" aria-label="Body with 17 skin areas">
          <title>Body with 17 skin areas</title>
          {AREAS.map((a) => { const [x, y, w, h, r] = AREA_BOX[a]; const v = m[a] ?? 0; return <g key={a} {...tap(() => bump(a))} aria-label={`${areaName(a)}: ${v}, ${GRADE[v]}`}><rect x={x} y={y} width={w} height={h} rx={r} fill={v ? `hsl(178 ${40 + v * 15}% ${62 - v * 11}%)` : 'hsl(var(--muted))'} stroke={a === last ? 'hsl(var(--primary))' : 'currentColor'} strokeOpacity={a === last ? 1 : 0.35} strokeWidth={a === last ? 2.2 : 1} /><text x={x + w / 2} y={y + h / 2 + 4} fontSize={11.5} fontWeight={700} textAnchor="middle" fill={v ? ink(178, 40 + v * 15, 62 - v * 11) : 'currentColor'}>{v}</text></g>; })}
          <text x={84} y={14} fontSize={10} fill="currentColor">right</text><text x={276} y={14} fontSize={10} textAnchor="end" fill="currentColor">left</text>
        </svg>
        <div className="space-y-3">
          <p className="text-sm" aria-live="polite"><b className="capitalize">{areaName(last)}</b>: {m[last] ?? 0}, {GRADE[m[last] ?? 0]}</p>
          <div className="grid grid-cols-2 gap-2"><Stat label="Skin score (of 51)" value={s} /><Stat label="Since last visit" value={was === null ? 'not set' : d > 0 ? `+${d}` : d} tone={d >= 4 ? hsl(352) : d <= -4 ? hsl(150) : undefined} /></div>
          <Verdict tone={k === 'diffuse' ? 'warn' : k === 'limited' ? 'info' : 'ok'} title={k === 'diffuse' ? 'Diffuse cutaneous' : k === 'limited' ? 'Limited cutaneous' : 'No thick skin'}>{k === 'diffuse' ? 'Skin above the elbows or knees, or on the trunk, is thick. In the first 4 years: home blood pressure, no prednisone at 15 mg or more.' : k === 'limited' ? 'Only areas below elbows and knees, and the face. The antibody still decides the lungs.' : 'Systemic sclerosis without thick skin exists: antibody, nailfold and organs decide.'}</Verdict>
          <Button variant="outline" onClick={() => setWas(s)}>Keep {s} as the last visit, then tap the new findings</Button>
          {was !== null && <p className="text-sm" aria-live="polite">{Math.abs(d) >= 4 ? `A change of ${Math.abs(d)} is ${d > 0 ? 'worsening' : 'softening'} you can trust: 4 or more is usually real.` : `A change of ${Math.abs(d)} can be chance or another examiner's fingers. Same examiner each time helps.`}</p>}
          <p className="text-xs text-muted-foreground">Skin often softens by itself after the early years: in one trial the placebo group fell by 4.4 points in 48 weeks.</p>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 2013 points ───────────── */
const SSCQ: { l: string; v: SscIn }[] = [
  { l: 'Puffy hands', v: { mcp: false, fingers: 1, tips: 0, tel: true, nail: true, lung: false, ray: true, ab: true } },
  { l: 'Thick past the knuckles', v: { mcp: true, fingers: 2, tips: 1, tel: false, nail: true, lung: false, ray: true, ab: false } },
  { l: 'Raynaud alone', v: { mcp: false, fingers: 0, tips: 0, tel: false, nail: false, lung: false, ray: true, ab: false } },
];
const PNAME: Record<string, [string, number]> = { mcp: ['past the knuckles', 178], fingers: ['fingers', 190], tips: ['fingertips', 20], tel: ['red spots', 350], nail: ['nailfold', 300], lung: ['lung', 215], ray: ['Raynaud', 245], ab: ['antibody', 45] };
function SscPointsTool() {
  const [mode, setMode] = useState<'build' | 'test'>('build'); const [own, setOwn] = useState<SscIn>(SSCQ[0].v); const q = useQuiz<'yes' | 'no'>(5); const pt = sscCase(q.seed); const x = mode === 'build' ? own : pt.x; const set = (p: Partial<SscIn>) => setOwn((o) => ({ ...o, ...p }));
  const parts = sscParts(x), sum = sscPoints(x); const right = sum >= 9 ? 'yes' : 'no'; const show = mode === 'build' || !!q.guess; let at = 0;
  return (
    <Frame id="ssc-points" title="Nine points" sub="Build a patient, or sort new ones. Thick skin past the knuckles wins alone. Everyone else has to collect." src={['ct-crit']}>
      <Segmented value={mode} options={[{ v: 'build', l: 'Build' }, { v: 'test', l: 'New patients' }]} onChange={setMode} />
      {mode === 'build' && <div className="mt-3"><Presets items={SSCQ} onPick={setOwn} /></div>}
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div><Hand tone={2} title="Hand with the chosen findings" puff={x.fingers === 1 && !x.mcp ? 1 : 0} tight={x.fingers === 2 || x.mcp ? 1 : 0} mark={x.tips === 1 ? 'ulcer' : x.tips === 2 ? 'pits' : undefined} /><p className="text-center text-xs text-muted-foreground">{x.mcp ? 'thick, shiny skin past the knuckles' : x.fingers === 2 ? 'thick, tapered fingers' : x.fingers === 1 ? 'puffy fingers' : 'soft fingers'}{x.tips === 1 ? ', ulcers' : x.tips === 2 ? ', pitted scars' : ''}</p></div>
        {mode === 'build' ? <div className="space-y-2">
          <Segmented label="Fingers" value={String(x.fingers) as '0' | '1' | '2'} options={[{ v: '0', l: 'Soft' }, { v: '1', l: 'Puffy' }, { v: '2', l: 'Thick' }]} onChange={(v) => set({ fingers: Number(v) as 0 | 1 | 2 })} />
          <Segmented label="Fingertips" value={String(x.tips) as '0' | '1' | '2'} options={[{ v: '0', l: 'Whole' }, { v: '1', l: 'Ulcer' }, { v: '2', l: 'Pitted scar' }]} onChange={(v) => set({ tips: Number(v) as 0 | 1 | 2 })} />
          <div className="flex flex-wrap gap-1.5">{([['mcp', 'Thick past the knuckles'], ['ray', 'Raynaud'], ['ab', 'Specific antibody'], ['nail', 'Abnormal nailfold'], ['tel', 'Telangiectasia'], ['lung', 'Lung fibrosis or artery pressure']] as [keyof SscIn, string][]).map(([k, l]) => <Chip key={k} on={!!x[k]} onClick={() => set({ [k]: !x[k] })}>{l}</Chip>)}</div>
        </div> : <div className="space-y-3"><p className="text-sm font-medium">{pt.who}</p><Rows rows={[['Raynaud', x.ray ? 'yes' : 'no'], ['Specific antibody', x.ab ? 'positive' : 'negative'], ['Nailfold', x.nail ? 'giant loops' : 'normal'], ['Face and lips', x.tel ? 'red spots that blanch' : 'clear'], ['Lung CT and echo', x.lung ? 'fibrosis' : 'normal']]} /><Guess q={q} right={right} ask="Nine or more?" options={[{ v: 'yes', l: 'Yes, classified' }, { v: 'no', l: 'No, fewer than 9' }]} /><Next onClick={q.next} /></div>}
      </div>
      {show && <><svg viewBox="0 0 360 64" className="mt-3 h-auto w-full" role="img" aria-label={`${sum} points`}><title>{`${sum} points, 9 needed`}</title>
        <rect x={6} y={26} width={348} height={22} rx={5} fill="hsl(var(--muted))" />{Object.entries(parts).map(([k, v]) => { if (!v) return null; const s = at; at += v; const a = 6 + Math.min(18, s) * (348 / 18), b = 6 + Math.min(18, at) * (348 / 18); return <rect key={k} x={a} y={26} width={Math.max(0, b - a - 1)} height={22} rx={3} fill={hsl(PNAME[k][1])} />; })}
        <path d="M180,16V56" stroke="currentColor" strokeWidth={2} strokeDasharray="4 3" /><text x={184} y={20} fontSize={11} fill="currentColor">9 = classified</text><text x={6} y={20} fontSize={14} fontWeight={700} fill="currentColor">{`${sum} points`}</text></svg>
        <div className="mb-2 flex flex-wrap gap-x-3 gap-y-1 text-xs">{Object.entries(parts).filter(([, v]) => v).map(([k, v]) => <span key={k} className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm" style={{ background: hsl(PNAME[k][1]) }} />{PNAME[k][0]} {v}</span>)}</div>
        <Verdict tone={sum >= 9 ? 'stop' : sum >= 6 ? 'warn' : 'info'} title={sum >= 9 ? 'Classified as systemic sclerosis' : `${9 - sum} short of 9`}>{sum >= 9 ? 'Next: lung CT and function tests, echo, NT-proBNP, creatinine, urine, blood pressure at home. Count only the higher score for fingers and for fingertips.' : x.ab || x.nail ? 'Not classified, but an antibody or an abnormal nailfold with Raynaud is the early stage. Take the baseline and follow every year.' : 'These points are for grouping people in studies. Look again if new signs appear.'}</Verdict></>}
    </Frame>
  );
}

/* ───────────── lung watch ───────────── */
function LungTool() {
  const q = useQuiz<LungKind>(2); const p = useMemo(() => lungCase(q.seed), [q.seed]); const [yr, setYr] = useState(6); const y = Math.min(6, yr); const f = p.fvc[y][1], d = p.dlco[y][1], k = ratio(f, d);
  const say: Record<LungKind, [string, string]> = {
    ild: ['Scarring: both lines fall together', 'The lungs shrink, so FVC and DLCO drop side by side and the ratio stays near 1.3 to 1.6. Next: high-resolution CT, then mycophenolate; tocilizumab in early diffuse disease with raised CRP; nintedanib to slow the loss.'],
    ph: ['Vessels: DLCO falls alone', 'FVC holds while DLCO sinks, so the ratio passes 1.6. Next: echo and NT-proBNP now, and a right heart catheter to prove it. Early treatment uses two drugs from the start.'],
    steady: ['Steady: nothing beyond test noise', 'Small ups and downs are noise. Keep the yearly round: lung function, echo, ECG and NT-proBNP.'],
  };
  return (
    <Frame id="lung-watch" title="Two lines, two diseases" sub="Each new patient brings six years of breathing tests. Is the tissue scarring, or are the vessels closing?" src={['ct-phscreen', 'ct-detect', 'ct-ers', 'ct-acrtx']}>
      <p className="text-sm font-medium">{p.who}. Antibody: {p.ab}. {p.breath.charAt(0).toUpperCase() + p.breath.slice(1)}.</p>
      <div className="mt-2 grid gap-4 md:grid-cols-2">
        <div><Trend x={[0, 6]} y={[20, 120]} xLabel="Years since the diagnosis" yLabel="% of predicted" title="FVC and DLCO over the years" xTicks={[0, 1, 2, 3, 4, 5, 6]} yTicks={[20, 40, 60, 80, 100, 120]} series={[{ name: 'FVC', pts: p.fvc.slice(0, y + 1), hue: 204, dots: true }, { name: 'DLCO', pts: p.dlco.slice(0, y + 1), hue: 275, dots: true }, { name: 'DLCO flag', pts: [[0, 60], [6, 60]], hue: 0, dash: true, faint: true }]} /><Key items={[{ label: 'FVC', hue: 204 }, { label: 'DLCO', hue: 275 }, { label: 'flag: DLCO 60%', hue: 0, dash: true }]} />
          <div className="mt-2"><Slider label="Years of tests shown" value={yr} min={0} max={6} unit=" years" onChange={setYr} hint="Go back: how early could you have called it?" /></div></div>
        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-2"><Stat label="FVC" value={`${f}%`} /><Stat label="DLCO" value={`${d}%`} tone={d < 60 ? hsl(352) : undefined} /><Stat label="FVC ÷ DLCO" value={k.toFixed(2)} tone={k > 1.6 ? hsl(352) : undefined} /></div>
          <Guess q={q} right={p.kind} ask="What is going on?" options={[{ v: 'ild', l: 'Scarring: lung CT' }, { v: 'ph', l: 'Vessels: echo, then catheter' }, { v: 'steady', l: 'Steady: same checks next year' }]} />
          {q.guess && <><Rows rows={[['NT-proBNP', `${p.bnp} pg/mL${p.bnp > 125 ? ' (high)' : ''}`], ['Tricuspid jet', `${p.trv} m/s${p.trv > 2.8 ? ' (flag: over 2.8)' : ''}`], ['Lung CT', p.kind === 'ild' ? 'net-like scarring at the bases' : 'clear']]} /><Verdict tone={q.guess === p.kind ? 'ok' : 'warn'} title={say[p.kind][0]}>{say[p.kind][1]}</Verdict></>}
          <Next onClick={() => { q.next(); setYr(6); }} />
        </div>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Generated patients. Scarring and vessel disease can meet in one person: then DLCO falls faster than FVC and both tests are due. Everyone needs one lung CT at diagnosis, whatever the numbers say.</p>
    </Frame>
  );
}

/* ───────────── renal crisis ───────────── */
function CrisisTool() {
  const [seed, setSeed] = useState(1); const [day, setDay] = useState(2); const [sent, setSent] = useState(false); const [n, setN] = useState(0); const [ok, setOk] = useState(0);
  const p = useMemo(() => crisisCase(seed), [seed]); const sick = p.kind === 'crisis' || p.kind === 'low'; const end = day >= CRISIS_DAYS - 1; const over = sent || end; const late = Math.max(0, day - p.onset); const today = p.days[day]; const mx = Math.max(...p.days.map((v) => v.sys)) + 12;
  const good = sent ? sick && day >= p.onset && late <= 1 : !sick;
  const finish = (win: boolean) => { setN((v) => v + 1); if (win) setOk((v) => v + 1); };
  const go = () => { if (over) return; const d = day + 1; setDay(d); if (d >= CRISIS_DAYS - 1) finish(!sick); };
  const send = () => { if (over) return; setSent(true); finish(sick && day >= p.onset && late <= 1); };
  const title = sent ? (!sick ? 'Sent in: blood tests are normal' : day < p.onset ? 'Sent in before anything happened' : late <= 1 ? 'Caught within a day' : `Sent in ${late} days late`) : sick ? 'Nobody called the hospital' : 'Right to keep watching';
  const why = !sick ? (p.kind === 'spike' ? 'One high reading after hard work that settles with ten minutes of rest is not a crisis. Repeat it seated, twice, before you act. A reading that stays up is different.' : 'Readings stayed in the usual range for this person. The log did its job.') : `Usual pressure was ${p.usual[0]}/${p.usual[1]}. ${p.kind === 'low' ? 'The readings never looked dramatic, but the climb from this person\'s own usual was: about 1 in 10 crises come with a pressure in the normal range.' : 'The climb stayed, with new symptoms.'} In hospital: creatinine, blood count and smear, urine, and an ACE inhibitor started at once.`;
  return (
    <Frame id="renal-crisis-alert" title="The home log" sub="Two weeks of home readings arrive one by one. Send the patient in when it is time, and not before. Creatinine after a delay is a teaching estimate." src={['ct-src', 'ct-eular']}>
      <div className="mb-2 flex items-baseline justify-between gap-2 text-sm"><span className="font-medium">{p.who}: {p.risk}</span><span className="shrink-0 text-xs text-muted-foreground" aria-live="polite">{ok} of {n} right</span></div>
      <div className="grid gap-4 md:grid-cols-2">
        <div><Trend h={210} x={[1, CRISIS_DAYS]} y={[40, Math.max(150, Math.ceil(mx / 10) * 10)]} xLabel="Day" yLabel="Home blood pressure, mm Hg" title="Home blood pressure log" xTicks={[1, 4, 7, 10, 14]} band={{ lo: p.usual[0] - 9, hi: p.usual[0] + 9, label: 'usual for this person' }} series={[{ name: 'systolic', pts: p.days.slice(0, day + 1).map((v, i) => [i + 1, v.sys]), hue: 352, dots: true }, { name: 'diastolic', pts: p.days.slice(0, day + 1).map((v, i) => [i + 1, v.dia]), hue: 215, dots: true }]} /><Key items={[{ label: 'upper number', hue: 352 }, { label: 'lower number', hue: 215 }]} /></div>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2"><Stat label={`Day ${day + 1}`} value={`${today.sys}/${today.dia}`} tone={today.sys > p.usual[0] + 20 ? hsl(352) : undefined} /><Stat label="Usual" value={`${p.usual[0]}/${p.usual[1]}`} /></div>
          <p className="rounded-xl border p-2.5 text-sm" aria-live="polite">"{today.note}"</p>
          <div className="flex flex-wrap gap-2"><Button variant="soft" disabled={over} onClick={go}>Next day</Button><Button disabled={over} onClick={send}>Hospital now</Button></div>
          {over && <><Verdict tone={good ? 'ok' : sick && !(sent && day < p.onset) ? 'stop' : 'warn'} title={title}>{why}</Verdict>
            {sick && day >= p.onset && <div className="grid grid-cols-3 gap-2"><Stat label="Creatinine, mg/dL" value={crisisCreat(late + 0.6)} tone={hsl(352)} /><Stat label="Platelets" value={`${Math.max(52, 165 - late * 22)}k`} /><Stat label="Days lost" value={late} /></div>}
            <p className="text-sm text-muted-foreground">One year after a renal crisis 76 of 100 people were alive with an ACE inhibitor and 15 of 100 without. Giving one beforehand as protection went with worse outcomes.</p></>}
          <Next onClick={() => { setSeed((s) => s + 1); setDay(2); setSent(false); }} />
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── dryness tests ───────────── */
function DryPic({ strip, cup, stain, seed }: { strip: number; cup: number; stain: number; seed: number }) {
  const dots = useMemo(() => { const R = rng(seed * 11 + 3); return Array.from({ length: 48 }, () => { const a = R() * Math.PI * 2, r = Math.sqrt(R()); return [180 + Math.cos(a) * r * 44, 96 + Math.sin(a) * r * 17 + 6] as const; }); }, [seed]);
  const wet = Math.min(32, strip) * 4, lv = Math.min(6.5, cup) * 15;
  return (
    <svg viewBox="0 0 360 212" className="h-auto w-full" role="img" aria-label="Tear strip, stained eye and saliva cup">
      <title>Tear strip, stained eye and saliva cup</title>
      <g fontSize={11} fill="currentColor"><text x={46} y={14} textAnchor="middle">tear strip</text><text x={180} y={14} textAnchor="middle">eye stain</text><text x={306} y={14} textAnchor="middle">saliva cup</text></g>
      <path d="M30,30a8,8 0 0 1 8,-8h6a8,8 0 0 1 8,8V190H30Z" fill="hsl(48 40% 94%)" stroke="currentColor" strokeOpacity={0.5} /><rect x={30.5} y={36} width={21} height={wet} fill="hsl(204 70% 62%)" opacity={0.75} />
      {[0, 5, 10, 15, 20, 25, 30].map((m) => <g key={m}><path d={`M52,${36 + m * 4}h6`} stroke="currentColor" strokeWidth={1.2} /><text x={61} y={40 + m * 4} fontSize={10.5} fill="currentColor">{m === 30 ? '30 mm' : m}</text></g>)}
      <path d="M24,56H56" stroke={hsl(352)} strokeWidth={2} />
      <path d="M118,96Q180,50 242,96Q180,140 118,96Z" fill="hsl(40 30% 95%)" stroke="currentColor" strokeWidth={1.5} /><circle cx={180} cy={95} r={21} fill="hsl(28 45% 38%)" /><circle cx={180} cy={95} r={9} fill="hsl(20 30% 10%)" />
      {dots.slice(0, Math.round(stain * 4)).map(([x, y], i) => <circle key={i} cx={x.toFixed(1)} cy={y.toFixed(1)} r={2} fill="hsl(75 85% 45%)" stroke="hsl(85 70% 25%)" strokeWidth={0.5} />)}
      <text x={180} y={158} fontSize={11} textAnchor="middle" fill="currentColor">{`staining score ${stain} of 12`}</text><text x={180} y={173} fontSize={10.5} textAnchor="middle" className="text-muted-foreground" fill="currentColor">abnormal: 5 or more</text>
      <path d={`M${272 + (150 - lv) * 0.02},${180 - lv}H${336 - (150 - lv) * 0.02}L332,180H280Z`} fill="hsl(200 60% 78%)" /><path d="M268,60L279,182H333L344,60" fill="none" stroke="currentColor" strokeWidth={2} />
      {[1, 2, 3, 4, 5, 6].map((m) => <g key={m}><path d={`M276,${180 - m * 15}h10`} stroke="currentColor" strokeOpacity={0.7} /><text x={290} y={184 - m * 15} fontSize={10.5} fill={m * 15 <= lv ? 'hsl(200 60% 12%)' : 'currentColor'}>{m === 6 ? '6 mL' : m}</text></g>)}
      <path d="M270,157.500H342" stroke={hsl(352)} strokeWidth={1.6} strokeDasharray="4 3" /><text x={306} y={197} fontSize={10.5} textAnchor="middle" fill="currentColor">after 15 minutes</text>
      <text x={41} y={204} fontSize={10.5} textAnchor="middle" fill="currentColor">5 minutes</text>
    </svg>
  );
}
function DryTool() {
  const q = useQuiz<SjCall>(3); const p = useMemo(() => sjCase(q.seed), [q.seed]); const right = sjCall(p), pts = sjPoints(p), sum = sjSum(p);
  const say: Record<SjCall, [string, string]> = {
    yes: [`${sum} points: classified`, 'Four or more with an antibody or a biopsy. Next: blood count, C3, C4, IgG, protein electrophoresis, rheumatoid factor, electrolytes, urine, and a feel of the parotids.'],
    biopsy: [`${sum} ${sum === 1 ? 'point' : 'points'}: a lip biopsy decides`, sum + 3 >= 4 ? 'Dry by measurement, but anti-Ro is negative. A focus score of 1 or more adds 3 points and reaches 4.' : 'A biopsy could add 3 points.'],
    no: [`${sum} ${sum === 1 ? 'point' : 'points'}: not classified`, p.focus !== null ? 'The biopsy is below a focus score of 1 and there is no anti-Ro, so 4 points are out of reach. Look for other causes of dryness.' : 'Tears, saliva and eye surface are in the normal range and anti-Ro is negative. Look for other causes.'],
    first: [p.stop ? 'The criteria do not apply' : 'Stop: the test is not valid yet', p.stop ? `${p.stop.charAt(0).toUpperCase() + p.stop.slice(1)} dries glands by itself and is on the exclusion list.` : `Taking ${p.drug}. This kind of medicine blocks tears and saliva. Measure again after a drug-free interval agreed with the prescriber.`],
  };
  return (
    <Frame id="dry-tests" title="Strip, stain and cup" sub="Read three tests on a new patient each time, then decide. Red lines are the cut-offs: 5 mm in 5 minutes, and 1.5 mL in 15 minutes." src={['ct-sjcrit']}>
      <p className="text-sm font-medium">{p.who}. Dry eyes and mouth for over three months.</p>
      <div className="mt-2 grid gap-4 md:grid-cols-2">
        <DryPic strip={p.strip} cup={p.cup} stain={p.stain} seed={q.seed} />
        <div className="space-y-3">
          <Rows rows={[['Anti-Ro', p.ro ? 'positive' : 'negative'], ['Lip biopsy', p.focus === null ? 'not done' : `focus score ${p.focus}`], ['Medicines', p.drug || 'none that dry'], ['History', p.stop || 'nothing that excludes']]} />
          <Guess q={q} right={right} ask="Your call" options={[{ v: 'yes', l: 'Classified: 4 or more' }, { v: 'biopsy', l: 'Lip biopsy next' }, { v: 'no', l: 'Not Sjogren by these tests' }, { v: 'first', l: 'Something else comes first' }]} />
          {q.guess && <><div className="grid grid-cols-5 gap-1 text-center text-xs">{([['strip', pts.strip, `${p.strip} mm`], ['cup', pts.cup, `${p.cup} mL`], ['stain', pts.stain, `${p.stain}`], ['anti-Ro', pts.ro, p.ro ? 'pos' : 'neg'], ['biopsy', pts.focus, p.focus === null ? 'none' : `${p.focus}`]] as [string, number, string][]).map(([l, v, r]) => <div key={l} className={cn('rounded-lg border p-1', v > 0 && 'border-primary bg-primary/10')}><div className="text-base font-bold">{v}</div><div>{l}</div><div className="text-muted-foreground">{r}</div></div>)}</div><Verdict tone={q.guess === right ? 'ok' : 'warn'} title={say[right][0]}>{say[right][1]}</Verdict></>}
          <Next onClick={q.next} />
        </div>
      </div>
    </Frame>
  );
}
const DryCauses = () => (
  <Sorter id="dry-causes" title="Why is it dry?" sub="Sort each clue. Most dry mouths come from the medicine cabinet." src={['ct-sjcrit', 'ct-sjrev']}
    buckets={[{ id: 'drug', label: 'A medicine dries', hue: 32, hint: 'change it first' }, { id: 'rule', label: 'Another disease, criteria do not apply', hue: 352 }, { id: 'sjo', label: 'Points to Sjogren disease', hue: 190 }, { id: 'other', label: 'Everyday cause', hue: 262 }]}
    items={[
      { text: 'Diphenhydramine for sleep, every night', bucket: 'drug', why: 'An antihistamine that blocks acetylcholine: less tears and less saliva.' },
      { text: 'Parotids big on both sides, IgG high, anti-Ro positive', bucket: 'sjo', why: 'Gland swelling with the antibody is the core of the disease.' },
      { text: 'Radiation to the neck three years ago', bucket: 'rule', why: 'Radiation destroys salivary tissue and is on the exclusion list.' },
      { text: 'Oxybutynin for a busy bladder', bucket: 'drug', why: 'It blocks the same receptors that make spit.' },
      { text: 'Hepatitis C, virus detectable in blood', bucket: 'rule', why: 'It inflames the glands in the same way. Treat it, then look again.' },
      { text: 'Ten hours at a screen under an air vent', bucket: 'other', why: 'Fewer blinks and dry air. Breaks, a humidifier and drops help.' },
      { text: 'Third parotid swelling in a 7-year-old with sore knees', bucket: 'sjo', why: 'In children this is how it starts. Dry eyes may come years later or never.' },
      { text: 'Amitriptyline 25 mg at night for migraine', bucket: 'drug', why: 'Tricyclics dry even at low dose.' },
      { text: 'Big glands, high IgG4 on biopsy, anti-Ro negative', bucket: 'rule', why: 'IgG4 disease mimics it, is often in men, and answers quickly to steroid.' },
      { text: 'Burning feet, purpura on the shins and a low C4', bucket: 'sjo', why: 'Nerves and small vessels are part of the disease, and low C4 is a warning sign for lymphoma.' },
      { text: 'Sleeps with an open mouth, dry only on waking', bucket: 'other', why: 'Dryness that is gone by breakfast is mouth breathing.' },
    ]} />
);

/* ───────────── lymphoma flags ───────────── */
const FLAG: Record<(typeof SJ_FLAGS)[number], { l: string; say: string }> = {
  gland: { l: 'Parotid stays big', say: 'Feel in front of and below the ear. Hard, growing or one-sided for over 2 months: biopsy.' },
  nodes: { l: 'Big lymph nodes', say: 'Neck, armpits, groins at each visit.' },
  raynaud: { l: 'Raynaud', say: 'A sign of wider disease.' },
  ro: { l: 'Anti-Ro or anti-La', say: 'Marks B cells that are switched on.' },
  rf: { l: 'Rheumatoid factor', say: 'The B cells of MALT lymphoma often make it.' },
  band: { l: 'Monoclonal protein', say: 'One clone is already growing.' },
  c4: { l: 'Low C4', say: 'Used up by immune complexes, often with cryoglobulins and purpura.' },
};
function LymphTool() {
  const [on, setOn] = useState<Record<string, boolean>>({ ro: true, rf: true }); const [last, setLast] = useState<(typeof SJ_FLAGS)[number]>('ro'); const n = SJ_FLAGS.filter((k) => on[k]).length; const p = nhlGroup(n);
  const flip = (k: (typeof SJ_FLAGS)[number]) => { setOn((o) => ({ ...o, [k]: !o[k] })); setLast(k); }; const c = (k: string, h = 352) => (on[k] ? hsl(h) : 'hsl(var(--muted))');
  const tube = (x: number, k: (typeof SJ_FLAGS)[number], t: string) => <g key={k} {...tap(() => flip(k))} aria-pressed={!!on[k]} aria-label={FLAG[k].l}><rect x={x - 18} y={36} width={48} height={120} fill="transparent" /><path d={`M${x},44V112a6,6 0 0 0 12,0V44Z`} fill={c(k, k === 'band' ? 275 : k === 'c4' ? 204 : 32)} stroke="currentColor" strokeWidth={1.2} /><rect x={x - 2} y={38} width={16} height={9} rx={2} fill="currentColor" opacity={0.6} /><text x={x + 6} y={134} fontSize={11} textAnchor="middle" fill="currentColor">{t}</text><text x={x + 6} y={148} fontSize={12} fontWeight={700} textAnchor="middle" fill="currentColor">{on[k] ? 'yes' : 'no'}</text></g>;
  return (
    <Frame id="lymphoma-flags" title="Seven flags" sub="Tap what is present at diagnosis. The share with lymphoma jumps at the third flag." src={['ct-sjnhl', 'ct-sjrev']}>
      <Presets label="Patient:" items={[{ l: 'Dry, anti-Ro only', v: { ro: true } }, { l: 'Three flags', v: { ro: true, rf: true, c4: true } }, { l: 'Lump in the cheek', v: { gland: true, ro: true, rf: true, c4: true, band: true } }]} onPick={(v: Record<string, boolean>) => setOn(v)} />
      <div className="grid gap-4 md:grid-cols-2">
        <svg viewBox="0 0 360 190" className="h-auto w-full" role="group" aria-label="Seven warning signs"><title>Seven warning signs</title>
          <path d="M44,150Q52,140 52,118L108,118Q108,140 116,150L150,176H10Z" fill="hsl(var(--muted))" stroke="currentColor" strokeOpacity={0.4} /><ellipse cx={80} cy={70} rx={38} ry={50} fill="hsl(var(--muted))" stroke="currentColor" strokeOpacity={0.4} />
          <g {...tap(() => flip('gland'))} aria-pressed={!!on.gland} aria-label={FLAG.gland.l}>{[-1, 1].map((s) => <ellipse key={s} cx={80 + s * 35} cy={88} rx={on.gland ? 14 : 9} ry={on.gland ? 21 : 14} fill={c('gland')} stroke={hsl(352)} strokeWidth={1.6} />)}</g>
          <g {...tap(() => flip('nodes'))} aria-pressed={!!on.nodes} aria-label={FLAG.nodes.l}>{[[56, 132], [64, 142], [104, 132], [96, 142]].map(([x, y]) => <circle key={`${x}`} cx={x} cy={y} r={on.nodes ? 6.5 : 4.5} fill={c('nodes', 275)} stroke={hsl(275)} strokeWidth={1.4} />)}</g>
          <text x={80} y={12} fontSize={11} textAnchor="middle" fill="currentColor">tap parotids, nodes</text>
          <g {...tap(() => flip('raynaud'))} aria-pressed={!!on.raynaud} aria-label={FLAG.raynaud.l}><rect x={130} y={34} width={52} height={120} fill="transparent" />{[0, 1, 2, 3].map((i) => <g key={i}><rect x={136 + i * 11} y={54 - [0, 7, 5, -4][i]} width={9} height={50} rx={4.5} fill="hsl(24 45% 70%)" /><rect x={136 + i * 11} y={54 - [0, 7, 5, -4][i]} width={9} height={22} rx={4.5} fill={on.raynaud ? 'hsl(210 40% 92%)' : 'hsl(24 45% 70%)'} stroke="currentColor" strokeOpacity={0.5} strokeWidth={0.8} /></g>)}<rect x={136} y={88} width={42} height={30} rx={8} fill="hsl(24 45% 70%)" /><text x={157} y={134} fontSize={11} textAnchor="middle" fill="currentColor">Raynaud</text><text x={157} y={148} fontSize={12} fontWeight={700} textAnchor="middle" fill="currentColor">{on.raynaud ? 'yes' : 'no'}</text></g>
          {tube(204, 'ro', 'Ro, La')}{tube(246, 'rf', 'RF')}{tube(286, 'band', 'clone')}{tube(328, 'c4', 'low C4')}
        </svg>
        <div className="space-y-3">
          <p className="text-sm" aria-live="polite"><b>{FLAG[last].l}</b>: {FLAG[last].say}</p>
          <div className="flex gap-1">{SJ_FLAGS.map((k, i) => <div key={k} className="h-3 flex-1 rounded" style={{ background: i < n ? (n <= 2 ? hsl(150) : hsl(352)) : 'hsl(var(--muted))' }} />)}</div>
          <div className="grid grid-cols-2 gap-2"><Stat label="Flags" value={`${n} of 7`} /><Stat label="Had lymphoma in the study" value={`${p}%`} tone={n > 2 ? hsl(352) : hsl(150)} /></div>
          <Verdict tone={on.gland && n >= 3 ? 'stop' : n >= 3 ? 'warn' : 'ok'} title={on.gland && n >= 3 ? 'Ultrasound and biopsy of the gland now' : n >= 3 ? 'Higher-risk group: examine every 6 months' : 'Lower-risk group: examine every year'}>{n === 7 ? 'All seven were present in very few people, all of whom had lymphoma. ' : ''}{on.gland ? 'Never give a steroid "to see if it shrinks" before the biopsy. ' : ''}Teach the person to feel in front of the ears and along the neck once a month.</Verdict>
        </div>
      </div>
      <p className="mt-3 text-xs text-muted-foreground">The study compared 381 people without lymphoma and 92 with it, picked on purpose, so its shares are higher than one person's risk: over a lifetime 5 to 10 of 100 people with Sjogren disease get a lymphoma. Visit intervals are common practice.</p>
    </Frame>
  );
}

/* ───────────── myositis antibodies on a body ───────────── */
interface Myo { l: string; skin: Record<string, number>; muscle: number; lung: number; lungT: string; cancer: number; cancerT: string; joint: number; throat: number; ck: string; say: string; kid: string }
const face = { cheeks: 0.6, forehead: 0.8 }, hands = { handB: 0.9 };
const MYO: Record<string, Myo> = {
  mi2: { l: 'Mi-2', skin: { ...face, chest: 0.8, upperBack: 0.8, ...hands, elbow: 0.7 }, muscle: 0.75, lung: 0.1, lungT: 'rare', cancer: 0.3, cancerT: 'middle-risk sign', joint: 0.2, throat: 0.2, ck: 'high', say: 'The textbook rash with real weakness, and it answers well to treatment.', kid: 'Found in 4 to 10% of children with the disease.' },
  tif: { l: 'TIF1-gamma', skin: { ...face, scalp: 0.6, chest: 1, upperBack: 1, armB: 0.7, thighB: 0.5, ...hands }, muscle: 0.5, lung: 0.18, lungT: 'about 18%', cancer: 0.9, cancerT: 'about 41% of adults', joint: 0.2, throat: 0.5, ck: 'normal to high', say: 'Wide red or violet rash, and the strongest cancer link in adults. Two high-risk signs already: full search now.', kid: 'The commonest antibody in children (16 to 35%). No cancer link: no cancer search.' },
  nxp: { l: 'NXP2', skin: { ...face, ...hands, elbow: 0.8, knee: 0.6, forearmF: 0.5 }, muscle: 0.9, lung: 0.1, lungT: 'rare', cancer: 0.6, cancerT: 'high-risk sign', joint: 0.2, throat: 0.85, ck: 'high', say: 'Swollen, painful, weak limbs, trouble swallowing, calcium lumps. A high-risk sign for cancer in adults.', kid: 'In 15 to 25% of children. Watch for calcium lumps at elbows, knees and buttocks.' },
  mda5: { l: 'MDA5', skin: { ...face, palm: 1, ...hands, elbow: 1, knee: 0.5 }, muscle: 0.12, lung: 0.95, lungT: '42 to 100%', cancer: 0.2, cancerT: 'middle-risk sign', joint: 0.6, throat: 0.2, ck: 'normal', say: 'Ulcers, painful palm bumps, sore joints, hardly any weakness. The lung can fail within weeks: hospital, pulse steroid and two or three drugs from day one.', kid: 'About 7% of children in the US and UK, about 30 to 40% in Japan. Lung CT at once.' },
  sae: { l: 'SAE', skin: { ...face, chest: 0.9, upperBack: 0.9, ...hands, thighF: 0.5 }, muscle: 0.3, lung: 0.42, lungT: '42% (small group)', cancer: 0.45, cancerT: '21% (small group)', joint: 0.2, throat: 0.6, ck: 'normal at first', say: 'Skin first, muscle and swallowing months later.', kid: 'Very rare in children.' },
  jo1: { l: 'Jo-1', skin: { palm: 0.8, ...hands }, muscle: 0.82, lung: 0.82, lungT: '82%', cancer: 0.06, cancerT: 'low-risk sign', joint: 0.71, throat: 0.3, ck: 'high', say: 'Lung, muscle, joints, cracked finger sides in 47%. The antinuclear antibody is often negative: it glows in the cytoplasm.', kid: 'Rare in children, mostly teenagers.' },
  pl12: { l: 'PL-12', skin: { palm: 0.7 }, muscle: 0.51, lung: 0.83, lungT: '83%', cancer: 0.06, cancerT: 'low-risk sign', joint: 0.42, throat: 0.2, ck: 'normal or high', say: 'Lung disease first, muscle in only half. Easily filed as lung scarring without a cause.', kid: 'Rare in children.' },
  hmg: { l: 'HMGCR', skin: {}, muscle: 1, lung: 0.06, lungT: 'rare', cancer: 0.3, cancerT: 'middle-risk sign', joint: 0, throat: 0.4, ck: 'about 10,000 U/L', say: 'Muscle fibers die without much inflammation, often after a statin, and go on dying when it is stopped.', kid: 'Occurs in children who never took a statin and can look like a muscular dystrophy.' },
};
type MyoK = keyof typeof MYO;
const MYK = Object.keys(MYO) as MyoK[];
function MyoOrgans({ m, child }: { m: Myo; child: boolean }) {
  const ca = child ? 0.02 : m.cancer; const o = (v: number) => 0.08 + 0.92 * v;
  const bar = (i: number, l: string, v: number, h: number, t: string) => <g key={l}><text x={150} y={22 + i * 42} fontSize={12} fontWeight={600} fill="currentColor">{l}</text><text x={352} y={22 + i * 42} fontSize={11} textAnchor="end" fill="currentColor">{t}</text><rect x={150} y={28 + i * 42} width={202} height={9} rx={4.5} fill="hsl(var(--muted))" /><rect x={150} y={28 + i * 42} width={Math.max(4, 202 * v)} height={9} rx={4.5} fill={hsl(h)} /></g>;
  return (
    <svg viewBox="0 0 360 222" className="h-auto w-full" role="img" aria-label={`Organs hit with ${m.l}`}><title>{`Organs hit with ${m.l}`}</title>
      <ellipse cx={70} cy={24} rx={16} ry={19} fill="hsl(var(--muted))" stroke="currentColor" strokeOpacity={0.4} /><path d="M62,42H78V54Q108,56 112,70V128Q108,136 102,128V150H38V128Q32,136 28,128V70Q32,56 62,54Z" fill="hsl(var(--muted))" stroke="currentColor" strokeOpacity={0.4} /><path d="M40,150H68V214H46ZM72,150H100L94,214H72Z" fill="hsl(var(--muted))" stroke="currentColor" strokeOpacity={0.4} />
      <path d="M70,32V62" stroke={hsl(32)} strokeWidth={6} strokeLinecap="round" opacity={o(m.throat)} /><path d="M64,68Q46,68 44,94Q43,112 50,112Q62,110 65,100Z" fill={hsl(204)} opacity={o(m.lung)} /><path d="M76,68Q94,68 96,94Q97,112 90,112Q78,110 75,100Z" fill={hsl(204)} opacity={o(m.lung)} />
      {[[34, 66], [106, 66]].map(([x, y]) => <ellipse key={x} cx={x} cy={y + 12} rx={6} ry={15} fill={hsl(352)} opacity={o(m.muscle)} />)}{[54, 86].map((x) => <ellipse key={x} cx={x} cy={172} rx={9} ry={20} fill={hsl(352)} opacity={o(m.muscle)} />)}{[57, 83].map((x) => <circle key={`j${x}`} cx={x} cy={203} r={6} fill={hsl(150)} opacity={o(m.joint)} />)}
      <path d="M64,120h12l-4,8 4,8h-12l4,-8Z" fill={hsl(275)} opacity={o(ca)} />
      {bar(0, 'Muscle', m.muscle, 352, `CK ${m.ck}`)}{bar(1, 'Lung', m.lung, 204, m.lungT)}{bar(2, 'Cancer', ca, 275, child ? 'no link in children' : m.cancerT)}{bar(3, 'Swallowing', m.throat, 32, m.throat > 0.7 ? 'often' : m.throat > 0.35 ? 'sometimes' : 'seldom')}{bar(4, 'Joints', m.joint, 150, m.joint >= 0.7 ? 'about 71%' : m.joint > 0.5 ? 'often' : m.joint > 0.4 ? '42%' : 'seldom')}
    </svg>
  );
}
function MyoTool() {
  const [mode, setMode] = useState<'see' | 'test'>('see'); const [k, setK] = useState<MyoK>('mda5'); const [child, setChild] = useState(false); const q = useQuiz<string>(4);
  const pool = MYK.filter((a) => a !== 'pl12' && a !== 'sae'); const right = pool[Math.floor(rng(q.seed * 43 + 2)() * pool.length)]; const cur = mode === 'see' ? k : right; const m = MYO[cur]; const show = mode === 'see' || !!q.guess; const kid = mode === 'see' && child;
  return (
    <Frame id="antibody-body" title="One antibody, one body" sub="Skin on the left, organs on the right. Pick an antibody and see what lights up, or guess it from the body." src={['ct-dmab', 'ct-dmab2', 'ct-asys', 'ct-imacs', 'ct-statin', 'ct-jdmrev']}>
      <Segmented value={mode} options={[{ v: 'see', l: 'Pick an antibody' }, { v: 'test', l: 'Guess the antibody' }]} onChange={setMode} />
      <div className="mt-3">{mode === 'see' ? <div className="flex flex-wrap gap-1.5">{MYK.map((a) => <Chip key={a} on={k === a} onClick={() => setK(a)}>{MYO[a].l}</Chip>)}</div> : <Guess q={q} right={right} ask="Which antibody?" options={pool.map((a) => ({ v: a, l: MYO[a].l }))} />}</div>
      <div className="mt-3 grid items-center gap-4 md:grid-cols-2">
        <div><BodyMap marks={m.skin} age={kid ? 'child' : 'adult'} hue="violet" title={`Skin signs${show ? ` with ${m.l}` : ''}`} className="max-w-[260px]" /><p className="text-center text-xs text-muted-foreground">{Object.keys(m.skin).length ? 'darker: more often affected' : 'skin clear'}</p></div>
        <MyoOrgans m={show ? m : { ...m, l: 'this antibody' }} child={kid} />
      </div>
      <div className="mt-3 space-y-3">
        {mode === 'see' && <Toggle label="Show it in a child" on={child} onChange={setChild} />}
        {show ? <Verdict tone={cur === 'mda5' ? 'stop' : mode === 'test' ? (q.guess === right ? 'ok' : 'warn') : 'info'} title={m.l}><p>{m.say}</p><p className="mt-1"><b>Children:</b> {m.kid}</p></Verdict> : <p className="text-sm text-muted-foreground">Ask: is there weakness? Is the lung hit? Where does the rash sit?</p>}
        {mode === 'test' && <Next onClick={q.next} />}
        <p className="text-xs text-muted-foreground">Numbers printed on the bars come from cohorts. Bars with a word instead of a number, and the skin shading, are drawn from descriptions.</p>
      </div>
    </Frame>
  );
}

/* ───────────── weak or stiff ───────────── */
function WeakPic({ arm, rise, fist, t }: { arm: number; rise: number; fist: number; t: number }) {
  const e = Math.min(1, t / 2); const s = e * e * (3 - 2 * e); const tr = t > 1 ? Math.sin(t * 22) * 1.5 * (1 - Math.min(arm, 1)) : 0;
  const up = s * (arm > 0.8 ? 1 : arm * 0.9); const A = (80 - up * 158) * Math.PI / 180; const ax = 60 + 42 * Math.cos(A), ay = 72 + 42 * Math.sin(A) + tr;
  const r = s * (rise > 0.8 ? 1 : rise * 0.75); const hx = 176 + r * 20, hy = 138 - r * 30; const kx = 208, ky = 138 - r * 2;
  const c = s * fist; const done = t >= 2; const col = (v: number) => (!done ? 'currentColor' : v > 0.8 ? hsl(150) : hsl(352));
  const line = { stroke: 'currentColor', strokeWidth: 6, strokeLinecap: 'round' as const, fill: 'none' };
  return (
    <svg viewBox="0 0 360 206" className="h-auto w-full" role="img" aria-label="Three strength tests: arm raise, chair rise, fist"><title>Three strength tests: arm raise, chair rise, fist</title>
      <g fontSize={11.5} textAnchor="middle" fill="currentColor"><text x={60} y={14}>arms up</text><text x={186} y={14}>rise, no hands</text><text x={306} y={14}>make a fist</text><text x={60} y={202}>{!done ? '' : arm > 0.8 ? 'full' : 'stops short'}</text><text x={186} y={202}>{!done ? 'press the button' : rise > 0.8 ? 'stands' : 'falls back'}</text><text x={306} y={202}>{!done ? '' : fist > 0.8 ? 'tight' : 'tips stay out'}</text></g>
      <circle cx={60} cy={48} r={12} fill="currentColor" opacity={0.75} /><path d="M60,64V124M60,124L48,180M60,124L72,180" {...line} /><path d={`M60,72L${ax.toFixed(1)},${ay.toFixed(1)}M60,72L${(120 - ax).toFixed(1)},${ay.toFixed(1)}`} {...line} stroke={col(arm)} />
      <path d="M152,180V98M152,146H190V180" stroke="currentColor" strokeOpacity={0.35} strokeWidth={4} fill="none" /><circle cx={(hx + 8 + r * -6).toFixed(1)} cy={(hy - 72).toFixed(1)} r={11} fill="currentColor" opacity={0.75} /><path d={`M${hx.toFixed(1)},${hy.toFixed(1)}L${(hx + 6 - r * 5).toFixed(1)},${(hy - 56).toFixed(1)}M${kx},${ky.toFixed(1)}L204,180H216`} {...line} /><path d={`M${hx.toFixed(1)},${hy.toFixed(1)}L${kx},${ky.toFixed(1)}`} {...line} stroke={col(rise)} />
      <rect x={282} y={104} width={50} height={54} rx={12} fill="currentColor" opacity={0.22} />
      {[0, 1, 2, 3].map((i) => <path key={i} d={`M${288 + i * 12.5},108V${(108 - 46 * (1 - c * 0.72)).toFixed(1)}Q${294 + i * 12.5},${(100 - 46 * (1 - c * 0.72) - 4).toFixed(1)} ${298 + i * 11},${(104 - 40 * (1 - c * 1.05)).toFixed(1)}`} fill="none" stroke={col(fist)} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />)}
      <path d="M284,134L270,118" {...line} strokeWidth={9} strokeOpacity={0.4} />
    </svg>
  );
}
const WEAK: Record<WeakKind, [string, string]> = {
  prox: ['Muscle near the trunk: dermatomyositis, antisynthetase or necrotizing disease', 'Arms and hips fail on both sides, hands are strong, and it came within weeks to months. A normal CK does not clear it. Next: skin, neck and swallowing, CK, myositis antibodies, thigh MRI.'],
  ibm: ['Inclusion body myositis', 'The fist stays open and the knees give way in someone over 45, over years. CK is only mildly raised. Steroids do not help. Next: EMG and biopsy, strength training, swallowing check.'],
  stiff: ['Stiff, not weak: polymyalgia', 'Every test is complete once the pain is overcome, and CK is normal. Next: ESR, CRP, and questions about headache and jaw pain.'],
  nerve: ['Nerve, not muscle', 'Feet and hands first, with numbness, and CK is normal. Next: reflexes, sensation, nerve conduction.'],
};
function WeakTool() {
  const q = useQuiz<WeakKind>(3); const p = useMemo(() => weakCase(q.seed), [q.seed]); const c = useClock({ rate: 1, max: 3 });
  return (
    <Frame id="weak-or-stiff" title="Weak, or only stiff?" sub="Ask for three movements and watch. Green reaches the goal, red does not." src={['ct-ibm', 'ct-iimrev']}>
      <p className="text-sm font-medium">{p.who}. {p.story}</p>
      <div className="mt-2 grid gap-4 md:grid-cols-2">
        <div><WeakPic arm={p.arm} rise={p.rise} fist={p.fist} t={c.t} /><div className="mt-2 flex flex-wrap gap-2"><Button variant="soft" onClick={() => { c.reset(); c.setRunning(true); }}><Play className="h-4 w-4" /> Test strength</Button><Button variant="outline" onClick={() => { c.setRunning(false); c.setT(3); }}>Show the end</Button></div></div>
        <div className="space-y-3">
          <Rows rows={[['CK', `${p.ck} U/L${p.ck > 200 ? ' (high)' : ''}`], ['Pain', p.pain ? 'strong, shoulders and hips' : 'little or none'], ['Lifting the feet', p.foot > 0.8 ? 'strong' : 'weak, with numb toes']]} />
          <Guess q={q} right={p.kind} ask="What is it?" options={[{ v: 'prox', l: 'Muscle near the trunk' }, { v: 'ibm', l: 'Inclusion body myositis' }, { v: 'stiff', l: 'Stiff, not weak' }, { v: 'nerve', l: 'Nerve' }]} />
          {q.guess && <Verdict tone={q.guess === p.kind ? 'ok' : 'warn'} title={WEAK[p.kind][0]}>{WEAK[p.kind][1]}</Verdict>}
          <Next onClick={() => { q.next(); c.reset(); }} />
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── cancer tiers ───────────── */
const SIGN: Record<string, string> = { dm: 'Dermatomyositis', tif: 'TIF1-gamma', nxp: 'NXP2', age: 'Onset after 40', active: 'Stays active on treatment', swallow: 'Marked swallowing trouble', necrosis: 'Skin death or ulcers', cadm: 'Rash without weakness', pm: 'Polymyositis', imnm: 'Necrotizing myopathy', sae: 'SAE', hmgcr: 'HMGCR', mi2: 'Mi-2', mda5: 'MDA5', male: 'Male' };
const TIER: Record<Tier, { l: string; tone: Tone; say: string }> = {
  child: { l: 'Child: no cancer search', tone: 'ok', say: 'Juvenile myositis is not linked to cancer. Search only when something else points to it: lost weight, big nodes, a low blood count, pain at night.' },
  high: { l: 'High risk', tone: 'stop', say: 'Two or more high-risk signs: basic and enhanced tests now, then the basic tests every year for 3 years. One PET-CT can replace the CT round in special cases.' },
  moderate: { l: 'Middle risk', tone: 'warn', say: 'One high-risk sign, or two middle ones: basic and enhanced tests, once.' },
  standard: { l: 'Standard risk', tone: 'info', say: 'Basic tests once, and the cancer screening everyone of that age should have.' },
};
function CancerTool() {
  const [f, setF] = useState<Record<string, boolean>>({ dm: true, tif: true, age: true }); const [child, setChild] = useState(false); const r = cancerTier(f, child); const T = TIER[r.tier];
  const BASIC = 'history and full examination, blood count, liver tests, protein electrophoresis, urine, chest film, age-based screening'; const MORE = 'CT of neck, chest, abdomen and pelvis, pelvic ultrasound, mammogram, cervical test, PSA, CA-125, stool blood';
  const stops: Stop[] = child ? [{ id: 'n', when: 'Now', what: 'Examine: nodes, liver, spleen, blood count', tone: 'due' }, { id: 'v', when: 'Each visit', what: 'Strength, skin, calcium lumps, growth' }] : [{ id: 'b', when: 'Now', what: 'Basic', note: BASIC, tone: 'due' }, ...(r.tier !== 'standard' ? [{ id: 'e', when: 'Now', what: 'Enhanced', note: MORE, tone: 'due' as const }] : []), ...(r.tier === 'high' ? ['Year 1', 'Year 2', 'Year 3'].map((w) => ({ id: w, when: w, what: 'Basic again' })) : [{ id: 'l', when: 'Later', what: 'New alarm sign or relapse without reason: start over' }])];
  const flip = (k: string) => setF((o) => ({ ...o, [k]: !o[k], ...(k === 'dm' && !o.dm ? { cadm: false } : {}), ...(k === 'cadm' && !o.cadm ? { dm: false } : {}) }));
  return (
    <Frame id="cancer-tiers" title="How hard to look for cancer" sub="International guidance 2023: count the signs, and the plan follows." src={['ct-imacs', 'ct-bsr', 'ct-jdmrev']}>
      <Presets<{ c: boolean; f: Record<string, boolean> }> label="Patient:" items={[{ l: 'Woman, 52, TIF1-gamma', v: { c: false, f: { dm: true, tif: true, age: true } } }, { l: 'Man, 30, Jo-1', v: { c: false, f: { male: true } } }, { l: 'Man, 35, HMGCR', v: { c: false, f: { imnm: true, hmgcr: true, male: true } } }, { l: 'Girl, 7, TIF1-gamma', v: { c: true, f: { dm: true, tif: true } } }]} onPick={(v) => { setF(v.f); setChild(v.c); }} />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-3">
          <Toggle label="Under 18 years" on={child} onChange={setChild} />
          <div><div className="mb-1 text-sm font-medium">High-risk signs</div><div className="flex flex-wrap gap-1.5">{HIGH.map((k) => <Chip key={k} on={!!f[k]} onClick={() => flip(k)}>{SIGN[k]}</Chip>)}</div></div>
          <div><div className="mb-1 text-sm font-medium">Middle signs</div><div className="flex flex-wrap gap-1.5">{MID.map((k) => <Chip key={k} on={!!f[k]} onClick={() => flip(k)}>{SIGN[k]}</Chip>)}</div></div>
          <p className="text-xs text-muted-foreground">Low-risk signs do not add: Jo-1 and its relatives, SRP, Raynaud, arthritis, lung scarring, overlap disease.</p>
        </div>
        <div className="space-y-3">
          <svg viewBox="0 0 360 108" className="h-auto w-full" role="img" aria-label={`${T.l}: ${r.high} high, ${r.mid} middle signs`}><title>{`${T.l}: ${r.high} high and ${r.mid} middle signs`}</title>
            {(['standard', 'moderate', 'high'] as Tier[]).map((t, i) => <g key={t}><rect x={8 + i * 116} y={74 - i * 22} width={112} height={26 + i * 22} rx={6} fill={hsl([204, 32, 352][i], 65, 42)} fillOpacity={r.tier === t ? 1 : 0.22} /><text x={64 + i * 116} y={92} fontSize={12} fontWeight={600} textAnchor="middle" fill={r.tier === t ? ink([204, 32, 352][i], 65, 42) : 'currentColor'}>{['standard', 'middle', 'high'][i]}</text></g>)}
            {!child && <circle cx={64 + (r.tier === 'high' ? 232 : r.tier === 'moderate' ? 116 : 0)} cy={(r.tier === 'high' ? 30 : r.tier === 'moderate' ? 52 : 74) - 11} r={9} fill="currentColor" />}
            <text x={8} y={14} fontSize={12} fill="currentColor">{child ? 'the steps are for adults only' : `${r.high} high, ${r.mid} middle`}</text></svg>
          <Verdict tone={T.tone} title={T.l}>{T.say}</Verdict>
          <Timeline stops={stops} label="Search plan" />
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── CK and strength ───────────── */
function CkTool() {
  const q = useQuiz<CkKind>(1); const p = useMemo(() => ckCase(q.seed), [q.seed]); const last = <T,>(a: T[]) => a[a.length - 1]; const top = Math.ceil(Math.max(...p.ck.map((v) => v[1])) / 1000) * 1000;
  const say: Record<CkKind, [string, string]> = {
    relapse: ['Relapse: treat more', 'CK climbs as strength falls, the rash is back and MRI shows swelling. Raise the steroid for a short time and change or add the second drug. In a relapse without reason in an adult, look for cancer again.'],
    steroid: ['Steroid myopathy: treat less', 'Strength falls while CK stays normal, after months on a high dose. MRI shows thin muscle without swelling. Lower the prednisone, keep the second drug, and train. Strength starts to return in 3 to 4 weeks.'],
    steady: ['On course: keep going', 'CK is normal and strength is back or climbing. Go on lowering prednisone and keep the second drug.'],
  };
  return (
    <Frame id="ck-course" title="Weaker again: more steroid, or less?" sub="Nine months after the diagnosis of dermatomyositis. Read CK, strength and dose together. Generated patients." src={['ct-ster', 'ct-iimrev', 'ct-bsr']}>
      <p className="text-sm font-medium">{p.who}. Now: strength {last(p.power)[1]}%, CK {last(p.ck)[1]} U/L, prednisone {last(p.pred)[1]} mg a day.</p>
      <div className="mt-2 grid gap-4 md:grid-cols-2">
        <div><Trend h={165} x={[0, 9]} y={[0, Math.max(1000, top)]} xLabel="Months" yLabel="CK, U/L (shaded: normal)" title="CK over nine months" band={{ lo: 0, hi: 200 }} series={[{ name: 'CK', pts: p.ck, hue: 32, dots: true }]} />
          <Trend h={175} x={[0, 9]} y={[0, 100]} xLabel="Months" yLabel="Strength, % of normal; prednisone, mg" title="Strength and prednisone over nine months" series={[{ name: 'strength', pts: p.power, hue: 150, dots: true }, { name: 'prednisone', pts: p.pred, hue: 275, dash: true }]} /><Key items={[{ label: 'strength', hue: 150 }, { label: 'prednisone', hue: 275, dash: true }]} /></div>
        <div className="space-y-3">
          <Guess q={q} right={p.kind} ask="What now?" options={[{ v: 'relapse', l: 'Relapse: treat more' }, { v: 'steroid', l: 'Steroid myopathy: lower the dose' }, { v: 'steady', l: 'On course: keep tapering' }]} />
          {q.guess && <><Rows rows={[['Thigh MRI', p.mri], ['Skin', p.skin]]} /><Verdict tone={q.guess === p.kind ? 'ok' : 'warn'} title={say[p.kind][0]}>{say[p.kind][1]}</Verdict></>}
          <Next onClick={q.next} />
          <p className="text-xs text-muted-foreground">Real patients can have both at once. When the picture is mixed, MRI and EMG decide. Check potassium and thyroid as well.</p>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── doses in children ───────────── */
function JdmTool() {
  const [kg, setKg] = useState(20); const [cm, setCm] = useState(112); const [mtx, setMtx] = useState(15); const [pred, setPred] = useState(2); const d = jdmDoses(kg, cm, mtx, pred);
  const bars: { l: string; f: string; v: number; cap: number; u: string; raw: number; h: number; note: string }[] = [
    { l: 'Methylprednisolone by vein', f: `30 mg/kg × ${kg} kg`, v: d.pulse, cap: 1000, u: 'mg a day, 3 days', raw: 30 * kg, h: 28, note: 'severe disease: swallowing, lung, gut, ulcers, great weakness' },
    { l: 'Prednisone by mouth', f: `${pred} mg/kg × ${kg} kg`, v: d.pred, cap: 60, u: 'mg a day', raw: pred * kg, h: 45, note: 'then a slow taper as strength returns' },
    { l: 'Methotrexate under the skin', f: `${mtx} mg/m² × ${d.bsa.toFixed(2)} m²`, v: d.mtx, cap: 30, u: 'mg ONCE A WEEK', raw: d.mtxRaw, h: 190, note: 'with folic acid. Never daily. Some guidance allows up to 40 mg' },
    { l: 'IVIG', f: `2 g/kg × ${kg} kg`, v: d.ivig, cap: 70, u: 'g each dose, monthly', raw: 2 * kg, h: 275, note: 'severe, swallowing or stubborn skin disease' },
  ];
  return (
    <Frame id="jdm-dose" title="First doses in juvenile dermatomyositis" sub="Set weight and height. The bar fills toward the largest dose allowed, and stops there." src={['ct-jdmdose', 'ct-carra', 'ct-share', 'ct-printo', 'ct-bsr']}>
      <Presets label="Child:" items={[{ l: '4 years, 16 kg', v: [16, 102] }, { l: '7 years, 23 kg', v: [23, 122] }, { l: '15 years, 58 kg', v: [58, 166] }]} onPick={([a, b]) => { setKg(a); setCm(b); }} />
      <div className="grid gap-3 sm:grid-cols-2"><Slider label="Weight" value={kg} min={8} max={90} unit=" kg" onChange={setKg} /><Slider label="Height" value={cm} min={70} max={190} unit=" cm" onChange={setCm} /><Slider label="Methotrexate" value={mtx} min={15} max={20} step={1} unit=" mg/m² a week" onChange={setMtx} /><Slider label="Prednisone" value={pred} min={1} max={2} step={0.5} unit=" mg/kg a day" onChange={setPred} /></div>
      <ul className="mt-4 space-y-3">{bars.map((b) => { const at = b.raw > b.cap + 1e-9; return (
        <li key={b.l}><div className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm"><span className="font-medium">{b.l}</span><span className="font-bold tabular-nums">{b.v} {b.u}</span></div>
          <div className="mt-1 h-4 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full transition-all" style={{ width: `${Math.min(100, (b.v / b.cap) * 100)}%`, background: hsl(b.h) }} /></div>
          <div className="mt-0.5 flex flex-wrap justify-between gap-x-3 text-xs text-muted-foreground"><span>{b.f} = {Math.round(b.raw * 10) / 10}{at ? `, capped at ${b.cap}` : ''}; {b.note}</span><span>most: {b.cap}</span></div></li>); })}</ul>
      <div className="mt-3"><Verdict tone="info" title="Steroid with methotrexate from the start">In 139 children 72% improved by month 6 with both, against 51% on prednisone alone. Body surface = square root of (kg × cm ÷ 3600) = {d.bsa.toFixed(2)} m². Before methotrexate: blood count, liver tests, creatinine, a pregnancy test where it applies. Live vaccines wait: see <Go id="before-you-suppress">before you suppress</Go>.</Verdict></div>
    </Frame>
  );
}

export const TOOLS_CT: Record<string, () => ReactElement> = {
  'nailfold': () => <NailTool />,
  'cold-hand': () => <ColdTool />,
  'raynaud-road': () => <RoadTool />,
  'ssc-antibody': () => <AntibodyTool />,
  'skin-score': () => <SkinTool />,
  'ssc-points': () => <SscPointsTool />,
  'lung-watch': () => <LungTool />,
  'renal-crisis-alert': () => <CrisisTool />,
  'dry-tests': () => <DryTool />,
  'dry-causes': () => <DryCauses />,
  'lymphoma-flags': () => <LymphTool />,
  'antibody-body': () => <MyoTool />,
  'weak-or-stiff': () => <WeakTool />,
  'cancer-tiers': () => <CancerTool />,
  'ck-course': () => <CkTool />,
  'jdm-dose': () => <JdmTool />,
};
