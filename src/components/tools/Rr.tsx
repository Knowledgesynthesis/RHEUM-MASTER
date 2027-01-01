/* eslint-disable react-refresh/only-export-components */
import { useEffect, useMemo, useState, type ReactElement, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Pause, Play, RotateCcw, Shuffle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Segmented, Slider, Toggle, Verdict } from '@/components/ui/Controls';
import { Plot } from '@/components/ui/Plot';
import { Trend, Key } from '@/components/care/Trend';
import { Crowd } from '@/components/care/Crowd';
import { JointMap, JointKey } from '@/components/joint/JointMap';
import { HandFilm } from '@/components/joint/HandFilm';
import { pathOf } from '@/lib/plot';
import { blob, rng } from '@/lib/skin';
import { useClock } from '@/lib/useClock';
import { cn, ink } from '@/lib/utils';
import { Frame, Stat } from './Frame';
import * as L from '@/lib/clinical/rr';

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
/** Props that make an SVG group work as a button. */
const tap = (label: string, on: boolean, f: () => void) => ({ role: 'button', tabIndex: 0, 'aria-pressed': on, 'aria-label': label, className: 'cursor-pointer outline-none focus-visible:opacity-60', onClick: f, onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } } });

/* ───────────── 1a. four lumpy diseases, organ by organ ───────────── */
/** Where each organ sits in the figure (240 wide). */
const SPOT: Record<string, ReactElement> = {
  brain: <ellipse cx={120} cy={27} rx={22} ry={12} />, eye: <><circle cx={109} cy={47} r={4.6} /><circle cx={131} cy={47} r={4.6} /></>, tear: <><ellipse cx={99} cy={41} rx={4} ry={3} /><ellipse cx={141} cy={41} rx={4} ry={3} /></>,
  nose: <path d="M120,49L126,63H114Z" />, saliva: <><ellipse cx={95} cy={63} rx={5} ry={8} /><ellipse cx={145} cy={63} rx={5} ry={8} /></>, thyroid: <path d="M120,98Q111,90 111,100Q112,110 120,103Q128,110 129,100Q129,90 120,98Z" />,
  lung: <><path d="M110,124Q92,126 88,160Q86,184 92,190Q108,190 111,176Z" /><path d="M130,124Q148,126 152,160Q154,184 148,190Q142,180 130,176Z" /></>, nodes: <><circle cx={108} cy={146} r={6} /><circle cx={103} cy={156} r={4.6} /><circle cx={132} cy={146} r={6} /><circle cx={138} cy={156} r={4.6} /></>,
  heart: <path d="M113,166Q121,158 129,164Q142,166 138,180Q132,194 124,192Q112,186 113,166Z" />, liver: <><path d="M86,202Q110,194 130,204Q124,220 94,224Q84,216 86,202Z" /><ellipse cx={149} cy={212} rx={8} ry={11} /></>, pancreas: <path d="M102,232Q116,224 148,228Q150,234 140,235Q116,234 108,240Q100,240 102,232Z" />,
  aorta: <path d="M116,242H124V268L134,284H126L120,274L114,284H106L116,268Z" />, kidney: <><ellipse cx={95} cy={250} rx={7.5} ry={12} /><ellipse cx={146} cy={250} rx={7.5} ry={12} /></>, skin: <><circle cx={60} cy={186} r={6} /><circle cx={55} cy={202} r={4.6} /><circle cx={65} cy={204} r={4} /></>, joint: <><circle cx={101} cy={330} r={8} /><circle cx={139} cy={330} r={8} /></>,
};
function OrganFigure({ fillOf, picked, onPick, title }: { fillOf: (id: string) => { fill: string; strong: boolean }; picked?: string; onPick: (id: string) => void; title: string }) {
  return (
    <svg viewBox="28 2 184 346" className="mx-auto h-auto w-full max-w-[250px]" role="group" aria-label={title}>
      <title>{title}</title>
      <g className="fill-muted" stroke="currentColor" strokeOpacity={0.3}>
        <path d="M110,78H130V104H110Z" /><path d="M84,112Q120,98 156,112L184,214Q188,232 180,236Q172,236 170,224L152,160L154,250Q158,276 156,300L152,346H124L120,302L116,346H88L84,300Q82,276 86,250L88,160L70,224Q68,236 60,236Q52,232 56,214Z" /><ellipse cx={120} cy={46} rx={29} ry={36} />
      </g>
      {['brain', 'eye', 'tear', 'nose', 'saliva', 'thyroid', 'lung', 'nodes', 'heart', 'liver', 'pancreas', 'kidney', 'aorta', 'skin', 'joint'].map((id) => {
        const o = L.ORGANS.find((x) => x.id === id); const f = fillOf(id); const on = picked === id;
        return <g key={id} {...tap(o?.name ?? id, on, () => onPick(id))} fill={f.fill} stroke={on ? 'hsl(var(--foreground))' : 'currentColor'} strokeOpacity={on ? 1 : 0.55} strokeWidth={on ? 2.2 : f.strong ? 1.6 : 0.8} strokeDasharray={!on && !f.strong ? '2 1.5' : undefined}><title>{`${o?.name ?? id}`}</title>{SPOT[id]}</g>;
      })}
    </svg>
  );
}
/** The tissue under the microscope: four generated textures. */
function Tissue({ dz, seed = 1 }: { dz: L.Dz; seed?: number }) {
  const body = useMemo(() => {
    const R = rng(seed * 17 + dz.length * 7 + (dz === 'tb' ? 3 : 0)); const out: ReactElement[] = []; let k = 0; const cell = (x: number, y: number, r: number, fill: string, o = 1) => out.push(<circle key={k++} cx={x.toFixed(1)} cy={y.toFixed(1)} r={r.toFixed(1)} fill={fill} opacity={o} />);
    const giant = (x: number, y: number, r: number) => { out.push(<circle key={k++} cx={x} cy={y} r={r} fill="hsl(330 55% 74%)" stroke="hsl(330 45% 55%)" strokeWidth={0.8} />); for (let i = 0; i < 11; i++) { const a = 0.3 + (i / 11) * 4.6; cell(x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72, 1.7, 'hsl(265 50% 36%)'); } };
    const ball = (x: number, y: number, r: number, dead: boolean) => { out.push(<path key={k++} d={blob(x, y, r, 0.1, Math.round(x + y), 1)} fill="hsl(325 50% 80%)" />); for (let i = 0; i < r * 1.7; i++) { const a = R() * 6.28, q = (dead ? 0.62 + R() * 0.34 : Math.sqrt(R()) * 0.9) * r; out.push(<ellipse key={k++} cx={(x + Math.cos(a) * q).toFixed(1)} cy={(y + Math.sin(a) * q).toFixed(1)} rx={3.1} ry={1.5} transform={`rotate(${Math.round(a * 57 + 90)} ${(x + Math.cos(a) * q).toFixed(1)} ${(y + Math.sin(a) * q).toFixed(1)})`} fill="hsl(275 38% 52%)" opacity={0.85} />); } };
    if (dz === 'sarc') { ([[62, 56, 33], [150, 50, 30], [108, 118, 36], [196, 112, 30], [38, 128, 26]] as const).forEach(([x, y, r], i) => { ball(x, y, r, false); if (i < 4) giant(x + 6, y + 4, 8.5); }); for (let i = 0; i < 26; i++) cell(R() * 240, R() * 160, 1.6, 'hsl(255 55% 36%)'); }
    if (dz === 'tb') { ball(116, 82, 64, true); out.push(<path key={k++} d={blob(116, 82, 37, 0.14, 4)} fill="hsl(345 60% 86%)" />); for (let i = 0; i < 24; i++) cell(116 + (R() - 0.5) * 56, 82 + (R() - 0.5) * 50, 0.9, 'hsl(280 25% 55%)', 0.6); giant(72, 48, 9); giant(160, 118, 9); for (let i = 0; i < 130; i++) { const a = R() * 6.28, q = 66 + R() * 12; cell(116 + Math.cos(a) * q, 82 + Math.sin(a) * q, 1.7, 'hsl(255 58% 34%)'); } }
    if (dz === 'igg4') { for (let c = 0; c < 4; c++) { const cx = [56, 152, 96, 206][c], cy = [50, 42, 122, 116][c]; for (let i = 0; i < 15; i++) { const a = (i / 15) * 6.28; out.push(<path key={k++} d={`M${cx},${cy}q${(Math.cos(a) * 18 - Math.sin(a) * 9).toFixed(1)},${(Math.sin(a) * 18 + Math.cos(a) * 9).toFixed(1)} ${(Math.cos(a) * 42).toFixed(1)},${(Math.sin(a) * 42).toFixed(1)}`} fill="none" stroke="hsl(330 48% 66%)" strokeWidth={2.2} opacity={0.75} />); } } for (let i = 0; i < 88; i++) { const x = R() * 240, y = R() * 160; cell(x, y, 2.5, i % 3 ? 'hsl(26 72% 40%)' : 'hsl(255 52% 42%)'); } }
    if (dz === 'gpa') { out.push(<path key={k++} d={blob(96, 84, 52, 0.34, 9 + seed, 1.25)} fill="hsl(235 32% 62%)" />); for (let i = 0; i < 120; i++) { const a = R() * 6.28, q = Math.sqrt(R()) * 44; cell(96 + Math.cos(a) * q * 1.2, 84 + Math.sin(a) * q, 1.1, 'hsl(240 45% 30%)', 0.8); } giant(168, 40, 9); giant(40, 140, 8); out.push(<circle key={k++} cx={196} cy={108} r={21} fill="hsl(350 70% 72%)" stroke="hsl(350 60% 45%)" strokeWidth={5} strokeDasharray="14 5" />); out.push(<circle key={k++} cx={196} cy={108} r={9} fill="hsl(0 70% 50%)" />); for (let i = 0; i < 40; i++) { const a = R() * 6.28, q = 14 + R() * 14; cell(196 + Math.cos(a) * q, 108 + Math.sin(a) * q, 1.6, 'hsl(255 55% 34%)'); } }
    return out;
  }, [dz, seed]);
  return <svg viewBox="0 0 240 160" className="h-auto w-full rounded-xl" role="img" aria-label="Tissue under the microscope, schematic"><title>Tissue under the microscope, schematic</title><rect width={240} height={160} rx={8} fill="hsl(330 45% 92%)" />{body}</svg>;
}
const DZS: L.Dz[] = ['sarc', 'igg4', 'gpa', 'tb'];
function GranulomaMap() {
  const [mode, setMode] = useState<'map' | 'quiz'>('map'); const [dz, setDz] = useState<L.Dz>('sarc'); const [org, setOrg] = useState('nodes'); const [slide, setSlide] = useState(false);
  const q = useQuiz<L.Dz>(1); const c = L.organCase(q.seed); const o = L.ORGANS.find((x) => x.id === org) ?? L.ORGANS[0]; const quiz = mode === 'quiz';
  const fillOf = (id: string) => { const u = L.ORGANS.find((x) => x.id === id); if (quiz) return { fill: c.on.includes(id) ? hsl(q.guess ? L.DZ[c.dx].hue : 28, 85, 55) : 'hsl(var(--card))', strong: c.on.includes(id) }; const lv = u?.at[dz]?.[0] ?? 0; return { fill: lv ? hsl(L.DZ[dz].hue, 65, lv === 2 ? 45 : 72) : 'hsl(var(--card))', strong: lv === 2 }; };
  return (
    <Frame id="granuloma-map" title="Four diseases that build lumps" sub="Sarcoid, IgG4 disease, GPA and tuberculosis reach the same organs in different ways. Tap an organ to compare them." src={['rr-ats', 'rr-organs', 'rr-ig4crit', 'rr-kdigo']}>
      <Segmented value={mode} options={[{ v: 'map', l: 'Compare' }, { v: 'quiz', l: 'Name the disease' }]} onChange={setMode} />
      {!quiz && <div className="mt-2 flex flex-wrap gap-1.5">{DZS.map((d) => <Chip key={d} on={d === dz} onClick={() => setDz(d)}><span className="mr-1.5 inline-block h-2.5 w-2.5 rounded-full" style={{ background: hsl(L.DZ[d].hue, 65, 45) }} />{L.DZ[d].name}</Chip>)}</div>}
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="min-w-0">
          <OrganFigure fillOf={fillOf} picked={org} onPick={setOrg} title={quiz ? 'Organs involved in this patient' : `Organs in ${L.DZ[dz].name}`} />
          <p className="mt-1 text-center text-xs text-muted-foreground">{quiz ? 'Colored: involved in this patient.' : 'Dark, solid line: typical. Pale, dashed line: seldom. White: not expected.'}</p>
        </div>
        <div className="min-w-0 space-y-3">
          {quiz ? <>
            <p className="text-sm"><b>{c.who}.</b> Involved: {c.on.map((id) => L.ORGANS.find((x) => x.id === id)?.name.toLowerCase()).join(', ')}. {c.lab}.</p>
            {slide || q.guess ? <Tissue dz={c.dx} seed={q.seed} /> : <Button variant="soft" onClick={() => setSlide(true)}>Look at the biopsy</Button>}
            <Guess q={q} ask="Which disease?" right={c.dx} options={DZS.map((d) => ({ v: d, l: L.DZ[d].name }))} />
            {q.guess && <Verdict tone={q.guess === c.dx ? 'ok' : 'warn'} title={L.DZ[c.dx].name}><p>{c.why}</p><p className="mt-1"><b>Tissue:</b> {L.DZ[c.dx].tissue}</p><p className="mt-1"><b>Next test:</b> {L.DZ[c.dx].test}</p></Verdict>}
            <Next onClick={() => { q.next(); setSlide(false); }} />
          </> : <>
            <Tissue dz={dz} /><p className="text-sm">{L.DZ[dz].tissue}</p>
            <div aria-live="polite"><div className="mb-1 text-sm font-semibold">{o.name}</div><ul className="space-y-1 text-sm">{DZS.map((d) => <li key={d} className={cn('flex gap-2 rounded-lg px-2 py-1', d === dz && 'bg-muted')}><span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: hsl(L.DZ[d].hue, 65, 45) }} /><span><b>{L.DZ[d].name.split(' (')[0]}:</b> {o.at[d]?.[1] ?? 'not expected here.'}</span></li>)}</ul></div>
            <Verdict tone="info" title="Prove it">{L.DZ[dz].test}</Verdict>
          </>}
        </div>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Organ patterns are a teaching summary. Tissue is drawn, not photographed. More on GPA: <Go id="anca-vasculitis">ANCA vasculitis</Go>.</p>
    </Frame>
  );
}

