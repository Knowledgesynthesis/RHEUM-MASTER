/* eslint-disable react-refresh/only-export-components */
import { useMemo, useState, type ReactElement, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Pause, Play, RotateCcw, Shuffle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Segmented, Slider, Toggle, Verdict } from '@/components/ui/Controls';
import { Trend, Key } from '@/components/care/Trend';
import { Crowd } from '@/components/care/Crowd';
import { HandFilm, JointFilm } from '@/components/joint/HandFilm';
import { Hep2, ANA } from '@/components/joint/Hep2';
import { JOINT } from '@/lib/joints';
import { rng } from '@/lib/skin';
import { useClock } from '@/lib/useClock';
import { cn } from '@/lib/utils';
import { Frame, Stat } from './Frame';
import {
  ABS, ANA_AT, COMPN, DIS, DISN, FDXN, GOALS, HEP, LAB0, LABN, LO3, LO4, MIS, MODS, RUNGS, SIGNS, ZONES, abCase, abOf, askCase, clamp, compCase, crpOn, esrLimit, esrOn, fallShare, filmCase, glow, hepCase, kneeCase, labDx, labJoint, mas, misCase, ppg, pressed, round, rungOf, tally, titerOf, tubeEsr, zoneOf,
  type Cell, type Comp, type Dis, type FDx, type Grade, type Knee, type Lab, type LabDx, type Mis, type Mod, type Race, type Sex, type Sign, type Tube, type Zone,
} from '@/lib/clinical/lt';

