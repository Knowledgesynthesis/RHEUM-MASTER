/* eslint-disable react-refresh/only-export-components */
import { useEffect, useMemo, useState, type ReactElement, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Pause, Play, RotateCcw, Shuffle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Segmented, Slider, Toggle, Verdict, type Tone } from '@/components/ui/Controls';
import { Trend, Key } from '@/components/care/Trend';
import { Crowd } from '@/components/care/Crowd';
import { JointMap } from '@/components/joint/JointMap';
import { JointFilm } from '@/components/joint/HandFilm';
import type { Marks } from '@/lib/joints';
import { useClock } from '@/lib/useClock';
import { cn, wordTone } from '@/lib/utils';
import { Frame, Stat } from './Frame';
import {
  ARCO, AREA, EFFECTS, FMDRUGS, avnCase, bmi, bonePath, fmRule, fracRatio, fraxAdj, gainAt, gainTarget, genant, gramsYear, heard, klCase, kneePain, loadSaved, nnt, plusCase, postTest, r1, revision, shoulder, shoulderCase, spineCase, sss, tier, wornAt,
  type Arco, type BoneIn, type Drug, type Knob, type KneeFilm, type KneeIn, type PlusDx, type RevKey, type ShDx, type Shoulder, type TierIn, type Vert,
} from '@/lib/clinical/wr';

const hsl = (h: number, s = 65, l = 50) => `hsl(${h} ${s}% ${l}%)`;
const Go = ({ id, children }: { id: string; children: ReactNode }) => <Link to={`/learn/${id}`} className="font-medium text-primary hover:underline">{children}</Link>;
function Chip({ on, onClick, children, disabled, tone }: { on: boolean; onClick: () => void; children: ReactNode; disabled?: boolean; tone?: 'right' | 'wrong' }) {
  return <button type="button" aria-pressed={on} disabled={disabled} onClick={onClick} className={cn('rounded-xl border px-2.5 py-1.5 text-left text-xs transition sm:text-sm', on ? 'border-primary bg-primary/15 font-semibold' : 'hover:bg-muted', tone === 'right' && 'border-emerald-500 ring-2 ring-emerald-500', tone === 'wrong' && 'border-rose-500 ring-2 ring-rose-500')}>{children}</button>;
}
function Presets<T>({ items, onPick, label = 'Try:' }: { items: { l: string; v: T }[]; onPick: (v: T) => void; label?: string }) {
  return <div className="mb-3 flex flex-wrap items-center gap-1.5 text-xs"><span className="text-muted-foreground">{label}</span>{items.map((p) => <button key={p.l} type="button" onClick={() => onPick(p.v)} className="rounded-full border px-2.5 py-1 font-medium transition hover:border-primary hover:bg-primary/5">{p.l}</button>)}</div>;
}
function useQuiz<T extends string>(first = 1) {
  const [seed, setSeed] = useState(first); const [guess, setGuess] = useState<T | null>(null); const [n, setN] = useState(0); const [ok, setOk] = useState(0);
  return { seed, guess, n, ok, answer: (g: T, right: T) => { if (guess) return; setGuess(g); setN((v) => v + 1); if (g === right) setOk((v) => v + 1); }, next: () => { setSeed((s) => s + 1); setGuess(null); } };
}
function Guess<T extends string>({ q, options, right, ask }: { q: ReturnType<typeof useQuiz<T>>; options: { v: T; l: string }[]; right: T; ask: string }) {
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-2 text-sm"><span className="font-medium">{ask}</span><span className="shrink-0 text-xs text-muted-foreground" aria-live="polite">{q.ok} of {q.n} right</span></div>
      <div className="flex flex-wrap gap-1.5">{options.map((o) => <Chip key={o.v} on={q.guess === o.v} disabled={!!q.guess} tone={q.guess ? (o.v === right ? 'right' : o.v === q.guess ? 'wrong' : undefined) : undefined} onClick={() => q.answer(o.v, right)}>{o.l}</Chip>)}</div>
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
/** A tappable part of a drawing, usable by keyboard. */
const tap = (label: string, on: boolean, f: () => void) => ({ role: 'button', tabIndex: 0, 'aria-pressed': on, 'aria-label': label, className: 'cursor-pointer outline-none focus-visible:opacity-70', onClick: f, onKeyDown: (e: { key: string; preventDefault: () => void }) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } } });

