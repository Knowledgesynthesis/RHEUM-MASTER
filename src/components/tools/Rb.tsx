/* eslint-disable react-refresh/only-export-components */
import { useMemo, useState, type ReactElement, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Pause, Play, RotateCcw, Shuffle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Segmented, Slider, Toggle, Verdict } from '@/components/ui/Controls';
import { Plot } from '@/components/ui/Plot';
import { pathOf } from '@/lib/plot';
import { Trend, Key } from '@/components/care/Trend';
import { Crowd } from '@/components/care/Crowd';
import { useClock } from '@/lib/useClock';
import { rng } from '@/lib/skin';
import { cn, ink } from '@/lib/utils';
import { Frame, Stat } from './Frame';
import {
  INF, JAK, TAPER, TRIALS, SLICES, arrives, autopilot, board, bridge, bridgeCurve, bsa, coach, course, doseAt, doseBand, flares, grade, heart, lungCount, nnt, patient, people, pick, r1, scOverOral, slice,
  type Add, type Light, type Lung, type Out, type Plan, type Pool, type Prior, type Reg, type Route, type Slice, type Taper,
} from '@/lib/clinical/rb';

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
/* ───────────── 1a. the first year ───────────── */
const START: Plan = { dose: 10, route: 'oral', folate: true, add: 'none', pred: 0 };
const ADDS: { v: Add; l: string }[] = [{ v: 'none', l: 'Nothing' }, { v: 'hcq', l: 'HCQ' }, { v: 'triple', l: 'Triple' }, { v: 'bio', l: 'Biologic' }];
const ROUTES: { v: Route; l: string }[] = [{ v: 'oral', l: 'Tablets' }, { v: 'split', l: 'Split in 2' }, { v: 'sc', l: 'Injection' }];
const planText = (q: Plan) => `methotrexate ${q.dose} mg ${q.route === 'sc' ? 'injected' : q.route === 'split' ? 'in two halves' : 'by mouth'}${q.folate ? '' : ', no folic acid'}${q.add === 'none' ? '' : q.add === 'hcq' ? ' + hydroxychloroquine' : q.add === 'triple' ? ' + two more pills' : ' + biologic'}${q.pred ? `, prednisone ${q.pred} mg` : ''}`;
function FirstYear() {
  const [seed, setSeed] = useState(3); const [plans, setPlans] = useState<Plan[]>([]); const [q, setQ] = useState<Plan>(START); const [hint, setHint] = useState(false);
  const p = useMemo(() => patient(seed), [seed]); const v = useMemo(() => course(p, plans), [p, plans]); const auto = useMemo(() => autopilot(p), [p]);
  const now = v[v.length - 1]; const done = plans.length >= 12; const tip = coach(v, plans.length ? plans[plans.length - 1] : { ...START, dose: 0 }); const me = grade(v), ref = grade(auto);
  const fresh = (s: number) => { setSeed(s); setPlans([]); setQ(START); setHint(false); };
  const go = () => { if (!done) { setPlans((o) => [...o, q]); setHint(false); } };
  const marks = v.filter((x, i) => i > 0 && x.plan && (i === 1 || JSON.stringify(x.plan) !== JSON.stringify(v[i - 1].plan))).slice(-3).map((x) => ({ t: x.month - 1, label: `${x.plan?.dose} mg${x.plan?.route === 'sc' ? ' inj' : ''}${x.plan?.add === 'bio' ? '+bio' : x.plan?.add === 'triple' ? '+2' : ''}`, hue: 262 }));
  const worse = plans.length > 0 && now.cdai > v[v.length - 2].cdai + 3;
  return (
    <Frame id="first-year" title="Run the first year" sub="Twelve visits, one patient. Choose the plan, then see the next visit. A teaching model; about 4 in 10 do well on full methotrexate alone here." src={['rb-acr21', 'rb-eular25', 'rb-mtxpk', 'rb-odell']}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-muted/60 px-3 py-2 text-sm"><span><b>{p.name}</b>, {p.age}, {p.job}. Both antibodies high.</span><Next onClick={() => fresh(seed + 1)} /></div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0">
          <Trend title={`CDAI over ${plans.length} months`} x={[0, 12]} y={[0, 50]} xLabel="months" yLabel="CDAI" band={{ lo: 0, hi: 10, label: 'target: 10 or less' }} xTicks={[0, 3, 6, 9, 12]} yTicks={[0, 10, 22, 35, 50]} marks={marks} now={now.month}
            series={[...(done ? [{ name: 'By the book', pts: auto.map((x) => [x.month, x.cdai] as [number, number]), hue: 204, dash: true }] : []), { name: 'Yours', pts: v.map((x) => [x.month, x.cdai] as [number, number]), hue: 340, dots: true }]} />
          <Key items={[{ label: 'your patient', hue: 340 }, ...(done ? [{ label: 'same patient, treated by the guideline steps', hue: 204, dash: true }] : [])]} />
          <div className="mt-2 grid grid-cols-3 gap-2"><Stat label="CDAI" value={now.cdai} tone={hsl(now.cdai <= 10 ? 150 : now.cdai <= 22 ? 38 : 352, 65, 45)} /><Stat label="ALT, U/L" value={now.alt} tone={now.alt > 60 ? hsl(352) : undefined} /><Stat label="Month" value={`${now.month} of 12`} /></div>
        </div>
        <div className="min-w-0 space-y-3">
          <Slider label="Methotrexate, once a week" value={q.dose} min={0} max={25} step={2.5} unit=" mg" onChange={(dose) => setQ({ ...q, dose })} />
          <Segmented label="How" value={q.route} options={ROUTES} onChange={(route) => setQ({ ...q, route })} />
          <Segmented label="Add" value={q.add} options={ADDS} onChange={(add) => setQ({ ...q, add })} />
          <Segmented label="Prednisone, a day" value={String(q.pred) as '0' | '5' | '10'} options={[{ v: '0', l: 'none' }, { v: '5', l: '5 mg' }, { v: '10', l: '10 mg' }]} onChange={(x) => setQ({ ...q, pred: Number(x) as 0 | 5 | 10 })} />
          <Toggle label="Folic acid" on={q.folate} onChange={(folate) => setQ({ ...q, folate })} />
          <div className="flex flex-wrap gap-2"><Button onClick={go} disabled={done}>{done ? 'Year over' : `See month ${now.month + 1}`}</Button><Button variant="soft" onClick={() => setHint(!hint)}>{hint ? 'Hide advice' : 'Ask for advice'}</Button><Button variant="outline" onClick={() => fresh(seed)}><RotateCcw className="h-4 w-4" /> Restart</Button></div>
        </div>
      </div>
      <div className="mt-3 space-y-2">
        {done ? (
          <Verdict tone={me.points >= ref.points - 10 ? 'ok' : me.points >= 40 ? 'warn' : 'stop'} title={`${me.points} of 100 points. The guideline steps earn ${ref.points} in this patient.`}>
            At target in {Math.round(me.share * 9)} of the 9 visits from month 4. Prednisone for {me.pred} {me.pred === 1 ? 'month' : 'months'}{me.pred > 3 ? ': each month past 3 cost 8 points' : ''}. {me.noFol > 0 ? `${me.noFol} months without folic acid. ` : ''}{ref.points < 50 ? 'This patient resists the usual ladder: some do, and a second target is the next road.' : ''} Next: <Go id="ra-next-drugs">the next drugs</Go>.
          </Verdict>
        ) : (
          <Verdict tone={now.alt > 60 ? 'stop' : now.cdai <= 10 ? 'ok' : 'warn'} title={plans.length ? `Month ${now.month}: ${now.cdai <= 2.8 ? 'remission' : now.cdai <= 10 ? 'low activity' : now.cdai <= 22 ? 'moderate activity' : 'high activity'}${now.nausea ? ', and nausea that makes doses slip' : ''}` : `Day 1: CDAI ${p.cdai0}, ${p.cdai0 > 22 ? 'high' : 'moderate'} activity`}>
            {plans.length > 0 && <>Taken: {planText(plans[plans.length - 1])}. {worse ? (plans.length > 1 && plans[plans.length - 2].pred > q.pred ? 'The steroid came off and showed what the DMARD really does. ' : 'Up from last month. ') : ''}{now.alt > 60 ? 'Liver enzyme raised. ' : ''}</>}{hint && <><b>{tip.rule}.</b> {tip.text}</>}
          </Verdict>
        )}
        {plans.length > 0 && <div className="overflow-x-auto"><table className="w-full min-w-[300px] text-xs"><tbody>{v.slice(1).slice(-4).map((x) => <tr key={x.month} className="border-b border-dashed"><td className="py-1 pr-2 text-muted-foreground">Month {x.month}</td><td className="pr-2">{x.plan ? planText(x.plan) : ''}</td><td className="text-right font-semibold">{x.cdai}</td></tr>)}</tbody></table></div>}
      </div>
    </Frame>
  );
}

