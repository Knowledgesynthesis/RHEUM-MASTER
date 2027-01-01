/* eslint-disable react-refresh/only-export-components */
import { useMemo, useState, type ReactElement, type ReactNode } from 'react';
import { Pause, Play, RotateCcw, Shuffle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Segmented, Slider, Toggle, Verdict } from '@/components/ui/Controls';
import { Plot } from '@/components/ui/Plot';
import { Trend, Key } from '@/components/care/Trend';
import { Crowd } from '@/components/care/Crowd';
import { BodyMap } from '@/components/skin/BodyMap';
import { TONES, blob, lesionColor, rng, scatter } from '@/lib/skin';
import { useClock } from '@/lib/useClock';
import { cn } from '@/lib/utils';
import { Frame, Stat } from './Frame';
import * as M from '@/lib/clinical/vc';

const { clamp, round } = M;
const RED = 'hsl(350 72% 50%)', GREEN = 'hsl(150 60% 38%)', AMBER = 'hsl(32 92% 40%)';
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

/* ───────────── 1a. twelve days of fever ───────────── */
/** A coronary artery cut across: wall, inner lining and the blood inside. grow 0 (normal) to 1 (aneurysm). */
function ArterySlice({ grow, hot, title }: { grow: number; hot: number; title: string }) {
  const r = 16 + 26 * grow, w = 11 - 6 * grow + 4 * hot;
  return (
    <svg viewBox="0 0 120 120" className="h-auto w-full max-w-[150px]" role="img" aria-label={title}>
      <title>{title}</title>
      <circle cx={60} cy={60} r={r + w} fill={`hsl(${8} ${45 + 30 * hot}% ${70 - 10 * hot}%)`} stroke="hsl(8 40% 42%)" />
      {Array.from({ length: Math.round(18 * hot) }, (_, i) => <circle key={i} cx={60 + (r + w / 2) * Math.cos(i * 2.4)} cy={60 + (r + w / 2) * Math.sin(i * 2.4)} r={2} fill="hsl(275 55% 40%)" />)}
      <circle cx={60} cy={60} r={r} fill="hsl(352 75% 48%)" stroke="hsl(42 60% 75%)" strokeWidth={2} strokeDasharray={grow > 0.3 ? '5 6' : undefined} />
    </svg>
  );
}
function FeverGrid({ c, day, title }: { c: M.FeverChild; day: number; title: string }) {
  const L = 72, W = (354 - L) / 12; const x = (d: number) => L + (d - 1) * W; const ty = (t: number) => 62 - ((clamp(t, 36, 40.5) - 36) / 4.5) * 50; const kd = c.kind !== 'virus';
  const pts = c.temp.slice(0, day).map((t, i) => `${(x(i + 1) + W / 2).toFixed(1)},${ty(t).toFixed(1)}`);
  return (
    <svg viewBox="0 0 360 212" className="h-auto w-full" role="img" aria-label={title}>
      <title>{title}</title>
      <g className="text-muted-foreground" fontSize={10.5}>
        <text x={2} y={36} fill="currentColor">Fever</text><text x={2} y={49} fill="currentColor" fontSize={10}>100.4 F</text>
        <line x1={L} x2={354} y1={ty(38)} y2={ty(38)} stroke="currentColor" strokeDasharray="3 3" strokeOpacity={0.6} />
        {M.SIGNS.map((s, i) => <text key={s.id} x={2} y={86 + i * 23} fill="currentColor">{s.name}</text>)}
        {Array.from({ length: 12 }, (_, i) => <text key={i} x={x(i + 1) + W / 2} y={204} textAnchor="middle" fill="currentColor" fontWeight={i + 1 === day ? 700 : 400}>{i + 1}</text>)}
        <text x={2} y={204} fill="currentColor">Day</text>
      </g>
      {Array.from({ length: 12 }, (_, i) => i + 1).map((d) => <g key={d}>{M.SIGNS.map((s, i) => { const r = c.on[s.id]; const on = !!r && d >= r[0] && d <= r[1] && d <= day; const peel = kd && s.id === 'hands' && d >= 10 && d <= day && !!r; return <g key={s.id}><rect x={x(d) + 1} y={71 + i * 23} width={W - 2} height={20} rx={4} fill={on ? 'hsl(352 72% 52%)' : peel ? 'hsl(38 75% 60%)' : 'currentColor'} fillOpacity={on || peel ? 1 : d <= day ? 0.09 : 0.03} />{on && <circle cx={x(d) + W / 2} cy={81 + i * 23} r={3} fill="hsl(0 0% 100%)" />}{peel && !on && <path d={`M${x(d) + 5},${84 + i * 23}l4,-6l4,6l4,-6`} fill="none" stroke="hsl(28 60% 28%)" strokeWidth={1.4} />}</g>; })}</g>)}
      {pts.length > 1 && <polyline points={pts.join(' ')} fill="none" stroke={RED} strokeWidth={2.2} />}
      {pts.map((p, i) => <circle key={i} cx={p.split(',')[0]} cy={p.split(',')[1]} r={2.8} fill={c.temp[i] >= 38 ? RED : GREEN} />)}
      <rect x={x(day)} y={6} width={W} height={182} rx={5} fill="none" stroke="hsl(var(--primary))" strokeWidth={1.6} />
      <line x1={x(11)} x2={x(11)} y1={4} y2={190} stroke={AMBER} strokeWidth={1.6} strokeDasharray="4 3" />
    </svg>
  );
}
function FeverDays() {
  const [seed, setSeed] = useState(4); const [day, setDay] = useState(3); const [tested, setTested] = useState<number | null>(null); const [treated, setTreated] = useState<number | null>(null); const [slip, setSlip] = useState(''); const [sc, setSc] = useState({ n: 0, ok: 0 }); const [done, setDone] = useState(false);
  const c = useMemo(() => M.feverChild(seed), [seed]); const now = M.signsOn(c, day), all = M.signsSoFar(c, day); const key = M.keyDay(c); const best = M.bestMove(c, day); const virus = c.kind === 'virus';
  const say = (id: M.Sign) => (virus && id === 'eyes' ? 'red eyes' : M.SIGNS.find((s) => s.id === id)?.say ?? '');
  const marks: Record<string, number> = {}; if (now.includes('eyes')) marks.midface = 1; if (now.includes('mouth')) marks.chin = 0.9; if (now.includes('rash')) { marks.chest = 0.6; marks.abdomen = 0.6; marks.groin = 0.9; } if (now.includes('hands')) { marks.palm = 0.9; marks.foot = 0.9; } if (now.includes('node')) marks.neck = 0.9;
  const finish = (ok: boolean, d: number | null) => { setTreated(d); setDone(true); setSc((s) => ({ n: s.n + 1, ok: s.ok + (ok ? 1 : 0) })); };
  const wait = () => { if (done) return; if (day >= 12) { finish(virus, null); return; } const proven = tested !== null && !virus; setSlip(best !== 'wait' || proven ? `Day ${day} already called for ${best === 'treat' || proven ? 'treatment' : 'tests'}.` : ''); const next = day + 1; setDay(next); if (virus && !M.febrile(c, next)) finish(true, null); };
  const test = () => { if (done) return; setTested(day); setSlip(best === 'wait' ? 'Early: the rules do not ask for tests yet, and early results can mislead.' : ''); };
  const treat = () => { if (!done) finish(!virus && (best === 'treat' || (best === 'test' && tested !== null)) && day <= (key ?? 0) + 1, day); };
  const fresh = () => { setSeed((s) => s + 1); setDay(3); setTested(null); setTreated(null); setDone(false); setSlip(''); };
  const skipped = !virus && c.kind !== 'complete' && tested === null;
  const risk = virus ? 0 : M.coronaryRisk(c.months, treated ?? 0);
  return (
    <Frame id="fever-days" title="Twelve days of fever: when do you act?" sub="You meet each child on day 3. Signs come and go. Move day by day, test or treat when the count says so. The dashed line closes the 10-day window. The children are generated." src={['vc-aha24', 'vc-cps', 'vc-acr']}>
      <div className="grid gap-4 lg:grid-cols-[1.35fr_1fr]">
        <div className="min-w-0 space-y-3">
          <p className="text-sm"><b>{c.who}</b>, {c.kg} kg, {c.odd}. Today is fever day <b>{day}</b>{M.febrile(c, day) ? '' : ': the fever has gone'}.</p>
          <FeverGrid c={c} day={day} title={`Fever and signs up to day ${day}`} />
          <p className="text-sm" aria-live="polite">Seen today: <b>{now.length ? now.map(say).join(', ') : 'none of the five signs'}</b>. Seen so far in this illness: <b>{all.length} of 5</b>.</p>
          {tested !== null && <p className="rounded-xl border p-2 text-sm">Tests, day {tested}: {virus ? 'CRP 1.8 mg/dL, ESR 22 mm/h, normal counts, echo Z 0.4.' : c.kind === 'complete' ? 'CRP 9.8 mg/dL, ESR 64 mm/h, ALT raised, echo Z 1.3.' : tested < 5 ? 'CRP 7.9 mg/dL, white cells 13,000/uL, albumin 3.4 g/dL, echo Z 1.1: not conclusive this early.' : `CRP 11 mg/dL, white cells 18,400/uL, albumin 2.8 g/dL, anemia, echo Z ${c.kind === 'infant' ? '2.9' : '1.7'}: three extra criteria.`}</p>}
          {!done && <div className="flex flex-wrap gap-2"><Button variant="outline" onClick={wait}>Wait a day</Button><Button variant="outline" onClick={test} disabled={tested === day}>Blood, urine, echo</Button><Button onClick={treat}>Give IVIG</Button></div>}
          {slip && !done && <Verdict tone="warn" title={slip} />}
        </div>
        <div className="min-w-0 space-y-3">
          <BodyMap marks={marks} age={c.months < 12 ? 'infant' : 'child'} tone={c.tone} views={['front']} title={`Where the signs are on day ${day}`} className="max-w-[170px]" />
          {done && <>
            <Verdict tone={virus ? (treated ? 'warn' : 'ok') : treated && treated >= (key ?? 0) && treated <= (key ?? 0) + 1 && !skipped ? 'ok' : treated && treated <= 10 ? 'warn' : 'stop'} title={virus ? (treated ? 'This was a virus' : 'The fever ended: a virus') : !treated ? 'Never treated: Kawasaki disease missed' : treated > 10 ? 'Treated late' : treated < (key ?? 0) ? 'Right disease, before the criteria' : skipped ? 'Right disease, tests skipped' : treated <= (key ?? 0) + 1 ? 'Treated at the right time' : 'Treated in time, later than possible'}>
              {virus ? `The clue: ${c.odd}. Fewer than four signs and a short fever. IVIG would have cost a night in hospital and 11 months without MMR.` : c.kind === 'infant' ? 'A baby needs no sign at all: 7 days of unexplained fever open the work-up. Half of infants under 6 months widen an artery, even with treatment.' : c.kind === 'incomplete' ? `Only ${M.signsSoFar(c, 12).length} signs ever came. Day 5 with two or three signs opens the work-up, and the blood tests decide.` : `Four signs had been seen by day ${key}. They were not all there on the same day.`}
            </Verdict>
            {!virus && <div className="grid grid-cols-[1fr_90px] items-center gap-3"><Crowd groups={[{ count: risk, label: 'of 100 with coronary change', hue: 352 }]} title={`Coronary change in ${Math.round(risk)} of 100 children like this`} /><ArterySlice grow={treated && treated <= 10 ? 0.12 : 0.75} hot={treated ? 0.25 : 0.9} title={treated && treated <= 10 ? 'Coronary artery in section, near normal size' : 'Coronary artery in section, widened with a thin wall'} /></div>}
            <p className="text-xs text-muted-foreground">25 of 100 untreated, 5 of 100 treated by day 10, 50 of 100 under 6 months. Days 11 and 12 are drawn between these.</p>
          </>}
          <div className="flex items-center justify-between gap-2"><Next onClick={fresh}>Next child</Next><span className="text-xs text-muted-foreground" aria-live="polite">{sc.ok} of {sc.n} right</span></div>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 1b. incomplete disease ───────────── */
function Bars({ rows, title }: { rows: { name: string; v: number; cut: number; max: number; low?: boolean; hit: boolean; text: string }[]; title: string }) {
  return (
    <svg viewBox={`0 0 360 ${rows.length * 27 + 4}`} className="h-auto w-full" role="img" aria-label={title}>
      <title>{title}</title>
      {rows.map((r, i) => { const y = 4 + i * 27; const X = (v: number) => 92 + clamp(v / Math.max(0.01, r.max), 0, 1) * 156; return (
        <g key={r.name} fontSize={11}>
          <text x={2} y={y + 14} fill="currentColor">{r.name}</text>
          <rect x={92} y={y + 3} width={156} height={14} rx={4} fill="currentColor" fillOpacity={0.08} />
          <rect x={r.low ? 92 : X(r.cut)} y={y + 3} width={Math.max(2, r.low ? X(r.cut) - 92 : 248 - X(r.cut))} height={14} fill={RED} fillOpacity={0.16} />
          <rect x={92} y={y + 7} width={Math.max(2, X(r.v) - 92)} height={6} rx={3} fill={r.hit ? RED : GREEN} />
          <line x1={X(r.cut)} x2={X(r.cut)} y1={y} y2={y + 20} stroke="currentColor" strokeWidth={1.4} />
          <text x={254} y={y + 14} fill="currentColor" fontWeight={r.hit ? 700 : 400}>{r.hit ? '✓ ' : ''}{r.text}</text>
        </g>); })}
    </svg>
  );
}
function IncompleteKd() {
  const q = useQuiz<M.IncAns>(1); const c = useMemo(() => M.incCase(q.seed), [q.seed]); const right = M.incAnswer(c); const ex = M.extras(c); const n = ex.filter((e) => e.hit).length; const open = M.gate(c.labs); const show = !!q.guess;
  const steps: { t: string; ok: boolean; s: string }[] = [{ t: 'Right child?', ok: M.inWorkup(c), s: c.months < 12 ? 'infant: 7 days, no sign needed' : '5 days with 2 or 3 signs' }, { t: 'CRP 3 or ESR 40?', ok: open, s: `${c.labs.crp} mg/dL, ${c.labs.esr} mm/h` }, { t: '3 extras or echo?', ok: n >= 3 || c.echoZ >= 2.5, s: `${n} extras, Z ${c.echoZ}` }];
  const stop = steps.findIndex((s) => !s.ok);
  return (
    <Frame id="incomplete-kd" title="Incomplete disease: three gates" sub="A generated child with too few signs. Read the meters, choose, then see which gate decided." src={['vc-cps', 'vc-afpkd', 'vc-aha17']}>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="min-w-0">
          <p className="mb-2 text-sm"><b>{c.who}</b>, fever for <b>{c.days} days</b>, <b>{c.signs}</b> of the five signs. No other cause found.</p>
          <Bars title="Blood tests, urine and echo against their limits" rows={[{ name: 'CRP', v: c.labs.crp, cut: 3, max: 18, hit: c.labs.crp >= 3, text: `${c.labs.crp} mg/dL` }, { name: 'ESR', v: c.labs.esr, cut: 40, max: 100, hit: c.labs.esr >= 40, text: `${c.labs.esr} mm/h` }, ...ex.map((e) => ({ name: e.name, v: e.v, cut: e.cut, max: e.max, low: e.low, hit: e.hit, text: `${e.v} ${e.u}` })), { name: 'Echo Z', v: Math.max(0, c.echoZ), cut: 2.5, max: 5, hit: c.echoZ >= 2.5, text: `${c.echoZ}` }]} />
          <p className="text-xs text-muted-foreground">The line is the limit, the pink side is abnormal. Platelets count only after day 7.</p>
        </div>
        <div className="min-w-0 space-y-3">
          <Guess q={q} ask="What do you do today?" right={right} options={[{ v: 'treat', l: 'Treat as Kawasaki disease' }, { v: 'watch', l: 'Hold treatment, examine and test again while fever lasts' }, { v: 'out', l: 'Not in this work-up yet' }]} />
          {show && <>
            <svg viewBox="0 0 360 92" className="h-auto w-full" role="img" aria-label="Three gates in a row"><title>Three gates in a row</title>
              {steps.map((s, i) => { const past = stop >= 0 && i > stop; const x = 6 + i * 120; return <g key={s.t} opacity={past ? 0.35 : 1}>{i > 0 && <line x1={x - 12} x2={x - 2} y1={40} y2={40} stroke="currentColor" strokeWidth={2} />}<rect x={x} y={12} width={108} height={60} rx={10} fill={s.ok ? GREEN : RED} fillOpacity={0.16} stroke={s.ok ? GREEN : RED} strokeWidth={1.6} /><text x={x + 54} y={34} textAnchor="middle" fontSize={11.5} fontWeight={700} fill="currentColor">{s.t}</text><text x={x + 54} y={54} textAnchor="middle" fontSize={11} fill="currentColor">{past ? 'not reached' : s.ok ? (i === 2 ? 'yes: treat' : 'yes: go on') : 'no: stop here'}</text></g>; })}
            </svg>
            <Verdict tone={right === 'treat' ? 'stop' : 'info'} title={right === 'treat' ? 'Treat: IVIG and aspirin today' : right === 'watch' ? (open ? 'Not enough yet' : 'The first gate is closed') : 'Too early for the algorithm'}>
              {right === 'treat' ? (c.echoZ >= 2.5 && n < 3 ? `The echo decides: Z ${c.echoZ} is a positive result even with ${n} extra criteria. It is also a high-risk artery.` : `${n} extra criteria: ${ex.filter((e) => e.hit).map((e) => e.name.toLowerCase()).join(', ')}. Get the echo, and do not wait for it.`) : right === 'watch' ? (open ? `Only ${n} extra ${n === 1 ? 'criterion' : 'criteria'} and a normal echo. If fever goes on, repeat both. Peeling fingers later mean another echo.` : 'CRP and ESR are both under the limit. Examine and test again daily while the fever lasts.') : `Day ${c.days} with ${c.signs} signs. See the child again tomorrow and ask for photos. Many viruses end by then.`}
            </Verdict>
          </>}
          <Next onClick={q.next}>Next child</Next>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 1c. coronary Z ───────────── */
function CoronaryZ() {
  const [a, setA] = useState<M.Artery>('lad'); const [cm, setCm] = useState(90); const [kg, setKg] = useState(13); const [mm, setMm] = useState(3.2);
  const bsa = M.haycock(kg, cm); const z = M.coroZ(mm, bsa, a); const b = M.band(z, mm); const B = M.BANDS[b]; const mean = M.coroMm(0, bsa, a); const top = 10;
  const edge = (zz: number) => Array.from({ length: 25 }, (_, i) => { const s = 0.2 + i * 0.075; return [s, Math.min(8, M.coroMm(zz, s, a))] as [number, number]; });
  const fills: [number, number, number][] = [[-3, 2, 150], [2, 2.5, 70], [2.5, 5, 45], [5, 10, 25]]; const sc = Math.min(20, 82 / Math.max(mm, mean));
  return (
    <Frame id="coronary-z" title="One artery, many body sizes" sub="The same width is normal in a teenager and a giant aneurysm in a baby. Formula: Pediatric Heart Network, with Haycock body surface." src={['vc-lopez', 'vc-aha24', 'vc-zdiff']}>
      <Presets items={[{ l: 'Baby, 6 kg, 3.3 mm', v: [61, 6, 3.3] }, { l: 'Toddler, 13 kg, 2.5 mm', v: [90, 13, 2.5] }, { l: 'Age 8, 26 kg, 5 mm', v: [128, 26, 5] }, { l: 'Teen, 60 kg, 3.3 mm', v: [166, 60, 3.3] }]} onPick={(v) => { setA('lad'); setCm(v[0]); setKg(v[1]); setMm(v[2]); }} />
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <Plot x={[0.2, 2]} y={[0, top]} xTicks={[0.5, 1, 1.5, 2]} yTicks={[0, 2, 4, 6, 8, 10]} xLabel="body surface, square meters" yLabel="artery, mm" title={`Artery width against body surface with the Z bands for the ${M.PHN[a].name}`}>
            {(sx, sy) => { const P = (pts: [number, number][]) => pts.map(([x, y]) => `${sx(x).toFixed(1)},${sy(y).toFixed(1)}`).join('L'); return <g>
              <rect x={sx(0.2)} y={sy(top)} width={sx(2) - sx(0.2)} height={sy(0) - sy(top)} fill="hsl(352 75% 50%)" fillOpacity={0.3} />
              {fills.map(([lo, hi, h]) => <path key={h} d={`M${P(edge(hi))}L${P([...edge(lo)].reverse().map(([x, y]) => [x, Math.max(0, y)] as [number, number]))}Z`} fill={`hsl(${h} 70% 62%)`} fillOpacity={0.75} />)}
              <path d={`M${P(edge(0))}`} fill="none" stroke="hsl(150 60% 25%)" strokeWidth={1.6} strokeDasharray="4 3" />
              <g fontSize={10.5} fill="hsl(0 0% 12%)">{[[-1.5, 'normal', 150], [3.6, 'small', 45], [7, 'medium', 25]].map(([zz, l]) => { const y = M.coroMm(zz as number, 1.45, a); return y < 7.7 ? <text key={l as string} x={sx(1.45)} y={sy(y) + 3.5}>{l}</text> : null; })}</g><text x={sx(1)} y={sy(9)} fontSize={10.5} fill="currentColor">large or giant</text>
              <line x1={sx(bsa)} x2={sx(bsa)} y1={sy(0)} y2={sy(clamp(mm, 0, top))} stroke="currentColor" strokeWidth={1.2} strokeDasharray="2 2" /><circle cx={sx(clamp(bsa, 0.2, 2))} cy={sy(clamp(mm, 0, top))} r={6} fill="hsl(var(--primary))" stroke="hsl(0 0% 100%)" strokeWidth={2} />
            </g>; }}
          </Plot>
          <svg viewBox="0 0 360 112" className="h-auto w-full" role="img" aria-label={`Expected width ${round(mean, 1)} mm beside the measured ${mm} mm`}><title>{`Expected width ${round(mean, 1)} mm beside the measured ${mm} mm`}</title>
            {[[90, mean, GREEN, 'expected'], [250, mm, `hsl(${B.hue} 72% 46%)`, 'measured']].map(([x, d, f, l]) => <g key={l as string}><circle cx={x as number} cy={48} r={((d as number) * sc) / 2 + 4} fill="hsl(14 45% 72%)" /><circle cx={x as number} cy={48} r={Math.max(1, ((d as number) * sc) / 2)} fill={f as string} /><text x={x as number} y={107} textAnchor="middle" fontSize={11.5} fill="currentColor">{`${l as string} ${round(d as number, 1)} mm`}</text></g>)}
          </svg>
        </div>
        <div className="min-w-0 space-y-3">
          <Segmented label="Artery" value={a} onChange={setA} options={[{ v: 'lad', l: 'LAD' }, { v: 'rca', l: 'Right' }, { v: 'lmca', l: 'Left main' }]} />
          <Slider label="Height" value={cm} min={50} max={185} unit=" cm" onChange={setCm} /><Slider label="Weight" value={kg} min={3} max={80} step={0.5} unit=" kg" onChange={setKg} /><Slider label="Inner diameter" value={mm} min={0.8} max={10} step={0.1} unit=" mm" onChange={setMm} />
          <div className="grid grid-cols-3 gap-2"><Stat label="body surface" value={`${round(bsa, 2)} m²`} /><Stat label="Z score" value={round(z, 1)} tone={`hsl(${B.hue} 75% 40%)`} /><Stat label="expected" value={`${round(mean, 1)} mm`} /></div>
          <Verdict tone={b === 0 ? 'ok' : b < 3 ? 'warn' : 'stop'} title={`${B.name}${b === 4 && z < 10 ? ' (8 mm or more)' : ''}`}><p>{B.drugs}</p><p className="mt-1">{B.next}</p></Verdict>
          <p className="text-xs text-muted-foreground">Z = (mm / surface^0.45 - {M.PHN[a].mean}) / {M.PHN[a].sd}. Other formulas give other numbers: 2.5 mm in a 13 kg child is Z 3.9 here and 2.2 to 2.7 elsewhere. Stay with one. The left main is not used for the aneurysm criteria at diagnosis.</p>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 1d. IVIG ───────────── */
function IvigMath() {
  const [kg, setKg] = useState(12); const [pct, setPct] = useState<'5' | '10'>('10'); const [h, setH] = useState(10); const [mon, setMon] = useState(2); const [gap, setGap] = useState(5);
  const g = M.ivigDose(kg); const ml = M.ivigMl(g, Number(pct)); const rate = ml / h; const sp = M.ivigSpeed(g, kg, h); const capped = kg > 50; const free = (mon + 11) % 12; const full = Math.floor(g / 10), rest = g - full * 10; const jars = [...Array.from({ length: full }, () => 1), ...(rest > 0.05 ? [rest / 10] : [])];
  return (
    <Frame id="ivig-math" title="One infusion, eleven months of consequences" sub="Dose, volume and speed for 2 g/kg, then the vaccine calendar. Kawasaki disease is not on the label of every product." src={['vc-aha24', 'vc-ncpath', 'vc-privigen', 'vc-cdcvax']}>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <Slider label="Weight" value={kg} min={3} max={80} step={0.5} unit=" kg" onChange={setKg} /><Slider label="Infusion time" value={h} min={8} max={12} step={0.5} unit=" h" onChange={setH} />
          <Segmented label="Product" value={pct} onChange={setPct} options={[{ v: '10', l: '10% (0.1 g per mL)' }, { v: '5', l: '5% (0.05 g per mL)' }]} />
          <svg viewBox="0 0 360 96" className="h-auto w-full" role="img" aria-label={`${round(g, 1)} g drawn as bottles of 10 g`}><title>{`${round(g, 1)} g drawn as bottles of 10 g`}</title>
            {jars.map((f, i) => <g key={i} transform={`translate(${8 + i * 34} 8)`}><rect x={7} y={0} width={12} height={9} rx={2} fill="currentColor" fillOpacity={0.35} /><rect x={0} y={9} width={26} height={60} rx={6} fill="currentColor" fillOpacity={0.07} stroke="currentColor" strokeOpacity={0.5} /><rect x={2} y={11 + 56 * (1 - f)} width={22} height={Math.max(1, 56 * f)} rx={4} fill="hsl(46 80% 62%)" /></g>)}
            <text x={8} y={92} fontSize={11} fill="currentColor">bottles of 10 g, donor antibodies</text>
          </svg>
        </div>
        <div className="min-w-0 space-y-3">
          <div className="grid grid-cols-3 gap-2"><Stat label="dose" value={`${round(g, 1)} g`} /><Stat label="volume" value={`${round(ml)} mL`} /><Stat label="mean rate" value={`${round(rate)} mL/h`} /></div>
          <Verdict tone={capped ? 'warn' : 'info'} title={capped ? 'The 100 g ceiling applies' : `${kg} kg x 2 g = ${round(g, 1)} g`}>{capped ? `2 g/kg would be ${round(2 * kg)} g. Many pathways stop at 100 g; US rheumatology guidance accepts 100 to 140 g.` : `That is ${round(ml / kg)} mL/kg of fluid. In a weak heart run it slower, and in MIS-C it can be split over two days.`} Mean speed {round(sp, 1)} mg/kg/min. One 10% label starts at 0.5 and allows 4 to 8 at most.</Verdict>
          <p className="text-xs text-muted-foreground">Watch for headache with a stiff neck a day or two later (aseptic meningitis), and dark urine or a falling hemoglobin within days (hemolysis, more with group A, B or AB and with a second dose).</p>
        </div>
      </div>
      <div className="mt-4 grid gap-4 border-t pt-4 lg:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <Slider label="Month of the infusion" value={mon + 1} min={1} max={12} onChange={(v) => setMon(v - 1)} hint={M.MONTHS[mon]} />
          <svg viewBox="0 0 360 74" className="h-auto w-full" role="img" aria-label={`Live vaccines wait from ${M.MONTHS[mon]} to ${M.MONTHS[free]} of the next year`}><title>{`Live vaccines wait from ${M.MONTHS[mon]} to ${M.MONTHS[free]} of the next year`}</title>
            {Array.from({ length: 12 }, (_, i) => { const ok = i === 11; return <g key={i}><rect x={2 + i * 30} y={10} width={27} height={34} rx={5} fill={ok ? GREEN : RED} fillOpacity={ok ? 0.85 : 0.2} stroke={ok ? GREEN : RED} /><text x={15.5 + i * 30} y={31} textAnchor="middle" fontSize={11} fontWeight={700} fill={ok ? 'hsl(0 0% 100%)' : 'currentColor'}>{ok ? '✓' : i === 0 ? 'IV' : '✗'}</text><text x={15.5 + i * 30} y={59} textAnchor="middle" fontSize={10} fill="currentColor">{M.MONTHS[(mon + i) % 12]}</text></g>; })}
          </svg>
          <p className="text-xs text-muted-foreground">Red: MMR and varicella wait. Inactivated vaccines stay on time.</p>
        </div>
        <div className="min-w-0 space-y-3">
          <Slider label="Last MMR or varicella dose was given" value={gap} min={0} max={40} unit=" days before" onChange={setGap} />
          <Verdict tone={gap < 14 ? 'warn' : 'ok'} title={gap < 14 ? 'That dose does not count' : 'That dose counts'}>{gap < 14 ? `Under 14 days the vaccine virus had no time to work. Repeat it from ${M.MONTHS[free]} on, 11 months after the infusion, or prove antibodies first.` : 'Two weeks are enough for the vaccine to take before the donor antibodies arrive.'}</Verdict>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 2a. Kawasaki disease or MIS-C ───────────── */
function Ranges({ rows, title }: { rows: M.Look['rows']; title: string }) {
  return (
    <svg viewBox={`0 0 360 ${rows.length * 28 + 4}`} className="h-auto w-full" role="img" aria-label={title}>
      <title>{title}</title>
      {rows.map((r, i) => { const y = 4 + i * 28; const log = r.max > 2000; const X = (v: number) => 84 + clamp(log ? Math.log10(Math.max(10, v) / 10) / Math.log10(r.max / 10) : v / r.max, 0, 1) * 160; const out = v3(r); return (
        <g key={r.l} fontSize={11}>
          <text x={2} y={y + 15} fill="currentColor">{r.l}</text><rect x={84} y={y + 5} width={160} height={12} rx={6} fill="currentColor" fillOpacity={0.08} />
          <rect x={X(r.lo)} y={y + 5} width={Math.max(2, X(r.hi) - X(r.lo))} height={12} rx={4} fill={GREEN} fillOpacity={0.3} />
          <circle cx={X(r.v)} cy={y + 11} r={6} fill={out ? RED : GREEN} stroke="hsl(var(--background))" strokeWidth={1.5} />
          <text x={256} y={y + 15} fill="currentColor" fontWeight={out ? 700 : 400}>{out > 0 ? '↑ ' : out < 0 ? '↓ ' : ''}{r.v >= 1000 ? r.v.toLocaleString('en-US') : r.v} {r.u}</text>
        </g>); })}
    </svg>
  );
}
const v3 = (r: M.Look['rows'][number]) => (r.v > r.hi ? 1 : r.v < r.lo ? -1 : 0);
function Beam({ m }: { m: M.Mix }) {
  const L = M.lean(m).filter((x) => Math.abs(x.w) >= 0.3); const sum = M.leanSum(m); const tilt = clamp(sum * 1.6, -11, 11); const left = L.filter((x) => x.w < 0), right = L.filter((x) => x.w > 0);
  const stack = (xs: typeof L, cx: number, h: number) => xs.map((x, i) => { const w = 62 + Math.abs(x.w) * 22; return <g key={x.k}><rect x={cx - w / 2} y={-22 - i * 19} width={w} height={17} rx={4} fill={`hsl(${h} 65% 50%)`} fillOpacity={0.3} stroke={`hsl(${h} 60% 45%)`} /><text x={cx} y={-10 - i * 19} textAnchor="middle" fontSize={10.5} fill="currentColor">{x.k}</text></g>; });
  const title = `Balance leaning to ${sum > 1 ? 'MIS-C' : sum < -1 ? 'Kawasaki disease' : 'neither side'}`;
  return (
    <svg viewBox="0 0 360 262" className="h-auto w-full" role="img" aria-label={title}>
      <title>{title}</title>
      <path d="M180,196L158,246H202Z" fill="currentColor" fillOpacity={0.35} />
      <g transform={`translate(180 192) rotate(${tilt.toFixed(1)})`}><rect x={-168} y={-4} width={336} height={8} rx={4} fill="currentColor" fillOpacity={0.6} />{stack(left, -98, 352)}{stack(right, 98, 212)}</g>
      <text x={60} y={256} textAnchor="middle" fontSize={12} fontWeight={700} fill="currentColor">Kawasaki</text><text x={300} y={256} textAnchor="middle" fontSize={12} fontWeight={700} fill="currentColor">MIS-C</text>
    </svg>
  );
}
function KdOrMisc() {
  const [mode, setMode] = useState<'case' | 'scale'>('case'); const q = useQuiz<M.Dx>(1); const k = useMemo(() => M.lookalike(q.seed), [q.seed]);
  const [m, setM] = useState<M.Mix>({ age: 8, plt: 130, lymph: 0.8, ferr: 620, trop: 4, gut: 2, signs: 2, weeks: 4 }); const set = (x: Partial<M.Mix>) => setM((o) => ({ ...o, ...x })); const sum = M.leanSum(m); const L = M.lean(m);
  return (
    <Frame id="kd-or-misc" title="Kawasaki, MIS-C, or something faster?" sub="Diagnose generated children, or load the scale yourself. The weights are a teaching model, not a score." src={['vc-acrmisc', 'vc-whit', 'vc-feld', 'vc-tss']}>
      <div className="mb-3"><Segmented value={mode} onChange={setMode} options={[{ v: 'case', l: 'Children' }, { v: 'scale', l: 'The scale' }]} /></div>
      {mode === 'case' ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="min-w-0 space-y-2"><p className="text-sm"><b>{k.who}.</b> {k.story}</p><Ranges rows={k.rows} title={`First blood tests and pressure of a ${k.who}`} /><p className="text-xs text-muted-foreground">Green band: usual range. Ferritin is drawn on a log scale.</p></div>
          <div className="min-w-0 space-y-3">
            <Guess q={q} ask="What is it?" right={k.dx} options={(Object.keys(M.DX) as M.Dx[]).map((v) => ({ v, l: M.DX[v] }))} />
            {q.guess && <Verdict tone={q.guess === k.dx ? 'ok' : 'warn'} title={M.DX[k.dx]}><p>{k.why}</p><p className="mt-1"><b>Now:</b> {k.now}</p></Verdict>}
            <Next onClick={q.next}>Next child</Next>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="min-w-0 space-y-3">
            <Beam m={m} />
            <Verdict tone={Math.abs(sum) < 1.5 ? 'info' : 'ok'} title={sum > 1.5 ? 'Leans to MIS-C' : sum < -1.5 ? 'Leans to Kawasaki disease' : 'Too close: treat what both share'}>{Math.abs(sum) < 1.5 ? 'IVIG 2 g/kg and an echo serve both. Cover for sepsis and ask again tomorrow.' : sum > 0 ? 'Echo and ECG before large fluid volumes. Steroids go in with the first IVIG.' : 'IVIG and aspirin. Steroids only at high risk.'}{m.ferr > 2000 ? ' Ferritin this high: check fibrinogen and a smear for macrophage activation.' : ''}</Verdict>
          </div>
          <div className="min-w-0 space-y-2">
            <Slider label="Age" value={m.age} min={1} max={17} unit=" years" onChange={(v) => set({ age: v })} hint={L[0].t} /><Slider label="Platelets" value={m.plt} min={40} max={700} step={10} unit=" x1,000" onChange={(v) => set({ plt: v })} hint={L[1].t} /><Slider label="Lymphocytes" value={m.lymph} min={0.2} max={5} step={0.1} unit=" x1,000" onChange={(v) => set({ lymph: v })} hint={L[2].t} /><Slider label="Ferritin" value={m.ferr} min={50} max={5000} step={50} unit=" ng/mL" onChange={(v) => set({ ferr: v })} hint={L[3].t} /><Slider label="Troponin" value={m.trop} min={0} max={10} step={0.5} unit=" x limit" onChange={(v) => set({ trop: v })} hint={L[4].t} />
            <Segmented label="Gut" value={String(m.gut)} onChange={(v) => set({ gut: Number(v) })} options={[{ v: '0', l: 'Quiet' }, { v: '1', l: 'Vomits' }, { v: '2', l: 'Severe pain' }]} />
            <Slider label="Kawasaki signs" value={m.signs} min={0} max={5} unit=" of 5" onChange={(v) => set({ signs: v })} /><Slider label="COVID-19 was" value={m.weeks} min={0} max={12} unit=" weeks ago" onChange={(v) => set({ weeks: v })} hint={L[7].t} />
          </div>
        </div>
      )}
    </Frame>
  );
}

/* ───────────── 2b. MIS-C treatment ───────────── */
function MiscTiers() {
  const [seed, setSeed] = useState(0); const [own, setOwn] = useState<M.MisC | null>(null); const [a, setA] = useState<M.Tier | null>(null); const [b, setB] = useState<M.Clot | null>(null); const [sc, setSc] = useState({ n: 0, ok: 0 });
  const gen = useMemo(() => M.miscCase(seed), [seed]); const c: M.MisC = own ?? gen; const T = M.tier(c), K = M.clot(c); const show = (!!a && !!b) || !!own; const g = M.ivigDose(c.kg);
  const choose = (x: M.Tier | null, y: M.Clot | null) => { setA(x); setB(y); if (x && y) setSc((s) => ({ n: s.n + 1, ok: s.ok + (x === T && y === K ? 1 : 0) })); };
  const ed = (x: Partial<M.MisC>) => setOwn({ ...c, ...x }); const fresh = () => { setSeed((s) => s + 1); setOwn(null); setA(null); setB(null); };
  const steps: { v: M.Tier; l: string; s: string }[] = [{ v: 'watch', l: 'Watch closely', s: 'no organ hurt' }, { v: 'first', l: 'IVIG + steroid', s: '2 g/kg, 1 to 2 mg/kg' }, { v: 'refractory', l: 'Next drug', s: 'pulse, anakinra' }]; const at = steps.findIndex((s) => s.v === T);
  return (
    <Frame id="misc-tiers" title="MIS-C: how much treatment, and which blood thinner?" sub="Two decisions per child. Choose first, then change the numbers and see the plan move." src={['vc-acrmisc', 'vc-cdctx']}>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <p className="text-sm"><b>{own ? `Your child, ${c.kg} kg` : gen.who}.</b> {c.organ ? 'Organs involved: gut and heart.' : 'Fever, rash and a high CRP, no organ involved, lives near the hospital.'} {c.failed ? 'Still fever and shock 36 hours after IVIG and steroid.' : 'No treatment yet.'}</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4"><Stat label="LVEF" value={`${c.ef}%`} tone={c.ef < 35 ? RED : c.ef < 55 ? AMBER : GREEN} /><Stat label="heart drugs" value={c.pressors} /><Stat label="platelets" value={`${c.plt}k`} tone={c.plt <= 80 ? RED : undefined} /><Stat label="artery Z" value={c.z} tone={c.z >= 10 ? RED : undefined} /></div>
          <svg viewBox="0 0 360 168" className="h-auto w-full" role="img" aria-label="Three steps of treatment"><title>Three steps of treatment</title>
            {steps.map((s, i) => { const x = 4 + i * 118, h = 42 + i * 34, on = show && i === at; return <g key={s.v}><rect x={x} y={164 - h} width={116} height={h} rx={6} fill={['hsl(150 55% 45%)', 'hsl(35 85% 52%)', 'hsl(352 70% 52%)'][i]} fillOpacity={on ? 0.45 : 0.14} stroke="currentColor" strokeOpacity={on ? 0.9 : 0.25} strokeWidth={on ? 2 : 1} /><text x={x + 58} y={164 - h + 18} textAnchor="middle" fontSize={12} fontWeight={700} fill="currentColor">{s.l}</text><text x={x + 58} y={164 - h + 33} textAnchor="middle" fontSize={10} fill="currentColor">{s.s}</text>{on && <g fill="currentColor"><circle cx={x + 58} cy={164 - h - 34} r={8} /><rect x={x + 49} y={164 - h - 24} width={18} height={22} rx={6} /></g>}</g>; })}
          </svg>
          {!own && <div className="space-y-2">
            <p className="text-sm font-medium">1. Against the inflammation</p><div className="flex flex-wrap gap-1.5">{steps.map((s) => <Chip key={s.v} on={a === s.v} disabled={show || !!a} tone={show ? (s.v === T ? 'right' : s.v === a ? 'wrong' : undefined) : undefined} onClick={() => choose(s.v, b)}>{s.l}</Chip>)}</div>
            <p className="text-sm font-medium">2. Against clots</p><div className="flex flex-wrap gap-1.5">{([['hold', 'No aspirin now'], ['aspirin', 'Low-dose aspirin'], ['full', 'Aspirin and full anticoagulation']] as [M.Clot, string][]).map(([v, l]) => <Chip key={v} on={b === v} disabled={show || !!b} tone={show ? (v === K ? 'right' : v === b ? 'wrong' : undefined) : undefined} onClick={() => choose(a, v)}>{l}</Chip>)}</div>
          </div>}
          <div className="flex items-center justify-between gap-2"><Next onClick={fresh}>Next child</Next><span className="text-xs text-muted-foreground" aria-live="polite">{sc.ok} of {sc.n} fully right</span></div>
        </div>
        <div className="min-w-0 space-y-3">
          {show ? <>
            <Verdict tone={T === 'watch' ? 'ok' : T === 'first' ? 'warn' : 'stop'} title={T === 'watch' ? 'Close watch may be enough' : T === 'first' ? 'IVIG with a steroid' : 'Second line, and no second IVIG'}>
              {T === 'watch' ? 'With no organ involved and sure follow-up, some children improve without immune drugs. Repeat blood tests and the examination daily; any organ sign moves the child up a step.' : T === 'first' ? `IVIG ${round(g)} g by ideal weight${c.ef < 55 ? `, slowly or as ${round(g / 2)} g on each of two days because the heart is weak` : ' over 8 to 12 hours'}. Methylprednisolone ${round(c.kg)} to ${round(2 * c.kg)} mg a day, then a taper of 2 to 3 weeks.` : `Pulse methylprednisolone ${round(Math.min(1000, 10 * c.kg))} to ${round(Math.min(1000, 30 * c.kg))} mg a day, or anakinra above 4 mg/kg/day, or infliximab 5 to 10 mg/kg once. Look for sepsis again.`}
            </Verdict>
            <Verdict tone={K === 'hold' ? 'warn' : K === 'full' ? 'stop' : 'info'} title={K === 'hold' ? 'Hold aspirin' : K === 'full' ? 'Aspirin plus full anticoagulation' : 'Low-dose aspirin'}>{K === 'hold' ? `${c.bleed ? 'The child bleeds.' : `Platelets of ${c.plt},000 are at or under the limit of 80,000.`}${c.ef < 35 || c.z >= 10 ? ' There is also a strong reason for anticoagulation: decide with hematology today.' : ' Start once they recover.'}` : K === 'full' ? `${c.ef < 35 ? `An LVEF of ${c.ef}% is under 35%: slow blood clots.` : ''}${c.z >= 10 ? ` A coronary Z of ${c.z} is a giant aneurysm.` : ''}` : `3 to 5 mg/kg a day, at most 81 mg: here ${round(Math.min(81, 3 * c.kg))} to ${round(Math.min(81, 5 * c.kg))} mg. Until platelets are normal and arteries are normal at 4 weeks or later.`}</Verdict>
          </> : <p className="rounded-xl border border-dashed p-3 text-sm text-muted-foreground">Answer both questions, or move a slider to build your own child.</p>}
          <Slider label="LVEF" value={c.ef} min={15} max={70} unit="%" onChange={(v) => ed({ ef: v })} /><Slider label="Heart-supporting drugs" value={c.pressors} min={0} max={3} onChange={(v) => ed({ pressors: v })} /><Slider label="Platelets" value={c.plt} min={20} max={400} step={5} unit=" x1,000" onChange={(v) => ed({ plt: v })} /><Slider label="Largest coronary Z" value={c.z} min={0} max={14} step={0.1} onChange={(v) => ed({ z: v })} /><Slider label="Weight" value={c.kg} min={8} max={80} unit=" kg" onChange={(v) => ed({ kg: v })} />
          <Toggle label="An organ is involved" on={c.organ} onChange={(v) => ed({ organ: v })} /><Toggle label="First treatment has failed" on={c.failed} onChange={(v) => ed({ failed: v })} /><Toggle label="Active bleeding" on={c.bleed} onChange={(v) => ed({ bleed: v })} />
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 2c. the heart comes back ───────────── */
function HeartBack() {
  const [start, setStart] = useState(34); const [day, setDay] = useState(3); const [hurt, setHurt] = useState(true); const [tests, setTests] = useState(false); const c = useClock({ rate: 1.3, max: 3600 });
  const ef = hurt ? M.efAt(start, day) : 62; const beat = (1 - Math.cos(c.t * 2 * Math.PI)) / 2; const d = 46, big = 1 + clamp((55 - ef) / 120, 0, 0.3); const s = big * (1 - beat * (1 - Math.sqrt(Math.max(0.05, 1 - ef / 100)))); const play = M.playNow(day, hurt, tests);
  const todo: [number, string, boolean][] = hurt ? [[10, 'echo, day 7 to 14', true], [35, 'echo, week 4 to 6', true], [90, 'sport tests, month 3 to 6', true], [120, 'heart MRI, month 2 to 6', start < 50]] : [[14, 'cardiology, week 2', true], [42, 'echo, week 4 to 6', true]]; const W = (x: number) => 14 + (clamp(x, 0, 180) / 180) * 332;
  return (
    <Frame id="heart-back" title="The heart comes back fast, sport comes back slowly" sub="Choose how weak the heart was and move through six months. One child's curve is a model; the share of children is from 172 US patients." src={['vc-feld', 'vc-music', 'vc-sport', 'vc-acrmisc']}>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <div className="grid grid-cols-[130px_1fr] items-center gap-3">
            <svg viewBox="0 0 130 140" className="h-auto w-full" role="img" aria-label={`Left ventricle in section, LVEF ${round(ef)}%`}><title>{`Left ventricle in section, LVEF ${round(ef)}%`}</title>
              <ellipse cx={65} cy={70} rx={d * big * 0.88 + 11} ry={d * big + 14} fill="hsl(2 50% 55%)" /><ellipse cx={65} cy={68} rx={(d * 0.88 * s).toFixed(1)} ry={(d * s).toFixed(1)} fill="hsl(352 70% 36%)" />
            </svg>
            <div className="space-y-2"><Stat label={`LVEF on day ${day}`} value={`${round(ef)}%`} tone={ef < 35 ? RED : ef < 55 ? AMBER : GREEN} /><PlayBar c={c} label="Beat" /></div>
          </div>
          <Trend title="Share of children whose heart is back at an LVEF of 55%" x={[0, 180]} y={[0, 100]} xTicks={[0, 30, 60, 90, 120, 150, 180]} yTicks={[0, 25, 50, 75, 100]} xLabel="days since the start" yLabel="% of children, and LVEF in %" now={day} series={[{ name: 'share back', pts: Array.from({ length: 91 }, (_, i) => [i * 2, round(100 * M.efShare(i * 2), 1)] as [number, number]), hue: 212 }, { name: 'this child', pts: Array.from({ length: 91 }, (_, i) => [i * 2, round(hurt ? M.efAt(start, i * 2) : 62, 1)] as [number, number]), hue: 352 }]} />
          <Key items={[{ label: 'children back at 55%', hue: 212 }, { label: 'LVEF of this child', hue: 352 }]} />
          <svg viewBox="0 0 360 74" className="h-auto w-full" role="img" aria-label="Checks over six months"><title>Checks over six months</title>
            <line x1={14} x2={346} y1={34} y2={34} stroke="currentColor" strokeOpacity={0.4} strokeWidth={2} />
            {todo.filter((x) => x[2]).map(([x], i) => <g key={x}><circle cx={W(x)} cy={34} r={9} fill={day >= x ? GREEN : 'hsl(var(--background))'} stroke={GREEN} strokeWidth={2} /><text x={W(x)} y={38} textAnchor="middle" fontSize={11} fontWeight={700} fill={day >= x ? 'hsl(0 0% 100%)' : 'currentColor'}>{i + 1}</text></g>)}
            <path d={`M${W(day)},18l-6,-10h12Z`} fill="hsl(var(--primary))" /><text x={14} y={66} fontSize={10.5} fill="currentColor">start</text><text x={346} y={66} textAnchor="end" fontSize={10.5} fill="currentColor">6 months</text>
          </svg>
          <ol className="text-xs text-muted-foreground">{todo.filter((x) => x[2]).map(([x, l], i) => <li key={x}><b>{i + 1}</b> {l}</li>)}</ol>
        </div>
        <div className="min-w-0 space-y-3">
          <Toggle label="The heart was involved" on={hurt} onChange={setHurt} hint="low LVEF, raised troponin, rhythm change or coronary change" />
          {hurt && <Slider label="Lowest LVEF" value={start} min={18} max={54} unit="%" onChange={setStart} />}
          <Slider label="Day" value={day} min={0} max={180} onChange={setDay} />
          <Toggle label="ECG, echo, rhythm monitor and enzymes normal" on={tests} onChange={setTests} />
          <Verdict tone={play === 'ready' ? 'ok' : play === 'gentle' ? 'info' : 'warn'} title={play === 'ready' ? 'Step by step back to sport' : play === 'gentle' ? 'Gentle play, no sport' : 'Rest: school and short walks'}>
            {play === 'ready' ? 'Start with 15 minutes of light activity and build up over a week or more. Stop for chest pain, fainting or a racing heart.' : hurt ? (day < 90 ? `The LVEF may be ${round(ef)}%, but healing muscle can start a dangerous rhythm. Sport waits until month 3 at the earliest.` : 'The time is up, the tests are missing. Month 3 to 6 is for a rhythm monitor, ECG, echo and enzymes.') : day < 14 ? 'Without heart involvement the 2-week visit decides.' : 'Ask the cardiologist at the 2 or 6 week visit for the tests.'}
          </Verdict>
          <div className="grid grid-cols-2 gap-2"><Stat label="children back at 55%" value={`${round(100 * M.efShare(day), 1)}%`} /><Stat label="of 1,000, still weak" value={round(1000 * (1 - M.efShare(day)))} /></div>
          <p className="text-xs text-muted-foreground">Measured: 91.0% by day 30 and 99.4% by day 90, whatever the starting value. In a second study all but one child were normal at 6 months.</p>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 3a. spots on the skin ───────────── */
function Glass({ c, pressed, tone }: { c: M.SpotCase; pressed: boolean; tone: number }) {
  const T = TONES[clamp(tone, 0, 5)]; const big = c.size[0] > 10; const spots = scatter(c.n, c.seed, { x: 14, y: 14, w: 172, h: 152 }, c.size[0], c.size[1], big ? 6 : 3);
  const col = lesionColor(tone, c.fades ? 'red' : 'violet', 0.85); const title = `Skin close up, ${pressed ? 'pressed with a glass' : 'not pressed'}`;
  return (
    <svg viewBox="0 0 200 180" className="h-auto w-full" role="img" aria-label={title}>
      <title>{title}</title>
      <rect x={0} y={0} width={200} height={180} rx={14} fill={T.base} />
      {spots.map((s, i) => { const gone = pressed && c.fades && Math.hypot(s.x - 100, s.y - 90) < 76; return <g key={i} opacity={gone ? 0.08 : 1}>{c.raised && <path d={blob(s.x + 1.4, s.y + 2, s.r, 0.12, s.seed)} fill={T.line} opacity={0.5} />}<path d={blob(s.x, s.y, s.r, c.id === 'mening' ? 0.7 : 0.14, s.seed)} fill={col} />{c.id === 'ahei' && <><circle cx={s.x} cy={s.y} r={s.r * 0.62} fill={T.base} opacity={0.55} /><circle cx={s.x} cy={s.y} r={s.r * 0.34} fill={col} /></>}{c.raised && c.id !== 'ahei' && <circle cx={s.x - s.r * 0.3} cy={s.y - s.r * 0.35} r={s.r * 0.22} fill="hsl(0 0% 100%)" opacity={0.4} />}</g>; })}
      {pressed && <circle cx={100} cy={90} r={76} fill="hsl(200 60% 85%)" fillOpacity={0.16} stroke="hsl(200 50% 70%)" strokeWidth={5} />}
      <rect x={14} y={170} width={20} height={4} fill="hsl(0 0% 100%)" stroke={T.line} strokeWidth={0.6} />
    </svg>
  );
}
function PurpuraMap() {
  const [seed, setSeed] = useState(0); const [press, setPress] = useState(false); const [sp, setSp] = useState<'now' | 'today' | 'calm' | null>(null); const [dx, setDx] = useState<M.Spot | null>(null); const [sc, setSc] = useState({ n: 0, ok: 0 }); const [miss, setMiss] = useState(0);
  const c = useMemo(() => M.spotCase(seed), [seed]); const A = M.SPOT[c.id]; const tone = ((seed * 5) % 6 + 6) % 6; const seen = press;
  const speed = (v: 'now' | 'today' | 'calm') => { if (sp) return; setSp(v); if (A.speed === 'now' && v !== 'now') setMiss((n) => n + 1); };
  const name = (v: M.Spot) => { if (dx) return; setDx(v); setSc((s) => ({ n: s.n + 1, ok: s.ok + (v === c.id && sp === A.speed ? 1 : 0) })); };
  return (
    <Frame id="purpura-map" title="Press, look, decide how fast" sub="Generated children with spots, on all skin tones. Urgency first, name second." src={['vc-petech', 'vc-ankara', 'vc-ahei']}>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="min-w-0 space-y-2">
          <p className="text-sm"><b>{c.who}</b>, {c.temp} C ({round(c.temp * 1.8 + 32, 1)} F). {c.story}</p>
          <div className="grid grid-cols-2 items-center gap-3">
            <BodyMap marks={c.marks} age={c.infant ? 'infant' : 'child'} hue={c.fades ? 'red' : 'violet'} tone={tone} title={`Where the spots are on a ${c.who}`} />
            <div className="space-y-2"><Glass c={c} pressed={press} tone={tone} /><p className="text-xs text-muted-foreground">Close view. White bar: 5 mm. {c.raised ? 'You can feel them.' : 'Flat to the finger.'}</p><Button variant={press ? 'soft' : 'outline'} onClick={() => setPress((v) => !v)}>{press ? 'Lift the glass' : 'Press with a glass'}</Button></div>
          </div>
          <p className="text-sm" aria-live="polite">{seen ? (c.fades ? 'Under the glass the spots fade.' : 'Under the glass the spots stay: blood has left the vessels.') : 'Press first.'}</p>
        </div>
        <div className="min-w-0 space-y-3">
          <p className="text-sm font-medium">1. How fast?</p>
          <div className="flex flex-wrap gap-1.5">{([['now', 'Treat now, test on the way'], ['today', 'Tests and a plan today'], ['calm', 'No hurry']] as ['now' | 'today' | 'calm', string][]).map(([v, l]) => <Chip key={v} on={sp === v} disabled={!!sp} tone={sp ? (v === A.speed ? 'right' : v === sp ? 'wrong' : undefined) : undefined} onClick={() => speed(v)}>{l}</Chip>)}</div>
          <p className="text-sm font-medium">2. What is it?</p>
          <div className="flex flex-wrap gap-1.5">{(Object.keys(M.SPOT) as M.Spot[]).map((v) => <Chip key={v} on={dx === v} disabled={!sp || !!dx} tone={dx ? (v === c.id ? 'right' : v === dx ? 'wrong' : undefined) : undefined} onClick={() => name(v)}>{M.SPOT[v].name}</Chip>)}</div>
          {dx && <Verdict tone={A.speed === 'now' ? 'stop' : A.speed === 'today' ? 'warn' : 'ok'} title={A.name}><p>{A.why}</p><p className="mt-1"><b>Next:</b> {A.next}</p>{A.speed === 'now' && sp !== 'now' && <p className="mt-1">You gave it time. This is the one mistake on the page that can cost a life.</p>}</Verdict>}
          <div className="flex items-center justify-between gap-2"><Next onClick={() => { setSeed((s) => s + 1); setPress(false); setSp(null); setDx(null); }}>Next child</Next><span className="text-xs text-muted-foreground" aria-live="polite">{sc.ok} of {sc.n} right{miss ? `, ${miss} emergency missed` : ''}</span></div>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 3b. six months of urine ───────────── */
const PROT = ['hsl(58 75% 68%)', 'hsl(85 50% 62%)', 'hsl(120 38% 50%)', 'hsl(165 50% 34%)'], BLOOD = ['hsl(45 85% 62%)', 'hsl(80 50% 50%)', 'hsl(130 40% 38%)', 'hsl(165 55% 24%)'];
function Stick({ v, title }: { v: M.Visit; title: string }) {
  const p = v.pcr < 0.2 ? 0 : v.pcr < 0.5 ? 1 : v.pcr < 2 ? 2 : 3, b = clamp(v.blood, 0, 3); const pads: [string, string, string][] = [['Protein', PROT[p], ['negative', '1+', '2+', '3+'][p]], ['Blood', BLOOD[b], ['negative', '1+', '2+', '3+'][b]]];
  return (
    <svg viewBox="0 0 360 92" className="h-auto w-full" role="img" aria-label={title}>
      <title>{title}</title>
      <rect x={4} y={22} width={352} height={30} rx={4} fill="hsl(40 20% 94%)" stroke="currentColor" strokeOpacity={0.35} />
      {[0, 1, 2].map((i) => <rect key={i} x={250 + i * 32} y={26} width={22} height={22} rx={2} fill={['hsl(30 45% 75%)', 'hsl(195 40% 70%)', 'hsl(48 60% 80%)'][i]} opacity={0.55} />)}
      {pads.map(([l, f, t], i) => <g key={l}><rect x={30 + i * 110} y={25} width={44} height={24} rx={2} fill={f} stroke="hsl(0 0% 30%)" strokeWidth={0.6} /><text x={52 + i * 110} y={15} textAnchor="middle" fontSize={11.5} fill="currentColor">{l}</text><text x={52 + i * 110} y={70} textAnchor="middle" fontSize={12} fontWeight={700} fill="currentColor">{t}</text></g>)}
      <text x={292} y={70} textAnchor="middle" fontSize={10} fill="currentColor">other pads, normal</text>
    </svg>
  );
}
const STEP: Record<M.Urine, { l: string; t: string }> = { plan: { l: 'Next planned visit', t: 'Keep to the plan' }, recheck: { l: 'Repeat in 1 to 2 weeks', t: 'Look again soon' }, team: { l: 'Kidney team this week', t: 'Call the kidney team' }, now: { l: 'Kidney team today, biopsy', t: 'Today' } };
function UrineCalendar() {
  const [seed, setSeed] = useState(1); const [i, setI] = useState(0); const [g, setG] = useState<M.Urine | null>(null); const [sc, setSc] = useState({ n: 0, ok: 0 }); const c = useMemo(() => M.urineCourse(seed), [seed]); const v = c.visits[clamp(i, 0, 6)]; const right = M.urineStep(c.visits, i, c.age); const high = v.sbp >= M.bpHigh(c.age); const last = i === 6;
  const why = v.pcr > 2 || v.gfr < 90 ? `Protein over 2 mg/mg${v.gfr < 90 ? ' and a GFR under 90' : ''}: current guidance asks for a prompt biopsy in a child.` : high ? (v.pcr >= 0.2 || v.blood >= 2 ? 'High pressure with a changed urine is nephritis until shown otherwise.' : 'High pressure can be the only sign. Measure again by hand with the right cuff, then call.') : v.pcr >= 1 ? 'Protein of 1 to 2 mg/mg: if it lasts 2 to 4 weeks a biopsy is considered. Do not wait alone.' : right === 'team' ? 'A low level, but over 0.2 mg/mg for 4 weeks or more. That is when a biopsy is considered; after 3 months an ACE inhibitor or similar.' : right === 'recheck' ? 'A small, new change. Most clear. Use a first-morning sample to rule out protein from standing and running.' : last ? 'Clean at 6 months: follow-up ends here.' : v.rash ? 'Clean urine on the first visit is good news and says nothing about week 4.' : 'Clean again. The plan stays as it is.';
  const ask = (x: M.Urine) => { if (g) return; setG(x); setSc((s) => ({ n: s.n + 1, ok: s.ok + (x === right ? 1 : 0) })); };
  return (
    <Frame id="urine-calendar" title="Six months of urine" sub="A generated child after IgA vasculitis. At each visit read the strip, the protein ratio and the pressure, then choose the step." src={['vc-kdigo', 'vc-narchi', 'vc-alder', 'vc-jkid']}>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <p className="text-sm"><b>{c.who}</b>, day <b>{v.day}</b> after the first spots{v.rash && i > 0 ? '. New spots this week' : ''}.</p>
          <svg viewBox="0 0 360 52" className="h-auto w-full" role="img" aria-label={`Visit ${i + 1} of 7`}><title>{`Visit ${i + 1} of 7`}</title>
            <line x1={24} x2={336} y1={20} y2={20} stroke="currentColor" strokeOpacity={0.35} strokeWidth={2} />
            {c.visits.map((x, k) => { const r = M.urineStep(c.visits, k, c.age); const past = k < i || (k === i && !!g); return <g key={x.day}><circle cx={24 + k * 52} cy={20} r={k === i ? 12 : 9} fill={!past ? 'hsl(var(--background))' : r === 'plan' ? GREEN : r === 'recheck' ? 'hsl(42 90% 50%)' : r === 'team' ? 'hsl(25 90% 50%)' : RED} stroke={k === i ? 'hsl(var(--primary))' : 'currentColor'} strokeWidth={k === i ? 2.5 : 1} />{past && <text x={24 + k * 52} y={24} textAnchor="middle" fontSize={11} fontWeight={700} fill="hsl(0 0% 100%)">{r === 'plan' ? '✓' : r === 'now' ? '!!' : '!'}</text>}<text x={24 + k * 52} y={47} textAnchor="middle" fontSize={10.5} fill="currentColor">{k < 2 ? `day ${x.day}` : `mo ${x.day / 30}`}</text></g>; })}
          </svg>
          <Stick v={v} title={`Urine strip on day ${v.day}: protein ${M.padText(v.pcr)}`} />
          <div className="grid grid-cols-3 gap-2"><Stat label="protein ratio, mg/mg" value={v.pcr} tone={v.pcr > 2 ? RED : v.pcr >= 0.2 ? AMBER : GREEN} /><Stat label="systolic, mmHg" value={v.sbp} tone={high ? RED : undefined} /><Stat label="GFR" value={v.gfr} tone={v.gfr < 90 ? RED : undefined} /></div>
          <p className="text-xs text-muted-foreground">{v.pcr} mg/mg is {round(M.toMmol(v.pcr))} mg/mmol. Normal is under 0.2; guidelines round 2 mg/mg to 200 mg/mmol. High pressure for this child: about {M.bpHigh(c.age)} or more (a rough line; use the age and height table).</p>
        </div>
        <div className="min-w-0 space-y-3">
          <div className="flex items-baseline justify-between gap-2"><span className="text-sm font-medium">Your step?</span><span className="text-xs text-muted-foreground" aria-live="polite">{sc.ok} of {sc.n} right</span></div>
          <div className="flex flex-wrap gap-1.5">{(Object.keys(STEP) as M.Urine[]).map((k) => <Chip key={k} on={g === k} disabled={!!g} tone={g ? (k === right ? 'right' : k === g ? 'wrong' : undefined) : undefined} onClick={() => ask(k)}>{STEP[k].l}</Chip>)}</div>
          {g && <Verdict tone={right === 'plan' ? 'ok' : right === 'recheck' ? 'info' : right === 'team' ? 'warn' : 'stop'} title={last && right === 'plan' ? 'Done' : STEP[right].t}>{why}</Verdict>}
          {g && !last && <Button onClick={() => { setI((k) => Math.min(6, k + 1)); setG(null); }}>Go to the next visit</Button>}
          {g && last && <Verdict tone="info" title={`This child: ${c.kind}`}>{c.end}</Verdict>}
          <Trend title="Protein ratio over six months" x={[0, 180]} y={[0, 3]} xTicks={[0, 30, 60, 90, 120, 150, 180]} yTicks={[0, 1, 2, 3]} xLabel="days since the first spots" yLabel="protein ratio, mg/mg" h={170} band={{ lo: 0, hi: 0.2 }} now={v.day} series={[{ name: 'nephrotic limit', pts: [[0, 2], [180, 2]], hue: 352, dash: true }, { name: 'protein', pts: c.visits.slice(0, i + 1).map((x) => [x.day, x.pcr] as [number, number]), hue: 275, dots: true }]} />
          <Key items={[{ label: 'this child', hue: 275 }, { label: 'nephrotic limit, 2 mg/mg', hue: 352, dash: true }]} />
          <Next onClick={() => { setSeed((s) => s + 1); setI(0); setG(null); }}>Next child</Next>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 3c. belly pain ───────────── */
function BowelScan({ c, title }: { c: M.GutCase; title: string }) {
  const R = rng(c.seed * 19); const ring = c.ring; const r = ring ? ring * 15 : 20; const cx = c.id === 'ileocolic' ? 84 : 120; const px = 92;
  return (
    <svg viewBox="0 0 360 190" className="h-auto w-full" role="img" aria-label={title}>
      <title>{title}</title>
      <path d="M52,8H188L236,166Q120,200 4,166Z" fill="hsl(215 30% 9%)" />
      {Array.from({ length: 130 }, (_, i) => { const y = 16 + R() * 150; const w = 62 + (y / 166) * 50; return <circle key={i} cx={(120 + (R() - 0.5) * 2 * w).toFixed(1)} cy={y.toFixed(1)} r={(0.7 + R()).toFixed(1)} fill="hsl(210 10% 75%)" opacity={0.28} />; })}
      {ring ? [1, 0.8, 0.58, 0.34].map((k, i) => <ellipse key={k} cx={cx} cy={px} rx={r * k} ry={r * k * 0.94} fill={i % 2 ? 'hsl(210 12% 74%)' : 'hsl(212 18% 32%)'} stroke="hsl(210 10% 82%)" strokeWidth={0.8} />) : <><ellipse cx={120} cy={px} rx={c.id === 'wall' ? 36 : 25} ry={c.id === 'wall' ? 30 : 20} fill="hsl(212 16% 42%)" stroke="hsl(210 10% 80%)" strokeWidth={1.2} /><ellipse cx={120} cy={px} rx={c.id === 'wall' ? 11 : 19} ry={c.id === 'wall' ? 7 : 14} fill="hsl(210 12% 78%)" /></>}
      <g stroke="hsl(50 90% 70%)" strokeWidth={1.3}><line x1={cx - r} x2={cx + r} y1={px + r + 9} y2={px + r + 9} /><line x1={cx - r} x2={cx - r} y1={px + r + 5} y2={px + r + 13} /><line x1={cx + r} x2={cx + r} y1={px + r + 5} y2={px + r + 13} /></g><text x={cx} y={Math.min(176, px + r + 23)} textAnchor="middle" fontSize={11} fill="hsl(50 90% 75%)">{ring ? `${ring} cm` : c.id === 'wall' ? 'thick wall' : 'normal loop'}</text>
      <g transform="translate(250 14)"><rect x={2} y={0} width={98} height={160} rx={26} fill="currentColor" fillOpacity={0.06} stroke="currentColor" strokeOpacity={0.35} /><path d="M20,128V46Q20,30 36,30H66Q82,30 82,46V128" fill="none" stroke="hsl(20 45% 62%)" strokeWidth={11} strokeLinecap="round" /><path d="M26,120Q48,128 44,108Q34,92 52,90Q70,92 62,76Q46,66 42,78" fill="none" stroke="hsl(350 45% 70%)" strokeWidth={7} strokeLinecap="round" /><circle cx={c.id === 'ileocolic' ? 21 : 52} cy={c.id === 'ileocolic' ? 108 : 91} r={12} fill="none" stroke={RED} strokeWidth={2.6} /></g>
      <text x={301} y={187} textAnchor="middle" fontSize={10.5} fill="currentColor">where it sits</text>
    </svg>
  );
}
const GUT: Record<M.GutDo, string> = { calm: 'Acetaminophen and a warning list', steroid: 'Short course of prednisone', surgeon: 'Surgeon now, scan again within hours', enema: 'Air or saline enema, surgeon informed' };
function GutColic() {
  const [seed, setSeed] = useState(0); const [scan, setScan] = useState<boolean | null>(null); const [act, setAct] = useState<M.GutDo | null>(null); const [sc, setSc] = useState({ n: 0, ok: 0 }); const c = useMemo(() => M.gutCase(seed), [seed]); const need = M.needScan(c); const right = M.gutDo(c);
  const go = (x: M.GutDo) => { if (act) return; setAct(x); setSc((s) => ({ n: s.n + 1, ok: s.ok + (x === right && scan === need ? 1 : 0) })); };
  const facts: [string, string, boolean][] = [['Pain', `${c.pain} of 10`, c.pain >= 7], ['Pattern', c.every ? `waves, every ${c.every} min` : c.id === 'mild' ? 'after meals, then gone' : 'steady with peaks', c.every > 0], ['Stool', c.blood ? 'dark red blood' : 'normal', c.blood], ['Vomit', c.bile ? 'green' : 'none or clear', c.bile], ['Belly', c.mass ? 'soft, a tender mass' : 'soft, no mass', c.mass], ['Pulse', `${c.hr} a minute`, c.hr > 110]];
  return (
    <Frame id="gut-colic" title="Belly pain with purple legs" sub="Scan or watch? If you scan, read where the trouble sits: the site decides who treats it." src={['vc-share', 'vc-intus', 'vc-intus2', 'vc-ronk']}>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <p className="text-sm"><b>{c.who}</b> with IgA vasculitis since last week.</p>
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">{facts.map(([l, v, bad]) => <div key={l} className={cn('rounded-xl border px-2.5 py-1.5 text-sm', bad && 'border-rose-500/60 bg-rose-500/10')}><div className="text-xs text-muted-foreground">{l}</div><div className={bad ? 'font-semibold' : ''}>{v}</div></div>)}</div>
          <p className="text-sm font-medium">1. Ultrasound?</p>
          <div className="flex flex-wrap gap-1.5"><Chip on={scan === true} disabled={scan !== null} tone={scan !== null ? (need ? 'right' : scan ? 'soso' : undefined) : undefined} onClick={() => setScan(true)}>Scan now</Chip><Chip on={scan === false} disabled={scan !== null} tone={scan !== null ? (!need ? 'right' : scan === false ? 'wrong' : undefined) : undefined} onClick={() => setScan(false)}>Examine again, no scan</Chip></div>
          {scan !== null && <p className="text-sm" aria-live="polite">{need ? (scan ? 'Yes: ' : 'It was needed: ') : scan ? 'Not wrong, but not needed: ' : 'Right: '}{need ? 'severe pain, blood, a mass or green vomit each call for an image.' : 'mild pain after meals, a soft belly and a normal stool can be watched. Look again tomorrow.'}</p>}
        </div>
        <div className="min-w-0 space-y-3">
          {scan !== null && (scan || need) ? <><BowelScan c={c} title={`Ultrasound of the bowel, ${c.ring ? `a ring of ${c.ring} cm` : c.id === 'wall' ? 'a thick wall' : 'a normal loop'}`} />{c.ring > 0 && <p className="text-xs text-muted-foreground">Rings in rings: bowel inside bowel, {c.len} cm long. Drawn scan, not a real one.</p>}</> : <p className="rounded-xl border border-dashed p-3 text-sm text-muted-foreground">{scan === null ? 'Decide about the scan first.' : 'No scan. The child is playing again after an hour.'}</p>}
          {scan !== null && <><p className="text-sm font-medium">2. And now?</p><div className="flex flex-wrap gap-1.5">{(Object.keys(GUT) as M.GutDo[]).map((k) => <Chip key={k} on={act === k} disabled={!!act} tone={act ? (k === right ? 'right' : k === act ? 'wrong' : undefined) : undefined} onClick={() => go(k)}>{GUT[k]}</Chip>)}</div></>}
          {act && <Verdict tone={right === 'surgeon' ? 'stop' : right === 'calm' ? 'ok' : 'warn'} title={{ mild: 'Mild colic', wall: 'Swollen, bleeding bowel wall', small: 'Small bowel intussusception', ileocolic: 'Ileocolic intussusception' }[c.id]}>{{ mild: 'Most belly pain in this disease ends in days. Tell the family to return for blood, green vomit or pain in waves.', wall: 'Intussusception is excluded, so a short course of prednisone, 1 to 2 mg/kg a day, may ease the pain (score 2.5 against 4.8 in the trial). No NSAID while the gut bleeds.', small: 'In this disease about 60 of 100 operated children have it here. Air from below does not reach it. Short ones may slip back, so the surgeon watches with a second scan.', ileocolic: 'The common kind in other children, about 40 of 100 operated ones here. An enema can push it back if the child is stable and there is no perforation.' }[c.id]}</Verdict>}
          <div className="flex items-center justify-between gap-2"><Next onClick={() => { setSeed((s) => s + 1); setScan(null); setAct(null); }}>Next child</Next><span className="text-xs text-muted-foreground" aria-live="polite">{sc.ok} of {sc.n} fully right</span></div>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 3d. kidney odds ───────────── */
function KidneyOdds() {
  const [w, setW] = useState(4); const [end, setEnd] = useState(false); const [old, setOld] = useState(false); const [belly, setBelly] = useState(false); const [back, setBack] = useState(false); const k = M.kidney(1000, w); const full = M.kidney(1000, 26); const f = [old, belly, back].filter(Boolean).length; const p = M.riskByFactors(f);
  const groups = end ? [{ count: round(full.last), label: 'with lasting kidney damage', hue: 352 }, { count: round(full.all) - round(full.last), label: 'urine changed, healed', hue: 42 }] : [{ count: round(k.big), label: 'nephritic or nephrotic', hue: 352 }, { count: round(k.all) - round(k.big), label: 'blood or protein only', hue: 42 }];
  return (
    <Frame id="kidney-odds" title="A thousand children with purple legs" sub="Move through the weeks and see when the kidney joins. Shares from a review of 1,133 children." src={['vc-narchi', 'vc-jkid']}>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <Crowd n={1000} groups={groups} title={end ? `Of 1,000 children about ${round(full.last)} keep kidney damage` : `Of 1,000 children ${round(k.all)} have a urine change by week ${w}`} />
          <Segmented label="Show" value={end ? 'end' : 'now'} onChange={(v) => setEnd(v === 'end')} options={[{ v: 'now', l: 'Urine, week by week' }, { v: 'end', l: 'Years later' }]} />
          {!end && <Slider label="Weeks since the first spots" value={w} min={0} max={26} onChange={setW} />}
        </div>
        <div className="min-w-0 space-y-3">
          {end ? <Verdict tone="info" title={`About ${round(full.last)} of 1,000`}>None after clean urine, 1.6 of 100 after a small change, 19.5 of 100 after nephritic or nephrotic illness. The red group is mostly made of the few who were ill early. That is why the strip matters.</Verdict> : <><div className="grid grid-cols-2 gap-2"><Stat label="urine changed by now" value={`${round(k.all)} of 1,000`} /><Stat label="of all who will change" value={pct(M.shown(w))} /></div><Verdict tone={w < 4 ? 'warn' : w < 26 ? 'info' : 'ok'} title={w < 4 ? 'The busy weeks' : w < 26 ? 'Most have declared themselves' : 'Six months: you can stop if it is clean'}>{w < 4 ? 'A clean strip today means little. Test often now.' : w < 26 ? `${round(full.all - k.all)} more of these 1,000 will still change before month 6.` : '97 of 100 urine changes have appeared. Children with a changed urine go on with the kidney team.'}</Verdict></>}
          <div className="space-y-2 rounded-xl border p-3">
            <p className="text-sm font-medium">This child</p>
            <Toggle label="Over 8 years at the start" on={old} onChange={setOld} /><Toggle label="Belly pain" on={belly} onChange={setBelly} /><Toggle label="A relapse" on={back} onChange={setBack} />
            <div className="h-3 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full" style={{ width: `${p}%`, background: f >= 2 ? RED : AMBER }} /></div>
            <p className="text-sm" aria-live="polite">{f >= 2 ? <><b>{p} of 100</b> with {f} of these signs got nephritis.</> : <><b>About 46 of 100</b> in that study got any kidney sign. {f === 1 ? 'One factor raises the odds 2 to 3 times; the exact share is not in the abstract.' : 'With none of the factors it is lower; the exact share is not in the abstract.'}</>}</p>
            <p className="text-xs text-muted-foreground">Finnish study, 223 children. Home strips found more small changes (46%) than the review (34%).</p>
          </div>
        </div>
      </div>
    </Frame>
  );
}

export const TOOLS_VC: Record<string, () => ReactElement> = {
  'fever-days': () => <FeverDays />,
  'incomplete-kd': () => <IncompleteKd />,
  'coronary-z': () => <CoronaryZ />,
  'ivig-math': () => <IvigMath />,
  'kd-or-misc': () => <KdOrMisc />,
  'misc-tiers': () => <MiscTiers />,
  'heart-back': () => <HeartBack />,
  'purpura-map': () => <PurpuraMap />,
  'urine-calendar': () => <UrineCalendar />,
  'gut-colic': () => <GutColic />,
  'kidney-odds': () => <KidneyOdds />,
};
