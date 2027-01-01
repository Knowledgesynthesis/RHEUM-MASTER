/* eslint-disable react-refresh/only-export-components */
import { useMemo, useState, type ReactElement, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Pause, Play, RotateCcw, Shuffle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Segmented, Slider, Toggle, Verdict } from '@/components/ui/Controls';
import { Plot } from '@/components/ui/Plot';
import { Trend, Key } from '@/components/care/Trend';
import { Crowd } from '@/components/care/Crowd';
import { Hep2 } from '@/components/joint/Hep2';
import { useClock } from '@/lib/useClock';
import { cn, wordTone } from '@/lib/utils';
import { Frame, Stat } from './Frame';
import {
  ADDONS, ARROWS, BRAKES, CAUSES, DES, DOMS, DRUG_KINDS, HUNTS, MOVES3, NODES, ORGANS, PACES, RUNGS, SHORT, TRAPS, TRIALS4, URG, anaChance, band, belief, board, clamp, clinicalSledai, course4, drugCase, fever, flareBy, hcqMax, hcqWeek, hundred, hunt, judge3, loopCourse, loopGain, nnt, points, predAt, ratioSay, referral, retina, right3, round, severity, shuffle, sledai, targets, upcr, year,
  type AddOn, type Cause, type DrugKind, type FeverDx, type Move3, type Next1, type Pace, type Plan4, type Tgt, type Urg,
} from '@/lib/clinical/la';

const RED = 'hsl(350 72% 50%)';
const GREEN = 'hsl(150 60% 38%)';
const AMBER = 'hsl(32 92% 40%)';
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
const Next = ({ onClick, children = 'Next patient' }: { onClick: () => void; children?: ReactNode }) => <Button variant="outline" onClick={onClick}><Shuffle className="h-4 w-4" /> {children}</Button>;
function Labs({ rows }: { rows: { l: string; v: string; bad?: boolean }[] }) {
  return <dl className="grid grid-cols-1 gap-x-4 rounded-xl border px-3 py-1.5 text-sm sm:grid-cols-2">{rows.map((r) => <div key={r.l} className="flex justify-between gap-3 border-b border-dashed py-1 last:border-0"><dt className="text-muted-foreground">{r.l}</dt><dd className={cn('text-right font-medium', r.bad && 'text-rose-600 dark:text-rose-400')}>{r.v}{r.bad ? ' *' : ''}</dd></div>)}</dl>;
}

/* ───────────── the figure: an icon person with schematic organs and labeled buttons on both sides */
const SPOT: Record<string, [number, number]> = { brain: [180, 27], eye: [188, 36], skin: [169, 43], fever: [180, 76], serosa: [203, 92], lung: [166, 98], heart: [185, 106], gut: [180, 160], kidney: [167, 142], joints: [113, 170], blood: [236, 126], vessel: [124, 126], lab: [250, 262] };
interface Pill { id: string; organ: string; side: 'l' | 'r'; row: number; name: string; sub: string; on: boolean }
function Figure({ pills = [], glow = [], active, onPick, title, h = 300 }: { pills?: Pill[]; glow?: string[]; active?: string; onPick?: (id: string) => void; title: string; h?: number }) {
  const g = (o: string) => glow.includes(o); const c = (o: string, off: string) => (g(o) ? 'hsl(350 78% 54%)' : off); const op = (o: string) => (g(o) ? 1 : 0.55);
  return (
    <svg viewBox={`0 0 360 ${h}`} className="mx-auto h-auto w-full max-w-[460px]" role={onPick ? 'group' : 'img'} aria-label={title}>
      <title>{title}</title>
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {(['M149,76L125,126L113,170', 'M211,76L235,126L247,170'] as const).map((d) => <g key={d}><path d={d} stroke="hsl(var(--foreground))" strokeOpacity={0.3} strokeWidth={17} /><path d={d} stroke="hsl(var(--muted))" strokeWidth={15} /></g>)}
        {(['M167,176L163,232L161,284', 'M193,176L197,232L199,284'] as const).map((d) => <g key={d}><path d={d} stroke="hsl(var(--foreground))" strokeOpacity={0.3} strokeWidth={20} /><path d={d} stroke="hsl(var(--muted))" strokeWidth={18} /></g>)}
      </g>
      <g fill="hsl(var(--muted))" stroke="hsl(var(--foreground))" strokeOpacity={0.3}><rect x={145} y={64} width={70} height={122} rx={22} /><circle cx={180} cy={36} r={24} /></g>
      <ellipse cx={180} cy={27} rx={16} ry={10} fill={c('brain', 'hsl(300 35% 65%)')} opacity={op('brain')} /><path d="M180,18V36M172,22Q176,27 171,32M188,22Q184,27 189,32" fill="none" stroke="hsl(var(--card))" strokeWidth={1} />
      <circle cx={188} cy={41} r={2.4} fill={c('eye', 'hsl(var(--foreground))')} opacity={op('eye')} /><circle cx={172} cy={41} r={2.4} fill={c('eye', 'hsl(var(--foreground))')} opacity={op('eye')} />
      <ellipse cx={167} cy={48} rx={5} ry={3} fill={c('skin', 'hsl(12 60% 65%)')} opacity={op('skin')} /><ellipse cx={193} cy={48} rx={5} ry={3} fill={c('skin', 'hsl(12 60% 65%)')} opacity={op('skin')} /><path d="M175,53H185" stroke={c('skin', 'hsl(12 50% 45%)')} strokeWidth={1.6} />
      {[163, 197].map((x) => <g key={x}><ellipse cx={x} cy={98} rx={12} ry={21} fill={c('lung', 'hsl(205 50% 70%)')} opacity={op('lung')} /><ellipse cx={x} cy={98} rx={14} ry={23} fill="none" stroke={c('serosa', 'hsl(205 40% 50%)')} strokeWidth={g('serosa') ? 3 : 1} opacity={op('serosa')} /></g>)}
      <path d="M184,96C178,90 171,98 184,114C197,98 190,90 184,96Z" fill={c('heart', 'hsl(350 45% 60%)')} opacity={g('heart') ? 1 : 0.7} />
      {[167, 193].map((x) => <ellipse key={x} cx={x} cy={142} rx={5.5} ry={9.5} fill={c('kidney', 'hsl(15 45% 50%)')} opacity={op('kidney')} />)}
      <path d="M170,158q5,-6 10,0t10,0M170,166q5,-6 10,0t10,0" fill="none" stroke={c('gut', 'hsl(28 50% 55%)')} strokeWidth={3} strokeLinecap="round" opacity={op('gut')} />
      {[[113, 170], [247, 170], [125, 126], [163, 232], [197, 232]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={5} fill={c('joints', 'hsl(40 45% 60%)')} opacity={op('joints')} />)}
      <path d="M212,80L235,126L245,160" fill="none" stroke={c('blood', 'hsl(350 50% 55%)')} strokeWidth={g('blood') ? 4 : 2} opacity={op('blood')} /><path d="M149,82L127,124" fill="none" stroke={c('vessel', 'hsl(350 50% 55%)')} strokeWidth={g('vessel') ? 4 : 2} opacity={op('vessel')} />
      {pills.some((p) => p.organ === 'lab') && <g><rect x={241} y={240} width={14} height={42} rx={7} fill="hsl(var(--card))" stroke="currentColor" strokeOpacity={0.5} /><rect x={242.5} y={258} width={11} height={22} rx={5.5} fill="hsl(45 80% 55%)" opacity={0.8} /></g>}
      {pills.map((p) => {
        const [tx, ty] = SPOT[p.organ] ?? [180, 100]; const x = p.side === 'l' ? 2 : 262; const y = 4 + p.row * 52; const ex = p.side === 'l' ? 98 : 262;
        return (
          <g key={p.id} {...(onPick ? { role: 'button', tabIndex: 0, 'aria-pressed': active === p.id, 'aria-label': `${p.name}: ${p.sub}`, className: 'cursor-pointer outline-none focus-visible:stroke-[2px]', onClick: () => onPick(p.id), onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick(p.id); } } } : {})}>
            <line x1={ex} y1={y + 18} x2={tx} y2={ty} stroke="currentColor" strokeOpacity={p.on ? 0.6 : 0.2} strokeWidth={p.on ? 1.4 : 0.8} />
            <rect x={x} y={y} width={96} height={37} rx={9} fill={p.on ? 'hsl(350 75% 52% / .16)' : 'hsl(var(--card))'} stroke={active === p.id ? 'hsl(var(--primary))' : p.on ? 'hsl(350 70% 52%)' : 'currentColor'} strokeOpacity={active === p.id || p.on ? 1 : 0.3} strokeWidth={active === p.id ? 2.4 : 1.2} />
            <text x={x + 48} y={y + 15} textAnchor="middle" fontSize={11} fontWeight={600} fill="currentColor">{p.name}</text>
            <text x={x + 48} y={y + 29} textAnchor="middle" fontSize={10.5} fill="currentColor" fillOpacity={0.75}>{p.sub}</text>
          </g>
        );
      })}
    </svg>
  );
}