/* ───────────── 1b. methotrexate climb ───────────── */
type Climb = { start: number; step: number; every: number; top: number; route: Route };
const CLIMB: { l: string; v: Climb }[] = [{ l: 'Guideline pace', v: { start: 10, step: 5, every: 4, top: 20, route: 'oral' } }, { l: 'Stuck at 10', v: { start: 7.5, step: 2.5, every: 12, top: 10, route: 'oral' } }, { l: 'Fast, injected', v: { start: 15, step: 5, every: 4, top: 25, route: 'sc' } }, { l: 'High tablets', v: { start: 10, step: 5, every: 4, top: 25, route: 'oral' } }];
function MtxClimb() {
  const [c, setC] = useState<Climb>(CLIMB[0].v); const [wk, setWk] = useState(6); const [child, setChild] = useState(false); const [kg, setKg] = useState(30); const [cm, setCm] = useState(135);
  const set = (x: Partial<Climb>) => setC((o) => ({ ...o, ...x })); const d = doseAt(wk, c.start, c.step, c.every, c.top); const got = d > 0 ? arrives(d, c.route) : 0; const at6 = doseAt(6, c.start, c.step, c.every, c.top); const m2 = bsa(kg, cm);
  const line = (r: Route) => Array.from({ length: 41 }, (_, i) => [5 + i * 0.5, arrives(5 + i * 0.5, r)] as [number, number]);
  return (
    <Frame id="mtx-climb" title="Climb with methotrexate" sub="Once a week. Set the pace, then slide the week. The upper chart shows how much of the dose arrives." src={['rb-mtxpk', 'rb-mtx', 'rb-acr21', 'rb-mtxsc']}>
      <Presets items={CLIMB} onPick={(v) => { setC(v); setChild(false); }} label="Pace:" />
      <div className="mb-3"><Toggle label="Show the start for a child" hint="10 mg per square meter once a week" on={child} onChange={setChild} /></div>
      {child ? (
        <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2"><Slider label="Weight" value={kg} min={10} max={80} unit=" kg" onChange={setKg} /><Slider label="Height" value={cm} min={80} max={180} unit=" cm" onChange={setCm} /></div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3"><Stat label="Body surface" value={`${m2.toFixed(2)} m²`} /><Stat label="Start, once a week" value={`${r1(10 * m2)} mg`} tone={hsl(340)} /><Stat label="Harm rises above" value={`${r1(30 * m2)} mg`} tone={hsl(352)} /></div>
          <p className="text-sm">Surface = square root of (kg × cm ÷ 3,600). Then 10 × surface, rounded to the nearest tablet or syringe step. Per square meter, never per kilogram: 10 mg per kg here would be {10 * kg} mg. With folic acid. The ladder for children: <Go id="jia-treatment">juvenile arthritis treatment</Go>.</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          <div className="min-w-0 space-y-2">
            <Plot x={[5, 25]} y={[0, 26]} xTicks={[5, 10, 15, 20, 25]} yTicks={[0, 5, 10, 15, 20, 25]} xLabel="weekly dose, mg" yLabel="arrives, mg" title={`${d} mg gives about ${got.toFixed(0)} mg in the blood`} h={220}>
              {(sx, sy) => <g>
                <rect x={sx(15)} y={sy(26)} width={sx(25) - sx(15)} height={sy(0) - sy(26)} fill={hsl(38)} fillOpacity={0.1} />
                <path d={pathOf(line('sc'), sx, sy)} fill="none" stroke={hsl(262)} strokeWidth={2.4} /><path d={pathOf(line('oral'), sx, sy)} fill="none" stroke={hsl(340)} strokeWidth={2.4} />
                <text x={sx(17.2)} y={sy(22.5)} fontSize={10.5} textAnchor="end" fill="currentColor">injected</text><text x={sx(24.8)} y={sy(12.6)} fontSize={10.5} textAnchor="end" fill="currentColor">tablets flatten</text>
                <circle cx={sx(Math.max(5, d))} cy={sy(got)} r={6} fill={hsl(c.route === 'sc' ? 262 : 340)} stroke="hsl(var(--background))" strokeWidth={2} />
              </g>}
            </Plot>
            <svg viewBox="0 0 360 96" className="h-auto w-full" role="img" aria-label="Dose by week"><title>Dose by week</title>
              {Array.from({ length: 25 }, (_, w) => { const x = doseAt(w, c.start, c.step, c.every, c.top); return <g key={w}><rect x={12 + w * 13.8} y={72 - x * 2.3} width={11} height={x * 2.3} rx={2} fill={hsl(x >= 15 ? 150 : 38)} fillOpacity={w === wk ? 1 : 0.5} />{w % 6 === 0 && <text x={17 + w * 13.8} y={86} fontSize={10} textAnchor="middle" fill="currentColor">{w}</text>}</g>; })}
              <path d="M10,37.5H354" stroke="currentColor" strokeOpacity={0.5} strokeDasharray="4 3" /><text x={12} y={12} fontSize={10} fill="currentColor">dashed: 15 mg, due by week 4 to 6</text>
            </svg>
          </div>
          <div className="min-w-0 space-y-3">
            <Slider label="Week" value={wk} min={0} max={24} onChange={setWk} /><Slider label="First dose" value={c.start} min={7.5} max={15} step={2.5} unit=" mg" onChange={(start) => set({ start, top: Math.max(start, c.top) })} /><Slider label="Each step" value={c.step} min={2.5} max={5} step={2.5} unit=" mg" onChange={(step) => set({ step })} /><Slider label="Step every" value={c.every} min={1} max={12} unit=" weeks" onChange={(every) => set({ every })} /><Slider label="Stop at" value={c.top} min={7.5} max={25} step={2.5} unit=" mg" onChange={(top) => set({ top: Math.max(c.start, top) })} />
            <Segmented label="Route" value={c.route} options={ROUTES} onChange={(route) => set({ route })} />
          </div>
        </div>
      )}
      {!child && <div className="mt-3"><Verdict tone={at6 < 15 ? 'stop' : c.route === 'oral' && d > 15 ? 'warn' : 'ok'} title={`Week ${wk}: ${d} mg once a week, about ${got.toFixed(0)} mg arrives (counted as injected)`}>
        {at6 < 15 ? `At week 6 the dose is ${at6} mg. The guideline asks for at least 15 mg by week 4 to 6: this pace makes a false failure.` : 'The pace meets the 15 mg mark by week 6.'} {c.route === 'oral' && d > 15 ? `At ${d} mg the needle delivers ${Math.round(100 * scOverOral(d))}% of the tablets.` : c.route === 'split' ? 'Two halves on the same day, hours apart, each absorbed like a small dose (a model from the tablet curve).' : ''} {d > 20 ? 'Above 20 mg the label warns of more marrow harm: keep the blood tests tight.' : ''} Folic acid every week; safety plan: <Go id="methotrexate">methotrexate</Go>.
      </Verdict></div>}
    </Frame>
  );
}

/* ───────────── 1c. the steroid bridge ───────────── */
const BRIDGE: { l: string; v: [number, number] }[] = [{ l: 'No steroid', v: [0, 8] }, { l: 'Short bridge', v: [10, 8] }, { l: 'Forgot to stop', v: [7.5, 52] }, { l: 'Two years at 5', v: [5, 104] }];
function SteroidBridge() {
  const [mg, setMg] = useState(10); const [wk, setWk] = useState(8); const [pool, setPool] = useState<Pool>('older'); const b = bridge(mg, wk, pool); const span = wk <= 26 ? 26 : 104;
  const pts = Array.from({ length: 53 }, (_, i) => { const t = (i / 52) * span; return [t, bridgeCurve(mg, wk, t)] as const; }); const area = pts.reduce((a, [, c]) => a + (c.without - c.with), 0) / 53; const base = Math.round(b.base * 10), extra = Math.round(b.on * 10) - base;
  return (
    <Frame id="steroid-bridge" title="A bridge or a trap?" sub="Relief on the left, hospital infections on the right. Yearly infection rates from a US cohort, spread evenly over the weeks: a teaching model for short courses." src={['rb-gcinf', 'rb-acr21', 'rb-eular25', 'rb-gloria']}>
      <Presets items={BRIDGE} onPick={([a, w]) => { setMg(a); setWk(w); }} />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <Trend title="Disease activity with and without prednisone" x={[0, span]} y={[0, 35]} xLabel="weeks" yLabel="CDAI" band={{ lo: 0, hi: 10 }} xTicks={span === 26 ? [0, 6, 12, 18, 26] : [0, 26, 52, 78, 104]} yTicks={[0, 10, 22, 35]} marks={mg > 0 ? [{ t: Math.min(wk, span), label: 'last dose', hue: 28 }] : []}
            series={[{ name: 'methotrexate alone', pts: pts.map(([t, c]) => [t, c.without]), hue: 204, dash: true }, { name: 'with prednisone', pts: pts.map(([t, c]) => [t, c.with]), hue: 340 }]} />
          <Key items={[{ label: 'methotrexate alone', hue: 204, dash: true }, { label: 'with prednisone', hue: 340 }]} />
          <Slider label="Prednisone, first dose a day" value={mg} min={0} max={20} step={2.5} unit=" mg" onChange={setMg} /><Slider label="Last dose after" value={wk} min={2} max={104} step={2} unit=" weeks" onChange={setWk} />
          <Segmented label="Who" value={pool} options={[{ v: 'older', l: 'Medicare, mostly 65+' }, { v: 'mixed', l: 'Private plan, all ages' }]} onChange={setPool} />
        </div>
        <div className="min-w-0 space-y-3">
          <p className="text-sm font-medium">Of 1,000 people, in hospital with an infection during these {wk} weeks</p>
          <Crowd n={1000} title={`${base} of 1,000 without prednisone, ${extra} more with it`} groups={[{ count: base, label: 'would have one anyway', hue: 204 }, { count: extra, label: 'more on prednisone', hue: 352 }]} />
          <div className="grid grid-cols-3 gap-2"><Stat label="1 in" value={extra > 0 ? Math.round(1000 / extra) : 'none'} tone={hsl(352)} /><Stat label="Most, in total" value={`${b.grams} g`} /><Stat label="Yearly rate" value={`${INF[pool][doseBand(mg)]}%`} /></div>
        </div>
      </div>
      <div className="mt-3"><Verdict tone={mg === 0 ? 'info' : wk <= 12 && mg <= 10 ? 'ok' : wk < 14 ? 'warn' : 'stop'} title={mg === 0 ? 'No bridge: the US first choice' : wk <= 12 ? `A bridge of ${wk} weeks` : `${wk} weeks is no longer a bridge`}>
        {mg === 0 ? 'Fair when the person can wait 6 to 12 weeks for methotrexate. Europe would pair methotrexate with a short course.' : wk <= 12 ? 'Europe favors it; the US guideline prefers to start without, conditionally. Write the last day on the prescription, and taper across the weeks.' : 'The US guideline speaks strongly against 3 months or longer. If the score rises when it stops, the DMARD is too weak: step that up.'} {mg > 0 && `Averaged over the chart the score is ${area.toFixed(0)} points lower.`} {mg > 0 && mg <= 5 && wk >= 52 ? 'In people 65 and older, 5 mg for 2 years lowered DAS28 by 0.37 and slowed damage, while 60 instead of 49 of 100 had a harm event.' : ''} The rates come from people on steady doses for months; sicker people get more steroid, so part of the gap may not be the drug. Bone and sugar: <Go id="steroids">steroids</Go>.
      </Verdict></div>
    </Frame>
  );
}

