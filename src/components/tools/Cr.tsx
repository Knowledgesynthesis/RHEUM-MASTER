/* eslint-disable react-refresh/only-export-components */
import { useMemo, useState, type ReactElement, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Pause, Play, RotateCcw, Shuffle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Segmented, Slider, Toggle, Verdict } from '@/components/ui/Controls';
import { Trend, Key } from '@/components/care/Trend';
import { Crowd } from '@/components/care/Crowd';
import { JointMap, cycle } from '@/components/joint/JointMap';
import { HandFilm, type HandState } from '@/components/joint/HandFilm';
import { CrystalField } from '@/components/joint/CrystalField';
import { CRYSTAL, type CrystalKind } from '@/lib/micro';
import { JOINT, one } from '@/lib/joints';
import { rng } from '@/lib/skin';
import { useClock } from '@/lib/useClock';
import { cn, wordTone } from '@/lib/utils';
import { Frame, Stat } from './Frame';
import {
  ANC, CAUSE, GOUT0, SAT, WHY, activeMP, badHours, band7, cellLR, clamp, climb, colorWord, drop, flarePt, flows, holdInfected, judge, lead, loadAfter, meltMonths, meltSpeed, pain, post, round, score2015, score7, scoreCppd, screen, settle, startCap, startDose, swarm, umol, workPt, youngPt,
  type CP, type Cause, type Diet, type DropAns, type GP, type Opt, type Rx, type Tank, type Visit, type Why,
} from '@/lib/clinical/cr';

const RED = 'hsl(350 72% 50%)', GREEN = 'hsl(150 60% 38%)', AMBER = 'hsl(32 92% 40%)', BLUE = 'hsl(212 75% 52%)', GOLD = 'hsl(46 80% 50%)';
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
const pct = (v: number, d = 0) => `${round(v * 100, d)}%`;

