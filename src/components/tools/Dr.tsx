/* eslint-disable react-refresh/only-export-components */
import { useMemo, useState, type ReactElement, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Pause, Play, RotateCcw, Shuffle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Segmented, Slider, Toggle, Verdict, type Tone } from '@/components/ui/Controls';
import { Plot } from '@/components/ui/Plot';
import { Trend, Key } from '@/components/care/Trend';
import { Crowd } from '@/components/care/Crowd';
import { YearRing } from '@/components/care/YearRing';
import { pathOf } from '@/lib/plot';
import { useClock } from '@/lib/useClock';
import { cn, ink, wordTone } from '@/lib/utils';
import { Frame, Stat } from './Frame';
import {
  CHECKS, CLS, HDRUG, INFECT, JAKDRUG, KIDNEY, LANES, LUPFLARE, METHODS, MOLS, PAT, PREG, RATIO, REGIMENS, SDRUGS, STAGES, STEROIDS, SURG, TESTS_LIST, VD, WEEKS,
  azaDose, bcells, blocked, board, cortZone, cortisol, crcl, doseOn, doseWord, drugName, grams, halfBack, harms, hbvCase, hbvPlan, infBand, infOf100, labCall, labs, laneFlow, mec, order, r0, r1, raMom, screenCase, stack, surgCall, surgWindow, swap, taper, tbPlan, toPred, vaxPlan, verdicts, zoneOf,
  type Act, type Call, type Cls, type DrugName, type Gene, type Igra, type Jak, type Mol, type Pat, type PillIn, type Sig, type Slot, type Vax, type VDrug,
} from '@/lib/clinical/dr';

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
const Next = ({ onClick, children = 'Next patient' }: { onClick: () => void; children?: ReactNode }) => <Button variant="outline" onClick={onClick}><Shuffle className="h-4 w-4" /> {children}</Button>;
const Small = ({ children }: { children: ReactNode }) => <p className="text-xs text-muted-foreground">{children}</p>;
const SIG: Record<Sig, { h: number; m: string; l: string }> = { go: { h: 150, m: '✓', l: 'goes on' }, care: { h: 38, m: '!', l: 'with care' }, stop: { h: 352, m: '✕', l: 'stop' } };
const press = (f: () => void) => ({ role: 'button' as const, tabIndex: 0, onClick: f, onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }, className: 'cursor-pointer outline-none focus-visible:opacity-70' });