/* ───────────── 1a. a knee over 20 years ───────────── */
const KNEE0: KneeIn = { bmi: 31, injury: false, strong: 0.3, lining: 0.4, nerves: 0.3 };
function JointTool() {
  const [k, setK] = useState<KneeIn>(KNEE0); const c = useClock({ rate: 2, max: 20 }); const { t, setT } = c; useEffect(() => setT(10), [setT]);
  const set = (q: Partial<KneeIn>) => setK((o) => ({ ...o, ...q })); const worn = wornAt(k, t), { p, sum } = kneePain(k, worn); const calm: KneeIn = { ...k, strong: 1, lining: 0, nerves: 0 };
  const j = { narrow: worn, spur: Math.min(1, worn * 1.25), swell: 0.45 * k.lining * Math.min(1, worn * 3) };
  const pts = useMemo(() => { const ys = Array.from({ length: 41 }, (_, i) => i / 2); return { w: ys.map((y) => [y, wornAt(k, y) * 10] as [number, number]), p: ys.map((y) => [y, kneePain(k, wornAt(k, y)).sum] as [number, number]) }; }, [k]);
  const parts: [string, number, number][] = [['Worn joint', p.joint, 28], ['Swollen lining', p.lining, 352], ['Body weight', p.load, 204], ['Poor sleep, worry', p.nerves, 262], ['Strong thigh', p.muscle, 150]]; const other = kneePain(calm, worn).sum;
  return (
    <Frame id="oa-joint" title="Twenty years inside one knee" sub="A teaching model. Injury and weight set the pace of wear; the film and the pain run on different tracks." src={['wr-injury', 'wr-life', 'wr-film', 'wr-idea']}>
      <Presets<[KneeIn, number]> items={[{ l: 'Desk worker, BMI 31', v: [KNEE0, 10] }, { l: 'Torn ligament at 16', v: [{ bmi: 24, injury: true, strong: 0.6, lining: 0.3, nerves: 0.2 }, 19] }, { l: 'Bad film, no pain', v: [{ bmi: 29, injury: true, strong: 1, lining: 0, nerves: 0 }, 20] }, { l: 'Good film, much pain', v: [{ bmi: 27, injury: false, strong: 0, lining: 0.7, nerves: 1 }, 5] }]} onPick={([v, y]) => { setK(v); c.setRunning(false); setT(y); }} label="Knee:" />
      <div className="grid grid-cols-2 gap-2">
        <figure><JointFilm film={false} title={`Section of the joint after ${t.toFixed(0)} years`} j={j} /><figcaption className="text-center text-xs text-muted-foreground">section: blue cartilage, red lining</figcaption></figure>
        <figure><JointFilm title={`Film of the joint after ${t.toFixed(0)} years`} j={j} /><figcaption className="text-center text-xs text-muted-foreground">the same joint on film</figcaption></figure>
      </div>
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <Slider label="Years" value={r1(t)} min={0} max={20} step={0.5} unit=" years" onChange={(v) => { c.setRunning(false); setT(v); }} /><PlayBar c={c} label="Play 20 years" />
          <Slider label="Body mass index" value={k.bmi} min={20} max={45} onChange={(v) => set({ bmi: v })} /><Toggle label="Torn ligament or meniscus when young" hint="odds of later osteoarthritis 4 to 6 times" on={k.injury} onChange={(v) => set({ injury: v })} />
          <Slider label="Thigh strength" value={Math.round(k.strong * 100)} min={0} max={100} step={5} unit="%" onChange={(v) => set({ strong: v / 100 })} />
          <Slider label="Swelling of the lining" value={Math.round(k.lining * 100)} min={0} max={100} step={5} unit="%" onChange={(v) => set({ lining: v / 100 })} /><Slider label="Poor sleep and worry" value={Math.round(k.nerves * 100)} min={0} max={100} step={5} unit="%" onChange={(v) => set({ nerves: v / 100 })} />
        </div>
        <div className="min-w-0 space-y-3">
          <div className="grid grid-cols-2 gap-2"><Stat label="Cartilage lost" value={`${Math.round(worn * 100)}%`} tone={hsl(28)} /><Stat label="Pain today" value={`${r1(sum)} / 10`} tone={hsl(352)} /></div>
          <svg viewBox="0 0 340 132" className="h-auto w-full" role="img" aria-label="What makes up the pain"><title>What makes up the pain</title>
            {parts.map(([n, v, h], i) => <g key={n}><text x={118} y={18 + i * 24} fontSize={11} textAnchor="end" fill="currentColor">{n}</text><rect x={v < 0 ? 180 + v * 44 : 180} y={7 + i * 24} width={Math.max(1, Math.abs(v) * 44)} height={14} rx={3} fill={hsl(h)} /><text x={v < 0 ? 186 : 186 + v * 44} y={18 + i * 24} fontSize={10.5} fill="currentColor">{v < 0 ? `−${Math.abs(v).toFixed(1)}` : `+${v.toFixed(1)}`}</text></g>)}
            <path d="M180,2V124" stroke="currentColor" strokeOpacity={0.5} />
          </svg>
          <Trend h={170} x={[0, 20]} y={[0, 10]} xLabel="Years" yLabel="0 to 10" title="Wear and pain over the years" now={t} series={[{ name: 'wear', pts: pts.w, hue: 28, dash: true }, { name: 'pain', pts: pts.p, hue: 352 }]} /><Key items={[{ label: 'pain', hue: 352 }, { label: 'cartilage lost (10 = all)', hue: 28, dash: true }]} />
          <Verdict tone={Math.abs(sum - other) > 1.5 ? 'warn' : 'info'} title="Same film, another person">With this exact film, a strong, well-slept person without swelling would have pain of {r1(other)} instead of {r1(sum)}. Of people with film changes, 15 to 81% had pain. What you can change is not on the film.</Verdict>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 1b. knee drawing for the grades ───────────── */
function Knee({ f, title }: { f: KneeFilm; title: string }) {
  const B = '#cfd6da', E = '#f4f7f8', gap = (side: number) => 15 * (1 - f.narrow * (side > 0 ? 1 : 0.35)); const mt = 104 + gap(1), lt = 104 + gap(-1); const s = f.spur * 17; const flat = 7 * f.deform;
  const sp = (x: number, y: number, d: 1 | -1, v: 1 | -1, key: string) => (s > 1 ? <path key={key} d={`M${x - d * 3},${y}L${x + d * s},${y + v * s * 0.35}L${x - d * 2},${y + v * (7 + s * 0.45)}Z`} fill={B} stroke={E} strokeWidth={1} /> : null);
  return (
    <svg viewBox="0 0 240 212" className="mx-auto h-auto w-full max-w-[320px] rounded-xl" role="img" aria-label={title}><title>{title}</title>
      <rect width={240} height={212} rx={12} fill="#0d1218" /><path d="M62,0Q50,70 54,110Q56,160 70,212H172Q184,160 186,110Q188,70 178,0Z" fill="#28313a" />
      <path d={`M96,0L144,0Q146,40 166,66Q176,88 166,${100 - flat * 0.3}Q148,${106 - flat} 130,96Q120,84 110,96Q92,106 74,100Q64,88 74,66Q94,40 96,0Z`} fill={B} stroke={E} strokeWidth={1.4} />
      <path d={`M72,${lt}Q92,${lt + 3} 112,${lt - 1}L117,${lt - 8}L121,${(lt + mt) / 2 - 2}L125,${mt - 8}L129,${mt - 1}Q148,${mt + 3} 168,${mt}Q172,${mt + 14} 158,${mt + 30}Q146,${mt + 52} 144,212H98Q96,${lt + 52} 82,${lt + 30}Q68,${lt + 14} 72,${lt}Z`} fill={B} stroke={E} strokeWidth={1.4} />
      <path d={`M62,${lt + 24}Q72,${lt + 18} 80,${lt + 28}L80,212H68Q68,${lt + 50} 62,${lt + 24}Z`} fill="#b9c2c8" stroke={E} strokeWidth={1} />
      {f.scler > 0.02 && <g fill="#ffffff" opacity={0.25 + 0.6 * f.scler}><ellipse cx={148} cy={mt + 5} rx={17} ry={2 + 4 * f.scler} /><ellipse cx={149} cy={97 - flat * 0.5} rx={15} ry={1.5 + 3 * f.scler} /></g>}
      {sp(168, mt + 1, 1, 1, 'a')}{sp(167, 99, 1, -1, 'b')}{f.spur > 0.45 && sp(73, lt + 1, -1, 1, 'c')}{f.spur > 0.6 && sp(74, 99, -1, -1, 'd')}
      <text x={10} y={18} fontSize={11} fill="#c8d0d5">outer</text><text x={230} y={18} fontSize={11} textAnchor="end" fill="#c8d0d5">inner</text>
    </svg>
  );
}
const KLW = ['Normal: even space, smooth margins.', 'Doubtful: perhaps a tiny lip. Many call this normal.', 'A definite spur. The space is kept or only slightly narrower.', 'Clear narrowing on the inner side with spurs and whiter bone.', 'Large spurs, space almost gone, white bone, changed shape.'];
function KlTool() {
  const q = useQuiz<string>(3); const c = useMemo(() => klCase(q.seed), [q.seed]); const [mode, setMode] = useState<'quiz' | 'build'>('quiz'); const [g, setG] = useState(2);
  const B: KneeFilm[] = [{ spur: 0, narrow: 0, scler: 0, deform: 0 }, { spur: 0.16, narrow: 0.05, scler: 0, deform: 0 }, { spur: 0.45, narrow: 0.1, scler: 0.05, deform: 0 }, { spur: 0.6, narrow: 0.56, scler: 0.4, deform: 0.15 }, { spur: 1, narrow: 0.97, scler: 0.95, deform: 0.9 }];
  return (
    <Frame id="kl-grader" title="Grade the knee film" sub="Spurs first, then the space, then white bone, then shape. Drawn from numbers, never the same twice." src={['wr-kl', 'wr-film']}>
      <Segmented value={mode} options={[{ v: 'quiz', l: 'Grade it' }, { v: 'build', l: 'See all five' }]} onChange={setMode} />
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <Knee f={mode === 'quiz' ? c : B[g]} title={mode === 'quiz' ? 'Drawing of a standing knee film to grade' : `Drawing of a knee film, grade ${g}`} />
        <div className="space-y-3">
          {mode === 'quiz' ? <>
            <Guess q={q} ask="Which grade?" right={String(c.grade)} options={['0', '1', '2', '3', '4'].map((v) => ({ v, l: `Grade ${v}` }))} />
            {q.guess && <Verdict tone={q.guess === String(c.grade) ? 'ok' : 'warn'} title={`Grade ${c.grade}`}>{KLW[c.grade]} {q.guess !== String(c.grade) && Math.abs(Number(q.guess) - c.grade) === 1 ? 'One grade off is common: trained readers agree only moderately.' : ''} The grade does not tell you how much this person hurts.</Verdict>}
            <Next onClick={q.next}>Next film</Next>
          </> : <><Slider label="Grade" value={g} min={0} max={4} onChange={setG} /><Verdict tone="info" title={`Grade ${g}`}>{KLW[g]}</Verdict><ul className="list-disc space-y-1 pl-5 text-sm"><li>Take the film standing. Lying down, the space looks wider.</li><li>The joint behind the kneecap is not in this score.</li><li>Order it for surgery, injury, fast change or doubt, not to prove the diagnosis.</li></ul></>}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 1c. how big is each treatment ───────────── */
function SizeTool() {
  const [id, setId] = useState('ex'); const [all, setAll] = useState(false); const e = EFFECTS.find((x) => x.id === id) ?? EFFECTS[0]; const sx = (v: number) => 18 + v * 10.2; const H = { for: 150, maybe: 38, against: 352 } as const; const W = { for: 'guideline: strongly for', maybe: 'guideline: conditional, or for a short time', against: 'guideline: against' };
  return (
    <Frame id="oa-size" title="How much does it add?" sub="Points of 100 pain beyond placebo or the comparison group. Tap a row." src={['wr-ex', 'wr-step9', 'wr-ias', 'wr-hope', 'wr-methods', 'wr-promote', 'wr-apap', 'wr-visc', 'wr-acr26']}>
      <div className="grid gap-4 md:grid-cols-2">
        <svg viewBox="0 0 340 330" className="h-auto w-full" role="group" aria-label="Pain relief added by each treatment"><title>Pain relief added by each treatment</title>
          <rect x={sx(0)} y={14} width={sx(9) - sx(0)} height={290} className="fill-muted" /><text x={sx(4.5)} y={11} fontSize={10} textAnchor="middle" fill="currentColor">too small to feel, for most</text>
          {EFFECTS.map((x, i) => { const y = 30 + i * 35; return <g key={x.id} {...tap(x.name, x.id === id, () => setId(x.id))}><rect x={2} y={y - 13} width={336} height={33} rx={6} fill={x.id === id ? 'hsl(var(--primary) / .14)' : 'transparent'} /><text x={sx(0) + 2} y={y} fontSize={11} fontWeight={x.id === id ? 700 : 400} fill="currentColor">{x.name}</text>
            <path d={`M${sx(0)},${y + 10}H${sx(x.add)}`} stroke={hsl(H[x.verdict])} strokeWidth={6} />{x.lo !== undefined && x.hi !== undefined && <path d={`M${sx(x.lo)},${y + 10}H${sx(x.hi)}M${sx(x.lo)},${y + 6}V${y + 14}M${sx(x.hi)},${y + 6}V${y + 14}`} stroke="currentColor" strokeWidth={1.4} />}<text x={sx(Math.max(x.add, x.hi ?? 0)) + 5} y={y + 14} fontSize={10.5} fontWeight={700} fill="currentColor">{x.add}</text></g>; })}
          <g fontSize={10} fill="currentColor">{[0, 10, 20, 30].map((v) => <text key={v} x={sx(v)} y={322} textAnchor="middle">{v}</text>)}</g><path d={`M${sx(0)},308H${sx(30)}`} stroke="currentColor" strokeOpacity={0.5} />
        </svg>
        <div className="space-y-3">
          <Verdict tone={e.verdict === 'for' ? 'ok' : e.verdict === 'maybe' ? 'warn' : 'stop'} title={`${e.name}: ${e.add} points more relief`}>{e.when}, against {e.vs}. {e.note}</Verdict>
          {e.base !== undefined ? <Toggle label="Show what the comparison group gained too" on={all} onChange={setAll} /> : <p className="text-sm text-muted-foreground">The abstract does not give what the comparison group gained.</p>}
          {all && e.base !== undefined && <svg viewBox="0 0 340 62" className="h-auto w-full" role="img" aria-label="Total relief split into comparison group and treatment"><title>{`Total relief of ${r1(e.base + e.add)} points: ${e.base} also without the treatment`}</title><rect x={10} y={16} width={e.base * 6.4} height={18} rx={3} fill="currentColor" fillOpacity={0.3} /><rect x={10 + e.base * 6.4} y={16} width={e.add * 6.4} height={18} rx={3} fill={hsl(H[e.verdict])} /><text x={10} y={11} fontSize={10.5} fill="currentColor">{`${e.base} also came without it`}</text><text x={Math.min(330, 10 + (e.base + e.add) * 6.4)} y={50} fontSize={10.5} textAnchor="end" fill="currentColor">{`${e.add} came from it`}</text></svg>}
          <Key items={[{ label: W.for, hue: H.for }, { label: W.maybe, hue: H.maybe }, { label: W.against, hue: H.against }]} />
          <ul className="list-disc space-y-1 pl-5 text-sm"><li>About 9 points is the smallest change most people notice in the acetaminophen review.</li><li>Diclofenac gel is counted in people: 1 extra in 10 does well.</li><li>Comparisons differ from row to row, so read each bar against its own rival.</li><li>Scope washout: 0 points beyond a sham operation.</li></ul>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 1d. load on the knee ───────────── */
const ARMS: [string, number, number, number][] = [['Diet + exercise', 3.6, 10.6, 150], ['Diet', 4.8, 8.9, 204], ['Exercise', 4.7, 1.8, 38]];
function LoadTool() {
  const [kg, setKg] = useState(95); const [cm, setCm] = useState(168); const [lost, setLost] = useState(8); const [steps, setSteps] = useState(5000); const less = Math.min(lost, kg - 40); const s = loadSaved(less); const b0 = bmi(kg, cm), b1 = bmi(kg - less, cm); const tons = (s * steps) / 2 / 1000;
  const a = 26 + 50 * Math.min(1, (kg - less) / 160);
  return (
    <Frame id="knee-load" title="One kilogram off, four off the knee" sub="Muscles pull across the joint, so the knee carries a multiple of each kilogram." src={['wr-load', 'wr-idea', 'wr-step9']}>
      <Presets<[number, number, number]> items={[{ l: 'Driver, 95 kg', v: [95, 168, 8] }, { l: 'Teen, 88 kg', v: [88, 165, 6] }, { l: '130 kg, 14% lost on semaglutide', v: [130, 175, 18] }]} onPick={([x, y, z]) => { setKg(x); setCm(y); setLost(z); }} />
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <svg viewBox="0 0 340 196" className="h-auto w-full" role="img" aria-label="Load on the knee with each step"><title>{`Each step loads the knee with ${Math.round(s)} kg less`}</title>
            <g transform="translate(74 24) scale(.78)"><path d="M56,0L104,0Q106,40 126,66Q134,92 124,100Q100,106 90,92Q80,82 70,92Q60,106 34,100Q26,92 34,66Q54,40 56,0Z" className="fill-muted" stroke="currentColor" strokeOpacity={0.5} /><path d="M32,118Q80,126 128,118Q128,140 114,152Q104,172 102,206H58Q56,172 46,152Q32,140 32,118Z" className="fill-muted" stroke="currentColor" strokeOpacity={0.5} /><path d="M34,103Q80,112 126,103M33,115Q80,122 127,115" stroke={hsl(204)} strokeWidth={4} fill="none" /></g>
            <path d={`M${136 - a / 4},2H${136 + a / 4}V${14}H${136 + a / 2}L136,34L${136 - a / 2},14H${136 - a / 4}Z`} fill={hsl(352)} opacity={0.85} />
            <g fill="currentColor"><text x={338} y={40} textAnchor="end" fontSize={11}>each step</text><text x={338} y={66} textAnchor="end" fontSize={25} fontWeight={700} fill={wordTone(hsl(150, 60, 42))}>{`−${Math.round(s)} kg`}</text><text x={338} y={100} textAnchor="end" fontSize={11}>this knee, one day</text><text x={338} y={124} textAnchor="end" fontSize={20} fontWeight={700} fill={wordTone(hsl(150, 60, 42))}>{`−${Math.round(tons)} tonnes`}</text><text x={338} y={146} textAnchor="end" fontSize={10}>{`${(steps / 2).toLocaleString('en-US')} steps on it`}</text></g>
          </svg>
          <div className="grid grid-cols-2 gap-2"><Stat label="BMI now" value={r1(b0)} /><Stat label="BMI after" value={r1(b1)} tone={hsl(150, 60, 42)} /></div>
        </div>
        <div className="space-y-3">
          <Slider label="Weight" value={kg} min={45} max={180} unit=" kg" hint={`${Math.round(kg * 2.205)} lb`} onChange={setKg} /><Slider label="Height" value={cm} min={140} max={200} unit=" cm" onChange={setCm} /><Slider label="Weight lost" value={lost} min={0} max={40} unit=" kg" hint={`${r1((less / kg) * 100)}% of body weight`} onChange={setLost} /><Slider label="Steps a day" value={steps} min={1000} max={12000} step={500} onChange={setSteps} />
          <p className="text-xs text-muted-foreground">Formula: kilograms lost × 4.1 (40.6 N for each 9.8 N of body weight).</p>
        </div>
      </div>
      <h4 className="mb-1 mt-4 text-sm font-semibold">What happened in the IDEA trial, 18 months, BMI 27 to 41</h4>
      <div className="space-y-2">{ARMS.map(([n, pain, k, h]) => <div key={n} className="text-sm"><div className="flex justify-between"><span>{n}: {k} kg lost</span><span className="font-semibold tabular-nums">pain {pain} of 20</span></div><div className="h-2.5 rounded-full bg-muted"><div className="h-2.5 rounded-full" style={{ width: `${pain * 10}%`, background: hsl(h) }} /></div></div>)}</div>
      <Verdict tone="info" title={less / kg >= 0.1 ? 'About the loss that the trial reached' : 'Each bit counts. The trial aimed for 10%'}>Diet and exercise together won on pain and function. Diet alone did no better on pain than exercise alone, so strength is half of the treatment. In a growing teenager aim to hold weight while height catches up.</Verdict>
    </Frame>
  );
}

/* ───────────── 1e. when to replace ───────────── */
function ReplaceTool() {
  const [x, setX] = useState({ age: 64, pain: 7, func: 7, ex: true, kg: true, dr: true, joint: 'kneeM' as RevKey }); const set = (q: Partial<typeof x>) => setX((o) => ({ ...o, ...q })); const risk = revision(x.joint, x.age); const tried = [x.ex, x.kg, x.dr].filter(Boolean).length; const bad = (x.pain + x.func) / 2;
  const v: [Tone, string, string] = bad < 4 ? ['ok', 'Not now', 'Life goes on well. Keep training, and do not let the film decide.'] : tried < 3 ? ['warn', 'First finish the other treatments', `Still open: ${[!x.ex && 'a real exercise course', !x.kg && 'weight, where it is high', !x.dr && 'gel, tablets or one injection'].filter(Boolean).join('; ')}. Three in 4 people in the trial had not chosen surgery a year later.`] : bad >= 6 ? ['stop', 'Time to see the surgeon', 'Pain and lost function rule the day after good treatment. Delay costs strength and does not improve the result.'] : ['info', 'A shared choice', 'Surgery will probably help, but so may another round of training. Ask what the person wants to do again.'];
  const hip = x.joint === 'hipM'; const line = (k: RevKey) => Array.from({ length: 34 }, (_, i) => [52 + i, revision(k, 52 + i)] as [number, number]);
  return (
    <Frame id="replace-when" title="Replace it now?" sub="Three questions: how bad is life, what has been tried, and how old is the person." src={['wr-rev', 'wr-tkr', 'wr-ache', 'wr-acr26']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-3">
          <Segmented label="Joint and person" value={x.joint} options={[{ v: 'kneeM', l: 'Knee, man' }, { v: 'kneeF', l: 'Knee, woman' }, { v: 'hipM', l: 'Hip, man' }]} onChange={(joint) => set({ joint })} />
          <Slider label="Age" value={x.age} min={52} max={85} unit=" years" onChange={(age) => set({ age })} /><Slider label="Pain on most days" value={x.pain} min={0} max={10} onChange={(pain) => set({ pain })} /><Slider label="What the joint stops them doing" value={x.func} min={0} max={10} hint="0 nothing, 10 nearly everything" onChange={(func) => set({ func })} />
          <Toggle label="A real exercise course done" on={x.ex} onChange={(ex) => set({ ex })} /><Toggle label="Weight treated, or not an issue" on={x.kg} onChange={(kg) => set({ kg })} /><Toggle label="Gel, tablets or an injection tried" on={x.dr} onChange={(dr) => set({ dr })} />
        </div>
        <div className="space-y-3">
          <Verdict tone={v[0]} title={v[1]}>{v[2]}</Verdict>
          <Trend h={186} x={[50, 86]} y={[0, 40]} xLabel="Age at the operation" yLabel="% who need another, in their lifetime" title="Lifetime chance of a second operation by age" now={x.age} series={[{ name: 'this joint', pts: line(x.joint), hue: 28 }, { name: 'read values', pts: x.joint === 'kneeF' ? [[52, 20], [70, 5]] : [[52, hip ? 29.6 : 35], [60, 15], [70, 5]], hue: 28, line: false }]} />
          <p className="text-xs text-muted-foreground">Dots are published values, lines between them are ours. Women in their early 50s: 15 points below men.</p>
          <div className="grid grid-cols-2 gap-2"><Stat label="Second operation, lifetime" value={`about ${Math.round(risk)}%`} tone={hsl(28)} /><Stat label="Still in place at 20 years" value={hip ? '85%' : '90%'} tone={hsl(150, 60, 42)} /></div>
          <Crowd n={100} title="Pain in the long run after the operation" groups={[{ count: hip ? 9 : 20, label: 'still have notable pain', hue: 352 }, { count: hip ? 91 : 80, label: 'do not', hue: 150 }]} />
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 2a. lift the arm ───────────── */
const SHN: Record<ShDx, string> = { cuff: 'Cuff, sore not torn', tear: 'Full cuff tear', frozen: 'Frozen shoulder', ac: 'Collarbone joint (AC)', worn: 'Worn shoulder joint' };
const SHW: Record<ShDx, string> = {
  cuff: 'Full passive range, pain only in the middle, no lag. The tendon is squeezed as its insertion slides under the roof of the shoulder. Advice and slow loading. An injection helps for weeks at most.',
  tear: 'You can lift the arm, the patient cannot, and it drifts when you let go. Image soon after an injury and refer: a fresh tear can be repaired.',
  frozen: 'You cannot lift it either, outward turning is the worst, and the film is clean. The capsule is the problem. Check glucose. Inject early, in the painful phase.',
  ac: 'Pain only at the very top, and when reaching across the chest. Film the collarbone end, rest from pressing overhead, gel or one injection.',
  worn: 'Stiff in your hands as well, with grinding and a film without space. Treated like any osteoarthritis. Ask why: old fracture, crystals, rheumatoid arthritis.',
};
const pol = (cx: number, cy: number, r: number, deg: number): [number, number] => [cx - r * Math.sin((deg * Math.PI) / 180), cy + r * Math.cos((deg * Math.PI) / 180)];
const wedge = (cx: number, cy: number, r: number, a: number, b: number) => { const [x0, y0] = pol(cx, cy, r, a), [x1, y1] = pol(cx, cy, r, b); return `M${cx},${cy}L${x0.toFixed(1)},${y0.toFixed(1)}A${r},${r} 0 0 1 ${x1.toFixed(1)},${y1.toFixed(1)}Z`; };
function ArmFigure({ s, th, max, hurts }: { s: Shoulder; th: number; max: number; hurts: boolean }) {
  const [ex, ey] = pol(150, 112, 50, th), [hx, hy] = pol(150, 112, 94, th);
  return (
    <svg viewBox="0 0 260 226" className="h-auto w-full" role="img" aria-label={`Arm lifted to ${th} degrees`}><title>{`Arm lifted to ${th} degrees${hurts ? ', painful here' : ''}`}</title>
      <path d={wedge(150, 112, 100, 0, max)} fill={hsl(150)} opacity={0.14} />{s.arc[0] < max && <path d={wedge(150, 112, 100, s.arc[0], Math.min(s.arc[1], max))} fill={hsl(352)} opacity={0.3} />}
      <g fontSize={10} fill="currentColor" className="text-muted-foreground">{[0, 60, 90, 120, 180].map((a) => { const [x, y] = pol(150, 112, 109, a); return <text key={a} x={Math.max(12, x)} y={Math.min(224, Math.max(9, y + 3))} textAnchor="middle">{a}°</text>; })}</g>
      <g className="fill-muted" stroke="currentColor" strokeOpacity={0.4}><rect x={152} y={98} width={74} height={112} rx={16} /><rect x={180} y={80} width={18} height={22} rx={5} /><circle cx={189} cy={60} r={23} /><path d="M224,112V190" strokeWidth={15} strokeLinecap="round" stroke="hsl(var(--muted))" strokeOpacity={1} /></g>
      <path d={`M150,112L${ex.toFixed(1)},${ey.toFixed(1)}L${hx.toFixed(1)},${hy.toFixed(1)}`} fill="none" stroke={hurts ? hsl(352) : hsl(204, 50, 55)} strokeWidth={17} strokeLinecap="round" strokeLinejoin="round" /><circle cx={hx} cy={hy} r={9.5} fill={hurts ? hsl(352) : hsl(204, 50, 55)} />
      <circle cx={150} cy={112} r={hurts ? 12 : 8} fill={hurts ? hsl(28, 95, 55) : hsl(204, 50, 40)} />{hurts && <text x={150} y={116} fontSize={12} fontWeight={700} textAnchor="middle" fill="hsl(0 0% 12%)">!</text>}
    </svg>
  );
}
function JointSection({ s, th, hurts }: { s: Shoulder; th: number; hurts: boolean }) {
  const up = s.dx === 'tear' ? 9 : 0; const cx = 112, cy = 104 - up; const a = ((150 - th * 0.62) * Math.PI) / 180; const R = 34; const tx = cx + Math.cos(a) * (R + 3), ty = cy - Math.sin(a) * (R + 3); const mx = cx + Math.cos(0.45) * (R + 4), my = cy - Math.sin(0.45) * (R + 4); const torn = s.dx === 'tear';
  const arcTo = (a0: number, a1: number, r: number) => { const p = (q: number) => `${(cx + Math.cos(q) * r).toFixed(1)},${(cy - Math.sin(q) * r).toFixed(1)}`; return `M${p(a0)}A${r},${r} 0 ${Math.abs(a0 - a1) > Math.PI ? 1 : 0} 1 ${p(a1)}`; };
  const bone = '#e6d8b8', line = '#a58a5c';
  return (
    <svg viewBox="0 0 230 212" className="h-auto w-full" role="img" aria-label="Section through the shoulder"><title>Section through the shoulder: bone, tendon, capsule and roof</title>
      <rect width={230} height={212} rx={12} className="fill-muted" />
      <path d="M150,68Q166,72 168,92Q170,120 156,142Q190,150 214,128V60Z" fill={bone} stroke={line} /><path d="M78,34Q104,28 142,36L196,46V58L140,50Q106,44 80,46Z" fill={bone} stroke={line} /><path d="M142,30L214,18V32L146,44Z" fill={bone} stroke={line} /><circle cx={143} cy={38} r={6.5} fill={s.dx === 'ac' ? hsl(352) : hsl(204, 60, 70)} opacity={s.dx === 'ac' && hurts ? 1 : 0.75} />
      {s.dx === 'frozen' ? <path d={`M${cx + 30},${cy + 18}Q${cx + 20},${cy + 50} ${cx - 16},${cy + 36}`} fill="none" stroke={hsl(352)} strokeWidth={9} strokeLinecap="round" /> : <path d={`M${cx + 32},${cy + 20}Q${cx + 24},${cy + 70} ${cx - 20},${cy + 38}`} fill="none" stroke={hsl(352, 40, 72)} strokeWidth={3} />}
      <g transform={`rotate(${(th * 0.62).toFixed(1)} ${cx} ${cy})`}><path d={`M${cx - 17},${cy + 24}L${cx - 13},${cy + 92}H${cx + 13}L${cx + 17},${cy + 24}Z`} fill={bone} stroke={line} /></g><circle cx={cx} cy={cy} r={R} fill={bone} stroke={line} /><circle cx={cx + Math.cos(a) * (R - 3)} cy={cy - Math.sin(a) * (R - 3)} r={9} fill={bone} stroke={line} />
      {s.dx === 'worn' ? <g fill={bone} stroke={line}><path d={`M${cx + 10},${cy + 30}L${cx + 24},${cy + 52}L${cx + 30},${cy + 18}Z`} /><path d="M154,140L140,154L166,146Z" /></g> : <path d={arcTo(1, -0.9, R + 2)} fill="none" stroke={hsl(204, 70, 74)} strokeWidth={4} />}
      {torn ? <g fill="none" stroke={hsl(352, 60, 52)} strokeWidth={7} strokeLinecap="round"><path d={arcTo(0.85, 0.45, R + 5)} /><path d={`M${mx},${my}L190,74`} /><path d={`M${tx},${ty}l-2,-3`} /></g> : <g fill="none" stroke={s.dx === 'cuff' && hurts ? hsl(352) : hsl(352, 45, 64)} strokeWidth={7} strokeLinecap="round"><path d={arcTo(Math.max(a, 0.46), 0.45, R + 5)} /><path d={`M${mx},${my}L190,74`} /></g>}
      {s.dx === 'cuff' && hurts && <path d={`M${tx},${ty - 2}m-10,-8l5,5m5,-11v8m10,-3l-5,5`} stroke={hsl(28, 95, 50)} strokeWidth={2.5} strokeLinecap="round" />}
      <g fontSize={10} fill="currentColor"><text x={10} y={30}>roof</text><path d="M32,27L78,38" stroke="currentColor" strokeOpacity={0.5} /><text x={192} y={112} textAnchor="middle" fill="hsl(36 40% 22%)">socket</text><text x={220} y={204} textAnchor="end">{s.dx === 'frozen' ? 'red: thick, short capsule' : torn ? 'tendon gone, head rides up' : s.dx === 'worn' ? 'no cartilage, spurs' : s.dx === 'ac' ? 'sore collarbone joint' : 'red band: cuff tendon'}</text></g>
    </svg>
  );
}
function ShoulderTool() {
  const q = useQuiz<ShDx>(2); const [mode, setMode] = useState<'guess' | 'learn'>('learn'); const [dx, setDx] = useState<ShDx>('cuff'); const s = useMemo(() => (mode === 'guess' ? shoulderCase(q.seed) : shoulder(dx, 3)), [mode, q.seed, dx]);
  const [who, setWho] = useState<'pt' | 'you'>('pt'); const [want, setWant] = useState(85); const [let_, setLet] = useState(false); const max = who === 'pt' ? s.active : s.passive; const th = Math.min(want, max); const hurts = th >= s.arc[0] && th <= s.arc[1] + 1; const blocked = want > max; const open = mode === 'learn' || !!q.guess;
  const c = useClock({ rate: 45, max: 180 }); const { t, running } = c; useEffect(() => { if (running) setWant(Math.round(t)); }, [t, running]); const er = let_ && s.lag ? Math.max(0, s.er - 32) : s.er; const [ax, ay] = [60 - 46 * Math.sin((er * Math.PI) / 180), 66 - 46 * Math.cos((er * Math.PI) / 180)];
  return (
    <Frame id="shoulder-arc" title="Lift the arm" sub="Who lifts it, where it hurts, where it stops, and how far it turns out. Four answers name the shoulder." src={['wr-sh', 'wr-froz', 'wr-grasp']}>
      <div className="mb-3 space-y-2"><Segmented value={mode} options={[{ v: 'learn', l: 'Show me' }, { v: 'guess', l: 'Mystery shoulder' }]} onChange={(m) => { setMode(m); setLet(false); }} />{mode === 'learn' ? <div className="flex flex-wrap gap-1.5">{(Object.keys(SHN) as ShDx[]).map((d) => <Chip key={d} on={dx === d} onClick={() => { setDx(d); setLet(false); }}>{SHN[d]}</Chip>)}</div> : <p className="rounded-xl bg-muted/60 px-3 py-2 text-sm">{s.story.charAt(0).toUpperCase() + s.story.slice(1)}. Examine, then decide.</p>}</div>
      <div className="grid gap-3 sm:grid-cols-2"><div className="min-w-0"><ArmFigure s={s} th={th} max={max} hurts={hurts} /></div><div className="min-w-0">{open ? <><JointSection s={s} th={th} hurts={hurts} /><p className="text-center text-xs text-muted-foreground">seen from the blade, which turns along for a third of the way</p></> : <div className="flex h-full min-h-[120px] items-center justify-center rounded-xl border border-dashed p-4 text-center text-sm text-muted-foreground">The view inside opens after your answer.</div>}</div></div>
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="space-y-3">
          <Segmented label="Who lifts?" value={who} options={[{ v: 'pt', l: 'The patient' }, { v: 'you', l: 'You, arm relaxed' }]} onChange={setWho} /><Slider label="Lift to" value={want} min={0} max={180} unit="°" onChange={(v) => { c.setRunning(false); setWant(v); }} /><PlayBar c={c} label="Lift slowly" />
          <p className="text-sm" aria-live="polite">{blocked ? `Stops at ${max}°. ${who === 'pt' ? 'Now lift it yourself.' : 'A hard end: it will not go further for you either.'}` : hurts ? `Painful at ${th}°.` : `No pain at ${th}°.`}</p>
        </div>
        <div className="space-y-3">
          <div className="flex items-center gap-3"><svg viewBox="0 0 120 84" className="h-auto w-32 shrink-0" role="img" aria-label="Outward turning seen from above"><title>{`Outward turning to ${er} degrees, seen from above`}</title><path d="M14,66A46,46 0 0 1 106,66" fill="none" stroke="currentColor" strokeOpacity={0.35} strokeDasharray="3 3" /><path d={`M60,66L${ax.toFixed(1)},${ay.toFixed(1)}`} stroke={hsl(204)} strokeWidth={9} strokeLinecap="round" /><circle cx={60} cy={66} r={9} className="fill-muted" stroke="currentColor" /><text x={4} y={80} fontSize={10} fill="currentColor">out</text><text x={116} y={80} fontSize={10} textAnchor="end" fill="currentColor">in</text></svg><div className="text-sm"><div className="font-semibold">Turns out to {er}°</div><div className="text-muted-foreground">passive, elbow at the side</div><button type="button" className="mt-1 rounded-lg border px-2 py-1 text-xs font-medium hover:bg-muted" onClick={() => setLet((v) => !v)}>{let_ ? 'Hold it again' : 'Let go and watch'}</button></div></div>
          {let_ && <Verdict tone={s.lag ? 'stop' : 'ok'} title={s.lag ? 'The arm drifts inward: lag sign' : 'It stays where you put it'}>{s.lag ? 'Likelihood ratio 7.2 for a full tear: a 50% guess becomes 88%.' : 'No external rotation lag. A full tear is less likely.'}</Verdict>}
          <p className="text-sm"><span className="text-muted-foreground">Film: </span>{s.film}</p>
          {mode === 'guess' && <Guess q={q} ask="Which shoulder is it?" right={s.dx} options={(Object.keys(SHN) as ShDx[]).map((v) => ({ v, l: SHN[v] }))} />}
        </div>
      </div>
      {open && <div className="mt-3 space-y-2"><Verdict tone="info" title={`${SHN[s.dx]}: active ${s.active}°, passive ${s.passive}°, turns out ${s.er}°`}>{SHW[s.dx]}</Verdict>{mode === 'guess' && <Next onClick={() => { q.next(); setLet(false); setWho('pt'); }}>Next shoulder</Next>}</div>}
    </Frame>
  );
}

/* ───────────── 2b. where it hurts ───────────── */
interface Spot { id: string; name: string; what: string; test: string; plan: string; kid: string }
const SPOTS: Spot[] = [
  { id: 'shoulder-r', name: 'Outer shoulder', what: 'Rotator cuff tendon', test: 'Painful arc, passive motion full', plan: 'Advice session, slow loading, no scan at first', kid: 'In a child thrower the growth plate of the upper arm can open. Stop throwing and film it.' },
  { id: 'epicondyle-r', name: 'Outer elbow', what: 'Tennis elbow: wrist extensor tendon', test: 'Pain on gripping and on resisted wrist lifting', plan: 'Explain, change the grip, load slowly. No steroid: worse at a year', kid: 'In a child pitcher the INNER side hurts: pulled growth center. Stop throwing.' },
  { id: 'wrist-r', name: 'Thumb side of the wrist', what: 'de Quervain: two thumb tendons in a tight sleeve', test: 'Thumb in the fist, wrist bent away: sharp pain', plan: 'Thumb splint, lift the baby with flat hands, one or two injections', kid: 'After a fall in a child or teen think of the scaphoid or the growth plate first.' },
  { id: 'mcp4-l', name: 'Palm at the ring finger', what: 'Trigger finger: nodule catches in the first pulley', test: 'Finger locks, then snaps open', plan: 'Injection: 16 of 25 did well in a week against 5 of 25. Ask about diabetes', kid: 'A toddler with a thumb stuck in a bend has a trigger thumb. No injection: hand clinic.' },
  { id: 'trochanter-l', name: 'Side of the hip', what: 'Gluteal tendon, seldom only the bursa', test: 'Pain on lying on it and on standing on one leg for 30 seconds', plan: 'Do not hang on the hip, load slowly: 78 of 100 well at a year', kid: 'Rare. A limp or groin pain in a child is a hip joint problem until shown otherwise.' },
  { id: 'hip-r', name: 'Groin', what: 'The hip joint itself', test: 'Inward turning is lost or hurts', plan: 'Film. On steroids with a normal film: MRI for dead bone', kid: 'Child: infection, Perthes, slipped growth plate. Film both hips, frog-leg view.' },
  { id: 'patella-l', name: 'Front of the kneecap', what: 'Bursa in front of the kneecap, or the tendon below it', test: 'Egg-shaped lump, knee itself bends freely', plan: 'Hot: aspirate before antibiotics. Cool: pad it and leave it', kid: 'Lower pole sore at 10 to 12 years: a pulled growth center, up to 2 years to settle.' },
  { id: 'tubercle-r', name: 'Bump below the kneecap', what: 'Tendon insertion', test: 'Sore on kneeling and stairs', plan: 'In adults often an old bump: pad it', kid: 'Osgood-Schlatter in a growth spurt: 21% of athletes, both sides in 30%. Stay active, stretch.' },
  { id: 'achilles-l', name: 'Back of the heel', what: 'Achilles tendon', test: 'Squeeze the calf: the foot must move. If not, it is torn', plan: 'Slow heel lowering. No steroid at the tendon. Ask about fluoroquinolones', kid: 'Sever disease at 8 to 12 years: squeeze the heel from the sides. Heel cups, stretching.' },
  { id: 'midfoot-r', name: 'Under the inner heel and arch', what: 'Plantar fascia', test: 'First steps in the morning hurt', plan: 'Stretch the fascia, soft heel. 80% are well in a year', kid: 'Flat, stiff, painful foot in a teen: joined foot bones. Film, then CT.' },
];
const STORY: [string, number][] = [['A new father: pain at the thumb side of the wrist when he lifts the baby.', 2], ['A tiler: a cool, soft egg in front of one knee.', 6], ['A 58-year-old woman cannot sleep on her left side. Stairs hurt outside the hip.', 4], ['A tennis player who never plays tennis: the coffee pot hurts the outer elbow.', 1], ['A nurse limps to the bathroom at dawn and is fine by 10.', 9], ['A man on levofloxacin: pain two inches above the heel.', 8], ['A woman with diabetes: her ring finger clicks and sticks each morning.', 3], ['A painter: reaching the middle shelf hurts, the top shelf does not.', 0], ['A man on prednisone for lupus: groin pain, and socks are hard to put on.', 5], ['A 13-year-old jumper: a sore bump below the knee, 7 cm taller this year.', 7]];
function SpotTool() {
  const [id, setId] = useState('epicondyle-r'); const [kid, setKid] = useState(false); const q = useQuiz<string>(1); const st = STORY[(q.seed * 7) % STORY.length]; const sp = SPOTS.find((s) => s.id === id); const marks: Marks = Object.fromEntries(SPOTS.map((s) => [s.id, 'tender' as const])); const right = SPOTS[st[1]];
  return (
    <Frame id="where-it-hurts" title="Where does it hurt?" sub="Tap a ringed spot for the structure, the test and the plan. Then find the spot from the story." src={['wr-plant', 'wr-achil', 'wr-burs', 'wr-apo', 'wr-leap', 'wr-trig']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div><JointMap marks={marks} entheses only={SPOTS.map((s) => s.id).filter((i) => !/epicondyle|trochanter|patella|tubercle|achilles/.test(i))} title="Tap a sore spot" onPick={setId} ring={[id]} /></div>
        <div className="min-w-0 space-y-3">
          <Toggle label="The patient is a child" on={kid} onChange={setKid} />
          {sp ? <Verdict tone={kid ? 'warn' : 'info'} title={kid ? `${sp.name}, in a child` : sp.name}>{kid ? sp.kid : <Rows rows={[['Structure', sp.what], ['Test', sp.test], ['Plan', sp.plan]]} />}</Verdict> : <Verdict tone="info" title="Nothing listed here">This side is the mirror. Tap one of the orange rings.</Verdict>}
          <div className="flex flex-wrap gap-1.5">{SPOTS.map((s) => <Chip key={s.id} on={id === s.id} onClick={() => setId(s.id)}>{s.name}</Chip>)}</div>
        </div>
      </div>
      <div className="mt-4 rounded-xl border p-3"><p className="mb-2 text-sm font-medium">{st[0]}</p><Guess q={q} ask="Which spot?" right={right.id} options={[0, 3, 5, 8].map((k) => SPOTS[(st[1] + k) % SPOTS.length]).sort((a, b) => a.name.localeCompare(b.name)).map((s) => ({ v: s.id, l: s.name }))} />{q.guess && <div className="mt-2 space-y-2"><Verdict tone={q.guess === right.id ? 'ok' : 'warn'} title={right.what}>{right.test}. {right.plan}.</Verdict><Next onClick={q.next}>Next story</Next></div>}</div>
    </Frame>
  );
}

/* ───────────── 2c. numb hand ───────────── */
const ZONES: { id: string; name: string; d: string }[] = [
  { id: 'th', name: 'thumb', d: 'M38,118L14,88Q8,78 16,73Q24,69 31,78L54,104Z' }, { id: 'ix', name: 'index finger', d: 'M50,78L47,30Q47,21 55,21Q63,21 64,30L67,78Z' }, { id: 'mi', name: 'middle finger', d: 'M70,76L70,19Q71,10 79,10Q87,10 87,19L87,76Z' },
  { id: 'rr', name: 'ring finger, thumb side', d: 'M90,77L92,26Q93,18 99.5,18L98.5,77Z' }, { id: 'ru', name: 'ring finger, little finger side', d: 'M98.5,77L99.5,18Q108,18 108,27L107,79Z' }, { id: 'li', name: 'little finger', d: 'M110,82L117,46Q119,38 126,40Q133,42 131,50L125,88Z' },
  { id: 'pr', name: 'palm, thumb side', d: 'M50,80H88V166H64Q56,140 38,120L55,105Z' }, { id: 'pu', name: 'palm, little finger side', d: 'M88,80L110,84L125,92Q122,140 112,166H88Z' },
  { id: 'dt', name: 'back of the finger tips 2 and 3', d: 'M255,48L255,19Q256,10 264,10Q272,10 272,19L272,48ZM278,48L280,30Q280,21 288,21Q296,21 296,30L294,48Z' }, { id: 'dr', name: 'back of the hand, thumb side', d: 'M254,52H272V78L276,78L278,52H295L293,80L288,105L305,120Q287,140 280,166H254Z' }, { id: 'du', name: 'back of the hand, little finger side', d: 'M254,166H230Q220,140 217,92L210,50Q210,42 217,40Q224,38 226,46L233,80L234,27Q234,18 243,18Q251,18 251,26L254,78Z' },
  { id: 'db', name: 'back of the thumb', d: 'M305,118L329,88Q335,78 327,73Q319,69 312,78L289,104Z' },
];
const PAT: Record<string, { n: string; z: string[]; say: string }> = {
  cts: { n: 'Carpal tunnel', z: ['th', 'ix', 'mi', 'rr', 'dt'], say: 'Three and a half fingers, and the palm is spared: its branch runs over the tunnel.' }, high: { n: 'Median nerve higher up', z: ['th', 'ix', 'mi', 'rr', 'dt', 'pr'], say: 'The palm is numb too, so the nerve is hit above the wrist. Test the forearm muscles.' },
  uln: { n: 'Ulnar nerve at the elbow', z: ['ru', 'li', 'pu', 'du'], say: 'Little finger and half the ring finger, front and back. Look at the elbow.' }, rad: { n: 'Radial nerve', z: ['dr', 'db'], say: 'Back of the hand on the thumb side. With a wrist that drops: pressure on the upper arm.' }, glove: { n: 'Glove: both hands', z: ZONES.map((z) => z.id), say: 'No single nerve does this. Think of diabetes, B12, alcohol, and check the feet.' },
};
function MedianTool() {
  const [on, setOn] = useState<string[]>(PAT.cts.z); const [pin, setPin] = useState<'yes' | 'no' | 'na'>('yes'); const [thumb, setThumb] = useState<'weak' | 'ok' | 'na'>('na'); const [pre, setPre] = useState(50); const toggle = (z: string) => setOn((o) => (o.includes(z) ? o.filter((x) => x !== z) : [...o, z]));
  const score = (z: string[]) => z.filter((i) => on.includes(i)).length / Math.max(1, new Set([...z, ...on]).size); const best = Object.values(PAT).map((p) => ({ p, s: score(p.z) })).sort((a, b) => b.s - a.s)[0];
  const d = ['th', 'ix', 'mi'].filter((i) => on.includes(i)).length; const spare = !on.includes('pr') && !on.includes('dr') && !on.includes('li'); const fit = d >= 2 && spare ? 'typical' : d >= 1 ? 'possible' : 'unlikely'; const lrD = fit === 'typical' ? 2.4 : fit === 'unlikely' ? 0.2 : 1; const lrP = pin === 'yes' ? 3.1 : 1, lrT = thumb === 'weak' ? 1.8 : thumb === 'ok' ? 0.5 : 1;
  const steps = [pre / 100]; [lrD, lrP, lrT].forEach((l) => steps.push(postTest(steps[steps.length - 1], l))); const end = steps[3]; const wasted = thumb === 'weak';
  return (
    <Frame id="median-map" title="Draw the numb hand" sub="Tap where it tingles. The map names the nerve, and the tests move the odds." src={['wr-cts', 'wr-cts24', 'wr-splint', 'wr-ctsurg']}>
      <Presets items={Object.values(PAT).map((p) => ({ l: p.n, v: p.z }))} onPick={setOn} label="Pattern:" />
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <svg viewBox="0 0 344 186" className="h-auto w-full" role="group" aria-label="Right hand, palm and back"><title>Right hand: palm on the left, back on the right</title>
            {ZONES.map((z) => <path key={z.id} d={z.d} {...tap(`${z.name}${on.includes(z.id) ? ', numb' : ''}`, on.includes(z.id), () => toggle(z.id))} fill={on.includes(z.id) ? hsl(262) : 'hsl(var(--muted))'} fillOpacity={on.includes(z.id) ? 0.8 : 1} stroke="currentColor" strokeOpacity={0.55} strokeWidth={1.2} />)}
            <g fontSize={11} fill="currentColor" textAnchor="middle"><text x={82} y={181}>palm</text><text x={262} y={181}>back</text></g>
          </svg>
          <Verdict tone="info" title={on.length ? `Closest pattern: ${best.p.n}` : 'Tap the numb parts'}>{on.length ? best.p.say : 'Ask the person to shade the drawing themselves before you touch the hand.'}</Verdict>
        </div>
        <div className="space-y-3">
          <Slider label="Your guess before testing" value={pre} min={5} max={90} step={5} unit="%" onChange={setPre} />
          <Segmented label="Pinprick over the index finger" value={pin} options={[{ v: 'yes', l: 'Less than little finger' }, { v: 'no', l: 'Same' }, { v: 'na', l: 'Not tested' }]} onChange={setPin} /><Segmented label="Thumb lifted off the palm against you" value={thumb} options={[{ v: 'weak', l: 'Weak' }, { v: 'ok', l: 'Strong' }, { v: 'na', l: 'Not tested' }]} onChange={setThumb} />
          <div className="space-y-1.5 text-sm">{[['Before', steps[0], ''], ['Drawing', steps[1], `${fit}, × ${lrD}`], ['Pinprick', steps[2], pin === 'yes' ? '× 3.1' : 'no weight given'], ['Thumb', steps[3], lrT === 1 ? 'not tested' : `× ${lrT}`]].map(([n, v, w]) => <div key={String(n)}><div className="flex justify-between"><span>{n} <span className="text-xs text-muted-foreground">{w}</span></span><span className="font-semibold tabular-nums">{Math.round(Number(v) * 100)}%</span></div><div className="h-2 rounded-full bg-muted"><div className="h-2 rounded-full" style={{ width: `${Number(v) * 100}%`, background: hsl(262) }} /></div></div>)}</div>
          <Verdict tone={wasted ? 'stop' : end > 0.7 ? 'ok' : end > 0.3 ? 'warn' : 'info'} title={wasted ? 'Weak thumb: refer for release now' : end > 0.7 ? 'Treat as carpal tunnel syndrome' : end > 0.3 ? 'Unclear: nerve conduction or ultrasound' : 'Look elsewhere: neck, elbow, whole nerves'}>{wasted ? 'Muscle loss may not come back. Splints are for the mild stage.' : end > 0.7 ? 'Night splint in neutral, or one injection: better at 6 weeks, equal at 6 months. Surgery worked in 80 against 54 of 100 at 3 months.' : 'Phalen and Tinel are not on this list because they hardly move the odds.'}</Verdict>
          <p className="text-xs text-muted-foreground">Ratios were measured one at a time. Multiplying them overstates the result somewhat.</p>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 2d. inject or move ───────────── */
const TRI = { elbow: { n: 'Tennis elbow, 185 people', w: 6, a: [92, 47, 32], b: [69, 91, 83], k: 'physical therapy', more: 'A second trial of 165 agreed: after steroid 54% relapsed within a year, after placebo injection 12%.' }, hip: { n: 'Side of the hip, 204 people', w: 8, a: [58, 77, 29], b: [57, 78, 52], k: 'education + exercise', more: 'Here the injection did not backfire, but training won at both times.' } } as const;
function InjectTool() {
  const [id, setId] = useState<'elbow' | 'hip'>('elbow'); const [w, setW] = useState(6); const x = TRI[id]; const at = (i: number) => { const f = Math.min(1, Math.max(0, (w - x.w) / (52 - x.w))); return x.a[i] + (x.b[i] - x.a[i]) * f; }; const v = [at(0), at(1), at(2)]; const names = ['injection', x.k, 'waiting']; const hue = [352, 150, 220]; const top = v.indexOf(Math.max(...v));
  return (
    <Frame id="inject-or-move" title="Good by Friday, or good next year?" sub="Share of people who call themselves much better. Trials measured twice; the lines between are ours." src={['wr-smidt', 'wr-coombes', 'wr-leap', 'wr-grasp']}>
      <Segmented value={id} options={[{ v: 'elbow', l: 'Tennis elbow' }, { v: 'hip', l: 'Side of the hip' }]} onChange={(i) => { setId(i); setW(TRI[i].w); }} />
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="min-w-0"><Trend h={216} x={[0, 52]} y={[0, 100]} xLabel="Weeks" yLabel="% much better" title={`${x.n}: success over a year`} now={w} xTicks={[x.w, 26, 52]} series={names.map((n, i) => ({ name: n, pts: [[x.w, x.a[i]], [52, x.b[i]]] as [number, number][], hue: hue[i], dots: true }))} /><Key items={names.map((n, i) => ({ label: n, hue: hue[i] }))} /><div className="mt-3"><Slider label="Look at week" value={w} min={x.w} max={52} unit="" onChange={setW} /></div></div>
        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-2">{names.map((n, i) => <Stat key={n} label={n} value={`${Math.round(v[i])}%`} tone={hsl(hue[i])} />)}</div>
          <Crowd n={100} title={`Of 100 people who choose ${names[top]}`} groups={[{ count: Math.round(v[top]), label: `better with ${names[top]} (the best at week ${w})`, hue: hue[top] }]} />
          <Verdict tone={id === 'elbow' && w > 30 ? 'stop' : 'info'} title={id === 'elbow' ? (w < 20 ? 'The injection looks like the winner' : 'The injection falls behind doing nothing') : 'Training leads from start to end'}>{x.more}</Verdict>
          <p className="text-sm text-muted-foreground">Cuff pain (708 people): no lasting gain from an injection, and one good advice session matched a course of exercise. Carpal tunnel: injection ahead at 6 weeks, level at 6 months.</p>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 3a. nineteen areas ───────────── */
/** Front figure at x 86 (the person's right is on the left), back figure at x 254 (the person's right is on the right). */
function Body19({ on, onTap }: { on: string[]; onTap: (id: string) => void }) {
  const side = (s: 'l' | 'r', x: number) => 86 + (s === 'l' ? x : -x); const back = (s: 'l' | 'r', x: number) => 254 + (s === 'l' ? -x : x);
  const part = (id: string, el: ReactElement) => { const q = on.includes(id); return <g key={id} {...tap(`${AREA[id].name}${q ? ', painful' : ''}`, q, () => onTap(id))} fill={q ? hsl(AREA[id].counts ? 352 : 28) : 'hsl(var(--card))'} stroke="currentColor" strokeOpacity={0.5} strokeWidth={1.2}>{el}</g>; };
  const still = (el: ReactElement, k: string) => <g key={k} className="fill-muted" stroke="currentColor" strokeOpacity={0.2}>{el}</g>; const R = (x: number, y: number, w: number, h: number, r = 7) => <rect x={x - w / 2} y={y} width={w} height={h} rx={r} />;
  return (
    <svg viewBox="0 0 340 268" className="h-auto w-full" role="group" aria-label="Front and back of a figure with 19 areas"><title>Front and back of a figure with 19 areas to tap</title>
      {still(<circle cx={86} cy={23} r={18} />, 'h1')}{still(<circle cx={254} cy={23} r={18} />, 'h2')}
      {(['l', 'r'] as const).map((s) => <g key={s}>{part(`jaw-${s}`, <path d={`M86,${26}H${side(s, 17)}Q${side(s, 15)},41 86,42Z`} />)}{part(`sho-${s}`, <ellipse cx={side(s, 31)} cy={64} rx={14} ry={11} />)}{part(`uarm-${s}`, R(side(s, 43), 75, 14, 40))}{part(`larm-${s}`, R(side(s, 47), 117, 13, 44))}{part(`uleg-${s}`, R(side(s, 13), 153, 22, 47))}{part(`lleg-${s}`, R(side(s, 13), 203, 18, 48))}
        {still(<ellipse cx={back(s, 31)} cy={64} rx={14} ry={11} />, 'b1')}{still(R(back(s, 43), 75, 14, 40), 'b2')}{still(R(back(s, 47), 117, 13, 44), 'b3')}{still(R(back(s, 13), 160, 22, 42), 'b4')}{still(R(back(s, 13), 204, 18, 47), 'b5')}</g>)}
      {part('neck', R(86, 43, 16, 12, 3))}{part('chest', R(86, 57, 42, 42))}{part('belly', R(86, 101, 42, 50))}{still(R(254, 43, 16, 12, 3), 'n2')}{part('uback', R(254, 57, 42, 42))}{part('lback', R(254, 101, 42, 30))}
      {(['l', 'r'] as const).map((s) => <g key={`hip${s}`}>{part(`hip-${s}`, <ellipse cx={back(s, 13)} cy={146} rx={14} ry={14} />)}</g>)}
      <g fontSize={11} fill="currentColor" textAnchor="middle"><text x={86} y={265}>front</text><text x={254} y={265}>back</text></g>
    </svg>
  );
}
const REG = ['left upper', 'right upper', 'left lower', 'right lower', 'axis'];
interface FmIn { ids: string[]; tired: number; wake: number; think: number; head: boolean; gut: boolean; low: boolean; months: number }
const FMP: { l: string; v: FmIn }[] = [
  { l: 'Cleaner, 44', v: { ids: ['neck', 'sho-l', 'sho-r', 'uarm-l', 'uarm-r', 'uback', 'lback', 'hip-l', 'hip-r', 'uleg-l', 'uleg-r'], tired: 3, wake: 3, think: 2, head: true, gut: false, low: false, months: 24 } },
  { l: 'Teen, 15', v: { ids: ['neck', 'sho-l', 'sho-r', 'lback', 'uleg-l', 'uleg-r'], tired: 3, wake: 3, think: 2, head: true, gut: false, low: false, months: 9 } },
  { l: 'One bad shoulder', v: { ids: ['neck', 'sho-r', 'uarm-r', 'larm-r', 'uback', 'jaw-r', 'chest'], tired: 2, wake: 2, think: 1, head: true, gut: false, low: false, months: 6 } },
  { l: 'After the flu, 4 weeks', v: { ids: ['neck', 'sho-l', 'sho-r', 'uback', 'lback', 'uleg-l', 'uleg-r', 'lleg-l', 'lleg-r'], tired: 3, wake: 2, think: 1, head: true, gut: false, low: false, months: 1 } },
];
function WpiTool() {
  const [x, setX] = useState<FmIn>(FMP[0].v); const set = (q: Partial<FmIn>) => setX((o) => ({ ...o, ...q })); const s = sss(x); const f = fmRule(x.ids, s, x.months); const hit = REG.map((_, r) => x.ids.some((i) => AREA[i].counts && AREA[i].region === r)); const need = f.wpi >= 7 ? 5 : f.wpi >= 4 ? 9 : 0;
  return (
    <Frame id="wpi-map" title="Nineteen areas, one rule" sub="Tap where it has hurt in the past week. Orange areas count for the sum but not for the regions." src={['wr-fm16', 'wr-fmtab']}>
      <Presets items={FMP} onPick={setX} label="Patient:" />
      <div className="grid gap-4 md:grid-cols-2">
        <div><Body19 on={x.ids} onTap={(i) => set({ ids: x.ids.includes(i) ? x.ids.filter((k) => k !== i) : [...x.ids, i] })} /><div className="mt-2 flex flex-wrap justify-center gap-1.5 text-xs">{REG.map((r, i) => <span key={r} className={cn('rounded-full border px-2 py-0.5', hit[i] ? 'border-rose-500 bg-rose-500/15 font-semibold' : 'text-muted-foreground')}>{hit[i] ? '✓ ' : ''}{r}</span>)}</div></div>
        <div className="space-y-3">
          {([['tired', 'Tiredness'], ['wake', 'Waking unrefreshed'], ['think', 'Trouble thinking or remembering']] as const).map(([k, l]) => <Slider key={k} label={l} value={x[k]} min={0} max={3} hint={['none', 'mild or now and then', 'moderate, often', 'severe, all the time'][x[k]]} onChange={(v) => set({ [k]: v })} />)}
          <div className="flex flex-wrap gap-1.5"><Chip on={x.head} onClick={() => set({ head: !x.head })}>Headache</Chip><Chip on={x.gut} onClick={() => set({ gut: !x.gut })}>Lower belly pain or cramps</Chip><Chip on={x.low} onClick={() => set({ low: !x.low })}>Depression</Chip></div>
          <Slider label="For how long" value={x.months} min={0} max={36} unit=" months" onChange={(months) => set({ months })} />
          <div className="grid grid-cols-3 gap-2"><Stat label="Areas (WPI)" value={`${f.wpi} / 19`} tone={hsl(352)} /><Stat label="Symptoms (SSS)" value={`${s} / 12`} tone={hsl(262)} /><Stat label="Regions" value={`${f.regions} / 5`} /></div>
          <Verdict tone={f.met ? 'warn' : 'info'} title={f.met ? 'Meets the 2016 rule for fibromyalgia' : 'Does not meet the rule today'}>
            <ul className="list-disc space-y-0.5 pl-4"><li>{f.points ? `Areas ${f.wpi} with symptoms ${s}: enough.` : need ? `With ${f.wpi} areas the symptom score must be ${need} or more. It is ${s}.` : f.wpi < 4 ? `Fewer than 4 areas: too few, whatever the symptoms.` : ''}</li><li>{f.spread ? `Pain in ${f.regions} of 5 regions: widespread.` : `Only ${f.regions} of 5 regions: this is regional pain. Examine that part.`}</li><li>{f.time ? 'Three months or longer.' : 'Shorter than 3 months: look for infection, drugs, thyroid, and ask again.'}</li><li>Other diseases do not exclude it, and it does not exclude them. Examine the joints.</li></ul>
          </Verdict>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 3b. the volume knob ───────────── */
const SIG: [string, number][] = [['Light touch', 1.3], ['Climbing stairs', 2.2], ['Sore knee', 4]];
const KN0: Knob = { sleep: 0.9, stress: 0.7, still: 0.8, other: 0.3 };
function KnobTool() {
  const [k, setK] = useState<Knob>(KN0); const [go, setGo] = useState<Knob>({ sleep: 0.3, stress: 0.5, still: 0.2, other: 0.3 }); const c = useClock({ rate: 3, max: 24 }); const g = gainAt(k, go, c.t); const g0 = gainTarget(k); const dial = -130 + ((g - 1) / 1.85) * 260; const set = (q: Partial<Knob>) => { c.setRunning(false); c.setT(0); setK((o) => ({ ...o, ...q })); };
  const line = (v: number) => Array.from({ length: 25 }, (_, w) => [w, heard(v, gainAt(k, go, w))] as [number, number]); const H = [204, 150, 28];
  const P: [string, Partial<Knob>, Knob][] = [['Walk a little each day', { still: 0.15 }, go], ['Sleep plan', { sleep: 0.25 }, go], ['Coping skills', { stress: 0.25 }, go], ['Calm the arthritis', { other: 0.05 }, go]];
  return (
    <Frame id="volume-knob" title="The volume knob" sub="A teaching model of pain amplification, not a measurement. Same signals, different gain." src={['wr-fmeular', 'wr-fmex', 'wr-taichi']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <svg viewBox="0 0 340 190" className="h-auto w-full" role="img" aria-label="Signals before and after the amplifier"><title>{`Signals in, amplifier at ${g.toFixed(1)} times, pain out`}</title>
            <g fontSize={11} fill="currentColor"><text x={44} y={14} textAnchor="middle">from the body</text><text x={170} y={14} textAnchor="middle">cord and brain</text><text x={286} y={14} textAnchor="middle">what is felt</text></g>
            {SIG.map(([n, v], i) => { const o = heard(v, g); const y = 42 + i * 46; return <g key={n}><text x={8} y={y - 5} fontSize={10.5} fill="currentColor">{n}</text><rect x={8} y={y} width={v * 8.4} height={12} rx={3} fill={hsl(H[i])} /><path d={`M${14 + v * 8.4},${y + 6}H122`} stroke={hsl(H[i])} strokeWidth={Math.max(1, v)} opacity={0.35} /><path d={`M218,${y + 6}H240`} stroke={hsl(H[i])} strokeWidth={Math.max(1, o)} opacity={0.45} /><rect x={242} y={y} width={o * 8.8} height={12} rx={3} fill={hsl(o >= 3 ? 352 : H[i])} /><text x={336} y={y + 25} fontSize={10.5} textAnchor="end" fill="currentColor">{`${o.toFixed(1)}${o >= 3 ? ' hurts' : ' fine'}`}</text></g>; })}
            <path d="M268.4,28V176" stroke="currentColor" strokeDasharray="3 3" strokeOpacity={0.6} /><text x={266} y={187} fontSize={10} textAnchor="middle" fill="currentColor">pain line</text>
            <circle cx={170} cy={94} r={42} className="fill-muted" stroke="currentColor" strokeOpacity={0.5} strokeWidth={2} /><g transform={`rotate(${dial.toFixed(1)} 170 94)`}><path d="M170,92V60" stroke={hsl(262)} strokeWidth={6} strokeLinecap="round" /></g><circle cx={170} cy={94} r={9} fill={hsl(262)} /><text x={170} y={154} fontSize={14} fontWeight={700} textAnchor="middle" fill="currentColor">{`× ${g.toFixed(1)}`}</text><text x={132} y={136} fontSize={10} fill="currentColor">1</text><text x={204} y={136} fontSize={10} fill="currentColor">3</text>
          </svg>
          <Trend h={176} x={[0, 24]} y={[0, 10]} xLabel="Weeks of the plan" yLabel="felt, 0 to 10" title="Felt signals over 24 weeks" now={c.t} band={{ lo: 0, hi: 3, label: 'does not hurt' }} series={SIG.map(([n, v], i) => ({ name: n, pts: line(v), hue: H[i] }))} /><Key items={SIG.map(([n], i) => ({ label: n, hue: H[i] }))} />
        </div>
        <div className="space-y-3">
          <h4 className="text-sm font-semibold">Life today</h4>
          {([['sleep', 'Broken sleep'], ['stress', 'Stress, fear, low mood'], ['still', 'Inactivity'], ['other', 'Another painful disease']] as const).map(([key, l]) => <Slider key={key} label={l} value={Math.round(k[key] * 100)} min={0} max={100} step={5} unit="%" onChange={(v) => set({ [key]: v / 100 })} />)}
          <h4 className="text-sm font-semibold">The plan: tap what you start</h4>
          <div className="flex flex-wrap gap-1.5">{P.map(([l, q]) => { const key = Object.keys(q)[0] as keyof Knob; const val = q[key] as number; const isOn = go[key] <= val + 0.11 && go[key] < k[key]; return <Chip key={l} on={isOn} onClick={() => { c.setT(0); setGo((o) => ({ ...o, [key]: isOn ? k[key] : Math.min(val, k[key]) })); }}>{l}</Chip>; })}</div>
          <PlayBar c={c} label="Run 24 weeks" />
          <Verdict tone={c.t < 1 ? 'info' : g < g0 - 0.25 ? 'ok' : 'warn'} title={c.t < 1 ? `The knob is at ${g0.toFixed(1)} times` : `Week ${Math.round(c.t)}: from ${g0.toFixed(1)} to ${g.toFixed(1)} times`}>{heard(1.3, g) >= 3 ? 'Even a hug hurts: allodynia. ' : 'Light touch stays below the line. '}The knee itself is the same in every frame. In trials aerobic exercise took off about 11 of 100 points, so real steps are smaller than hopes. Several small turns add up.</Verdict>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 3c. arthritis or amplifier ───────────── */
const PW: Record<PlusDx, [string, string]> = { inflamed: ['Inflammation', 'Swollen joints, raised CRP and blood flow on ultrasound. Treat the arthritis to target.'], amplified: ['Amplified pain', 'Many tender joints, almost none swollen, normal CRP, quiet scan. A new biologic would add risk and no relief. Treat fibromyalgia.'], both: ['Both', 'Real swelling AND pain far beyond it. Treat the arthritis, and tell the person now that some pain will stay and has its own treatment.'] };
function PlusTool() {
  const q = useQuiz<PlusDx>(1); const c = useMemo(() => plusCase(q.seed), [q.seed]); const [scan, setScan] = useState(false); const bar: [string, number, number, number, string][] = [['Tender joints', c.tender, 28, 28, ''], ['Swollen joints', c.swollen, 28, 204, ''], ['CRP', c.crp, 50, 352, ' mg/L'], ['Patient global', c.pg, 10, 262, ' of 10']];
  return (
    <Frame id="fm-plus" title="High score: fire or volume?" sub="Every patient has rheumatoid arthritis and says it is bad. Find what drives the score." src={['wr-fmra', 'wr-das', 'wr-fm16']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2"><Stat label="DAS28-CRP" value={r1(c.das)} tone={hsl(c.das > 5.1 ? 352 : c.das > 3.2 ? 38 : 150)} /><Stat label="Morning stiffness" value={`${c.stiff} min`} /></div>
          {bar.map(([n, v, m, h, u]) => <div key={n} className="text-sm"><div className="flex justify-between"><span>{n}</span><span className="font-semibold tabular-nums">{v}{u}</span></div><div className="h-2.5 rounded-full bg-muted"><div className="h-2.5 rounded-full" style={{ width: `${Math.min(100, (v / m) * 100)}%`, background: hsl(h) }} /></div></div>)}
          <Rows rows={[['Painful areas (WPI)', `${c.wpi} of 19`], ['Symptom score (SSS)', `${c.sss} of 12`], ['Ultrasound', scan || q.guess ? c.scan : 'not done']]} />{!scan && !q.guess && <Button variant="soft" onClick={() => setScan(true)}>Scan the joints</Button>}
        </div>
        <div className="space-y-3">
          <Guess q={q} ask="What drives it?" right={c.dx} options={[{ v: 'inflamed', l: 'Inflammation' }, { v: 'amplified', l: 'Amplified pain' }, { v: 'both', l: 'Both' }]} />
          {q.guess && <><Verdict tone={q.guess === c.dx ? 'ok' : 'warn'} title={PW[c.dx][0]}>{PW[c.dx][1]}</Verdict>
            <svg viewBox="0 0 340 78" className="h-auto w-full" role="img" aria-label="Part of the score that pain amplification adds"><title>{`Score ${r1(c.das)}; about ${r1(c.das0)} if tenderness matched swelling`}</title><rect x={10} y={22} width={r1(c.das0) * 38} height={20} rx={3} fill={hsl(352)} /><rect x={10 + r1(c.das0) * 38} y={22} width={Math.max(0, (r1(c.das) - r1(c.das0)) * 38)} height={20} rx={3} fill={hsl(262)} /><path d={`M${10 + 3.2 * 38},14V50`} stroke="currentColor" strokeDasharray="3 3" /><text x={10 + 3.2 * 38} y={11} fontSize={10.5} textAnchor="middle" fill="currentColor">low activity ends at 3.2</text><text x={10} y={64} fontSize={10.5} fill="currentColor">{`red: ${r1(c.das0)} from inflammation`}</text><text x={330} y={64} fontSize={10.5} textAnchor="end" fill="currentColor">{`violet: +${r1(r1(c.das) - r1(c.das0))} from tenderness, global`}</text></svg>
            <p className="text-sm text-muted-foreground">In pooled studies fibromyalgia adds 1.24 points to DAS28 (1.10 to 1.37) with no change in ESR. It is there in about 21 of 100 people with rheumatoid arthritis. More on the scores: <Go id="ra-activity">counting activity</Go>.</p><Next onClick={() => { q.next(); setScan(false); }} /></>}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 3d. what each drug gives ───────────── */
function DrugTool() {
  const [id, setId] = useState('preg'); const [deep, setDeep] = useState(false); const d = FMDRUGS.find((x) => x.id === id) ?? FMDRUGS[0]; const use = deep && d.d50 ? d.d50 : d.d30 ?? [0, 0]; const extra = use[0] - use[1]; const half = deep && !!d.d50;
  return (
    <Frame id="fm-drugs" title="A hundred people take the tablet" sub="Who feels clearly better, who would have anyway, and who does not." src={['wr-preg', 'wr-preglab', 'wr-miln', 'wr-milnlab', 'wr-duloteen', 'wr-dulo', 'wr-ton', 'wr-ton2']}>
      <div className="flex flex-wrap gap-1.5">{FMDRUGS.map((x) => <Chip key={x.id} on={x.id === id} onClick={() => setId(x.id)}>{x.name}</Chip>)}</div>
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="space-y-3">
          <Segmented value={deep ? 'd50' : 'd30'} options={[{ v: 'd30', l: 'Pain down by 30%' }, { v: 'd50', l: 'Pain down by half' }]} onChange={(v) => setDeep(v === 'd50')} />
          <Crowd n={100} title={`${d.name}: ${use[0]} of 100 with the drug, ${use[1]} of 100 with placebo`} groups={[{ count: use[1], label: 'better on placebo too', hue: 204 }, { count: extra, label: 'better because of the drug', hue: 150 }]} />
          {deep && !d.d50 && <p className="text-sm text-muted-foreground">No 50% figure in the abstract. The 30% figure is shown.</p>}
        </div>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2"><Stat label={`Relief of ${half ? '50' : '30'}%: extra people`} value={`${extra} of 100`} tone={hsl(150, 60, 42)} /><Stat label="Treat this many for one" value={Math.ceil(nnt(use[0], use[1]))} /></div>
          <Verdict tone="info" title={d.name}><Rows rows={[['Dose', d.dose], ['Price', d.harm]]} /></Verdict>
          <p className="text-sm">Duloxetine 60 mg in adults: 1 extra person in 8 reaches 50% relief (interval 4 to 21). That review gives the ratio, not the two rates.</p>
          <p className="text-sm text-muted-foreground">Number needed to treat = 100 ÷ (drug % − placebo %), rounded up. Agree on a date to judge: 8 to 12 weeks. No change means stop, not add.</p>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 4a. bone over six years ───────────── */
const DN: Record<Drug, string> = { none: 'None', oral: 'Tablet', zol: 'Zoledronic', deno: 'Denosumab', teri: 'Teriparatide' };
function BoneTool() {
  const [b, setB] = useState<BoneIn>({ dose: 10, months: 24, drug: 'none', start: 3, stop: 99, follow: true }); const [m, setM] = useState(24); const set = (q: Partial<BoneIn>) => setB((o) => ({ ...o, ...q })); const path = useMemo(() => bonePath(b), [b]), bare = useMemo(() => bonePath({ ...b, drug: 'none' }), [b]); const c = useClock({ rate: 9, max: 72 }); const { t, running } = c; useEffect(() => { if (running) setM(Math.round(t)); }, [t, running]);
  const v = path[m][1]; const on = m <= b.months; const rr = fracRatio(on ? b.dose : 0); const reb = b.drug === 'deno' && !b.follow && m > b.stop && m <= b.stop + 14; const holes = Math.min(1, Math.max(0, (104 - v) / 24));
  const marks = [...(b.drug !== 'none' ? [{ t: b.start, label: 'bone drug', hue: 150 }] : []), { t: b.months, label: 'steroid off', hue: 28 }, ...(b.drug !== 'none' && b.stop < 72 ? [{ t: b.stop, label: 'drug off', hue: 352 }] : [])];
  return (
    <Frame id="bone-years" title="Six years of bone" sub="A teaching model of spine density. Loss follows the reviews (up to 12% in year one), gains follow the head-to-head trials." src={['wr-loss', 'wr-staa', 'wr-dris', 'wr-zol', 'wr-teri', 'wr-stop', 'wr-gloria']}>
      <Presets<[BoneIn, number]> items={[{ l: 'No protection', v: [{ dose: 20, months: 24, drug: 'none', start: 3, stop: 99, follow: true }, 12] }, { l: 'Protected early', v: [{ dose: 20, months: 24, drug: 'zol', start: 1, stop: 99, follow: true }, 24] }, { l: 'Started too late', v: [{ dose: 20, months: 36, drug: 'oral', start: 24, stop: 99, follow: true }, 36] }, { l: 'Denosumab just stopped', v: [{ dose: 7.5, months: 30, drug: 'deno', start: 2, stop: 36, follow: false }, 46] }]} onPick={([x, mm]) => { c.setRunning(false); setB(x); setM(mm); }} label="Plan:" />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <Trend h={230} x={[0, 72]} y={[76, 120]} xLabel="Years" yLabel="Spine density, % of the start" title="Spine bone density over six years" now={m} xTicks={[0, 12, 24, 36, 48, 60, 72]} fmtX={(x) => String(x / 12)} marks={marks} series={[...(b.drug !== 'none' ? [{ name: 'no drug', pts: bare, hue: 220, dash: true, faint: true }] : []), { name: 'this plan', pts: path, hue: reb ? 352 : 30 }]} /><Key items={[{ label: 'this plan', hue: reb ? 352 : 30 }, ...(b.drug !== 'none' ? [{ label: 'without a bone drug', hue: 220, dash: true }] : [])]} />
          <Slider label="Month" value={m} min={0} max={72} onChange={(x) => { c.setRunning(false); setM(x); }} /><PlayBar c={c} label="Play six years" />
          <svg viewBox="0 0 340 110" className="h-auto w-full" role="img" aria-label="Spongy bone inside a vertebra"><title>{`Spongy bone at ${v.toFixed(0)}% of the start`}</title>
            <rect x={60} y={8} width={220} height={94} rx={9} fill={hsl(352, 45, 78)} stroke={hsl(36, 45, 50)} strokeWidth={5} /><g stroke={hsl(40, 52, 82)} strokeLinecap="round">{Array.from({ length: 10 }, (_, i) => <path key={`v${i}`} d={`M${76 + i * 21},12V98`} strokeWidth={7 - 4.6 * holes} />)}{Array.from({ length: 4 }, (_, r) => Array.from({ length: 9 }, (_, i) => ((r * 5 + i * 7) % 10) / 10 >= holes * 0.95 && <path key={`h${r}-${i}`} d={`M${76 + i * 21},${26 + r * 20}h21`} strokeWidth={6 - 3.6 * holes} />))}</g><text x={30} y={60} fontSize={11} textAnchor="middle" fill="currentColor">struts</text>
          </svg>
        </div>
        <div className="space-y-3">
          <Slider label="Prednisone" value={b.dose} min={0} max={40} step={2.5} unit=" mg a day" onChange={(dose) => set({ dose })} /><Slider label="Steroids for" value={b.months} min={3} max={60} step={3} unit=" months" onChange={(months) => set({ months })} />
          <Segmented label="Bone drug" value={b.drug} options={(Object.keys(DN) as Drug[]).map((d) => ({ v: d, l: DN[d] }))} onChange={(drug) => set({ drug, stop: drug === 'teri' ? Math.min(72, b.start + 24) : 99 })} />
          {b.drug !== 'none' && <><Slider label="Bone drug starts in month" value={b.start} min={0} max={30} onChange={(start) => set({ start, stop: b.stop < 99 ? Math.max(start + 6, b.stop) : 99 })} />{(b.drug === 'deno' || b.drug === 'teri') && <><Toggle label="Stop it" hint={`in month ${b.stop < 99 ? b.stop : 36}`} on={b.stop < 99} onChange={(s) => set({ stop: s ? Math.max(36, b.start + 6) : 99 })} />{b.stop < 99 && <Toggle label="Bisphosphonate after the last dose" on={b.follow} onChange={(follow) => set({ follow })} />}</>}</>}
          <div className="grid grid-cols-3 gap-2"><Stat label="Spine density" value={`${v - 100 >= 0 ? '+' : '−'}${Math.abs(v - 100).toFixed(1)}%`} tone={hsl(v < 96 ? 352 : 150, 60, 45)} /><Stat label="Spine fractures, rate" value={`× ${rr.spine.toFixed(1)}`} /><Stat label="Hip fractures, rate" value={`× ${rr.hip.toFixed(1)}`} /></div>
          <p className="text-xs text-muted-foreground">The rates compare people on this dose with people not on steroids, before any bone drug (UK cohort). Doses above 7.5 mg share one value, so at 30 mg the truth is higher.</p>
          <Verdict tone={reb ? 'stop' : v < 94 ? 'warn' : 'ok'} title={reb ? 'Rebound: vertebrae break in clusters now' : v < 94 ? 'Bone is being lost' : 'Bone is holding'}>{reb ? 'After stopping denosumab the spine fracture rate went from 1.2 to 7.1 per 100 people a year, and 61% of those who broke one broke more. Switch on the follow-on drug.' : m <= 12 && b.drug === 'none' && b.dose >= 5 ? 'The first months are the steepest. This is why the first check belongs in month 1 to 6.' : b.drug !== 'none' && b.start > 12 ? 'The drug works, but it started after the steep part had passed.' : !on ? 'Steroids are off. The fracture risk falls soon, and density comes back in part.' : 'The lowest dose that controls the disease is the first bone drug.'}</Verdict>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 4b. risk tier ───────────── */
const TH = { low: 150, moderate: 50, high: 28, 'very high': 352 } as const;
const TP: { l: string; v: TierIn }[] = [{ l: 'Man, 62, 10 mg', v: { group: 'older', dose: 10, months: 6, t: -1.5, z: -0.8, major: 18, hip: 2.6, fx: false } }, { l: 'Silent fracture', v: { group: 'older', dose: 5, months: 12, t: -1.9, z: -0.5, major: 14, hip: 1.6, fx: true } }, { l: 'Lupus, 26 years', v: { group: 'young', dose: 40, months: 3, t: -0.6, z: -0.8, major: 0, hip: 0, fx: false } }, { l: 'Child, 9, no fracture', v: { group: 'child', dose: 15, months: 6, t: 0, z: -1.2, major: 0, hip: 0, fx: false } }, { l: 'Child, 11, two vertebrae', v: { group: 'child', dose: 20, months: 8, t: 0, z: -1.8, major: 0, hip: 0, fx: true } }];
function TierTool() {
  const [x, setX] = useState<TierIn>(TP[0].v); const set = (q: Partial<TierIn>) => setX((o) => ({ ...o, ...q })); const r = tier(x); const f = fraxAdj(x.major, x.hip, x.dose); const order = ['low', 'moderate', 'high', 'very high'] as const; const at = order.indexOf(r.tier); const kid = x.group === 'child';
  const todo = kid ? (x.fx ? ['Bisphosphonate by mouth or vein with a bone specialist, if steroids of 0.1 mg/kg a day or more go on for over 3 months', 'Vitamin D and calcium corrected first', 'Less steroid: start a sparing drug'] : ['No bone drug: the guideline advises against it', 'Calcium 1,000 to 1,300 mg by age, vitamin D, active play', 'Side view of the spine now and then yearly: almost half of fractures are silent'])
    : r.tier === 'very high' ? ['Teriparatide or abaloparatide first, then a follow-on drug', x.group === 'older' ? 'Or denosumab or a bisphosphonate if cost, kidney or choice say so' : 'Or a bisphosphonate or denosumab. Ask about pregnancy plans first', 'Romosozumab only if nothing else is tolerated, and not within 12 months of a heart attack or stroke'] : r.tier === 'high' ? ['Denosumab, teriparatide or abaloparatide ahead of bisphosphonates', 'A bisphosphonate is still strongly better than nothing'] : r.tier === 'moderate' ? ['A bisphosphonate, denosumab or teriparatide: choose together', 'Not romosozumab, not raloxifene'] : ['No bone drug', 'Calcium 1,000 to 1,200 mg, vitamin D, weight-bearing exercise', 'Look again in 1 to 2 years while steroids go on'];
  return (
    <Frame id="giop-tier" title="Which tier, which drug?" sub="ACR 2022, for prednisone 2.5 mg a day or more for over 3 months." src={['wr-giop', 'wr-frax']}>
      <Presets items={TP} onPick={setX} label="Patient:" />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-3">
          <Segmented label="Age" value={x.group} options={[{ v: 'child', l: '4 to 17' }, { v: 'young', l: '18 to 39' }, { v: 'older', l: '40 and over' }]} onChange={(group) => set({ group })} />
          <Slider label="Prednisone" value={x.dose} min={2.5} max={60} step={2.5} unit=" mg a day" onChange={(dose) => set({ dose })} /><Slider label="Months at about this dose" value={x.months} min={1} max={12} onChange={(months) => set({ months })} hint={`${r1(gramsYear(x.dose, x.months))} g in the year`} /><Toggle label="Fragility fracture, also a silent vertebra" on={x.fx} onChange={(fx) => set({ fx })} />
          {x.group === 'older' && <><Slider label="T-score (lowest site)" value={x.t} min={-5} max={2} step={0.1} onChange={(t) => set({ t })} /><Slider label="FRAX major, steroid box ticked" value={x.major} min={1} max={50} unit="%" onChange={(major) => set({ major })} /><Slider label="FRAX hip" value={x.hip} min={0.1} max={15} step={0.1} unit="%" onChange={(hip) => set({ hip })} /></>}
          {x.group === 'young' && <Slider label="Z-score" value={x.z} min={-5} max={2} step={0.1} hint="FRAX is not valid under 40" onChange={(z) => set({ z })} />}
        </div>
        <div className="space-y-3">
          {kid ? <p className="rounded-xl bg-muted/60 p-3 text-sm">Children have no tiers. One question decides: an osteoporotic fracture, yes or no.</p> : <svg viewBox="0 0 340 92" className="h-auto w-full" role="img" aria-label={`Risk tier: ${r.tier}`}><title>{`Risk tier: ${r.tier}`}</title>{order.map((o, i) => <g key={o}><rect opacity={i === at ? 1 : 0.28} x={4 + i * 84} y={58 - i * 14} width={80} height={24 + i * 14} rx={6} fill={hsl(TH[o], 65, 45)} /><text x={44 + i * 84} y={76} fontSize={12} fontWeight={i === at ? 700 : 400} textAnchor="middle" fill={i === at ? 'hsl(0 0% 100%)' : 'currentColor'}>{o}</text>{i === at && <path d={`M${36 + i * 84},${46 - i * 14}h16l-8,9z`} fill="currentColor" />}</g>)}</svg>}
          {x.group === 'older' && <div className="grid grid-cols-2 gap-2"><Stat label="Major, corrected" value={`${r1(f.major)}%`} /><Stat label="Hip, corrected" value={`${r1(f.hip)}%`} /></div>}{x.group === 'older' && <p className="text-xs text-muted-foreground">{x.dose > 7.5 ? 'Over 7.5 mg: major × 1.15, hip × 1.2.' : 'At 7.5 mg or less FRAX is used as it is.'}</p>}
          <Verdict tone={r.tier === 'low' ? 'ok' : r.tier === 'moderate' ? 'info' : r.tier === 'high' ? 'warn' : 'stop'} title={kid ? (x.fx ? 'Child with a fracture: treat' : 'Child without a fracture: protect and watch') : `${r.tier.charAt(0).toUpperCase() + r.tier.slice(1)} risk`}><p>Because: {r.why.join('; ')}.</p><ul className="mt-1 list-disc space-y-0.5 pl-4">{todo.map((t) => <li key={t}>{t}</li>)}</ul></Verdict>
          <p className="text-sm text-muted-foreground">Kidney clearance under 35 mL/min: no alendronate, no zoledronic acid. Under 30: denosumab can cause dangerous low calcium.</p>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 4c. find the broken vertebra ───────────── */
function Spine({ verts, pick, onPick, show }: { verts: Vert[]; pick: number; onPick: (i: number) => void; show: boolean }) {
  return (
    <svg viewBox="0 0 220 318" className="mx-auto h-auto w-full max-w-[270px] rounded-xl" role="group" aria-label="Side view of five vertebrae"><title>Side view of five vertebrae, front of the body on the left</title><rect width={220} height={318} rx={12} fill="#0d1218" /><path d="M30,0Q18,160 34,318H206Q196,160 204,0Z" fill="#222b34" />
      {verts.map((v, i) => { const x = 56 + Math.sin(i * 0.7) * 5, y = 14 + i * 59, h = 46, d = (h * v.loss) / 100; const a = v.shape === 'biconcave' ? 0 : d, p = v.shape === 'crush' ? d : 0, m = v.shape === 'biconcave' ? d : v.shape === 'wedge' ? d * 0.5 : d; const sh = `M${x},${y + a}Q${x + 38},${y + m * (v.shape === 'biconcave' ? 1.3 : 1) + 2} ${x + 76},${y + p}Q${x + 70},${y + h / 2} ${x + 76},${y + h}Q${x + 38},${y + h - 2 - (v.shape === 'biconcave' ? m * 0.5 : 0)} ${x},${y + h}Q${x + 6},${y + h / 2 + a / 2} ${x},${y + a}Z`;
        return <g key={v.id} {...tap(`Vertebra ${v.id}`, pick === i, () => onPick(i))}><path d={`M${x + 76},${y + 10}h22l26,-6v16l-22,12h-26z`} fill="#8e989f" /><path d={sh} fill="#cfd6da" stroke={pick === i ? hsl(38, 95, 55) : '#f4f7f8'} strokeWidth={pick === i ? 3.5 : 1.6} /><text x={22} y={y + 28} fontSize={11.5} fill="#dfe5e8" textAnchor="middle">{v.id}</text>{show && v.loss >= 20 && <g stroke={hsl(352, 90, 65)} strokeWidth={1.6} fill="none"><path d={`M${x - 3},${y}H${x + 40}`} strokeDasharray="3 2" /><path d={`M${v.shape === 'biconcave' ? x + 38 : x + 8},${y}V${y + (v.shape === 'biconcave' ? m * 0.65 + 1 : a)}`} /></g>}</g>; })}
    </svg>
  );
}
function SpineTool() {
  const q = useQuiz<string>(4); const c = useMemo(() => spineCase(q.seed), [q.seed]); const [pk, setPk] = useState(-1); const loss = c.bad < 0 ? 0 : c.verts[c.bad].loss; const g = genant(loss); const right = pk === c.bad;
  return (
    <Frame id="vertebra-genant" title="The silent vertebra" sub="Side view, front of the body on the left. Tap the one that has lost height, then grade it." src={['wr-gen', 'wr-stopp', 'wr-giop']}>
      <div className="grid gap-4 md:grid-cols-2">
        <Spine verts={c.verts} pick={pk} onPick={setPk} show={!!q.guess} />
        <div className="space-y-3">
          <p className="text-sm" aria-live="polite">{pk < 0 ? 'None chosen: you think all are normal.' : `You chose ${c.verts[pk].id}.`} {pk >= 0 && !q.guess && <button type="button" className="underline" onClick={() => setPk(-1)}>Clear</button>}</p>
          <Guess q={q} ask="Worst grade in this spine" right={String(g)} options={[{ v: '0', l: '0: under 20%' }, { v: '1', l: '1: 20 to 25%' }, { v: '2', l: '2: 25 to 40%' }, { v: '3', l: '3: over 40%' }]} />
          {q.guess && <><Verdict tone={q.guess === String(g) && right ? 'ok' : 'warn'} title={c.bad < 0 ? 'All five are normal' : `${c.verts[c.bad].id}: ${loss}% lost, grade ${g}, ${c.verts[c.bad].shape === 'wedge' ? 'wedge (front only)' : c.verts[c.bad].shape === 'biconcave' ? 'biconcave (middle)' : 'crush (front and back)'}`}>{c.bad < 0 ? 'Differences under 20% are normal shape.' : `${right ? 'You found it. ' : 'You marked another level or none. '}On steroids this counts as a prior fracture: an adult is at very high risk now, and a child qualifies for a bisphosphonate.`}</Verdict><Next onClick={() => { q.next(); setPk(-1); }}>Next spine</Next></>}
          <Crowd n={100} title="Children with rheumatic disease, 3 years after starting steroids" groups={[{ count: 6, label: 'vertebral fracture with pain', hue: 352 }, { count: 6, label: 'vertebral fracture without pain', hue: 28 }, { count: 88, label: 'none', hue: 150 }]} />
          <p className="text-xs text-muted-foreground">12.4 of 100 in 3 years; almost half had no symptoms (rounded to half).</p>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 4d. dead bone in the hip ───────────── */
const AW: Record<Arco, [string, string]> = { I: ['Film normal. MRI: a dark band around the dead wedge.', 'The best moment to refer. The head can often be saved.'], II: ['Film changed: patchy white and grey. The head is still round.', 'Still before collapse. Ask about joint-saving surgery, by size and site.'], IIIA: ['A crack under the surface. The head has sunk 2 mm or less.', 'Crutches and a quick surgical opinion.'], IIIB: ['The head has sunk more than 2 mm.', 'Saving operations seldom work now.'], IV: ['The socket is worn too: arthritis.', 'Replacement when life demands it, even when young.'] };
function Hip({ st: s, view, size }: { st: Arco; view: 'film' | 'mri'; size: string }) {
  const i = ARCO.indexOf(s); const mri = view === 'mri'; const B = mri ? '#d9dde0' : '#cfd6da', E = mri ? '#8d979e' : '#f4f7f8'; const drop = i === 2 ? 5 : i >= 3 ? 14 : 0; const w = size === 'small' ? 24 : 46; const cx = 104, cy = 118, R = 46; const sp = i === 4 ? 2 : 9;
  const a0 = (-90 - w * 0.85 - 8) * (Math.PI / 180), a1 = (-90 + w * 0.85 - 8) * (Math.PI / 180); const p = (a: number, r: number) => `${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}`; const mid = (a0 + a1) / 2; const dx = Math.cos(mid), dy = Math.sin(mid);
  return (
    <svg viewBox="0 0 240 232" className="h-auto w-full rounded-xl" role="img" aria-label={mri ? 'MRI view of the hip' : 'Film of the hip'}><title>{`${mri ? 'MRI' : 'Film'} of a hip, drawn`}</title><rect width={240} height={232} rx={12} fill={mri ? '#1b1f24' : '#0d1218'} />
      <path d={`M${p(Math.PI * 1.2, R + sp + 20)}A${R + sp + 20},${R + sp + 20} 0 0 1 ${p(Math.PI * 1.93, R + sp + 20)}L236,56V196Q186,176 ${p(Math.PI * 0.18, R + sp + 2)}A${R + sp},${R + sp} 0 0 0 ${p(Math.PI * 1.2, R + sp)}Z`} fill={B} opacity={mri ? 0.85 : 0.9} stroke={E} />
      <path d={`M${p(Math.PI * 0.86, R - 2)}Q46,166 26,160Q8,160 12,186L22,232H74Q70,196 96,176Q112,168 ${p(Math.PI * 0.42, R - 1)}Z`} fill={B} stroke={E} strokeWidth={1.2} />
      <path d={`M${p(a0, R)}A${R},${R} 0 1 0 ${p(a1, R)}${drop ? `Q${(cx + dx * (R - drop * 1.5)).toFixed(1)},${(cy + dy * (R - drop * 1.5)).toFixed(1)} ${p(a0, R)}` : `A${R},${R} 0 0 0 ${p(a0, R)}`}Z`} fill={B} stroke={E} strokeWidth={1.4} />
      {mri ? <g><path d={`M${p(a0, R - 2 - drop * 0.4)}Q${(cx + dx * 2).toFixed(1)},${(cy + dy * 2).toFixed(1)} ${p(a1, R - 2 - drop * 0.4)}`} fill={i >= 2 ? 'hsl(210 10% 45% / .5)' : 'none'} stroke="#23282e" strokeWidth={5} /><path d={`M${p(a0 + 0.08, R - 7 - drop * 0.4)}Q${(cx + dx * 8).toFixed(1)},${(cy + dy * 8).toFixed(1)} ${p(a1 - 0.08, R - 7 - drop * 0.4)}`} fill="none" stroke="#f6f8f9" strokeWidth={2} opacity={0.8} /></g>
        : i >= 1 && <g><path d={`M${p(a0, R - 3 - drop)}Q${cx + dx * 4},${cy + dy * 4} ${p(a1, R - 3 - drop)}`} fill="#77828a" opacity={0.55} stroke="#ffffff" strokeWidth={3.5} strokeOpacity={0.85} />{i >= 2 && i < 4 && <path d={`M${p(a0 + 0.14, R - 7 - drop)}Q${(cx + dx * (R - 9 - drop * 1.4)).toFixed(1)},${(cy + dy * (R - 9 - drop * 1.4)).toFixed(1)} ${p(a1 - 0.14, R - 7 - drop)}`} fill="none" stroke="#0d1218" strokeWidth={3} />}</g>}
      {i === 4 && <path d={`M${p(Math.PI * 1.16, R - 2)}l-16,2l12,12zM${p(Math.PI * 0.2, R - 2)}l14,8l-14,8z`} fill={B} stroke={E} />}
      <text x={10} y={18} fontSize={12} fill="#dfe5e8">{mri ? 'MRI, T1' : 'film'}</text>
    </svg>
  );
}
function AvnTool() {
  const q = useQuiz<Arco>(2); const [mode, setMode] = useState<'learn' | 'quiz'>('learn'); const [i, setI] = useState(0); const [sz, setSz] = useState('large'); const c = useMemo(() => avnCase(q.seed), [q.seed]); const s = mode === 'learn' ? ARCO[i] : c.stage; const size = mode === 'learn' ? sz : c.size; const show = mode === 'learn' || !!q.guess;
  return (
    <Frame id="avn-hip" title="The hip that dies quietly" sub="The same femoral head on film and on MRI. Five stages, one of them invisible on film." src={['wr-arco', 'wr-avn', 'wr-avnn', 'wr-all']}>
      <Segmented value={mode} options={[{ v: 'learn', l: 'Walk through the stages' }, { v: 'quiz', l: 'Stage this hip' }]} onChange={setMode} />
      <div className="mt-3 grid grid-cols-2 gap-2"><Hip st={s} view="film" size={size} /><Hip st={s} view="mri" size={size} /></div>
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="space-y-3">
          {mode === 'learn' ? <><Slider label="Stage" value={i + 1} min={1} max={5} hint={`ARCO ${s}`} onChange={(v) => setI(v - 1)} /><Segmented label="Size of the dead wedge" value={sz} options={[{ v: 'small', l: 'Small' }, { v: 'large', l: 'Large' }]} onChange={setSz} /></> : <><p className="rounded-xl bg-muted/60 px-3 py-2 text-sm">Groin pain. {c.who.charAt(0).toUpperCase() + c.who.slice(1)}.</p><Guess q={q} ask="ARCO stage?" right={c.stage} options={ARCO.map((v) => ({ v, l: v }))} /></>}
          {show && <Verdict tone={s === 'I' || s === 'II' ? 'warn' : 'stop'} title={`Stage ${s}: ${AW[s][0]}`}>{AW[s][1]} {size === 'small' && (s === 'I' || s === 'II') ? 'Small lesions on the inner side collapse in under 10%.' : ''}</Verdict>}
          {mode === 'quiz' && q.guess && <Next onClick={q.next}>Next hip</Next>}
        </div>
        <div className="space-y-3">
          <Crowd n={100} title="Silent osteonecrosis on MRI, left alone" groups={[{ count: 59, label: 'went on to pain or collapse', hue: 352 }, { count: 41, label: 'did not', hue: 150 }]} />
          <ul className="list-disc space-y-1 pl-5 text-sm"><li>Adults on high-dose steroids: 6.7 of 100. Over 20 mg a day: odds 9 times higher.</li><li>MRI both hips: the other one may be silent.</li><li>Children over 10 with leukemia: about 1 in 4 had a large lesion, most within the first year.</li><li>A teenager with groin or knee pain also needs a frog-leg view for a slipped growth plate: <Go id="limping-child">the limping child</Go>.</li></ul>
        </div>
      </div>
    </Frame>
  );
}

export const TOOLS_WR: Record<string, () => ReactElement> = {
  'oa-joint': () => <JointTool />,
  'knee-load': () => <LoadTool />,
  'oa-size': () => <SizeTool />,
  'kl-grader': () => <KlTool />,
  'replace-when': () => <ReplaceTool />,
  'shoulder-arc': () => <ShoulderTool />,
  'where-it-hurts': () => <SpotTool />,
  'median-map': () => <MedianTool />,
  'inject-or-move': () => <InjectTool />,
  'wpi-map': () => <WpiTool />,
  'volume-knob': () => <KnobTool />,
  'fm-plus': () => <PlusTool />,
  'fm-drugs': () => <DrugTool />,
  'bone-years': () => <BoneTool />,
  'giop-tier': () => <TierTool />,
  'vertebra-genant': () => <SpineTool />,
  'avn-hip': () => <AvnTool />,
};