/* ───────────── 1a. points ───────────── */
const PSIDE: [string, 'l' | 'r', number, string][] = [['brain', 'l', 0, 'brain'], ['skin', 'l', 1, 'skin'], ['serosa', 'l', 2, 'lung'], ['kidney', 'l', 3, 'kidney'], ['joints', 'l', 4, 'joints'], ['fever', 'r', 0, 'fever'], ['blood', 'r', 1, 'blood'], ['comp', 'r', 2, 'lab'], ['ab', 'r', 3, 'lab'], ['apl', 'r', 4, 'lab']];
function LupusPoints() {
  const [on, setOn] = useState<string[]>(['acle', 'ulc', 'joint']); const [ana, setAna] = useState(true); const [other, setOther] = useState(false); const [sel, setSel] = useState('skin'); const [say, setSay] = useState('');
  const r = useMemo(() => points(on, ana, other), [on, ana, other]); const dom = DOMS.find((d) => d.id === sel) ?? DOMS[0];
  const flip = (id: string) => { setSay(''); setOn((v) => (v.includes(id) ? v.filter((x) => x !== id) : [...v, id])); };
  const pills = PSIDE.map(([id, side, row, organ]) => { const d = DOMS.find((x) => x.id === id) ?? DOMS[0]; return { id, side, row, organ, name: d.short, sub: r.per[id] ? `+${r.per[id]}` : 'tap', on: r.per[id] > 0 }; });
  const glow = PSIDE.filter(([id]) => r.per[id] > 0).map(([id, , , o]) => (id === 'serosa' ? 'serosa' : o));
  const max = 52; let x = 0;
  return (
    <Frame id="lupus-points" title="Count the lupus points" sub="Tap an organ, then tick what you found. Only the top item of each box counts." src={['la-crit', 'la-msd']}>
      <Presets items={TRAPS.map((t) => ({ l: t.l, v: t }))} onPick={(t) => { setOn(t.on); setAna(t.ana); setOther(t.other); setSay(t.say); const f = DOMS.find((d) => d.items.some((i) => t.on.includes(i.id))); if (f) setSel(f.id); }} />
      <div className="grid gap-4 md:grid-cols-2">
        <Figure pills={pills} glow={glow} active={sel} onPick={setSel} title="Organs that count toward the lupus classification" />
        <div className="min-w-0 space-y-3">
          <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-1">
            <Toggle label="ANA 1:80 or more, ever" on={ana} onChange={setAna} hint="The entry door" />
            <Toggle label="Another illness explains it better" on={other} onChange={setOther} hint="Infection, a drug, cancer" />
          </div>
          <div>
            <div className="mb-1.5 text-sm font-medium">{dom.name}{dom.clinical ? '' : ' (blood test)'}</div>
            <div className="flex flex-col gap-1.5">
              {dom.items.map((i) => { const hit = on.includes(i.id); const top = r.top[dom.id] === i.id; return <button key={i.id} type="button" aria-pressed={hit} onClick={() => flip(i.id)} className={cn('flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-sm transition', hit ? 'border-primary bg-primary/10' : 'hover:bg-muted')}><span className={cn(hit && !top && 'line-through opacity-60')}>{i.name}</span><span className="shrink-0 font-bold tabular-nums">{hit && !top ? 'not added' : `+${i.pts}`}</span></button>; })}
            </div>
          </div>
        </div>
      </div>
      <svg viewBox="0 0 360 54" className="mt-3 h-auto w-full" role="img" aria-label={`${r.total} points, 10 are needed`}>
        <title>{`${r.total} points, 10 are needed`}</title>
        <rect x={4} y={18} width={352} height={16} rx={8} fill="hsl(var(--muted))" />
        {DOMS.filter((d) => r.per[d.id] > 0).map((d) => { const w = (r.per[d.id] / max) * 352; const at = x; x += w; const k = DOMS.indexOf(d); return <g key={d.id} opacity={ana && !other ? 1 : 0.35}><rect x={4 + at} y={18} width={Math.max(1, w - 1.5)} height={16} fill={`hsl(${(k * 47 + 325) % 360} 60% 52%)`} /></g>; })}
        <line x1={4 + (10 / max) * 352} x2={4 + (10 / max) * 352} y1={10} y2={40} stroke="currentColor" strokeWidth={2} /><text x={4 + (10 / max) * 352} y={52} textAnchor="middle" fontSize={11} fill="currentColor">10 needed</text>
        <text x={356} y={12} textAnchor="end" fontSize={11} fill="currentColor">{`counted ${r.total}, ticked ${r.raw}`}</text>
      </svg>
      <div className="mt-2 space-y-2">
        <Verdict tone={r.classified ? 'stop' : other ? 'ok' : 'info'} title={`${ana && !other ? r.total : 0} points: ${r.classified ? 'classified as lupus' : 'not classified'}`}>{r.why}</Verdict>
        {say && <p className="rounded-xl bg-muted/60 p-3 text-sm">{say}</p>}
        <p className="text-xs text-muted-foreground">Made for studies. A person with 8 points and protein in the urine still needs treatment this week. In 1,270 people the rule found 96 of 100 with lupus and wrongly named 7 of 100 without it.</p>
      </div>
    </Frame>
  );
}