/* ───────────── 1d. regimen board ───────────── */
const REG: Reg = { active: true, prior: 'none', preg: false, hf: false, hbc: false, lung: 'no', lymph: false, smoke: false, infect: false };
const REGS: { l: string; v: Reg }[] = [{ l: 'New, active', v: REG }, { l: 'Wants a baby', v: { ...REG, prior: 'full', preg: true } }, { l: 'Weak heart', v: { ...REG, prior: 'full', hf: true } }, { l: 'Smoker, TNF failed', v: { ...REG, prior: 'tnf', smoke: true } }, { l: 'Lung getting worse', v: { ...REG, prior: 'full', lung: 'worse' } }];
const LIGHT: Record<Light, { l: string; h: number; m: string }> = { first: { l: 'prefer', h: 150, m: '✓' }, ok: { l: 'fine', h: 204, m: '○' }, care: { l: 'careful', h: 38, m: '!' }, no: { l: 'no', h: 352, m: '✕' } };
const PRIORS: { v: Prior; l: string }[] = [{ v: 'none', l: 'Nothing yet' }, { v: 'low', l: 'MTX under 15' }, { v: 'full', l: 'Full MTX' }, { v: 'tnf', l: 'TNF failed' }, { v: 'two', l: '2 failed' }];
function Regimen() {
  const [x, setX] = useState<Reg>(REG); const [at, setAt] = useState('mtx'); const set = (q: Partial<Reg>) => setX((o) => ({ ...o, ...q })); const b = board(x); const sel = b.find((t) => t.id === at) ?? b[0]; const best = b.filter((t) => t.light === 'first');
  const flags: [keyof Reg, string][] = [['preg', 'Pregnant or trying'], ['hf', 'Heart failure III or IV'], ['hbc', 'Hepatitis B core antibody'], ['lymph', 'Past lymphoma'], ['smoke', '65+ or ever smoked'], ['infect', 'Serious infection this year']];
  return (
    <Frame id="ra-regimen" title="Which drug for this person?" sub="Set the person; the nine drugs change their light. Tap one for the rule behind it." src={['rb-acr21', 'rb-upa', 'rb-repro', 'rb-ildtx', 'rb-rtx']}>
      <Presets items={REGS} onPick={setX} label="Person:" />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <Segmented label="Activity" value={x.active ? 'hi' : 'lo'} options={[{ v: 'lo', l: 'Low' }, { v: 'hi', l: 'Moderate or high' }]} onChange={(v) => set({ active: v === 'hi' })} />
          <Segmented label="Tried so far" value={x.prior} options={PRIORS} onChange={(prior) => set({ prior })} />
          <Segmented label="Lung scarring" value={x.lung} options={[{ v: 'no', l: 'None' }, { v: 'mild', l: 'Mild, stable' }, { v: 'worse', l: 'Getting worse' }]} onChange={(lung) => set({ lung })} />
          <div className="flex flex-wrap gap-1.5">{flags.map(([k, l]) => <Chip key={k} on={!!x[k]} onClick={() => set({ [k]: !x[k] })}>{l}</Chip>)}</div>
        </div>
        <div className="min-w-0">
          <div className="grid grid-cols-3 gap-2" role="group" aria-label="Drugs">
            {b.map((t) => <button key={t.id} type="button" aria-pressed={at === t.id} onClick={() => setAt(t.id)} className={cn('min-w-0 rounded-xl border-2 p-2 text-left transition', at === t.id && 'ring-2 ring-primary')} style={{ borderColor: hsl(LIGHT[t.light].h, 60, 50), background: `hsl(${LIGHT[t.light].h} 70% 50% / .12)` }}><span className="block text-[11px] font-semibold leading-tight [hyphens:auto] sm:text-sm">{t.name}</span><span className="text-xs">{LIGHT[t.light].m} {LIGHT[t.light].l}</span></button>)}
          </div>
          <div className="mt-3"><Verdict tone={sel.light === 'first' ? 'ok' : sel.light === 'ok' ? 'info' : sel.light === 'care' ? 'warn' : 'stop'} title={`${sel.name}: ${LIGHT[sel.light].l}`}>{sel.why}</Verdict></div>
        </div>
      </div>
      <p className="mt-3 text-sm" aria-live="polite">{!x.active && x.prior !== 'none' && x.prior !== 'low' ? <><b>Low activity is the target:</b> keep what works. If it slips, look first at {best.map((t) => t.name).join(', ') || 'the plan with rheumatology'}.</> : best.length ? <><b>Leading now:</b> {best.map((t) => t.name).join(', ')}.</> : <b>No clear leader: a decision for rheumatology and the other clinic together.</b>} Never two biologics at once. Test for tuberculosis and hepatitis B before any biologic or JAK inhibitor: <Go id="before-you-suppress">before you suppress</Go>. {x.preg && <>More: <Go id="pregnancy-surgery">pregnancy</Go>.</>}</p>
    </Frame>
  );
}