/* ───────────── 1b. two years after Löfgren ───────────── */
function LofgrenCourse() {
  const [g, setG] = useState<L.Gene>('unknown'); const c = useClock({ rate: 2, max: 24 }); const { setT } = c; useEffect(() => { setT(2); }, [setT]); const t = Math.min(24, c.t); const still = L.stillIll(g, t), ank = Math.min(still, L.ankles(t));
  const q = useQuiz<L.LofAct>(1); const v = L.lofVisit(q.seed); const a = Math.round(ank), s = Math.max(0, Math.round(still) - a); const xs = Array.from({ length: 49 }, (_, i) => i / 2);
  return (
    <Frame id="lofgren-course" title="100 people with Löfgren syndrome" sub="Play two years. The ends at 24 months come from cohorts; the road between is a teaching model." src={['rr-lof', 'rr-sarcrev', 'rr-sarcjoint']}>
      <Segmented label="Gene type HLA-DRB1*03" value={g} options={[{ v: 'unknown', l: 'Not tested' }, { v: 'pos', l: 'Present' }, { v: 'neg', l: 'Absent' }]} onChange={setG} />
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <Crowd n={100} title={`Month ${t.toFixed(0)}: ${a} with swollen ankles, ${s} with other disease, ${100 - a - s} clear`} groups={[{ count: a, label: 'swollen ankles', hue: 8 }, { count: s, label: 'nodes or other disease', hue: 100 }]} />
          <Slider label="Months since the start" value={Math.round(t)} min={0} max={24} unit=" months" onChange={(m) => { c.setRunning(false); c.setT(m); }} />
          <PlayBar c={c} label="Play 2 years" />
        </div>
        <div className="min-w-0">
          <Trend title="People of 100 with disease over two years" x={[0, 24]} y={[0, 100]} xLabel="Months" yLabel="of 100" xTicks={[0, 6, 12, 18, 24]} yTicks={[0, 25, 50, 75, 100]} now={t}
            series={[{ name: 'Swollen ankles', hue: 8, pts: xs.map((x) => [x, Math.min(L.stillIll(g, x), L.ankles(x))]) }, { name: 'Any disease', hue: 100, pts: xs.map((x) => [x, L.stillIll(g, x)]) }, ...(g !== 'neg' ? [{ name: 'Without the gene type', hue: 265, dash: true, faint: true, pts: xs.map((x) => [x, L.stillIll('neg', x)]) as [number, number][] }] : [])]} />
          <Key items={[{ label: 'swollen ankles', hue: 8 }, { label: 'any disease', hue: 100 }, ...(g !== 'neg' ? [{ label: 'without the gene type', hue: 265, dash: true }] : [])]} />
          <Verdict tone={g === 'neg' ? 'warn' : 'ok'} title={`${L.STAY[g]} of 100 not clear at 2 years`}>{g === 'neg' ? 'In the Swedish cohort 49 of 100 without DRB1*03 had disease that stayed. Book visits at 3, 6, 12 and 24 months.' : g === 'pos' ? 'Almost everyone with DRB1*03 was clear. The study says "almost all"; 3 is our drawing of that.' : 'About 90 of 100 adults clear. The gene test is not routine in the US; time gives the same answer.'}</Verdict>
        </div>
      </div>
      <div className="mt-4 rounded-xl border p-3">
        <div className="mb-2 text-sm font-semibold">Visit at month {v.month}. What do you do?</div>
        <div className="grid gap-3 md:grid-cols-2">
          <Rows rows={v.rows} />
          <div className="space-y-2"><Guess q={q} ask="Your decision" right={v.right} options={(Object.keys(L.LOF_ACT) as L.LofAct[]).map((k) => ({ v: k, l: L.LOF_ACT[k] }))} />{q.guess && <Verdict tone={q.guess === v.right ? 'ok' : 'warn'} title={L.LOF_ACT[v.right]}>{v.why}</Verdict>}<Next onClick={q.next}>Next visit</Next></div>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 1c. IgG4 points on a scale ───────────── */
const EMPTY: L.Ig4In = { entry: true, excl: [], hist: 0, stain: 0, serum: 0, gland: 0, chest: 0, panc: 0, kid: 0, retro: 0 };
const IG_PRE: { l: string; v: L.Ig4In }[] = [
  { l: 'Jaundice, sausage pancreas', v: { ...EMPTY, panc: 19, serum: 6, gland: 6 } }, { l: 'Two pairs of glands', v: { ...EMPTY, gland: 14, serum: 11, hist: 4, stain: 7 } },
  { l: 'High IgG4 only', v: { ...EMPTY, entry: false, serum: 6 } }, { l: 'Kidney mass, PR3 positive', v: { ...EMPTY, excl: ['PR3 or MPO ANCA'], hist: 6, stain: 14, serum: 4, kid: 10 } },
];
function Ig4Weigh() {
  const [p, setP] = useState<L.Ig4In>(IG_PRE[0].v); const r = L.ig4(p); const q = useQuiz<'yes' | 'short' | 'excluded'>(1); const k = L.ig4Case(q.seed); const kr = L.ig4(k); const top = Math.max(40, r.sum); const X = (v: number) => 14 + (v / top) * 332; let at = 0;
  const gate = (x: number, ok: boolean, label: string) => <g><circle cx={x} cy={24} r={11} fill={ok ? hsl(150, 60, 40) : hsl(350, 70, 50)} /><path d={ok ? `M${x - 5},24l3.6,4l6.6,-8` : `M${x - 4.5},19.5l9,9m0,-9l-9,9`} stroke="hsl(0 0% 100%)" strokeWidth={2.4} fill="none" strokeLinecap="round" /><text x={x + 16} y={28} fontSize={11} fill="currentColor">{label}</text></g>;
  return (
    <Frame id="igg4-weigh" title="Does it weigh 20? IgG4 disease on the scale" sub="The 2019 ACR/EULAR rules: a door, a list that stops, then points. Only the highest finding in each row counts." src={['rr-ig4crit', 'rr-ig4rev']}>
      <Presets items={IG_PRE} onPick={setP} label="Patient:" />
      <svg viewBox="0 0 360 122" className="h-auto w-full" role="img" aria-label={`${r.sum} points`}>
        <title>{`${r.sum} points of 20 needed`}</title>
        {gate(24, p.entry, 'typical organ')}{gate(134, !p.excl.length, 'no exclusion')}{gate(244, r.sum >= L.IG4_CUT, `${r.sum} of 20 points`)}
        <rect x={14} y={58} width={332} height={24} rx={5} className="fill-muted" />
        {L.IG4.map((d) => { const v = p[d.id]; if (!v) return null; const s = at; at += v; return <g key={d.id}><rect x={X(s) + 0.5} y={58} width={Math.max(1, X(s + v) - X(s) - 1)} height={24} rx={3} fill={hsl(d.hue, 60, 46)} opacity={r.out === 'entry' || r.out === 'excluded' ? 0.35 : 1} />{X(s + v) - X(s) > 24 && <text x={X(s) + 12} y={74} fontSize={11} textAnchor="middle" fontWeight={700} fill={r.out === 'entry' || r.out === 'excluded' ? 'currentColor' : ink(d.hue, 60, 46)}>{v}</text>}</g>; })}
        <path d={`M${X(20)},50V90`} stroke="currentColor" strokeWidth={2.2} /><text x={X(20)} y={104} fontSize={11} textAnchor="middle" fill="currentColor">20</text><text x={14} y={104} fontSize={10} className="text-muted-foreground" fill="currentColor">0</text>
      </svg>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-2">{L.IG4.map((d) => <div key={d.id}><div className="mb-1 flex items-center gap-1.5 text-xs font-medium"><span className="h-2.5 w-2.5 rounded-full" style={{ background: hsl(d.hue, 60, 46) }} />{d.name}</div><div className="flex flex-wrap gap-1">{d.opts.map(([v, l]) => <button key={v} type="button" aria-pressed={p[d.id] === v} onClick={() => setP((o) => ({ ...o, [d.id]: v }))} className={cn('rounded-lg border px-2 py-1 text-left text-xs transition', p[d.id] === v ? 'border-primary bg-primary/15 font-semibold' : 'hover:bg-muted')}>{l} <span className="text-muted-foreground">{v}</span></button>)}</div></div>)}</div>
        <div className="min-w-0 space-y-3">
          <Toggle label="A typical organ is involved" hint="pancreas, bile ducts, salivary glands, orbit, kidney, lung, aorta, back of the belly, dura, Riedel thyroid" on={p.entry} onChange={(entry) => setP((o) => ({ ...o, entry }))} />
          <div><div className="mb-1 text-sm font-medium">Anything that excludes?</div><div className="flex flex-wrap gap-1.5">{L.IG4_EXCL.map((e) => <Chip key={e} on={p.excl.includes(e)} onClick={() => setP((o) => ({ ...o, excl: o.excl.includes(e) ? o.excl.filter((x) => x !== e) : [...o.excl, e] }))}>{e}</Chip>)}</div></div>
          <Verdict tone={r.out === 'yes' ? 'ok' : r.out === 'short' ? 'info' : 'stop'} title={r.out === 'entry' ? 'The door is closed: no typical organ' : r.out === 'excluded' ? `Stopped by: ${p.excl.join(', ').toLowerCase()}` : r.out === 'yes' ? `${r.sum} points: classified as IgG4-related disease` : `${r.sum} points: not reached`}>
            {r.out === 'entry' ? 'A raised IgG4 in the blood alone is found in many illnesses. In one health system a level over 135 mg/dL meant this disease in 34 of 100.' : r.out === 'excluded' ? 'Each of these points to another disease. Chase it first: cancer, ANCA vasculitis, Sjögren disease, infection.' : r.out === 'yes' ? 'The rule was 98 to 99% specific. Before steroid: tissue if it is safe to reach, cancer excluded, hepatitis B and tuberculosis tested.' : 'The rules miss 14 to 18 of 100 people who have it. They sort patients for studies. Tissue is the strongest next step: up to 29 points.'}
          </Verdict>
        </div>
      </div>
      <div className="mt-4 rounded-xl border p-3">
        <div className="mb-2 text-sm font-semibold">Guess before you count</div>
        <div className="grid gap-3 md:grid-cols-2">
          <ul className="list-disc space-y-0.5 pl-5 text-sm">{L.IG4.filter((d) => k[d.id] > 0).map((d) => <li key={d.id}>{d.name}: {d.opts.find(([v]) => v === k[d.id])?.[1]}{q.guess ? ` (${k[d.id]})` : ''}</li>)}{k.excl.map((e) => <li key={e}><b>{e}</b></li>)}</ul>
          <div className="space-y-2"><Guess q={q} ask="Where does it land?" right={kr.out === 'entry' ? 'short' : kr.out} options={[{ v: 'yes', l: '20 or more' }, { v: 'short', l: 'Under 20' }, { v: 'excluded', l: 'Excluded' }]} />{q.guess && <p className="text-sm" aria-live="polite">{kr.out === 'excluded' ? `${k.excl[0]} ends the count, whatever the ${kr.sum} points say.` : `${kr.sum} points.`} <button type="button" className="font-medium text-primary underline" onClick={() => setP(k)}>Show it on the scale</button></p>}<Next onClick={q.next} /></div>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 2a. the mirror hand ───────────── */
/** Signs the shared film does not draw: laid over it in the same coordinates. */
function Extra({ dx }: { dx: L.MDx }) {
  const FILM = '#0d1218', BONE = '#cfd6da', EDGE = '#f4f7f8'; const out: ReactElement[] = []; const on = (r: number, i: number, nar: number, f: (b: L.Bone) => ReactNode) => { const b = L.boneAt(r, i, nar); out.push(<g key={`${r}-${i}`} transform={`translate(${b.x.toFixed(1)} ${b.y.toFixed(1)}) rotate(${b.a})`}>{f(b)}</g>); };
  if (dx === 'iron') [1, 2].forEach((r) => on(r, 0, 0, ({ L: l, w }) => <path d={`M${-w * 0.6},${-l + w * 0.2}C${-w * 1.5},${-l - w * 0.2} ${-w * 2.2},${-l + w * 0.8} ${-w * 1.75},${-l + w * 1.9}C${-w * 1.75},${-l + w * 1.1} ${-w * 1.3},${-l + w * 0.95} ${-w * 0.8},${-l + w * 1.25}Z`} fill={BONE} stroke={EDGE} strokeWidth={0.9} />));
  if (dx === 'pth') { [1, 2].forEach((r) => on(r, 2, 0, ({ L: l, w }) => <>{[0.3, 0.42, 0.54, 0.66, 0.78].map((k, i) => <circle key={k} cx={-w * (0.72 - (i % 2) * 0.1)} cy={-l * k} r={w * 0.26} fill={FILM} />)}</>)); [3].forEach((r) => on(r, 2, 0, ({ L: l, w }) => <>{[0.4, 0.6].map((k) => <circle key={k} cx={-w * 0.72} cy={-l * k} r={w * 0.2} fill={FILM} />)}</>)); }
  if (dx === 'hoa') { for (let r = 0; r < 5; r++) for (let i = 0; i < 2; i++) on(r, i, 0, ({ L: l, w }) => <>{[-1, 1].map((s) => <path key={s} d={`M${s * w * 0.98},${-l * 0.16}Q${s * w * 1.28},${-l * 0.5} ${s * w * 1.02},${-l * 0.82}`} fill="none" stroke={EDGE} strokeWidth={1.5} />)}</>); }
  if (dx === 'sarcoid') ([[1, 1], [1, 2], [3, 1]] as const).forEach(([r, i]) => on(r, i, 0, ({ L: l, w }) => <>{[0.3, 0.52, 0.72].map((k, j) => <circle key={k} cx={(j % 2 ? 1 : -1) * w * 0.14} cy={-l * k} r={w * (j === 1 ? 0.42 : 0.33)} fill={FILM} opacity={0.88} />)}<path d={`M${-w * 0.5},${-l * 0.4}L${w * 0.5},${-l * 0.46}M${-w * 0.5},${-l * 0.63}L${w * 0.5},${-l * 0.6}`} stroke={EDGE} strokeWidth={0.7} /></>));
  if (dx === 'acro') { [1, 2, 3, 4].forEach((r) => { on(r, 0, 0, ({ L: l, w }) => <rect x={-w * 1.1} y={-l - 3.4} width={w * 2.2} height={6.2} fill={FILM} opacity={0.94} />); on(r, 3, 0, ({ L: l, w }) => <path d={`M${-w * 1.3},${-l + 1}Q0,${-l - 4} ${w * 1.3},${-l + 1}L${w * 0.7},${-l + 5}H${-w * 0.7}Z`} fill={BONE} stroke={EDGE} strokeWidth={0.7} />); }); }
  if (dx === 'mrh') [1, 2, 3, 4].forEach((r) => on(r, 3, 0.35, ({ w }) => <>{[-1, 1].map((s) => <circle key={s} cx={s * w * 2} cy={-3 - s * 2} r={2.6} fill="#64707b" />)}</>));
  return <svg viewBox="-16 8 236 312" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">{out}</svg>;
}
const RING: Record<L.MDx, string[]> = { iron: ['mcp2', 'mcp3', 'wrist'], pth: ['pip2', 'pip3'], acro: ['mcp2', 'mcp3', 'dip3'], hoa: [], cheiro: [], rs3pe: ['wrist', 'mcp3'], sarcoid: ['pip2', 'pip4'], mrh: ['dip2', 'dip3', 'dip4'], oa: ['dip2', 'dip3', 'dip5'], ra: ['mcp2', 'mcp3', 'wrist'] };
const MDXS = Object.keys(L.MIRROR) as L.MDx[];
function MirrorHand() {
  const [mode, setMode] = useState<'quiz' | 'atlas'>('quiz'); const [pick, setPick] = useState<L.MDx>('iron'); const q = useQuiz<L.MDx>(10); const [test, setTest] = useState<string | null>(null); const [tOk, setTOk] = useState(0);
  const c = useMemo(() => (mode === 'quiz' ? L.mirrorCase(q.seed) : L.mirrorOf(pick, 3)), [mode, q.seed, pick]); const m = L.MIRROR[c.dx]; const open = mode === 'atlas' || !!q.guess; const nx = () => { q.next(); setTest(null); };
  return (
    <Frame id="mirror-hand" title="The mirror hand" sub="A hand film and a joint map. Find the disease hiding behind the joints, then choose the one test that shows it." src={['rr-iron', 'rr-hook', 'rr-pth', 'rr-acro', 'rr-hoa', 'rr-cheiro', 'rr-rs3', 'rr-mrh']}>
      <Segmented value={mode} options={[{ v: 'quiz', l: 'New patients' }, { v: 'atlas', l: 'Atlas of 10 hands' }]} onChange={setMode} />
      {mode === 'atlas' && <div className="mt-2 flex flex-wrap gap-1.5">{MDXS.map((d) => <Chip key={d} on={d === pick} onClick={() => setPick(d)}>{L.MIRROR[d].name}</Chip>)}</div>}
      <p className="mt-3 text-sm"><b>{c.who}.</b> {c.clues.join('. ')}.</p>
      <div className="mt-2 grid gap-4 md:grid-cols-2">
        <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-1">
          <div className="relative mx-auto w-full max-w-[290px]"><HandFilm state={c.state} thin={c.thin} tufts={c.tufts} title={`Hand film, drawn${open ? `: ${m.name}` : ''}`} ring={open ? RING[c.dx] : []} className="max-w-none" /><Extra dx={c.dx} /></div>
        </div>
        <div className="min-w-0 space-y-3">
          <JointMap marks={c.marks} title="Joints that hurt, swell or are stiff" className="max-w-[300px]" /><JointKey stiff />
          {mode === 'quiz' && <Guess q={q} ask="Which disease?" right={c.dx} options={c.options.map((d) => ({ v: d, l: L.MIRROR[d].name }))} />}
          {open && <Verdict tone={mode === 'atlas' ? 'info' : q.guess === c.dx ? 'ok' : 'warn'} title={m.name}><p><b>On the film:</b> {m.sign}</p><p className="mt-1"><b>Often mistaken for</b> {m.trap}.</p></Verdict>}
          {mode === 'quiz' && q.guess && <div><div className="mb-1.5 flex justify-between text-sm"><span className="font-medium">First test?</span><span className="text-xs text-muted-foreground">{tOk} right</span></div><div className="flex flex-wrap gap-1.5">{c.tests.map((x) => <Chip key={x} on={test === x} disabled={!!test} tone={test ? (x === m.test ? 'right' : x === test ? 'wrong' : undefined) : undefined} onClick={() => { setTest(x); if (x === m.test) setTOk((v) => v + 1); }}>{x}</Chip>)}</div></div>}
          {(mode === 'atlas' || test) && <p className="text-sm" aria-live="polite"><b>{m.test}.</b> {m.next}</p>}
          {mode === 'quiz' && <Next onClick={nx} />}
        </div>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Schematic film, drawn from numbers. Real early films are often normal.</p>
    </Frame>
  );
}

/* ───────────── 2b. three clues ───────────── */
function MimicQuiz() {
  const [seed, setSeed] = useState(1); const [n, setN] = useState(1); const [g, setG] = useState<string | null>(null); const [pts, setPts] = useState(0); const [max, setMax] = useState(0); const c = L.trio(seed); const right = g === c.m.id;
  const say = (id: string) => { if (g) return; setG(id); setMax((v) => v + 3); if (id === c.m.id) setPts((v) => v + 4 - n); };
  return (
    <Frame id="mimic-quiz" title="Three clues, one disease" sub="Answer early for more points: 3 with one clue, 2 with two, 1 with three. Fourteen diseases, new clues each time." src={['rr-iron', 'rr-leuk', 'rr-hoa', 'rr-rp', 'rr-vexas2', 'rr-scurvy', 'rr-wfh', 'rr-sickle', 'rr-alamy', 'rr-mrh']}>
      <div className="grid gap-2 sm:grid-cols-3" aria-live="polite">
        {c.clues.map((x, i) => <div key={x} className={cn('flex min-h-[5.5rem] flex-col justify-between rounded-xl border p-3 text-sm', i < n || g ? 'bg-card' : 'border-dashed bg-muted/50')}><span className="text-xs text-muted-foreground">Clue {i + 1}</span>{i < n || g ? <span className="font-medium">{x}</span> : <span className="text-2xl font-bold text-muted-foreground" aria-label="hidden">?</span>}</div>)}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2"><Button variant="soft" disabled={n >= 3 || !!g} onClick={() => setN((v) => Math.min(3, v + 1))}>Show another clue</Button><span className="text-sm text-muted-foreground">{g ? `${pts} of ${max} points` : `Worth ${4 - n} now. ${pts} of ${max} points so far.`}</span></div>
      <div className="mt-3 flex flex-wrap gap-1.5">{c.options.map((o) => <Chip key={o.id} on={g === o.id} disabled={!!g} tone={g ? (o.id === c.m.id ? 'right' : o.id === g ? 'wrong' : undefined) : undefined} onClick={() => say(o.id)}>{o.name}</Chip>)}</div>
      {g && <div className="mt-3 space-y-3"><Verdict tone={right ? 'ok' : 'warn'} title={c.m.name}><p>The thread: {c.m.link}.</p><p className="mt-1"><b>Test:</b> {c.m.test}.</p><p className="mt-1">Other signs: {c.m.clues.filter((x) => !c.clues.includes(x)).join('; ')}.</p></Verdict></div>}
      <div className="mt-3"><Next onClick={() => { setSeed((s) => s + 1); setN(1); setG(null); }} /></div>
    </Frame>
  );
}

/* ───────────── 2c. checkpoint inhibitor arthritis ───────────── */
const ICI_STEP = ['Keep the drug. NSAID.', 'Prednisone. Hold is an option.', 'Hold. Steroid by weight.', 'Stop for good. Hospital.'];
function IciArthritis() {
  const [p, setP] = useState<L.IciIn>({ limit: 'self', damage: false, life: false, kg: 72 }); const [weeks, setWeeks] = useState(6); const [hi, setHi] = useState(true); const g = L.iciGrade(p); const d = L.iciDose(g, p.kg); const start = hi ? d[1] : d[0]; const rw = L.restartWeek(start, weeks);
  const q = useQuiz<'1' | '2' | '3' | '4'>(1); const c = L.iciCase(q.seed); const X = (i: number) => 12 + i * 84; const set = (x: Partial<L.IciIn>) => setP((o) => ({ ...o, ...x }));
  const pts = Array.from({ length: weeks * 2 + 3 }, (_, i) => [i / 2, L.iciTaper(start, weeks, i / 2)] as [number, number]);
  return (
    <Frame id="ici-arthritis" title="Arthritis on a cancer drug: grade it, treat it, go on" sub="The grade comes from what the person can no longer do, not from the number of joints." src={['rr-ici', 'rr-ici2', 'rr-asco']}>
      <svg viewBox="0 0 360 132" className="h-auto w-full" role="img" aria-label={`Grade ${g}`}>
        <title>{`Grade ${g} of 4`}</title>
        {[1, 2, 3, 4].map((k, i) => { const h = 24 + i * 22; const on = k === g; return <g key={k}><rect x={X(i)} y={124 - h} width={82} height={h} rx={4} fill={hsl([150, 46, 22, 350][i], 65, 48)} opacity={on ? 1 : 0.28} /><text x={X(i) + 41} y={118} fontSize={13} fontWeight={700} textAnchor="middle" fill={on ? 'hsl(0 0% 100%)' : 'currentColor'}>{`Grade ${k}`}</text>{on && <g transform={`translate(${X(i) + 41} ${124 - h})`} fill="currentColor"><circle cx={0} cy={-25} r={6} /><path d="M-7,-2V-12Q-7,-18 0,-18Q7,-18 7,-12V-2Z" /></g>}</g>; })}
        <text x={12} y={14} fontSize={11.5} fill="currentColor">{ICI_STEP[g - 1]}</text>
      </svg>
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <Segmented label="What has become impossible?" value={p.limit} options={[{ v: 'none', l: 'Nothing' }, { v: 'tasks', l: 'Shop, cook, drive' }, { v: 'self', l: 'Wash, dress, eat' }]} onChange={(limit) => set({ limit })} />
          <Toggle label="New erosions or lost joint space" on={p.damage} onChange={(damage) => set({ damage })} />
          <Toggle label="Breathless, chest pain, weak neck or double vision" hint="heart or muscle inflammation: troponin, CK, ECG now" on={p.life} onChange={(life) => set({ life })} />
          <Slider label="Weight" value={p.kg} min={35} max={140} unit=" kg" onChange={(kg) => set({ kg })} />
          <div className="grid grid-cols-2 gap-2"><Stat label="Prednisone a day" value={g === 1 ? 'none' : `${d[0]} to ${d[1]} mg`} /><Stat label="Cancer drug" value={g === 1 ? 'go on' : g === 2 ? 'hold or not' : g === 3 ? 'hold' : 'stop'} /></div>
          <p className="text-xs text-muted-foreground">{g >= 3 ? `0.5 to 1 mg/kg × ${p.kg} kg, rounded to 5 mg (our cap: 80 mg).` : g === 2 ? 'A fixed 10 to 20 mg, not by weight.' : 'No steroid needed.'}</p>
        </div>
        <div className="min-w-0 space-y-3">
          {g === 1 ? <Verdict tone="ok" title="Mild: treat and carry on">An NSAID if kidneys, stomach and blood thinners allow it. Count joints at each infusion. About half still have joint trouble 6 months after the last dose, so plan follow-up.</Verdict> : <>
            <Trend title="Prednisone dose over the weeks" x={[0, 9]} y={[0, Math.max(30, start + 10)]} xLabel="Weeks" yLabel="mg a day" band={{ lo: 0, hi: 10, label: '10 mg or less' }} marks={g < 4 && rw > 0 ? [{ t: rw, label: 'restart?' }] : []} series={[{ name: 'Prednisone', hue: 22, pts }]} xTicks={[0, 2, 4, 6, 8]} />
            <Slider label="Taper over" value={weeks} min={4} max={8} unit=" weeks" onChange={setWeeks} hint="ASCO: 4 to 6 weeks for grade 3" />
            <Toggle label="Start at the upper dose" on={hi} onChange={setHi} />
            <Verdict tone={g === 4 ? 'stop' : g === 3 ? 'warn' : 'info'} title={g === 4 ? 'Life at risk: the cancer drug ends here' : start <= 10 ? 'Dose is already at 10 mg: restart depends on the joints' : `10 mg is reached in week ${rw}`}>{g === 4 ? 'Hospital today. Joints are the smaller problem: look for heart, muscle and nerve inflammation.' : g === 3 ? 'The cancer drug may return at grade 1 or less with prednisone 10 mg or less. No better after 2 weeks: add a DMARD or biologic with rheumatology.' : 'If 2 to 4 weeks bring no change, treat as grade 3. Agree each step with oncology.'}</Verdict></>}
        </div>
      </div>
      <div className="mt-4 rounded-xl border p-3"><p className="mb-2 text-sm"><b>{c.who}.</b> {c.text}</p><Guess q={q} ask="Which grade?" right={String(c.g) as '1' | '2' | '3' | '4'} options={(['1', '2', '3', '4'] as const).map((v) => ({ v, l: `Grade ${v}` }))} />{q.guess && <p className="mt-2 text-sm" aria-live="polite"><b>Grade {c.g}.</b> {c.why}</p>}<div className="mt-2"><Next onClick={q.next} /></div></div>
    </Frame>
  );
}

/* ───────────── 2d. cartilage map ───────────── */
const SITES: { id: string; name: string; say: string }[] = [
  { id: 'ear', name: 'Ear', say: 'First sign in 20 of 100, present in 90 in time. The lobe has no cartilage and stays normal: cellulitis does not respect that border.' },
  { id: 'nose', name: 'Nose', say: '15 of 100 at the start, 70 in time. The bridge sinks and stays sunk.' },
  { id: 'airway', name: 'Larynx and windpipe', say: '10 at the start, 50 in time. Hoarse voice, tender throat, noisy breath. Causes about a third of deaths.' },
  { id: 'eye', name: 'Eye', say: '20 at the start, 65 in time: scleritis, episcleritis, uveitis.' },
  { id: 'inner', name: 'Inner ear', say: 'Sudden hearing loss or spinning. Same-week hearing test and steroid.' },
  { id: 'joint', name: 'Joints', say: '70 to 80 of 100. They come and go, without erosions and without RF.' },
  { id: 'aorta', name: 'Aortic root', say: 'Not one of the six criteria, but it can widen and leak: an echo of the heart at the start.' },
];
function EarNoseAirway() {
  const [on, setOn] = useState<string[]>(['ear', 'joint', 'airway']); const [last, setLast] = useState('airway'); const [bx, setBx] = useState(false); const [st, setSt] = useState(false); const [fixed, setFixed] = useState(0.15); const [floppy, setFloppy] = useState(0.5); const [lar, setLar] = useState(0); const [out, setOut] = useState(true);
  const r = L.rpCount(on, bx, st); const air = on.includes('airway'); const fx = air ? fixed : 0, fl = air ? floppy : 0, lx = air ? lar : 0; const s = SITES.find((x) => x.id === last) ?? SITES[0]; const t = (id: string) => { setLast(id); setOn((o) => (o.includes(id) ? o.filter((x) => x !== id) : [...o, id])); };
  const col = (id: string) => (on.includes(id) ? hsl(4, 75, 52) : 'hsl(var(--card))'); const w = 15 * (1 - 0.72 * fx) * (out ? 1 - 0.72 * fl : 1); const xs = Array.from({ length: 51 }, (_, i) => i / 50);
  const line = (a: number, b: number, c: number) => [...xs.map((x) => [x, L.flowOut(x, a, b)] as [number, number]), ...[...xs].reverse().map((x) => [x, L.flowIn(x, a, c)] as [number, number])];
  const g = (id: string, shape: ReactNode) => <g key={id} {...tap(SITES.find((x) => x.id === id)?.name ?? id, on.includes(id), () => t(id))} fill={col(id)} stroke="currentColor" strokeOpacity={last === id ? 1 : 0.6} strokeWidth={last === id ? 2 : 1.1}>{shape}</g>;
  const word = !air ? 'Airway not marked: normal loop' : fx >= 0.35 ? 'Flat both ways: a fixed narrowing' : fl >= 0.35 && lx >= 0.35 ? 'Flat both ways: larynx and windpipe' : fl >= 0.35 ? 'Flat breathing out: the windpipe walls collapse' : lx >= 0.35 ? 'Flat breathing in: the larynx' : 'Near normal: an early airway disease can hide here';
  return (
    <Frame id="ear-nose-airway" title="Ear, nose, airway: the cartilage map" sub="Tap what is inflamed. Then breathe through the windpipe and watch the flow loop, a drawing of the pattern, not of a real test." src={['rr-rp', 'rr-rpcrit', 'rr-rpmsd', 'rr-rpkids']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0">
          <svg viewBox="0 0 250 262" className="mx-auto h-auto w-full max-w-[330px]" role="group" aria-label="Cartilage in head, neck and chest">
            <title>Cartilage in head, neck and chest</title>
            <path d="M58,26Q92,2 130,14Q164,30 164,72Q162,104 146,126L148,164Q190,172 206,196V254H44V196Q60,176 92,168L90,142Q66,146 60,134L58,122L49,116L53,104L36,98L50,70Q44,42 58,26Z" className="fill-muted" stroke="currentColor" strokeOpacity={0.35} />
            {g('ear', <path d="M118,104Q108,96 110,82Q108,62 124,58Q142,58 140,78Q138,92 130,98Q126,108 118,104Z" />)}
            <path d="M118,104Q126,108 130,98Q134,108 128,114Q118,116 118,104Z" fill="hsl(28 60% 78%)" stroke="currentColor" strokeOpacity={0.6} /><path d="M118,86Q116,68 126,67Q134,70 130,80" fill="none" stroke="currentColor" strokeOpacity={0.6} className="pointer-events-none" />
            <path d="M130,110L172,118" stroke="currentColor" strokeOpacity={0.5} /><text x={174} y={122} fontSize={10.5} fill="currentColor">lobe: spared</text>
            {g('nose', <path d="M38,97L50,73L56,78L54,98Z" />)}{g('eye', <circle cx={63} cy={66} r={7} />)}{g('inner', <path d="M92,84a8,8 0 1 1 8,8a5,5 0 1 1 5,-5" strokeWidth={3} />)}
            {g('airway', <><path d="M104,142H130L126,160H108Z" />{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={117 - (w * (i > 0 ? 1 : 0.5 + 0.5 * (1 - lx))) / 2 - 4} y={163 + i * 9} width={w * (i > 0 ? 1 : 0.5 + 0.5 * (1 - lx)) + 8} height={6.4} rx={3} />)}<path d={`M${117 - w / 2 - 3},208L84,236L90,242L117,222L144,242L150,236L${117 + w / 2 + 3},208Z`} /></>)}
            <rect x={117 - w / 2} y={160} width={w} height={50} fill={hsl(200, 70, 80)} className="pointer-events-none" />
            {g('aorta', <path d="M160,236Q150,206 170,202Q190,204 186,238H176Q178,216 170,214Q162,216 170,236Z" />)}{g('joint', <><rect x={212} y={196} width={13} height={22} rx={5} /><rect x={212} y={222} width={13} height={24} rx={5} /></>)}
            <text x={232} y={190} fontSize={10} textAnchor="end" fill="currentColor">joint</text><text x={190} y={250} fontSize={10} textAnchor="middle" fill="currentColor">aorta</text>
          </svg>
          <p className="mt-1 min-h-[3.5rem] text-sm" aria-live="polite"><b>{s.name}.</b> {s.say}</p>
          <div className="flex flex-wrap gap-1.5">{SITES.map((x) => <Chip key={x.id} on={on.includes(x.id)} onClick={() => t(x.id)}>{x.name}</Chip>)}</div>
        </div>
        <div className="min-w-0 space-y-3">
          <Plot x={[0, 1]} y={[-7, 10]} xLabel="Share of the breath blown out" yLabel="Flow (L/s)" xTicks={[0, 0.5, 1]} yTicks={[-5, 0, 5, 10]} h={190} title="Flow and volume loop">{(sx, sy) => <><path d={pathOf(line(0, 0, 0), sx, sy)} fill="none" stroke="currentColor" strokeOpacity={0.35} strokeDasharray="4 3" /><path d={pathOf(line(fx, fl, lx), sx, sy)} fill="none" stroke={hsl(4, 75, 52)} strokeWidth={2.4} /><text x={sx(0.98)} y={sy(8.6)} textAnchor="end" fontSize={10} fill="currentColor">out</text><text x={sx(0.98)} y={sy(-6.2)} textAnchor="end" fontSize={10} fill="currentColor">in</text></>}</Plot>
          <Key items={[{ label: 'this patient', hue: 4 }]} />
          <Segmented label="Breath" value={out ? 'out' : 'in'} options={[{ v: 'in', l: 'Breathing in' }, { v: 'out', l: 'Breathing out' }]} onChange={(v) => setOut(v === 'out')} />
          {air && <><Slider label="Soft windpipe wall" value={Math.round(floppy * 100)} min={0} max={100} step={5} unit="%" onChange={(v) => setFloppy(v / 100)} /><Slider label="Scarred, fixed narrowing" value={Math.round(fixed * 100)} min={0} max={100} step={5} unit="%" onChange={(v) => setFixed(v / 100)} /><Slider label="Swollen larynx" value={Math.round(lar * 100)} min={0} max={100} step={5} unit="%" onChange={(v) => setLar(v / 100)} /></>}
          <p className="text-sm font-medium" aria-live="polite">{word}</p>
          <div className="grid gap-2 sm:grid-cols-2"><Toggle label="Cartilage biopsy positive" on={bx} onChange={setBx} /><Toggle label="Steroid helped" on={st} onChange={setSt} /></div>
          <Verdict tone={air ? 'stop' : r.damiani ? 'warn' : 'info'} title={`${r.n} of 6 McAdam features${r.mcadam ? ': criteria met' : r.damiani ? ': met with the help of biopsy or steroid answer' : ''}`}>{air ? 'Any airway sign means an ear, nose and throat or airway team today: spirometry, CT in expiration, laryngoscopy. All 8 children in one airway series needed a tracheostomy.' : r.damiani ? 'Ask about voice and breath at every visit, listen over the neck, do an echo. A man over 50 with large red cells needs the UBA1 test for VEXAS.' : 'One inflamed site can be enough to worry. A red ear with a normal lobe is cartilage until shown otherwise.'}</Verdict>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 3a. the night on call ───────────── */
const NIGHT = 720;
function RheumTriage() {
  const [seed, setSeed] = useState(1); const calls = useMemo(() => L.night(seed), [seed]); const [ans, setAns] = useState<Record<number, { c: L.Cls; at: number }>>({}); const [sel, setSel] = useState(0); const c = useClock({ rate: 9, max: NIGHT }); const { setT, setRunning } = c; const t = Math.min(NIGHT, c.t);
  const here = calls.filter((k) => k.at <= t).length; const i = Math.min(sel, Math.max(0, here - 1)); const k = here > 0 ? calls[i] : null; const a = k ? ans[i] : undefined; const done = Object.keys(ans).length; const open = calls.map((_, j) => j).filter((j) => j < here && !ans[j]);
  const late = (j: number) => calls[j].right === 'now' && (ans[j]?.at ?? t) - calls[j].at > 60; const pts = calls.reduce((s, x, j) => s + (ans[j] ? Math.max(0, L.triPoints(ans[j].c, x.right) - (late(j) ? 1 : 0)) : 0), 0); const under = calls.filter((x, j) => ans[j] && L.clsIx(ans[j].c) > L.clsIx(x.right)).length;
  const reset = (s: number) => { setSeed(s); setAns({}); setSel(0); setT(0); setRunning(false); };
  const give = (v: L.Cls) => { if (!k || a) return; setAns((o) => ({ ...o, [i]: { c: v, at: t } })); };
  const ring = (m: number, r: number): [number, number] => { const q = (m / NIGHT) * 2 * Math.PI; return [88 + Math.sin(q) * r, 92 - Math.cos(q) * r]; }; const hand = ring(t, 46);
  const go = () => { if (open.length) { setSel(open[0]); return; } const nx = calls.findIndex((x) => x.at > t); if (nx >= 0) { setT(calls[nx].at); setSel(nx); } };
  return (
    <Frame id="rheum-triage" title="One night, eight calls" sub="6 PM to 6 AM. Sort each call by how long it can wait. A call for now that waits over an hour loses a point." src={['rr-gcaeular', 'rr-dah', 'rr-src', 'rr-hlh', 'rr-fvc', 'rr-capsrev', 'rr-crisis', 'rr-kd']}>
      <svg viewBox="0 0 360 184" className="h-auto w-full" role="group" aria-label={`Clock at ${L.clockOf(t)}`}>
        <title>{`The night clock at ${L.clockOf(t)}`}</title>
        <circle cx={88} cy={92} r={60} className="fill-muted" stroke="currentColor" strokeOpacity={0.3} />
        {Array.from({ length: 12 }, (_, h) => { const [x, y] = ring(h * 60, 50); const n = ((18 + h - 1) % 12) + 1; return <text key={h} x={x} y={y + 3.6} fontSize={10} textAnchor="middle" fill="currentColor" opacity={h * 60 <= t ? 1 : 0.45}>{n}</text>; })}
        <path d={`M88,92L${hand[0].toFixed(1)},${hand[1].toFixed(1)}`} stroke={hsl(0, 70, 50)} strokeWidth={2.6} strokeLinecap="round" /><circle cx={88} cy={92} r={4} fill={hsl(0, 70, 50)} /><text x={88} y={114} fontSize={11} fontWeight={700} textAnchor="middle" fill="currentColor">{L.clockOf(t)}</text>
        {calls.map((x, j) => { if (x.at > t) return null; const [px, py] = ring(x.at, 76); const g = ans[j]; return <g key={j} {...tap(`Call ${j + 1}`, i === j, () => setSel(j))}><circle cx={px} cy={py} r={11} fill={g ? hsl(L.CLS[L.clsIx(g.c)].hue, 65, 48) : 'hsl(var(--card))'} stroke={i === j ? 'hsl(var(--foreground))' : 'currentColor'} strokeOpacity={i === j ? 1 : 0.6} strokeWidth={i === j ? 2.6 : 1.2} strokeDasharray={g ? undefined : '3 2'} /><text x={px} y={py + 4} fontSize={11} fontWeight={700} textAnchor="middle" fill={g ? 'hsl(0 0% 100%)' : 'currentColor'}>{j + 1}</text></g>; })}
        {L.CLS.map((q, r) => { const y = 16 + r * 41; const mine = calls.map((_, j) => j).filter((j) => ans[j]?.c === q.v); return <g key={q.v}><rect x={186} y={y} width={168} height={35} rx={7} fill={hsl(q.hue, 65, 50)} opacity={0.16} /><text x={193} y={y + 14} fontSize={11} fontWeight={700} fill="currentColor">{q.l}</text>{mine.map((j, z) => { const good = ans[j].c === calls[j].right; return <g key={j}><circle cx={262 + (z % 5) * 19} cy={y + 17.5} r={8.2} fill={hsl(q.hue, 65, 48)} stroke={good ? hsl(150, 70, 40) : 'hsl(var(--foreground))'} strokeWidth={good ? 2.4 : 1} strokeDasharray={good ? undefined : '2 2'} /><text x={262 + (z % 5) * 19} y={y + 21} fontSize={10} textAnchor="middle" fill="hsl(0 0% 100%)">{j + 1}</text></g>; })}</g>; })}
      </svg>
      <div className="mt-2 flex flex-wrap items-center gap-2"><PlayBar c={c} label="Start the night" /><Button variant="soft" onClick={go} disabled={done >= calls.length}>{open.length ? `Answer call ${open[0] + 1}` : 'Next call'}</Button><Next onClick={() => reset(seed + 1)}>New night</Next></div>
      <div className="mt-3 grid gap-4 md:grid-cols-2" aria-live="polite">
        <div className="min-w-0 rounded-xl border p-3">
          {k ? <><div className="text-xs text-muted-foreground">Call {i + 1}, {L.clockOf(k.at)}{late(i) && !a ? ', waiting over an hour' : ''}</div><p className="mt-1 text-sm"><b>{k.who}.</b> {k.text}</p>
            <div className="mt-3 grid grid-cols-2 gap-1.5">{L.CLS.map((q) => <Chip key={q.v} on={a?.c === q.v} disabled={!!a} tone={a ? (q.v === k.right ? 'right' : q.v === a.c ? 'wrong' : undefined) : undefined} onClick={() => give(q.v)}><span className="block font-semibold">{q.l}</span><span className="block text-xs text-muted-foreground">{q.say}</span></Chip>)}</div></>
            : <p className="text-sm text-muted-foreground">The phone is quiet. Start the night or jump to the first call.</p>}
        </div>
        <div className="min-w-0 space-y-3">
          {k && a ? <Verdict tone={a.c === k.right ? 'ok' : L.clsIx(a.c) > L.clsIx(k.right) ? 'stop' : 'warn'} title={a.c === k.right ? `Right: ${L.CLS[L.clsIx(k.right)].l.toLowerCase()}` : L.clsIx(a.c) > L.clsIx(k.right) ? `Too late. This belongs to: ${L.CLS[L.clsIx(k.right)].l.toLowerCase()}` : `Safe but early. Enough: ${L.CLS[L.clsIx(k.right)].l.toLowerCase()}`}><p>{k.why}</p><p className="mt-1"><b>Call:</b> {k.call}.</p></Verdict> : <p className="text-sm text-muted-foreground">Before you choose, ask: which organ, how fast, which drugs, last steroid dose?</p>}
          <div className="grid grid-cols-3 gap-2"><Stat label="Points" value={`${pts} of ${done * 2}`} /><Stat label="Answered" value={`${done} of 8`} /><Stat label="Too late" value={under} tone={under ? hsl(350, 70, 50) : undefined} /></div>
          {done >= calls.length && <Verdict tone={under ? 'warn' : 'ok'} title={under ? `${under} ${under === 1 ? 'call was' : 'calls were'} put too late` : 'Nobody was put too late'}>{under ? 'Tap the dashed circles to read them again. Calling early costs a visit; calling late can cost sight, a cord or a life.' : `${pts} of 16 points. Lost points are early calls or long waits.`}</Verdict>}
        </div>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">The four classes are a teaching scheme built from the cited sources.</p>
    </Frame>
  );
}

/* ───────────── 3b. the first hour ───────────── */
function FirstHour() {
  const [id, setId] = useState('gca'); const [seed, setSeed] = useState(1); const [n, setN] = useState(0); const [miss, setMiss] = useState(0); const [bad, setBad] = useState<number | null>(null); const e = L.HOURS.find((x) => x.id === id) ?? L.HOURS[0]; const order = useMemo(() => L.shuffled(e.steps.length, seed + e.id.length * 7), [e, seed]); const m = Math.min(n, e.steps.length); const t = m ? e.steps[m - 1].min : 0; const full = m >= e.steps.length;
  const start = (x: string) => { setId(x); setN(0); setMiss(0); setBad(null); setSeed((s) => s + 1); };
  const press = (k: number) => { if (k < m) return; if (k === m) { setN(m + 1); setBad(null); } else { setMiss((v) => v + 1); setBad(k); } };
  const arc = (a0: number, a1: number, r: number) => { const p = (v: number) => [70 + Math.sin((v / 60) * 6.2831) * r, 72 - Math.cos((v / 60) * 6.2831) * r]; const z = Math.min(a1, 59.9); const [x0, y0] = p(a0), [x1, y1] = p(z); return `M${x0.toFixed(1)},${y0.toFixed(1)}A${r},${r} 0 ${z - a0 > 30 ? 1 : 0} 1 ${x1.toFixed(1)},${y1.toFixed(1)}`; };
  return (
    <Frame id="first-hour" title="The first hour, step by step" sub="Pick an emergency, then tap the steps in the order you would do them. In life several hands work at once." src={e.src}>
      <div className="mb-3 flex flex-wrap gap-1.5">{L.HOURS.map((x) => <Chip key={x.id} on={x.id === e.id} onClick={() => start(x.id)}>{x.name}</Chip>)}</div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0">
          <svg viewBox="0 0 360 146" className="h-auto w-full" role="img" aria-label={`${t} of 60 minutes used`}>
            <title>{`${t} of 60 minutes used`}</title>
            <circle cx={70} cy={72} r={54} fill="none" className="stroke-muted" strokeWidth={14} />
            {e.steps.slice(0, m).map((s, i) => <path key={s.l} d={arc(i ? e.steps[i - 1].min + 0.6 : 0, s.min, 54)} fill="none" stroke={hsl([150, 185, 215, 262, 320][i % 5], 60, 46)} strokeWidth={14} />)}
            <text x={70} y={70} fontSize={22} fontWeight={700} textAnchor="middle" fill="currentColor">{t}</text><text x={70} y={86} fontSize={10.5} textAnchor="middle" className="text-muted-foreground" fill="currentColor">minutes</text>
            {e.steps.map((s, i) => <g key={s.l} opacity={i < m ? 1 : 0.75}><circle cx={156} cy={18 + i * 27} r={9} fill={i < m ? hsl([150, 185, 215, 262, 320][i % 5], 60, 46) : 'none'} stroke="currentColor" strokeOpacity={0.5} /><text x={156} y={22 + i * 27} fontSize={11} fontWeight={700} textAnchor="middle" fill={i < m ? ink([150, 185, 215, 262, 320][i % 5], 60, 46) : 'currentColor'}>{i + 1}</text><text x={172} y={22 + i * 27} fontSize={11} fill="currentColor">{i < m ? `by minute ${s.min}` : 'open'}</text></g>)}
          </svg>
          <Verdict tone="stop" title="Never">{e.never}</Verdict>
        </div>
        <div className="min-w-0 space-y-2">
          {order.map((k) => { const s = e.steps[k]; const ok = k < m; return <button key={s.l} type="button" disabled={ok} onClick={() => press(k)} className={cn('flex w-full items-start gap-2 rounded-xl border px-3 py-2 text-left text-sm transition', ok ? 'border-emerald-500/60 bg-emerald-500/10' : 'hover:bg-muted', bad === k && 'border-rose-500 ring-1 ring-rose-500')}><span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-xs font-bold">{ok ? k + 1 : ''}</span><span><span className="font-medium">{s.l}</span>{ok && <span className="block text-xs text-muted-foreground">{s.why}</span>}</span></button>; })}
          <p className="text-sm" aria-live="polite">{full ? `Done${miss ? ` with ${miss} wrong ${miss === 1 ? 'tap' : 'taps'}` : ' without a wrong tap'}.` : bad !== null ? 'Not yet: something else comes before this step.' : `Step ${m + 1} of ${e.steps.length}.`}</p>
          <Button variant="outline" onClick={() => start(e.id)}><RotateCcw className="h-4 w-4" /> Again</Button>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 3c. blood in the lung ───────────── */
const HEM_PRE: { l: string; v: L.HemIn }[] = [
  { l: 'Girl with lupus', v: { was: 10.8, now: 7.4, film: 'both', dlco: 0, urine: 'casts', cough: false, clue: 'lupus' } }, { l: 'Nose crusts, 61', v: { was: 12.4, now: 9.6, film: 'both', dlco: 138, urine: 'casts', cough: true, clue: 'nose' } },
  { l: 'Fever, one lobe', v: { was: 11.6, now: 11.2, film: 'one', dlco: 70, urine: 'clean', cough: false, clue: 'pus' } }, { l: 'Boy, pale for months', v: { was: 9.4, now: 7.9, film: 'both', dlco: 124, urine: 'clean', cough: false, clue: 'none' } },
];
const CLUES: { v: L.Clue; l: string }[] = [{ v: 'none', l: 'No clue' }, { v: 'nose', l: 'Nose crusts, purpura' }, { v: 'lupus', l: 'Known lupus' }, { v: 'gbm', l: 'Young smoker, kidney failing' }, { v: 'apl', l: 'Earlier clots' }, { v: 'inr', l: 'INR over 5' }, { v: 'valve', l: 'Mitral murmur' }, { v: 'pus', l: 'Fever, colored sputum' }];
function HemoptysisAnemia() {
  const [p, setP] = useState<L.HemIn>(HEM_PRE[0].v); const set = (x: Partial<L.HemIn>) => setP((o) => ({ ...o, ...x })); const s = L.hemScore(p), b = L.hemBand(s); const drop = Math.max(0, p.was - p.now); const cause = L.CAUSE[p.clue]; const q = useQuiz<L.HemDx>(1); const c = L.hemCase(q.seed);
  const sacs = useMemo(() => { const R = rng(8); return Array.from({ length: 84 }, (_, i) => { const side = i % 2 ? 1 : -1; const y = R(); return { x: 100 + side * (16 + R() * (26 + y * 14)), y: 42 + y * 88, k: R(), side }; }); }, []); const share = p.film === 'clear' ? 0.05 : 0.25 + 0.6 * Math.min(1, drop / 4);
  return (
    <Frame id="hemoptysis-anemia" title="Is the blood in the lung?" sub="Hemoglobin, film, gas transfer and urine together. The 10-point score is ours, for learning; lavage decides." src={['rr-dah', 'rr-dahmsd', 'rr-dahsle', 'rr-kdigo']}>
      <Presets items={HEM_PRE} onPick={setP} label="Patient:" />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0">
          <svg viewBox="0 0 360 176" className="h-auto w-full" role="img" aria-label={`Lungs and lavage, bleeding ${b}`}>
            <title>{`Lungs and lavage: bleeding ${b}`}</title>
            <path d="M94,8H106V40H94Z" className="fill-muted" stroke="currentColor" strokeOpacity={0.4} /><path d="M96,38L62,64M104,38L138,64" stroke="currentColor" strokeOpacity={0.4} strokeWidth={5} /><path d="M88,34Q52,34 44,96Q40,140 52,146Q84,142 92,126Z" className="fill-muted" stroke="currentColor" strokeOpacity={0.5} /><path d="M112,34Q148,34 156,96Q160,140 148,146Q116,142 108,126Z" className="fill-muted" stroke="currentColor" strokeOpacity={0.5} />
            {sacs.map((a, i) => { const full = a.k < share && (p.film === 'both' || (p.film === 'one' && a.side > 0 && a.y > 88) || (p.film === 'clear' && a.k < 0.02)); return <circle key={i} cx={a.x.toFixed(1)} cy={a.y.toFixed(1)} r={4.4} fill={full ? (p.clue === 'pus' ? hsl(48, 70, 55) : hsl(354, 72, 46)) : 'hsl(var(--card))'} stroke="currentColor" strokeOpacity={0.45} strokeWidth={0.7} />; })}
            <text x={100} y={166} fontSize={10.5} textAnchor="middle" fill="currentColor">air sacs filled</text>
            {[0, 1, 2].map((i) => { const bl = b === 'likely' ? [0.35, 0.62, 0.9][i] : b === 'possible' ? [0.25, 0.28, 0.3][i] : [0.08, 0.05, 0.03][i]; return <g key={i}><path d={`M${196 + i * 52},40V122Q${196 + i * 52},134 ${210 + i * 52},134Q${224 + i * 52},134 ${224 + i * 52},122V40`} className="fill-card" stroke="currentColor" strokeOpacity={0.6} /><path d={`M${197 + i * 52},62H${223 + i * 52}V122Q${223 + i * 52},133 ${210 + i * 52},133Q${197 + i * 52},133 ${197 + i * 52},122Z`} fill={hsl(354, 72, 48)} opacity={bl} /><text x={210 + i * 52} y={150} fontSize={10.5} textAnchor="middle" fill="currentColor">{i + 1}</text></g>; })}
            <text x={262} y={28} fontSize={11} textAnchor="middle" fill="currentColor">Lavage, three samples</text><text x={262} y={166} fontSize={10.5} textAnchor="middle" fill="currentColor">{b === 'likely' ? 'bloodier each time' : b === 'possible' ? 'evenly pink: unclear' : 'clears'}</text>
          </svg>
          <div className="mt-2 grid grid-cols-3 gap-2"><Stat label="Hemoglobin fall" value={`${drop.toFixed(1)} g/dL`} /><Stat label="Our score" value={`${s} of 10`} /><Stat label="Lung bleeding" value={b} /></div>
          <div className="mt-3"><Verdict tone={b === 'likely' ? 'stop' : b === 'possible' ? 'warn' : 'info'} title={b === 'likely' ? 'Treat as lung bleeding tonight' : b === 'possible' ? 'Possible: repeat hemoglobin in 4 to 6 hours, CT of the chest' : 'Look for another reason first'}><p><b>{cause.name}.</b> {cause.test}. {cause.act}</p>{p.urine === 'casts' && <p className="mt-1">Red cell casts: the kidney bleeds too. Anti-GBM and ANCA results are needed within the day.</p>}{!p.cough && b !== 'unlikely' && <p className="mt-1">No blood in the sputum: true for up to a third of people with lung bleeding.</p>}</Verdict></div>
        </div>
        <div className="min-w-0 space-y-3">
          <Slider label="Hemoglobin last week" value={p.was} min={6} max={16} step={0.1} unit=" g/dL" onChange={(was) => set({ was })} /><Slider label="Hemoglobin now" value={p.now} min={4} max={16} step={0.1} unit=" g/dL" onChange={(now) => set({ now })} />
          <Segmented label="Chest film" value={p.film} options={[{ v: 'clear', l: 'Clear' }, { v: 'one', l: 'One lobe' }, { v: 'both', l: 'Both sides' }]} onChange={(film) => set({ film })} />
          <Segmented label="Urine" value={p.urine} options={[{ v: 'clean', l: 'Clean' }, { v: 'cells', l: 'Red cells' }, { v: 'casts', l: 'Red cell casts' }]} onChange={(urine) => set({ urine })} />
          <Toggle label="Blood in the sputum" on={p.cough} onChange={(cough) => set({ cough })} />
          <Toggle label="DLCO could be measured" hint="only in a person well enough to hold the breath" on={p.dlco > 0} onChange={(v) => set({ dlco: v ? 130 : 0 })} />
          {p.dlco > 0 && <Slider label="DLCO, % of predicted" value={p.dlco} min={30} max={180} step={2} unit="%" onChange={(dlco) => set({ dlco })} hint="Raised only within about 48 hours of bleeding" />}
          <div><div className="mb-1 text-sm font-medium">Clue to the cause</div><div className="flex flex-wrap gap-1.5">{CLUES.map((x) => <Chip key={x.v} on={p.clue === x.v} onClick={() => set({ clue: x.v })}>{x.l}</Chip>)}</div></div>
        </div>
      </div>
      <div className="mt-4 rounded-xl border p-3"><div className="mb-2 text-sm font-semibold">Blood, germ or water?</div><div className="grid gap-3 md:grid-cols-2"><Rows rows={c.rows} /><div className="space-y-2"><Guess q={q} ask="What fills these lungs?" right={c.dx} options={[{ v: 'bleed', l: 'Blood' }, { v: 'pneu', l: 'Pneumonia' }, { v: 'heart', l: 'Water from the heart' }]} />{q.guess && <p className="text-sm" aria-live="polite">{c.why}</p>}<Next onClick={q.next} /></div></div></div>
    </Frame>
  );
}

/* ───────────── 3d. fever while suppressed ───────────── */
const FEV_PRE: { l: string; v: L.FevIn }[] = [
  { l: 'Tocilizumab, belly ache', v: { f: 98.8, pulse: 108, anc: 5200, drugs: ['il6', 'pred'], signs: ['belly'] } }, { l: 'Child, methotrexate, 101 °F', v: { f: 101, pulse: 96, anc: 4100, drugs: ['mtx'], signs: [] } },
  { l: 'Neutrophils 300', v: { f: 101.3, pulse: 104, anc: 300, drugs: ['mtx', 'tnf'], signs: [] } }, { l: 'Cold, feels fine', v: { f: 99.1, pulse: 78, anc: 5600, drugs: ['tnf'], signs: [] } },
];
function FeverSuppressed() {
  const [p, setP] = useState<L.FevIn>(FEV_PRE[0].v); const set = (x: Partial<L.FevIn>) => setP((o) => ({ ...o, ...x })); const r = L.feverPlan(p); const hid = L.hidden(p.drugs); const q = useQuiz<L.Place>(1); const c = L.fevCase(q.seed); const cr = L.feverPlan(c); const Y = (f: number) => 150 - ((Math.min(106, Math.max(96, f)) - 96) / 10) * 126; const ghost = Math.min(106, 98.6 + Math.max(0, p.f - 98.6) / Math.max(0.35, 1 - hid * 0.65) + (p.signs.length && hid > 0.4 ? 1.2 : 0)); const flip = <T extends string>(a: T[], v: T) => (a.includes(v) ? a.filter((x) => x !== v) : [...a, v]);
  const rows: L.Place[] = ['er', 'day', 'home'];
  return (
    <Frame id="fever-suppressed" title="Fever, or no fever, on immune drugs" sub="Set the drugs and the signs. The pale column shows how high the fever might stand without the drugs: a model, not a measurement." src={['rr-fnkid', 'rr-fnadult', 'rr-toci', 'rr-pjp', 'rr-septic', 'rr-gcai']}>
      <Presets items={FEV_PRE} onPick={setP} label="Caller:" />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0">
          <svg viewBox="0 0 360 178" className="h-auto w-full" role="img" aria-label={`${p.f} degrees Fahrenheit, ${L.PLACE[r.place].l}`}>
            <title>{`${p.f} °F: ${L.PLACE[r.place].l}`}</title>
            {[98.6, 100.4, 102.2, 104].map((v) => <g key={v}><path d={`M44,${Y(v)}H122`} stroke="currentColor" strokeOpacity={0.3} strokeDasharray="3 3" /><text x={40} y={Y(v) + 3.6} fontSize={10} textAnchor="end" fill="currentColor">{v}</text></g>)}
            <rect x={90} y={Y(ghost)} width={20} height={Math.max(1, 152 - Y(ghost))} rx={6} fill={hsl(8, 70, 55)} opacity={0.25} /><path d={`M90,${Y(ghost)}H110`} stroke={hsl(8, 70, 50)} strokeDasharray="3 2" />
            <rect x={60} y={20} width={18} height={134} rx={9} className="fill-muted" stroke="currentColor" strokeOpacity={0.4} /><rect x={63.5} y={Y(p.f)} width={11} height={Math.max(1, 154 - Y(p.f))} fill={hsl(0, 72, 50)} /><circle cx={69} cy={158} r={13} fill={hsl(0, 72, 50)} />
            <text x={100} y={170} fontSize={10} textAnchor="middle" fill="currentColor">{hid > 0.05 ? 'hidden' : ''}</text>
            <text x={134} y={18} fontSize={11} fill="currentColor">Signal hidden by drugs</text><rect x={134} y={24} width={214} height={11} rx={4} className="fill-muted" /><rect x={134} y={24} width={Math.max(0.5, 214 * hid)} height={11} rx={4} fill={hsl(262, 55, 55)} /><text x={348} y={18} fontSize={11} textAnchor="end" fill="currentColor">{hid < 0.1 ? 'little' : hid < 0.5 ? 'part' : 'most'}</text>
            {rows.map((k, i) => { const on = r.place === k; return <g key={k} opacity={on ? 1 : 0.8}><rect x={134} y={50 + i * 40} width={214} height={33} rx={8} fill={hsl(L.PLACE[k].hue, 65, 48)} opacity={on ? 1 : 0.3} /><text x={146} y={71 + i * 40} fontSize={12} fontWeight={on ? 700 : 400} fill={on ? ink(L.PLACE[k].hue, 65, 48) : 'currentColor'}>{L.PLACE[k].l}</text></g>; })}
          </svg>
          <Verdict tone={r.place === 'er' ? 'stop' : r.place === 'day' ? 'warn' : 'ok'} title={L.PLACE[r.place].l}>{r.rule}{r.place === 'home' ? ' Call at once for: 100.4 °F, a fast pulse, breathlessness, belly pain, one hot joint, confusion.' : ''}</Verdict>
          {p.drugs.length > 0 && <ul className="mt-3 space-y-1.5 text-sm">{L.DRUG.filter((d) => p.drugs.includes(d.v)).map((d) => <li key={d.v} className="rounded-lg bg-muted/60 px-2.5 py-1.5"><b>{d.l}.</b> Think of: {d.germs}. {d.hold}</li>)}</ul>}
        </div>
        <div className="min-w-0 space-y-3">
          <div><div className="mb-1 text-sm font-medium">Drugs on board</div><div className="flex flex-wrap gap-1.5">{L.DRUG.map((d) => <Chip key={d.v} on={p.drugs.includes(d.v)} onClick={() => set({ drugs: flip(p.drugs, d.v) })}>{d.l}</Chip>)}</div></div>
          <Slider label="Temperature" value={p.f} min={96.8} max={105} step={0.1} unit=" °F" hint={`${L.toC(p.f).toFixed(1)} °C`} onChange={(f) => set({ f })} />
          <Slider label="Pulse at rest (adult)" value={p.pulse} min={50} max={170} onChange={(pulse) => set({ pulse })} hint="Children beat faster: use the normal range for age" />
          <Slider label="Neutrophils per mm³" value={p.anc} min={0} max={10000} step={100} onChange={(anc) => set({ anc })} />
          <div><div className="mb-1 text-sm font-medium">Signs</div><div className="flex flex-wrap gap-1.5">{L.SIGNS.map((x) => <Chip key={x.v} on={p.signs.includes(x.v)} onClick={() => set({ signs: flip(p.signs, x.v) })}>{x.l}</Chip>)}</div></div>
        </div>
      </div>
      <div className="mt-4 rounded-xl border p-3"><p className="mb-2 text-sm"><b>{c.who}</b>, on {c.drugs.map((d) => L.DRUG.find((x) => x.v === d)?.l.toLowerCase()).join(' and ')}. {c.f.toFixed(1)} °F, pulse {c.pulse}, neutrophils {c.anc.toLocaleString('en-US')}.{c.signs.length ? ` ${c.signs.map((x) => L.SIGNS.find((y) => y.v === x)?.l).join(', ')}.` : ' No other sign.'}</p><Guess q={q} ask="Where to?" right={cr.place} options={rows.map((v) => ({ v, l: L.PLACE[v].l }))} />{q.guess && <p className="mt-2 text-sm" aria-live="polite">{cr.rule}</p>}<div className="mt-2"><Next onClick={q.next}>Next caller</Next></div></div>
    </Frame>
  );
}

export const TOOLS_RR: Record<string, () => ReactElement> = {
  'granuloma-map': () => <GranulomaMap />,
  'lofgren-course': () => <LofgrenCourse />,
  'igg4-weigh': () => <Ig4Weigh />,
  'mirror-hand': () => <MirrorHand />,
  'mimic-quiz': () => <MimicQuiz />,
  'ici-arthritis': () => <IciArthritis />,
  'ear-nose-airway': () => <EarNoseAirway />,
  'rheum-triage': () => <RheumTriage />,
  'first-hour': () => <FirstHour />,
  'hemoptysis-anemia': () => <HemoptysisAnemia />,
  'fever-suppressed': () => <FeverSuppressed />,
};