const RED = 'hsl(350 72% 50%)', GREEN = 'hsl(150 60% 38%)', AMBER = 'hsl(32 92% 40%)', BLUE = 'hsl(212 75% 52%)', VIOLET = 'hsl(262 60% 56%)';
const Go = ({ id, children }: { id: string; children: ReactNode }) => <Link to={`/learn/${id}`} className="font-medium text-primary hover:underline">{children}</Link>;
function Chip({ on, onClick, children, disabled, tone }: { on: boolean; onClick: () => void; children: ReactNode; disabled?: boolean; tone?: 'right' | 'wrong' | 'soso' }) {
  return <button type="button" aria-pressed={on} disabled={disabled} onClick={onClick} className={cn('rounded-xl border px-2.5 py-1.5 text-left text-xs transition sm:text-sm', on ? 'border-primary bg-primary/15 font-semibold' : 'hover:bg-muted', tone === 'right' && 'border-emerald-500 bg-emerald-500/15', tone === 'wrong' && 'border-rose-500 bg-rose-500/15', tone === 'soso' && 'border-amber-500 bg-amber-500/10')}>{children}{tone === 'right' ? ' ✓' : tone === 'wrong' ? ' ✗' : ''}</button>;
}
function Presets<T>({ items, onPick, label = 'Try:' }: { items: { l: string; v: T }[]; onPick: (v: T) => void; label?: string }) {
  return <div className="mb-3 flex flex-wrap items-center gap-1.5 text-xs"><span className="text-muted-foreground">{label}</span>{items.map((p) => <button key={p.l} type="button" onClick={() => onPick(p.v)} className="rounded-full border px-2.5 py-1 font-medium transition hover:border-primary hover:bg-primary/5">{p.l}</button>)}</div>;
}
function useQuiz<T extends string>(first = 1) {
  const [seed, setSeed] = useState(first); const [guess, setGuess] = useState<T | null>(null); const [n, setN] = useState(0); const [ok, setOk] = useState(0);
  return { seed, guess, n, ok, answer: (g: T, right: boolean) => { if (guess) return; setGuess(g); setN((v) => v + 1); if (right) setOk((v) => v + 1); }, next: () => { setSeed((s) => s + 1); setGuess(null); } };
}
function Guess<T extends string>({ q, options, right, ask }: { q: ReturnType<typeof useQuiz<T>>; options: { v: T; l: string }[]; right: T; ask: string }) {
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-2 text-sm"><span className="font-medium">{ask}</span><span className="shrink-0 text-xs text-muted-foreground" aria-live="polite">{q.ok} of {q.n} right</span></div>
      <div className="flex flex-wrap gap-1.5">{options.map((o) => <Chip key={o.v} on={q.guess === o.v} disabled={!!q.guess} tone={q.guess ? (o.v === right ? 'right' : o.v === q.guess ? 'wrong' : undefined) : undefined} onClick={() => q.answer(o.v, o.v === right)}>{o.l}</Chip>)}</div>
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

/* ───────────── the tube ───────────── */
/** A Westergren tube, 200 mm. fall = mm of clear plasma on top; hct sets how much red is left packed. */
function EsrTube({ fall, limit, stack, title }: { fall: number; limit: number; stack: number; title: string }) {
  const y = (mm: number) => 16 + mm * 1.02; const f = clamp(fall, 0, 150); const R = rng(5);
  const piles = Array.from({ length: 7 }, (_, i) => ({ x: 122 + R() * 26 + (i % 2) * 34, y: 34 + i * 27, r: R() * 60 - 30 })); const per = Math.max(1, Math.round(1 + stack * 7));
  return (
    <svg viewBox="0 0 220 238" className="mx-auto h-auto w-full max-w-[260px]" role="img" aria-label={title}>
      <title>{title}</title>
      <rect x={48} y={10} width={20} height={216} rx={8} fill="hsl(48 75% 74%)" stroke="currentColor" strokeOpacity={0.4} className="text-foreground" />
      <path d={`M48,${y(f)}H68V218Q68,226 58,226Q48,226 48,218Z`} fill="hsl(354 72% 38%)" />
      <g className="text-muted-foreground" fontSize={10} fill="currentColor">{[0, 50, 100, 150, 200].map((v) => <g key={v}><line x1={42} x2={48} y1={y(v)} y2={y(v)} stroke="currentColor" /><text x={39} y={y(v) + 3.5} textAnchor="end">{v}</text></g>)}<text x={4} y={9}>mm</text></g>
      <line x1={44} x2={76} y1={y(limit)} y2={y(limit)} stroke={GREEN} strokeWidth={2} strokeDasharray="4 2" /><text x={79} y={y(limit) + 4} fontSize={10} className="fill-emerald-700 dark:fill-emerald-300">limit</text>
      {piles.map((p, i) => <g key={i} transform={`translate(${p.x.toFixed(1)} ${p.y}) rotate(${p.r.toFixed(0)})`}>{Array.from({ length: per }, (_, k) => <ellipse key={k} cx={(k - (per - 1) / 2) * 4.2} cy={0} rx={3} ry={8.5} fill="hsl(354 68% 52%)" stroke="hsl(354 60% 34%)" strokeWidth={0.8} />)}</g>)}
      <text x={156} y={234} textAnchor="middle" fontSize={10} fill="currentColor" className="text-muted-foreground">{per > 5 ? 'long stacks' : per > 2 ? 'short stacks' : 'single cells'}</text>
    </svg>
  );
}

/* ───────────── 1a. the race ───────────── */
const RACES: { l: string; v: Race; age: number; sex: Sex }[] = [
  { l: 'Pneumonia, treated day 4', v: { peak: 180, stop: 4, hct: 41, igg: 1100, heavy: false }, age: 35, sex: 'm' },
  { l: 'Arthritis flare, treated day 14', v: { peak: 60, stop: 14, hct: 34, igg: 1700, heavy: false }, age: 58, sex: 'f' },
  { l: 'Child, infected hip drained day 2', v: { peak: 150, stop: 2, hct: 37, igg: 1000, heavy: false }, age: 6, sex: 'm' },
  { l: 'No illness, obesity and anemia', v: { peak: 0, stop: 1, hct: 27, igg: 1400, heavy: true }, age: 47, sex: 'f' },
];
function EsrCrpRace() {
  const [r, setR] = useState<Race>(RACES[0].v); const [who, setWho] = useState<{ age: number; sex: Sex }>({ age: 35, sex: 'm' }); const [d0, setD] = useState(1); const c = useClock({ rate: 3, max: 42 });
  const d = c.running || c.t > 0 ? round(Math.min(42, c.t), 1) : d0; const lim = esrLimit(who.age, who.sex); const crp = crpOn(r, d), esr = esrOn(r, d);
  const line = (f: (q: Race, x: number) => number) => Array.from({ length: 169 }, (_, i) => [i / 4, round(f(r, i / 4), 1)] as [number, number]); const hiC = crp > 10, hiE = esr > lim;
  const say = hiC && !hiE ? ['Early: CRP is up, ESR has not moved', 'A normal ESR now means nothing. This gap lasts a day or two.'] : hiC && hiE ? (d <= r.stop ? ['Both up: the trigger is still on', 'Neither test says what the trigger is.'] : ['Trigger off, both on the way down', 'CRP should halve every 19 hours. If it does not, the source is still there.']) : hiE ? (r.peak < 10 ? ['ESR up with no illness', 'Anemia and IgG alone lift it. Look at the blood count, not for a hidden disease.'] : d > r.stop ? ['Late: CRP is clean, ESR still up', 'This is recovery, not a relapse. Do not restart treatment for the ESR.'] : ['ESR up first', 'It was high before the illness began: anemia or IgG.']) : ['Both within limits', d < 0.3 ? 'The first hours: too early for either test.' : 'Nothing active to see. A joint can still be swollen with both normal.'];
  return (
    <Frame id="esr-crp-race" title="CRP runs, ESR walks" sub="An illness starts on day 0 and is cured on the day you choose. CRP uses its measured half-life; the ESR curve is a teaching model with sourced directions." src={['lt-half', 'lt-crpkid', 'lt-esrcrp']}>
      <Presets items={RACES.map((x) => ({ l: x.l, v: x }))} onPick={(x) => { setR(x.v); setWho({ age: x.age, sex: x.sex }); c.reset(); }} />
      <div className="grid gap-4 sm:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-2">
          <Trend title={`CRP and ESR over 42 days. Day ${d}: CRP ${round(crp)} mg/L, ESR ${round(esr)} mm/h`} x={[0, 42]} y={[0, 200]} xTicks={[0, 7, 14, 21, 28, 35, 42]} yTicks={[0, 50, 100, 150, 200]} xLabel="days" yLabel="CRP mg/L, ESR mm/h" now={d} marks={r.peak > 0 ? [{ t: r.stop, label: 'cured', hue: 150 }] : []} series={[{ name: 'CRP', pts: line(crpOn), hue: 350 }, { name: 'ESR', pts: line(esrOn), hue: 212, dash: true }]} />
          <Key items={[{ label: 'CRP (mg/L)', hue: 350 }, { label: 'ESR (mm/h)', hue: 212, dash: true }]} />
          <Slider label="Day" value={d} min={0} max={42} step={0.5} onChange={(v) => { c.reset(); setD(v); }} />
          <PlayBar c={c} label="Play 6 weeks" />
          <div className="grid grid-cols-2 gap-2"><Stat label={`CRP, mg/dL (${round(crp)} mg/L)`} value={round(crp / 10, 1).toFixed(1)} tone={hiC ? RED : GREEN} /><Stat label={`ESR, limit ${round(lim)}`} value={round(esr)} tone={hiE ? RED : GREEN} /></div>
        </div>
        <div className="min-w-0"><EsrTube fall={esr} limit={lim} stack={clamp((fibStack(r, d) - 200) / 700, 0, 1)} title={`Tube after 1 hour: ${round(esr)} mm of clear plasma, limit ${round(lim)}`} /></div>
      </div>
      <div className="mt-3 space-y-3">
        <Verdict tone={hiC && d > r.stop + 4 ? 'warn' : hiC || hiE ? 'info' : 'ok'} title={say[0]}>{say[1]}</Verdict>
        <div className="grid gap-3 sm:grid-cols-2">
          <Slider label="How strong the trigger is" value={r.peak} min={0} max={190} step={5} unit=" mg/L" onChange={(peak) => setR({ ...r, peak })} hint="CRP it would reach" />
          <Slider label="Cured on day" value={r.stop} min={1} max={28} onChange={(stop) => setR({ ...r, stop })} />
          <Slider label="Hematocrit" value={r.hct} min={20} max={56} unit="%" onChange={(hct) => setR({ ...r, hct })} />
          <Slider label="IgG" value={r.igg} min={300} max={4500} step={100} unit=" mg/dL" onChange={(igg) => setR({ ...r, igg })} />
          <Slider label="Age" value={who.age} min={2} max={90} unit=" y" onChange={(age) => setWho({ ...who, age })} hint={who.age < 18 ? 'child: limit 10' : who.sex === 'm' ? 'limit = age ÷ 2' : 'limit = (age + 10) ÷ 2'} />
          <div className="space-y-2"><Segmented label="Sex" value={who.sex} onChange={(sex) => setWho({ ...who, sex })} options={[{ v: 'f', l: 'Female' }, { v: 'm', l: 'Male' }]} /><Toggle label="Obesity" on={r.heavy} onChange={(heavy) => setR({ ...r, heavy })} hint="lifts the CRP floor" /></div>
        </div>
      </div>
    </Frame>
  );
}
const fibStack = (r: Race, d: number) => 200 + 7 * Math.min(100, esrOn({ ...r, hct: 42 }, d));

/* ───────────── 1b. one hour in the tube ───────────── */
const TUBES: { l: string; v: Tube }[] = [
  { l: 'Healthy', v: { hct: 42, fib: 300, igg: 1100, cell: 'normal' } }, { l: 'Pregnancy', v: { hct: 34, fib: 520, igg: 1000, cell: 'normal' } }, { l: 'Active arthritis', v: { hct: 35, fib: 650, igg: 1600, cell: 'normal' } }, { l: 'Myeloma', v: { hct: 28, fib: 320, igg: 4500, cell: 'normal' } }, { l: 'Sickle cell, infected bone', v: { hct: 24, fib: 800, igg: 1600, cell: 'sickle' } }, { l: 'MAS', v: { hct: 28, fib: 130, igg: 1200, cell: 'normal' } },
];
function EsrTubeLab() {
  const [t, setT] = useState<Tube>(TUBES[2].v); const [m0, setM] = useState(60); const c = useClock({ rate: 12, max: 60 }); const m = c.running || c.t > 0 ? Math.min(60, c.t) : m0;
  const full = tubeEsr(t), now = full * fallShare(m); const glue = tubeEsr({ ...t, hct: 42, cell: 'normal' }); const why: string[] = [];
  if (t.fib >= 450) why.push('high fibrinogen builds stacks'); if (t.fib < 180) why.push('almost no fibrinogen: nothing to glue'); if (t.igg >= 2000) why.push('extra IgG builds stacks'); if (t.hct < 33) why.push('few cells: less in the way'); if (t.hct > 50) why.push('crowded cells hold each other up'); if (t.cell === 'sickle') why.push('sickled cells cannot stack'); if (t.cell === 'small') why.push('small cells fall slowly');
  return (
    <Frame id="esr-tube" title="Build an ESR" sub="Red cells fall in a 200 mm tube for 1 hour. A model: every direction is sourced, the millimeters are not measured data." src={['lt-esrkid', 'lt-esr99']}>
      <Presets items={TUBES} onPick={(v) => { setT(v); c.reset(); setM(60); }} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="min-w-0 space-y-2">
          <EsrTube fall={now} limit={20} stack={t.cell === 'sickle' ? 0 : clamp((glue - 5) / 75, 0, 1) * (0.25 + 0.75 * Math.min(1, m / 18))} title={`After ${round(m)} minutes: ${round(now)} mm of clear plasma`} />
          <Slider label="Minutes in the rack" value={round(m)} min={0} max={60} unit=" min" onChange={(v) => { c.reset(); setM(v); }} hint={m < 12 ? 'cells find each other and stack' : m < 40 ? 'stacks drop fast' : 'packing at the bottom'} />
          <PlayBar c={c} label="Play the hour" />
        </div>
        <div className="min-w-0 space-y-3">
          <div className="grid grid-cols-2 gap-2"><Stat label="so far, mm" value={round(now)} /><Stat label="ESR at 1 hour" value={round(full)} tone={full > 20 ? RED : GREEN} /></div>
          <Slider label="Hematocrit" value={t.hct} min={15} max={60} unit="%" onChange={(hct) => setT({ ...t, hct })} />
          <Slider label="Fibrinogen" value={t.fib} min={80} max={900} step={10} unit=" mg/dL" onChange={(fib) => setT({ ...t, fib })} hint="the inflammation signal" />
          <Slider label="IgG" value={t.igg} min={200} max={6000} step={100} unit=" mg/dL" onChange={(igg) => setT({ ...t, igg })} />
          <Segmented label="Red cells" value={t.cell} onChange={(cell: Cell) => setT({ ...t, cell })} options={[{ v: 'normal', l: 'Normal' }, { v: 'small', l: 'Small' }, { v: 'sickle', l: 'Sickled' }]} />
          <Verdict tone={t.cell === 'sickle' || t.fib < 180 ? 'stop' : full > 20 ? 'warn' : 'ok'} title={t.cell === 'sickle' ? 'Do not use this ESR' : t.fib < 180 ? 'Falsely low: is fibrinogen being used up?' : full > 80 ? 'Very high' : full > 20 ? 'Raised' : 'Not raised'}>{why.length ? `Here: ${why.join('; ')}.` : 'Nothing pushes it either way.'}</Verdict>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 1c. when they disagree ───────────── */
function Mismatch() {
  const q = useQuiz<Mis>(1); const p = useMemo(() => misCase(q.seed), [q.seed]); const W = 300, H = 210; const x = (e: number) => 40 + (Math.log10(clamp(e, 2, 150) / 2) / Math.log10(75)) * (W - 52); const y = (c: number) => H - 32 - (Math.log10(clamp(c, 0.1, 30) / 0.1) / Math.log10(300)) * (H - 48);
  const hE = p.esr > p.limit, hC = p.crp > 1;
  return (
    <Frame id="mismatch" title="Two tests, one patient: what explains the pair?" sub="Endless patients. Place the dot, then name the reason before you order anything else." src={['lt-disc', 'lt-esr99', 'lt-toci', 'lt-mas']}>
      <div className="grid gap-4 sm:grid-cols-2">
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`ESR ${p.esr}, CRP ${p.crp} mg/dL`}>
          <title>{`ESR ${p.esr} mm/h against CRP ${p.crp} mg/dL`}</title>
          <rect x={x(p.limit)} y={16} width={W - 12 - x(p.limit)} height={y(1) - 16} fill={RED} fillOpacity={0.1} /><rect x={40} y={16} width={x(p.limit) - 40} height={y(1) - 16} fill={AMBER} fillOpacity={0.14} /><rect x={x(p.limit)} y={y(1)} width={W - 12 - x(p.limit)} height={H - 32 - y(1)} fill={BLUE} fillOpacity={0.12} />
          <g className="text-muted-foreground" fontSize={10} fill="currentColor">
            {[2, 10, 30, 100].map((v) => <text key={v} x={x(v)} y={H - 19} textAnchor="middle">{v}</text>)}{[0.1, 1, 10].map((v) => <text key={v} x={35} y={y(v) + 3} textAnchor="end">{v}</text>)}
            <text x={(40 + W) / 2} y={H - 5} textAnchor="middle">ESR, mm/h</text><text x={10} y={(H - 16) / 2} transform={`rotate(-90 10 ${(H - 16) / 2})`} textAnchor="middle">CRP, mg/dL</text>
            <path d={`M40,16V${H - 32}H${W - 12}`} fill="none" stroke="currentColor" />
            <text x={44} y={28}>only CRP up</text><text x={W - 15} y={28} textAnchor="end">both up</text><text x={W - 15} y={H - 38} textAnchor="end">only ESR up</text>
          </g>
          <line x1={x(p.limit)} x2={x(p.limit)} y1={16} y2={H - 32} stroke={GREEN} strokeDasharray="4 3" /><line x1={40} x2={W - 12} y1={y(1)} y2={y(1)} stroke={GREEN} strokeDasharray="4 3" />
          <circle cx={x(p.esr)} cy={y(p.crp)} r={7} fill={VIOLET} stroke="hsl(var(--background))" strokeWidth={2} />
        </svg>
        <div className="min-w-0 space-y-3">
          <p className="text-sm"><b>{p.age}-year-old {p.age < 18 ? (p.sex === 'f' ? 'girl' : 'boy') : p.sex === 'f' ? 'woman' : 'man'}</b>: {p.who}.</p>
          <div className="grid grid-cols-2 gap-2"><Stat label={`ESR (limit ${p.limit})`} value={p.esr} tone={hE ? RED : undefined} /><Stat label="CRP, mg/dL" value={p.crp < 0.2 && p.kind === 'il6' ? '<0.1' : p.crp} tone={hC ? RED : undefined} />{p.extra.map(([l, v]) => <Stat key={l} label={l} value={v} />)}</div>
        </div>
      </div>
      <div className="mt-3 space-y-3">
        <Guess q={q} ask="Best explanation?" right={p.kind} options={p.options.map((v) => ({ v, l: MIS[v].l }))} />
        {q.guess && <Verdict tone={q.guess === p.kind ? 'ok' : 'warn'} title={MIS[p.kind].l}>{MIS[p.kind].why} <b>Next:</b> {MIS[p.kind].next}</Verdict>}
        <Next onClick={q.next} />
      </div>
    </Frame>
  );
}

/* ───────────── 1d. ferritin ladder ───────────── */
const FCAUSE: [string, number, number][] = [['infection', 38, 20], ['HLH', 18, 350], ['acute hepatitis', 14, 38], ['transfused iron', 13.3, 212], ['cancer', 6.4, 262], ['CAR T-cell reaction', 3, 290], ['rheumatic disease', 2, 150]];
function FerritinLadder() {
  const [lg, setLg] = useState(3.7); const [jia, setJia] = useState(true); const [m, setM] = useState({ plt: 176, ast: 160, tg: 190, fib: 240 }); const f = Math.round(10 ** lg); const k = rungOf(f); const r = mas({ ferritin: f, ...m });
  const y = (v: number) => 222 - (Math.log10(Math.max(1, v)) / 5) * 204; const nice = f >= 1000 ? round(f, -2).toLocaleString('en-US') : f >= 100 ? round(f, -1) : f;
  return (
    <Frame id="ferritin-ladder" title="The ferritin ladder" sub="Climb it on a log scale. Each rung has other neighbors." src={['lt-anemia', 'lt-ferr', 'lt-hlh', 'lt-mas']}>
      <Presets items={[{ l: 'Tired teen, heavy periods', v: 0.9 }, { l: 'Rheumatoid arthritis, anemia', v: 1.8 }, { l: 'Systemic JIA, worse', v: 3.7 }, { l: 'Child in shock', v: 4.5 }]} onPick={(v) => { setLg(v); setJia(v === 3.7); }} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <svg viewBox="0 0 300 236" className="h-auto w-full" role="img" aria-label={`Ferritin ${f} ng/mL on a log ladder`}>
            <title>{`Ferritin ${f} ng/mL: ${RUNGS[k].l}`}</title>
            {RUNGS.map((g, i) => { const top = i < RUNGS.length - 1 ? y(RUNGS[i + 1].at) : 14; const bot = y(g.at); return <g key={g.at}><rect x={58} y={top} width={34} height={Math.max(1, bot - top)} fill={`hsl(${g.hue} 70% 50%)`} fillOpacity={i === k ? 0.95 : 0.3} /><line x1={52} x2={98} y1={bot} y2={bot} stroke="currentColor" strokeOpacity={0.5} /></g>; })}
            <g className="text-muted-foreground" fontSize={10} fill="currentColor">{[[1, '1'], [30, '30'], [100, '100'], [684, '684'], [5000, '5,000'], [25000, '25,000']].map(([v, l]) => <text key={l} x={49} y={y(v as number) + 3.5} textAnchor="end">{l}</text>)}</g>
            <path d={`M96,${y(f)}l12,-6v12Z`} fill="currentColor" /><text x={113} y={clamp(y(f) + 4, 24, 218)} fontSize={15} fontWeight={700} fill="currentColor">{nice} ng/mL</text>
            {f > 5000 && <g fontSize={10} fill="currentColor"><text x={113} y={y(5000) + 38}>495 adults over 5,000:</text>{FCAUSE.map(([l, v, h], i) => <g key={l}><rect x={113} y={y(5000) + 46 + i * 14} width={v * 1.7} height={9} rx={2} fill={`hsl(${h} 65% 50%)`} /><text x={117 + v * 1.7} y={y(5000) + 54 + i * 14}>{l} {round(v)}%</text></g>)}</g>}
          </svg>
          <Slider label="Ferritin (log scale)" value={lg} min={0.5} max={5} step={0.05} onChange={setLg} hint={`${nice} ng/mL (same number in µg/L)`} />
          <Verdict tone={k >= 5 ? 'stop' : k >= 3 ? 'warn' : k === 0 ? 'info' : 'ok'} title={RUNGS[k].l}>{RUNGS[k].d}</Verdict>
        </div>
        <div className="min-w-0 space-y-3">
          <Toggle label="Febrile child with systemic JIA" on={jia} onChange={setJia} hint="adds the four companions of the 2016 criteria" />
          {jia ? <>
            <Slider label="Platelets" value={m.plt} min={20} max={700} step={1} unit=",000" onChange={(plt) => setM({ ...m, plt })} hint={m.plt <= 181 ? 'counts: 181,000 or less' : 'does not count'} />
            <Slider label="AST" value={m.ast} min={10} max={600} step={2} unit=" U/L" onChange={(ast) => setM({ ...m, ast })} hint={m.ast > 48 ? 'counts: over 48' : 'does not count'} />
            <Slider label="Triglycerides" value={m.tg} min={40} max={600} step={2} unit=" mg/dL" onChange={(tg) => setM({ ...m, tg })} hint={m.tg > 156 ? 'counts: over 156' : 'does not count'} />
            <Slider label="Fibrinogen" value={m.fib} min={60} max={800} step={5} unit=" mg/dL" onChange={(fib) => setM({ ...m, fib })} hint={m.fib <= 360 ? 'counts: 360 or less' : 'does not count'} />
            <Verdict tone={r.met ? 'stop' : r.gate || r.n >= 2 ? 'warn' : 'ok'} title={r.met ? `Criteria met: ferritin and ${r.n} of 4` : r.gate ? `Ferritin is over 684, companions ${r.n} of 4` : `Ferritin under the gate of 684, companions ${r.n} of 4`}>{r.met ? <>Macrophage activation syndrome until proved otherwise. Call the specialist team now and culture for sepsis: <Go id="still-disease">Still disease</Go>.</> : r.gate ? 'Repeat within 12 to 24 hours. The trend matters more than one line crossed.' : 'Not met today. A falling platelet count from a high start still counts as a warning.'}</Verdict>
          </> : <p className="text-sm text-muted-foreground">Outside systemic JIA the number 684 has no special meaning. Read ferritin with transferrin saturation, liver tests and the story.</p>}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 2a. HEp-2 laboratory ───────────── */
function Hep2Lab() {
  const q = useQuiz<string>(1); const p = useMemo(() => hepCase(q.seed), [q.seed]); const [dil, setDil] = useState(0); const [call, setCall] = useState<number | null>(null); const [tn, setTn] = useState(0); const [tok, setTok] = useState(0);
  const info = HEP[p.pattern]; const lvl = glow(p.step, dil); const next = () => { q.next(); setDil(0); setCall(null); };
  const doCall = (v: number) => { if (call !== null) return; setCall(v); setTn((n) => n + 1); if (v === p.step) setTok((n) => n + 1); }; const lab = (s: number) => (s < 0 ? 'negative at 1:40' : `1:${titerOf(s).toLocaleString('en-US')}`); const done = q.guess !== null && call !== null;
  return (
    <Frame id="hep2-lab" title="At the fluorescence microscope" sub="Endless sera. Name the pattern (look at the dividing cell in the middle), then dilute until the glow is gone and call the titer." src={['lt-icap', 'lt-tan']}>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="min-w-0 space-y-2">
          <Hep2 pattern={p.pattern} level={lvl} seed={p.field + dil} title={`Serum diluted 1 to ${titerOf(dil)}`} />
          <svg viewBox="0 0 300 46" className="h-auto w-full" role="group" aria-label="Dilution row">
            {Array.from({ length: 7 }, (_, i) => <g key={i}><circle cx={22 + i * 42.6} cy={16} r={12} fill="hsl(130 60% 45%)" fillOpacity={clamp(0.85 / 1.55 ** i, 0.08, 1)} stroke={i === dil ? VIOLET : 'currentColor'} strokeOpacity={i === dil ? 1 : 0.3} strokeWidth={i === dil ? 3 : 1} /><text x={22 + i * 42.6} y={42} fontSize={10} textAnchor="middle" fill="currentColor" fontWeight={i === dil ? 700 : 400}>1:{titerOf(i)}</text></g>)}
          </svg>
          <Slider label="Dilution step" value={dil} min={0} max={6} onChange={setDil} hint={`now 1:${titerOf(dil).toLocaleString('en-US')}: ${lvl > 0.1 ? 'something may glow' : 'dark'}`} />
        </div>
        <div className="min-w-0 space-y-3">
          <Guess q={q} ask="Pattern?" right={p.pattern} options={p.options.map((v) => ({ v, l: ANA[v].name }))} />
          <div>
            <div className="mb-1.5 flex items-baseline justify-between gap-2 text-sm"><span className="font-medium">Titer: the last well that glows</span><span className="text-xs text-muted-foreground" aria-live="polite">{tok} of {tn} right</span></div>
            <div className="flex flex-wrap gap-1.5"><Button variant="soft" disabled={call !== null} onClick={() => doCall(dil)}>Call 1:{titerOf(dil).toLocaleString('en-US')}</Button><Button variant="outline" disabled={call !== null} onClick={() => doCall(-1)}>Call negative</Button></div>
            {call !== null && <p className="mt-1.5 text-sm" aria-live="polite">You called <b>{lab(call)}</b>. The serum ends at <b>{lab(p.step)}</b>{call === p.step ? '. Exact.' : Math.abs(call - p.step) === 1 ? ': one step off, which is within the usual spread between labs.' : '.'}</p>}
          </div>
          {q.guess && <Verdict tone={q.guess === p.pattern ? 'ok' : 'warn'} title={`${ANA[p.pattern].name} (${info.ac})`}>{info.tell} <b>Targets:</b> {info.targets}. <b>Think of:</b> {info.means}</Verdict>}
          {done && <Verdict tone="info" title={p.step < 0 ? 'What a negative buys you' : p.step <= 1 ? 'Low titer' : p.step <= 2 ? 'Middle titer' : 'High titer'}>{p.step < 0 ? 'At 1:80 a negative HEp-2 slide misses only about 2 of 100 people with lupus.' : p.step === 0 ? '32 of 100 healthy adults glow at 1:40. Without signs, stop here.' : p.step === 1 ? '13 of 100 healthy adults reach 1:80. Signs decide, not the number.' : p.step === 2 ? '5 of 100 healthy adults reach 1:160.' : 'About 3 of 100 healthy adults reach 1:320. High does not mean ill, but the signs deserve a second look.'} <b>Next, if signs fit:</b> {info.next}</Verdict>}
          <Next onClick={next}>Next serum</Next>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 2b. odds ───────────── */
const WHO: { l: string; v: { pre: number; t: string } }[] = [{ l: 'Tired, normal examination', v: { pre: 0.2, t: '80' } }, { l: 'Teen, knee pain only', v: { pre: 0.1, t: '160' } }, { l: 'Raynaud and joint pain', v: { pre: 5, t: '160' } }, { l: 'Sun rash, swollen hands, low white cells', v: { pre: 50, t: '320' } }];
function AnaOdds() {
  const [pre, setPre] = useState(0.2); const [t, setT] = useState('80'); const a = ANA_AT[t] ?? ANA_AT['80']; const k = tally(1000, pre / 100, a.sens, a.spec); const w = Math.round(k.tp), f = Math.round(k.fp), mis = Math.round(k.fn);
  const ppv = round(k.ppv * 100, k.ppv < 0.1 ? 1 : 0);
  return (
    <Frame id="ana-odds" title="A thousand ANA tests" sub="Choose who gets tested and where you draw the line. The question here is lupus." src={['lt-leuchten', 'lt-tan', 'lt-cwacr']}>
      <Presets items={WHO} onPick={(v) => { setPre(v.pre); setT(v.t); }} label="Who:" />
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="min-w-0"><Crowd n={1000} title={`Of 1,000 people tested: ${w} true positives, ${f} positives without lupus, ${mis} missed`} groups={[{ count: w, label: 'positive, have lupus', hue: 350 }, { count: mis, label: 'negative, have lupus', hue: 262 }, { count: f, label: 'positive, no lupus', hue: 38 }]} /></div>
        <div className="min-w-0 space-y-3">
          <Slider label="Lupus before the test" value={pre} min={0.1} max={60} step={0.1} unit=" of 100" onChange={setPre} hint={pre < 1 ? 'no signs at all' : pre < 10 ? 'one vague sign' : pre < 35 ? 'two or three fitting signs' : 'the full picture'} />
          <Segmented label="Count as positive from" value={t} onChange={setT} options={['40', '80', '160', '320'].map((v) => ({ v, l: `1:${v}` }))} />
          <div className="grid grid-cols-3 gap-2"><Stat label="a positive means" value={`${ppv}%`} tone={k.ppv > 0.5 ? GREEN : RED} /><Stat label="a negative means" value={`${round((1 - k.npv) * 100, 2)}%`} /><Stat label="false per true" value={w > 0 ? round(f / w, 1) : `${f} to 0`} /></div>
          <p className="text-xs text-muted-foreground">Sensitivity {round(a.sens * 100)}%, specificity {round(a.spec * 100)}% at 1:{t}. Among healthy adults {round(a.healthy * 100)} of 100 are positive. Chance of lupus after a positive = true positives ÷ all positives = {w} ÷ {w + f}.</p>
          <Verdict tone={pre < 1 ? 'stop' : k.ppv > 0.5 ? 'ok' : 'warn'} title={pre < 1 ? 'Do not send it' : k.ppv > 0.5 ? 'Now the test works for you' : 'A positive opens the question, it does not answer it'}>{pre < 1 ? `You would tell ${f} people that a lupus test is positive in order to find ${w}. The best filter is the examination.` : k.ppv > 0.5 ? 'Go on to dsDNA, Sm, C3, C4, count and urine in the same week.' : 'Look for hard signs first: blood count, urine, a swollen joint, the rash. Then the specific antibodies.'}</Verdict>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 2c. atlas ───────────── */
function AntibodyAtlas() {
  const [id, setId] = useState('dsdna'); const [col, setCol] = useState<Dis | null>(null); const q = useQuiz<string>(1); const c = useMemo(() => abCase(q.seed), [q.seed]); const a = abOf(id); const X = (i: number) => 88 + i * 27.5, Y = (i: number) => 104 + i * 21; const H = Y(ABS.length) - 4;
  const text = (d: Dis, v: [number, string?]) => (v[0] > 0 ? `${v[1] ?? `about ${v[0]}`} of 100 with ${DISN[d]}` : `linked to ${DISN[d]}`);
  return (
    <Frame id="antibody-atlas" title="Antibody by disease" sub="Bubble area is the share of patients who have it. A ring means linked, with no number checked here. Tap a row or a column." src={['lt-new393', 'lt-afp', 'lt-anca', 'lt-ssc', 'lt-rf']}>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <svg viewBox={`0 0 360 ${H}`} className="h-auto w-full" role="group" aria-label="Table of antibodies and diseases">
          {DIS.map((d, i) => <g key={d} role="button" tabIndex={0} aria-label={`Show ${DISN[d]}`} className="cursor-pointer outline-none" onClick={() => setCol(col === d ? null : d)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setCol(col === d ? null : d); } }}><rect x={X(i) - 13.5} y={0} width={27} height={H} fill={VIOLET} fillOpacity={col === d ? 0.14 : 0} /><text x={X(i) + 4} y={88} fontSize={10.5} fill="currentColor" fontWeight={col === d ? 700 : 400} transform={`rotate(-62 ${X(i) + 4} 88)`}>{DISN[d]}</text></g>)}
          {ABS.map((b, j) => (
            <g key={b.id} role="button" tabIndex={0} aria-label={`Show ${b.l}`} className="cursor-pointer outline-none" onClick={() => setId(b.id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setId(b.id); } }}>
              <rect x={0} y={Y(j) - 10} width={360} height={20.5} rx={5} fill={BLUE} fillOpacity={b.id === id ? 0.17 : j % 2 ? 0.04 : 0} />
              <text x={4} y={Y(j) + 4} fontSize={11} fontWeight={b.id === id ? 700 : 500} fill="currentColor">{b.l}</text>
              {DIS.map((d, i) => { const v = b.in[d]; if (!v) return <circle key={d} cx={X(i)} cy={Y(j)} r={0.9} fill="currentColor" opacity={0.25} />; return v[0] > 0 ? <circle key={d} cx={X(i)} cy={Y(j)} r={Math.sqrt(v[0]) * 0.96} fill={`hsl(${i * 33 + 340} 68% 52%)`} /> : <circle key={d} cx={X(i)} cy={Y(j)} r={5} fill="none" stroke={`hsl(${i * 33 + 340} 68% 48%)`} strokeWidth={2} />; })}
            </g>
          ))}
        </svg>
        <div className="min-w-0 space-y-3">
          <div className="rounded-xl border p-3" aria-live="polite">
            <div className="flex items-start gap-3">{a.pattern && <div className="w-20 shrink-0"><Hep2 pattern={a.pattern} seed={9} title={`${a.l} on HEp-2 cells: ${ANA[a.pattern].name}`} /></div>}<div className="min-w-0 text-sm"><b>{a.l}</b><div>{a.says}</div></div></div>
            <ul className="mt-2 space-y-0.5 text-sm">{DIS.filter((d) => a.in[d]).map((d) => <li key={d}>{text(d, a.in[d] as [number, string?])}</li>)}</ul>
            <p className="mt-2 text-xs text-muted-foreground"><b>Specificity:</b> {a.spec}. <b>Ask for it:</b> {a.ask}</p>
          </div>
          {col && <div className="rounded-xl border p-3 text-sm" aria-live="polite"><b className="capitalize">{DISN[col]}</b>: {ABS.filter((b) => b.in[col]).map((b) => { const v = b.in[col] as [number, string?]; return `${b.l}${v[0] > 0 ? ` (${v[1] ?? v[0]})` : ''}`; }).join(', ')}.</div>}
          <div className="rounded-xl bg-muted/50 p-3 space-y-2">
            <p className="text-sm">{c.q}</p>
            <Guess q={q} ask="Which antibody?" right={c.right} options={c.options.map((v) => ({ v, l: abOf(v).l }))} />
            {q.guess && <p className="text-sm" aria-live="polite">{c.why}</p>}
            <Next onClick={q.next} />
          </div>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 2d. complement ───────────── */
function ComplementMap() {
  const [mode, setMode] = useState<'explore' | 'case'>('explore'); const [c3, setC3] = useState(55); const [c4, setC4] = useState(6); const [up, setUp] = useState(0); const q = useQuiz<Comp>(1); const p = useMemo(() => compCase(q.seed), [q.seed]);
  const m3 = mode === 'case' ? p.c3 : Math.min(220, c3 * (1 + up / 100)), m4 = mode === 'case' ? p.c4 : Math.min(60, c4 * (1 + up / 100)); const z = zoneOf(m3, m4), zt = zoneOf(c3, c4); const x = (v: number) => 40 + (clamp(v, 0, 220) / 220) * 308, y = (v: number) => 206 - (clamp(v, 0, 60) / 60) * 192;
  const boxes: [Zone, number, number, number, number, string, string][] = [['both', 0, LO3, 0, LO4, 'hsl(350 75% 50%)', 'both low'], ['c4', LO3, 220, 0, LO4, 'hsl(262 65% 55%)', 'only C4 low'], ['c3', 0, LO3, LO4, 60, 'hsl(28 90% 50%)', 'only C3 low'], ['ok', LO3, 220, LO4, 60, 'hsl(150 55% 42%)', 'in range or high']];
  const step = (n: string, on: boolean, px: number, py: number) => <g key={n}><circle cx={px} cy={py} r={14} fill={on ? RED : 'hsl(150 55% 42%)'} fillOpacity={on ? 0.9 : 0.35} /><text x={px} y={py + 4} textAnchor="middle" fontSize={10.5} fontWeight={600} fill="currentColor">{n}</text></g>;
  return (
    <Frame id="complement-map" title="Read C3 and C4 as a map" sub="Two numbers make four fields. Lower limits here: C3 80 and C4 15 mg/dL (0.8 and 0.15 g/L); your lab’s may differ." src={['lt-compl', 'lt-c4rev', 'lt-cryorange', 'lt-psgn']}>
      <Segmented value={mode} onChange={setMode} options={[{ v: 'explore', l: 'Move the point' }, { v: 'case', l: 'Name the cause' }]} />
      <div className="mt-3 grid gap-4 sm:grid-cols-2">
        <div className="min-w-0 space-y-2">
          <svg viewBox="0 0 360 240" className="h-auto w-full" role="img" aria-label={`C3 ${round(m3)}, C4 ${round(m4)}: ${ZONES[z].l}`}>
            <title>{`C3 ${round(m3)} and C4 ${round(m4)} mg/dL: ${ZONES[z].l}`}</title>
            {boxes.map(([k, a, b, c, d, col, l]) => <g key={k}><rect x={x(a)} y={y(d)} width={x(b) - x(a)} height={y(c) - y(d)} fill={col} fillOpacity={k === z ? 0.32 : 0.1} /><text x={k === 'both' || k === 'c4' ? x(a) + 5 : x(b) - 6} y={y(d) + (k === 'both' || k === 'c4' ? 12 : 15)} textAnchor={k === 'both' || k === 'c4' ? 'start' : 'end'} fontSize={11} fill="currentColor" fontWeight={k === z ? 700 : 400}>{l}</text></g>)}
            <g className="text-muted-foreground" fontSize={10} fill="currentColor">{[0, 80, 160].map((v) => <text key={v} x={x(v)} y={219} textAnchor="middle">{v}</text>)}{[0, 15, 30, 45, 60].map((v) => <text key={v} x={36} y={y(v) + 3} textAnchor="end">{v}</text>)}<text x={194} y={234} textAnchor="middle">C3, mg/dL</text><text x={11} y={110} textAnchor="middle" transform="rotate(-90 11 110)">C4, mg/dL</text></g>
            {mode === 'explore' && up > 0 && <g><line x1={x(c3)} y1={y(c4)} x2={x(m3)} y2={y(m4)} stroke="currentColor" strokeDasharray="3 3" /><circle cx={x(c3)} cy={y(c4)} r={5} fill="none" stroke="currentColor" strokeWidth={1.5} /></g>}
            <circle cx={x(m3)} cy={y(m4)} r={7.5} fill={VIOLET} stroke="hsl(var(--background))" strokeWidth={2} />
          </svg>
          <svg viewBox="0 0 360 74" className="h-auto w-full" role="img" aria-label="Complement paths and what is used up"><title>{`Which steps are used up: ${ZONES[z].path}`}</title>
            <g stroke="currentColor" strokeOpacity={0.45} strokeWidth={1.5} fill="none"><path d="M50,18H106M134,18H170M197,24L234,34M50,56H196L235,43M262,38H320" /></g>
            {step('C1', z === 'both' || z === 'c4', 36, 18)}{step('C4', z === 'both' || z === 'c4', 120, 18)}{step('C2', z === 'both' || z === 'c4', 184, 18)}{step('B, D', z === 'c3', 36, 56)}{step('C3', z === 'both' || z === 'c3', 248, 38)}{step('C5-9', false, 334, 38)}
            <text x={78} y={12} fontSize={10} textAnchor="middle" fill="currentColor" className="text-muted-foreground">classical</text><text x={112} y={71} fontSize={10} textAnchor="middle" fill="currentColor" className="text-muted-foreground">alternative: skips C4</text>
          </svg>
          <p className="text-xs text-muted-foreground">Red: used up or missing in this field.</p>
        </div>
        <div className="min-w-0 space-y-3">
          {mode === 'explore' ? <>
            <Presets items={[{ l: 'Lupus kidney', v: [48, 5, 0] }, { l: 'Cryoglobulins', v: [92, 3, 0] }, { l: 'After strep', v: [28, 24, 0] }, { l: 'Lupus with infection', v: [66, 11, 40] }]} onPick={([a, b, u]) => { setC3(a); setC4(b); setUp(u); }} />
            <Slider label="C3 left after use" value={c3} min={5} max={200} unit=" mg/dL" onChange={setC3} /><Slider label="C4 left after use" value={c4} min={1} max={55} unit=" mg/dL" onChange={setC4} />
            <Slider label="Inflammation makes more" value={up} min={0} max={60} step={5} unit="%" onChange={setUp} hint="the liver adds C3 and C4 with CRP" />
            <Verdict tone={z === 'ok' && zt !== 'ok' ? 'warn' : z === 'ok' ? 'ok' : 'info'} title={z === 'ok' && zt !== 'ok' ? 'Looks normal, but use is hidden' : ZONES[z].l}>{z === 'ok' && zt !== 'ok' ? `Without the inflammation the point would sit at C3 ${c3}, C4 ${c4}. Compare with the person’s values from a quiet time.` : ZONES[z].d}</Verdict>
          </> : <>
            <p className="text-sm">{p.who}.</p>
            <div className="grid grid-cols-3 gap-2"><Stat label="C3" value={p.c3} tone={p.c3 < LO3 ? RED : undefined} /><Stat label="C4" value={p.c4} tone={p.c4 < LO4 ? RED : undefined} /><Stat label="CH50" value={p.ch50} /></div>
            <Guess q={q} ask="Most likely cause?" right={p.kind} options={p.options.map((v) => ({ v, l: COMPN[v] }))} />
            {q.guess && <Verdict tone={q.guess === p.kind ? 'ok' : 'warn'} title={COMPN[p.kind]}>{p.why}</Verdict>}
            <Next onClick={q.next} />
          </>}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 3a. film reader ───────────── */
function FilmReader() {
  const q = useQuiz<FDx>(1); const p = useMemo(() => filmCase(q.seed), [q.seed]); const [marks, setMarks] = useState<Sign[]>([]); const [checked, setChecked] = useState(false); const [spot, setSpot] = useState<string | null>(null); const [sum, setSum] = useState(0); const [of, setOf] = useState(0);
  const good = marks.filter((m) => p.signs.includes(m)).length, wrong = marks.length - good; const jt = spot ? p.state[spot] ?? {} : {}; const name = (id: string) => (id === 'wrist' ? 'wrist' : JOINT[`${id}-r`]?.name ?? id.toUpperCase());
  const check = () => { if (checked) return; setChecked(true); setSum((v) => v + Math.max(0, good - wrong)); setOf((v) => v + p.signs.length); }; const next = () => { q.next(); setMarks([]); setChecked(false); setSpot(null); };
  return (
    <Frame id="film-reader" title="Read the film" sub="Endless drawn hands with eight diseases. Tap a joint to enlarge it, tick what you see, check, then name the disease." src={['lt-handfilm']}>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="min-w-0 space-y-2">
          <HandFilm state={p.state} thin={p.thin} tufts={p.tufts} calcs={p.calcs} onPick={(id) => setSpot(id)} ring={spot ? [spot] : []} title={`Hand film of a ${p.who}`} />
          <p className="text-center text-xs text-muted-foreground">{p.who}. Thumb side on the left.</p>
        </div>
        <div className="min-w-0 space-y-3">
          {spot ? <div className="grid grid-cols-2 items-center gap-3"><JointFilm j={jt} title={`Enlarged view of the ${name(spot)}`} /><p className="text-sm">The <b>{name(spot)}</b>, enlarged. Edge, center, space, then what lies beside it.</p></div> : <p className="rounded-xl border border-dashed p-3 text-sm text-muted-foreground">Tap any joint on the film to enlarge it.</p>}
          {(['Alignment', 'Bone', 'Cartilage', 'Soft tissue'] as const).map((g) => <div key={g}><div className="mb-1 text-xs font-semibold">{g}</div><div className="flex flex-wrap gap-1.5">{SIGNS.filter((s) => s.g === g).map((s) => <Chip key={s.id} on={marks.includes(s.id)} disabled={checked} tone={checked ? (p.signs.includes(s.id) ? (marks.includes(s.id) ? 'right' : 'soso') : marks.includes(s.id) ? 'wrong' : undefined) : undefined} onClick={() => setMarks((m) => (m.includes(s.id) ? m.filter((o) => o !== s.id) : [...m, s.id]))}>{s.l}</Chip>)}</div></div>)}
          <div className="flex flex-wrap items-center gap-2"><Button disabled={checked} onClick={check}>Check findings</Button><span className="text-xs text-muted-foreground" aria-live="polite">{checked ? `${good} of ${p.signs.length} found, ${wrong} wrong. Amber: missed.` : `${marks.length} ticked`}{of > 0 ? ` Total ${sum} of ${of} points.` : ''}</span></div>
        </div>
      </div>
      <div className="mt-3 space-y-3">
        <Guess q={q} ask="Diagnosis?" right={p.dx} options={(Object.keys(FDXN) as FDx[]).map((v) => ({ v, l: FDXN[v] }))} />
        {q.guess && <Verdict tone={q.guess === p.dx ? 'ok' : 'warn'} title={FDXN[p.dx]}>{p.why}</Verdict>}
        <Next onClick={next}>Next film</Next>
      </div>
    </Frame>
  );
}

/* ───────────── 3b. erosion lab ───────────── */
const LABS: { l: string; v: Lab }[] = [
  { l: 'Rheumatoid', v: { ...LAB0, swell: 0.7, narrow: 0.7, margin: 0.8 } }, { l: 'Gout', v: { ...LAB0, swell: 0.2, lip: 0.9 } }, { l: 'Gull wing', v: { ...LAB0, narrow: 0.7, center: 0.9 } }, { l: 'Pencil in cup', v: { ...LAB0, pencil: 0.95, fluff: 0.5 } }, { l: 'Osteoarthritis', v: { ...LAB0, narrow: 0.6, spur: 0.8 } }, { l: 'Calcium line', v: { ...LAB0, calc: 0.9, narrow: 0.2 } },
];
const LABK: [keyof Lab, string][] = [['swell', 'Swelling'], ['narrow', 'Cartilage lost'], ['margin', 'Bite at the edge'], ['fluff', 'Fluffy new bone'], ['spur', 'Spurs'], ['center', 'Central collapse'], ['lip', 'Bite with a lip, urate lump'], ['pencil', 'Bone whittled to a point'], ['calc', 'Calcium in cartilage']];
function ErosionLab() {
  const [l, setL] = useState<Lab>(LABS[0].v); const [goal, setGoal] = useState(-1); const [won, setWon] = useState<number[]>([]); const dx = labDx(l); const g: LabDx | null = goal < 0 ? null : GOALS[goal % GOALS.length]; const j = labJoint(l); const hit = g !== null && g === dx;
  return (
    <Frame id="erosion-lab" title="Sculpt a joint" sub="The same joint as a film and as a colored section. Move the sliders and watch which rule fires." src={['lt-handfilm']}>
      <Presets items={LABS} onPick={(v) => { setL(v); setGoal(-1); }} />
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <div className="grid grid-cols-2 gap-2"><figure className="min-w-0"><JointFilm j={j} title="The joint on a film" /><figcaption className="mt-1 text-center text-xs text-muted-foreground">on film</figcaption></figure><figure className="min-w-0"><JointFilm j={j} film={false} title="The joint in section: bone, cartilage, lining" /><figcaption className="mt-1 text-center text-xs text-muted-foreground">in the body</figcaption></figure></div>
          <Verdict tone={dx === 'normal' ? 'ok' : dx === 'raoa' || dx === 'swollen' || dx === 'early' ? 'warn' : 'info'} title={LABN[dx][0]}>{LABN[dx][1]}</Verdict>
          <div className="rounded-xl bg-muted/50 p-3 text-sm">
            {g === null ? <span>Try it without presets: you get a target and an empty joint.</span> : <span aria-live="polite">Build: <b>{LABN[g][0]}</b>. {hit ? 'Done: the film matches.' : 'Not yet.'}</span>}
            <div className="mt-2 flex flex-wrap gap-2">
              <Button variant="soft" onClick={() => { setGoal(goal + 1); setL(LAB0); }}>{g === null ? 'Give me a target' : 'Next target'}</Button>
              {g !== null && <Button variant="outline" disabled={!hit || won.includes(goal)} onClick={() => setWon((w) => [...w, goal])}>Count it ({won.length})</Button>}
              <Button variant="outline" onClick={() => setL(LAB0)}><RotateCcw className="h-4 w-4" /> Clear</Button>
            </div>
          </div>
        </div>
        <div className="grid min-w-0 content-start gap-x-4 gap-y-3 sm:grid-cols-2">{LABK.map(([k, t]) => <Slider key={k} label={t} value={Math.round(l[k] * 100)} min={0} max={100} step={5} unit="%" onChange={(v) => setL({ ...l, [k]: v / 100 })} />)}</div>
      </div>
    </Frame>
  );
}

/* ───────────── 3c. pick the picture ───────────── */
/** One joint in section; each layer is as bright as the chosen picture shows it. */
function Layers({ mod }: { mod: Mod }) {
  const s = MODS[mod].sees; const o = (v: number) => 0.06 + 0.94 * v; const row = (t: string, v: number, x: number, y: number, tx: number, ty: number) => <g key={t}><line x1={x} y1={y} x2={tx} y2={ty - 3} stroke="currentColor" strokeOpacity={0.4} strokeWidth={0.8} /><text x={tx + 3} y={ty} fontSize={11} fill="currentColor" fontWeight={v >= 0.6 ? 700 : 400} opacity={v >= 0.3 ? 1 : 0.55}>{t}{v >= 0.6 ? ' ✓' : v >= 0.3 ? ' ~' : ' ✗'}</text></g>;
  return (
    <svg viewBox="0 0 340 208" className="h-auto w-full" role="img" aria-label={`What ${MODS[mod].l} shows of a joint`}>
      <title>{`${MODS[mod].l}: layers it shows`}</title>
      <path d="M44,84Q22,104 44,124L176,124Q198,104 176,84Z" fill="hsl(350 65% 55%)" fillOpacity={o(s.lining)} stroke="currentColor" strokeOpacity={0.2} />
      <path d="M64,94H156Q166,104 156,114H64Q54,104 64,94Z" fill="hsl(200 85% 60%)" fillOpacity={o(s.fluid)} />
      {[[0, 'M78,4Q80,50 62,70Q60,88 76,92H144Q160,88 158,70Q140,50 142,4Z'], [1, 'M78,204Q80,158 62,138Q60,120 76,116H144Q160,120 158,138Q140,158 142,204Z']].map(([k, d]) => <g key={k as number}><path d={d as string} fill="hsl(28 80% 58%)" fillOpacity={o(s.marrow)} stroke="hsl(42 55% 62%)" strokeOpacity={o(s.cortex)} strokeWidth={5} strokeLinejoin="round" /></g>)}
      <g stroke="hsl(190 70% 50%)" strokeOpacity={o(s.cartilage)} strokeWidth={5} strokeLinecap="round"><path d="M76,95H144M76,113H144" /></g>
      <g fill="hsl(130 75% 45%)" fillOpacity={o(s.crystal)}>{[[176, 74], [182, 84], [172, 86], [184, 72], [178, 64]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r={4.5} />)}</g>
      {row('marrow', s.marrow, 116, 30, 222, 24)}{row('bone surface', s.cortex, 146, 48, 222, 52)}{row('crystals', s.crystal, 185, 76, 222, 80)}{row('cartilage', s.cartilage, 144, 95, 222, 108)}{row('fluid', s.fluid, 158, 106, 222, 136)}{row('lining', s.lining, 172, 120, 222, 164)}
    </svg>
  );
}
function PickImage() {
  const q = useQuiz<Mod>(1); const c = useMemo(() => askCase(q.seed), [q.seed]); const [view, setView] = useState<Mod>('film'); const m = MODS[view]; const x = (v: number) => 14 + ((Math.log10(v) + 3.4) / 5) * 320;
  return (
    <Frame id="pick-image" title="Which picture first?" sub="Endless questions from the clinic. Below, see what each picture shows and what it costs in radiation." src={['lt-eular13', 'lt-acr26', 'lt-crystal', 'lt-pres', 'lt-dose', 'lt-dosemsd']}>
      <div className="space-y-3">
        <p className="rounded-xl bg-muted/50 p-3 text-sm">{c.q}</p>
        <Guess q={q} ask="Best first picture?" right={c.right} options={c.options.map((v) => ({ v, l: MODS[v].l }))} />
        {q.guess && <Verdict tone={q.guess === c.right ? 'ok' : 'warn'} title={MODS[c.right].l}>{c.why}</Verdict>}
        <Next onClick={() => { setView(c.right); q.next(); }}>Next question</Next>
      </div>
      <div className="mt-4 grid gap-4 border-t pt-4 sm:grid-cols-2">
        <div className="min-w-0"><Layers mod={view} /></div>
        <div className="min-w-0 space-y-3">
          <div className="flex flex-wrap gap-1.5">{(Object.keys(MODS) as Mod[]).map((k) => <Chip key={k} on={view === k} onClick={() => setView(k)}>{MODS[k].l}</Chip>)}</div>
          <p className="text-sm" aria-live="polite"><b>Best for:</b> {m.best} <b>Blind to:</b> {m.blind}</p>
          <svg viewBox="0 0 348 62" className="h-auto w-full" role="img" aria-label={`Radiation: ${m.doseText}`}>
            <title>{`${m.l}, radiation: ${m.doseText}`}</title>
            <rect x={14} y={24} width={320} height={8} rx={4} fill="currentColor" fillOpacity={0.12} />
            {m.dose > 0 && <><rect x={14} y={24} width={Math.max(2, x(m.dose) - 14)} height={8} rx={4} fill={m.dose > 3 ? RED : AMBER} /><circle cx={x(m.dose)} cy={28} r={7} fill={m.dose > 3 ? RED : AMBER} /></>}
            <g fontSize={10} fill="currentColor" className="text-muted-foreground">{[[0.001, '0.001'], [0.01, '0.01'], [0.1, '0.1'], [1, '1'], [10, '10 mSv']].map(([v, l]) => <text key={l} x={x(v as number)} y={48} textAnchor="middle">{l}</text>)}<line x1={x(3)} x2={x(3)} y1={14} y2={36} stroke="currentColor" strokeDasharray="2 2" /><text x={x(3)} y={11} textAnchor="middle">1 year of background</text></g>
          </svg>
          <p className="text-sm">Radiation: {m.doseText}. {m.dose === 0 ? 'Prefer it in children and in pregnancy when it answers the question.' : ''}</p>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 3d. knee ultrasound ───────────── */
function KneeScan({ k, press, title }: { k: Knee; press: number; title: string }) {
  const p = pressed(k, press); const dy = press * 0.1; const open = 5 + p.fluid * 0.2 + p.lining * 0.18; const cy = 104 + dy, R = rng(41); const top = cy - open, bot = cy + open; const lin = (p.lining / 100) * open * 0.95;
  const sp = Array.from({ length: 230 }, () => ({ x: 10 + R() * 340, y: 14 + R() * 196, o: 0.1 + R() * 0.25 })); const spots = p.flow <= 0 ? 0 : p.flow < 9 ? Math.max(1, Math.round(p.flow / 2.6)) : Math.round(6 + p.flow * 0.75); const big = p.flow < 9 ? 2.6 : 3.4;
  const S2 = rng(99); const dots = Array.from({ length: 80 }, (_, i) => { const u = 74 + S2() * 128; const w = Math.sqrt(Math.max(0, 1 - ((u - 138) / 86) ** 2)); const low = i % 3 !== 0; const e = open * w; const d = S2() * lin * w * 0.85; return { u, y: low ? cy + e - d - 1.5 : cy - e + d * 0.7 + 1.5, h: S2() * 34 }; });
  const wave = (s: number) => Array.from({ length: 23 }, (_, i) => { const u = 52 + (i / 22) * 172; const w = Math.sqrt(Math.max(0, 1 - ((u - 138) / 86) ** 2)); const e = open * w; const f = lin * w * (1 + 0.28 * Math.sin(i * 1.9)); return `${i ? 'L' : 'M'}${u.toFixed(1)},${(s > 0 ? cy + e - f : cy - e + f * 0.7).toFixed(1)}`; }).join('');
  return (
    <svg viewBox="0 0 360 224" className="h-auto w-full rounded-xl" role="img" aria-label={title}>
      <title>{title}</title>
      <rect width={360} height={224} rx={8} fill="#07090c" />
      <rect x={6} y={12 + dy * 0.6} width={348} height={24 - dy * 0.4} fill="#59626b" opacity={0.75} />
      <path d={`M6,${44 + dy}H262L270,${50 + dy}L262,${64 + dy}H6Z`} fill="#3f4850" />{[0, 1, 2, 3].map((i) => <path key={i} d={`M6,${48 + dy + i * 4.6}H262`} stroke="#c3ccd3" strokeWidth={1.4} strokeDasharray={`${26 + i * 5} 3`} opacity={0.75} />)}
      <path d={`M6,${66 + dy}H258V${top}H6Z`} fill="#434c54" opacity={0.7} />
      <path d="M6,146H250Q270,150 276,162L276,176H6Z" fill="#525b63" opacity={0.8} />
      <ellipse cx={138} cy={cy} rx={88} ry={open + 2} fill="#07090c" stroke="#8d979f" strokeWidth={1.4} />
      {lin > 1 && <g fill="#737d86"><path d={`${wave(1)}L224,${cy}Q200,${bot + open * 0.1} 138,${bot}Q76,${bot + open * 0.1} 52,${cy}Z`} opacity={0.95} /><path d={`${wave(-1)}L224,${cy}Q200,${top - open * 0.1} 138,${top}Q76,${top - open * 0.1} 52,${cy}Z`} opacity={0.8} /></g>}
      {lin > 1 && dots.slice(0, spots).map((d, i) => <circle key={i} cx={d.u.toFixed(1)} cy={d.y.toFixed(1)} r={big} fill={`hsl(${d.h.toFixed(0)} 95% 55%)`} />)}
      <path d="M6,178H196Q262,176 292,198Q310,212 326,214" fill="none" stroke="#eef2f4" strokeWidth={4} strokeLinecap="round" /><path d="M6,182H196Q258,181 290,202L320,224H6Z" fill="#020304" />
      <path d={`M274,${52 + dy}Q306,${38 + dy} 354,${46 + dy}`} fill="none" stroke="#eef2f4" strokeWidth={4} strokeLinecap="round" /><path d={`M276,${56 + dy}Q306,${44 + dy} 354,${50 + dy}V150H290Z`} fill="#020304" opacity={0.85} />
      {sp.map((s, i) => <circle key={i} cx={s.x.toFixed(1)} cy={s.y.toFixed(1)} r={0.8} fill="#dfe6ea" opacity={(s.y > 182 ? 0.03 : ((s.x - 138) / 88) ** 2 + ((s.y - cy) / (open + 1)) ** 2 < 1 ? 0.05 : s.o).toFixed(2)} />)}
      <g fontSize={10.5} fill="#ffe08a" stroke="#07090c" strokeWidth={3} paintOrder="stroke"><text x={12} y={59 + dy}>tendon</text><text x={282} y={70 + dy}>kneecap</text><text x={12} y={172}>fat</text><text x={12} y={200}>thigh bone</text></g>
    </svg>
  );
}
const GR: Record<Grade, string> = { 0: 'Grade 0: no flow in the lining', 1: 'Grade 1: a few single spots', 2: 'Grade 2: up to half of the lining', 3: 'Grade 3: more than half of the lining' };
function DopplerKnee() {
  const [mode, setMode] = useState<'look' | 'grade'>('look'); const [k, setK] = useState<Knee>({ fluid: 55, lining: 60, flow: 30 }); const [press, setPress] = useState(0); const q = useQuiz<string>(1); const c = useMemo(() => kneeCase(q.seed), [q.seed]); const [cp, setCp] = useState<number | null>(null);
  const kk = mode === 'grade' ? c.k : k; const pr = mode === 'grade' ? cp ?? c.press : press; const seen = pressed(kk, pr); const gNow = ppg(seen.flow), gTrue = ppg(kk.lining < 8 ? 0 : kk.flow);
  return (
    <Frame id="doppler-knee" title="Scan the pouch above the kneecap" sub="A drawn long view: head side left. Fluid is black and slides away, lining is gray and stays, flow is colored. The grades were set at finger joints; the same steps are used here." src={['lt-dopp', 'lt-pedus', 'lt-omeract']}>
      <Segmented value={mode} onChange={setMode} options={[{ v: 'look', l: 'Explore' }, { v: 'grade', l: 'Grade it' }]} />
      <div className="mt-3 grid gap-4 lg:grid-cols-2">
        <div className="min-w-0 space-y-2">
          <KneeScan k={kk} press={pr} title={`Knee ultrasound under ${pr < 20 ? 'light' : pr < 60 ? 'medium' : 'heavy'} pressure`} />
          <Slider label="Probe pressure" value={pr} min={0} max={100} step={5} unit="%" onChange={(v) => (mode === 'grade' ? setCp(v) : setPress(v))} hint={pr < 20 ? 'light, floating on gel' : pr < 60 ? 'fluid is being pushed away' : 'heavy: small vessels are squeezed shut'} />
        </div>
        <div className="min-w-0 space-y-3">
          {mode === 'look' ? <>
            <Presets items={[{ l: 'Fluid only (a knock)', v: { fluid: 80, lining: 0, flow: 0 } }, { l: 'Active JIA', v: { fluid: 50, lining: 75, flow: 65 } }, { l: 'Quiet after treatment', v: { fluid: 10, lining: 40, flow: 0 } }]} onPick={(v) => { setK(v); setPress(0); }} />
            <Slider label="Fluid" value={k.fluid} min={0} max={100} step={5} onChange={(fluid) => setK({ ...k, fluid })} /><Slider label="Thickened lining" value={k.lining} min={0} max={100} step={5} onChange={(lining) => setK({ ...k, lining })} /><Slider label="Share of the lining with flow" value={k.flow} min={0} max={95} step={1} unit="%" onChange={(flow) => setK({ ...k, flow })} hint={k.lining < 8 ? 'no lining to carry it' : undefined} />
            <Verdict tone={gNow < gTrue ? 'stop' : gNow >= 2 ? 'warn' : gNow === 1 ? 'info' : 'ok'} title={gNow < gTrue ? `You press too hard: shows grade ${gNow}, real grade ${gTrue}` : GR[gNow]}>{k.lining < 8 ? (k.fluid > 15 ? 'Fluid without thick lining: injury, wear, crystals or infection. The needle can tell.' : 'An ordinary knee: a thin dark slit is normal.') : gNow < gTrue ? 'Float the probe on a thick layer of gel and look again.' : gNow === 0 ? 'Thick lining without flow: old or treated synovitis.' : 'Flow inside thickened lining: active synovitis. In children flow in growing cartilage is normal and does not count.'}</Verdict>
          </> : <>
            <p className="text-sm">{c.who}. Is the pressure right before you grade?</p>
            <Guess q={q} ask="Doppler grade of this lining?" right={String(c.grade)} options={([0, 1, 2, 3] as Grade[]).map((g) => ({ v: String(g), l: GR[g] }))} />
            {q.guess && <Verdict tone={q.guess === String(c.grade) ? 'ok' : 'warn'} title={GR[c.grade]}>{c.press > 0 ? 'The scan began with heavy pressure, which hides flow. Release first, grade second. ' : ''}{c.k.lining < 8 ? 'Only fluid here, no thick lining: grade 0.' : c.grade >= 2 ? 'Active synovitis.' : c.grade === 1 ? 'Up to three single spots, or two merged ones.' : 'Lining without flow.'}</Verdict>}
            <Next onClick={() => { q.next(); setCp(null); }}>Next knee</Next>
          </>}
        </div>
      </div>
    </Frame>
  );
}

export const TOOLS_LT: Record<string, () => ReactElement> = {
  'esr-crp-race': () => <EsrCrpRace />,
  'esr-tube': () => <EsrTubeLab />,
  'mismatch': () => <Mismatch />,
  'ferritin-ladder': () => <FerritinLadder />,
  'hep2-lab': () => <Hep2Lab />,
  'ana-odds': () => <AnaOdds />,
  'antibody-atlas': () => <AntibodyAtlas />,
  'complement-map': () => <ComplementMap />,
  'film-reader': () => <FilmReader />,
  'erosion-lab': () => <ErosionLab />,
  'pick-image': () => <PickImage />,
  'doppler-knee': () => <DopplerKnee />,
};