/* ───────────── 1a. the attack, hour by hour ───────────── */
function ToeJoint({ n, heat, shed, title }: { n: number; heat: number; shed: number; title: string }) {
  const R = rng(77); const spots = Array.from({ length: 30 }, () => { const up = R() < 0.5; return { x: 122 + R() * 108, y: up ? 40 + R() * 24 : 150 + R() * 24, a: R() * 360, r: 5.2 + R() * 1.4 }; });
  const mid = Array.from({ length: 14 }, (_, i) => ({ x: 170 + (i % 3) * 7, y: 66 + i * 5.8, a: R() * 180 })); const crust = Array.from({ length: 24 }, (_, i) => ({ t: -1.15 + (i / 23) * 2.3, a: R() * 50 - 25 }));
  return (
    <svg viewBox="0 0 360 214" className="h-auto w-full" role="img" aria-label={title}>
      <title>{title}</title>
      <path d={`M0,${46 - 8 * heat}Q180,${20 - 24 * heat} 360,${52 - 6 * heat}V${168 + 6 * heat}Q180,${196 + 20 * heat} 0,${170 + 8 * heat}Z`} fill={`hsl(${18 - 14 * heat} ${40 + 40 * heat}% ${76 - 14 * heat}%)`} opacity={0.75} />
      <path d={`M98,58Q178,${22 - 12 * heat} 250,60Q268,107 250,154Q178,${192 + 12 * heat} 98,156Q84,107 98,58Z`} fill={`hsl(352 ${45 + 35 * heat}% ${72 - 16 * heat}%)`} stroke="hsl(352 45% 45%)" strokeWidth={2} />
      <path d="M0,82Q60,86 104,66Q150,58 160,82Q168,107 160,132Q150,156 104,148Q60,128 0,132Z" fill="hsl(42 45% 82%)" stroke="hsl(38 30% 50%)" strokeWidth={1.5} />
      <path d="M360,80Q300,84 252,70Q214,62 206,80Q198,107 206,134Q214,152 252,144Q300,130 360,134Z" fill="hsl(42 45% 82%)" stroke="hsl(38 30% 50%)" strokeWidth={1.5} />
      <path d="M128,60Q152,62 160,82Q168,107 160,132Q152,152 128,154" fill="none" stroke="hsl(204 60% 74%)" strokeWidth={7} strokeLinecap="round" /><path d="M230,65Q212,66 206,80Q198,107 206,134Q212,148 230,149" fill="none" stroke="hsl(204 60% 74%)" strokeWidth={7} strokeLinecap="round" />
      <g stroke={GOLD} strokeWidth={1.8} strokeLinecap="round">{crust.map((c, i) => { const x = 134 + 36 * Math.cos(c.t), y = 107 + 47 * Math.sin(c.t); return <line key={i} x1={x - 4} y1={y - 3} x2={x + 5} y2={y + 3} transform={`rotate(${(c.a + c.t * 57).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})`} />; })}</g>
      <g stroke="hsl(46 95% 42%)" strokeWidth={2.2} strokeLinecap="round">{mid.slice(0, shed).map((m, i) => <line key={i} x1={m.x - 7} x2={m.x + 7} y1={m.y} y2={m.y} transform={`rotate(${m.a.toFixed(0)} ${m.x} ${m.y.toFixed(1)})`} />)}</g>
      <g>{[[112, 50], [246, 160]].map(([x, y]) => <g key={x}><path d={`M${x - 11},${y}q3,-11 13,-9q11,2 9,11q-3,9 -13,8q-10,0 -9,-10Z`} fill="hsl(262 55% 66%)" stroke="hsl(262 45% 40%)" /><circle cx={x} cy={y} r={3.6} fill="hsl(262 45% 36%)" /></g>)}</g>
      <g>{spots.slice(0, n).map((s, i) => <g key={i} transform={`translate(${s.x.toFixed(1)} ${s.y.toFixed(1)}) rotate(${s.a.toFixed(0)})`}><circle r={s.r} fill="hsl(330 60% 86%)" stroke="hsl(330 45% 50%)" strokeWidth={0.9} />{[0, 120, 240].map((q) => <circle key={q} cx={2.2 * Math.cos((q * Math.PI) / 180)} cy={2.2 * Math.sin((q * Math.PI) / 180)} r={1.7} fill="hsl(290 45% 38%)" />)}{i % 3 === 0 && <line x1={-7.5} x2={7.5} stroke="hsl(46 95% 40%)" strokeWidth={1.3} />}</g>)}</g>
      <g fontSize={11} fill="hsl(38 40% 24%)"><text x={8} y={111}>metatarsal</text><text x={352} y={111} textAnchor="end">toe bone</text></g>
    </svg>
  );
}
function GoutNight() {
  const [h, setH] = useState(20); const [rx, setRx] = useState<Rx>('anti'); const [start, setStart] = useState(8); const c = useClock({ rate: 12, max: 336 });
  const t = Math.min(336, Math.round(c.running || c.t > 0 ? c.t : h)); const p = pain(t, rx, start); const n = swarm(t, rx, start); const line = (r: Rx) => Array.from({ length: 113 }, (_, i) => [(i * 3) / 24, round(pain(i * 3, r, start), 2)] as [number, number]);
  const say = t === 0 ? 'Quiet joint. The golden crust on the cartilage has been there for years; ultrasound shows it as a second bright line.' : t < 6 ? 'Needles have broken loose. Two resident macrophages swallow some and release IL-1.' : t < 30 ? 'Neutrophils pour in and swallow needles. This is the hour to tap the joint and to treat.' : p > 3 ? 'Fewer cells each day. The skin may peel as the swelling goes.' : 'Quiet again. Look at the crust: it has not changed. Without urate lowering the next attack is waiting.';
  const saved = badHours('none', 0) - badHours(rx, start);
  return (
    <Frame id="gout-night" title="Fourteen days in a big toe" sub="Move through the attack, then choose a treatment and the hour you start it. The curve is a teaching model set to trial results." src={['cr-nlrp', 'cr-merck', 'cr-agree', 'cr-pred']}>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="min-w-0 space-y-2">
          <ToeJoint n={n} heat={clamp(p / 9.6, 0, 1)} shed={t === 0 ? 0 : t < 48 ? 14 : t < 160 ? 8 : 3} title={`Big toe joint in section at hour ${t}: ${n} white cells drawn, pain ${round(p, 1)} of 10`} />
          <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground"><span><b style={{ color: wordTone(GOLD) }}>gold</b> urate needles</span><span><b style={{ color: wordTone('hsl(262 55% 58%)') }}>violet</b> macrophage</span><span><b style={{ color: wordTone('hsl(330 55% 55%)') }}>pink</b> neutrophil</span><span><b style={{ color: wordTone('hsl(204 60% 50%)') }}>blue</b> cartilage</span></div>
          <Slider label="Time since the first pain" value={t} min={0} max={336} unit=" h" onChange={(v) => { c.reset(); setH(v); }} hint={`Day ${Math.floor(t / 24) + 1}`} />
          <PlayBar c={c} label="Play 14 days" />
          <p className="text-sm" aria-live="polite">{say}</p>
        </div>
        <div className="min-w-0 space-y-3">
          <Trend title={`Pain over 14 days, with treatment from hour ${start} against no treatment`} x={[0, 14]} y={[0, 10]} xTicks={[0, 2, 4, 6, 8, 10, 12, 14]} yTicks={[0, 2, 4, 6, 8, 10]} xLabel="days" yLabel="pain, 0 to 10" now={t / 24} marks={rx === 'none' ? [] : [{ t: start / 24, label: rx === 'anti' ? 'treatment' : 'allopurinol', hue: 262 }]} series={[{ name: 'untreated', pts: line('none'), hue: 220, dash: true, faint: rx !== 'none' }, ...(rx === 'none' ? [] : [{ name: 'with treatment', pts: line(rx), hue: 350 }])]} />
          <Key items={[{ label: 'untreated', hue: 220, dash: true }, { label: 'your plan', hue: 350 }]} />
          <Segmented label="Treatment" value={rx} onChange={setRx} options={[{ v: 'none', l: 'None' }, { v: 'anti', l: 'Colchicine, NSAID or steroid' }, { v: 'allo', l: 'Allopurinol alone' }]} />
          {rx !== 'none' && <Slider label="Started after" value={start} min={1} max={96} unit=" h" onChange={setStart} />}
          <div className="grid grid-cols-3 gap-2"><Stat label="pain now" value={round(p, 1)} tone={p >= 7 ? RED : p >= 4 ? AMBER : GREEN} /><Stat label="hours at pain 4+" value={badHours(rx, start)} /><Stat label="hours saved" value={saved} tone={saved > 30 ? GREEN : undefined} /></div>
          <Verdict tone={rx === 'anti' ? (start <= 24 ? 'ok' : 'warn') : 'info'} title={rx === 'none' ? 'It ends by itself, slowly' : rx === 'allo' ? 'No effect on this attack' : start <= 24 ? 'Early treatment buys the most' : 'Late treatment still helps, less'}>
            {rx === 'none' ? 'Early attacks settle in 7 to 10 days, later ones in up to 3 weeks.' : rx === 'allo' ? 'It lowers urate, not IL-1. In a trial of 51 people it neither eased nor worsened the pain when started in the attack with anti-inflammatory cover.' : 'In the colchicine trial (within 12 hours of the first pain) 38 of 100 had half their pain gone a day later, against 16 of 100 on placebo. Leave people a supply at home.'}
          </Verdict>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 1b. turning the stage ───────────── */
function PolarStage() {
  const q = useQuiz<'msu' | 'cpp'>(3); const [stage, setStage] = useState(0); const [light, setLight] = useState<'plain' | 'polar' | 'red'>('red');
  const kind: 'msu' | 'cpp' = rng(q.seed * 911 + 1)() < 0.5 ? 'msu' : 'cpp'; const s = 20 + q.seed; const L = lead(kind, s, 1, stage);
  return (
    <Frame id="polar-stage" title="Turn the stage, read the color" sub="One crystal on the left drop, a full field beside it. The arrow marks the slow axis of the red plate; it never moves." src={['cr-merck', 'cr-penn']}>
      <div className="grid gap-4 sm:grid-cols-2">
        <CrystalField kind={kind} seed={s} n={1} cells={3} light={light} stage={stage} title={`One crystal, stage turned ${stage} degrees`} />
        <CrystalField kind={kind} seed={s + 40} n={9} light={light} stage={stage} title={`The same drop, another field, stage turned ${stage} degrees`} />
      </div>
      <div className="mt-3 space-y-3">
        <Slider label="Turn the stage" value={stage} min={0} max={180} step={5} unit="°" onChange={setStage} />
        <Segmented label="Light" value={light} onChange={setLight} options={[{ v: 'plain', l: 'Ordinary' }, { v: 'polar', l: 'Crossed polarizers' }, { v: 'red', l: 'With red plate' }]} />
        <p className="text-sm" aria-live="polite">{light === 'red' ? <>The single crystal lies <b>{L.angle}°</b> from the slow axis and looks <b>{colorWord(L.v)}</b>.</> : light === 'polar' ? 'Bright on dark tells you that it bends light, not which way. Put the red plate in for the color.' : 'Ordinary light shows shape and cells only; faint rods are easily missed.'}</p>
        <Guess q={q} ask="Which crystal is it?" right={kind} options={[{ v: 'msu', l: 'Urate (gout)' }, { v: 'cpp', l: 'Calcium pyrophosphate' }]} />
        {q.guess && <Verdict tone={q.guess === kind ? 'ok' : 'warn'} title={`${CRYSTAL[kind].name}: ${CRYSTAL[kind].shape}`}>{kind === 'msu' ? 'Yellow when parallel to the slow axis, blue when across it: negative elongation. Bright and thin.' : 'Blue when parallel to the slow axis, yellow when across it: positive elongation. Short, blunt and weak; many do not light up at all.'} At 45 degrees both fade into the background, so one look at one angle can fool you.</Verdict>}
        <Next onClick={() => { q.next(); setStage(0); }}>New drop</Next>
      </div>
    </Frame>
  );
}

/* ───────────── 1c. pick the drug ───────────── */
const OPTS: { v: Opt; l: string }[] = [{ v: 'full', l: 'Colchicine, usual course' }, { v: 'low', l: 'Colchicine, cut dose' }, { v: 'nsaid', l: 'NSAID, full dose' }, { v: 'pred', l: 'Prednisone by mouth' }, { v: 'shot', l: 'Steroid injection' }, { v: 'il1', l: 'IL-1 blocker' }];
function FlareChoice() {
  const q = useQuiz<Opt>(1); const p = useMemo(() => flarePt(q.seed), [q.seed]); const j = judge(p); const good = q.guess ? j[q.guess].light : null;
  const flags = [p.hf && 'heart failure', p.dm && 'type 2 diabetes', p.ulcer && 'ulcer bleed 2 years ago', p.thin && 'takes apixaban', p.clash !== 'none' && `takes ${p.clash}`, p.recent && 'finished a colchicine course 6 days ago', p.npo && 'nothing by mouth before surgery'].filter(Boolean) as string[];
  return (
    <Frame id="flare-choice" title="Which drug for this flare?" sub="Endless patients. Crystals are proved and infection is judged unlikely. More than one answer can be right." src={['cr-acr', 'cr-colch', 'cr-pred', 'cr-ilaris']}>
      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div className="min-w-0"><JointMap marks={p.marks} title={`Flare in ${p.where}`} /></div>
        <div className="min-w-0 space-y-3">
          <p className="text-sm"><b>{p.age}-year-old {p.sex}</b>, flare in {p.where} since last night.</p>
          <div>
            <div className="flex justify-between text-xs"><span>Kidney function</span><b className="tabular-nums">{p.dialysis ? 'on dialysis' : `eGFR ${p.egfr}`}</b></div>
            <div className="relative mt-1 h-3 overflow-hidden rounded-full bg-muted"><div className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${clamp(p.egfr, 0, 110) / 1.1}%`, background: p.egfr < 30 ? RED : p.egfr < 60 ? AMBER : GREEN }} /><i className="absolute inset-y-0 w-px bg-foreground/60" style={{ left: `${30 / 1.1}%` }} /><i className="absolute inset-y-0 w-px bg-foreground/60" style={{ left: `${60 / 1.1}%` }} /></div>
            <div className="mt-0.5 text-[11px] text-muted-foreground">lines at 30 and 60 mL/min</div>
          </div>
          <div className="flex flex-wrap gap-1.5 text-xs">{flags.length ? flags.map((f) => <span key={f} className="rounded-full border border-amber-500/50 bg-amber-500/10 px-2 py-0.5">{f}</span>) : <span className="text-muted-foreground">No other illness, no other drugs.</span>}</div>
          <div className="flex items-baseline justify-between text-sm"><span className="font-medium">Your choice</span><span className="text-xs text-muted-foreground" aria-live="polite">{q.ok} of {q.n} right</span></div>
          <div className="flex flex-wrap gap-1.5">{OPTS.map((o) => <Chip key={o.v} on={q.guess === o.v} disabled={!!q.guess} tone={q.guess ? (j[o.v].light === 'ok' ? 'right' : j[o.v].light === 'stop' ? 'wrong' : 'soso') : undefined} onClick={() => q.answer(o.v, j[o.v].light === 'ok')}>{o.l}</Chip>)}</div>
        </div>
      </div>
      {q.guess && <div className="mt-3 space-y-2">
        <Verdict tone={good === 'ok' ? 'ok' : good === 'warn' ? 'warn' : 'stop'} title={good === 'ok' ? 'A good choice' : good === 'warn' ? 'Possible, with a price' : 'Not for this person'}>{j[q.guess].why}</Verdict>
        <ul className="space-y-1 text-sm">{OPTS.filter((o) => o.v !== q.guess).map((o) => <li key={o.v}><b style={{ color: j[o.v].light === 'ok' ? wordTone(GREEN) : j[o.v].light === 'stop' ? wordTone(RED) : wordTone(AMBER) }}>{j[o.v].light === 'ok' ? 'Good' : j[o.v].light === 'stop' ? 'No' : 'Maybe'}: {o.l}.</b> {j[o.v].why}</li>)}</ul>
        <p className="text-sm text-muted-foreground">For all of them: ice, keep any urate drug going, and plan the talk on <Go id="gout-urate">urate lowering</Go>.</p>
      </div>}
      <div className="mt-3"><Next onClick={q.next} /></div>
    </Frame>
  );
}

/* ───────────── 1d. two scores ───────────── */
const Bar = ({ rows, max, cut, total, unit }: { rows: [string, number][]; max: number; cut: number; total: number; unit: string }) => {
  let x = 0; const pos = rows.filter((r) => r[1] > 0), neg = rows.filter((r) => r[1] < 0);
  return (
    <div>
      <div className="relative h-7 overflow-hidden rounded-lg bg-muted">
        {pos.map((r, i) => { const left = (x / max) * 100, w = (r[1] / max) * 100; x += r[1]; return <span key={r[0]} title={`${r[0]} ${r[1]}`} className="absolute inset-y-0 border-r border-background text-center text-[11px] font-bold leading-7 text-white" style={{ left: `${left}%`, width: `${w}%`, background: `hsl(${(46 + i * 47) % 360} 55% 42%)` }}>{r[1]}</span>; })}
        <i className="absolute inset-y-0 w-0.5 bg-foreground" style={{ left: `${clamp((cut / max) * 100, 0, 99.5)}%` }} />
      </div>
      <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-xs">{pos.map((r, i) => <span key={r[0]} className="inline-flex items-center gap-1"><i className="h-2.5 w-2.5 rounded-sm" style={{ background: `hsl(${(46 + i * 47) % 360} 55% 42%)` }} />{r[0]} {r[1]}</span>)}{neg.map((r) => <span key={r[0]} style={{ color: wordTone(RED) }}>{r[0]} {r[1]}</span>)}</div>
      <div className="mt-1 text-sm">Total <b className="tabular-nums">{total}</b>, black line at {unit}</div>
    </div>
  );
};
function GoutPoints() {
  const [g, setG] = useState<GP>(GOUT0); const set = (x: Partial<GP>) => setG((v) => ({ ...v, ...x })); const a = score2015(g), s = score7(g), b = band7(s); const yes = a.proved || a.total >= 8;
  return (
    <Frame id="gout-points" title="Gout without a needle: two scores, one patient" sub="Tap every joint that has ever had an attack. The first score is for the clinic, the second for research studies." src={['cr-rule', 'cr-crit']}>
      <Presets<Partial<GP>> onPick={(v) => setG({ ...GOUT0, ...v })} items={[
        { l: 'Man, classic toe', v: {} }, { l: 'Woman, 78, wrist', v: { marks: one(['wrist'], 'l'), typical: 0, urate: 6.6, male: false, before: false, heart: true, walk: false } },
        { l: 'Hot knee, first time', v: { marks: one(['knee'], 'r'), typical: 0, urate: 5.1, before: false, red: false } }, { l: 'Tophi for years', v: { marks: { ...one(['mtp1', 'midfoot'], 'r'), ...one(['mtp1'], 'l') }, tophus: true, urate: 10.4, erosion: true, image: true, heart: true } }]} />
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="min-w-0 space-y-2">
          <JointMap marks={g.marks} title="Joints that have had an attack" onPick={(id) => { const m = { ...g.marks }; if (m[id]) delete m[id]; else m[id] = 'both'; set({ marks: m }); }} />
          <Slider label="Highest urate off treatment" value={g.urate} min={3} max={13} step={0.1} unit=" mg/dL" onChange={(v) => set({ urate: v })} hint={`${umol(g.urate)} micromol/L`} />
          <div className="grid grid-cols-2 gap-2"><Toggle label="Red joint" on={g.red} onChange={(v) => set({ red: v })} /><Toggle label="Cannot bear touch" on={g.touch} onChange={(v) => set({ touch: v })} /><Toggle label="Cannot walk or use it" on={g.walk} onChange={(v) => set({ walk: v })} /><Toggle label="Peak within a day" on={g.fast} onChange={(v) => set({ fast: v })} /><Toggle label="Man" on={g.male} onChange={(v) => set({ male: v })} /><Toggle label="Earlier attack" on={g.before} onChange={(v) => set({ before: v })} /><Toggle label="High pressure or heart disease" on={g.heart} onChange={(v) => set({ heart: v })} /><Toggle label="Tophus" on={g.tophus} onChange={(v) => set({ tophus: v })} /><Toggle label="Urate on ultrasound or DECT" on={g.image} onChange={(v) => set({ image: v })} /><Toggle label="Gout erosion on film" on={g.erosion} onChange={(v) => set({ erosion: v })} /></div>
          <Segmented label="Typical episodes (fast peak, over in 14 days, clear gap)" value={String(g.typical)} onChange={(v) => set({ typical: Number(v) as 0 | 1 | 2 })} options={[{ v: '0', l: 'None' }, { v: '1', l: 'One' }, { v: '2', l: 'Repeated' }]} />
          <Segmented label="Joint fluid" value={g.fluid} onChange={(v) => set({ fluid: v })} options={[{ v: 'none', l: 'Not done' }, { v: 'neg', l: 'No urate crystals' }, { v: 'pos', l: 'Urate crystals' }]} />
        </div>
        <div className="min-w-0 space-y-4">
          <div><h4 className="mb-1 font-semibold">For the clinic: seven items (0 to 13)</h4>
            <Bar rows={[['Man', g.male ? 2 : 0], ['Earlier attack', g.before ? 2 : 0], ['Within a day', g.fast ? 0.5 : 0], ['Red', g.red ? 1 : 0], ['Big toe base', Object.keys(g.marks).some((i) => i.startsWith('mtp1-')) ? 2.5 : 0], ['Pressure or heart', g.heart ? 1.5 : 0], ['Urate over 5.88', g.urate > 5.88 ? 3.5 : 0]]} max={13} cut={8} total={s} unit="8" />
            <Verdict tone={g.fluid === 'pos' || s >= 8 ? 'ok' : s <= 4 ? 'stop' : 'warn'} title={g.fluid === 'pos' ? 'Crystals seen: gout is proved, no score needed' : `About ${b.pct}% had gout at this score`}>{g.fluid === 'pos' ? 'Culture the fluid as well if infection is possible.' : `${b.of} people in the validation study. ${b.word === 'high' ? 'Treat as gout; tap if anything does not fit.' : b.word === 'middle' ? 'The score cannot decide. Tap the joint or image it.' : 'Look for infection, CPP crystals, injury or another arthritis.'}`}</Verdict></div>
          <div><h4 className="mb-1 font-semibold">For studies: 2015 criteria (up to 23)</h4>
            <Bar rows={a.rows} max={23} cut={8} total={a.total} unit="8" />
            <Verdict tone={yes ? 'ok' : 'info'} title={a.proved ? 'Classified by crystals alone' : yes ? 'Classified as gout' : 'Not classified'}>In the test group these criteria found 92 of 100 people with gout and wrongly took in 11 of 100 without. They sort people for studies; a person below 8 can still have gout.</Verdict></div>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 2a. the tank ───────────── */
const TANK0: Tank & { load: number } = { diet: 'usual', egfr: 80, keeper: true, thiazide: false, losartan: false, allo: 0, proben: false, load: 40 };
function TankArt({ su, load, f, title }: { su: number; load: number; f: ReturnType<typeof flows>; title: string }) {
  const top = 46, bot = 206; const y = (v: number) => bot - (clamp(v, 0, 14) / 14) * (bot - top); const R = rng(5); const needles = Array.from({ length: 60 }, (_, i) => ({ x: 118 + R() * 124, y: bot - 5 - R() * (6 + i * 0.55), a: R() * 180 })); const n = Math.round(load * 0.6); const w = (mg: number) => Math.max(1.5, mg / 22);
  return (
    <svg viewBox="0 0 360 250" className="h-auto w-full" role="img" aria-label={title}>
      <title>{title}</title>
      <g className="text-foreground" fontSize={11} fill="currentColor">
        <path d={`M140,4V${y(su)}`} stroke="hsl(24 80% 55%)" strokeWidth={w(f.made)} opacity={0.75} fill="none" /><path d={`M212,4V${y(su)}`} stroke="hsl(120 40% 45%)" strokeWidth={w(f.food)} opacity={0.75} fill="none" />
        <text x={122} y={16} textAnchor="end">body makes</text><text x={122} y={30} textAnchor="end" fontWeight={700}>{Math.round(f.made)} mg/day</text><text x={232} y={16}>from food</text><text x={232} y={30} fontWeight={700}>{Math.round(f.food)} mg/day</text>
        <rect x={110} y={y(su)} width={140} height={bot - y(su)} fill={su > SAT ? 'hsl(38 85% 55%)' : 'hsl(200 70% 58%)'} opacity={0.5} />
        <path d={`M110,${top - 6}V${bot}H250V${top - 6}`} fill="none" stroke="currentColor" strokeOpacity={0.6} strokeWidth={2.5} />
        <g stroke={GOLD} strokeWidth={2} strokeLinecap="round">{needles.slice(0, n).map((q, i) => <line key={i} x1={q.x - 7} x2={q.x + 7} y1={q.y} y2={q.y} transform={`rotate(${q.a.toFixed(0)} ${q.x.toFixed(1)} ${q.y.toFixed(1)})`} />)}</g>
        <path d={`M104,${y(6.8)}H256`} stroke={RED} strokeWidth={1.8} strokeDasharray="5 3" /><text x={100} y={y(6.8) - 1} textAnchor="end" fill={wordTone(RED)}>6.8 crystals</text>
        <path d={`M104,${y(6)}H256`} stroke={GREEN} strokeWidth={1.8} strokeDasharray="2 3" /><text x={100} y={y(6) + 12} textAnchor="end" fill={wordTone(GREEN)}>6 target</text>
        <text x={180} y={Math.max(top + 14, y(su) + 16)} textAnchor="middle" fontWeight={700} fontSize={14}>{round(su, 1)} mg/dL</text>
        <path d="M250,176H300" stroke={BLUE} strokeWidth={w(f.kidney)} opacity={0.75} fill="none" /><text x={304} y={172}>kidney</text><text x={304} y={186} fontWeight={700}>{Math.round(f.kidney)} mg</text>
        <path d="M250,200Q276,200 276,238" stroke="hsl(330 45% 52%)" strokeWidth={w(f.gut)} opacity={0.75} fill="none" /><text x={294} y={236}>gut <tspan fontWeight={700}>{Math.round(f.gut)} mg</tspan></text>
        <text x={100} y={222} textAnchor="end">crystal load {Math.round(load)}</text>
      </g>
    </svg>
  );
}
function UrateBath() {
  const [k, setK] = useState(TANK0); const set = (x: Partial<typeof TANK0>) => { setK((v) => ({ ...v, ...x })); }; const c = useClock({ rate: 4, max: 36 }); const [m, setM] = useState(0);
  const base = flows({ ...TANK0, egfr: k.egfr, keeper: k.keeper }).su; const f = flows(k); const t = c.running || c.t > 0 ? round(c.t, 1) : m;
  const run = useMemo(() => { const pts: [number, number][] = [], ld: [number, number][] = []; let L = k.load; for (let i = 0; i <= 144; i++) { const x = i / 4; const su = settle(base, f.su, x); if (i) L = loadAfter(L, su, 0.25); pts.push([x, round(su, 2)]); ld.push([x, round(L / 10, 2)]); } return { pts, ld }; }, [k.load, base, f.su]);
  const i = clamp(Math.round(t * 4), 0, 144); const su = run.pts[i][1], load = run.ld[i][1] * 10; const gone = run.ld.find((p) => p[1] <= 0)?.[0];
  return (
    <Frame id="urate-bath" title="The urate tank" sub="Two pipes in, two pipes out. Change the pipes, then let 36 months run. A model with round numbers from physiology; the drug effect is set to the dose-climbing trial." src={['cr-urate', 'cr-climb', 'cr-melt2']}>
      <Presets<Partial<typeof TANK0>> onPick={(v) => { c.reset(); setM(0); setK({ ...TANK0, ...v }); }} items={[{ l: 'Usual gout', v: {} }, { l: 'Diet alone', v: { diet: 'dash' } }, { l: 'Allopurinol 300', v: { allo: 300 } }, { l: 'Weak kidneys, diuretic', v: { egfr: 35, thiazide: true, allo: 100, load: 60 } }, { l: 'No gout', v: { keeper: false, load: 0 } }]} />
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <TankArt su={su} load={load} f={f} title={`Urate tank at month ${t}: ${round(su, 1)} mg/dL, crystal load ${Math.round(load)}`} />
          <Slider label="Month" value={t} min={0} max={36} step={0.5} onChange={(v) => { c.reset(); setM(v); }} /><PlayBar c={c} label="Run 36 months" />
        </div>
        <div className="min-w-0 space-y-3">
          <Slider label="Allopurinol" value={k.allo} min={0} max={800} step={50} unit=" mg/day" onChange={(v) => set({ allo: v })} />
          <Slider label="Kidney function (eGFR)" value={k.egfr} min={15} max={110} step={5} onChange={(v) => set({ egfr: v })} />
          <Segmented label="Food" value={k.diet} onChange={(v: Diet) => set({ diet: v })} options={[{ v: 'heavy', l: 'Heavy in meat and beer' }, { v: 'usual', l: 'Usual' }, { v: 'dash', l: 'DASH pattern' }]} />
          <div className="grid grid-cols-2 gap-2"><Toggle label="Kidney keeps urate" on={k.keeper} onChange={(v) => set({ keeper: v })} hint="as in most gout" /><Toggle label="Thiazide" on={k.thiazide} onChange={(v) => set({ thiazide: v })} /><Toggle label="Losartan" on={k.losartan} onChange={(v) => set({ losartan: v })} /><Toggle label="Probenecid" on={k.proben} onChange={(v) => set({ proben: v })} /></div>
          <Trend h={200} title="Urate and crystal load over 36 months" x={[0, 36]} y={[0, 12]} xTicks={[0, 6, 12, 18, 24, 30, 36]} yTicks={[0, 3, 6, 9, 12]} xLabel="months" yLabel="mg/dL; crystal load in tens" now={t} band={{ lo: 0, hi: 6, label: 'under 6' }} series={[{ name: 'urate', pts: run.pts, hue: 34 }, { name: 'crystals', pts: run.ld, hue: 350, dash: true }]} />
          <Key items={[{ label: 'urate', hue: 34 }, { label: 'crystal load', hue: 350, dash: true }]} />
          <Verdict tone={f.su < 6 ? 'ok' : f.su < SAT ? 'warn' : 'stop'} title={`Settles at ${round(f.su, 1)} mg/dL (${umol(f.su)} micromol/L)`}>{f.su < 6 ? (gone !== undefined && k.load > 0 ? `Crystals are gone after about ${Math.round(gone)} months. Stop the drug then and the level climbs back above the red line within weeks.` : k.load > 0 ? 'Crystals melt, but not all within 36 months. Lower is faster.' : 'Nothing to melt and nothing forms.') : f.su < SAT ? 'Between 6 and 6.8 the crystals barely move. The target is lower to leave a margin.' : 'Above the red line the pile grows, with or without pain.'}{k.proben && k.egfr < 40 ? ' Probenecid does little at this kidney function.' : ''}</Verdict>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 2b. climb to target ───────────── */
const CP2 = [{ l: 'Sam, 52, eGFR 85', base: 9.6, egfr: 85 }, { l: 'Dolores, 69, eGFR 34', base: 10.2, egfr: 34 }, { l: 'Ivan, 60, eGFR 22', base: 11, egfr: 22 }];
function UrateClimb() {
  const [who, setWho] = useState(0); const p = CP2[who]; const [mg, setMg] = useState(100); const [cover, setCover] = useState(true); const [plan, setPlan] = useState<Visit[]>([]); const out = climb(who + 3, p.base, p.egfr, plan); const last = out[out.length - 1]; const label = startDose(p.egfr); const step = p.egfr > 60 ? 100 : 50;
  const reset = (w: number) => { setWho(w); setPlan([]); setMg(CP2[w].egfr > 60 ? 100 : 50); setCover(true); }; const flares = out.reduce((a, v) => a + v.flares, 0); const first = plan[0]?.mg ?? mg; const high = first > startCap(p.egfr); const jump = plan.some((v, i) => i > 0 && v.mg - plan[i - 1].mg > step); const done = plan.length >= 12;
  const visit = () => { if (!done) setPlan((v) => [...v, { mg, cover }]); };
  const same = plan.length >= 3 && last.su >= 6 && plan.slice(-3).every((v) => v.mg === last.mg);
  return (
    <Frame id="urate-climb" title="Climb to under 6: twelve monthly visits" sub="Pick the dose and the cover for the next month, then see the level and the flares. A model: flare rates come from the colchicine cover trial (0.61 a month without, 0.35 with)." src={['cr-allo', 'cr-acr', 'cr-start', 'cr-cover', 'cr-climb']}>
      <div className="mb-3 flex flex-wrap gap-1.5">{CP2.map((x, i) => <Chip key={x.l} on={i === who} onClick={() => reset(i)}>{x.l}</Chip>)}</div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <Slider label="Allopurinol for the next month" value={mg} min={0} max={800} step={50} unit=" mg/day" onChange={setMg} hint={`Label start at eGFR ${p.egfr}: ${label.text}. Step here: ${step} mg.`} />
          <Toggle label="Colchicine cover" on={cover} onChange={setCover} hint={p.egfr < 30 ? '0.3 mg a day at this kidney function' : '0.6 mg a day'} />
          <div className="flex flex-wrap gap-2"><Button onClick={visit} disabled={done}>{done ? 'Year complete' : plan.length ? `Go to month ${plan.length + 1}` : 'Start treatment'}</Button><Button variant="outline" onClick={() => reset(who)}><RotateCcw className="h-4 w-4" /> Start over</Button></div>
          <div className="grid grid-cols-3 gap-2"><Stat label="urate now" value={last ? last.su : p.base} tone={(last ? last.su : p.base) < 6 ? GREEN : RED} /><Stat label="flares so far" value={flares} /><Stat label="month" value={plan.length} /></div>
        </div>
        <div className="min-w-0 space-y-2">
          <Trend title="Urate at each visit" x={[0, 12]} y={[2, 12]} xTicks={[0, 2, 4, 6, 8, 10, 12]} yTicks={[2, 4, 6, 8, 10, 12]} xLabel="month" yLabel="urate, mg/dL" band={{ lo: 2, hi: 6, label: 'target' }} series={[{ name: 'urate', pts: [[0, p.base], ...out.map((v) => [v.month, v.su] as [number, number])], hue: 34, dots: true }]} />
          <div className="flex h-16 items-end gap-1" role="img" aria-label="Dose and flares at each visit">{Array.from({ length: 12 }, (_, i) => out[i]).map((v, i) => <div key={i} className="flex min-w-0 flex-1 flex-col items-center justify-end text-[10px] leading-tight"><span style={{ color: wordTone(RED) }}>{v ? '●'.repeat(v.flares) : ''}</span><span className="w-full rounded-t" style={{ height: v ? 4 + v.mg / 20 : 1, background: v ? (v.cover ? BLUE : 'hsl(220 10% 60%)') : 'hsl(220 10% 60% / .3)' }} /><span className="text-muted-foreground">{v ? v.mg : ''}</span></div>)}</div>
          <p className="text-xs text-muted-foreground">Bars: dose in mg (blue with cover, gray without). Red dots: flares in that month.</p>
        </div>
      </div>
      <div className="mt-3 space-y-2">
        {high && <Verdict tone="stop" title={`${first} mg is too much for a first dose here`}>A first dose above about 1.5 mg per mL/min of eGFR ({Math.round(startCap(p.egfr))} mg for this person) went with far more severe skin and organ reactions. Low start, then climb.</Verdict>}
        {jump && <Verdict tone="warn" title="That step was bigger than planned">Go up {step} mg at a time at this kidney function, and check the level each time.</Verdict>}
        {last && last.su < 6 && <Verdict tone="ok" title={`On target at ${last.mg} mg`}>{last.month < 6 ? 'Keep the dose. Hold the cover until month 3 to 6, and longer if flares go on.' : 'Keep the dose for life. Check urate every 6 to 12 months.'}{!last.cover && last.flares > 0 ? ' Flares often return for a while when cover stops: warn about it.' : ''}</Verdict>}
        {same && <Verdict tone="warn" title="Stuck above the target">Three months on the same dose with urate over 6 is the most common failure in gout care. Climb, also with weak kidneys; the limit is 800 mg.</Verdict>}
        {!plan.length && !high && <Verdict tone="info" title="Before the first tablet">Ask about ancestry and test HLA-B*58:01 where it is common, check for azathioprine, and warn: flares often come first, relief later.</Verdict>}
      </div>
    </Frame>
  );
}

/* ───────────── 2c. melting ───────────── */
function TophusMelt() {
  const [mm, setMm] = useState(18); const [su, setSu] = useState(5); const [m, setM] = useState(6); const total = meltMonths(mm, su); const now = Math.max(0, mm - meltSpeed(su) * m); const K = 3.2;
  return (
    <Frame id="tophus-melt" title="How long until the lump is gone?" sub="A straight-line model through a 63-patient study: fastest shrinkage 1.53 mm a month, average 21 months to vanish." src={['cr-melt', 'cr-melt2']}>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="min-w-0">
          <svg viewBox="0 0 340 190" className="h-auto w-full" role="img" aria-label={`Tophus on a finger, ${round(now, 1)} mm after ${m} months`}>
            <title>{`Tophus on a finger, ${round(now, 1)} mm after ${m} months`}</title>
            <path d="M0,96Q90,86 150,92Q190,82 236,92Q292,96 318,112Q330,128 316,142Q280,156 230,152Q180,160 150,152Q80,158 0,152Z" fill="hsl(24 45% 72%)" stroke="hsl(20 35% 50%)" strokeWidth={1.5} />
            <path d="M286,104Q312,108 318,120" fill="none" stroke="hsl(20 30% 92%)" strokeWidth={6} strokeLinecap="round" />
            <path d="M0,116H142Q152,112 152,124Q152,136 142,132H0ZM162,124Q162,112 172,115H222Q232,113 232,124Q232,135 222,133H172Q162,136 162,124ZM242,124Q242,115 252,117H290Q300,120 290,130H252Q242,133 242,124Z" fill="hsl(42 45% 88%)" stroke="hsl(38 30% 60%)" />
            <circle cx={158} cy={96 - (mm * K) / 5} r={(mm * K) / 2} fill="none" stroke="currentColor" strokeDasharray="4 3" strokeOpacity={0.6} />
            <circle cx={158} cy={96 - (now * K) / 5} r={Math.max(0.1, (now * K) / 2)} fill="hsl(48 70% 88%)" stroke="hsl(44 50% 55%)" strokeWidth={1.5} />
            <g className="text-foreground" fontSize={11} fill="currentColor"><path d="M236,176H268" stroke="currentColor" strokeWidth={2} /><text x={274} y={180}>10 mm</text><text x={8} y={16}>dashed: size at the start</text></g>
          </svg>
          <Slider label="Months of treatment" value={m} min={0} max={48} onChange={setM} />
        </div>
        <div className="min-w-0 space-y-3">
          <Slider label="Tophus across" value={mm} min={4} max={40} unit=" mm" onChange={setMm} />
          <Slider label="Urate on treatment" value={su} min={2} max={8} step={0.1} unit=" mg/dL" onChange={setSu} />
          <div className="grid grid-cols-2 gap-2"><Stat label={`size after ${m} months`} value={`${round(now, 1)} mm`} /><Stat label="gone after" value={total > 400 ? 'never' : `${Math.round(total)} mo`} tone={total > 400 ? RED : total <= 24 ? GREEN : AMBER} /></div>
          <div className="space-y-1.5" role="img" aria-label="Months to vanish at four urate levels">{[3.5, 4.5, 5.5, 6.5].map((s) => { const t = meltMonths(mm, s); return <div key={s} className="flex items-center gap-2 text-xs"><span className="w-20 shrink-0">at {s} mg/dL</span><span className="h-3 rounded" style={{ width: `${clamp(t / 1.6, 2, 62)}%`, background: s < 5 ? GREEN : s < 6 ? AMBER : RED }} /><span className="tabular-nums">{t > 100 ? 'over 8 years' : `${Math.round(t)} mo`}</span></div>; })}</div>
        </div>
      </div>
      <div className="mt-3"><Verdict tone={su >= SAT ? 'stop' : su >= 6 ? 'warn' : 'ok'} title={su >= SAT ? 'At this level it grows' : su >= 6 ? 'Hardly moving' : su < 5 ? 'The faster lane' : 'It melts, slowly'}>{su >= SAT ? 'Above 6.8 mg/dL urate is still being laid down.' : su >= 6 ? 'Just under saturation the pull to dissolve is tiny. This is why the target is 6 and not 6.8.' : 'With a visible tophus NICE and EULAR aim under 5 mg/dL until it is gone, then under 6 for life. Skin over it can break as it softens: keep it clean and covered.'}</Verdict></div>
    </Frame>
  );
}

/* ───────────── 2d. the size of a change ───────────── */
const SIZE = [
  { id: 'dash', l: 'DASH diet for 30 days, everyone in the trial', v: 0.35, src: 'mean 0.35 mg/dL (95% CI 0.05 to 0.65)', hue: 130 },
  { id: 'dash7', l: 'DASH diet, people with urate of 7 or more', v: 1.29, src: '1.29 mg/dL, but only 8 people (0.08 to 2.50)', hue: 130 },
  { id: 'home', l: 'DASH foods brought to the home for 8 weeks', v: 0.01, src: '0.01 mg/dL: no change', hue: 130 },
  { id: 'three', l: 'First 3 days of allopurinol in a flare trial', v: 1.9, src: 'from 7.8 to 5.9 mg/dL', hue: 212 },
  { id: 'more', l: 'Climbing the dose in people already on about 270 mg', v: 1.5, src: 'a further 1.5 mg/dL in a year', hue: 212 },
  { id: 'peg', l: 'Pegloticase, in people who respond', v: 9.8, src: 'about 0.5 mg/dL at the end against 10.3 on placebo', hue: 280 },
];
function DietSize() {
  const [i, setI] = useState(0); const [g, setG] = useState(2); const [open, setOpen] = useState<string[]>([]); const it = SIZE[i]; const seen = open.includes(it.id); const all = open.length === SIZE.length;
  return (
    <Frame id="diet-size" title="Guess the size: food against drugs" sub="Set your guess for the fall in urate, then uncover the trial result. Bars share one scale." src={['cr-dash', 'cr-dash2', 'cr-taylor', 'cr-climb', 'cr-melt2', 'cr-diet']}>
      <div className="space-y-2">{SIZE.map((s, k) => { const o = open.includes(s.id); return (
        <button key={s.id} type="button" onClick={() => setI(k)} aria-pressed={k === i} className={cn('block w-full rounded-xl border px-3 py-2 text-left', k === i && 'border-primary bg-primary/5')}>
          <span className="flex justify-between gap-2 text-sm"><span>{s.l}</span><b className="shrink-0 tabular-nums">{o ? `-${s.v}` : '?'}</b></span>
          <span className="mt-1 block h-3 overflow-hidden rounded bg-muted">{o && <span className="block h-full rounded" style={{ width: `${Math.max(0.6, s.v * 10)}%`, background: `hsl(${s.hue} 60% 45%)` }} />}</span>
          {o && <span className="text-xs text-muted-foreground">{s.src}</span>}
        </button>); })}</div>
      <div className="mt-3 space-y-3">
        <Slider label="Your guess for the marked row" value={g} min={0} max={10} step={0.1} unit=" mg/dL" onChange={setG} />
        <div className="flex flex-wrap gap-2"><Button onClick={() => { if (!seen) setOpen((o) => [...o, it.id]); }} disabled={seen}>Uncover</Button><Button variant="outline" onClick={() => setI((i + 1) % SIZE.length)}>Next row</Button><Button variant="outline" onClick={() => setOpen([])}><RotateCcw className="h-4 w-4" /> Cover all</Button></div>
        {seen && <Verdict tone={Math.abs(g - it.v) <= 0.5 ? 'ok' : 'info'} title={`You said ${g}, the trial found ${it.v}`}>{Math.abs(g - it.v) <= 0.5 ? 'Close.' : g > it.v ? 'Smaller than you thought.' : 'Bigger than you thought.'}</Verdict>}
        {all && <div className="space-y-2"><p className="text-sm">Why food does so little: the spread of urate between people, as 1,000 dots.</p><Crowd n={1000} title="Share of urate differences explained by common genes and by diet" groups={[{ count: 239, label: 'explained by common gene variants', hue: 280 }, { count: 3, label: 'explained by a whole diet score (at most)', hue: 130 }]} /><p className="text-sm">Good food helps the heart, weight and kidneys. It is not a treatment for gout, and gout is not a punishment for dinner.</p></div>}
      </div>
    </Frame>
  );
}

/* ───────────── 2e. HLA-B*58:01 ───────────── */
function B5801() {
  const [a, setA] = useState<(typeof ANC)[number]['id']>('asian'); const [sh, setSh] = useState(90); const x = ANC.find((q) => q.id === a) ?? ANC[0]; const s = screen(x.carry, x.risk, sh / 100);
  return (
    <Frame id="b5801" title="One allele, very different odds" sub="How many people carry HLA-B*58:01, how often a severe reaction follows, and how many tests prevent one." src={['cr-b58us', 'cr-b58tw', 'cr-b58han', 'cr-acr', 'cr-allo']}>
      <Segmented label="Ancestry group in the source study" value={a} onChange={setA} options={ANC.map((q) => ({ v: q.id, l: q.name }))} />
      <div className="mt-3 grid gap-4 lg:grid-cols-2">
        <div className="min-w-0"><Crowd n={1000} title={`Carriers of the allele among 1,000 people: ${round(x.carry * 1000)}`} groups={[{ count: x.carry * 1000, label: 'of 1,000 carry the allele', hue: 34 }]} /></div>
        <div className="min-w-0 space-y-3">
          <div className="grid grid-cols-2 gap-2"><Stat label="severe reactions per 10,000 who start" value={round(x.risk * 10000, 1)} tone={RED} /><Stat label="tests to prevent one" value={Math.round(s.nns).toLocaleString('en-US')} /><Stat label="risk if positive" value={`1 in ${Math.round(1 / Math.max(1e-9, s.inCarrier)).toLocaleString('en-US')}`} /><Stat label="sent to another drug per case prevented" value={Math.round(s.barred)} /></div>
          <Slider label="Share of reactions that happen in carriers" value={sh} min={50} max={100} step={5} unit="%" onChange={setSh} hint="51 of 51 Han Chinese patients; lower in people of European ancestry" />
          <Verdict tone={x.id === 'white' ? 'info' : 'warn'} title={x.id === 'white' ? 'Not tested as a routine' : 'Test before the first tablet'}>{x.id === 'white' ? 'Thousands of tests for one case. Protection here is the low start and stopping at the first rash.' : 'The ACR names people of Southeast Asian ancestry (Han Chinese, Korean, Thai) and Black Americans; the label adds Native Hawaiian and Pacific Islander. Positive: choose another drug. Negative: still start low and still stop for a rash.'}{x.id === 'taiwan' ? ' In the national study 2,339 negative people took allopurinol: no severe reaction, 7 expected.' : ''}</Verdict>
        </div>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Ancestry stands in for genes only roughly. Ask, do not guess from looks.</p>
    </Frame>
  );
}

/* ───────────── 3a. find the calcium ───────────── */
const FILM = '#0d1218', BONE = '#cfd6da', EDGE = '#f4f7f8', SOFT = '#38424d';
const Zone = ({ x, y, rx, ry, name, on, onPick }: { x: number; y: number; rx: number; ry: number; name: string; on: boolean; onPick: () => void }) => <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="transparent" stroke={on ? '#ffd166' : 'none'} strokeWidth={2} strokeDasharray="5 3" role="button" tabIndex={0} aria-label={name} className="cursor-pointer outline-none focus-visible:stroke-amber-300" onClick={onPick} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick(); } }} />;
function KneeFilm({ calc, spur, onPick, ring }: { calc?: string; spur: boolean; onPick: (id: string) => void; ring?: string }) {
  const line = { fill: 'none', stroke: '#ffffff', strokeWidth: 3, strokeDasharray: '6 2.5', strokeLinecap: 'round' as const };
  return (
    <svg viewBox="0 0 260 260" className="mx-auto h-auto w-full max-w-[320px] rounded-xl" role="group" aria-label="Schematic knee film, front view">
      <title>Schematic knee film, front view</title>
      <rect width={260} height={260} rx={8} fill={FILM} /><path d="M66,0Q40,130 72,260H192Q222,130 196,0Z" fill={SOFT} opacity={0.8} />
      <g fill={BONE} stroke={EDGE} strokeWidth={1.6}>
        <path d="M98,0Q98,62 64,84Q56,112 80,121Q108,126 118,108Q130,96 142,108Q152,126 182,121Q206,112 196,84Q164,62 162,0Z" />
        <path d="M66,146Q62,160 88,176Q104,200 104,260H160Q160,200 172,176Q200,160 194,146Q160,138 138,142L130,132L122,142Q98,138 66,146Z" />
        <path d="M186,168Q200,164 202,178Q198,200 198,260H184Q184,200 182,182Z" />
        {spur && <><path d="M64,148l-13,-5l9,12Z" /><path d="M196,148l13,-5l-9,12Z" /><path d="M64,112l-12,8l14,2Z" /></>}
      </g>
      <circle cx={130} cy={72} r={24} fill={BONE} opacity={0.35} stroke={EDGE} strokeOpacity={0.5} />
      {(calc === 'left' || calc === 'both') && <path d="M70,133Q88,131 108,134" {...line} />}{(calc === 'right' || calc === 'both') && <path d="M152,134Q174,131 192,133" {...line} />}
      <g fill="#e2e8f0" fontSize={11} stroke="#0b1220" strokeWidth={3} paintOrder="stroke"><text x={8} y={16}>right knee</text><text x={252} y={250} textAnchor="end">outer side: small bone</text></g>
      <Zone x={86} y={133} rx={27} ry={15} name="joint space, viewer left" on={ring === 'left'} onPick={() => onPick('left')} /><Zone x={174} y={133} rx={27} ry={15} name="joint space, viewer right" on={ring === 'right'} onPick={() => onPick('right')} /><Zone x={130} y={70} rx={28} ry={26} name="kneecap" on={ring === 'cap'} onPick={() => onPick('cap')} />
    </svg>
  );
}
function PubisFilm({ calc, onPick, ring }: { calc: boolean; onPick: (id: string) => void; ring?: string }) {
  return (
    <svg viewBox="0 0 300 220" className="mx-auto h-auto w-full max-w-[340px] rounded-xl" role="group" aria-label="Schematic film of the pubic joint">
      <title>Schematic film of the pubic joint</title>
      <rect width={300} height={220} rx={8} fill={FILM} /><path d="M0,30Q150,0 300,30V200Q150,220 0,200Z" fill={SOFT} opacity={0.8} />
      <g fill={BONE} stroke={EDGE} strokeWidth={1.6}>{[1, -1].map((s) => <path key={s} transform={`translate(150 0) scale(${s} 1)`} d="M7,72Q10,62 26,62Q70,58 142,34L150,64Q92,84 58,96Q96,130 112,196L88,204Q66,140 30,124Q10,118 7,106Z" />)}</g>
      {calc && <path d="M150,66V112" stroke="#ffffff" strokeWidth={3} strokeDasharray="6 2.5" strokeLinecap="round" />}
      <Zone x={150} y={90} rx={17} ry={34} name="pubic joint" on={ring === 'mid'} onPick={() => onPick('mid')} /><Zone x={58} y={62} rx={34} ry={24} name="upper branch, viewer left" on={ring === 'l'} onPick={() => onPick('l')} /><Zone x={242} y={62} rx={34} ry={24} name="upper branch, viewer right" on={ring === 'r'} onPick={() => onPick('r')} />
    </svg>
  );
}
function filmOf(seed: number) {
  const R = rng(seed * 2237 + 9); const view = (['knee', 'hand', 'pubis'] as const)[seed % 3]; const has = R() < 0.68; const age = Math.round(58 + R() * 30); const hook = view === 'hand' && R() < 0.5; const spur = R() < 0.5; const side = R() < 0.35 ? 'both' : R() < 0.5 ? 'left' : 'right';
  const right: string[] = !has ? ['none'] : view === 'hand' ? ['wrist'] : view === 'pubis' ? ['mid'] : side === 'both' ? ['left', 'right'] : [side];
  const hand: HandState = { wrist: { calc: has ? 1 : 0, narrow: has ? 0.35 : 0 }, ...(hook ? { mcp2: { spur: 0.9, narrow: 0.8 }, mcp3: { spur: 0.8, narrow: 0.7 } } : { dip2: { spur: spur ? 0.8 : 0, narrow: spur ? 0.8 : 0 }, dip3: { spur: spur ? 0.6 : 0, narrow: spur ? 0.7 : 0 } }) };
  return { view, has, age, hook, spur, side, right, hand };
}
function CppdFilm() {
  const q = useQuiz<string>(3); const f = filmOf(q.seed); const pick = (id: string) => q.answer(id, f.right.includes(id)); const ok = !!q.guess && f.right.includes(q.guess); const ring = q.guess && f.has ? f.right[0] : undefined;
  const where = f.view === 'knee' ? 'the menisci and the cartilage, as a thin line that floats in the joint space' : f.view === 'hand' ? 'the triangular cartilage, just beyond the end of the ulna' : 'the cartilage disc of the pubic joint, as one vertical line';
  return (
    <Frame id="cppd-film" title="Find the calcium line" sub="Tap the place on the film, or say that there is none. Films are schematic." src={['cr-cprev', 'cr-cpcrit', 'cr-image']}>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="min-w-0">{f.view === 'knee' ? <KneeFilm calc={f.has ? f.side : undefined} spur={f.spur} onPick={pick} ring={ring} /> : f.view === 'pubis' ? <PubisFilm calc={f.has} onPick={pick} ring={ring} /> : <HandFilm state={f.hand} title="Schematic hand film" onPick={pick} ring={ring ? [ring] : []} />}</div>
        <div className="min-w-0 space-y-3">
          <p className="text-sm"><b>{f.age} years old.</b> {f.view === 'knee' ? 'Film of a knee that swelled twice this year.' : f.view === 'hand' ? 'Film of a hand with a wrist that flared last month.' : 'Pelvis film taken after a fall.'}</p>
          <div className="flex items-baseline justify-between text-sm"><span className="font-medium">Where is the calcium?</span><span className="text-xs text-muted-foreground" aria-live="polite">{q.ok} of {q.n} right</span></div>
          <Chip on={q.guess === 'none'} disabled={!!q.guess} tone={q.guess ? (!f.has ? 'right' : q.guess === 'none' ? 'wrong' : undefined) : undefined} onClick={() => pick('none')}>There is none</Chip>
          {q.guess && <Verdict tone={ok ? 'ok' : 'warn'} title={ok ? (f.has ? 'Found' : 'Right, a clean film') : f.has ? 'It is in the marked place' : 'No calcium here'}>{f.has ? `Here it lies in ${where}.` : `Look for it in ${where}. A clean film does not rule out the disease: films miss nearly half (sensitivity 54%); ultrasound sees more.`}{f.hook ? ' Look also at the index and middle knuckles: narrowing with hook-shaped spurs. That pattern asks for ferritin and transferrin saturation.' : f.spur && f.view !== 'pubis' ? ' The spurs are ordinary osteoarthritis.' : ''}{f.has && f.age >= 80 ? ' At this age half of all people have such a line: treat the person, not the film.' : ''}</Verdict>}
          <Next onClick={q.next}>Next film</Next>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 3b. two fields of one drop ───────────── */
function CrystalDuel() {
  const q = useQuiz<DropAns>(2); const [hold, setHold] = useState<'yes' | 'no' | null>(null); const [stage, setStage] = useState(0); const d = useMemo(() => drop(q.seed), [q.seed]); const need = holdInfected(d); const lr = cellLR(d.cells); const after = post(0.1, lr);
  return (
    <Frame id="crystal-duel" title="Two fields, one drop" sub="Read both fields, then decide twice: which crystals, and whether the joint must also be treated as infected for now." src={['cr-jama', 'cr-septic', 'cr-merck', 'cr-cpterm']}>
      <div className="grid grid-cols-2 gap-3"><CrystalField kind={d.a.kind} seed={d.a.seed} n={d.a.kind === 'msu' ? 6 : 8} stage={stage} title="Field one" /><CrystalField kind={d.b.kind} seed={d.b.seed} n={d.b.kind === 'msu' ? 6 : 8} stage={stage} title="Field two" /></div>
      <div className="mt-3 space-y-3">
        <Slider label="Turn the stage" value={stage} min={0} max={180} step={5} unit="°" onChange={setStage} />
        <div className="grid grid-cols-3 gap-2"><Stat label="white cells/mcL" value={d.cells.toLocaleString('en-US')} /><Stat label="Gram stain" value={d.gram ? 'cocci' : 'negative'} /><Stat label="temperature" value={d.fever ? '101.8 F' : '98.9 F'} /></div>
        <Guess q={q} ask="Crystals in this drop" right={d.ans} options={[{ v: 'gout', l: 'Urate only' }, { v: 'cpp', l: 'CPP only' }, { v: 'both', l: 'Both' }, { v: 'none', l: 'None' }]} />
        <div><div className="mb-1.5 text-sm font-medium">Treat as possible infection until the culture is back?</div><div className="flex gap-1.5">{(['yes', 'no'] as const).map((v) => <Chip key={v} on={hold === v} disabled={!!hold} tone={hold ? ((v === 'yes') === need ? 'right' : hold === v ? 'wrong' : undefined) : undefined} onClick={() => setHold(v)}>{v === 'yes' ? 'Yes' : 'No, culture only'}</Chip>)}</div></div>
        {q.guess && <Verdict tone={q.guess === d.ans ? 'ok' : 'warn'} title={{ gout: 'Urate: long needles, yellow along the arrow', cpp: 'CPP: short rods, weakly blue along the arrow', both: 'Both kinds in one joint', none: 'No crystals in either field' }[d.ans]}>{d.ans === 'both' ? 'It happens, above all in old age. One field would have told half the story.' : d.ans === 'none' ? 'Look at more fields before you say so: CPP is easy to miss.' : 'Both fields agree.'}</Verdict>}
        {hold && <Verdict tone={(hold === 'yes') === need ? 'ok' : 'stop'} title={need ? 'Yes: admit, culture, antibiotics after the tap' : 'No: send the culture and treat the crystals'}>{d.gram ? 'Germs on the stain settle it, crystals or not. ' : ''}A count of {d.cells.toLocaleString('en-US')} has a likelihood ratio of {lr} for infection: a chance of 10% before the tap becomes {pct(after)}. About 5% of crystal joints are infected as well, so the culture goes every time.{need && !d.infected ? ' In this patient the culture stayed sterile: a fair price for safety.' : need && d.infected ? ' In this patient the culture grew Staphylococcus aureus.' : !need && d.infected ? ' In this patient the culture grew a germ on day 2: call back at once. This is why it is always sent.' : ''}</Verdict>}
        <Next onClick={() => { q.next(); setHold(null); setStage(0); }}>Next drop</Next>
      </div>
    </Frame>
  );
}

/* ───────────── 3c. why does she have CPPD ───────────── */
const CAUSES: Cause[] = ['age', 'pth', 'iron', 'mg', 'alp'];
function PyroMap({ hit }: { hit?: Cause }) {
  const L = (c: Cause) => (hit === c ? RED : 'currentColor'); const W = (c: Cause) => (hit === c ? 700 : 400);
  return (
    <svg viewBox="0 0 360 214" className="h-auto w-full" role="img" aria-label="How pyrophosphate builds up in cartilage">
      <title>How pyrophosphate builds up in cartilage</title>
      <g className="text-foreground" fill="currentColor" fontSize={11}>
        <rect x={6} y={26} width={108} height={96} rx={34} fill="hsl(204 60% 60%)" fillOpacity={0.22} stroke="hsl(204 50% 50%)" /><circle cx={44} cy={80} r={15} fill="hsl(204 45% 45%)" fillOpacity={0.5} /><text x={60} y={48} textAnchor="middle">cartilage cell</text>
        <path d="M100,74H150M144,69L151,74L144,79" fill="none" stroke="currentColor" strokeWidth={2} /><text x={127} y={64} textAnchor="middle">ANKH</text>
        <text x={196} y={72} textAnchor="middle" fontWeight={700}>pyrophosphate</text><text x={196} y={86} textAnchor="middle">(PPi)</text>
        <path d="M236,66L282,34M275,34L283,33L280,41" fill="none" stroke={L('alp')} strokeWidth={hit === 'alp' || hit === 'mg' ? 3 : 2} strokeDasharray={hit === 'alp' || hit === 'mg' ? '4 4' : undefined} /><text x={354} y={16} textAnchor="end">broken down to phosphate</text>
        <text x={354} y={52} textAnchor="end" fill={L('alp')} fontWeight={W('alp')}>alkaline phosphatase</text><text x={354} y={66} textAnchor="end" fill={L('mg')} fontWeight={W('mg')}>needs magnesium</text>
        <path d="M196,94V136M191,130L196,137L201,130" fill="none" stroke="currentColor" strokeWidth={2} /><text x={186} y={118} textAnchor="end" fill={L('pth')} fontWeight={W('pth')}>+ calcium</text><text x={206} y={118} fill={L('iron')} fontWeight={W('iron')}>+ iron favors crystals</text>
        <g stroke="hsl(200 70% 45%)" strokeWidth={4} strokeLinecap="round">{[[150, 160, 20], [176, 154, -30], [204, 162, 60], [232, 154, 10], [252, 164, -50], [166, 172, 70], [220, 174, -15]].map(([x, y, a]) => <line key={x} x1={x - 6} x2={x + 6} y1={y} y2={y} transform={`rotate(${a} ${x} ${y})`} />)}</g>
        <text x={200} y={196} textAnchor="middle" fontWeight={700}>CPP crystals in cartilage</text><text x={8} y={150} fill={L('age')} fontWeight={W('age')}>age and old injury:</text><text x={8} y={164} fill={L('age')} fontWeight={W('age')}>more PPi made</text>
      </g>
    </svg>
  );
}
function CppdWorkup() {
  const q = useQuiz<Cause>(1); const p = useMemo(() => workPt(q.seed), [q.seed]); const [age, setAge] = useState(48); const done = !!q.guess; const c = CAUSE[p.cause];
  return (
    <Frame id="cppd-workup" title="Why does this person make these crystals?" sub="Read the panel, name the cause, and see which step of the pathway is broken. Laboratory values are made up for practice." src={['cr-cprev', 'cr-cpcrit']}>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <p className="text-sm"><b>{p.age}-year-old {p.sex}</b> with proved CPP crystals in a swollen joint.</p>
          <div className="space-y-1.5">{p.labs.map((l) => { const lo = l.lo - (l.hi - l.lo), hi = l.hi + (l.hi - l.lo); const x = clamp(((l.v - lo) / (hi - lo)) * 100, 1, 99); const off = l.v < l.lo || l.v > l.hi; return (
            <div key={l.name} className="grid grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)_auto] items-center gap-2 text-xs sm:text-sm"><span>{l.name}</span><span className="relative h-2.5 rounded-full bg-muted"><i className="absolute inset-y-0 rounded-full bg-emerald-500/40" style={{ left: '33.3%', right: '33.3%' }} /><i className="absolute -top-0.5 h-3.5 w-1.5 rounded bg-foreground" style={{ left: `calc(${x}% - 3px)` }} /></span><b className="w-[5.5rem] text-right tabular-nums" style={{ color: done && off ? wordTone(RED) : undefined }}>{l.v} {l.unit}</b></div>); })}</div>
          <Guess q={q} ask="Most likely cause" right={p.cause} options={CAUSES.map((v) => ({ v, l: CAUSE[v].name }))} />
          {done && <Verdict tone={q.guess === p.cause ? 'ok' : 'warn'} title={c.name}>The clue: {c.sign}. {c.next}</Verdict>}
          <Next onClick={q.next} />
        </div>
        <div className="min-w-0 space-y-3">
          <PyroMap hit={done ? p.cause : undefined} />
          <Slider label="How far to look: age at the first attack" value={age} min={15} max={95} onChange={setAge} />
          <Verdict tone={age < 60 ? 'warn' : 'info'} title={age < 40 ? 'Full panel, family history, and gene tests' : age < 60 ? 'Full panel' : age <= 80 ? 'Panel is reasonable' : 'Usually no search'}>{age < 40 ? 'Calcium in cartilage this early is genetic or metabolic until shown otherwise: add ANKH and TNFRSF11B testing if the panel is clean.' : age < 60 ? 'Calcium, phosphate, parathyroid hormone, magnesium, ferritin, transferrin saturation, alkaline phosphatase.' : age <= 80 ? 'Age explains most cases, but calcium, magnesium and ferritin are cheap and can find something treatable.' : 'A cause is seldom found and seldom changes care. Check magnesium and the drug list anyway.'}</Verdict>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 3d. the 2023 criteria ───────────── */
const CP0: CP = { age: 74, persist: false, episodes: 2, marks: one(['knee'], 'r'), metabolic: false, fluid: 'none', crowned: false, wear: 'none', scan: 'film' };
const CPJ = Object.keys(JOINT).filter((id) => /^(shoulder|elbow|wrist|mcp[1-5]|hip|knee|ankle|midfoot|mtp1)-/.test(id));
function CppdPoints() {
  const [c, setC] = useState<CP>(CP0); const set = (x: Partial<CP>) => setC((v) => ({ ...v, ...x })); const s = scoreCppd(c); const yes = s.enough || s.total > 56;
  return (
    <Frame id="cppd-points" title="The 2023 criteria on a body" sub="Tap a joint: once for a typical attack there (ring), twice for calcium on imaging (filled), three times for both. Made to sort people for studies, useful to learn what counts." src={['cr-cpcrit']}>
      <Presets<Partial<CP>> onPick={(v) => setC({ ...CP0, ...v })} items={[{ l: 'Knee flares, line on film', v: {} }, { l: 'Hot wrist, once', v: { age: 82, episodes: 1, marks: one(['wrist'], 'l', 'tender') } }, { l: 'Iron and hooks, 47', v: { age: 47, episodes: 0, persist: true, metabolic: true, wear: 'mcp', marks: { ...one(['wrist'], 'r'), ...one(['wrist', 'knee'], 'l', 'swollen') } } }, { l: 'Big toe only', v: { age: 63, marks: one(['mtp1'], 'r', 'tender'), scan: 'scan' } }]} />
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="min-w-0 space-y-2"><JointMap marks={c.marks} only={CPJ} title="Attacks and calcium by joint" onPick={(id) => set({ marks: cycle(c.marks, id) })} />
          <div className="flex flex-wrap justify-center gap-x-4 text-xs text-muted-foreground"><span><b style={{ color: wordTone('hsl(28 90% 48%)') }}>ring</b> typical attack</span><span><b style={{ color: wordTone('hsl(204 80% 46%)') }}>blue</b> calcium only</span><span><b style={{ color: wordTone('hsl(352 78% 54%)') }}>red with ring</b> both</span></div></div>
        <div className="min-w-0 space-y-2">
          <Slider label="Age when it began" value={c.age} min={20} max={95} onChange={(v) => set({ age: v })} />
          <Segmented label="Typical attacks" value={String(c.episodes)} onChange={(v) => set({ episodes: Number(v) as 0 | 1 | 2 })} options={[{ v: '0', l: 'None' }, { v: '1', l: 'One' }, { v: '2', l: 'More' }]} />
          <div className="grid grid-cols-2 gap-2"><Toggle label="Lasting swelling" on={c.persist} onChange={(v) => set({ persist: v })} /><Toggle label="Metabolic disease" on={c.metabolic} onChange={(v) => set({ metabolic: v })} hint="iron, parathyroid, magnesium" /></div>
          <Segmented label="Joint fluid" value={c.fluid} onChange={(v) => set({ fluid: v })} options={[{ v: 'none', l: 'Not done' }, { v: 'neg1', l: 'None, once' }, { v: 'neg2', l: 'None, twice' }, { v: 'pos', l: 'CPP seen' }]} />
          <Segmented label="Wear on the hand film" value={c.wear} onChange={(v) => set({ wear: v })} options={[{ v: 'none', l: 'No' }, { v: 'wrist', l: 'Both wrists' }, { v: 'mcp', l: 'Knuckles 2 and 3' }]} />
          <Segmented label="Painful joint was imaged by" value={c.scan} onChange={(v) => set({ scan: v })} options={[{ v: 'film', l: 'Film only' }, { v: 'scan', l: 'Ultrasound or CT' }]} />
          <Toggle label="Crowned dens syndrome" on={c.crowned} onChange={(v) => set({ crowned: v })} hint="crystals at the second neck vertebra, with symptoms" />
        </div>
      </div>
      <div className="mt-3 space-y-2"><Bar rows={s.rows} max={100} cut={56} total={s.total} unit="56 (more is needed)" />
        <Verdict tone={yes ? 'ok' : 'info'} title={s.enough ? 'Enough by itself: no points needed' : yes ? 'Classified as CPPD disease' : 'Not classified'}>{s.enough ? 'Crowned dens syndrome, or crystals in a joint with symptoms, decides alone.' : yes ? 'Calcium in the painful joint and in several others carries most of the weight.' : 'Below the line it can still be CPPD in the clinic. Tap the joint: one look at the fluid beats all the points.'} In the test group the whole system found 99% of cases and was right in 93% of people without.</Verdict></div>
    </Frame>
  );
}

/* ───────────── 4a. name the crystal ───────────── */
const KINDS: CrystalKind[] = ['msu', 'cpp', 'oxalate', 'cholesterol', 'lipid', 'steroid', 'bcp'];
const SCENE: Record<CrystalKind, { s: string[]; tip: string }> = {
  msu: { s: ['A 49-year-old man, ankle, since last night.', 'A pasty drop from a finger node of a 79-year-old woman.'], tip: 'Long, thin, very bright needles; yellow along the arrow.' },
  cpp: { s: ['An 85-year-old woman, wrist, day 3 after surgery.', 'A 76-year-old man, knee, during pneumonia.'], tip: 'Short rods and rhomboids, weak, blue along the arrow.' },
  oxalate: { s: ['A 44-year-old on hemodialysis who takes 2 g of vitamin C a day, finger joint.', 'A 19-year-old with kidney stones since childhood and kidney failure, knee.'], tip: 'Small double pyramids. Check the tube too: some anticoagulants form oxalate.' },
  cholesterol: { s: ['A thick, golden, long-standing elbow bursa in a woman with rheumatoid arthritis.', 'An old shoulder effusion, fluid like gold paint.'], tip: 'Large flat plates, often with a notched corner. A sign of an old effusion, not the cause of it.' },
  lipid: { s: ['A 37-year-old man with a hot knee and no urate or CPP in two earlier taps.', 'A knee effusion hours after a hard fall; fat floats on the fluid.'], tip: 'Round balls with a Maltese cross. After an injury free fat means a fracture into the joint. Starch from gloves looks similar.' },
  steroid: { s: ['A knee that hurts more 8 hours after an injection.', 'A shoulder tapped 3 weeks after an injection that nobody mentioned.'], tip: 'Bright, ragged chunks of no constant sign. Ask about injections.' },
  bcp: { s: ['A 75-year-old woman, large painless shoulder effusion, cuff gone.', 'Chalky fluid needled from a painful shoulder tendon.'], tip: 'Dull clumps that do not light up under crossed polarizers. Alizarin red turns them orange-red.' },
};
function CrystalId() {
  const q = useQuiz<CrystalKind>(1); const R = rng(q.seed * 1999 + 7); const kind = KINDS[(q.seed * 3 + Math.floor(R() * 2)) % 7]; const scene = SCENE[kind].s[Math.floor(R() * 2) % 2]; const [light, setLight] = useState<'plain' | 'polar' | 'red'>('red'); const [stage, setStage] = useState(0);
  return (
    <Frame id="crystal-id" title="Name that crystal" sub="Seven kinds, three lights, endless slides. Shape first, then brightness, then color." src={['cr-penn', 'cr-merck', 'cr-bcp', 'cr-lipid', 'cr-flare']}>
      <div className="grid gap-4 sm:grid-cols-2">
        <CrystalField kind={kind} seed={q.seed * 13 + 5} n={kind === 'cholesterol' ? 5 : 8} light={light} stage={stage} title="Unknown crystals in joint fluid" />
        <div className="min-w-0 space-y-3">
          <p className="text-sm">{scene}</p>
          <Segmented label="Light" value={light} onChange={setLight} options={[{ v: 'plain', l: 'Ordinary' }, { v: 'polar', l: 'Crossed' }, { v: 'red', l: 'Red plate' }]} /><Slider label="Turn the stage" value={stage} min={0} max={180} step={5} unit="°" onChange={setStage} />
          <Guess q={q} ask="What is it?" right={kind} options={KINDS.map((k) => ({ v: k, l: k === 'msu' ? 'Urate' : k === 'cpp' ? 'CPP' : k === 'bcp' ? 'Basic calcium phosphate' : k === 'steroid' ? 'Injected steroid' : CRYSTAL[k].name.replace(/^./, (x) => x.toUpperCase()) }))} />
          {q.guess && <Verdict tone={q.guess === kind ? 'ok' : 'warn'} title={`${CRYSTAL[kind].name}: ${CRYSTAL[kind].shape}`}>{SCENE[kind].tip}</Verdict>}
          <Next onClick={() => { q.next(); setStage(0); }}>Next slide</Next>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 4b. the clash ───────────── */
function AzaAllo() {
  const [block, setBlock] = useState<'none' | 'allo' | 'feb'>('allo'); const [dose, setDose] = useState<'full' | 'third' | 'quarter' | 'myco'>('full'); const share = { full: 1, third: 1 / 3, quarter: 0.25, myco: 0 }[dose]; const act = activeMP(share, block !== 'none'); const xo = block === 'none' ? 6 : 0.2, sum = xo + 2; const w = (x: number) => (share ? Math.max(1.2, 30 * share * (x / sum)) : 1.2); const hot = act > 1.6; const cells = clamp(Math.round(14 / Math.max(1, act * act)), 1, 14);
  const verdict: { tone: 'ok' | 'warn' | 'stop' | 'info'; t: string; b: string } = dose === 'myco' ? { tone: 'ok', t: 'No clash left', b: 'Mycophenolate does not use xanthine oxidase, so the urate drug can climb to target. The change is made by the team that prescribes the azathioprine.' }
    : block === 'none' ? (dose === 'full' ? { tone: 'info', t: 'The usual balance', b: 'Most 6-MP leaves through xanthine oxidase. TPMT and NUDT15 are tested before the first tablet, because people with weak forms of these enzymes lose their marrow at usual doses.' } : { tone: 'warn', t: 'Under-treated', b: 'Without a blocker this small dose will not hold the disease or the graft.' })
      : block === 'feb' ? { tone: 'stop', t: 'Contraindicated', b: 'The febuxostat label bars azathioprine and mercaptopurine outright; no safe dose cut has been studied.' }
        : dose === 'full' ? { tone: 'stop', t: 'Marrow failure within weeks', b: 'With the main exit shut, active products build up several times over. This pair at full dose has killed people.' }
          : { tone: 'warn', t: 'Label dose, with close watch', b: 'A third to a quarter of the usual azathioprine dose brings the active products back to about the usual level in this model. Blood counts every week at first. Only a team that knows both drugs should do this.' };
  return (
    <Frame id="aza-allo" title="The blocked exit: azathioprine and the gout drugs" sub="Arrow width shows how much drug takes each road. A model with round numbers." src={['cr-aza', 'cr-febux', 'cr-azacase', 'cr-transp']}>
      <div className="grid gap-4 lg:grid-cols-2">
        <svg viewBox="0 0 360 240" className="h-auto w-full" role="img" aria-label={`Active products at ${round(act, 1)} times the usual level`}>
          <title>{`Active products at ${round(act, 1)} times the usual level`}</title>
          <g className="text-foreground" fill="currentColor" fontSize={11}>
            <text x={6} y={96} fontWeight={700}>azathioprine</text><text x={6} y={110}>{dose === 'full' ? 'full dose' : dose === 'third' ? 'one third' : dose === 'quarter' ? 'one quarter' : 'stopped'}</text>
            <path d="M82,100H112" stroke="hsl(212 75% 52%)" strokeWidth={Math.max(1.2, 30 * share)} opacity={0.6} /><rect x={112} y={80} width={52} height={40} rx={10} fill="hsl(212 75% 52%)" fillOpacity={0.2} stroke="hsl(212 75% 45%)" /><text x={138} y={104} textAnchor="middle" fontWeight={700}>6-MP</text>
            <path d="M164,92Q210,90 222,40" fill="none" stroke={block === 'none' ? 'hsl(150 55% 42%)' : 'hsl(220 10% 60%)'} strokeWidth={w(xo)} opacity={0.65} /><path d="M164,100H250" fill="none" stroke="hsl(262 50% 58%)" strokeWidth={w(1)} opacity={0.65} /><path d="M164,108Q210,112 216,164" fill="none" stroke={RED} strokeWidth={w(1)} opacity={0.75} />
            <text x={354} y={24} textAnchor="end" fontWeight={700}>xanthine oxidase</text><text x={354} y={38} textAnchor="end">harmless waste</text><text x={354} y={96} textAnchor="end">TPMT</text><text x={354} y={110} textAnchor="end">methyl products</text>
            {block !== 'none' && <g><rect x={176} y={48} width={90} height={18} rx={5} fill="hsl(var(--card))" stroke={RED} strokeWidth={1.8} /><text x={221} y={61} textAnchor="middle" fill={wordTone(RED)} fontWeight={700}>{block === 'allo' ? 'allopurinol' : 'febuxostat'}</text></g>}
            <text x={6} y={176} fontWeight={700}>active products</text><text x={6} y={194} fontSize={16} fontWeight={700} fill={hot ? wordTone(RED) : wordTone(GREEN)}>{round(act, 1)} x usual</text>
            <path d="M110,168Q230,150 350,168V226Q230,238 110,226Z" fill="hsl(352 60% 70%)" fillOpacity={0.35} stroke="hsl(42 40% 60%)" strokeWidth={4} /><text x={230} y={182} textAnchor="middle">bone marrow</text>
            {Array.from({ length: 14 }, (_, i) => <g key={i} opacity={i < cells ? 1 : 0.18}><circle cx={132 + (i % 7) * 32} cy={198 + Math.floor(i / 7) * 19} r={7} fill="hsl(330 60% 82%)" stroke="hsl(330 45% 48%)" /><circle cx={132 + (i % 7) * 32} cy={198 + Math.floor(i / 7) * 19} r={3} fill="hsl(290 45% 40%)" /></g>)}
          </g>
        </svg>
        <div className="min-w-0 space-y-3">
          <Segmented label="Gout drug" value={block} onChange={setBlock} options={[{ v: 'none', l: 'None' }, { v: 'allo', l: 'Allopurinol' }, { v: 'feb', l: 'Febuxostat' }]} />
          <Segmented label="Azathioprine" value={dose} onChange={setDose} options={[{ v: 'full', l: 'Full' }, { v: 'third', l: '1/3' }, { v: 'quarter', l: '1/4' }, { v: 'myco', l: 'Changed to mycophenolate' }]} />
          <Verdict tone={verdict.tone} title={verdict.t}>{verdict.b}</Verdict>
          <p className="text-sm">Who takes azathioprine or mercaptopurine: transplant recipients, and people with lupus, vasculitis, bowel disease or leukemia. Two prescribers, two clinics, one marrow: read the full list before any urate drug.</p>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 4c. gout too early ───────────── */
const WHYS: Why[] = ['hprt', 'umod', 'gsd', 'abcg2', 'lead', 'csa'];
function YoungGout() {
  const q = useQuiz<Why>(1); const p = useMemo(() => youngPt(q.seed), [q.seed]); const w = WHY[p.why]; const x = (v: number) => 20 + (clamp(v, 0, 16) / 16) * 320; const maker = p.fe > 7; const keeper = p.fe < 5;
  return (
    <Frame id="young-gout" title="Gout too early: maker or keeper?" sub="Endless young patients with proved gout. Use the excretion gauge first, then the story." src={['cr-umod', 'cr-lnd', 'cr-gsd', 'cr-abcg2', 'cr-lead', 'cr-transp']}>
      <div className="space-y-3">
        <p className="text-sm"><b>{p.sex === 'boy' || p.sex === 'girl' ? `${p.age}-year-old ${p.sex}` : `${p.sex === 'man' ? 'Man' : 'Woman'}, ${p.age}`}</b>, urate crystals in a big toe. {p.story}</p>
        <svg viewBox="0 0 360 96" className="h-auto w-full" role="img" aria-label={`Fractional excretion of urate ${p.fe} percent`}>
          <title>{`Fractional excretion of urate ${p.fe} percent`}</title>
          <rect x={x(0)} y={34} width={x(5) - x(0)} height={16} fill="hsl(34 85% 55%)" opacity={0.55} /><rect x={x(5)} y={34} width={x(12) - x(5)} height={16} fill="hsl(150 55% 45%)" opacity={0.4} /><rect x={x(12)} y={34} width={x(16) - x(12)} height={16} fill="hsl(280 50% 58%)" opacity={0.5} />
          <g className="text-foreground" fill="currentColor" fontSize={11}><text x={x(2.5)} y={66} textAnchor="middle">keeps urate</text><text x={x(8.5)} y={66} textAnchor="middle">usual range</text><text x={x(14)} y={66} textAnchor="middle">spills it</text>{[0, 5, 12, 16].map((v) => <text key={v} x={x(v)} y={82} textAnchor="middle" opacity={0.7}>{v}%</text>)}<path d={`M${x(p.fe)},52L${x(p.fe) - 6},30H${x(p.fe) + 6}Z`} /><text x={clamp(x(p.fe), 70, 290)} y={22} textAnchor="middle" fontWeight={700}>urate excretion {p.fe}%</text></g>
        </svg>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5"><Stat label="blood urate, mg/dL" value={p.su} /><Stat label="urine urate/creatinine" value={p.uucr} /><Stat label="creatinine, mg/dL" value={p.cr} /><Stat label="glucose before lunch" value={p.glucose} /><Stat label="lactate, mmol/L" value={p.lactate} /></div>
        <Guess q={q} ask="Most likely cause" right={p.why} options={WHYS.map((v) => ({ v, l: WHY[v].name }))} />
        {q.guess && <Verdict tone={q.guess === p.why ? 'ok' : 'warn'} title={w.name}>The pattern: {w.key}. {maker ? 'Excretion is high because too much is made.' : keeper ? 'Excretion is low: the kidney keeps urate.' : 'Excretion is in the usual range, but the blood tests give it away.'} Next: {w.next}</Verdict>}
        <p className="text-xs text-muted-foreground">Usual excretion here is the range for boys and men (5 to 12%); girls, women and children under 13 run higher (up to 15 and 20%). This is the one setting in gout where urine urate earns its place.</p>
        <Next onClick={q.next} />
      </div>
    </Frame>
  );
}

export const TOOLS_CR: Record<string, () => ReactElement> = {
  'gout-night': () => <GoutNight />,
  'polar-stage': () => <PolarStage />,
  'flare-choice': () => <FlareChoice />,
  'gout-points': () => <GoutPoints />,
  'urate-bath': () => <UrateBath />,
  'urate-climb': () => <UrateClimb />,
  'tophus-melt': () => <TophusMelt />,
  'diet-size': () => <DietSize />,
  'b5801': () => <B5801 />,
  'cppd-film': () => <CppdFilm />,
  'crystal-duel': () => <CrystalDuel />,
  'cppd-workup': () => <CppdWorkup />,
  'cppd-points': () => <CppdPoints />,
  'crystal-id': () => <CrystalId />,
  'aza-allo': () => <AzaAllo />,
  'young-gout': () => <YoungGout />,
};