/* ───────────── 1b. loop ───────────── */
const RING: [number, number][] = [[180, 24], [282, 82], [282, 178], [180, 236], [78, 178], [78, 82]];
function InterferonLoop() {
  const [on, setOn] = useState<string[]>([]); const [uv, setUv] = useState(60); const [drive, setDrive] = useState(50); const [last, setLast] = useState('hcq'); const c = useClock({ rate: 1, max: 600, start: true });
  const g = loopGain(on, uv / 100, drive / 100); const pts = useMemo(() => loopCourse(on, uv / 100, drive / 100), [on, uv, drive]); const end = pts[pts.length - 1][1];
  const n = Math.max(1, Math.round(end / 7)); const cut = (i: number) => BRAKES.filter((b) => on.includes(b.id) && b.at === i);
  const dots = Array.from({ length: n }, (_, i) => { const u = ((i / n) * 6 + c.t * 0.35) % 6; const k = Math.floor(u) % 6; const f = u - Math.floor(u); const [a, b] = [RING[k], RING[(k + 1) % 6]]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; });
  const b = BRAKES.find((x) => x.id === last) ?? BRAKES[1];
  return (
    <Frame id="interferon-loop" title="The loop that feeds itself" sub="A teaching model: the brakes show where each drug acts and roughly how hard, not a measured size." src={['la-ifn', 'la-cle', 'la-acr25']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0">
          <svg viewBox="0 0 360 262" className="h-auto w-full" role="img" aria-label="Loop from dying cell to antibody and back">
            <title>Loop from dying cell to antibody and back</title>
            {RING.map(([x, y], i) => { const [X, Y] = RING[(i + 1) % 6]; const stop = cut(i).length; return <g key={NODES[i]}><line x1={x} y1={y} x2={X} y2={Y} stroke={`hsl(325 60% 55%)`} strokeWidth={stop ? 2 : 7} strokeOpacity={0.4} strokeLinecap="round" />{stop > 0 && <g transform={`translate(${(x + X) / 2} ${(y + Y) / 2}) rotate(${(Math.atan2(Y - y, X - x) * 180) / Math.PI})`}><rect x={-4} y={-15} width={8} height={30} rx={3} fill="hsl(150 60% 40%)" /></g>}</g>; })}
            {dots.map(([x, y], i) => <circle key={i} cx={round(x, 1)} cy={round(y, 1)} r={4} fill="hsl(28 95% 55%)" />)}
            {RING.map(([x, y], i) => <g key={`n${NODES[i]}`}><rect x={x - 50} y={y - 15} width={100} height={30} rx={15} fill="hsl(var(--card))" stroke="hsl(325 60% 55%)" strokeWidth={1.6} /><text x={x} y={y + 4} textAnchor="middle" fontSize={11} fontWeight={600} fill="currentColor">{NODES[i]}</text></g>)}
            <text x={180} y={118} textAnchor="middle" fontSize={11} fill="currentColor" fillOpacity={0.7}>one turn makes</text><text x={180} y={143} textAnchor="middle" fontSize={24} fontWeight={700} fill={g > 1.02 ? wordTone(RED) : g > 0.98 ? wordTone(AMBER) : wordTone(GREEN)}>{`× ${g.toFixed(2)}`}</text><text x={180} y={160} textAnchor="middle" fontSize={11} fill="currentColor" fillOpacity={0.7}>{g > 1.02 ? 'the fire grows' : g > 0.98 ? 'it smolders' : 'it dies down'}</text>
          </svg>
          <div className="mt-1 flex flex-wrap gap-2"><Button variant="soft" onClick={() => c.setRunning(!c.running)}>{c.running ? <><Pause className="h-4 w-4" /> Pause</> : <><Play className="h-4 w-4" /> Move</>}</Button><Button variant="outline" onClick={() => setOn([])}><RotateCcw className="h-4 w-4" /> No treatment</Button></div>
        </div>
        <div className="min-w-0 space-y-3">
          <div className="flex flex-wrap gap-1.5">{BRAKES.map((x) => <Chip key={x.id} on={on.includes(x.id)} onClick={() => { setLast(x.id); setOn((v) => (v.includes(x.id) ? v.filter((y) => y !== x.id) : [...v, x.id])); }}>{x.name}</Chip>)}</div>
          <Verdict tone="info" title={b.name}>{b.say} It works where {ARROWS[b.at]}.</Verdict>
          <Slider label="UV light" value={uv} min={0} max={100} step={10} unit="%" onChange={setUv} />
          <Slider label="Strength of the disease" value={drive} min={0} max={100} step={10} unit="%" onChange={setDrive} hint="Genes, complement and chance" />
        </div>
      </div>
      <div className="mt-3"><Trend h={150} x={[0, 24]} y={[0, 100]} xLabel="Weeks" yLabel="Activity of the loop, 0 to 100" title="Loop activity over 24 weeks" series={[{ name: 'activity', pts, hue: 325 }]} yTicks={[0, 50, 100]} /></div>
      <p className="mt-2 text-sm">{on.length === 0 ? 'Each turn adds a little. Add hydroxychloroquine first: it is the base for everyone.' : g > 1.02 ? 'One brake is often not enough in strong disease. Add another at a different place in the loop.' : 'Under 1 the loop starves. That is why brakes at two places work better than one at full force, and why prednisone can leave.'}</p>
    </Frame>
  );
}

/* ───────────── 1c. referrals ───────────── */
const NEXTS: { v: Next1; l: string }[] = [{ v: 'lupus', l: 'Full lupus work-up this week' }, { v: 'drug', l: 'Stop the drug and watch' }, { v: 'thyroid', l: 'Treat the other illness' }, { v: 'calm', l: 'Explain, no more lupus tests' }];
function LupusOrNot() {
  const q = useQuiz<Next1>(2); const r = useMemo(() => referral(q.seed), [q.seed]); const p = anaChance(r.pre, r.titer);
  return (
    <Frame id="lupus-or-not" title="A letter says: ANA positive" sub="New referrals without end. Read the person before the titer, then pick the next step." src={['la-tan', 'la-leuchten', 'la-dil']}>
      <div className="grid gap-4 sm:grid-cols-[170px_1fr]">
        <figure className="mx-auto w-full max-w-[200px]"><Hep2 pattern={r.pattern} seed={q.seed} level={clamp(r.titer / 320, 0.45, 1)} title={`HEp-2 cells, ${r.pattern} pattern`} /><figcaption className="mt-1 text-center text-sm font-semibold">{`ANA 1:${r.titer}, ${r.pattern}`}</figcaption></figure>
        <div className="min-w-0 space-y-2"><p className="text-sm"><b>{r.who}.</b> {r.story}</p><Labs rows={r.labs} /></div>
      </div>
      <div className="mt-3"><Guess q={q} options={NEXTS} right={r.kind} ask="What next?" /></div>
      {q.guess && (
        <div className="mt-3 space-y-2">
          <Verdict tone={q.guess === r.kind ? 'ok' : 'warn'} title={NEXTS.find((x) => x.v === r.kind)?.l ?? ''}>{r.why}</Verdict>
          <svg viewBox="0 0 360 58" className="h-auto w-full" role="img" aria-label={`Chance of lupus ${round(r.pre * 100)}% before and ${round(p * 100)}% after the ANA`}>
            <title>{`Chance of lupus ${round(r.pre * 100)}% before and ${round(p * 100)}% after the ANA`}</title>
            {[['before', r.pre, 8], ['after', p, 32]].map(([l, v, y]) => <g key={String(l)}><text x={2} y={Number(y) + 12} fontSize={11} fill="currentColor">{l}</text><rect x={44} y={Number(y)} width={270} height={16} rx={5} fill="hsl(var(--muted))" /><rect x={44} y={Number(y)} width={Math.max(2, 270 * Number(v))} height={16} rx={5} fill="hsl(325 60% 52%)" /><text x={320} y={Number(y) + 12} fontSize={11} fontWeight={600} fill="currentColor">{`${round(Number(v) * 100, Number(v) < 0.1 ? 1 : 0)}%`}</text></g>)}
          </svg>
          <p className="text-xs text-muted-foreground">Chance of lupus from the story alone (our estimate), then after this titer, with the pooled sensitivity and specificity. The same ANA means little in one person and a lot in another.</p>
        </div>
      )}
      <div className="mt-3"><Next onClick={q.next}>Next letter</Next></div>
    </Frame>
  );
}

/* ───────────── 1d. drug lupus ───────────── */
function DrugLupus() {
  const q = useQuiz<DrugKind>(1); const d = useMemo(() => drugCase(q.seed), [q.seed]); const sx = (m: number) => 14 + (m / d.months) * 332; const gap = d.onset - d.start;
  return (
    <Frame id="drug-lupus" title="Did a drug do this?" sub="Match the time line and the antibody bars with the culprit. Bars are typical patterns, not laboratory units." src={['la-dil']}>
      <p className="mb-2 text-sm">{d.story} <b>{d.organs}</b></p>
      <svg viewBox="0 0 360 92" className="h-auto w-full" role="img" aria-label={`Symptoms ${gap >= 0 ? `${gap} months after` : `${-gap} months before`} the drug`}>
        <title>{`Symptoms ${gap >= 0 ? `${gap} months after` : `${-gap} months before`} the drug`}</title>
        <rect x={sx(d.start)} y={26} width={sx(d.months) - sx(d.start)} height={16} rx={6} fill="hsl(280 55% 55%)" opacity={0.75} /><text x={sx(d.start) + 6} y={20} fontSize={11} fill="currentColor">drug taken</text>
        <line x1={sx(d.onset)} x2={sx(d.onset)} y1={24} y2={62} stroke={RED} strokeWidth={2.5} /><circle cx={sx(d.onset)} cy={62} r={5} fill={RED} /><text x={clamp(sx(d.onset), 62, 298)} y={79} textAnchor="middle" fontSize={11} fill="currentColor">{`first symptoms, month ${d.onset}`}</text>
        <line x1={14} x2={346} y1={62} y2={62} stroke="currentColor" strokeOpacity={0.4} /><text x={14} y={91} fontSize={10} fill="currentColor" fillOpacity={0.7}>0</text><text x={346} y={91} textAnchor="end" fontSize={10} fill="currentColor" fillOpacity={0.7}>{`month ${d.months}`}</text>
      </svg>
      <svg viewBox="0 0 360 112" className="mt-2 h-auto w-full" role="img" aria-label="Antibody pattern"><title>Antibody pattern</title>
        {d.ab.map((a, i) => <g key={a.l}><text x={56} y={i * 21 + 16} textAnchor="end" fontSize={11} fill="currentColor">{a.l}</text><rect x={62} y={i * 21 + 4} width={250} height={15} rx={4} fill="hsl(var(--muted))" /><rect x={62} y={i * 21 + 4} width={250 * a.v} height={15} rx={4} fill={a.v > 0.3 ? 'hsl(325 60% 52%)' : 'hsl(215 20% 60%)'} /><text x={318} y={i * 21 + 16} fontSize={11} fill="currentColor">{a.v > 0.6 ? 'strong' : a.v > 0.3 ? 'weak' : 'none'}</text></g>)}
      </svg>
      <div className="mt-2"><Guess q={q} options={DRUG_KINDS} right={d.kind} ask="What is it?" /></div>
      {q.guess && <div className="mt-3"><Verdict tone={q.guess === d.kind ? 'ok' : 'warn'} title={DRUG_KINDS.find((x) => x.v === d.kind)?.l ?? ''}>{d.why}{d.kind === 'real' ? '' : ' Stopping the drug is the treatment. Symptoms clear in weeks to months; the ANA can stay for years.'}</Verdict></div>}
      <div className="mt-3"><Next onClick={q.next} /></div>
    </Frame>
  );
}

/* ───────────── 2a. organ clock ───────────── */
function OrganClock() {
  const [i, setI] = useState(7); const [g, setG] = useState(30); const [seen, setSeen] = useState<string[]>([]); const o = ORGANS[i]; const open = seen.includes(o.id); const off = Math.abs(g - o.ever);
  const xy = (k: number, r: number) => { const a = ((k / 12) * 360 - 90) * (Math.PI / 180); return [180 + r * Math.cos(a), 138 + r * Math.sin(a)] as const; };
  const wedge = (k: number, r1: number) => { const a0 = ((k - 0.4) / 12) * 2 * Math.PI - Math.PI / 2, a1 = ((k + 0.4) / 12) * 2 * Math.PI - Math.PI / 2, r0 = 22; const p = (a: number, r: number) => `${(180 + r * Math.cos(a)).toFixed(1)},${(138 + r * Math.sin(a)).toFixed(1)}`; return `M${p(a0, r0)}L${p(a0, r1)}A${r1},${r1} 0 0 1 ${p(a1, r1)}L${p(a1, r0)}A${r0},${r0} 0 0 0 ${p(a0, r0)}Z`; };
  const R = (v: number) => 22 + v * 0.76;
  return (
    <Frame id="organ-clock" title="A hundred people with lupus" sub="Pick an organ on the dial, guess how many ever have it, then look. Dark: at the diagnosis. Light: over the years." src={['la-greek', 'la-georgia']}>
      <div className="grid gap-4 md:grid-cols-2">
        <svg viewBox="0 0 360 272" className="h-auto w-full" role="group" aria-label="Organs in lupus"><title>Organs in lupus</title>
          {[25, 50, 75, 100].map((v) => <circle key={v} cx={180} cy={138} r={R(v)} fill="none" stroke="currentColor" strokeOpacity={0.15} />)}
          {ORGANS.map((x, k) => { const show = seen.includes(x.id); const [lx, ly] = xy(k, 111); const end = lx > 190 ? 'start' : lx < 170 ? 'end' : 'middle'; return (
            <g key={x.id} role="button" tabIndex={0} aria-pressed={k === i} aria-label={x.name} className="cursor-pointer outline-none" onClick={() => setI(k)} onKeyDown={(e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setI(k); } }}>
              <path d={wedge(k, R(100))} fill={k === i ? 'hsl(var(--primary) / .12)' : 'hsl(var(--muted) / .5)'} stroke={k === i ? 'hsl(var(--primary))' : 'none'} strokeWidth={1.6} />
              {show && <><path d={wedge(k, R(x.ever))} fill="hsl(300 55% 62%)" opacity={0.55} /><path d={wedge(k, R(x.at))} fill="hsl(300 60% 42%)" /></>}
              {!show && <text x={xy(k, 62)[0]} y={xy(k, 62)[1] + 4} textAnchor="middle" fontSize={12} fill="currentColor" fillOpacity={0.5}>?</text>}
              <text x={lx} y={ly + 4} textAnchor={end} fontSize={11} fontWeight={k === i ? 700 : 500} fill="currentColor">{SHORT[x.id]}</text>
            </g>); })}
        </svg>
        <div className="min-w-0 space-y-3">
          <div className="text-base font-semibold">{o.name}</div>
          {!open ? (<><Slider label="Your guess: ever, out of 100" value={g} min={0} max={100} step={1} onChange={setG} /><Button onClick={() => setSeen((s) => [...s, o.id])}>Show the answer</Button></>) : (<>
            <Crowd title={`${o.name}: ${round(o.at)} at diagnosis, ${round(o.ever)} ever, out of 100`} groups={[{ count: round(o.at), label: 'at diagnosis', hue: 300 }, { count: round(o.ever) - round(o.at), label: 'later', hue: 270 }]} />
            <Verdict tone={off <= 8 ? 'ok' : 'info'} title={`${o.ever} of 100 ever; you said ${g}`}>{o.say}</Verdict>
            {o.bw && <div className="text-sm"><div className="mb-1 font-medium">The same organ in Atlanta, by race</div>{([['Black', o.bw[0]], ['White', o.bw[1]]] as const).map(([l, v]) => <div key={l} className="mb-1 flex items-center gap-2"><span className="w-12 text-xs">{l}</span><span className="h-3 flex-1 overflow-hidden rounded bg-muted"><span className="block h-full rounded" style={{ width: `${v}%`, background: 'hsl(300 55% 50%)' }} /></span><span className="w-10 text-right text-xs tabular-nums">{v}%</span></div>)}{o.id === 'kidney' && <p className="text-xs text-muted-foreground">Later diagnosis, harder disease, cost and distance to care all feed this gap. It can be narrowed.</p>}</div>}
          </>)}
          {seen.length > 0 && <Button variant="ghost" onClick={() => setSeen([])}><RotateCcw className="h-4 w-4" /> Hide all</Button>}
        </div>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Dial: 555 people in Greece. Mixed populations have more kidney and discoid disease.</p>
    </Frame>
  );
}