/* ───────────── 2a. the target map ───────────── */
interface Drug { id: string; name: string; also: string; hue: number; x: number; y: number; hit: string; dose: string; see: string; catch: string; t?: string }
const DRUG: Drug[] = [
  { id: 'aba', name: 'Abatacept', also: 'T cell signal', hue: 204, x: 176, y: 66, hit: 'It covers the second signal, so the T cell sees the antigen but does not wake up.', dose: '125 mg under the skin once a week', see: 'slow: judge at 3 to 6 months', catch: 'COPD flares; test for tuberculosis and hepatitis B', t: 'aba' },
  { id: 'rtx', name: 'Rituximab', also: 'CD20 on B cells', hue: 262, x: 60, y: 190, hit: 'It removes B cells for months. Plasma cells without CD20 stay, so antibody levels fall only slowly.', dose: '1,000 mg by vein, twice, 2 weeks apart', see: 'slow: judge at 4 to 6 months', catch: 'hepatitis B wakes up; weak vaccine response', t: 'rtx' },
  { id: 'tnf', name: 'TNF blocker', also: '5 drugs', hue: 352, x: 252, y: 156, hit: 'It catches TNF between the macrophage and the lining. Swelling, pain and bone loss drop.', dose: 'adalimumab 40 mg every other week', see: 'quick: weeks, judge at 3 months', catch: 'tuberculosis, heart failure, nerve inflammation', t: 'ada' },
  { id: 'il6', name: 'IL-6 blocker', also: 'tocilizumab, sarilumab', hue: 28, x: 316, y: 156, hit: 'It blocks the IL-6 receptor on joint and liver. The liver stops making CRP, sick or well.', dose: 'tocilizumab 162 mg every 1 to 2 weeks', see: 'quick: weeks; CRP falls first', catch: 'CRP blind to infection; gut perforation; lipids up', t: 'tcz' },
  { id: 'jak', name: 'JAK inhibitor', also: 'a pill', hue: 150, x: 286, y: 226, hit: 'It enters the cell and stops the relay behind the receptor for IL-6 and many others. TNF uses another relay.', dose: 'upadacitinib 15 mg once a day', see: 'quickest: often within weeks', catch: 'boxed warnings: infection, heart, cancer, clots, death', t: 'upa' },
];
const SCENE: { ask: string; d: string; why: string }[] = [
  { ask: 'Fever and belly pain, yet CRP is 1 mg/L.', d: 'il6', why: 'The liver needs IL-6 to make CRP.' }, { ask: 'Five months after two infusions there are almost no B cells in the blood.', d: 'rtx', why: 'It clears cells that carry CD20.' },
  { ask: 'A pill that enters the cell and blocks a relay.', d: 'jak', why: 'JAK sits inside the cell; antibodies stay outside.' }, { ask: 'Ankles swell and breath gets short 6 weeks after a new injection.', d: 'tnf', why: 'Labels warn of new and worse heart failure.' },
  { ask: 'T cells meet the antigen but stay asleep.', d: 'aba', why: 'It covers the second signal.' }, { ask: 'Shingles on day 60, in someone who takes no injections.', d: 'jak', why: 'Shingles was more frequent than with a TNF blocker in the large trials.' },
  { ask: 'Silent tuberculosis wakes up; the drug catches one messenger from macrophages.', d: 'tnf', why: 'TNF holds the wall around the germ together.' }, { ask: 'Serious events were 27 vs 6 of 100 in people with COPD.', d: 'aba', why: 'Seen in the label study of adults with COPD.' }, { ask: 'Hepatitis B core antibody is positive: antiviral cover is strongly advised even without the antigen.', d: 'rtx', why: 'The virus wakes up most often with B cell removal.' },
];
function TargetMap() {
  const [mode, setMode] = useState<'map' | 'quiz'>('map'); const [id, setId] = useState('tnf'); const q = useQuiz<string>(2); const c = useClock({ rate: 1, max: 600, start: false }); const s = pick(SCENE, q.seed);
  const shown = mode === 'map' ? id : q.guess ? s.d : ''; const d = DRUG.find((x) => x.id === shown); const tr = TRIALS.find((t) => t.id === d?.t); const ph = (c.t / 3) % 1;
  const off = (k: string) => shown === k; const quiet = (ks: string[]) => ks.includes(shown);
  const dots = (n: number, hue: number, x0: number, y0: number, x1: number, y1: number, cut: boolean, key: string) => Array.from({ length: n }, (_, i) => { const f = (i / n + ph) % 1; if (cut && f > 0.5) return null; return <circle key={`${key}${i}`} cx={x0 + (x1 - x0) * f + Math.sin(i * 2.1) * 7} cy={y0 + (y1 - y0) * f} r={3} fill={hsl(hue)} fillOpacity={cut ? 0.5 : 0.95} />; });
  const joint = shown === '' ? 1 : 0.45;
  return (
    <Frame id="target-map" title="The map of targets" sub="Cells of the inflamed lining. Tap a drug and see which line it cuts." src={['rb-eular22', 'rb-ada', 'rb-tcz', 'rb-aba', 'rb-rtx', 'rb-upa']}>
      <div className="mb-3 flex flex-wrap items-center gap-2"><div className="min-w-[200px] flex-1"><Segmented label="" value={mode} options={[{ v: 'map', l: 'Explore' }, { v: 'quiz', l: 'Which drug is it?' }]} onChange={setMode} /></div><PlayBar c={c} label="Let signals flow" /></div>
      <div className="grid gap-4 md:grid-cols-[1.15fr_1fr]">
        <svg viewBox="0 0 360 300" className="h-auto w-full rounded-xl border" role="img" aria-label={d ? `${d.name} blocks ${d.also}` : 'Cells of the inflamed joint lining and their messengers'}>
          <title>{d ? `${d.name}: ${d.also}` : 'Cells of the inflamed joint lining'}</title>
          <g>{/* T cell */}<circle cx={84} cy={62} r={38} fill={hsl(204)} fillOpacity={quiet(['aba']) ? 0.15 : 0.35} stroke={hsl(204)} strokeWidth={1.5} /><circle cx={80} cy={62} r={20} fill={hsl(204)} fillOpacity={0.35} /><text x={80} y={66} fontSize={12} textAnchor="middle" fill="currentColor" fontWeight={600}>T cell</text></g>
          <g>{/* macrophage */}<path d="M232,34q26,-20 58,-8q34,6 36,36q2,34 -34,40q-40,8 -58,-14q-22,-28 -2,-54Z" fill={hsl(28)} fillOpacity={0.28} stroke={hsl(28)} strokeWidth={1.5} /><ellipse cx={290} cy={58} rx={17} ry={12} fill={hsl(28)} fillOpacity={0.35} /><text x={278} y={88} fontSize={12} textAnchor="middle" fill="currentColor" fontWeight={600}>macrophage</text></g>
          {/* contact: antigen and second signal */}
          <path d="M122,52H226" stroke="currentColor" strokeOpacity={0.55} strokeWidth={3} /><circle cx={174} cy={52} r={4} fill="currentColor" /><text x={174} y={42} fontSize={10} textAnchor="middle" fill="currentColor">antigen</text>
          <path d="M120,74H228" stroke={hsl(204)} strokeWidth={3} strokeDasharray={off('aba') ? '3 6' : undefined} strokeOpacity={off('aba') ? 0.4 : 1} /><text x={140} y={off('aba') ? 98 : 88} fontSize={10} fill="currentColor">second signal</text>
          <g opacity={quiet(['aba']) ? 0.35 : 1}><path d="M76,102V148" stroke={hsl(204)} strokeWidth={2} strokeDasharray="4 3" /><text x={84} y={130} fontSize={10} fill="currentColor">help</text></g>
          <g opacity={off('rtx') ? 0.25 : 1}><circle cx={74} cy={190} r={36} fill={hsl(262)} fillOpacity={0.3} stroke={hsl(262)} strokeWidth={1.5} strokeDasharray={off('rtx') ? '4 4' : undefined} /><text x={74} y={186} fontSize={12} textAnchor="middle" fill="currentColor" fontWeight={600}>B cell</text><text x={74} y={201} fontSize={10} textAnchor="middle" fill="currentColor">CD20</text></g>
          {[0, 1, 2].map((i) => <path key={i} d={`M${120 + i * 17},${214 + i * 7}l7,8m0,0l-1,9m1,-9l8,-4`} stroke={hsl(262)} strokeWidth={2} fill="none" opacity={off('rtx') ? 0.35 : 1} />)}<text x={112} y={204} fontSize={10} fill="currentColor">RF, anti-CCP</text>
          {/* joint lining */}
          <path d={`M0,300V${262 - joint * 8}q60,-${10 + joint * 16} 120,-4t120,-6t120,4V300Z`} fill={hsl(352)} fillOpacity={0.15 + joint * 0.35} /><text x={14} y={291} fontSize={11.5} fill="currentColor" fontWeight={600}>{shown === '' ? 'lining: swollen, eating bone' : 'lining: calmer'}</text>
          <rect x={238} y={204} width={108} height={52} rx={14} fill={hsl(150)} fillOpacity={0.18} stroke={hsl(150)} strokeWidth={1.4} /><text x={292} y={250} fontSize={10.5} textAnchor="middle" fill="currentColor">lining cell</text>
          {dots(7, 352, 250, 106, 262, 204, off('tnf'), 'a')}{dots(7, 28, 312, 104, 318, 204, off('il6'), 'b')}<text x={228} y={126} fontSize={11} textAnchor="end" fill="currentColor" fontWeight={600}>TNF</text><text x={332} y={124} fontSize={11} fill="currentColor" fontWeight={600}>IL-6</text>
          <path d="M312,204V214" stroke={hsl(28)} strokeWidth={5} /><path d="M312,214C312,226 296,232 286,234" fill="none" stroke={hsl(150)} strokeWidth={2.4} strokeDasharray={off('jak') ? '2 5' : undefined} /><circle cx={308} cy={224} r={7} fill={hsl(150)} fillOpacity={off('jak') ? 0.3 : 0.9} /><text x={322} y={229} fontSize={10} fill="currentColor">JAK</text>
          <path d="M262,204V214" stroke={hsl(352)} strokeWidth={5} /><path d="M262,214L272,232" stroke="currentColor" strokeOpacity={0.5} strokeWidth={2} />
          {d && <g><circle cx={d.x} cy={d.id === 'aba' ? 74 : d.y} r={11} fill="hsl(var(--background))" stroke={hsl(d.hue)} strokeWidth={3} /><path d={`M${d.x - 6},${(d.id === 'aba' ? 74 : d.y) - 6}l12,12`} stroke={hsl(d.hue)} strokeWidth={3} /></g>}
        </svg>
        <div className="min-w-0 space-y-3">
          {mode === 'map' ? <div className="flex flex-wrap gap-1.5">{DRUG.map((x) => <Chip key={x.id} on={id === x.id} onClick={() => setId(x.id)}>{x.name}</Chip>)}</div> : <><p className="rounded-xl bg-muted/60 p-3 text-sm">{s.ask}</p><Guess q={q} right={s.d} ask="Which drug class?" options={DRUG.map((x) => ({ v: x.id, l: x.name }))} />{q.guess && <><Verdict tone={q.guess === s.d ? 'ok' : 'warn'} title={DRUG.find((x) => x.id === s.d)?.name ?? ''}>{s.why}</Verdict><Next onClick={q.next}>Next clue</Next></>}</>}
          {d && mode === 'map' && <div aria-live="polite" className="space-y-2 text-sm"><p><b>{d.also}.</b> {d.hit}</p><Rows rows={[['Dose', d.dose], ['How soon', d.see], ['Watch', d.catch]]} />{tr && <div><div className="mb-1 text-xs text-muted-foreground">Improved by a fifth, by half, by 70% ({tr.who}, {tr.when}); gray: placebo</div>{tr.on.map((v, i) => <div key={i} className="mb-1 flex items-center gap-2 text-xs"><span className="w-12 shrink-0">ACR{[20, 50, 70][i]}</span><span className="relative h-4 flex-1 overflow-hidden rounded bg-muted"><span className="absolute inset-y-0 left-0 rounded" style={{ width: `${v}%`, background: hsl(d.hue) }} /><span className="absolute inset-y-0 left-0 bg-foreground/35" style={{ width: `${tr.off[i]}%` }} /></span><span className="w-14 shrink-0 text-right tabular-nums">{v} vs {tr.off[i]}</span></div>)}</div>}</div>}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 2b. response as people ───────────── */
function AcrResponse() {
  const [id, setId] = useState('ada'); const [k, setK] = useState<'0' | '1' | '2'>('0'); const t = TRIALS.find((x) => x.id === id) ?? TRIALS[0]; const i = Number(k); const on = t.on[i], off = t.off[i]; const n = nnt(on, off);
  return (
    <Frame id="acr-response" title="What a response rate means" sub="100 people on methotrexate get the new drug. How many reach the mark, and how many would have reached it on placebo?" src={[...new Set(['rb-ada', t.src, 'rb-reflex', 'rb-upa20'])]}>
      <div className="mb-3 space-y-2">{['after methotrexate', 'after a TNF blocker', 'after a biologic'].map((w) => <div key={w} className="flex flex-wrap items-center gap-1.5"><span className="w-full text-xs text-muted-foreground sm:w-36">{w}</span>{TRIALS.filter((x) => x.who === w).map((x) => <Chip key={x.id} on={x.id === id} onClick={() => setId(x.id)}>{x.drug}</Chip>)}</div>)}</div>
      <Segmented label="Improved by at least" value={k} options={[{ v: '0', l: 'a fifth (ACR20)' }, { v: '1', l: 'half (ACR50)' }, { v: '2', l: '70% (ACR70)' }]} onChange={setK} />
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="min-w-0"><Crowd title={`${on} of 100 respond with ${t.drug}, ${off} with placebo`} groups={[{ count: off, label: 'respond on placebo too', hue: 204 }, { count: on - off, label: 'respond because of the drug', hue: 300 }]} /></div>
        <svg viewBox="0 0 360 190" className="h-auto w-full" role="img" aria-label="All eight trials side by side"><title>All eight trials side by side</title>
          {TRIALS.map((x, j) => { const y = 14 + j * 20; const a = 118, w = 2.1; return <g key={x.id} role="button" tabIndex={0} aria-label={`${x.drug}, ${x.who}`} onClick={() => setId(x.id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setId(x.id); } }} className="cursor-pointer" opacity={x.id === id ? 1 : 0.5}><text x={112} y={y + 4} fontSize={10} textAnchor="end" fill="currentColor">{x.drug.replace(' 8 mg/kg', '')}{j > 3 ? ' *' : ''}</text><path d={`M${a + x.off[i] * w},${y}H${a + x.on[i] * w}`} stroke={hsl(300)} strokeWidth={6} strokeOpacity={0.45} /><circle cx={a + x.off[i] * w} cy={y} r={4.5} fill={hsl(204)} /><circle cx={a + x.on[i] * w} cy={y} r={5.5} fill={hsl(300)} /><text x={a + x.on[i] * w + 9} y={y + 4} fontSize={10} fill="currentColor">{x.on[i]}</text></g>; })}
          <text x={118} y={184} fontSize={10} fill="currentColor">blue: placebo; * after a failed biologic</text>
        </svg>
      </div>
      <div className="mt-3"><Verdict tone="info" title={`Treat ${n.toFixed(n < 10 ? 1 : 0)} people for one more response`}>100 ÷ ({on} − {off}) = {n.toFixed(1)}, at {t.when}. {on - off < 10 ? 'Here the interval of the difference is wide: with a deep response this rare, the trial cannot say much.' : ''} The trials differ in people, year and week of counting, so a higher bar in another trial is no proof of a stronger drug. Head to head: upadacitinib 71 vs placebo 36, superior to adalimumab at ACR50; baricitinib 70 vs adalimumab 61; abatacept and adalimumab equal at 2 years.</Verdict></div>
    </Frame>
  );
}

/* ───────────── 2c. JAK risk ───────────── */
const OUTS: { v: Out; l: string }[] = [{ v: 'mace', l: 'Heart, stroke' }, { v: 'cancer', l: 'Cancer' }, { v: 'lung', l: 'Lung cancer' }, { v: 'death', l: 'Death' }, { v: 'dvt', l: 'Leg clot' }];
function JakRisk() {
  const [o, setO] = useState<Out>('cancer'); const [y, setY] = useState(4); const [old, setOld] = useState(true); const [smoke, setSmoke] = useState(true); const [art, setArt] = useState(false); const [tnf, setTnf] = useState(false);
  const r = JAK[o]; const a = Math.round(people(r.tnf, y)), b = Math.max(a, Math.round(people(r.tofa, y))); const low = !old && !smoke && !art; const n = b - a;
  return (
    <Frame id="jak-risk" title="A JAK inhibitor for whom?" sub="Counts come from the trial as a whole: people of 50 or more with a heart risk factor. Below, what later looks into that trial say about your patient." src={['rb-surv', 'rb-tofa', 'rb-hilo', 'rb-ascvd', 'rb-ema']}>
      <Segmented label="Event" value={o} options={OUTS} onChange={setO} />
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <Crowd n={1000} title={`${a} of 1,000 on a TNF blocker, ${b} on tofacitinib in ${y} years`} groups={[{ count: a, label: `with either drug: ${r.l}`, hue: 204 }, { count: n, label: 'more on tofacitinib 5 mg twice a day', hue: 352 }]} />
          <Slider label="Years on the drug" value={y} min={1} max={5} unit=" years" onChange={setY} />
          <Rows rows={[['TNF blocker', `${r.tnf} per 100 patient-years`], ['Tofacitinib', `${r.tofa} per 100 patient-years`], ['One more event for every', n > 0 ? `${Math.round(1000 / n)} people` : 'more than 1,000 people']]} />
        </div>
        <div className="min-w-0 space-y-2">
          <Toggle label="65 or older" on={old} onChange={setOld} /><Toggle label="Smokes or ever smoked" on={smoke} onChange={setSmoke} /><Toggle label="Past heart attack, stroke or artery disease" on={art} onChange={setArt} /><Toggle label="A TNF blocker has failed or was not tolerated" on={tnf} onChange={setTnf} />
          <svg viewBox="0 0 360 86" className="h-auto w-full" role="img" aria-label={low ? 'Risk ratio about 1' : 'Risk ratio 1.4 to 5.2'}><title>{low ? 'Risk ratio about 1' : 'Risk ratio 1.4 to 5.2'}</title>
            {(() => { const sx = (v: number) => 40 + (Math.log2(v) + 1) * 80; return <g><path d="M40,52H340" stroke="currentColor" strokeOpacity={0.4} />{[0.5, 1, 2, 4].map((v) => <g key={v}><path d={`M${sx(v)},48V56`} stroke="currentColor" /><text x={sx(v)} y={70} fontSize={10} textAnchor="middle" fill="currentColor">{v}</text></g>)}<path d={`M${sx(1)},20V56`} stroke="currentColor" strokeDasharray="3 3" />{low ? <circle cx={sx(1)} cy={36} r={8} fill={hsl(150)} /> : <rect x={sx(1.41)} y={28} width={sx(5.19) - sx(1.41)} height={16} rx={8} fill={hsl(352)} fillOpacity={0.75} />}<text x={40} y={14} fontSize={10.5} fill="currentColor">{low ? 'about 1.0: no extra risk seen' : 'ratios 1.4 to 5.2 across the outcomes'}</text><text x={190} y={84} fontSize={10} textAnchor="middle" fill="currentColor">tofacitinib against a TNF blocker</text></g>; })()}
          </svg>
        </div>
      </div>
      <div className="mt-3"><Verdict tone={!tnf || art ? 'stop' : low ? 'ok' : 'warn'} title={!tnf ? 'Not yet: the US label asks for a failed TNF blocker first' : art ? 'Look hard for another drug' : low ? 'A fair choice, with the warnings said aloud' : 'Only if nothing else will do'}>
        {art && 'With past artery disease 8.3 of 100 had a heart event on 5 mg twice a day, 4.2 on a TNF blocker; without it 2.4 vs 2.3. '}{(old || smoke) ? 'Age 65 and over, or any smoking, marked the people who were harmed more. Europe keeps the class for them only when no alternative is left. ' : 'Under 65 and never a smoker: no added risk seen over 6 years. '}These are later looks into one trial of one drug; the warning covers the class. Also ask about past clots, shingles vaccine and pregnancy: <Go id="biologics-jak">biologics and JAK safety</Go>.
      </Verdict></div>
    </Frame>
  );
}

/* ───────────── 2d. the taper run ───────────── */
function TaperRun() {
  const [k, setK] = useState<'t' | 'c'>('t'); const [plan, setPlan] = useState<Taper>('stopT'); const [seed, setSeed] = useState(1); const c = useClock({ rate: 2, max: 12 }); const [bet, setBet] = useState(30); const [shown, setShown] = useState(false);
  const list: Taper[] = k === 't' ? ['keepT', 'stopT', 'taperT'] : ['keepC', 'halfC']; const T = TAPER[plan]; const f = useMemo(() => flares(T.p, seed), [T.p, seed]); const now = Math.min(12, c.t); const hit = f.filter((x) => x <= now).length; const end = now >= 12;
  const choose = (p: Taper) => { setPlan(p); c.reset(); setShown(false); };
  const step = (p: Taper) => { const g = [...flares(TAPER[p].p, seed)].filter((x) => x <= 12).sort((a, b) => a - b); const pts: [number, number][] = [[0, 100]]; g.forEach((t, i) => { if (t <= now) pts.push([t, 100 - i], [t, 99 - i]); }); pts.push([now, 100 - g.filter((t) => t <= now).length]); return pts; };
  return (
    <Frame id="taper-run" title="In remission: go down or stay?" sub="100 people, 12 months. Bet first, then run. Final shares come from the trials; the pace in between is a model." src={['rb-poet', 'rb-rewtnf', 'rb-rewcs', 'rb-acr21', 'rb-eularpr']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <Segmented label="Remission on" value={k} options={[{ v: 't', l: 'a TNF blocker' }, { v: 'c', l: 'pills only' }]} onChange={(v) => { setK(v); choose(v === 't' ? 'stopT' : 'halfC'); }} />
          <div className="flex flex-wrap gap-1.5">{list.map((p) => <Chip key={p} on={plan === p} onClick={() => choose(p)}>{TAPER[p].l}</Chip>)}</div>
          <Slider label="Your bet: flares in 12 months" value={bet} min={0} max={100} unit=" of 100" onChange={(v) => { if (!shown) setBet(v); }} hint={shown ? 'Bet locked. Choose a plan to bet again.' : undefined} />
          <div className="flex flex-wrap gap-2"><Button variant="soft" onClick={() => { setShown(true); if (end) c.setT(0); c.setRunning(!c.running); }}>{c.running ? <><Pause className="h-4 w-4" /> Pause</> : <><Play className="h-4 w-4" /> Run the year</>}</Button><Button variant="outline" onClick={() => { setShown(true); c.setRunning(false); c.setT(12); }}>Jump to the end</Button><Next onClick={() => { setSeed((s) => s + 1); c.reset(); setShown(false); }}>New 100</Next></div>
          <svg viewBox="0 0 360 170" className="h-auto w-full" role="img" aria-label={`${hit} of 100 have flared by month ${now.toFixed(0)}`}><title>{`${hit} of 100 have flared by month ${now.toFixed(0)}`}</title>
            {f.map((t, i) => { const x = 14 + (i % 20) * 17.4, y = 16 + Math.floor(i / 20) * 33; const on = t <= now; return <g key={i} fill={on ? hsl(352) : hsl(150)} fillOpacity={on ? 1 : 0.55}><circle cx={x} cy={y} r={4} /><rect x={x - 4.5} y={y + 5.5} width={9} height={13} rx={3.5} />{on && <path d={`M${x - 5},${y + 22}H${x + 5}`} stroke={hsl(352)} strokeWidth={2} />}</g>; })}
          </svg>
          <p className="text-xs text-muted-foreground">Red and underlined: flared. Month {now.toFixed(0)}.</p>
        </div>
        <div className="min-w-0 space-y-3">
          <Trend title="Share still without a flare" x={[0, 12]} y={[0, 100]} xLabel="months" yLabel="of 100 still well" xTicks={[0, 3, 6, 9, 12]} yTicks={[0, 25, 50, 75, 100]} series={list.map((p) => ({ name: TAPER[p].l, pts: step(p), hue: TAPER[p].hue, faint: p !== plan, dash: p !== plan }))} />
          <Key items={list.map((p) => ({ label: TAPER[p].l, hue: TAPER[p].hue, dash: p !== plan }))} />
          <Verdict tone={!end ? 'info' : T.p < 20 ? 'ok' : 'warn'} title={end ? `${hit} of 100 flared (${T.src}). You bet ${bet}.` : 'Bet, then run'}>
            {end ? <>{Math.abs(bet - hit) <= 8 ? 'Close. ' : bet < hit ? 'More than you thought. ' : 'Fewer than you thought. '}{plan === 'stopT' ? 'Among 195 who restarted within 26 weeks of stopping, 85 of 100 had low activity again by 6 months, after a median of 12 weeks.' : plan === 'taperT' ? 'Kept on treatment, 5 of 100 flared in the same trial, which had only 84 people.' : plan === 'halfC' ? 'At 3 years 57 of 100 were still without a flare on half dose, 80 on full dose, 38 when the half dose was then stopped.' : 'Even on full treatment some flare. Staying is what both guidelines now prefer.'}</> : 'At target for at least 6 months, steroid gone: only then is this talk due.'}
          </Verdict>
          <p className="text-sm">If you go down: one drug at a time, a visit at 3 months, a phone number for flares, and the old dose back within days. Which one first? With methotrexate plus a biologic the US guideline lowers methotrexate first, conditionally.</p>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 3a. the body tour ───────────── */
type Urg = 'now' | 'week' | 'visit';
interface Organ { id: string; name: string; x: number; y: number; hue: number; often: string; ask: string; test: string; urg: string }
const ORGANS: Organ[] = [
  { id: 'eye', name: 'Eye', x: 168, y: 40, hue: 204, often: 'dry eye in at least 10 of 100; episcleritis in under 1', ask: 'Any deep eye pain, or pain that wakes you?', test: 'Vision, color of the white, phenylephrine drops, slit lamp', urg: 'Deep pain or a violet eye: today' },
  { id: 'mood', name: 'Mood', x: 146, y: 24, hue: 300, often: 'major depression in 17 of 100', ask: 'Down, or no joy, on most days? Any thoughts of ending your life?', test: 'PHQ-9, and a direct question about suicide', urg: 'Plan or intent: same day; 988 in the US' },
  { id: 'lung', name: 'Lung walls', x: 134, y: 116, hue: 262, often: 'scarring in 7.7 of 100 over a lifetime', ask: 'Short of breath on stairs? Dry cough?', test: 'HRCT and lung function with DLCO; listen at the bases', urg: 'New breathlessness: this week; low oxygen: now' },
  { id: 'pleura', name: 'Pleura', x: 112, y: 146, hue: 230, often: 'pain or effusion in 3 to 5 of 100', ask: 'Does a deep breath hurt?', test: 'Film or ultrasound; fluid for cells, glucose, culture', urg: 'This week; with fever: now' },
  { id: 'heart', name: 'Heart and its sac', x: 172, y: 130, hue: 352, often: 'half again the risk of heart attack; painful pericarditis in under 10 of 100', ask: 'Chest pain, pressure, or worse lying flat?', test: 'ECG, echo; risk score every 5 years, lipids when quiet', urg: 'Chest pain: now' },
  { id: 'spleen', name: 'Spleen and blood', x: 192, y: 172, hue: 28, often: 'anemia is the commonest finding; Felty syndrome is rare', ask: 'Many infections? Fever?', test: 'Blood count with differential, smear, ferritin with CRP', urg: 'Low neutrophils with fever: now' },
  { id: 'kidney', name: 'Kidney', x: 138, y: 196, hue: 186, often: 'amyloid after years of high CRP; rare today', ask: 'Swollen legs? Foamy urine?', test: 'Urine albumin and creatinine', urg: 'Protein in the urine: weeks' },
  { id: 'skin', name: 'Skin nodules', x: 80, y: 156, hue: 38, often: 'up to 30 of 100, nearly all with RF', ask: 'Lumps at the elbow?', test: 'Look and feel; biopsy only if odd', urg: 'Next visit' },
  { id: 'nerve', name: 'Nerve and vessel', x: 128, y: 330, hue: 340, often: 'vasculitis: rare, a median of 11 years in', ask: 'Sudden foot or wrist drop? Ulcers, purple spots?', test: 'Strength, skin, urine; nerve study and biopsy', urg: 'Sudden drop: now' },
  { id: 'bone', name: 'Bone', x: 176, y: 262, hue: 150, often: 'thins with inflammation, steroids and rest', ask: 'Any break from a small fall? Height loss?', test: 'Bone density, vitamin D, fall check', urg: 'Next visit' },
];
const TALK: { say: string; o: string; u: Urg; why: string }[] = [
  { say: '"My left foot slaps the floor since this morning." Purple dots on both shins.', o: 'nerve', u: 'now', why: 'Sudden nerve loss with purpura is vasculitis until shown otherwise.' },
  { say: '"The pain in my eye bores into my temple. I was up at three."', o: 'eye', u: 'now', why: 'Deep pain that wakes: scleritis. Eye doctor today.' },
  { say: '"I need two stops on the stairs since spring. No cough." Crackles at both bases, oxygen 95%.', o: 'lung', u: 'week', why: 'Symptoms and crackles: HRCT and lung function now, not at the yearly visit.' },
  { say: '"I have had these firm lumps on my elbow for a year. They do not hurt."', o: 'skin', u: 'visit', why: 'Typical nodules. They point to positive RF, so review the rest calmly.' },
  { say: '"Third skin infection since New Year." Fever 38.9 C, neutrophils 600.', o: 'spleen', u: 'now', why: 'Fever with low neutrophils is an emergency; look for Felty syndrome afterwards.' },
  { say: '"I sleep badly, nothing is fun. No, I do not think of dying." PHQ-9 is 13.', o: 'mood', u: 'week', why: 'Moderate depression without danger today: treat it, see the patient soon.' },
  { say: '"Pressure behind the breastbone for an hour, down my arm."', o: 'heart', u: 'now', why: 'A heart attack until shown otherwise. The risk here is half again the usual.' },
  { say: '"I tripped on the rug and broke my wrist." Prednisone 5 mg for 3 years.', o: 'bone', u: 'visit', why: 'Once the break is treated: bone density and a bone drug. Every steroid month counts.' },
  { say: '"My eyes feel like sand every evening, both of them." Vision is normal, no pain.', o: 'eye', u: 'visit', why: 'Dry eye. Tears by day, gel at night; ask about a dry mouth.' },
  { say: '"A stitch on the right with each deep breath for 2 weeks." No fever, dull at the base.', o: 'pleura', u: 'week', why: 'An effusion needs a sample: rheumatoid fluid and pus both have low glucose.' },
  { say: '"My ankles swell and the urine foams." CRP has been high for 15 years.', o: 'kidney', u: 'week', why: 'Heavy protein loss: think of amyloid and of drug harm.' },
];
const URG: { v: Urg; l: string }[] = [{ v: 'now', l: 'Today' }, { v: 'week', l: 'Within days' }, { v: 'visit', l: 'Next visit' }];
function BodyTour() {
  const [mode, setMode] = useState<'tour' | 'quiz'>('tour'); const [at, setAt] = useState('lung'); const [seen, setSeen] = useState<string[]>(['lung']); const q = useQuiz<Urg>(1); const [org, setOrg] = useState<string | null>(null); const s = pick(TALK, q.seed);
  const o = ORGANS.find((x) => x.id === at) ?? ORGANS[0]; const tap = (id: string) => { if (mode === 'tour') { setAt(id); setSeen((v) => (v.includes(id) ? v : [...v, id])); } else if (!org) setOrg(id); };
  const lit = (id: string) => (mode === 'tour' ? id === at : org ? id === s.o || id === org : false);
  return (
    <Frame id="body-tour" title="The disease outside the joints" sub="Tour the ten places. Then play the visit: which organ speaks, and how fast?" src={['rb-exra', 'rb-ildlife', 'rb-exrev', 'rb-exrev2', 'rb-rv', 'rb-mood', 'rb-scler']}>
      <Segmented value={mode} options={[{ v: 'tour', l: 'Tour' }, { v: 'quiz', l: 'Listen and decide' }]} onChange={(v) => { setMode(v); setOrg(null); }} />
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <svg viewBox="0 0 310 372" className="mx-auto h-auto w-full max-w-[360px]" role="group" aria-label="Ten organs that the disease can reach">
          <title>Ten organs that the disease can reach</title>
          <g className="text-muted-foreground" fill="currentColor" fillOpacity={0.14} stroke="currentColor" strokeOpacity={0.35}>
            <circle cx={155} cy={36} r={27} /><rect x={146} y={62} width={18} height={14} /><rect x={103} y={76} width={104} height={142} rx={26} /><rect x={81} y={82} width={26} height={136} rx={13} transform="rotate(12 94 90)" /><rect x={203} y={82} width={26} height={136} rx={13} transform="rotate(-12 216 90)" /><rect x={112} y={214} width={34} height={140} rx={16} /><rect x={164} y={214} width={34} height={140} rx={16} />
          </g>
          <g pointerEvents="none"><path d="M126,92q-18,22 -16,58q18,8 32,-2v-50q-6,-12 -16,-6Z" fill={hsl(262)} fillOpacity={0.22} /><path d="M186,92q18,22 16,58q-10,6 -20,2q2,-18 -14,-24v-30q8,-12 18,-6Z" fill={hsl(262)} fillOpacity={0.22} /><ellipse cx={168} cy={132} rx={15} ry={19} fill={hsl(352)} fillOpacity={0.3} transform="rotate(-25 168 132)" /><ellipse cx={194} cy={172} rx={10} ry={14} fill={hsl(28)} fillOpacity={0.4} /><ellipse cx={138} cy={194} rx={8} ry={13} fill={hsl(186)} fillOpacity={0.4} /><path d="M181,226V300" stroke={hsl(150)} strokeWidth={9} strokeOpacity={0.35} strokeLinecap="round" /><path d="M129,226V346" stroke={hsl(340)} strokeWidth={2} strokeDasharray="4 3" /></g>
          {ORGANS.map((x, i) => { const on = lit(x.id); return <g key={x.id} role="button" tabIndex={0} aria-pressed={on} aria-label={x.name} onClick={() => tap(x.id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(x.id); } }} className="cursor-pointer outline-none"><circle cx={x.x} cy={x.y} r={15} fill="transparent" /><circle cx={x.x} cy={x.y} r={on ? 12 : 9.5} fill={hsl(x.hue, 65, 42)} stroke={on ? 'hsl(var(--foreground))' : 'hsl(var(--background))'} strokeWidth={on ? 3 : 1.5} /><text x={x.x} y={x.y + 3.8} fontSize={11} fontWeight={700} textAnchor="middle" fill={ink(x.hue, 65, 42)}>{i + 1}</text></g>; })}
          <text x={4} y={14} fontSize={11} fill="currentColor">right</text><text x={306} y={14} fontSize={11} textAnchor="end" fill="currentColor">left</text>
        </svg>
        <div className="min-w-0 space-y-3">
          {mode === 'tour' ? <><div className="flex flex-wrap gap-1">{ORGANS.map((x, i) => <button key={x.id} type="button" aria-pressed={at === x.id} onClick={() => tap(x.id)} className={cn('rounded-lg border px-2 py-1 text-xs', at === x.id ? 'border-primary bg-primary/15 font-semibold' : 'hover:bg-muted')}>{i + 1} {x.name}{seen.includes(x.id) ? ' ✓' : ''}</button>)}</div><div aria-live="polite" className="space-y-2"><h4 className="font-semibold">{o.name}</h4><Rows rows={[['How often', o.often], ['Test', o.test], ['How fast', o.urg]]} /><p className="rounded-xl bg-muted/60 p-3 text-sm"><b>Ask:</b> {o.ask}</p></div><p className="text-xs text-muted-foreground">{seen.length} of 10 seen. These ten questions fit into one yearly visit.</p></> : <>
            <p className="rounded-xl bg-muted/60 p-3 text-sm">{s.say}</p>
            <div><div className="mb-1 text-sm font-medium">1. Tap the organ</div><div className="flex flex-wrap gap-1">{ORGANS.map((x, i) => <button key={x.id} type="button" disabled={!!org} onClick={() => tap(x.id)} className={cn('rounded-lg border px-2 py-1 text-xs', org && x.id === s.o ? 'border-emerald-500 ring-2 ring-emerald-500' : org === x.id ? 'border-rose-500 ring-2 ring-rose-500' : 'hover:bg-muted')}>{i + 1} {x.name}</button>)}</div></div>
            <Guess q={q} ask="2. How soon must someone act?" options={URG} right={s.u} />
            {org && q.guess && <><Verdict tone={org === s.o && q.guess === s.u ? 'ok' : 'warn'} title={`${ORGANS.find((x) => x.id === s.o)?.name}: ${URG.find((x) => x.v === s.u)?.l.toLowerCase()}`}>{s.why}</Verdict><Next onClick={() => { q.next(); setOrg(null); }}>Next complaint</Next></>}</>}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 3b. lung finder ───────────── */
const PAT: Record<Slice, { l: string; d: string }> = { uip: { l: 'UIP', d: 'Stacked holes with thick walls and coarse lines at the back and the outer edge. The commonest pattern in this disease (59 of 100 in a Finnish series).' }, nsip: { l: 'NSIP', d: 'Even gray haze and fine lines on both sides that leave a dark rim at the very edge. 14 of 100 in that series.' }, normal: { l: 'Normal', d: 'Dark lung with white vessel dots that thin out toward the edge.' }, emph: { l: 'Emphysema', d: 'Black holes without a wall, scattered through the middle and the upper lung. Smoke, not arthritis; the two often sit side by side.' } };
function CtSlice({ kind, seed, title }: { kind: Slice; seed: number; title: string }) {
  const lungs = useMemo(() => [slice(kind, seed * 2 + 1), slice(kind, seed * 2 + 2)], [kind, seed]); const cx = [104, 256];
  return (
    <svg viewBox="0 0 360 250" className="h-auto w-full rounded-xl" role="img" aria-label={title}>
      <title>{title}</title><rect width={360} height={250} fill="hsl(220 20% 6%)" />
      <ellipse cx={180} cy={124} rx={172} ry={114} fill="hsl(220 6% 40%)" /><ellipse cx={180} cy={122} rx={162} ry={104} fill="hsl(220 6% 56%)" />
      {cx.map((x, s) => <g key={s} transform={`translate(${x} ${s === 1 ? 128 : 126})`}><ellipse rx={66} ry={84} fill="hsl(220 10% 12%)" />
        {lungs[s].map((m, i) => { const X = m.x * 66, Y = m.y * 84, r = m.r * 72; return m.k === 'vessel' ? <circle key={i} cx={X} cy={Y} r={Math.max(1, r * 1.2)} fill="hsl(220 8% 78%)" /> : m.k === 'haze' ? <circle key={i} cx={X} cy={Y} r={r} fill="hsl(220 6% 62%)" fillOpacity={0.24} /> : m.k === 'line' ? <path key={i} d={`M${X - r},${Y - r * 0.4}L${X},${Y + r * 0.2}L${X + r},${Y - r * 0.5}`} fill="none" stroke="hsl(220 6% 74%)" strokeWidth={kind === 'uip' ? 1.7 : 0.9} strokeOpacity={0.8} /> : m.k === 'hole' ? <circle key={i} cx={X} cy={Y} r={r} fill="hsl(220 10% 5%)" stroke="hsl(220 6% 80%)" strokeWidth={1.7} /> : <circle key={i} cx={X} cy={Y} r={r} fill="hsl(220 20% 1%)" />; })}</g>)}
      <path d="M164,54q18,-14 40,4q14,30 34,58q2,30 -34,34q-24,2 -34,-14q-14,-44 -6,-82Z" fill="hsl(220 6% 66%)" /><circle cx={196} cy={188} r={11} fill="hsl(220 6% 70%)" /><ellipse cx={176} cy={206} rx={20} ry={16} fill="hsl(220 5% 90%)" /><path d="M170,218h12l-3,16h-6Z" fill="hsl(220 5% 88%)" /><circle cx={178} cy={76} r={9} fill="hsl(220 10% 8%)" />
      <text x={14} y={18} fontSize={11} fill="hsl(220 10% 85%)">right</text><text x={346} y={18} fontSize={11} textAnchor="end" fill="hsl(220 10% 85%)">left</text><text x={180} y={246} fontSize={10} textAnchor="middle" fill="hsl(220 10% 85%)">back (spine)</text>
    </svg>
  );
}
const LUNG: { l: string; v: Lung }[] = [{ l: 'Retired roofer', v: { late: true, male: true, smoke: true, ab: true, active: true, heavy: false, cough: false } }, { l: 'Student, 24', v: { late: false, male: false, smoke: false, ab: false, active: false, heavy: false, cough: false } }, { l: 'Cook with dry cough', v: { late: true, male: false, smoke: false, ab: true, active: false, heavy: true, cough: true } }];
function IldFinder() {
  const [x, setX] = useState<Lung>(LUNG[0].v); const n = lungCount(x); const q = useQuiz<Slice>(5); const right = pick(SLICES, q.seed);
  const f: [keyof Lung, string][] = [['late', 'Older at onset'], ['male', 'Male'], ['smoke', 'Smoker, now or past'], ['ab', 'High RF or anti-CCP'], ['active', 'High disease activity'], ['heavy', 'High body mass index'], ['cough', 'Breathless, dry cough or crackles']];
  return (
    <Frame id="ild-finder" title="Find the lung before it scars" sub="First decide who needs a scan, then read the slice. Slices are drawn from a seed: endless, schematic, seen from the feet." src={['rb-ildscreen', 'rb-ers', 'rb-ildscore', 'rb-uip', 'rb-ildtx']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <Presets items={LUNG} onPick={setX} label="Person:" />
          <div className="flex flex-wrap gap-1.5">{f.map(([k, l]) => <Chip key={k} on={x[k]} onClick={() => setX((o) => ({ ...o, [k]: !o[k] }))}>{l}</Chip>)}</div>
          <svg viewBox="0 0 360 50" className="h-auto w-full" role="img" aria-label={`${n} of 6 risk factors`}><title>{`${n} of 6 risk factors`}</title>{Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${14 + i * 56},42V20q0,-12 12,-12q10,0 10,12V42Z M${40 + i * 56},42V20q0,-12 12,-12q10,0 10,12V42Z`} transform={`translate(${-i * 0.5} 0)`} fill={i < n ? hsl(262) : 'currentColor'} fillOpacity={i < n ? 0.9 : 0.15} />)}</svg>
          <Verdict tone={x.cough ? 'stop' : n === 0 ? 'ok' : 'warn'} title={x.cough ? 'Test now: this is no longer screening' : n === 0 ? 'No scan today' : `${n} risk ${n === 1 ? 'factor' : 'factors'}: screen at diagnosis`}>
            {x.cough ? 'HRCT and lung function (spirometry, volumes, DLCO) this week, oxygen at rest and on stairs.' : n === 0 ? 'Ask about breath and cough and listen at the bases every year. The US guideline does not scan everyone.' : 'US: lung function with DLCO and HRCT together. Europe: HRCT, which lung function must not replace. Repeat lung function yearly when the risk is high.'} Never a chest film, a walk test or bronchoscopy as the screen. {!x.cough && n >= 3 && 'In two groups of patients without symptoms, CT found silent disease in 17 and 19 of 100. '}The guidelines list factors; they set no point score.
          </Verdict>
        </div>
        <div className="min-w-0 space-y-3">
          <CtSlice kind={right} seed={q.seed} title={q.guess ? `CT slice: ${PAT[right].l}` : 'CT slice to read'} />
          <Guess q={q} ask="What pattern is it?" options={[{ v: 'nsip', l: 'NSIP' }, { v: 'normal', l: 'Normal' }, { v: 'uip', l: 'UIP' }, { v: 'emph', l: 'Emphysema' }]} right={right} />
          {q.guess && <><Verdict tone={q.guess === right ? 'ok' : 'warn'} title={PAT[right].l}>{PAT[right].d} {right === 'uip' ? 'If it progresses: nintedanib or pirfenidone.' : right === 'nsip' ? 'First drugs: mycophenolate, azathioprine, rituximab or cyclophosphamide.' : ''}</Verdict><Next onClick={q.next}>Next slice</Next></>}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 3c. the red eye ───────────── */
type Eye = 'dry' | 'epi' | 'scl' | 'uve' | 'thin';
const EYES: Record<Eye, { l: string; go: Urg; pain: string; light: string; see: string; vision: string; why: string; next: string }> = {
  dry: { l: 'Dry eye', go: 'visit', pain: 'sandy, worse at night, both eyes', light: 'a little', see: 'clears after a blink', vision: '20/20', why: 'Both eyes, sand, no deep pain. Tears, gel at night, and a question about a dry mouth.', next: 'Tears; eye clinic if they do not help' },
  epi: { l: 'Episcleritis', go: 'week', pain: 'mild, tender to touch', light: 'a little', see: 'normal', vision: '20/20', why: 'Bright red, mild, and the drops pale it. It clears in 2 to 3 weeks. A first episode still deserves an eye examination.', next: 'Cool compress, tears, NSAID by mouth if needed' },
  scl: { l: 'Scleritis', go: 'now', pain: 'boring, into the jaw, wakes at 3 a.m.', light: 'often', see: 'may blur', vision: '20/40', why: 'Violet, deep pain, and the crossing vessels stay full after the drops. Vision and the wall of the eye are at stake.', next: 'Eye doctor today; NSAID or steroid by mouth; step up the arthritis drugs' },
  uve: { l: 'Anterior uveitis', go: 'now', pain: 'aching', light: 'strongly, even light in the other eye', see: 'blurred', vision: '20/50', why: 'A ring of red around the iris, a small pupil and pain from light. In adults think of spondyloarthritis more than of rheumatoid arthritis.', next: 'Eye doctor today; look for a cause' },
  thin: { l: 'Scleromalacia', go: 'now', pain: 'none', light: 'no', see: 'slightly blurred', vision: '20/30', why: 'The white has thinned until the blue layer below shows. Painless, late disease, and the eye can open from a small knock.', next: 'Eye doctor today; shield; look for vasculitis' },
};
const EYE_IDS: Eye[] = ['scl', 'epi', 'uve', 'dry', 'thin'];
function RedEye() {
  const q = useQuiz<Eye>(0); const [drops, setDrops] = useState(false); const [go, setGo] = useState<Urg | null>(null); const k = pick(EYE_IDS, q.seed); const e = EYES[k];
  const lines = useMemo(() => { const R = rng(q.seed * 53 + 9); return Array.from({ length: 30 }, (_, i) => ({ a: (i / 30) * 6.283 + R() * 0.15, w: R() * 8 - 4, l: R(), deep: i % 2 === 0 })); }, [q.seed]);
  const tint = k === 'scl' ? 'hsl(330 45% 78%)' : k === 'epi' ? (drops ? 'hsl(0 20% 95%)' : 'hsl(0 70% 88%)') : k === 'uve' ? 'hsl(0 30% 94%)' : 'hsl(30 20% 96%)';
  return (
    <Frame id="red-eye-ra" title="Which red eye goes today?" sub="A person with rheumatoid arthritis and a complaint from one eye. Look, use the drops, decide." src={['rb-scler', 'rb-episc', 'rb-exrev']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <svg viewBox="0 0 360 210" className="h-auto w-full rounded-xl border" role="img" aria-label={drops ? 'The eye 10 minutes after phenylephrine' : 'The eye before drops'}>
            <title>{drops ? 'The eye after phenylephrine drops' : 'The eye before drops'}</title>
            <defs><clipPath id={`lid-${q.seed}`}><path d="M20,112Q180,-14 340,112Q180,226 20,112Z" /></clipPath></defs>
            <g clipPath={`url(#lid-${q.seed})`}><rect width={360} height={210} fill={tint} />
              {k === 'thin' && <><ellipse cx={92} cy={104} rx={30} ry={20} fill="hsl(225 45% 45%)" fillOpacity={0.75} /><ellipse cx={92} cy={104} rx={18} ry={11} fill="hsl(228 50% 30%)" fillOpacity={0.8} /></>}
              {lines.map((v, i) => {
                const near = k === 'uve'; const show = k === 'scl' || k === 'epi' ? true : k === 'dry' ? i % 3 === 0 : near ? true : i % 5 === 0; if (!show) return null;
                const r0 = 52, r1 = near ? 70 : 128 + v.l * 30; const c = Math.cos(v.a), s = Math.sin(v.a) * 0.72; const deep = k === 'scl' && v.deep; const pale = drops && !deep && !near;
                return <path key={i} d={`M${180 + c * r0},${108 + s * r0}Q${180 + c * ((r0 + r1) / 2) + v.w * (deep ? 3 : 1.4)},${108 + s * ((r0 + r1) / 2) + v.w * 2} ${180 + c * r1},${108 + s * r1}`} fill="none" stroke={deep ? 'hsl(310 55% 38%)' : near ? 'hsl(340 65% 45%)' : 'hsl(0 80% 48%)'} strokeWidth={deep ? 3.4 : near ? 2.6 : 1.8} strokeOpacity={pale ? 0.1 : k === 'dry' ? 0.5 : 0.9} />;
              })}
              {k === 'scl' && lines.slice(0, 8).map((v, i) => <path key={`x${i}`} d={`M${36 + (i % 4) * 22},${80 + i * 6}q22,${8 + v.w} 44,-4M${242 + (i % 4) * 18},${76 + i * 7}q20,${-8 + v.w} 42,6`} fill="none" stroke="hsl(300 45% 42%)" strokeWidth={2.4} strokeOpacity={0.6} />)}
            </g>
            <circle cx={180} cy={108} r={50} fill="hsl(30 45% 34%)" stroke="hsl(30 40% 20%)" strokeWidth={2} />{Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * 6.283; return <path key={i} d={`M${180 + Math.cos(a) * 26},${108 + Math.sin(a) * 26}L${180 + Math.cos(a) * 46},${108 + Math.sin(a) * 46}`} stroke="hsl(32 45% 48%)" strokeWidth={1.2} />; })}
            <circle cx={180} cy={108} r={k === 'uve' ? 9 : drops ? 27 : 17} fill="hsl(230 30% 8%)" /><circle cx={192} cy={94} r={5} fill="hsl(0 0% 100%)" fillOpacity={0.85} />
            <path d="M20,112Q180,-14 340,112Q180,226 20,112Z" fill="none" stroke="hsl(20 30% 45%)" strokeWidth={5} /><text x={180} y={206} fontSize={11} textAnchor="middle" fill="currentColor">{drops ? 'minutes after phenylephrine 10%' : 'before drops'}</text>
          </svg>
          <Toggle label="Phenylephrine drops" hint="used by an eye examiner; it closes the upper vessels" on={drops} onChange={setDrops} />
          <Rows rows={[['Pain', e.pain], ['Light hurts', e.light], ['Vision', `${e.vision}, ${e.see}`]]} />
        </div>
        <div className="min-w-0 space-y-3">
          <Guess q={q} ask="1. What is it?" options={EYE_IDS.map((v) => ({ v, l: EYES[v].l }))} right={k} />
          <div><div className="mb-1.5 text-sm font-medium">2. When does an eye doctor see it?</div><div className="flex flex-wrap gap-1.5">{URG.map((u) => <Chip key={u.v} on={go === u.v} disabled={!!go} tone={go ? (u.v === e.go ? 'right' : u.v === go ? 'wrong' : undefined) : undefined} onClick={() => setGo(u.v)}>{u.l}</Chip>)}</div></div>
          {q.guess && go && <><Verdict tone={e.go === 'now' ? 'stop' : e.go === 'week' ? 'warn' : 'ok'} title={`${e.l}: ${URG.find((u) => u.v === e.go)?.l.toLowerCase()}`}>{e.why} <b>Next:</b> {e.next}.</Verdict><Next onClick={() => { q.next(); setGo(null); setDrops(false); }}>Next eye</Next></>}
          <p className="text-sm text-muted-foreground">Never send steroid drops home without an eye examination. A child with juvenile arthritis can have uveitis in a white, painless eye: <Go id="jia-uveitis">screening by calendar</Go>.</p>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 3d. heart factor ───────────── */
const HEART: { l: string; v: { base: number; counted: boolean; flare: boolean } }[] = [{ l: 'Teacher, 52', v: { base: 5, counted: false, flare: false } }, { l: 'Smoker, 61', v: { base: 14, counted: false, flare: true } }, { l: 'UK score (counts RA)', v: { base: 12, counted: true, flare: false } }];
function HeartFactor() {
  const [x, setX] = useState(HEART[0].v); const on = heart(x.base, x.counted); const a = Math.round(x.base), b = Math.round(on) - a; const cut = (v: number) => (v >= 10 ? 'high' : v >= 5 ? 'intermediate' : v >= 3 ? 'borderline' : 'low'); const moved = cut(on) !== cut(x.base);
  return (
    <Frame id="heart-factor" title="Half again the heart risk" sub="Put in the 10-year risk from the score you use. If the score does not know about the arthritis, Europe multiplies by 1.5." src={['rb-cveular', 'rb-cvrev', 'rb-cvtest', 'rb-lipid']}>
      <Presets items={HEART} onPick={setX} label="Person:" />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <Slider label="10-year risk from the score" value={x.base} min={1} max={40} unit="%" onChange={(base) => setX({ ...x, base })} />
          <Toggle label="This score already counts rheumatoid arthritis" hint="for example the UK score QRISK3" on={x.counted} onChange={(counted) => setX({ ...x, counted })} />
          <Toggle label="The lipids were drawn during a flare" on={x.flare} onChange={(flare) => setX({ ...x, flare })} />
          <Plot x={[0, 40]} y={[0, 60]} xTicks={[0, 10, 20, 30, 40]} yTicks={[0, 5, 10, 20, 40, 60]} xLabel="risk from the score, %" yLabel="risk to act on, %" title={`${x.base}% becomes ${r1(on)}%`} h={200}>
            {(sx, sy) => <g><path d={pathOf([[0, 0], [40, 40]], sx, sy)} stroke="currentColor" strokeOpacity={0.4} strokeDasharray="4 3" fill="none" /><path d={pathOf([[0, 0], [40, 60]], sx, sy)} stroke={hsl(352)} strokeWidth={2.4} fill="none" /><path d={`M${sx(x.base)},${sy(0)}V${sy(on)}H${sx(0)}`} stroke={hsl(262)} strokeDasharray="3 3" fill="none" /><circle cx={sx(x.base)} cy={sy(on)} r={6} fill={hsl(262)} /><text x={sx(23)} y={sy(43)} fontSize={10.5} textAnchor="end" fill="currentColor">times 1.5</text><text x={sx(38)} y={sy(28)} fontSize={10.5} textAnchor="end" fill="currentColor">as scored</text></g>}
          </Plot>
        </div>
        <div className="min-w-0 space-y-3">
          <Crowd title={`${a} of 100 from the score, ${b} more from the arthritis`} groups={[{ count: a, label: 'of 100 by the score', hue: 204 }, { count: b, label: 'more with the factor', hue: 352 }]} />
          <Verdict tone={x.flare ? 'warn' : on >= 10 ? 'stop' : on >= 5 ? 'warn' : 'info'} title={`${x.base}%${x.counted ? '' : ' × 1.5'} = ${r1(on)}% in 10 years: ${cut(on)} by the 2026 US bands`}>
            {x.flare ? 'Repeat the lipids when the joints are quiet: a flare lowers total and LDL cholesterol and makes the risk look small. ' : ''}{x.counted ? 'No factor: it would count the disease twice. ' : moved ? `The factor moves this person from ${cut(x.base)} to ${cut(on)}. ` : ''}The factor is expert opinion; tested in 7 countries it did not predict better. Bands: borderline from 3%, intermediate from 5%, high from 10%. They were made for the US score (PREVENT), without a factor, so use this to open the talk, not to close it.
          </Verdict>
          <div className="text-sm"><b>What lowers the risk</b><ul className="mt-1 list-disc space-y-0.5 pl-4"><li>Stop smoking: heart, lung and joints at once.</li><li>Quiet joints: people with a good response to a TNF blocker had half the rate of acute coronary events of those without.</li><li>Methotrexate: about 20% fewer events in cohort studies.</li><li>Least possible prednisone; NSAIDs short and with care.</li><li>Blood pressure and statin by the usual rules. Check again at least every 5 years: Cardio Master.</li></ul></div>
        </div>
      </div>
    </Frame>
  );
}

export const TOOLS_RB: Record<string, () => ReactElement> = {
  'first-year': () => <FirstYear />,
  'mtx-climb': () => <MtxClimb />,
  'steroid-bridge': () => <SteroidBridge />,
  'ra-regimen': () => <Regimen />,
  'target-map': () => <TargetMap />,
  'acr-response': () => <AcrResponse />,
  'jak-risk': () => <JakRisk />,
  'taper-run': () => <TaperRun />,
  'body-tour': () => <BodyTour />,
  'ild-finder': () => <IldFinder />,
  'red-eye-ra': () => <RedEye />,
  'heart-factor': () => <HeartFactor />,
};