/* ───────────── 1a. the order that kills ───────────── */
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
function WeeklyTool() {
  const [seed, setSeed] = useState(2); const o = useMemo(() => order(seed), [seed]); const [at, setAt] = useState<Partial<Record<Slot, number>>>({}); const [hit, setHit] = useState<Slot | null>(null); const [n, setN] = useState(0); const [ok, setOk] = useState(0);
  const idx = (s: Slot) => at[s] ?? o.lines.find((l) => l.slot === s)?.start ?? 0; const cur = o.lines.map((l) => ({ ...l, i: idx(l.slot), opt: l.opts[idx(l.slot)] }));
  const left = cur.filter((l) => l.opt.bad > 0), deadly = cur.filter((l) => l.opt.bad === 2); const often = cur.find((l) => l.slot === 'often')?.opt.t ?? '';
  const week = DAYS.map((_, i) => (often === 'every day' ? true : often === 'as directed' ? i < 3 : i === 0)); const fine = week.map((_, i) => i === 0); const top = Math.max(7, ...stack(week).map(([, v]) => v));
  const tap = (s: Slot) => { if (!hit) { setHit(s); setN((v) => v + 1); if (s === o.worst) setOk((v) => v + 1); return; } const l = o.lines.find((x) => x.slot === s); if (l) setAt((a) => ({ ...a, [s]: (idx(s) + 1) % l.opts.length })); };
  const worst = o.lines.find((l) => l.slot === o.worst);
  return (
    <Frame id="weekly-not-daily" title="The order that kills" sub="New prescriptions without end. First tap the one line that could kill. Then tap each weak line until the order is safe." src={['dr-mtx', 'dr-folate', 'dr-tmp', 'dr-ckd']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0">
          <div className="rounded-xl border-2 border-dashed p-3">
            <div className="mb-2 flex items-baseline justify-between gap-2 border-b pb-2"><span className="text-2xl font-bold italic">Rx</span><span className="text-right text-sm">{o.name}, {o.age} years, {o.weight} kg<br /><span className="text-xs text-muted-foreground">{o.child ? 'juvenile arthritis' : 'rheumatoid arthritis'}</span></span></div>
            <ul className="space-y-1">
              {cur.map((l) => (
                <li key={l.slot}><button type="button" onClick={() => tap(l.slot)} className={cn('flex w-full items-baseline gap-2 rounded-lg border px-2 py-1.5 text-left text-sm transition', !hit && 'hover:border-primary', hit && l.opt.bad === 2 && 'border-rose-500 bg-rose-500/10', hit && l.opt.bad === 1 && 'border-amber-500 bg-amber-500/10', hit && l.opt.bad === 0 && 'border-emerald-500/50')}>
                  <span className="w-20 shrink-0 text-xs text-muted-foreground">{l.label}</span><span className="min-w-0 flex-1 font-medium">{l.opt.t}</span>{hit && <span aria-hidden className="shrink-0 text-xs font-bold">{l.opt.bad === 2 ? '✕' : l.opt.bad === 1 ? '!' : '✓'}</span>}
                </button></li>))}
            </ul>
          </div>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2"><Next onClick={() => { setSeed((s) => s + 1); setAt({}); setHit(null); }}>Next order</Next><span className="text-xs text-muted-foreground" aria-live="polite">{ok} of {n} found at first tap</span></div>
        </div>
        <div className="min-w-0 space-y-3">
          <svg viewBox="0 0 340 62" className="h-auto w-full" role="img" aria-label={`Tablet days in a week: ${often}`}>
            <title>{`Tablet days in a week: ${often}`}</title>
            {DAYS.map((d, i) => <g key={d}><rect x={4 + i * 48} y={18} width={44} height={38} rx={8} fill="hsl(var(--muted))" stroke="currentColor" strokeOpacity={0.25} /><text x={26 + i * 48} y={13} fontSize={11} textAnchor="middle" fill="currentColor">{d}</text>{week[i] && <><circle cx={26 + i * 48} cy={37} r={11} fill={hsl(i === 0 ? 48 : 352, 80, 55)} />{often === 'as directed' && <text x={26 + i * 48} y={42} fontSize={13} fontWeight={700} textAnchor="middle" fill="hsl(0 0% 10%)">?</text>}</>}</g>)}
          </svg>
          <Plot h={190} x={[0, 28]} y={[0, Math.ceil(top) + 1]} xLabel="days" yLabel="doses stacked in cells" xTicks={[0, 7, 14, 21, 28]} yTicks={[0, 2, 4, 6, 8]} title={`Doses stacked in cells over four weeks when taken ${often}`}>
            {(sx, sy) => <><path d={pathOf(stack(fine), sx, sy)} fill="none" stroke={hsl(150)} strokeWidth={2} strokeDasharray="5 4" /><path d={pathOf(stack(week), sx, sy)} fill="none" stroke={hsl(often === 'every day' ? 352 : 48)} strokeWidth={2.5} /><text x={sx(28) - 4} y={sy(2.3) - 4} fontSize={10} textAnchor="end" fill="currentColor">weekly, as it should be</text></>}
          </Plot>
          <Small>Teaching model: each dose leaves the cells with a half-life of 6 days. The gut, mouth and marrow pay for the stack.</Small>
          {!hit ? <Verdict tone="info" title="Which line could kill?">Look for a daily rhythm, a clashing drug, a sick kidney and a wrong dose.</Verdict>
            : left.length === 0 ? <Verdict tone="ok" title="Safe to sign">One weekday, one strength, a reason, folic acid, a working kidney, a short supply tied to the blood tests. Now have {o.name}{o.child ? ' and a parent' : ''} say the plan back.</Verdict>
              : <Verdict tone={deadly.length ? 'stop' : 'warn'} title={hit === o.worst ? (deadly.length ? 'Found it. Now repair it' : 'The deadly line is gone. Finish the rest') : `The deadly line is: ${worst?.label.toLowerCase()}`}><ul className="list-disc space-y-0.5 pl-4">{left.map((l) => <li key={l.slot}><b>{l.label}:</b> {l.opt.why}</li>)}</ul></Verdict>}
          {hit && o.worst === 'often' && <Small>If someone has already taken it daily: poison control and hospital the same day, with or without symptoms.</Small>}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 1b. go, repeat or hold ───────────── */
function Gauge({ label, v, max, lo, hi, unit, text }: { label: string; v: number; max: number; lo?: number; hi?: number; unit: string; text: string }) {
  const X = (q: number) => 10 + (Math.min(max, Math.max(0, q)) / max) * 300; const bad = (lo !== undefined && v < lo) || (hi !== undefined && v > hi);
  return (
    <svg viewBox="0 0 320 44" className="h-auto w-full" role="img" aria-label={`${label} ${text}${unit}`}>
      <title>{`${label} ${text}${unit}`}</title>
      <text x={10} y={12} fontSize={11.5} fill="currentColor">{label}</text><text x={310} y={12} fontSize={12.5} fontWeight={700} textAnchor="end" fill={bad ? wordTone(hsl(352, 70, 52)) : 'currentColor'}>{`${text}${unit}${bad ? ' ✕' : ''}`}</text>
      <rect x={10} y={20} width={300} height={9} rx={4.5} fill={hsl(150)} opacity={0.35} />
      {lo !== undefined && <rect x={10} y={20} width={X(lo) - 10} height={9} rx={4.5} fill={hsl(352)} opacity={0.5} />}{hi !== undefined && <rect x={X(hi)} y={20} width={310 - X(hi)} height={9} rx={4.5} fill={hsl(352)} opacity={0.5} />}
      <path d={`M${X(v)},17l-5,-0l5,14l5,-14z`} fill="currentColor" /><text x={lo !== undefined ? X(lo) : X(hi ?? 0)} y={41} fontSize={10} textAnchor="middle" fill="currentColor" opacity={0.7}>{`limit ${lo ?? hi}`}</text>
    </svg>
  );
}
function LabTool() {
  const q = useQuiz<Call>(1); const x = useMemo(() => labs(q.seed), [q.seed]); const a = labCall(x); const W: Record<Call, string> = { go: 'Take the dose, next tests on schedule', repeat: 'Adjust and repeat soon', hold: 'Hold the drug and act now' };
  return (
    <Frame id="lab-or-hold" title="Results are in: go, adjust or hold?" sub="An adult on 15 mg of methotrexate once a week. The limits are the UK ones, with the 3 times rule for ALT." src={['dr-sps', 'dr-jia26', 'dr-mtx']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-1"><p className="rounded-lg bg-muted/60 px-3 py-2 text-sm"><b>Says:</b> {x.sign}</p><Gauge label="ALT, times normal limit" v={x.alt} max={6} hi={3} unit=" ×" text={x.alt.toFixed(1)} /><Gauge label="White cells, per nanoliter" v={x.wbc} max={11} lo={3.5} unit="" text={x.wbc.toFixed(1)} /><Gauge label="Platelets, per nanoliter" v={x.plt} max={400} lo={140} unit="" text={String(x.plt)} /><Gauge label={`eGFR now (was ${x.egfr0})`} v={x.egfr} max={120} lo={60} unit=" mL/min" text={String(x.egfr)} /></div>
        <div className="min-w-0 space-y-3">
          <Guess q={q} ask="What do you do with this week's dose?" right={a.call} options={(['go', 'repeat', 'hold'] as Call[]).map((v) => ({ v, l: W[v] }))} />
          {q.guess && <Verdict tone={a.call === 'go' ? 'ok' : a.call === 'repeat' ? 'warn' : 'stop'} title={W[a.call]}><ul className="list-disc space-y-0.5 pl-4">{a.why.map((w) => <li key={w}>{w}</li>)}</ul></Verdict>}
          <Next onClick={q.next}>Next results</Next>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 1c. the calendar ───────────── */
function CalendarTool() {
  const [on, setOn] = useState<string[]>(['mtx', 'hcq']); const [year, setYear] = useState<'first' | 'later'>('first'); const [pick, setPick] = useState('mtx'); const list = CHECKS.filter((c) => on.includes(c.id)); const p = list.find((c) => c.id === pick) ?? list[0]; const visits = new Set(list.flatMap((c) => c[year])).size;
  const toggle = (id: string) => { setOn((o) => (o.includes(id) ? o.filter((x) => x !== id) : [...o, id])); setPick(id); };
  return (
    <Frame id="dmard-calendar" title="The year of blood tests" sub="Choose the drugs. Each ring is one drug, each mark a month with a test." src={['dr-sps', 'dr-lef', 'dr-ssz', 'dr-aza', 'dr-aao', 'dr-tcz', 'dr-tofa']}>
      <div className="mb-3 flex flex-wrap gap-1.5">{CHECKS.map((c) => <Chip key={c.id} on={on.includes(c.id)} onClick={() => toggle(c.id)}><span aria-hidden className="mr-1.5 inline-block h-2.5 w-2.5 rounded-full" style={{ background: hsl(c.hue) }} />{c.drug}</Chip>)}</div>
      <div className="grid items-start gap-4 md:grid-cols-2">
        <YearRing title={`Test months in the ${year === 'first' ? 'first' : 'second'} year`} labels={Array.from({ length: 12 }, (_, i) => String(i + 1))} picked={p?.id} onPick={setPick} items={list.map((c) => ({ id: c.id, label: c.drug, months: c[year], hue: c.hue }))} />
        <div className="min-w-0 space-y-3">
          <Segmented label="Which year?" value={year} onChange={setYear} options={[{ v: 'first', l: 'First year' }, { v: 'later', l: 'Later years' }]} />
          <ul className="space-y-1 text-sm">{list.map((c) => <li key={c.id}><button type="button" onClick={() => setPick(c.id)} className={cn('flex w-full items-baseline gap-2 rounded-lg px-2 py-1 text-left', p?.id === c.id && 'bg-muted')}><span aria-hidden className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: hsl(c.hue) }} /><span className="min-w-0"><b>{c.drug}:</b> {c.what}</span></button></li>)}</ul>
          {p ? <Verdict tone="info" title={`${visits} months with a test`}>{p.drug}: {p.note}{list.length > 1 ? ' With two drugs the stricter rhythm counts for both.' : ''}</Verdict> : <Verdict tone="warn" title="No drug chosen">Tap one above.</Verdict>}
          <Small>Month 1 can hold several draws: every 1 to 2 weeks at the start of methotrexate, sulfasalazine and azathioprine.</Small>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 1d. the kidney slider ───────────── */
function KidneyTool() {
  const [f, setF] = useState(true); const [age, setAge] = useState(74); const [kg, setKg] = useState(61); const [cr, setCr] = useState(1.1); const v = crcl(age, kg, cr, f); const X = (q: number) => 110 + (Math.min(130, q) / 130) * 240;
  return (
    <Frame id="dmard-kidney" title="One kidney number, six drugs" sub="Move age, weight and creatinine. The line crosses every drug at once." src={['dr-mtx', 'dr-ckd', 'dr-aao', 'dr-upa']}>
      <Presets label="Patient:" items={[{ l: 'Rosa, 74', v: [true, 74, 61, 1.1] as const }, { l: 'Carl, 81, thin', v: [false, 81, 55, 1.4] as const }, { l: 'Keisha, 33', v: [true, 33, 72, 0.7] as const }, { l: 'Nephritis', v: [true, 28, 58, 2.1] as const }]} onPick={([a, b, c, d]) => { setF(a); setAge(b); setKg(c); setCr(d); }} />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-3"><Segmented value={f ? 'f' : 'm'} onChange={(x) => setF(x === 'f')} options={[{ v: 'f', l: 'Woman' }, { v: 'm', l: 'Man' }]} /><Slider label="Age" value={age} min={18} max={95} unit=" years" onChange={setAge} /><Slider label="Weight" value={kg} min={40} max={140} unit=" kg" onChange={setKg} /><Slider label="Creatinine" value={cr} min={0.4} max={4} step={0.1} unit=" mg/dL" onChange={setCr} hint={`${r0(cr * 88.4)} µmol/L`} />
          <div className="rounded-xl bg-muted/60 p-3 text-sm"><div className="text-xs text-muted-foreground">Cockcroft-Gault</div>(140 - {age}) × {kg}{f ? ' × 0.85' : ''} ÷ (72 × {cr.toFixed(1)}) = <b>{r0(v)} mL/min</b></div></div>
        <div className="min-w-0">
          <svg viewBox="0 0 360 212" className="h-auto w-full" role="img" aria-label={`Clearance ${r0(v)} against the limits of six drugs`}>
            <title>{`Clearance ${r0(v)} against the limits of six drugs`}</title>
            {KIDNEY.map((d, i) => { const y = 18 + i * 29; const z = d.zones; return <g key={d.id}><text x={4} y={y + 13} fontSize={10.5} fill="currentColor">{d.name}</text>{z.map(([lo, s], k) => { const hi = k === 0 ? 130 : z[k - 1][0]; return <g key={lo}><rect x={X(lo)} y={y} width={Math.max(0, X(hi) - X(lo))} height={18} fill={hsl(SIG[s].h)} opacity={0.55} stroke="hsl(var(--card))" /><text x={(X(lo) + X(hi)) / 2} y={y + 13} fontSize={11} fontWeight={700} textAnchor="middle" fill="currentColor">{SIG[s].m}</text></g>; })}</g>; })}
            <path d={`M${X(v)},10V194`} stroke="currentColor" strokeWidth={2.5} /><text x={Math.min(330, Math.max(125, X(v)))} y={9} fontSize={11} fontWeight={700} textAnchor="middle" fill="currentColor">{`${r0(v)}`}</text>
            {[0, 30, 60, 90, 120].map((t) => <text key={t} x={X(t)} y={207} fontSize={10} textAnchor="middle" fill="currentColor" opacity={0.7}>{t}</text>)}
          </svg>
          <ul className="mt-2 space-y-1 text-sm" aria-live="polite">{KIDNEY.map((d) => { const z = zoneOf(d, v); return <li key={d.id}><b style={{ color: wordTone(hsl(SIG[z[1]].h, 65, 42)) }}>{SIG[z[1]].m}</b> <b>{d.name}:</b> {z[2]}</li>; })}</ul>
        </div>
      </div>
      <Small>The NSAID limits are common practice, not from a label. An acute fall counts more than a stable low number: with vomiting or diarrhea methotrexate waits.</Small>
    </Frame>
  );
}

/* ───────────── 1e. two genes, one dose ───────────── */
const GENES: { v: Gene; l: string }[] = [{ v: 'n', l: 'Normal' }, { v: 'i', l: 'Intermediate' }, { v: 'p', l: 'Poor' }];
function GeneTool() {
  const [t, setT] = useState<Gene>('n'); const [n, setN] = useState<Gene>('i'); const [kg, setKg] = useState(60); const [per, setPer] = useState(2); const [allo, setAllo] = useState(false); const d = azaDose(kg, per, t, n, allo); const scale = 250 / Math.max(1, d.full);
  const flow = (g: Gene) => (g === 'n' ? 16 : g === 'i' ? 8 : 1.5);
  return (
    <Frame id="tpmt-dose" title="Two genes, one dose" sub="TPMT and NUDT15 drain the active products of azathioprine. A narrow drain means a full marrow." src={['dr-cpic', 'dr-aza']}>
      <Presets items={[{ l: 'Both normal', v: ['n', 'n', false] as const }, { l: 'NUDT15 one copy lost', v: ['n', 'i', false] as const }, { l: 'Both intermediate', v: ['i', 'i', false] as const }, { l: 'NUDT15 poor', v: ['n', 'p', false] as const }, { l: 'Gout pill added', v: ['n', 'n', true] as const }]} onPick={([a, b, c]) => { setT(a); setN(b); setAllo(c); }} />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0">
          <svg viewBox="0 0 340 214" className="h-auto w-full" role="img" aria-label="Azathioprine flows into a tank with two drains">
            <title>Azathioprine flows into a tank with two drains</title>
            <text x={170} y={14} fontSize={11.5} textAnchor="middle" fill="currentColor">azathioprine</text><path d="M170,20V46" stroke={hsl(262)} strokeWidth={10} />
            <rect x={80} y={50} width={180} height={92} rx={12} fill="hsl(var(--muted))" stroke="currentColor" strokeOpacity={0.4} />
            {(() => { const lev = Math.min(0.97, (allo ? 0.5 : 0.28) + (t === 'i' ? 0.2 : t === 'p' ? 0.55 : 0) + (n === 'i' ? 0.2 : n === 'p' ? 0.55 : 0)); return <><rect x={83} y={139 - lev * 86} width={174} height={lev * 86} rx={8} fill={hsl(lev > 0.7 ? 352 : lev > 0.4 ? 38 : 262)} opacity={0.55} /><path d="M80,76H260" stroke={hsl(352)} strokeDasharray="5 4" strokeWidth={1.5} /><text x={170} y={70} fontSize={10} textAnchor="middle" fill="currentColor">marrow failure above this line</text><text x={170} y={128} fontSize={11.5} fontWeight={700} textAnchor="middle" fill="currentColor">active product at full dose</text></>; })()}
            <path d="M120,144V180" stroke={hsl(168)} strokeWidth={flow(t)} /><path d="M220,144V180" stroke={hsl(204)} strokeWidth={flow(n)} /><text x={120} y={196} fontSize={11} textAnchor="middle" fill="currentColor">TPMT</text><text x={220} y={196} fontSize={11} textAnchor="middle" fill="currentColor">NUDT15</text>
            {allo && <><path d="M266,96h40" stroke={hsl(20)} strokeWidth={10} opacity={0.35} /><path d="M276,84l20,24M296,84l-20,24" stroke={hsl(352)} strokeWidth={3} /><text x={334} y={126} fontSize={10} textAnchor="end" fill="currentColor">third drain shut</text></>}
            <text x={120} y={209} fontSize={10} textAnchor="middle" fill="currentColor" opacity={0.75}>{GENES.find((g) => g.v === t)?.l}</text><text x={220} y={209} fontSize={10} textAnchor="middle" fill="currentColor" opacity={0.75}>{GENES.find((g) => g.v === n)?.l}</text>
          </svg>
          <Small>Level in the tank is a sketch, not a measured value.</Small>
        </div>
        <div className="min-w-0 space-y-3">
          <Segmented label="TPMT" value={t} options={GENES} onChange={setT} /><Segmented label="NUDT15" value={n} options={GENES} onChange={setN} /><Slider label="Weight" value={kg} min={20} max={120} unit=" kg" onChange={setKg} /><Slider label="Planned dose" value={per} min={2} max={2.5} step={0.1} unit=" mg/kg" onChange={setPer} /><Toggle label="Takes allopurinol" on={allo} onChange={setAllo} />
          {d.drug ? <><svg viewBox="0 0 270 40" className="h-auto w-full" role="img" aria-label={`Start with ${r0(d.from)} to ${r0(d.to)} mg of ${r0(d.full)} mg`}><title>{`Start with ${r0(d.from)} to ${r0(d.to)} mg of ${r0(d.full)} mg`}</title><rect x={10} y={8} width={250} height={14} rx={7} fill="hsl(var(--muted))" stroke="currentColor" strokeOpacity={0.3} /><rect x={10 + d.from * scale - (d.from === d.to ? 4 : 0)} y={8} width={Math.max(4, (d.to - d.from) * scale)} height={14} rx={4} fill={hsl(150)} /><text x={10} y={36} fontSize={10.5} fill="currentColor">0</text><text x={260} y={36} fontSize={10.5} textAnchor="end" fill="currentColor">{`full dose ${r0(d.full)} mg`}</text></svg>
            <Verdict tone={d.lo === 1 && !allo ? 'ok' : 'warn'} title={d.from === d.to ? `Start: ${r0(d.to)} mg a day` : `Start: ${r0(d.from)} to ${r0(d.to)} mg a day`}>{d.lo === 1 ? 'Both genes normal: full starting dose.' : d.kind === 'both intermediate' ? 'Both intermediate: 20 to 50% of the dose.' : 'One intermediate: 30 to 80% of the dose.'} {kg} kg × {per} mg/kg{allo ? ', then a quarter to a third because of allopurinol' : ''}. Wait 2 to 4 weeks before each step, with weekly counts in the first month. Round to tablets of 50 mg (halves are possible).</Verdict></>
            : <Verdict tone="stop" title="Choose another drug">One poor result is enough, also when the other gene is normal. Folic acid and close counts do not make up for it. Name the result in the allergy list.</Verdict>}
          <Small>The label starts rheumatoid arthritis at 1 mg/kg. The CPIC fractions apply to a planned start of 2 mg/kg or more.</Small>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 2a. same strength, other drug ───────────── */
function SwapTool() {
  const [from, setFrom] = useState('pred'); const [mg, setMg] = useState(20); const pred = toPred(from, mg); const top = Math.max(1, ...STEROIDS.map((s) => swap(from, mg, s.id))); const max = from === 'dex' ? 40 : from === 'hc' ? 400 : 100;
  const fmt = (v: number) => (v < 1 ? v.toFixed(2).replace(/0$/, '') : v < 10 ? String(r1(v)) : String(r0(v)));
  return (
    <Frame id="steroid-swap" title="Same strength, other drug" sub="Pick what the patient takes. The bars show the matching dose, the clock how long each one acts in the tissue." src={['dr-ese', 'dr-words']}>
      <Presets items={[{ l: 'Prednisone 20', v: ['pred', 20] as const }, { l: 'Dexamethasone 6', v: ['dex', 6] as const }, { l: 'Hydrocortisone 200', v: ['hc', 200] as const }, { l: 'Methylprednisolone 32', v: ['mp', 32] as const }]} onPick={([a, b]) => { setFrom(a); setMg(b); }} />
      <div className="mb-3 flex flex-wrap gap-1.5">{STEROIDS.map((s) => <Chip key={s.id} on={from === s.id} onClick={() => { const v = swap(from, mg, s.id); const cap = s.id === 'dex' ? 40 : s.id === 'hc' ? 400 : 100; setFrom(s.id); setMg(Math.min(cap, Math.max(s.id === 'dex' ? 0.5 : 1, s.id === 'dex' ? Math.round(v * 2) / 2 : Math.round(v)))); }}>{s.name}</Chip>)}</div>
      <Slider label={`${STEROIDS.find((s) => s.id === from)?.name ?? ''} a day`} value={mg} min={from === 'dex' ? 0.5 : 1} max={max} step={from === 'dex' ? 0.5 : 1} unit=" mg" onChange={setMg} />
      <svg viewBox="0 0 360 226" className="mt-3 h-auto w-full" role="img" aria-label={`Doses equal to ${fmt(pred)} mg of prednisone`}>
        <title>{`Doses equal to ${fmt(pred)} mg of prednisone`}</title>
        <text x={4} y={12} fontSize={10.5} fill="currentColor" opacity={0.7}>same strength, mg a day</text><text x={356} y={12} fontSize={10.5} textAnchor="end" fill="currentColor" opacity={0.7}>hours of action</text>
        {STEROIDS.map((s, i) => { const v = swap(from, mg, s.id); const y = 22 + i * 38; const H = (h: number) => 236 + (h / 72) * 118; return (
          <g key={s.id}><text x={4} y={y + 10} fontSize={11} fontWeight={s.id === from ? 700 : 400} fill="currentColor">{s.name}</text><rect x={4} y={y + 15} width={Math.max(2, (v / top) * 160)} height={12} rx={4} fill={hsl(s.id === from ? 20 : 204)} /><text x={10 + Math.max(2, (v / top) * 160)} y={y + 25.5} fontSize={12} fontWeight={700} fill="currentColor">{fmt(v)}</text>
            <path d={`M236,${y + 21}H354`} stroke="currentColor" strokeOpacity={0.25} /><rect x={236} y={y + 15} width={H(s.hours[0]) - 236} height={12} rx={4} fill={hsl(38)} /><rect x={H(s.hours[0])} y={y + 15} width={H(s.hours[1]) - H(s.hours[0])} height={12} fill={hsl(38)} opacity={0.4} /><text x={356} y={y + 10} fontSize={10} textAnchor="end" fill="currentColor">{`${s.hours[0]} to ${s.hours[1]} h`}</text></g>); })}
        {[0, 24, 48, 72].map((h) => <text key={h} x={236 + (h / 72) * 118} y={222} fontSize={10} textAnchor={h === 72 ? 'end' : 'middle'} fill="currentColor" opacity={0.7}>{h}</text>)}
      </svg>
      <Verdict tone={pred > 100 ? 'stop' : pred > 30 ? 'warn' : 'info'} title={`${fmt(pred)} mg of prednisone a day: ${doseWord(pred)} dose`}>Formula: {fmt(mg)} ÷ {STEROIDS.find((s) => s.id === from)?.eq} × 5. {pred <= 6 && pred >= 4 ? 'About what the body makes itself. ' : pred > 6 ? `About ${r0(pred / 5)} times the body's own output. ` : 'Less than the body makes itself. '}{from === 'dex' ? 'Dexamethasone acts for days and silences the adrenal axis for longer.' : 'The ratios are old estimates: after a switch look at the patient again.'}</Verdict>
    </Frame>
  );
}

/* ───────────── 2b. harm meter ───────────── */
const SPOT: Record<string, [number, number, string]> = { mind: [88, 24, 'M88,12c-10,0 -15,7 -14,14c1,6 6,9 14,9c8,0 13,-3 14,-9c1,-7 -4,-14 -14,-14z'], eye: [88, 43, 'M78,43q10,-8 20,0q-10,8 -20,0z'], face: [88, 58, 'M70,54q-6,10 4,18h28q10,-8 4,-18q-18,14 -36,0z'], lung: [88, 102, 'M84,86c-14,2 -20,16 -19,32c8,2 17,0 19,-6zM100,86c14,2 20,16 19,32c-8,2 -17,0 -19,-6z'], heart: [93, 110, 'M93,122c-12,-9 -10,-18 -4,-18q3,0 4,4q1,-4 4,-4c6,0 8,9 -4,18z'], gland: [72, 140, 'M62,146q8,-14 18,-2zM106,144q10,-12 18,2z'], sugar: [92, 156, 'M68,158q12,-8 26,-4q16,2 26,-4q-4,14 -24,13q-20,1 -28,-5z'], bone: [78, 216, 'M72,188q6,-5 10,0v56q-5,5 -10,0z'], skin: [136, 150, 'M130,112q8,-3 11,4l9,48q-1,6 -9,5z'] };
function HarmTool() {
  const [p, setP] = useState(15); const [m, setM] = useState(6); const [who, setWho] = useState<'older' | 'younger'>('older'); const [pick, setPick] = useState('lung'); const h = harms(p, m); const o = h.find((x) => x.id === pick) ?? h[0]; const inf = INFECT[who][infBand(p)], base = INFECT[who][0]; const hue = [210, 48, 28, 352];
  return (
    <Frame id="harm-meter" title="What this dose does to the body" sub="Move dose and time. Tap an organ. Colors rank the risk; the numbers come from the cited studies." src={['dr-geo', 'dr-cvd', 'dr-pattern', 'dr-curtis', 'dr-ese', 'dr-pjp']}>
      <Presets items={[{ l: 'Bridge: 10 mg, 1 month', v: [10, 1] as const }, { l: 'Polymyalgia: 15 mg', v: [15, 3] as const }, { l: '"Just 5 mg", 3 years', v: [5, 36] as const }, { l: 'Temporal artery: 60 mg', v: [60, 1] as const }]} onPick={([a, b]) => { setP(a); setM(b); }} />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0">
          <svg viewBox="0 0 330 264" className="h-auto w-full" role="group" aria-label={`Body at ${p} mg of prednisone for ${m} months`}>
            <title>{`Body at ${p} mg of prednisone for ${m} months`}</title>
            <path d="M92,6c-20,0 -27,16 -25,34c2,16 10,26 17,30v6c-14,4 -32,6 -37,18l-12,70q2,8 9,6l14,-54l2,44l4,90q8,6 16,0l8,-70l8,70q8,6 16,0l4,-90l2,-44l14,54q7,2 9,-6l-12,-70c-5,-12 -23,-14 -37,-18v-6c7,-4 15,-14 17,-30c2,-18 -5,-34 -25,-34z" fill="hsl(var(--muted))" stroke="currentColor" strokeOpacity={0.35} />
            {h.map((x) => { const s = SPOT[x.id]; if (!s) return null; return <g key={x.id} {...press(() => setPick(x.id))} aria-label={`${x.name}: level ${x.level} of 3`} aria-pressed={pick === x.id}><path d={s[2]} fill={hsl(hue[x.level], x.level ? 75 : 20, x.level ? 52 : 65)} opacity={x.level ? 0.9 : 0.5} stroke={pick === x.id ? 'currentColor' : 'none'} strokeWidth={2} /></g>; })}
            {h.map((x, i) => <g key={x.id} {...press(() => setPick(x.id))} aria-label={`Show ${x.name}`}><rect x={172} y={4 + i * 28.5} width={154} height={25} rx={7} fill={pick === x.id ? 'hsl(var(--primary) / 0.15)' : 'transparent'} stroke="currentColor" strokeOpacity={pick === x.id ? 0.6 : 0.15} /><text x={180} y={20.5 + i * 28.5} fontSize={11} fill="currentColor">{x.name}</text>{[1, 2, 3].map((k) => <rect key={k} x={272 + k * 12} y={11 + i * 28.5} width={9} height={11} rx={2} fill={k <= x.level ? hsl(hue[x.level], 75, 52) : 'currentColor'} opacity={k <= x.level ? 1 : 0.12} />)}</g>)}
          </svg>
          <Verdict tone={o.level >= 3 ? 'stop' : o.level === 2 ? 'warn' : 'info'} title={`${o.name}: ${['no added risk shown', 'some', 'clear', 'high'][o.level]}`}>{o.text}</Verdict>
        </div>
        <div className="min-w-0 space-y-3">
          <Slider label="Prednisone a day" value={p} min={0} max={80} step={2.5} unit=" mg" onChange={setP} /><Slider label="For how long" value={m} min={0} max={60} unit=" months" onChange={setM} hint={m === 0 ? 'less than one month' : undefined} />
          <Segmented label="Serious infection in a year" value={who} onChange={setWho} options={[{ v: 'older', l: 'Medicare' }, { v: 'younger', l: 'Younger, insured' }]} />
          <Crowd n={100} title={`${inf} of 100 with a serious infection in one year`} groups={[{ count: Math.round(base), label: 'would happen without steroid', hue: 210 }, { count: Math.round(inf) - Math.round(base), label: 'more at this dose', hue: 352 }]} />
          <Small>{inf} of 100 at this dose, {base} without, in people with rheumatoid arthritis. Groups: 0, up to 5, over 5 to 10, over 10 mg. The levels from 0 to 3 are our ranking, not a score from a study.{m < 1 && p > 0 ? ' Short courses count too: in days 5 to 30 sepsis is about 5 times as frequent as before, clots 3 times.' : ''}</Small>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 2c. taper builder ───────────── */
function TaperTool() {
  const [s, setS] = useState(40); const [pace, setPace] = useState(0.5); const [use, setUse] = useState<'short' | 'long'>('long'); const [now, setNow] = useState(6); const st = taper(s, pace); const end = st[st.length - 1].week; const t = Math.min(now, end); const d = doseOn(st, t);
  const pts = st.flatMap((x, i) => (i ? [[x.week, st[i - 1].dose], [x.week, x.dose]] : [[x.week, x.dose]]) as [number, number][]); const fast = taper(s, 0), slow = taper(s, 1); const nx = st.find((x) => x.week > t);
  const zone = d > 20 ? 0 : d > 5 ? 1 : d > 0 ? 2 : 3; const Z: [Tone, string, string][] = [['info', 'Fast zone', 'The disease was just quieted. Falls of 5 to 10 mg a week are allowed here. Watch sugar, sleep and infection.'], ['warn', 'Relapse zone', 'Most relapses show here. Before each step ask for the first symptoms and check the marker of the disease.'], ['warn', 'Gland zone', 'Below 5 mg the gland must carry the day. Tired, sick, faint: morning cortisol before you call it a flare.'], ['ok', 'Off', 'Keep the sick-day plan for the months after: the gland may still answer weakly under stress.']];
  return (
    <Frame id="taper-builder" title="Build the way down" sub="Start dose and pace within the 2024 guideline steps. Slide through the weeks to see where you are." src={['dr-ese']}>
      <Presets items={[{ l: 'Artery: 60 mg', v: [60, 1] as const }, { l: 'Lupus flare: 40 mg', v: [40, 0.5] as const }, { l: 'Polymyalgia: 15 mg', v: [15, 1] as const }, { l: 'Child, 20 mg', v: [20, 0] as const }]} onPick={([a, b]) => { setS(a); setPace(b); setUse('long'); setNow(0); }} />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-3"><Segmented label="Time on steroid so far" value={use} onChange={setUse} options={[{ v: 'short', l: 'Under 3 weeks' }, { v: 'long', l: 'A month or more' }]} /><Slider label="Start dose" value={s} min={5} max={80} step={5} unit=" mg" onChange={setS} /><Segmented label="Pace" value={String(pace)} onChange={(v) => setPace(Number(v))} options={[{ v: '0', l: 'Fastest' }, { v: '0.5', l: 'Middle' }, { v: '1', l: 'Slowest' }]} />
          {use === 'long' && <><Slider label="You are in week" value={t} min={0} max={end} onChange={setNow} /><div className="grid grid-cols-3 gap-2"><Stat label="Dose now" value={`${d} mg`} /><Stat label="Weeks in all" value={end} /><Stat label="Total" value={`${r1(grams(st))} g`} /></div></>}</div>
        <div className="min-w-0">
          {use === 'short' ? <Verdict tone="ok" title="No taper needed">Under 3 to 4 weeks the axis recovers by itself, whatever the dose: stop at once when the reason is over. A taper is then only for the disease, if it tends to come back.</Verdict> : <>
            <Plot h={230} x={[0, Math.max(8, slow[slow.length - 1].week)]} y={[0, Math.max(10, s)]} xLabel="weeks" yLabel="prednisone, mg a day" xTicks={[0, 10, 20, 30, 40, 50, 60, 70, 80]} yTicks={[0, 5, 10, 20, 40, 60, 80]} title={`Taper from ${s} mg in ${end} weeks`}>
              {(sx, sy) => <><rect x={sx(0)} y={sy(5)} width={sx(Math.max(8, slow[slow.length - 1].week)) - sx(0)} height={sy(0) - sy(5)} fill={hsl(38)} opacity={0.18} /><path d={pathOf(fast.map((x) => [x.week, x.dose] as [number, number]), sx, sy)} fill="none" stroke="currentColor" strokeOpacity={0.3} strokeDasharray="3 3" /><path d={pathOf(slow.map((x) => [x.week, x.dose] as [number, number]), sx, sy)} fill="none" stroke="currentColor" strokeOpacity={0.3} strokeDasharray="3 3" /><path d={pathOf(pts, sx, sy)} fill="none" stroke={hsl(20)} strokeWidth={2.5} /><circle cx={sx(t)} cy={sy(d)} r={6} fill={hsl(20)} stroke="hsl(var(--card))" strokeWidth={2} /></>}
            </Plot>
            <Verdict tone={Z[zone][0]} title={`Week ${t}: ${d} mg. ${Z[zone][1]}`}>{Z[zone][2]}{nx ? ` Next step: ${nx.dose} mg in week ${nx.week}.` : ''}</Verdict></>}
        </div>
      </div>
      {use === 'long' && <details className="mt-3 rounded-xl border p-3 text-sm"><summary className="cursor-pointer font-medium">The schedule to write on the prescription</summary><ol className="mt-2 flex flex-wrap gap-1.5 text-xs">{st.map((x) => <li key={x.week} className="rounded-lg bg-muted px-2 py-1">week {x.week}: <b>{x.dose} mg</b></li>)}</ol></details>}
      <Small>Dashed: the fastest and slowest way within the guideline. Each disease adds its own pace: see <Go id="polymyalgia">polymyalgia</Go> and <Go id="giant-cell-arteritis">giant cell arteritis</Go>.</Small>
    </Frame>
  );
}

/* ───────────── 2d. waking the axis ───────────── */
function AxisTool() {
  const [mo, setMo] = useState(18); const [pt, setPt] = useState(3); const c = useClock({ rate: 1.5, max: 18 }); const [tests, setTests] = useState<[number, number][]>([]); const f = 0.7 + ((pt * 37) % 10) / 12; const v = cortisol(mo, c.t, f); const z = cortZone(tests.length ? tests[tests.length - 1][1] : 0); const last = tests[tests.length - 1];
  const reset = () => { c.reset(); setTests([]); }; const pts = Array.from({ length: 73 }, (_, i) => [i / 4, cortisol(mo, i / 4, f)] as [number, number]).filter(([t]) => t <= c.t + 0.01);
  return (
    <Frame id="axis-wake" title="Has the gland woken up?" sub="The patient is on 5 mg and the disease is quiet. Let months pass and decide when to draw the morning cortisol. The curve is a teaching model; only the limits come from the guideline." src={['dr-ese']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0">
          <svg viewBox="0 0 340 96" className="h-auto w-full" role="img" aria-label="Hypothalamus, pituitary and adrenal gland">
            <title>Hypothalamus, pituitary and adrenal gland</title>
            {([['Hypothalamus', 'CRH', 50], ['Pituitary', 'ACTH', 170], ['Adrenal', 'cortisol', 290]] as [string, string, number][]).map(([n, h, x], i) => { const a = Math.min(1, v / 12 + (2 - i) * 0.12); return <g key={n}><ellipse cx={x} cy={36} rx={40 - i * 2} ry={22 * (i === 2 ? 0.6 + a * 0.4 : 1)} fill={hsl(20, 75, 55)} opacity={0.2 + a * 0.7} stroke="currentColor" strokeOpacity={0.4} /><text x={x} y={40} fontSize={10} textAnchor="middle" fill="currentColor">{n}</text><text x={x} y={76} fontSize={11} textAnchor="middle" fill="currentColor" opacity={0.8}>{h}</text>{i < 2 && <path d={`M${x + 44},36h${28}m-7,-5l7,5l-7,5`} fill="none" stroke="currentColor" strokeWidth={1 + a * 3} />}</g>; })}
            <text x={170} y={93} fontSize={10} textAnchor="middle" fill="currentColor" opacity={0.7}>bright = awake, pale = asleep</text>
          </svg>
          <Trend title="Morning cortisol by month on 5 mg" x={[0, 18]} y={[0, 18]} xLabel="months on 5 mg" yLabel="mcg/dL" xTicks={[0, 3, 6, 9, 12, 15, 18]} yTicks={[0, 5, 10, 15]} band={{ lo: 10, hi: 18, label: 'recovered' }} now={r1(c.t)} series={[{ name: 'true', pts: tests.length ? pts : [[0, cortisol(mo, 0, f)]], hue: 20, faint: true }, { name: 'tests', pts: tests, hue: 204, dots: true, line: false }]} />
        </div>
        <div className="min-w-0 space-y-3">
          <Slider label="Months on steroid before" value={mo} min={0} max={48} unit=" months" onChange={(x) => { setMo(x); reset(); }} /><div className="flex flex-wrap gap-2"><Button variant="soft" onClick={() => c.setRunning(!c.running)}>{c.running ? <><Pause className="h-4 w-4" /> Pause</> : <><Play className="h-4 w-4" /> Let months pass</>}</Button><Button variant="outline" onClick={reset}><RotateCcw className="h-4 w-4" /> Reset</Button><Next onClick={() => { setPt((x) => x + 1); reset(); }}>New person</Next></div>
          <Button onClick={() => { c.setRunning(false); setTests((a) => [...a.filter(([t]) => Math.abs(t - c.t) > 0.05), [r1(c.t), r1(v)] as [number, number]].slice(-8)); }}>Draw cortisol at 8 a.m.</Button>
          {!last ? <Verdict tone="info" title={`Month ${r1(c.t)}: no test yet`}>Draw before the morning tablet, a day after the last one. {mo < 1 ? 'After less than a month of steroid no test would be needed at all.' : 'The longer the steroid, the longer the sleep.'}</Verdict>
            : <Verdict tone={z === 2 ? 'ok' : z === 1 ? 'warn' : 'stop'} title={`${last[1]} mcg/dL (${r0(last[1] * 27.6)} nmol/L): ${z === 2 ? 'awake' : z === 1 ? 'half awake' : 'asleep'}`}>{z === 2 ? `Stop the 5 mg. It took ${tests.length} ${tests.length === 1 ? 'test' : 'tests'}.` : z === 1 ? 'Stay on 5 mg. Repeat in weeks to months.' : 'Stay on 5 mg. Repeat in a few months, and give the sick-day plan again.'}</Verdict>}
          <Small>People differ: in this model the same {mo} months need half-times from {r1(halfBack(mo) * 0.7)} to {r1(halfBack(mo) * 1.45)} months. Fever at any time before recovery: double the dose.</Small>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 3a. names ───────────── */
function Molecule({ d }: { d: DrugName }) {
  const k = d.mol === 'new' ? (d.name.endsWith('ment') ? 'frag' : d.name.endsWith('mig') ? 'bi' : 'mab') : d.mol; const H = hsl(280), L = hsl(204), T = hsl(38, 85, 55);
  const Y = (x: number, c1: string, c2: string) => <g strokeLinecap="round" strokeWidth={9} fill="none"><path d={`M${x - 5},130V86L${x - 34},44`} stroke={c1} /><path d={`M${x + 5},130V86L${x + 34},44`} stroke={c2} /><path d={`M${x - 24},82L${x - 48},48`} stroke={L} /><path d={`M${x + 24},82L${x + 48},48`} stroke={L} /></g>;
  return (
    <svg viewBox="0 0 200 150" className="mx-auto h-auto w-full max-w-[260px]" role="img" aria-label={`Shape of ${d.name}`}>
      <title>{`Shape of ${d.name}`}</title>
      {(k === 'mab' || k === 'bi') && <>{Y(100, H, k === 'bi' ? hsl(150) : H)}<circle cx={58} cy={30} r={11} fill={T} />{k === 'bi' ? <rect x={131} y={20} width={20} height={20} rx={3} fill={hsl(352)} /> : <circle cx={142} cy={30} r={11} fill={T} />}</>}
      {k === 'decoy' && <><g strokeLinecap="round" strokeWidth={9} fill="none" stroke={H}><path d="M95,132V84" /><path d="M105,132V84" /></g><path d="M62,34q0,40 33,46" stroke={hsl(150)} strokeWidth={11} fill="none" strokeLinecap="round" /><path d="M138,34q0,40 -33,46" stroke={hsl(150)} strokeWidth={11} fill="none" strokeLinecap="round" /><circle cx={100} cy={46} r={15} fill={T} /><text x={100} y={146} fontSize={10} textAnchor="middle" fill="currentColor">antibody tail</text></>}
      {(k === 'peg' || k === 'frag') && <><g strokeLinecap="round" strokeWidth={9} fill="none"><path d="M96,96L74,52" stroke={H} /><path d="M110,90L90,48" stroke={L} /></g><circle cx={76} cy={30} r={11} fill={T} />{k === 'peg' && <path d="M104,100q22,-14 30,4t26,2t10,18t-24,8t-28,8t-24,-8" fill="none" stroke={hsl(38, 30, 55)} strokeWidth={4} />}<text x={100} y={146} fontSize={10} textAnchor="middle" fill="currentColor">{k === 'peg' ? 'no tail, PEG coat' : 'no tail'}</text></>}
      {k === 'jak' && <><ellipse cx={100} cy={70} rx={46} ry={22} fill={hsl(330)} /><path d="M100,48V92" stroke="hsl(var(--card))" strokeWidth={2} /><text x={100} y={118} fontSize={11} textAnchor="middle" fill="currentColor">small: enters the cell</text></>}
    </svg>
  );
}
function NameTool() {
  const q = useQuiz<Mol>(1); const d = useMemo(() => drugName(q.seed), [q.seed]); const m = MOLS.find((x) => x.v === d.mol) ?? MOLS[0]; const hue = [210, 280, 20];
  return (
    <Frame id="name-decoder" title="Read the name" sub="The ending tells what it is. Real drugs, and now and then an invented name built by the new rules." src={['dr-names', 'dr-ada', 'dr-knife']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0 rounded-xl bg-muted/50 p-4 text-center"><div className="break-words text-2xl font-bold sm:text-3xl" aria-live="polite">{q.guess ? d.cut.map((c, i) => <span key={`${c}-${i}`} style={{ color: wordTone(hsl(hue[i], 60, 52)) }}>{c}</span>) : d.name}</div>
          {q.guess ? <Molecule d={d} /> : <p className="mt-6 text-sm text-muted-foreground">Look at the last letters first.</p>}</div>
        <div className="min-w-0 space-y-3">
          <Guess q={q} ask="What kind of drug is it?" right={d.mol} options={MOLS.map((x) => ({ v: x.v, l: x.l }))} />
          {q.guess && <Verdict tone="info" title={`${d.name}: ${m.l.toLowerCase()}`}><ul className="list-disc space-y-0.5 pl-4"><li>{m.why}</li><li>Target: {d.target}.</li><li>{d.how}.</li>{!d.real && <li>This name does not exist. You will meet ones like it.</li>}</ul></Verdict>}
          <Next onClick={q.next}>Next name</Next><Small>Four letters after a hyphen, as in adalimumab-atto, only mark the maker. They carry no meaning.</Small>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 3b. the avoid board ───────────── */
function BoardTool() {
  const [seed, setSeed] = useState(3); const b = useMemo(() => board(seed), [seed]); const v = verdicts(b); const [out, setOut] = useState<Cls[]>([]); const [show, setShow] = useState(false); const [sum, setSum] = useState([0, 0]);
  const right = CLS.filter((c) => (v[c.v].s !== 'ok') === out.includes(c.v)).length; const missed = CLS.filter((c) => v[c.v].s === 'no' && !out.includes(c.v)); const open = CLS.filter((c) => v[c.v].s === 'ok');
  return (
    <Frame id="avoid-board" title="Who cannot have what?" sub="Read the history. Cross out every class that is unsafe or does not fit the disease, then check." src={['dr-ada', 'dr-tcz', 'dr-sec', 'dr-upa', 'dr-rtx', 'dr-aba', 'dr-aga', 'dr-acr21']}>
      <div className="mb-3 rounded-xl border-l-4 border-primary bg-muted/50 p-3 text-sm"><b>{b.name}, {b.age}</b>: {b.dis.t}. {b.hadTnf ? 'A TNF blocker has already failed. ' : 'No biologic so far. '}History: <b>{b.hist.map((h) => h.t).join('; ')}</b>.</div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {CLS.map((c) => { const x = out.includes(c.v); const s = v[c.v].s; const ok = (s !== 'ok') === x; return (
          <button key={c.v} type="button" aria-pressed={x} disabled={show} onClick={() => setOut((o) => (x ? o.filter((k) => k !== c.v) : [...o, c.v]))} className={cn('relative min-w-0 rounded-xl border p-2 text-left transition', x ? 'border-rose-500 bg-rose-500/10' : 'hover:bg-muted', show && (ok ? 'ring-2 ring-emerald-500' : 'ring-2 ring-rose-500'))}>
            <svg viewBox="0 0 120 54" className="h-auto w-full" aria-hidden><circle cx={28} cy={27} r={17} fill={hsl(c.hue)} opacity={x ? 0.35 : 0.9} /><path d={c.v === 'jak' ? 'M52,18h46a9,9 0 0 1 0,18h-46a9,9 0 0 1 0,-18z' : c.v === 'etn' || c.v === 'aba' ? 'M50,14q0,14 18,13h34M50,40q0,-14 18,-13' : 'M50,12l20,15h32M50,42l20,-15'} fill="none" stroke="currentColor" strokeWidth={5} strokeLinecap="round" opacity={x ? 0.3 : 0.75} />{x && <path d="M10,48L110,6" stroke={hsl(352)} strokeWidth={5} />}</svg>
            <div className="text-sm font-semibold leading-tight">{c.l}</div><div className="text-xs text-muted-foreground">{c.ex}</div>
            {show && <div className="mt-1 text-xs">{s === 'ok' ? '✓ ' : s === 'no' ? '✕ ' : '○ '}{v[c.v].why}</div>}
          </button>); })}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">{!show ? <Button onClick={() => { setShow(true); setSum(([a, n]) => [a + right, n + CLS.length]); }}>Check the board</Button> : <Next onClick={() => { setSeed((s) => s + 1); setOut([]); setShow(false); }} />}<span className="text-sm text-muted-foreground" aria-live="polite">{sum[0]} of {sum[1]} cards right</span></div>
      {show && <div className="mt-3"><Verdict tone={missed.length ? 'stop' : right === CLS.length ? 'ok' : 'warn'} title={missed.length ? `Dangerous miss: ${missed.map((c) => c.l).join(', ')}` : right === CLS.length ? 'All eight right' : `${right} of 8 right, no dangerous miss`}>Still open: {open.map((c) => `${c.l} (${c.ex})`).join(', ')}. Among these choose by the other organs (skin, eye, bowel), the route, cost and what {b.name} prefers. Screening comes before the first dose: <Go id="before-you-suppress">the list</Go>.</Verdict></div>}
    </Frame>
  );
}

/* ───────────── 3c. infection as people ───────────── */
function InfTool() {
  const [c, setC] = useState('etn'); const [who, setWho] = useState<'older' | 'younger'>('older'); const [band, setBand] = useState('1'); const x = RATIO.find((y) => y.v === c) ?? RATIO[0]; const b = Number(band); const n = infOf100(who, b, x.hr); const no = infOf100(who, 0, x.hr);
  return (
    <Frame id="infection-rate" title="What raises infection: the brand or the prednisone?" sub="100 people with rheumatoid arthritis for one year. Serious means hospital or IV antibiotics." src={['dr-geo', 'dr-bsr']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0"><Crowd n={100} title={`${r1(n)} of 100 with a serious infection`} groups={[{ count: Math.round(no), label: 'without prednisone', hue: 280 }, { count: Math.round(n) - Math.round(no), label: 'added by prednisone', hue: 20 }]} /></div>
        <div className="min-w-0 space-y-3">
          <Segmented label="Drug" value={c} onChange={setC} options={RATIO.map((y) => ({ v: y.v, l: y.l }))} /><Segmented label="Group" value={who} onChange={setWho} options={[{ v: 'older', l: 'Medicare (older)' }, { v: 'younger', l: 'Younger, insured' }]} /><Segmented label="Prednisone a day" value={band} onChange={setBand} options={[{ v: '0', l: 'None' }, { v: '1', l: 'To 5 mg' }, { v: '2', l: '5 to 10' }, { v: '3', l: 'Over 10' }]} />
          <Verdict tone={n > 14 ? 'stop' : n > 8 ? 'warn' : 'info'} title={`About ${r1(n)} of 100 in a year`}>{x.l}: hazard ratio {x.hr} ({x.ci}). Prednisone adds {r1(n - no)}. {b >= 2 ? 'Getting off prednisone does more than changing the brand.' : b === 0 ? 'This is as low as this group gets with this drug.' : 'Even the small dose adds people.'}</Verdict>
          <Small>Our multiplication of two studies: steroid groups from US claims data, drug ratios from the British register. It shows sizes, not one person's risk. About 1 in 10 in that register died within 30 days of a serious infection.</Small>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 3d. JAK lanes ───────────── */
const JHUE: Record<Jak, number> = { JAK1: 280, JAK2: 352, JAK3: 204, TYK2: 150 };
function LaneTool() {
  const [d, setD] = useState('upa'); const [dose, setDose] = useState(1); const [pick, setPick] = useState('il6'); const g = JAKDRUG[d] ?? JAKDRUG.none; const l = LANES.find((x) => x.id === pick) ?? LANES[0]; const f = laneFlow(l, g.f, dose);
  return (
    <Frame id="jak-lanes" title="Which lanes does the pill close?" sub="Each messenger needs its pair of enzymes inside the cell. Raise the dose and watch the selectivity blur. Strengths are schematic." src={['dr-upa', 'dr-tofa']}>
      <div className="mb-3 flex flex-wrap gap-1.5">{Object.entries(JAKDRUG).map(([k, x]) => <Chip key={k} on={d === k} onClick={() => setD(k)}>{x.l}</Chip>)}</div>
      <Slider label="Dose, label dose = 1" value={dose} min={0.5} max={4} step={0.5} unit=" ×" onChange={setDose} />
      <svg viewBox="0 0 360 262" className="mt-2 h-auto w-full" role="group" aria-label={`Seven signal lanes with ${g.l}`}>
        <title>{`Seven signal lanes with ${g.l}`}</title>
        <path d="M0,60H360M0,70H360" stroke={hsl(38, 60, 60)} strokeWidth={4} />
        <path d="M0,206q180,-22 360,0V262H0z" fill={hsl(204)} opacity={0.15} /><text x={180} y={256} fontSize={10.5} textAnchor="middle" fill="currentColor">gold lines: cell membrane. Blue: nucleus, where genes are read</text>
        {LANES.map((x, i) => { const cx = 30 + i * 50; const w = laneFlow(x, g.f, dose); const two = x.name.split(', '); return (
          <g key={x.id} {...press(() => setPick(x.id))} aria-label={`${x.name}: ${r0(w * 100)} percent flows`} aria-pressed={pick === x.id}>
            <rect x={cx - 23} y={2} width={46} height={244} rx={8} fill={pick === x.id ? 'hsl(var(--primary) / 0.12)' : 'transparent'} /><text x={cx} y={14} fontSize={9.5} fontWeight={700} textAnchor="middle" fill="currentColor">{two[0].replace('IFN-alpha', 'IFN-α').replace('IFN-gamma', 'IFN-γ')}</text>{two[1] && <text x={cx} y={25} fontSize={9.5} fontWeight={700} textAnchor="middle" fill="currentColor">{two[1]}</text>}
            <circle cx={cx} cy={38} r={7} fill={hsl(38, 85, 55)} /><path d={`M${cx - 7},50V96M${cx + 7},50V96`} stroke="currentColor" strokeWidth={4} strokeOpacity={0.6} />
            {x.pair ? x.pair.map((j, k) => { const b = blocked(g.f[j], dose); return <g key={`${j}-${k}`}><rect x={cx - 21 + k * 22} y={98} width={20} height={34} rx={5} fill={hsl(JHUE[j])} opacity={1 - b * 0.8} /><text x={cx - 11 + k * 22} y={119} fontSize={10.5} fontWeight={700} textAnchor="middle" fill={b < 0.35 ? ink(JHUE[j], 65, 50) : 'currentColor'}>{j === 'TYK2' ? 'T2' : `J${j.slice(3)}`}</text>{b > 0.5 && <path d={`M${cx - 20 + k * 22},130l18,-30`} stroke={hsl(352)} strokeWidth={2.5} />}</g>; }) : <text x={cx} y={118} fontSize={9.5} textAnchor="middle" fill="currentColor">no JAK</text>}
            <path d={`M${cx},136V196`} stroke={hsl(w > 0.6 ? 150 : w > 0.3 ? 38 : 352)} strokeWidth={Math.max(1, w * 16)} opacity={0.75} /><text x={cx} y={226} fontSize={11.5} fontWeight={700} textAnchor="middle" fill="currentColor">{`${r0(w * 100)}%`}</text>
          </g>); })}
      </svg>
      <Verdict tone={f < 0.3 ? 'stop' : f < 0.6 ? 'warn' : 'info'} title={`${l.name}: ${r0(f * 100)}% of the signal gets through`}>{l.pair ? `Pair: ${l.pair[0]} + ${l.pair[1]}. ` : 'No JAK in this lane. '}Its work: {l.job}. When it closes: {l.loss}.{d !== 'none' && dose > 1.5 ? ' At this dose the other enzymes are hit as well: that is why higher doses bring more infection and lower blood counts.' : ''}</Verdict>
    </Frame>
  );
}

/* ───────────── 4a. the list before the drug ───────────── */
function ScreenTool() {
  const [seed, setSeed] = useState(2); const s = useMemo(() => screenCase(seed), [seed]); const [set, setSet] = useState<string[]>([]); const [show, setShow] = useState(false); const [sum, setSum] = useState([0, 0]); const d = SDRUGS.find((x) => x.v === s.drug); const need = TESTS_LIST.map((t) => ({ t, why: t.need(s.drug, s.ctx) })); const right = need.filter((x) => !!x.why === set.includes(x.t.id)).length; const miss = need.filter((x) => x.why && !set.includes(x.t.id)); const extra = need.filter((x) => !x.why && set.includes(x.t.id));
  return (
    <Frame id="screen-list" title="What do you order before the first dose?" sub="A new person and a new drug each time. Fill the tray, then check it." src={['dr-euinf', 'dr-aga', 'dr-rtx', 'dr-upa', 'dr-cpic', 'dr-strong', 'dr-sle25', 'dr-mmf']}>
      <div className="mb-3 rounded-xl border-l-4 border-primary bg-muted/50 p-3 text-sm">{s.who}. Planned: <b>{d?.l}</b>.</div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {need.map(({ t, why }, i) => { const on = set.includes(t.id); const good = !!why === on; return (
          <button key={t.id} type="button" aria-pressed={on} disabled={show} onClick={() => setSet((a) => (on ? a.filter((x) => x !== t.id) : [...a, t.id]))} className={cn('flex min-w-0 items-center gap-2 rounded-xl border p-2 text-left text-sm transition', on ? 'border-primary bg-primary/10' : 'hover:bg-muted', show && (good ? 'ring-2 ring-emerald-500' : 'ring-2 ring-rose-500'))}>
            <svg viewBox="0 0 18 44" className="h-9 w-4 shrink-0" aria-hidden><rect x={2} y={2} width={14} height={7} rx={2} fill={hsl((i * 47) % 360)} /><path d="M3,9v26a6,6 0 0 0 12,0v-26z" fill="none" stroke="currentColor" strokeOpacity={0.5} />{on && <path d="M4,20v15a5,5 0 0 0 10,0v-15z" fill={hsl((i * 47) % 360)} opacity={0.7} />}</svg>
            <span className="min-w-0"><b className="block leading-tight">{t.l}</b>{show && <span className="text-xs text-muted-foreground">{why ?? 'Not needed for this drug.'}</span>}</span></button>); })}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">{!show ? <Button onClick={() => { setShow(true); setSum(([a, n]) => [a + right, n + TESTS_LIST.length]); }}>Check the tray</Button> : <Next onClick={() => { setSeed((x) => x + 1); setSet([]); setShow(false); }} />}<span className="text-sm text-muted-foreground" aria-live="polite">{sum[0]} of {sum[1]} right</span></div>
      {show && <div className="mt-3"><Verdict tone={miss.length ? 'stop' : extra.length ? 'warn' : 'ok'} title={miss.length ? `Missing: ${miss.map((x) => x.t.l).join(', ')}` : extra.length ? `Complete, with ${extra.length} extra` : 'Exactly right'}>{extra.length ? `Not needed here: ${extra.map((x) => x.t.l).join(', ')}. ` : ''}For everyone: hepatitis C once in adult life, HIV by risk, the vaccine record, teeth and skin.</Verdict></div>}
    </Frame>
  );
}

/* ───────────── 4b. TB result to start date ───────────── */
function TbTool() {
  const [igra, setIgra] = useState<Igra>('pos'); const [film, setFilm] = useState(false); const [cough, setCough] = useState(false); const [reg, setReg] = useState<(typeof REGIMENS)[number]['v']>('r4'); const p = tbPlan({ igra, film, cough }); const g = REGIMENS.find((x) => x.v === reg) ?? REGIMENS[0]; const X = (d: number) => 20 + (d / 300) * 325;
  return (
    <Frame id="tb-start" title="From TB result to start date" sub="Set the findings. The bar shows when the biologic may begin." src={['dr-ltbi', 'dr-sftb', 'dr-tbtest', 'dr-euinf']}>
      <Presets label="Patient:" items={[{ l: 'Nurse, IGRA positive', v: ['pos', false, false] as const }, { l: 'On prednisone, indeterminate', v: ['ind', false, false] as const }, { l: 'Coughing for 6 weeks', v: ['pos', true, true] as const }, { l: 'All clear', v: ['neg', false, false] as const }]} onPick={([a, b, c]) => { setIgra(a); setFilm(b); setCough(c); }} />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-3"><Segmented label="IGRA" value={igra} onChange={setIgra} options={[{ v: 'neg', l: 'Negative' }, { v: 'ind', l: 'Indeterminate' }, { v: 'pos', l: 'Positive' }]} /><Toggle label="Spots or a cavity on the chest film" on={film} onChange={setFilm} /><Toggle label="Cough, sweats or weight loss" on={cough} onChange={setCough} />{p.treat && <Segmented label="Treatment" value={reg} onChange={setReg} options={REGIMENS.map((x) => ({ v: x.v, l: x.l }))} />}</div>
        <div className="min-w-0 space-y-3">
          <svg viewBox="0 0 360 128" className="h-auto w-full" role="img" aria-label={p.start === null ? 'No start date yet' : `Biologic may start on day ${p.start}`}>
            <title>{p.start === null ? 'No start date yet' : `Biologic may start on day ${p.start}`}</title>
            {Array.from({ length: 11 }, (_, i) => <g key={i}><path d={`M${X(i * 30)},14V104`} stroke="currentColor" strokeOpacity={0.14} /><text x={X(i * 30)} y={118} fontSize={10} textAnchor="middle" fill="currentColor" opacity={0.7}>{i}</text></g>)}<text x={356} y={10} fontSize={10} textAnchor="end" fill="currentColor" opacity={0.7}>months</text>
            {p.treat ? <><rect x={X(0)} y={28} width={X(g.days) - X(0)} height={20} rx={6} fill={hsl(38)} opacity={0.7} /><text x={X(0) + 6} y={42} fontSize={11} fill="currentColor">TB treatment</text></> : p.start === null && <><rect x={X(0)} y={28} width={X(45) - X(0)} height={20} rx={6} fill={hsl(352)} opacity={0.5} /><text x={X(45) + 6} y={42} fontSize={11} fill="currentColor">{igra === 'ind' && !film && !cough ? 'repeat the test' : 'search for active TB'}</text></>}
            {p.start !== null ? <><rect x={X(p.start)} y={66} width={X(300) - X(p.start)} height={20} rx={6} fill={hsl(280)} opacity={0.7} /><text x={X(p.start) + 6} y={80} fontSize={11} fill="currentColor">biologic or JAK inhibitor</text></> : <text x={X(0)} y={80} fontSize={11.5} fontWeight={700} fill="currentColor">no start date yet</text>}
          </svg>
          <Verdict tone={p.tone} title={p.title}>{p.text}</Verdict>
          {p.treat && <Small>{reg === 'h9' ? 'Second choice now: long and harder on the liver, and methotrexate adds to it.' : reg === 'r4' ? 'Rifampin 10 mg/kg a day, at most 600 mg; children 15 to 20 mg/kg. It weakens birth control pills, prednisone and JAK inhibitors: with upadacitinib it is not recommended.' : 'Isoniazid and rifapentine once a week, from age 2. Fewer interactions than daily rifampin, but not none.'}</Small>}
          {igra === 'neg' && <Small>After a BCG vaccine a positive skin test with a negative IGRA is usually the vaccine. With close contact to TB, treat the contact, not only the test.</Small>}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 4c. hepatitis B reader ───────────── */
const ACT: Record<Act, string> = { vax: 'Vaccinate', none: 'Nothing more', watch: 'Watch: DNA and ALT', lean: 'Antiviral preferred', cover: 'Antiviral first' };
const AWHY: Record<Act, string> = { vax: 'All three negative: no protection. Vaccinate, best before the drug; do not hold the drug for it.', none: 'Only anti-HBs: a vaccine response. No virus sleeps here.', watch: 'Under 1%: HBV DNA and ALT every 1 to 3 months. A rise means antiviral at once.', lean: '1 to 10%: an antiviral is preferred. Watching every 1 to 3 months is an option, above all in past infection.', cover: 'Above 10%: start an antiviral such as entecavir or a tenofovir before the drug.' };
function HbvTool() {
  const q = useQuiz<Act>(1); const c = useMemo(() => hbvCase(q.seed), [q.seed]); const [free, setFree] = useState(false); const [fp, setFp] = useState<Pat>('past'); const [fd, setFd] = useState('rtx'); const pat = free ? fp : c.pat, drug = free ? fd : c.drug; const x = PAT[pat]; const d = HDRUG.find((y) => y.v === drug) ?? HDRUG[0]; const a = hbvPlan(pat, drug); const show = free || !!q.guess;
  return (
    <Frame id="hbv-reader" title="Three tubes and a drug" sub="Read the pattern, add the drug, decide. Risk groups from the 2025 AGA guideline." src={['dr-aga', 'dr-rtx']}>
      <div className="mb-3"><Segmented value={free ? 'x' : 'q'} onChange={(v) => setFree(v === 'x')} options={[{ v: 'q', l: 'New patients' }, { v: 'x', l: 'Explore the table' }]} /></div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0">
          <svg viewBox="0 0 320 150" className="h-auto w-full" role="img" aria-label={`HBsAg ${x.s ? 'positive' : 'negative'}, anti-HBc ${x.c ? 'positive' : 'negative'}, anti-HBs ${x.a ? 'positive' : 'negative'}`}>
            <title>{`HBsAg ${x.s ? 'positive' : 'negative'}, anti-HBc ${x.c ? 'positive' : 'negative'}, anti-HBs ${x.a ? 'positive' : 'negative'}`}</title>
            {([['HBsAg', 'virus here now', x.s, 352], ['anti-HBc', 'contact ever', x.c, 38], ['anti-HBs', 'protection', x.a, 150]] as [string, string, boolean, number][]).map(([n, m, on, h], i) => { const cx = 55 + i * 105; return <g key={n}><text x={cx} y={14} fontSize={12} fontWeight={700} textAnchor="middle" fill="currentColor">{n}</text><path d={`M${cx - 16},24V94a16,16 0 0 0 32,0V24z`} fill="hsl(var(--muted))" stroke="currentColor" strokeOpacity={0.45} /><path d={`M${cx - 14},50V94a14,14 0 0 0 28,0V50z`} fill={hsl(h, on ? 75 : 10, on ? 52 : 70)} opacity={on ? 1 : 0.35} /><text x={cx} y={86} fontSize={20} fontWeight={700} textAnchor="middle" fill={on ? ink(h, 75, 52) : 'currentColor'}>{on ? '+' : '−'}</text><text x={cx} y={128} fontSize={11} textAnchor="middle" fill="currentColor">{on ? 'positive' : 'negative'}</text><text x={cx} y={143} fontSize={10} textAnchor="middle" fill="currentColor" opacity={0.7}>{m}</text></g>; })}
          </svg>
          <div className="rounded-xl bg-muted/60 p-3 text-center text-sm">Planned: <b>{d.l}</b></div>
          {show && <div className="mt-2 overflow-x-auto"><table className="w-full text-xs"><thead><tr className="text-muted-foreground"><th className="py-1 text-left font-normal">Drug</th><th className="font-normal">HBsAg +</th><th className="font-normal">only core +</th></tr></thead><tbody>{HDRUG.map((y) => <tr key={y.v} className={cn('border-t', y.v === drug && 'font-bold')}><td className="py-1">{y.l}</td>{(['inf', 'past'] as const).map((k) => <td key={k} className={cn('text-center', y.v === drug && pat === k && 'rounded ring-2 ring-primary')}><span className="inline-block w-20 rounded px-1" style={{ background: `hsl(${[150, 38, 352][y[k]]} 65% 50% / 0.3)` }}>{['low', 'moderate', 'high'][y[k]]}</span></td>)}</tr>)}</tbody></table></div>}
        </div>
        <div className="min-w-0 space-y-3">
          {free ? <><div><div className="mb-1 text-sm font-medium">Pattern</div><div className="flex flex-wrap gap-1.5">{(Object.keys(PAT) as Pat[]).map((k) => <Chip key={k} on={fp === k} onClick={() => setFp(k)}>{PAT[k].l}</Chip>)}</div></div><div><div className="mb-1 text-sm font-medium">Drug</div><div className="flex flex-wrap gap-1.5">{HDRUG.map((y) => <Chip key={y.v} on={fd === y.v} onClick={() => setFd(y.v)}>{y.l}</Chip>)}</div></div></>
            : <Guess q={q} ask="What is the plan?" right={a.act} options={(Object.keys(ACT) as Act[]).map((v) => ({ v, l: ACT[v] }))} />}
          {show && <Verdict tone={a.act === 'cover' ? 'stop' : a.act === 'lean' || a.act === 'vax' ? 'warn' : 'ok'} title={`${x.l}: ${ACT[a.act].toLowerCase()}`}><ul className="list-disc space-y-0.5 pl-4"><li>{AWHY[a.act]}</li>{a.risk !== null && <li>{d.l}: {d.note}.</li>}{pat === 'past' && <li>Anti-HBs does not change this.</li>}{pat === 'inf' && <li>HBsAg positive: a liver clinic decides about treatment in any case.</li>}{(a.act === 'cover' || a.act === 'lean') && <li>Go on for at least {drug === 'rtx' ? '12' : '6'} months after the last dose of the drug.</li>}</ul></Verdict>}
          {!free && <Next onClick={q.next} />}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 4d. vaccine window ───────────── */
function VaxTool() {
  const [d, setD] = useState<VDrug>('mtx'); const [v, setV] = useState<Vax>('flu'); const [w, setW] = useState(10); const p = vaxPlan(d, v, w); const X = (q: number) => 14 + (q / WEEKS) * 332; const b = VD[d].before; const resp = d === 'rtx' ? bcells(w) : 1;
  const V: { v: Vax; l: string }[] = [{ v: 'flu', l: 'Flu shot' }, { v: 'other', l: 'Pneumococcal, zoster' }, { v: 'live', l: 'Live: MMR, varicella' }];
  return (
    <Frame id="vaccine-window" title="Place the vaccine" sub="Forty weeks of treatment. Slide the syringe and see which doses stay, wait or move." src={['dr-vax', 'dr-rzv', 'dr-pres']}>
      <Presets items={[{ l: 'Methotrexate, October flu shot', v: ['mtx', 'flu', 10] as const }, { l: 'Rituximab and zoster', v: ['rtx', 'other', 6] as const }, { l: 'Rituximab and flu', v: ['rtx', 'flu', 8] as const }, { l: 'Measles outbreak', v: ['mtx', 'live', 18] as const }, { l: 'Adalimumab, zoster', v: ['tnf', 'other', 12] as const }]} onPick={([a, c, e]) => { setD(a); setV(c); setW(e); }} />
      <div className="grid gap-3 sm:grid-cols-2"><Segmented label="Drug" value={d} onChange={setD} options={(Object.keys(VD) as VDrug[]).map((k) => ({ v: k, l: VD[k].l }))} /><Segmented label="Vaccine" value={v} onChange={setV} options={V} /></div>
      <svg viewBox="0 0 360 190" className="mt-3 h-auto w-full" role="img" aria-label={`${VD[d].l}: vaccine in week ${w}. ${p.title}`}>
        <title>{`${VD[d].l}: vaccine in week ${w}. ${p.title}`}</title>
        {d === 'rtx' && <><path d={`${pathOf(Array.from({ length: 41 }, (_, i) => [i, bcells(i)] as [number, number]), X, (q) => 74 - q * 52)}L${X(40)},74L${X(0)},74Z`} fill={hsl(204)} opacity={0.25} /><text x={X(40)} y={16} fontSize={10.5} textAnchor="end" fill="currentColor">B cells coming back (model)</text></>}
        {v === 'live' && <rect x={X(Math.max(0, w - b))} y={78} width={X(Math.min(WEEKS, w + 4)) - X(Math.max(0, w - b))} height={56} fill={hsl(352)} opacity={0.16} />}
        {v === 'live' && <text x={Math.min(300, Math.max(60, X(w)))} y={148} fontSize={10.5} textAnchor="middle" fill="currentColor">{`no drug: ${b} wk before, 4 after`}</text>}
        {d === 'mtx' && v === 'flu' && <rect x={X(w)} y={78} width={X(Math.min(WEEKS, w + 2)) - X(w)} height={56} fill={hsl(38)} opacity={0.28} />}
        <path d={`M${X(0)},118H${X(WEEKS)}`} stroke="currentColor" strokeOpacity={0.5} />
        {p.doses.filter((q) => q <= WEEKS).map((q) => <circle key={`d${q}`} cx={X(q)} cy={118} r={d === 'rtx' ? 9 : d === 'tnf' ? 5 : 3.6} fill={hsl(280)} />)}
        {p.held.map((q) => <g key={`h${q}`}><circle cx={X(q)} cy={118} r={d === 'rtx' ? 9 : d === 'tnf' ? 5 : 3.6} fill="hsl(var(--card))" stroke={hsl(352)} strokeWidth={1.5} strokeDasharray="2 2" /></g>)}
        {p.moved !== null && p.moved <= WEEKS && p.held.length > 0 && <path d={`M${X(26)},104q${(X(p.moved) - X(26)) / 2},-16 ${X(p.moved) - X(26)},0`} fill="none" stroke={hsl(280)} strokeWidth={2} />}
        <g><path d={`M${X(w)},112V86`} stroke="currentColor" strokeWidth={1.5} /><rect x={X(w) - 6} y={54} width={12} height={26} rx={2} fill={hsl(v === 'live' ? 352 : 160)} stroke="currentColor" strokeOpacity={0.5} /><path d={`M${X(w) - 9},52h18M${X(w)},52v-9M${X(w) - 6},43h12`} stroke="currentColor" strokeWidth={2} /></g>
        {[0, 10, 20, 30, 40].map((t) => <text key={t} x={X(t)} y={166} fontSize={10} textAnchor={t === 40 ? 'end' : t === 0 ? 'start' : 'middle'} fill="currentColor" opacity={0.7}>{t === 0 ? 'week 0' : t}</text>)}
        <circle cx={20} cy={180} r={4} fill={hsl(280)} /><text x={29} y={184} fontSize={10.5} fill="currentColor">dose given</text><circle cx={112} cy={180} r={4} fill="none" stroke={hsl(352)} strokeWidth={1.5} strokeDasharray="2 2" /><text x={121} y={184} fontSize={10.5} fill="currentColor">dose skipped or moved</text>
      </svg>
      <Slider label="Vaccine in week" value={w} min={0} max={WEEKS - 4} onChange={setW} hint={d === 'rtx' ? `last infusion in week 0, next due in week 26; B cells about ${r0(resp * 100)}% back` : VD[d].note} />
      <div className="mt-3"><Verdict tone={p.tone} title={p.title}>{p.text}{v === 'other' && d !== 'mtx' ? ' Zoster: a second dose after 2 to 6 months, or 1 to 2 when time is short.' : ''}</Verdict></div>
      <Small>Prednisone of 20 mg or more: flu vaccine yes, other non-live vaccines after the taper. The flu pause is for methotrexate alone.</Small>
    </Frame>
  );
}

/* ───────────── 5a. each drug, each stage ───────────── */
function TrimesterTool() {
  const [s, setS] = useState(2); const [pick, setPick] = useState('mtx'); const [man, setMan] = useState(false); const d = PREG.find((x) => x.id === pick) ?? PREG[0]; const sg = man ? d.m : d.w[s]; const X = (i: number) => 132 + i * 38; const short = ['-6 m', '-1 m', 'T1', 'T2', 'T3', 'milk'];
  const count = (k: Sig) => PREG.filter((x) => (man ? x.m : x.w[s]) === k).length;
  return (
    <Frame id="drug-trimester" title="From planning to breastfeeding: fifteen drugs" sub="Slide through the stages. Tap a drug for the reason. Where the US and Europe differ, the text says so." src={['dr-repro', 'dr-eupreg', 'dr-mtx', 'dr-nsaid', 'dr-asa', 'dr-mmf', 'dr-lef', 'dr-upa', 'dr-rtx']}>
      <div className="mb-3"><Segmented value={man ? 'm' : 'w'} onChange={(x) => setMan(x === 'm')} options={[{ v: 'w', l: 'She takes the drug' }, { v: 'm', l: 'The father takes it' }]} /></div>
      {!man && <Slider label={STAGES[s]} value={s + 1} min={1} max={6} onChange={(x) => setS(x - 1)} hint="stage 1 to 6" />}
      <div className="mt-2 grid gap-4 md:grid-cols-2">
        <svg viewBox="0 0 360 382" className="h-auto w-full min-w-0" role="group" aria-label={man ? 'Drugs for the father' : `Drugs at the stage ${STAGES[s]}`}>
          <title>{man ? 'Drugs for the father' : `Drugs at the stage ${STAGES[s]}`}</title>
          {!man && <><rect x={X(s) - 2} y={2} width={38} height={378} rx={7} fill="hsl(var(--primary) / 0.18)" stroke="hsl(var(--primary))" />{short.map((t, i) => <text key={t} x={X(i) + 17} y={15} fontSize={9.5} textAnchor="middle" fontWeight={i === s ? 700 : 400} fill="currentColor">{t}</text>)}</>}
          {PREG.map((x, r) => { const y = 22 + r * 24; return (
            <g key={x.id} {...press(() => setPick(x.id))} aria-label={`${x.l}: ${SIG[man ? x.m : x.w[s]].l}`} aria-pressed={pick === x.id}>
              <rect x={0} y={y} width={360} height={23} rx={5} fill={pick === x.id ? 'hsl(var(--primary) / 0.12)' : 'transparent'} /><text x={4} y={y + 15.5} fontSize={10.5} fontWeight={pick === x.id ? 700 : 400} fill="currentColor">{x.l}</text>
              {(man ? [x.m] : x.w).map((g, i) => <g key={i}><rect x={X(i) + 2} y={y + 3} width={man ? 220 : 30} height={17} rx={5} fill={hsl(SIG[g].h)} opacity={man || i === s ? 1 : 0.35} /><text x={X(i) + (man ? 112 : 17)} y={y + 16} fontSize={11} fontWeight={700} textAnchor="middle" fill={man || i === s ? ink(SIG[g].h, 65, 50) : 'currentColor'}>{man ? `${SIG[g].m} ${SIG[g].l}` : SIG[g].m}</text></g>)}
            </g>); })}
        </svg>
        <div className="min-w-0 space-y-3">
          <Verdict tone={sg === 'go' ? 'ok' : sg === 'care' ? 'warn' : 'stop'} title={`${d.l}: ${SIG[sg].l}`}>{man ? d.man : `${STAGES[s]}. ${d.why[s]}`}</Verdict>
          <div className="grid grid-cols-3 gap-2">{(['go', 'care', 'stop'] as Sig[]).map((k) => <Stat key={k} label={SIG[k].l} value={`${SIG[k].m} ${count(k)}`} tone={hsl(SIG[k].h, 65, 42)} />)}</div>
          {!man && s < 2 && <Verdict tone="info" title="The plan at this stage">{s === 0 ? 'Six quiet months on drugs that can stay. Check anti-Ro, antiphospholipid antibodies, urine protein, blood pressure and vaccines now.' : 'The drugs with ✕ must be out, and the new plan must have held for several months. Folic acid for everyone.'}</Verdict>}
          <Small>Active disease also harms a pregnancy. Nobody should stop a drug alone: call the team first. Children exposed before birth: see the vaccine fact below.</Small>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 5b. contraception ───────────── */
function PillTool() {
  const [p, setP] = useState<PillIn>({ apl: 'pos', clot: false, active: false, supp: false, mmf: false, bone: false }); const m = mec(p); const set = (x: Partial<PillIn>) => setP((o) => ({ ...o, ...x })); const H = [0, 150, 90, 38, 352]; const best = METHODS.filter((x, i) => m.cat[i] <= 2 && x.f <= 1);
  return (
    <Frame id="pill-picker" title="Which contraceptive fits this lupus?" sub="CDC categories: 1 no limit, 2 benefit larger, 3 risk usually larger, 4 do not use. Our tool adds the ACR advice where it is stricter." src={['dr-mec', 'dr-repro']}>
      <Presets label="Patient:" items={[{ l: 'aPL positive', v: { apl: 'pos', clot: false, active: false, supp: false, mmf: false, bone: false } as PillIn }, { l: 'Quiet, aPL negative', v: { apl: 'neg', clot: false, active: false, supp: false, mmf: false, bone: false } as PillIn }, { l: 'Nephritis, 16 years', v: { apl: 'neg', clot: false, active: true, supp: true, mmf: true, bone: true } as PillIn }, { l: 'Past clot', v: { apl: 'neg', clot: true, active: false, supp: false, mmf: false, bone: false } as PillIn }]} onPick={setP} />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-2"><Segmented label="Antiphospholipid antibodies" value={p.apl} onChange={(apl) => set({ apl })} options={[{ v: 'neg', l: 'Negative' }, { v: 'pos', l: 'Positive or unknown' }]} /><Toggle label="Had a clot, no blood thinner now" on={p.clot} onChange={(clot) => set({ clot })} /><Toggle label="Active lupus or nephritis" on={p.active} onChange={(active) => set({ active })} /><Toggle label="On immunosuppression" on={p.supp} onChange={(supp) => set({ supp, ...(supp ? {} : { mmf: false }) })} /><Toggle label="One of them is mycophenolate" on={p.mmf} onChange={(mmf) => set({ mmf, ...(mmf ? { supp: true } : {}) })} /><Toggle label="Long steroid or weak bone" on={p.bone} onChange={(bone) => set({ bone })} /></div>
        <div className="min-w-0">
          <ul className="space-y-1.5" aria-live="polite">{METHODS.map((x, i) => { const c = m.cat[i]; return <li key={x.id} className="rounded-xl border p-2"><div className="flex items-center gap-2"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold" style={{ background: `hsl(${H[c]} 65% 50% / 0.35)`, border: `2px solid ${hsl(H[c])}` }}>{c}</span><span className="min-w-0 flex-1 text-sm font-semibold">{x.l}</span><span className="shrink-0 text-right text-xs text-muted-foreground">{x.f <= 1 ? 'under 1' : x.f} of 100<br />pregnant in a year</span></div><p className="mt-1 text-xs text-muted-foreground">{m.why[i]}</p></li>; })}</ul>
        </div>
      </div>
      <div className="mt-3"><Verdict tone={m.cat[5] === 4 ? 'stop' : m.cat[5] === 3 ? 'warn' : 'ok'} title={`Best offers: ${best.map((x) => x.l).join(', ')}`}>{m.cat[5] === 4 ? 'No estrogen in any form: pill, patch or ring. ' : m.cat[5] === 3 ? 'Estrogen is a poor choice now. ' : 'Estrogen pills are possible while lupus is quiet; the ACR advises against the patch. '}{p.mmf ? 'With mycophenolate only an IUD is enough alone. An implant or a pill needs a second method. ' : ''}Condoms on top protect against infection. Emergency contraception is an option for all. Test the antibodies before you choose, and ask her alone.</Verdict></div>
    </Frame>
  );
}

/* ───────────── 5c. curves through pregnancy ───────────── */
function FlareTool() {
  const [dis, setDis] = useState<'ra' | 'sle'>('ra'); const [seed, setSeed] = useState(1); const [hcq, setHcq] = useState(true); const moms = useMemo(() => Array.from({ length: 8 }, (_, i) => raMom(seed * 8 + i)), [seed]); const me = moms[0]; const g = LUPFLARE[hcq ? 'hcq' : 'none'], o = LUPFLARE[hcq ? 'none' : 'hcq'];
  const steps = (a: readonly number[]) => [[-3, a[0]], [0, a[0]], [0, a[1]], [9, a[1]], [9, a[2]], [12, a[2]], [12, a[3]], [15, a[3]]] as [number, number][];
  return (
    <Frame id="flare-in-pregnancy" title="Two diseases, two curves" sub="Rheumatoid arthritis often sleeps and wakes after birth. Lupus tends to rise, less so with hydroxychloroquine." src={['dr-rapreg', 'dr-lupreg']}>
      <div className="mb-3"><Segmented value={dis} onChange={setDis} options={[{ v: 'ra', l: 'Rheumatoid arthritis' }, { v: 'sle', l: 'Lupus' }]} /></div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0">
          {dis === 'ra' ? <Plot h={240} x={[-3, 15]} y={[0, 32]} xLabel="months (birth at 9)" yLabel="disease activity" xTicks={[-3, 0, 3, 6, 9, 12, 15]} yTicks={[0, 10, 20, 30]} title="Activity of eight generated women with rheumatoid arthritis">
            {(sx, sy) => <><rect x={sx(0)} y={sy(32)} width={sx(9) - sx(0)} height={sy(0) - sy(32)} fill={hsl(325)} opacity={0.1} /><text x={sx(4.5)} y={sy(30)} fontSize={10.5} textAnchor="middle" fill="currentColor">pregnant</text>{moms.slice(1).map((m, i) => <path key={i} d={pathOf(m.pts.filter(([x]) => x <= 15), sx, sy)} fill="none" stroke="currentColor" strokeOpacity={0.18} strokeWidth={1.5} />)}<path d={pathOf(me.pts.filter(([x]) => x <= 15), sx, sy)} fill="none" stroke={hsl(352)} strokeWidth={2.5} /><path d={`M${sx(9)},${sy(0)}V${sy(32)}`} stroke={hsl(325)} strokeDasharray="4 3" /></>}
          </Plot> : <><Plot h={240} x={[-3, 15]} y={[0, 100]} xLabel="months (birth at 9)" yLabel="flares per 100 women a year" xTicks={[-3, 0, 3, 6, 9, 12, 15]} yTicks={[0, 25, 50, 75, 100]} title="Lupus flare rate before, in and after pregnancy">
            {(sx, sy) => <><rect x={sx(0)} y={sy(100)} width={sx(9) - sx(0)} height={sy(0) - sy(100)} fill={hsl(325)} opacity={0.1} /><text x={sx(4.5)} y={sy(93)} fontSize={10.5} textAnchor="middle" fill="currentColor">pregnant</text><path d={pathOf(steps(o), sx, sy)} fill="none" stroke="currentColor" strokeOpacity={0.3} strokeWidth={2} strokeDasharray="4 3" /><path d={pathOf(steps(g), sx, sy)} fill="none" stroke={hsl(hcq ? 150 : 352)} strokeWidth={3} />{[-1.5, 4.5, 10.5, 13.5].map((x, i) => <text key={x} x={sx(x)} y={sy(g[i]) - 6} fontSize={11} fontWeight={700} textAnchor="middle" fill="currentColor">{g[i]}</text>)}</>}
          </Plot><Key items={[{ label: hcq ? 'on hydroxychloroquine' : 'without it', hue: hcq ? 150 : 352 }, { label: hcq ? 'without it' : 'on hydroxychloroquine', hue: 210, dash: true }]} /></>}
        </div>
        <div className="min-w-0 space-y-3">
          {dis === 'ra' ? <><div className="grid grid-cols-2 gap-2"><Stat label="Better in pregnancy" value="60 of 100" /><Stat label="Flare after birth" value="47 of 100" /></div><Verdict tone={me.flare ? 'warn' : 'ok'} title={`This woman: ${me.better ? 'better' : 'not better'} in pregnancy, ${me.flare ? 'a flare' : 'no flare'} after birth`}>{me.flare ? 'Plan for it: a visit 4 to 6 weeks after birth, a drug that fits breastfeeding (a TNF blocker, sulfasalazine, hydroxychloroquine), and help at home for sore hands and a heavy baby.' : 'Still book the visit. Nobody can tell before birth who will flare.'}</Verdict><Next onClick={() => setSeed((s) => s + 1)}>Eight new women</Next><Small>Curves are generated. Only the two shares (123 of 204 and 63 of 135 pregnancies) come from the studies.</Small></>
            : <><Toggle label="Hydroxychloroquine goes on" on={hcq} onChange={setHcq} /><Verdict tone={hcq ? 'ok' : 'stop'} title={hcq ? 'Almost flat: hazard ratio 1.26 (0.88 to 1.69)' : 'Pregnancy nearly doubles flares: 1.83 (1.34 to 2.45)'}>{hcq ? `Rates of ${g[0]} outside and ${g[1]} in pregnancy per 100 women a year. Keep the drug, check pressure and urine at every visit.` : `From ${g[0]} to ${g[1]} per 100 women a year. Women without the drug may differ in other ways; still, the advice is clear: do not stop it, and start it if it was missing.`}</Verdict><Small>Hopkins cohort, 398 pregnancies. A rise in the doctor's global score of 1 or more counted as a flare. After one year the rate is back at the start.</Small></>}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 5d. the surgery calendar ───────────── */
function SurgeryTool() {
  const [id, setId] = useState('ada'); const [day, setDay] = useState(8); const [sev, setSev] = useState(false); const d = SURG.find((x) => x.id === id) ?? SURG[0]; const lup = d.kind === 'rtx' || d.kind === 'week'; const sv = sev && lup; const w = surgWindow(d, sv); const c = surgCall(d, day, sv); const long = d.days > 40; const span = d.kind === 'rtx' ? 238 : d.days > 60 ? 119 : d.days > 40 ? 91 : 42; const t = Math.min(day, span - 1);
  const cols = long ? 17 : 7; const cell = long ? 20 : 46; const rows = Math.ceil(span / (long ? 14 : 7));
  return (
    <Frame id="surgery-calendar" title="Pick the day for the new hip" sub="Day 0 is the last dose. Green days follow one full dosing cycle. For elective hip and knee replacement." src={['dr-knife', 'dr-ukop']}>
      <div className="mb-3 flex flex-wrap gap-1.5">{SURG.map((x) => <Chip key={x.id} on={id === x.id} onClick={() => { setId(x.id); setDay(x.days > 100 ? 120 : x.days > 40 ? 30 : 5); }}>{x.l}</Chip>)}</div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0">
          <svg viewBox={`0 0 ${long ? 14 * 24 + 20 : cols * cell + 16} ${rows * (long ? 24 : 34) + 8}`} className="h-auto w-full" role="group" aria-label="Calendar from the last dose">
            <title>{`Calendar from the last dose, operation on day ${t}`}</title>
            {Array.from({ length: span }, (_, i) => { const n = long ? 14 : 7; const cw = long ? 24 : 46, ch = long ? 24 : 34; const x = 10 + (i % n) * cw, y = 4 + Math.floor(i / n) * ch; const dose = d.kind === 'go' ? i % 7 === 0 : d.kind === 'jak' || d.kind === 'week' ? i === 0 : i % d.days === 0; const good = !w || (i >= w[0] && i <= w[1]); const early = !!w && i < w[0]; return (
              <g key={i} {...press(() => setDay(i))} aria-label={`Day ${i}${good ? ', good day' : ''}`}><rect x={x} y={y} width={cw - 2} height={ch - 3} rx={4} fill={good ? hsl(150) : early ? hsl(352) : 'currentColor'} opacity={i === t ? 0.75 : good ? 0.35 : early ? 0.16 : 0.07} stroke={i === t ? 'currentColor' : 'none'} strokeWidth={2} />{dose && <circle cx={x + cw - (long ? 5.5 : 8)} cy={y + (long ? 3.5 : 7)} r={long ? 2.6 : 3.4} fill={i === 0 || !w ? hsl(280) : 'none'} stroke={hsl(280)} strokeWidth={1.5} />}<text x={x + (cw - 2) / 2} y={y + ch / 2 + 3.5} fontSize={long ? 10 : 12} fontWeight={i === t ? 700 : 400} textAnchor="middle" fill="currentColor">{i}</text></g>); })}
          </svg>
          <p className="mt-1 text-xs text-muted-foreground">Filled dot: dose given. Open dot: dose that is skipped. Tap a day to operate.</p>
        </div>
        <div className="min-w-0 space-y-3">
          <Slider label="Operation on day" value={t} min={0} max={span - 1} onChange={setDay} />{lup && <Toggle label="Lupus with organ danger" hint="kidney, brain, blood, lung" on={sev} onChange={setSev} />}
          <Verdict tone={c.tone} title={`Day ${t}: ${c.title.toLowerCase()}`}>{c.text}</Verdict>
          {w && <div className="grid grid-cols-2 gap-2"><Stat label="Good days" value={`${w[0]} to ${w[1]}`} /><Stat label="Restart about" value={`day ${t + 14}`} /></div>}
          <ul className="list-disc space-y-1 pl-4 text-sm"><li>Methotrexate, hydroxychloroquine, sulfasalazine and leflunomide go on through all of this.</li><li>Prednisone: usual dose on the day. UK anesthetists add hydrocortisone 100 mg from 5 mg a day. Settle it before the day.</li><li>Restart only with a closed, dry wound and no infection elsewhere.</li></ul>
          {d.kind === 'jak' && <Small>The pause is for infection. Clot risk after joint surgery needs its own plan.</Small>}
        </div>
      </div>
    </Frame>
  );
}

export const TOOLS_DR: Record<string, () => ReactElement> = {
  'weekly-not-daily': () => <WeeklyTool />,
  'lab-or-hold': () => <LabTool />,
  'dmard-calendar': () => <CalendarTool />,
  'dmard-kidney': () => <KidneyTool />,
  'tpmt-dose': () => <GeneTool />,
  'steroid-swap': () => <SwapTool />,
  'harm-meter': () => <HarmTool />,
  'taper-builder': () => <TaperTool />,
  'axis-wake': () => <AxisTool />,
  'name-decoder': () => <NameTool />,
  'avoid-board': () => <BoardTool />,
  'infection-rate': () => <InfTool />,
  'jak-lanes': () => <LaneTool />,
  'screen-list': () => <ScreenTool />,
  'tb-start': () => <TbTool />,
  'hbv-reader': () => <HbvTool />,
  'vaccine-window': () => <VaxTool />,
  'drug-trimester': () => <TrimesterTool />,
  'pill-picker': () => <PillTool />,
  'flare-in-pregnancy': () => <FlareTool />,
  'surgery-calendar': () => <SurgeryTool />,
};