/* ───────────── 2b. organ hunt ───────────── */
function OrganHunt() {
  const [seed, setSeed] = useState(1); const [a, setA] = useState<{ dx?: string; test?: string; urg?: Urg }>({}); const [ok, setOk] = useState(0); const [n, setN] = useState(0);
  const { h, dx, tests } = useMemo(() => hunt(seed), [seed]);
  const tone = (mine: string | undefined, v: string, right: string) => (mine ? (v === right ? 'right' as const : v === mine ? 'wrong' as const : undefined) : undefined);
  const say = (good: boolean) => { setN((v) => v + 1); if (good) setOk((v) => v + 1); };
  return (
    <Frame id="organ-hunt" title="Which organ is it now?" sub={`Three steps: name it, test it, time it. ${HUNTS.length} problems, shuffled anew each round.`} src={['la-lung', 'la-dah', 'la-gut', 'la-avn', 'la-libman', 'la-acr25']}>
      <div className="grid gap-4 md:grid-cols-[230px_1fr]">
        <div className="mx-auto w-full max-w-[260px]"><Figure glow={a.dx ? [h.organ] : []} title={a.dx ? `Affected: ${h.organ}` : 'Which organ?'} /></div>
        <div className="min-w-0 space-y-3">
          <div className="flex items-baseline justify-between gap-2 text-xs text-muted-foreground"><span>Visit {seed}</span><span aria-live="polite">{ok} of {n} steps right</span></div>
          <p className="rounded-xl border-2 border-dashed p-3 text-sm font-medium">{h.story}</p>
          <div><div className="mb-1.5 text-sm font-medium">1. What is it?</div><div className="flex flex-wrap gap-1.5">{dx.map((x) => <Chip key={x} on={a.dx === x} disabled={!!a.dx} tone={tone(a.dx, x, h.dx)} onClick={() => { setA({ dx: x }); say(x === h.dx); }}>{x}</Chip>)}</div></div>
          {a.dx && <div><div className="mb-1.5 text-sm font-medium">2. Best first test?</div><div className="flex flex-wrap gap-1.5">{tests.map((x) => <Chip key={x} on={a.test === x} disabled={!!a.test} tone={tone(a.test, x, h.test)} onClick={() => { setA((v) => ({ ...v, test: x })); say(x === h.test); }}>{x}</Chip>)}</div></div>}
          {a.test && <div><div className="mb-1.5 text-sm font-medium">3. How fast?</div><div className="flex flex-wrap gap-1.5">{URG.map((x) => <Chip key={x.v} on={a.urg === x.v} disabled={!!a.urg} tone={tone(a.urg, x.v, h.urg)} onClick={() => { setA((v) => ({ ...v, urg: x.v })); say(x.v === h.urg); }}>{x.l}</Chip>)}</div></div>}
          {a.urg && <Verdict tone={h.urg === 'now' ? 'stop' : h.urg === 'soon' ? 'warn' : 'info'} title={`${h.dx}: ${URG.find((x) => x.v === h.urg)?.l.toLowerCase()}`}>{h.why}{h.id === 'neph' && <> <Go id="lupus-nephritis">Open lupus nephritis</Go></>}</Verdict>}
          <Next onClick={() => { setSeed((s) => s + 1); setA({}); }}>Next visit</Next>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 2c. attribution ───────────── */
function BrainOrElse() {
  const q = useQuiz<Cause>(1); const [open, setOpen] = useState<string[]>([]); const b = useMemo(() => board(q.seed), [q.seed]); const s = belief(b, q.guess ? b.clues.map((c) => c.id) : open);
  return (
    <Frame id="brain-or-else" title="Lupus in the brain, or something else?" sub="Open the clues you need and watch the balance move. Weights are for teaching; the pattern is real." src={['la-hanly', 'la-gcpsy', 'la-acr25']}>
      <p className="mb-3 rounded-xl border-2 border-dashed p-3 text-sm font-medium">{b.story}</p>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-1.5">
          {b.clues.map((c) => { const o = open.includes(c.id) || !!q.guess; return <button key={c.id} type="button" aria-expanded={o} onClick={() => setOpen((v) => (v.includes(c.id) ? v : [...v, c.id]))} className={cn('rounded-xl border px-3 py-2 text-left text-sm transition', o ? 'bg-muted/60' : 'hover:bg-muted')}><span className="font-medium">{c.name}</span><span className="block text-xs text-muted-foreground">{o ? c.text : 'tap to open'}</span></button>; })}
        </div>
        <svg viewBox="0 0 360 190" className="h-auto w-full self-center" role="img" aria-label={`Balance: ${CAUSES.map((c) => `${c.l} ${s[c.v]}%`).join(', ')}`}>
          <title>{`Balance: ${CAUSES.map((c) => `${c.l} ${s[c.v]}%`).join(', ')}`}</title>
          {CAUSES.map((c, i) => <g key={c.v}><text x={4} y={i * 46 + 16} fontSize={12} fontWeight={600} fill="currentColor">{c.l}</text><rect x={4} y={i * 46 + 21} width={300} height={16} rx={6} fill="hsl(var(--muted))" /><rect x={4} y={i * 46 + 21} width={Math.max(2, 3 * s[c.v])} height={16} rx={6} fill={`hsl(${c.hue} 62% 52%)`} /><text x={310} y={i * 46 + 34} fontSize={12} fill="currentColor">{`${s[c.v]}%`}</text></g>)}
        </svg>
      </div>
      <div className="mt-3"><Guess q={q} options={CAUSES} right={b.cause} ask={open.length ? `Your call, after ${open.length} clue${open.length === 1 ? '' : 's'}` : 'Open at least one clue, then decide'} /></div>
      {q.guess && <div className="mt-3"><Verdict tone={q.guess === b.cause ? 'ok' : 'warn'} title={CAUSES.find((c) => c.v === b.cause)?.l ?? ''}>{b.why}{open.length < 3 && q.guess === b.cause ? ' You were right with few clues, but a real patient still needs infection excluded.' : ''}</Verdict></div>}
      <div className="mt-3"><Next onClick={() => { q.next(); setOpen([]); }} /></div>
      <p className="mt-2 text-xs text-muted-foreground">In 1,827 people, 592 of 1,910 nerve and mind events (31%) came from lupus. This board mixes four causes evenly so that you practice each.</p>
    </Frame>
  );
}

/* ───────────── 3a. two years ───────────── */
function LupusYear() {
  const [seed, setSeed] = useState(1); const [i, setI] = useState(0); const [ans, setAns] = useState<(Move3 | null)[]>([]); const vs = useMemo(() => year(seed), [seed]); const v = vs[Math.min(i, vs.length - 1)]; const mine = ans[i] ?? null; const j = mine ? judge3(v, mine) : null;
  const good = ans.filter((a, k) => a && a === right3(vs[k])).length; const done = ans.filter(Boolean).length; const shown = vs.slice(0, i + 1);
  const marks = shown.filter((x, k) => ans[k] && x.event !== 'quiet').map((x) => ({ t: x.m, label: x.event === 'kidney' ? 'kidney' : x.event === 'joint' ? 'joints' : 'blood only', hue: x.event === 'sero' ? 45 : 350 }));
  const reset = (s: number) => { setSeed(s); setI(0); setAns([]); };
  const ax = { x: [0, 24] as [number, number], xTicks: [0, 6, 12, 18, 24] };
  return (
    <Frame id="lupus-year" title="Two years of visits: act or wait" sub="A generated patient, nine visits. The steroid follows the rules after each visit; your job is to read the tests." src={['la-sacq', 'la-acr25', 'la-eular23']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0">
          <Trend h={172} {...ax} y={[0, 220]} xLabel="Month" yLabel="C3 in mg/dL, dsDNA in units" title="Complement C3 and dsDNA over two years" now={v.m} yTicks={[0, 90, 180]} marks={marks} series={[{ name: 'C3', pts: shown.map((x) => [x.m, x.c3] as [number, number]), hue: 212, dots: true }, { name: 'dsDNA', pts: shown.map((x) => [x.m, x.ds] as [number, number]), hue: 325, dots: true, dash: true }]} />
          <Key items={[{ label: 'C3, limit 90', hue: 212 }, { label: 'dsDNA, limit 75', hue: 325, dash: true }]} />
          <Trend h={128} {...ax} y={[0, 2.5]} xLabel="Month" yLabel="Urine protein-creatinine ratio, g/g" title="Urine protein over two years" now={v.m} band={{ lo: 0, hi: 0.5, label: 'under 0.5' }} yTicks={[0, 1, 2]} series={[{ name: 'ratio', pts: shown.map((x) => [x.m, x.up] as [number, number]), hue: 28, dots: true }]} />
          <Trend h={112} {...ax} y={[0, 20]} xLabel="Month" yLabel="Prednisone, mg a day" title="Prednisone dose over two years" now={v.m} band={{ lo: 0, hi: 5, label: '5 or less' }} yTicks={[0, 10, 20]} series={[{ name: 'prednisone', pts: shown.map((x) => [x.m, x.pred] as [number, number]), hue: 262, dots: true }]} />
        </div>
        <div className="min-w-0 space-y-3">
          <div className="flex items-baseline justify-between text-sm"><b>Month {v.m}, visit {i + 1} of 9</b><span className="text-xs text-muted-foreground" aria-live="polite">{good} of {done} right</span></div>
          <p className="rounded-xl border-2 border-dashed p-3 text-sm">{v.feel}</p>
          <Labs rows={[{ l: 'C3', v: `${v.c3} mg/dL`, bad: v.c3 < 90 }, { l: 'dsDNA', v: `${v.ds} units`, bad: v.ds > 75 }, { l: 'Urine protein', v: `${v.prot} mg/dL` }, { l: 'Urine creatinine', v: `${v.creat} mg/dL` }, { l: 'Ratio', v: `${upcr(v.prot, v.creat).toFixed(2)} g/g`, bad: v.up > 0.5 }, { l: 'Prednisone', v: `${v.pred} mg a day` }]} />
          <div><div className="mb-1.5 text-sm font-medium">What do you do?</div><div className="flex flex-wrap gap-1.5">{MOVES3.map((m) => <Chip key={m.v} on={mine === m.v} disabled={!!mine} tone={mine ? (m.v === right3(v) ? 'right' : m.v === mine ? 'wrong' : undefined) : undefined} onClick={() => setAns((a) => { const c = [...a]; c[i] = m.v; return c; })}>{m.l}</Chip>)}</div></div>
          {j && <Verdict tone={j.ok ? 'ok' : 'warn'} title={j.ok ? 'Good call' : MOVES3.find((m) => m.v === right3(v))?.l ?? ''}>{j.say}</Verdict>}
          <div className="flex flex-wrap gap-2">{i < vs.length - 1 ? <Button disabled={!mine} onClick={() => setI((k) => Math.min(vs.length - 1, k + 1))}>Next visit</Button> : mine && <Verdict tone="info" title={`${good} of 9 visits`}>{good >= 8 ? 'You treated the person and not the paper.' : 'Look again at the visits where only the blood moved.'}</Verdict>}<Next onClick={() => reset(seed + 1)}>New patient</Next></div>
        </div>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Teaching model. In Toronto 56 of 924 people had two quiet years with active blood tests; 59% later flared, at a median of 3 years, and swings in the tests did not predict it.</p>
    </Frame>
  );
}

/* ───────────── 3b. fever ───────────── */
const FEVERS: { v: FeverDx; l: string }[] = [{ v: 'infection', l: 'Infection: cultures, antibiotics' }, { v: 'flare', l: 'Lupus flare' }, { v: 'serositis', l: 'Flare of the linings' }];
function FlareOrInfection() {
  const q = useQuiz<FeverDx>(1); const f = useMemo(() => fever(q.seed), [q.seed]); const r = ratioSay(f.esr, f.crp);
  return (
    <Frame id="flare-or-infection" title="Fever in lupus: flare or infection?" sub="New patients without end. Place the dot in your mind first, then decide." src={['la-crp', 'la-pct']}>
      <div className="grid gap-4 md:grid-cols-2">
        <Plot h={226} x={[0, 25]} y={[0, 120]} xLabel="CRP, mg/dL" yLabel="ESR, mm/h" xTicks={[0, 5, 10, 15, 20, 25]} yTicks={[0, 30, 60, 90, 120]} title="ESR against CRP with the two dividing lines">{(sx, sy) => (<>
          <path d={`M${sx(0)},${sy(0)}L${sx(8)},${sy(120)}L${sx(0)},${sy(120)}Z`} fill="hsl(325 60% 50% / .16)" /><path d={`M${sx(0)},${sy(0)}L${sx(25)},${sy(50)}L${sx(25)},${sy(0)}Z`} fill="hsl(28 90% 50% / .18)" />
          <text x={sx(0.3)} y={sy(108)} fontSize={11} fill="currentColor">flare side</text><text x={sx(24.6)} y={sy(6)} textAnchor="end" fontSize={11} fill="currentColor">infection side</text><text x={sx(13)} y={sy(84)} textAnchor="middle" fontSize={11} fill="currentColor" fillOpacity={0.7}>other clues decide</text>
          <circle cx={sx(clamp(f.crp, 0, 25))} cy={sy(clamp(f.esr, 0, 120))} r={7} fill="hsl(212 80% 52%)" stroke="hsl(var(--card))" strokeWidth={2} />
        </>)}</Plot>
        <div className="min-w-0 space-y-2">
          <p className="text-sm"><b>{f.who}.</b> {f.temp} °C. {f.signs}</p>
          <Labs rows={[{ l: 'CRP', v: `${f.crp} mg/dL`, bad: f.crp > 1 }, { l: 'ESR', v: `${f.esr} mm/h`, bad: f.esr > 30 }, { l: 'White cells', v: `${f.wbc} thousand`, bad: f.wbc < 4 || f.wbc > 11 }, { l: 'Lymphocytes', v: `${f.lymph} thousand`, bad: f.lymph < 1 }, { l: 'Procalcitonin', v: `${f.pct} ng/mL`, bad: f.pct > 0.9 }, { l: 'C3 and C4', v: f.c3 }]} />
        </div>
      </div>
      <div className="mt-3"><Guess q={q} options={FEVERS} right={f.dx} ask="What drives the fever?" /></div>
      {q.guess && <div className="mt-3 space-y-2"><Verdict tone={q.guess === f.dx ? 'ok' : 'warn'} title={FEVERS.find((x) => x.v === f.dx)?.l ?? ''}>{f.why}</Verdict><p className="text-sm">ESR divided by CRP: {f.esr} / {f.crp} = <b>{r.q}</b>, {r.zone}.</p></div>}
      {q.guess && q.guess !== 'infection' && f.dx === 'infection' && <Verdict tone="stop" title="The dangerous miss">Steroids for a flare that is an infection can kill. When in doubt, cultures and antibiotics come first.</Verdict>}
      <div className="mt-3"><Next onClick={q.next} /></div>
      <p className="mt-2 text-xs text-muted-foreground">The lines at 2 and 15 come from 53 hospital stays. No test here may keep an ill person from antibiotics.</p>
    </Frame>
  );
}

/* ───────────── 3c. SLEDAI ───────────── */
const GSIDE: [string, string, 'l' | 'r', number, string][] = [['brain', 'Brain, nerves', 'l', 0, 'brain'], ['eye', 'Eye', 'l', 1, 'eye'], ['vessel', 'Vessels', 'l', 2, 'vessel'], ['kidney', 'Urine', 'l', 3, 'kidney'], ['joints', 'Joints, muscle', 'l', 4, 'joints'], ['fever', 'Fever', 'r', 0, 'fever'], ['skin', 'Skin, mouth', 'r', 1, 'skin'], ['serosa', 'Linings', 'r', 2, 'serosa'], ['blood', 'Blood cells', 'r', 3, 'blood'], ['sero', 'C3, dsDNA', 'r', 4, 'lab']];
const SPRE: { l: string; v: { on: string[]; last: number; say: string } }[] = [
  { l: 'Joints and rash', v: { on: ['ar', 'ra', 'co', 'dn'], last: 2, say: 'White cells are 3,400: no point, since the cut is 3,000. Moderate score, and a rise of more than 3.' } },
  { l: 'Silent kidney', v: { on: ['pr', 'hu', 'co', 'dn'], last: 4, say: 'The person feels well. Twelve points come from the urine and the blood alone.' } },
  { l: 'Lung bleeding', v: { on: ['co', 'pt'], last: 2, say: 'Three points for a person in intensive care. Bleeding in the lungs, hemolysis and myelitis are not on the list. Never triage by this score.' } },
  { l: 'Quiet for a year', v: { on: ['dn'], last: 2, say: 'Two points from dsDNA. The clinical score is 0, which is what remission asks for.' } },
];
function SledaiMap() {
  const [on, setOn] = useState<string[]>(SPRE[0].v.on); const [last, setLast] = useState(2); const [sel, setSel] = useState('joints'); const [say, setSay] = useState(SPRE[0].v.say); const s = sledai(on); const b = band(s); const f = flareBy(s, last);
  const sum = (g: string) => DES.filter((d) => d.g === g && on.includes(d.id)).reduce((a, d) => a + d.w, 0); const list = DES.filter((d) => d.g === sel); const at = (v: number) => 6 + (Math.min(v, 30) / 30) * 348;
  return (
    <Frame id="sledai-map" title="Score the activity (SLEDAI-2K)" sub="Tap an organ, tick what was there in the last 30 days and is caused by lupus." src={['la-sledai', 'la-sfi', 'la-eular23']}>
      <Presets items={SPRE} onPick={(p) => { setOn(p.on); setLast(p.last); setSay(p.say); }} />
      <div className="grid gap-4 md:grid-cols-2">
        <Figure pills={GSIDE.map(([id, name, side, row, organ]) => ({ id, name, side, row, organ, sub: sum(id) ? `${sum(id)} points` : 'none', on: sum(id) > 0 }))} glow={GSIDE.filter(([id]) => sum(id) > 0).map((g) => g[4])} active={sel} onPick={setSel} title="Lupus activity by organ" />
        <div className="min-w-0 space-y-3">
          <div className="flex flex-col gap-1.5">{list.map((d) => <button key={d.id} type="button" aria-pressed={on.includes(d.id)} onClick={() => { setSay(''); setOn((v) => (v.includes(d.id) ? v.filter((x) => x !== d.id) : [...v, d.id])); }} className={cn('flex items-center justify-between gap-2 rounded-xl border px-3 py-1.5 text-left text-sm transition', on.includes(d.id) ? 'border-primary bg-primary/10' : 'hover:bg-muted')}><span><span className="font-medium">{d.name}</span><span className="block text-xs text-muted-foreground">{d.rule}</span></span><b className="shrink-0 tabular-nums">+{d.w}</b></button>)}</div>
          <Slider label="Score at the last visit" value={last} min={0} max={30} onChange={setLast} />
        </div>
      </div>
      <svg viewBox="0 0 360 62" className="mt-3 h-auto w-full" role="img" aria-label={`Score ${s}, ${b}`}><title>{`Score ${s}, ${b}`}</title>
        {([[0, 6, 'mild', 150], [6, 12, 'moderate', 40], [12, 30, 'severe', 350]] as const).map(([a, z, l, h]) => <g key={l}><rect x={at(a)} y={22} width={at(z) - at(a)} height={14} fill={`hsl(${h} 65% 50% / .45)`} /><text x={(at(a) + at(z)) / 2} y={50} textAnchor="middle" fontSize={11} fill="currentColor">{l}</text></g>)}
        <path d={`M${at(last)},20l-5,-8h10z`} fill="currentColor" fillOpacity={0.45} /><path d={`M${at(s)},20l-7,-11h14z`} fill={RED} /><text x={clamp(at(s) + 10, 10, 330)} y={13} fontSize={12} fontWeight={700} fill="currentColor">{s > 30 ? `${s} (off the scale)` : s}</text>
      </svg>
      <div className="mt-1 space-y-2"><Verdict tone={b === 'severe' ? 'stop' : b === 'moderate' ? 'warn' : 'ok'} title={`${s} points, ${b === 'none' ? 'no activity' : b}; ${f}`}>Without complement and dsDNA: {clinicalSledai(on)}. Change since the last visit: {s - last > 0 ? '+' : ''}{s - last}.</Verdict>{say && <p className="rounded-xl bg-muted/60 p-3 text-sm">{say}</p>}</div>
    </Frame>
  );
}

/* ───────────── 3d. targets ───────────── */
const T0: Tgt = { sledai: 0, sero: 2, major: false, fresh: false, pga: 0.4, pred: 10, stable: true };
function LldasCheck() {
  const [t, setT] = useState<Tgt>(T0); const r = targets(t); const set = <K extends keyof Tgt>(k: K, v: Tgt[K]) => setT((x) => ({ ...x, [k]: v }));
  const missL = r.rows.filter((x) => x.low === false).length, missR = r.rows.filter((x) => x.rem === false).length; const rad = r.rem ? 0 : r.low ? 34 + missR * 5 : 74 + Math.min(4, missL) * 9; const a = -0.7;
  const mark = (v: boolean | null) => (v === null ? <span className="text-muted-foreground">not asked</span> : v ? <span style={{ color: wordTone(GREEN) }}>✓ met</span> : <span style={{ color: wordTone(RED) }}>✗ missed</span>);
  return (
    <Frame id="lldas-check" title="Are we at the target?" sub="Lower the prednisone and settle the rest: the dot moves from the outer field to low disease activity, then to remission." src={['la-doris', 'la-lldas']}>
      <Presets items={[{ l: 'Well on 10 mg', v: T0 }, { l: 'One sore joint, 5 mg', v: { ...T0, sledai: 2, pga: 0.8, pred: 5 } }, { l: 'Protein in the urine', v: { ...T0, sledai: 4, sero: 0, major: true, pred: 5, pga: 0.9 } }, { l: 'Quiet on 4 mg, dsDNA high', v: { ...T0, pred: 4, pga: 0.2 } }]} onPick={setT} />
      <div className="grid gap-4 md:grid-cols-2">
        <svg viewBox="0 0 360 236" className="h-auto w-full" role="img" aria-label={r.rem ? 'In remission' : r.low ? 'In low disease activity' : 'Not at target'}><title>{r.rem ? 'In remission' : r.low ? 'In low disease activity' : 'Not at target'}</title>
          <circle cx={180} cy={118} r={114} fill="hsl(350 70% 50% / .12)" stroke="currentColor" strokeOpacity={0.25} /><circle cx={180} cy={118} r={68} fill="hsl(40 90% 50% / .25)" stroke="currentColor" strokeOpacity={0.3} /><circle cx={180} cy={118} r={29} fill="hsl(150 60% 45% / .5)" stroke="currentColor" strokeOpacity={0.4} />
          <text x={180} y={24} textAnchor="middle" fontSize={11} fill="currentColor">active</text><text x={180} y={70} textAnchor="middle" fontSize={11} fill="currentColor">low activity</text><text x={180} y={140} textAnchor="middle" fontSize={11} fill="currentColor">remission</text>
          <circle cx={180 + rad * Math.cos(a)} cy={118 + rad * Math.sin(a)} r={9} fill="hsl(212 80% 50%)" stroke="hsl(var(--card))" strokeWidth={2.5} />
        </svg>
        <div className="min-w-0 space-y-2">
          <Slider label="Prednisone, mg a day" value={t.pred} min={0} max={30} step={0.5} onChange={(v) => set('pred', v)} />
          <Slider label="Clinical SLEDAI-2K points" value={t.sledai} min={0} max={12} onChange={(v) => set('sledai', v)} hint="Without complement and dsDNA" />
          <Slider label="Points from C3, C4 and dsDNA" value={t.sero} min={0} max={4} step={2} onChange={(v) => set('sero', v)} />
          <Slider label="Doctor’s overall mark" value={t.pga} min={0} max={3} step={0.1} onChange={(v) => set('pga', v)} />
          <div className="grid gap-1.5"><Toggle label="Kidney, brain, heart, lung or vessels active" on={t.major} onChange={(v) => set('major', v)} /><Toggle label="Something new since the last visit" on={t.fresh} onChange={(v) => set('fresh', v)} /><Toggle label="Other drugs stable and tolerated" on={t.stable} onChange={(v) => set('stable', v)} /></div>
        </div>
      </div>
      <div className="mt-3 overflow-x-auto"><table className="w-full text-sm"><thead><tr className="text-left text-xs text-muted-foreground"><th className="py-1 pr-2 font-medium">Part</th><th className="py-1 pr-2 font-medium">Low activity</th><th className="py-1 font-medium">Remission</th></tr></thead><tbody>{r.rows.map((x) => <tr key={x.l} className="border-t"><td className="py-1.5 pr-2">{x.l}</td><td className="py-1.5 pr-2 whitespace-nowrap">{mark(x.low)}</td><td className="py-1.5 whitespace-nowrap">{mark(x.rem)}</td></tr>)}</tbody></table></div>
      <div className="mt-3"><Verdict tone={r.rem ? 'ok' : r.low ? 'info' : 'warn'} title={r.rem ? 'DORIS remission' : r.low ? 'Low disease activity (LLDAS)' : 'Not at a target yet'}>{r.rem ? `Even with ${t.sero ? 'active blood tests' : 'quiet blood tests'}: the definition ignores them. Hold it: new damage was 40% less frequent in people in remission (hazard ratio 0.60).` : r.low ? 'Good, and worth keeping. The next goal is remission.' : t.pred > 7.5 && !t.major && t.sledai <= 4 ? 'The lupus is quiet, the dose is not. Lower prednisone; if that fails, add a steroid-sparing drug.' : 'Find the reason: missed tablets, sun, infection, or a drug that is not enough.'}</Verdict></div>
    </Frame>
  );
}

/* ───────────── 4a. hydroxychloroquine ───────────── */
function HcqDose() {
  const [kg, setKg] = useState(62); const [yrs, setYrs] = useState(8); const [ckd, setCkd] = useState(false); const [tam, setTam] = useState(false); const [late, setLate] = useState(false); const [all, setAll] = useState<'fit' | 'all'>('fit');
  const w = hcqWeek(kg); const mg = all === 'fit' ? w.mg : 400; const per = mg / kg; const days = all === 'fit' ? w.days : [2, 2, 2, 2, 2, 2, 2]; const risk = retina(yrs, per, ckd, tam); const early = ckd || tam || late;
  const line = (p: number, c: boolean, t: boolean) => Array.from({ length: 26 }, (_, y) => [y, round(100 * retina(y, p, c, t), 2)] as [number, number]);
  return (
    <Frame id="hcq-dose" title="Hydroxychloroquine: dose and eyes" sub="Dose by real weight, 200 mg tablets, not split. The curve joins published points at 5, 10 and 20 years with the published odds ratios." src={['la-acr25', 'la-melles', 'la-aao', 'la-hcqlabel']}>
      <Presets items={[{ l: 'Teenager, 48 kg', v: [48, 3, 0, 0, 0] }, { l: 'Adult, 62 kg', v: [62, 8, 0, 0, 0] }, { l: '95 kg, kidney disease', v: [95, 12, 1, 0, 1] }, { l: '70 kg, on tamoxifen', v: [70, 6, 0, 1, 1] }]} onPick={(p) => { setKg(p[0]); setYrs(p[1]); setCkd(!!p[2]); setTam(!!p[3]); setLate(!!p[4]); setAll('fit'); }} />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-2">
          <Slider label="Weight" value={kg} min={20} max={130} unit={` kg (${Math.round(kg * 2.2046)} lb)`} onChange={setKg} />
          <Slider label="Years on the drug" value={yrs} min={0} max={25} unit=" years" onChange={setYrs} />
          <div className="grid gap-1.5"><Toggle label="Kidney disease (eGFR under 60)" on={ckd} onChange={setCkd} /><Toggle label="Takes tamoxifen" on={tam} onChange={setTam} /><Toggle label="Started after age 45" on={late} onChange={setLate} hint="Changes the eye schedule only" /></div>
          <Segmented label="Plan" value={all} options={[{ v: 'fit', l: 'By weight' }, { v: 'all', l: '400 mg a day for everyone' }]} onChange={setAll} />
        </div>
        <div className="min-w-0">
          <div className="mb-2 text-sm">Limit: {kg} kg × 5 mg = {Math.round(kg * 5)} mg{kg * 5 > 400 ? ', capped at 400 mg' : ''} a day, or {Math.round(hcqMax(kg) * 7).toLocaleString('en-US')} mg a week.</div>
          <svg viewBox="0 0 360 84" className="h-auto w-full" role="img" aria-label={`Tablets a day: ${days.join(', ')}`}><title>{`Tablets a day: ${days.join(', ')}`}</title>
            {days.map((n, i) => <g key={i} transform={`translate(${4 + i * 51} 0)`}><rect x={0} y={2} width={46} height={62} rx={8} fill="hsl(var(--muted))" /><text x={23} y={79} textAnchor="middle" fontSize={11} fill="currentColor">{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i]}</text>{Array.from({ length: n }, (_, k) => <ellipse key={k} cx={23} cy={n === 1 ? 33 : 20 + k * 26} rx={14} ry={8.5} fill="hsl(280 60% 62%)" stroke="hsl(280 50% 40%)" />)}{n === 0 && <text x={23} y={37} textAnchor="middle" fontSize={11} fill="currentColor" fillOpacity={0.75}>none</text>}</g>)}
          </svg>
          <div className="mt-2 grid grid-cols-2 gap-2"><Stat label="Mean dose, mg a day" value={Math.round(mg)} /><Stat label="mg per kg a day" value={per.toFixed(1)} tone={per > 5.05 ? RED : GREEN} /></div>
          {per < 3.8 && <p className="mt-1 text-xs text-muted-foreground">Tablets that cannot be split leave a gap to the limit at low weights. Low doses go with more flares, so ask the pharmacy about 100 or 300 mg tablets.</p>}
        </div>
      </div>
      <div className="mt-3"><Trend h={196} x={[0, 25]} y={[0, Math.max(30, Math.ceil((100 * retina(25, per, ckd, tam)) / 10) * 10)]} xLabel="Years on the drug" yLabel="Retinal harm, % of people" title="Chance of retinal harm by years of use" now={yrs} xTicks={[0, 5, 10, 15, 20, 25]} series={[{ name: 'up to 5 mg/kg, no extra risk', pts: line(4.5, false, false), hue: 150, dash: true }, { name: 'this person', pts: line(per, ckd, tam), hue: 350 }]} /><Key items={[{ label: 'this person', hue: 350 }, { label: '4 to 5 mg/kg, healthy kidneys', hue: 150, dash: true }]} /></div>
      <svg viewBox="0 0 360 46" className="mt-1 h-auto w-full" role="img" aria-label="Eye checks by year"><title>Eye checks by year</title>{Array.from({ length: 13 }, (_, y) => { const due = y === 0 || y >= (early ? 1 : 5); return <g key={y} transform={`translate(${14 + y * 27.5} 14)`} opacity={due ? 1 : 0.7}><path d="M-10,0Q0,-11 10,0Q0,11 -10,0Z" fill={due ? 'hsl(200 70% 55% / .35)' : 'none'} stroke="currentColor" /><circle r={due ? 3.2 : 1.4} fill="currentColor" /><text y={26} textAnchor="middle" fontSize={11} fill="currentColor">{y}</text></g>; })}</svg>
      <div className="mt-2"><Verdict tone={per > 5.05 ? 'stop' : early ? 'warn' : 'ok'} title={`About ${round(100 * risk, risk < 0.1 ? 1 : 0)} in 100 with retinal harm after ${yrs} years`}>{per > 5.05 ? 'Over 5 mg/kg the odds are 5.7 times higher. Lower the dose.' : early ? 'Dark eyes mark the checks: baseline, then every year from the first.' : 'Dark eyes mark the checks: baseline, then every year from year 5 at the latest.'} Tests: retinal scan (OCT) and wide-field autofluorescence. Do not stop the drug out of fear: without it flares are 2.5 times as frequent.</Verdict></div>
    </Frame>
  );
}

/* ───────────── 4b. steroid simulator ───────────── */
function SteroidOff() {
  const [p, setP] = useState<Plan4>({ hcq: true, add: 'none', pace: 'six', off: false }); const [seed, setSeed] = useState(3); const c = useClock({ rate: 2.4, max: 18 }); const [kept, setKept] = useState<{ l: string; f: number; low: number; cum: number }[]>([]);
  const run = useMemo(() => course4(seed, p), [seed, p]); const m = Math.floor(c.t); const seen = run.slice(0, m + 1); const now = seen[seen.length - 1]; const many = useMemo(() => hundred(p), [p]); const end = m >= 18;
  const set = (v: Partial<Plan4>) => { setP((x) => ({ ...x, ...v })); c.reset(); }; const name = `${p.hcq ? 'HCQ' : 'no HCQ'}, ${ADDONS.find((a) => a.v === p.add)?.l.toLowerCase()}, ${PACES.find((x) => x.v === p.pace)?.l.toLowerCase()}`;
  const fl = seen.filter((x) => x.flare); const inf = seen.filter((x) => x.infect).length;
  return (
    <Frame id="steroid-off" title="Eighteen months to get off steroids" sub="A teaching model. Its sizes lean on trials: hydroxychloroquine withdrawal, CORTICOLUP, TULIP, BLISS and ALLEGORY. It starts at 30 mg after a flare of joints and skin." src={['la-acr25', 'la-hcqstop', 'la-corticolup', 'la-allegory', 'la-tulip2']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <Toggle label="Hydroxychloroquine" on={p.hcq} onChange={(v) => set({ hcq: v })} />
          <div><div className="mb-1 text-sm font-medium">Add a steroid-sparing drug</div><div className="flex flex-wrap gap-1.5">{ADDONS.map((a) => <Chip key={a.v} on={p.add === a.v} onClick={() => set({ add: a.v as AddOn })}>{a.l}</Chip>)}</div></div>
          <div><div className="mb-1 text-sm font-medium">Speed of the taper</div><div className="flex flex-wrap gap-1.5">{PACES.map((a) => <Chip key={a.v} on={p.pace === a.v} onClick={() => set({ pace: a.v as Pace })}>{a.l}</Chip>)}</div></div>
          <Toggle label="Go on from 5 mg to zero" on={p.off} onChange={(v) => set({ off: v })} hint="From month 12, or 16 with the slow taper" />
          <div className="flex flex-wrap gap-2"><Button onClick={() => (end ? c.reset() : c.setRunning(!c.running))}>{end ? <><RotateCcw className="h-4 w-4" /> Again</> : c.running ? <><Pause className="h-4 w-4" /> Pause</> : <><Play className="h-4 w-4" /> Run</>}</Button><Button variant="soft" onClick={() => { c.setRunning(false); c.setT(Math.min(18, m + 1)); }} disabled={end}>One month</Button><Button variant="outline" onClick={() => { setSeed((s) => s + 1); c.reset(); }}><Shuffle className="h-4 w-4" /> Other person</Button></div>
        </div>
        <div className="min-w-0">
          <Trend h={226} x={[0, 18]} y={[0, 40]} xLabel="Month" yLabel="Prednisone in mg, activity in points" title="Prednisone and lupus activity over 18 months" xTicks={[0, 3, 6, 9, 12, 15, 18]} yTicks={[0, 10, 20, 30, 40]} now={m} band={{ lo: 0, hi: 5, label: 'goal: 5 or less' }} marks={fl.slice(-4).map((x) => ({ t: x.m, label: 'flare', hue: 350 }))}
            series={[{ name: 'plan', pts: Array.from({ length: 19 }, (_, k) => [k, predAt(k, p)] as [number, number]), hue: 262, dash: true, faint: true }, { name: 'prednisone', pts: seen.map((x) => [x.m, x.pred] as [number, number]), hue: 262 }, { name: 'activity', pts: seen.map((x) => [x.m, x.act] as [number, number]), hue: 350, dots: true }]} />
          <Key items={[{ label: 'prednisone', hue: 262 }, { label: 'plan', hue: 262, dash: true }, { label: 'activity', hue: 350 }]} />
          <div className="mt-2 grid grid-cols-3 gap-2"><Stat label="Flares" value={fl.length} tone={fl.length ? RED : undefined} /><Stat label="Infections" value={inf} tone={inf ? AMBER : undefined} /><Stat label="Prednisone so far, g" value={(now.cum / 1000).toFixed(1)} /></div>
        </div>
      </div>
      {end && <div className="mt-3"><Verdict tone={now.pred <= 5 && !fl.length ? 'ok' : now.pred <= 7.5 ? 'info' : 'warn'} title={now.pred <= 5 && now.act <= 5 ? 'Quiet, on 5 mg or less' : now.pred <= 5 ? 'Low dose, but not quiet' : 'Still on too much prednisone'}>{!p.hcq ? 'Without hydroxychloroquine the ground burns. Put it back first.' : p.pace === 'fast' ? 'Six weeks is faster than most steroid-sparing drugs start to work, and the adrenal glands need longer too.' : p.add === 'none' ? 'Hydroxychloroquine alone holds some people. When a taper fails twice, add a drug instead of a dose.' : 'The added drug takes the place of the steroid. Give it its months: anifrolumab is quick, belimumab slow.'}</Verdict></div>}
      <div className="mt-3 rounded-xl border p-3">
        <div className="mb-2 text-sm font-medium">The same plan in 100 people</div>
        <Crowd title={`${many.low} of 100 quiet on 5 mg or less at month 18`} groups={[{ count: many.low, label: 'quiet on 5 mg or less at month 18', hue: 150 }]} />
        <div className="mt-2 grid grid-cols-3 gap-2"><Stat label="Had a flare" value={many.flares} /><Stat label="Had an infection" value={many.inf} /><Stat label="Mean prednisone, g" value={(many.cum / 1000).toFixed(1)} /></div>
        <div className="mt-2 flex flex-wrap items-center gap-2"><Button variant="outline" onClick={() => setKept((k) => (k.some((x) => x.l === name) ? k : [...k.slice(-3), { l: name, f: many.flares, low: many.low, cum: many.cum }]))}>Keep to compare</Button>{kept.length > 0 && <Button variant="ghost" onClick={() => setKept([])}>Clear</Button>}</div>
        {kept.length > 0 && <div className="mt-2 overflow-x-auto"><table className="w-full text-xs"><thead><tr className="text-left text-muted-foreground"><th className="py-1 pr-2">Plan</th><th className="pr-2">Flared</th><th className="pr-2">Quiet</th><th>g</th></tr></thead><tbody>{kept.map((k) => <tr key={k.l} className="border-t"><td className="py-1 pr-2">{k.l}</td><td className="pr-2 tabular-nums">{k.f}</td><td className="pr-2 tabular-nums">{k.low}</td><td className="tabular-nums">{(k.cum / 1000).toFixed(1)}</td></tr>)}</tbody></table></div>}
      </div>
    </Frame>
  );
}

/* ───────────── 4c. ladder ───────────── */
function LupusLadder() {
  const [i, setI] = useState(0); const [pick, setPick] = useState<Record<string, string>>({}); const [sc, setSc] = useState(5); const [plt, setPlt] = useState(140); const [sk, setSk] = useState(4);
  const r = RUNGS[i]; const mine = pick[r.id]; const opts = useMemo(() => shuffle(i + 3, [r.first, ...r.wrong]), [i, r]); const sev = severity(sc, plt * 1000, sk); const lev = { mild: 0, moderate: 1, severe: 2 }; const good = RUNGS.filter((x) => pick[x.id] === x.first).length;
  const steps = [['mild', 'Creams, NSAID or colchicine'], ['moderate', 'Methotrexate, azathioprine, mycophenolate'], ['severe', 'Pulse, cyclophosphamide, anti-CD20']] as const;
  return (
    <Frame id="lupus-ladder" title="Pick the first treatment by organ" sub="Eight problems. Choose first, then compare the American and the European plan." src={['la-acr25', 'la-eular23']}>
      <div className="mb-3 flex flex-wrap gap-1.5">{RUNGS.map((x, k) => <Chip key={x.id} on={k === i} onClick={() => setI(k)}>{pick[x.id] ? (pick[x.id] === x.first ? '✓ ' : '✗ ') : ''}{x.name}</Chip>)}</div>
      <div className="grid gap-4 md:grid-cols-2">
        <svg viewBox="0 0 360 214" className="h-auto w-full" role="img" aria-label={`Severity: ${r.sev}`}><title>{`Severity: ${r.sev}`}</title>
          <path d="M40,8V176M84,8V176" stroke="currentColor" strokeOpacity={0.5} strokeWidth={5} strokeLinecap="round" />
          {steps.map(([s, l], k) => { const y = 150 - k * 58; const on = r.sev === s; return <g key={s}><line x1={40} x2={84} y1={y} y2={y} stroke={on ? RED : 'currentColor'} strokeOpacity={on ? 1 : 0.5} strokeWidth={on ? 7 : 4} />{on && <circle cx={62} cy={y - 14} r={9} fill="hsl(212 80% 52%)" />}<text x={98} y={y - 3} fontSize={12} fontWeight={on ? 700 : 500} fill="currentColor">{s}</text><text x={98} y={y + 12} fontSize={11} fill="currentColor" fillOpacity={0.75}>{l}</text></g>; })}
          <rect x={6} y={182} width={348} height={26} rx={8} fill="hsl(280 55% 55% / .22)" /><text x={180} y={199} textAnchor="middle" fontSize={12} fontWeight={600} fill="currentColor">Ground: hydroxychloroquine, shade, vaccines</text>
        </svg>
        <div className="min-w-0 space-y-2">
          <div className="text-base font-semibold">{r.name}</div>
          <div className="flex items-baseline justify-between text-sm"><span className="font-medium">First step, on top of the ground?</span><span className="text-xs text-muted-foreground" aria-live="polite">{good} of {Object.keys(pick).length} right</span></div>
          <div className="flex flex-col gap-1.5">{opts.map((o) => <Chip key={o} on={mine === o} disabled={!!mine} tone={mine ? (o === r.first ? 'right' : o === mine ? 'wrong' : undefined) : undefined} onClick={() => setPick((v) => ({ ...v, [r.id]: o }))}>{o}</Chip>)}</div>
        </div>
      </div>
      {mine && <div className="mt-3 grid gap-2 sm:grid-cols-2"><div className="rounded-xl border p-3 text-sm"><div className="text-xs font-semibold text-muted-foreground">ACR 2025</div>{r.acr}</div><div className="rounded-xl border p-3 text-sm"><div className="text-xs font-semibold text-muted-foreground">EULAR 2023</div>{r.eular}</div><p className="text-sm sm:col-span-2">{r.note}</p></div>}
      <div className="mt-3 rounded-xl border p-3"><div className="mb-2 text-sm font-medium">How severe is it? The EULAR bands</div><div className="grid gap-3 sm:grid-cols-3"><Slider label="SLEDAI" value={sc} min={0} max={30} onChange={setSc} /><Slider label="Platelets" value={plt} min={5} max={250} step={5} unit=" thousand" onChange={setPlt} /><Slider label="Skin with rash" value={sk} min={0} max={40} unit="%" onChange={setSk} /></div><div className="mt-2"><Verdict tone={sev === 'severe' ? 'stop' : sev === 'moderate' ? 'warn' : 'ok'} title={`${sev[0].toUpperCase()}${sev.slice(1)}: rung ${lev[sev] + 1} of 3`}>Mild: score up to 6, platelets 50,000 or more, rash up to 9%. Severe: over 12, under 20,000, over 18%, or a major organ in danger. One severe feature is enough.</Verdict></div></div>
    </Frame>
  );
}

/* ───────────── 4d. trials ───────────── */
function SriCrowd() {
  const [id, setId] = useState('all'); const [g, setG] = useState(20); const [open, setOpen] = useState<string[]>([]); const t = TRIALS4.find((x) => x.id === id) ?? TRIALS4[0]; const show = open.includes(id); const extra = round(t.act - t.pbo, 1);
  return (
    <Frame id="sri-crowd" title="How much does the drug add?" sub="Everyone in these trials also took standard care. Guess the placebo group first." src={['la-benlysta', 'la-saphnelo', 'la-tulipsc', 'la-allegory', 'la-phoenycs']}>
      <div className="mb-3 flex flex-wrap gap-1.5">{TRIALS4.map((x) => <Chip key={x.id} on={x.id === id} onClick={() => setId(x.id)}>{x.l}</Chip>)}</div>
      <p className="mb-3 text-sm"><b>{t.drug}</b>, {t.n}. Counted: {t.end}.</p>
      {!show ? (
        <div className="space-y-3"><Slider label="How many of 100 respond on standard care alone?" value={g} min={0} max={100} onChange={setG} /><Button onClick={() => setOpen((o) => [...o, id])}>Show the trial</Button></div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          <Crowd title={`${t.l}: ${t.pbo} respond anyway, ${extra} more with the drug`} groups={[{ count: round(t.pbo), label: 'respond on standard care alone', hue: 212 }, { count: round(t.act) - round(t.pbo), label: 'respond only with the drug', hue: 280 }]} />
          <div className="min-w-0 space-y-2">
            <div className="grid grid-cols-3 gap-2"><Stat label="Drug, %" value={t.act} /><Stat label="Placebo, %" value={t.pbo} /><Stat label="Treat for one more" value={nnt(t.act, t.pbo)} /></div>
            <Verdict tone={Math.abs(g - t.pbo) <= 6 ? 'ok' : 'info'} title={`You said ${g}; it was ${t.pbo}`}>{t.id === 'emb' ? 'The interval includes no effect, so this trial did not prove benefit in Black patients. It was smaller than hoped, not proof of no effect. Trials must enroll the people who carry most of the disease.' : 'Close care, hydroxychloroquine and steroids already help a third to a half. That is why lupus trials fail so easily and why the drug’s own share is smaller than the headline.'} {t.ci}.</Verdict>
          </div>
        </div>
      )}
      <Plot h={34 + TRIALS4.length * 24} pad={{ l: 82, r: 14, t: 8, b: 32 }} x={[0, 100]} y={[0, TRIALS4.length]} xLabel="Responders, % (open a trial to see it)" xTicks={[0, 20, 40, 60, 80, 100]} title="Responders on placebo and drug by trial">{(sx, sy) => <>{TRIALS4.map((x, k) => { const y = sy(TRIALS4.length - k - 0.5); const o = open.includes(x.id); return <g key={x.id}><text x={78} y={y + 4} textAnchor="end" fontSize={11} fontWeight={x.id === id ? 700 : 400} fill="currentColor">{x.l}</text>{o ? <><line x1={sx(x.pbo)} x2={sx(x.act)} y1={y} y2={y} stroke="hsl(280 60% 55%)" strokeWidth={4} /><circle cx={sx(x.pbo)} cy={y} r={5} fill="hsl(212 75% 52%)" /><circle cx={sx(x.act)} cy={y} r={5} fill="hsl(280 60% 50%)" /></> : <text x={sx(50)} y={y + 4} textAnchor="middle" fontSize={11} fill="currentColor" fillOpacity={0.45}>?</text>}</g>; })}</>}</Plot>
      <p className="text-xs text-muted-foreground">Left dot placebo, right dot drug. Do not rank drugs across trials: SRI-4 and BICLA count different things, and the people differed.</p>
    </Frame>
  );
}

export const TOOLS_LA: Record<string, () => ReactElement> = {
  'lupus-points': () => <LupusPoints />,
  'interferon-loop': () => <InterferonLoop />,
  'lupus-or-not': () => <LupusOrNot />,
  'drug-lupus': () => <DrugLupus />,
  'organ-clock': () => <OrganClock />,
  'organ-hunt': () => <OrganHunt />,
  'brain-or-else': () => <BrainOrElse />,
  'lupus-year': () => <LupusYear />,
  'flare-or-infection': () => <FlareOrInfection />,
  'sledai-map': () => <SledaiMap />,
  'lldas-check': () => <LldasCheck />,
  'hcq-dose': () => <HcqDose />,
  'steroid-off': () => <SteroidOff />,
  'lupus-ladder': () => <LupusLadder />,
  'sri-crowd': () => <SriCrowd />,
};
