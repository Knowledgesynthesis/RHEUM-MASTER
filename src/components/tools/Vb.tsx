/* eslint-disable react-refresh/only-export-components */
import { useMemo, useState, type ReactElement, type ReactNode } from 'react';
import { Pause, Play, RotateCcw, Shuffle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Segmented, Slider, Toggle, Verdict } from '@/components/ui/Controls';
import { Trend, Key } from '@/components/care/Trend';
import { Crowd } from '@/components/care/Crowd';
import { rng } from '@/lib/skin';
import { useClock } from '@/lib/useClock';
import { cn, wordTone } from '@/lib/utils';
import { Frame, Stat } from './Frame';
import {
  AAV, ACC, CUT, EOS_NAME, FILM_NAME, ICBD, NERVES, PAT_NAME, ULCER_NAME, aavScore, ancaCase, angiogram, bandOf, bsa, clamp, crescents, crop, cryoCase, cryocrit, cycPerKg, cycPulse, death09, death96, depositYield, egpaSevere, eosCase, eosCount, fallen, ffs09, ffs96, icbd, journey, kept, nerveCase, neutrophils, panPlan, postTest, pred, predSum, relapseFree, relapseRate, rituxFollow, rituxInduction, round, ulcerCase, vesselYield, visit,
  type AavKey, type Act, type Angio, type Dz, type EosDx, type Ffs, type Film, type IcbdKey, type Keep, type Kid, type NerveId, type NervePat, type PanIn, type Pattern, type Target, type Tube, type Ulcer,
} from '@/lib/clinical/vb';

const RED = 'hsl(350 72% 50%)';
const AMBER = 'hsl(32 92% 40%)';
const GREEN = 'hsl(150 60% 38%)';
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
const Clock = ({ c, max }: { c: ReturnType<typeof useClock>; max: number }) => (
  <div className="flex gap-2">
    <Button variant="outline" onClick={() => { if (c.t >= max) c.setT(0); c.setRunning(!c.running); }}>{c.running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />} {c.running ? 'Pause' : 'Play'}</Button>
    <Button variant="outline" onClick={c.reset}><RotateCcw className="h-4 w-4" /> Start again</Button>
  </div>
);

/* ───────────── 1a. ANCA lab ───────────── */
const PATTERN: Record<Pattern, { name: string; look: string }> = {
  c: { name: 'c-ANCA', look: 'grains through the whole cytoplasm, dark nucleus' }, p: { name: 'p-ANCA', look: 'bright collar on the nucleus, dark cytoplasm' },
  atypical: { name: 'Atypical', look: 'thin, broken nuclear rim' }, none: { name: 'Negative', look: 'faint outlines only' },
};
const LOBES: [number, number, number, number][] = [[-13, -7, 11, 8.5], [3, 8, 11, 8.5], [14, -9, 9.5, 8]];
function StainField({ seed, pattern }: { seed: number; pattern: Pattern }) {
  const cells = useMemo(() => neutrophils(seed), [seed]); const G = 'hsl(128 85% 58%)';
  return (
    <svg viewBox="0 0 360 214" className="h-auto w-full rounded-xl" role="img" aria-label="Neutrophils under fluorescent light">
      <title>{`Neutrophils stained with the patient's serum: ${PATTERN[pattern].look}`}</title>
      <rect width={360} height={214} fill="hsl(150 40% 5%)" />
      {cells.map((c, i) => (
        <g key={i} transform={`translate(${c.x.toFixed(1)} ${c.y.toFixed(1)}) rotate(${c.rot.toFixed(0)})`}>
          <circle r={40} fill="hsl(140 50% 14%)" fillOpacity={pattern === 'c' ? 1 : 0.55} stroke="hsl(135 45% 26%)" strokeWidth={0.8} />
          {pattern === 'c' && c.grains.map(([x, y, r], j) => <circle key={j} cx={x} cy={y} r={r * 1.25} fill={G} fillOpacity={0.85} />)}
          <path d="M-13,-7L3,8L14,-9" stroke={pattern === 'p' ? G : 'hsl(140 40% 12%)'} strokeWidth={pattern === 'p' ? 9 : 4} fill="none" strokeLinejoin="round" />
          {pattern === 'p' && LOBES.map(([x, y, a, b], j) => <ellipse key={`h${j}`} cx={x} cy={y} rx={a + 4.5} ry={b + 4.5} fill={G} fillOpacity={0.95} />)}
          {LOBES.map(([x, y, a, b], j) => <ellipse key={j} cx={x} cy={y} rx={a} ry={b} fill={pattern === 'p' ? 'hsl(130 60% 34%)' : 'hsl(150 45% 6%)'} stroke={pattern === 'atypical' ? G : pattern === 'none' ? 'hsl(135 35% 24%)' : 'none'} strokeWidth={pattern === 'atypical' ? 2 : 0.8} strokeDasharray={pattern === 'atypical' ? '7 3' : undefined} />)}
          {pattern === 'atypical' && LOBES.map(([x, y], j) => <circle key={`d${j}`} cx={x + 2} cy={y - 1} r={1.6} fill={G} />)}
        </g>
      ))}
    </svg>
  );
}
function Wells({ target, level }: { target: Target; level: number }) {
  const row = (name: string, on: boolean, y: number) => { const v = on ? level : 1.5; const w = clamp(v, 0, 220) / 220 * 210; return <g key={name}><text x={8} y={y + 14} fontSize={12} fontWeight={700} fill="currentColor">{name}</text><rect x={56} y={y} width={212} height={20} rx={5} fill="currentColor" fillOpacity={0.09} /><rect x={56} y={y} width={Math.max(3, w)} height={20} rx={5} fill={on ? 'hsl(46 95% 52%)' : 'hsl(215 15% 60%)'} /><text x={276} y={y + 14} fontSize={11} fill="currentColor">{on ? `${level}, positive` : 'under 5'}</text></g>; };
  return <svg viewBox="0 0 360 66" className="h-auto w-full" role="img" aria-label="Immunoassay result"><title>{`Immunoassay for PR3 and MPO, result: ${target === 'none' ? 'both negative' : target === 'both' ? 'both positive' : `${target.toUpperCase()} positive`}`}</title>{row('PR3', target === 'pr3' || target === 'both', 6)}{row('MPO', target === 'mpo' || target === 'both', 36)}</svg>;
}
function AncaLab() {
  const q = useQuiz<'treat' | 'mimic' | 'no'>(1); const c = useMemo(() => ancaCase(q.seed), [q.seed]);
  const [call, setCall] = useState<Pattern | null>(null); const [pre, setPre] = useState(30); const [see, setSee] = useState<Pattern>('c'); const [tab, setTab] = useState<'case' | 'learn'>('case');
  const acc = c.target === 'none' ? ACC.pr3 : c.target === 'pr3' ? ACC.pr3 : ACC.mpo; const pos = c.target !== 'none'; const post = Math.round(postTest(pre / 100, acc.sens, acc.spec, pos) * 100);
  return (
    <Frame id="anca-lab" title="The ANCA lab" sub="Judge the story, read the stain, then the assay, then decide. Endless samples." src={['vb-anca17', 'vb-ancameta', 'vb-endo', 'vb-druganca']}>
      <Segmented value={tab} onChange={setTab} options={[{ v: 'case', l: 'Patients' }, { v: 'learn', l: 'Look at each pattern' }]} />
      {tab === 'learn' ? (
        <div className="mt-3 space-y-3">
          <StainField seed={3} pattern={see} />
          <Segmented value={see} onChange={setSee} options={(['c', 'p', 'atypical', 'none'] as Pattern[]).map((v) => ({ v, l: PATTERN[v].name }))} />
          <Verdict tone="info" title={`${PATTERN[see].name}: ${PATTERN[see].look}`}>{{ c: 'The target is usually PR3, which sits in granules across the cytoplasm. Mostly GPA.', p: 'The target is usually MPO, which drifts to the nucleus when the slide is prepared. Mostly MPA, but also lupus, bowel disease and drugs, so ask for the MPO assay.', atypical: 'Neither PR3 nor MPO. Common in ulcerative colitis and autoimmune liver disease. It is not a vasculitis test.', none: 'About 1 in 10 people with the kidney disease of ANCA vasculitis never show the antibody.' }[see]}</Verdict>
        </div>
      ) : (
        <div className="mt-3 space-y-3">
          <p className="rounded-xl border p-3 text-sm">{c.story}</p>
          <Slider label="1. Before any test, how likely is ANCA vasculitis?" value={pre} min={1} max={95} unit="%" onChange={setPre} />
          <div><p className="mb-1.5 text-sm font-medium">2. The stain</p><StainField seed={q.seed} pattern={c.pattern} /></div>
          <div className="flex flex-wrap gap-1.5">{(['c', 'p', 'atypical', 'none'] as Pattern[]).map((v) => <Chip key={v} on={call === v} disabled={call !== null} tone={call ? (v === c.pattern ? 'right' : v === call ? 'wrong' : undefined) : undefined} onClick={() => setCall(v)}>{PATTERN[v].name}</Chip>)}</div>
          {call && <>
            <p className="text-sm">{PATTERN[c.pattern].name}: {PATTERN[c.pattern].look}.</p>
            <div><p className="text-sm font-medium">3. The assay, units per mL</p><Wells target={c.target} level={c.level} /></div>
            <Guess q={q} right={c.answer} ask="4. What now?" options={[{ v: 'treat', l: 'Vasculitis: treat today' }, { v: 'mimic', l: 'Mimic: look for the cause' }, { v: 'no', l: 'Not vasculitis: do not treat' }]} />
          </>}
          {q.guess && <>
            <Verdict tone={q.guess === c.answer ? 'ok' : 'warn'} title={{ treat: 'Treat for vasculitis', mimic: 'A mimic', no: 'No vasculitis' }[c.answer]}>{c.why}</Verdict>
            <div className="grid grid-cols-2 gap-2"><Stat label="Your guess before" value={`${pre}%`} /><Stat label={pos ? 'After this positive test' : 'After this negative test'} value={`${post}%`} /></div>
            <p className="text-xs text-muted-foreground">A teacher would have said about {c.pre < 0.02 ? 'under 2' : Math.round(c.pre * 100)}% before the test. The sum uses {Math.round(acc.sens * 100)}% sensitivity and {round(acc.spec * 100, 1)}% specificity.{c.answer === 'mimic' ? ' Endocarditis and these drugs make false positives far more often than that, so the true chance here is lower than the sum says.' : ''}</p>
            <Next onClick={() => { q.next(); setCall(null); setPre(30); }}>Next sample</Next>
          </>}
        </div>
      )}
    </Frame>
  );
}

/* ───────────── 1b. points side by side ───────────── */
const DZ: Record<Dz, { name: string; hue: number }> = { gpa: { name: 'GPA', hue: 352 }, mpa: { name: 'MPA', hue: 212 }, egpa: { name: 'EGPA', hue: 100 } };
function AavPoints() {
  const [on, setOn] = useState<AavKey[]>(['nose', 'pr3', 'nodules', 'gn']); const X = (v: number) => 62 + ((v + 8) / 25) * 284;
  const flip = (k: AavKey) => setOn((o) => (o.includes(k) ? o.filter((x) => x !== k) : [...o, k])); const met = (['gpa', 'mpa', 'egpa'] as Dz[]).filter((d) => aavScore(on, d) >= CUT[d]);
  const best = [...met].sort((a, b) => aavScore(on, b) - CUT[b] - (aavScore(on, a) - CUT[a]))[0];
  return (
    <Frame id="aav-points" title="One patient, three scores" sub="The 2022 points for GPA, MPA and EGPA run together. Use them after vasculitis is proven or very likely, and mimics are out." src={['vb-gpa22', 'vb-mpa22', 'vb-egpa22']}>
      <Presets label="Patients:" onPick={setOn} items={[{ l: 'Saddle nose, 14 y', v: ['nose', 'cartilage', 'pr3', 'gn', 'hematuria'] }, { l: 'Lung scar, 74 y', v: ['mpo', 'gn', 'fibrosis', 'hematuria'] }, { l: 'Late asthma, foot drop', v: ['airway', 'polyps', 'eos', 'nerve'] }, { l: 'MPO and bloody nose', v: ['mpo', 'nose', 'sinus', 'granuloma', 'gn'] }]} />
      <svg viewBox="0 0 360 134" className="h-auto w-full" role="img" aria-label="Three score bars">
        <title>{`Scores: GPA ${aavScore(on, 'gpa')}, MPA ${aavScore(on, 'mpa')}, EGPA ${aavScore(on, 'egpa')}`}</title>
        <line x1={X(0)} x2={X(0)} y1={6} y2={116} stroke="currentColor" strokeOpacity={0.5} />
        {(['gpa', 'mpa', 'egpa'] as Dz[]).map((d, i) => { const s = aavScore(on, d); const y = 12 + i * 36; const ok = s >= CUT[d]; const a = X(Math.min(0, s)), b = X(Math.max(0, s)); return (
          <g key={d}>
            <text x={6} y={y + 15} fontSize={13} fontWeight={700} fill="currentColor">{DZ[d].name}</text>
            <rect x={X(-8)} y={y} width={X(17) - X(-8)} height={22} rx={5} fill="currentColor" fillOpacity={0.07} />
            <rect x={a} y={y} width={Math.max(2, b - a)} height={22} rx={4} fill={`hsl(${DZ[d].hue} 60% 50%)`} fillOpacity={ok ? 1 : 0.4} />
            <line x1={X(CUT[d])} x2={X(CUT[d])} y1={y - 5} y2={y + 27} stroke="currentColor" strokeWidth={2} strokeDasharray="3 2" />
            <text x={s >= 0 ? Math.min(b + 5, 326) : a - 5} y={y + 15} textAnchor={s >= 0 ? 'start' : 'end'} fontSize={12} fontWeight={700} fill="currentColor">{s}{ok ? ' met' : ''}</text>
          </g>
        ); })}
        <text x={X(5)} y={130} textAnchor="middle" fontSize={10.5} fill="currentColor" className="text-muted-foreground">dashed: 5, 5 and 6 points</text>
      </svg>
      <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
        {AAV.map((a) => { const sel = on.includes(a.k); return (
          <button key={a.k} type="button" aria-pressed={sel} onClick={() => flip(a.k)} className={cn('flex min-w-0 items-center justify-between gap-2 rounded-xl border px-2.5 py-1.5 text-left text-xs transition sm:text-sm', sel ? 'border-primary bg-primary/10 font-medium' : 'hover:bg-muted')}>
            <span className="min-w-0">{a.l}</span>
            <span className="flex shrink-0 gap-1 tabular-nums">{(['gpa', 'mpa', 'egpa'] as Dz[]).filter((d) => a[d] !== 0).map((d) => <span key={d} className="rounded px-1 text-[11px]" style={{ background: `hsl(${DZ[d].hue} 60% 50% / .22)` }}>{DZ[d].name} {a[d] > 0 ? '+' : ''}{a[d]}</span>)}</span>
          </button>
        ); })}
      </div>
      <div className="mt-3" aria-live="polite">
        {on.includes('pr3') && on.includes('mpo') ? <Verdict tone="warn" title="PR3 and MPO together">Rare in true vasculitis. Ask about propylthiouracil, hydralazine, minocycline and cocaine before you count points.</Verdict>
          : met.length === 0 ? <Verdict tone="info" title="No set is met">That does not rule out vasculitis. The points group patients for studies; one organ and a biopsy can be enough to treat.</Verdict>
            : <Verdict tone="ok" title={met.length > 1 ? `${met.map((d) => DZ[d].name).join(' and ')} both met: ${DZ[best].name} is furthest past its line` : `Classifies as ${DZ[best].name}`}>{{ gpa: 'Expect relapse, look at the nose, larynx and ears each visit.', mpa: 'Watch the kidney and get a chest CT for fibrosis.', egpa: 'Echocardiogram and troponin now, even without symptoms.' }[best]}{on.includes('mpo') && on.includes('nose') ? ' With MPO, a bloody nose pulls away from MPA. Treat by organ, and use the antibody to judge relapse.' : ''}</Verdict>}
      </div>
    </Frame>
  );
}

/* ───────────── 1c. crescent race ───────────── */
function Glomerulus({ x, y, state, seed }: { x: number; y: number; state: 'open' | 'cell' | 'scar'; seed: number }) {
  const a = Math.round(rng(seed * 5 + 1)() * 360); const tuft = state === 'open' ? 1 : state === 'cell' ? 0.66 : 0.4;
  return (
    <g transform={`translate(${x} ${y}) rotate(${a})`}>
      <circle r={24} fill="hsl(330 45% 90%)" stroke="hsl(330 35% 50%)" strokeWidth={1.6} />
      {state === 'scar' && <circle r={22.5} fill="hsl(212 40% 66%)" />}
      {state === 'cell' && <><path d="M-22.8,0A22.8,22.8 0 1 0 22.8,0Q18,-13 0,-9Q-18,-13 -22.8,0Z" fill="hsl(285 45% 66%)" />{[[-14, 6], [-8, 14], [0, 18], [8, 14], [14, 6], [-3, 9], [5, 8]].map(([p, q]) => <circle key={`${p}${q}`} cx={p} cy={q} r={2} fill="hsl(275 50% 32%)" />)}</>}
      <g transform={`translate(0 ${state === 'cell' ? -9 : 0}) scale(${tuft})`}>
        {[0, 60, 120, 180, 240, 300].map((d) => <circle key={d} cx={round(Math.cos((d * Math.PI) / 180) * 10, 1)} cy={round(Math.sin((d * Math.PI) / 180) * 10, 1)} r={7} fill={state === 'scar' ? 'hsl(212 25% 80%)' : 'hsl(350 55% 72%)'} stroke={state === 'scar' ? 'hsl(212 25% 55%)' : 'hsl(350 55% 45%)'} strokeWidth={1} />)}
        <circle r={5} fill={state === 'scar' ? 'hsl(212 25% 70%)' : 'hsl(350 45% 60%)'} />
      </g>
    </g>
  );
}
function CrescentRace() {
  const [start, setStart] = useState(6); const [no, setNo] = useState(false); const [speed, setSpeed] = useState<'slow' | 'usual' | 'fast'>('usual'); const c = useClock({ rate: 6, max: 60 });
  const sp = { slow: 0.5, usual: 1, fast: 1.7 }[speed]; const mine = useMemo(() => crescents(no ? null : start, sp), [no, start, sp]); const none = useMemo(() => crescents(null, sp), [sp]);
  const [view, setView] = useState(60); const day = c.running || c.t > 0 ? Math.round(c.t) : view; const k: Kid = mine[clamp(day, 0, 60)]; const end = mine[60];
  const scars = Math.min(12, Math.round(k.scar * 12)); const fresh = Math.min(12 - scars, Math.round(k.cell * 12)); const order = [4, 9, 1, 7, 11, 2, 6, 0, 10, 3, 8, 5];
  const st = (i: number) => { const p = order.indexOf(i); return p < scars ? 'scar' as const : p < scars + fresh ? 'cell' as const : 'open' as const; };
  return (
    <Frame id="crescent-race" title="Crescents against the clock" sub="A model biopsy of 12 glomeruli. Choose the day treatment starts, then run the disease. A teaching model, not measured in a trial." src={['vb-kdigo', 'vb-acr', 'vb-aagn']}>
      <svg viewBox="0 0 360 178" className="h-auto w-full" role="img" aria-label="Twelve glomeruli">
        <title>{`Day ${day}: ${fresh} glomeruli with fresh crescents, ${scars} scarred, ${12 - fresh - scars} open`}</title>
        <rect width={360} height={178} rx={10} fill="hsl(335 45% 95%)" />
        {Array.from({ length: 12 }, (_, i) => <Glomerulus key={i} x={34 + (i % 6) * 58.4} y={i < 6 ? 46 : 132} state={st(i)} seed={i + 1} />)}
      </svg>
      <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs"><span>Pink tuft: open</span><span>Purple crescent: fresh, can still heal</span><span>Blue: scar, lost</span></div>
      <div className="mt-3 grid grid-cols-3 gap-2"><Stat label={`Creatinine, day ${day}`} value={k.cr.toFixed(1)} tone={k.cr > 3.4 ? RED : k.cr > 1.5 ? AMBER : undefined} /><Stat label="Fresh crescents" value={`${Math.round(k.cell * 100)}%`} /><Stat label="Scarred for good" value={`${Math.round(k.scar * 100)}%`} /></div>
      <div className="mt-3"><Trend title="Creatinine over 60 days, with and without treatment" x={[0, 60]} y={[0, 11]} xLabel="Days since the first red cells" yLabel="Creatinine, mg/dL" now={day} marks={no ? [] : [{ t: start, label: 'treatment', hue: 150 }]} series={[{ name: 'none', pts: none.map((p) => [p.t, p.cr]), hue: 350, dash: true }, { name: 'you', pts: mine.map((p) => [p.t, p.cr]), hue: 212 }]} /></div>
      <Key items={[{ label: 'your plan', hue: 212 }, { label: 'no treatment', hue: 350, dash: true }]} />
      <div className="mt-3 space-y-3">
        <Clock c={c} max={60} />
        <Slider label="See day" value={day} min={0} max={60} onChange={(v) => { c.reset(); setView(v); }} />
        <Slider label="Treatment starts on day" value={start} min={0} max={45} onChange={(v) => { setStart(v); setNo(false); }} hint="IV methylprednisolone with rituximab or cyclophosphamide. The model gives them a week to work fully." />
        <Toggle label="No treatment at all" on={no} onChange={setNo} />
        <Segmented label="Speed of the disease" value={speed} onChange={setSpeed} options={[{ v: 'slow', l: 'Smoldering' }, { v: 'usual', l: 'Usual' }, { v: 'fast', l: 'Fulminant' }]} />
        <Verdict tone={end.scar < 0.2 ? 'ok' : end.scar < 0.5 ? 'warn' : 'stop'} title={`Day 60: ${Math.round(end.scar * 100)}% of glomeruli scarred, creatinine ${end.cr.toFixed(1)} mg/dL`}>{no ? 'Without treatment most glomeruli are gone within weeks.' : end.scar < 0.2 ? 'Early drugs meet fresh crescents, and most of those heal.' : 'The drugs stop the fire but cannot reopen scar. This is why steroids start before the biopsy is read.'}{end.cr > 3.4 ? ' Above 3.4 mg/dL is where plasma exchange enters the talk.' : ''}</Verdict>
      </div>
    </Frame>
  );
}


/* ───────────── 1d. steroid arms and induction doses ───────────── */
const stair = (kg: number, reduced: boolean): [number, number][] => { const b = bandOf(kg); const out: [number, number][] = []; for (let w = 1; w <= 26; w++) out.push([w - 1, pred(w, b, reduced)], [w, pred(w, b, reduced)]); return out; };
function SteroidArms() {
  const [kg, setKg] = useState(68); const [week, setWeek] = useState(6); const [out, setOut] = useState<'inf' | 'end'>('inf'); const [age, setAge] = useState(63); const [cm, setCm] = useState(170); const [gfr, setGfr] = useState(24);
  const b = bandOf(kg); const hi = predSum(week, b, false), lo = predSum(week, b, true); const m2 = bsa(cm, kg); const kid = age < 18;
  return (
    <Frame id="steroid-arms" title="Half the steroid, same result" sub="The two prednisone schedules of the PEXIVAS trial, by body weight, and the induction doses for this person." src={['vb-pexivas', 'vb-pextab', 'vb-kdigo', 'vb-pexprot', 'vb-ritux']}>
      <Slider label="Weight" value={kg} min={12} max={110} unit=" kg" onChange={setKg} hint={`Trial band: ${['under 50 kg', '50 to 75 kg', 'over 75 kg'][b]}`} />
      <div className="mt-3"><Trend title="Prednisone by week in the standard and the reduced schedule" x={[0, 26]} y={[0, 80]} xLabel="Week of treatment" yLabel="Prednisone, mg a day" now={week - 0.5} xTicks={[0, 4, 8, 12, 16, 20, 24]} series={[{ name: 'standard', pts: stair(kg, false), hue: 350, dash: true }, { name: 'reduced', pts: stair(kg, true), hue: 150 }]} /></div>
      <Key items={[{ label: 'standard', hue: 350, dash: true }, { label: 'reduced', hue: 150 }]} />
      <div className="mt-3"><Slider label="Week" value={week} min={1} max={26} onChange={setWeek} /></div>
      <div className="mt-3 grid grid-cols-3 gap-2" aria-live="polite"><Stat label="Standard today" value={`${pred(week, b, false)} mg`} tone={RED} /><Stat label="Reduced today" value={`${pred(week, b, true)} mg`} tone={GREEN} /><Stat label="Spared so far" value={`${((hi - lo) / 1000).toFixed(1)} g`} /></div>
      <p className="mt-2 text-xs text-muted-foreground">Both arms had 1 to 3 g of IV methylprednisolone first, and the same first week of tablets. The trial enrolled people from age 15; younger children follow a plan per kg.</p>
      <div className="mt-4 border-t pt-3">
        <Segmented value={out} onChange={setOut} label="What 100 people went through" options={[{ v: 'inf', l: 'Serious infection, year 1' }, { v: 'end', l: 'Death or kidney failure' }]} />
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <div><p className="mb-1 text-sm font-medium">Standard</p><Crowd title={out === 'inf' ? 'Standard dose: 33 of 100 had a serious infection' : 'Standard dose: 26 of 100 died or lost their kidneys'} groups={[{ count: out === 'inf' ? 33 : 26, label: out === 'inf' ? 'infected (33.0%)' : 'reached it (25.5%)', hue: 350 }]} /></div>
          <div><p className="mb-1 text-sm font-medium">Reduced</p><Crowd title={out === 'inf' ? 'Reduced dose: 27 of 100 had a serious infection' : 'Reduced dose: 28 of 100 died or lost their kidneys'} groups={[{ count: out === 'inf' ? 27 : 28, label: out === 'inf' ? 'infected (27.2%)' : 'reached it (27.9%)', hue: 350 }]} /></div>
        </div>
        <p className="mt-2 text-sm">{out === 'inf' ? 'About 6 fewer people in 100 with a serious infection in the first year.' : 'The gap sits inside the margin the trial set in advance: the reduced dose was not worse.'}</p>
      </div>
      <div className="mt-4 space-y-3 border-t pt-3">
        <p className="text-sm font-semibold">The partner drug for this person</p>
        <div className="grid gap-3 sm:grid-cols-3"><Slider label="Age" value={age} min={2} max={90} unit=" years" onChange={setAge} /><Slider label="Height" value={cm} min={85} max={200} unit=" cm" onChange={setCm} /><Slider label="GFR" value={gfr} min={5} max={120} onChange={setGfr} hint="mL/min/1.73 m2" /></div>
        <div className="grid gap-2 text-sm sm:grid-cols-2">
          <div className="rounded-xl border p-3"><p className="font-semibold">Rituximab, weekly for 4 weeks</p><p className="mt-1 tabular-nums">Surface area: square root of ({cm} x {kg} / 3,600) = {m2.toFixed(2)} m2</p><p className="tabular-nums">375 x {m2.toFixed(2)} = <strong>{Math.round(rituxInduction(m2))} mg</strong> each week</p><p className="mt-1 text-muted-foreground">{kid ? `Child label: methylprednisolone 30 mg/kg a day for 3 days first, here ${Math.min(1000, 30 * kg)} mg (maximum 1 g). Later 250 mg/m2 = ${Math.round(rituxFollow(m2, true))} mg twice, two weeks apart, then every 6 months.` : `Or 1,000 mg on days 1 and 15. Later ${rituxFollow(m2, false)} mg twice, two weeks apart, then every 6 months.`}</p></div>
          <div className="rounded-xl border p-3"><p className="font-semibold">Or cyclophosphamide IV</p>{kid ? <p className="mt-1">The table by age is for adults. In the young, KDIGO prefers rituximab to spare fertility.</p> : <><p className="mt-1 tabular-nums">{cycPerKg(age, gfr)} mg/kg x {kg} kg = <strong>{Math.round(cycPulse(age, gfr, kg)).toLocaleString('en-US')} mg</strong>{cycPulse(age, gfr, kg) >= 1200 ? ' (cap)' : ''} per pulse</p><p className="mt-1 text-muted-foreground">Weeks 0, 2, 4, 7, 10 and 13. 15 mg/kg, 12.5 from age 60, 10 from 70, and 2.5 less under a GFR of 30. Cap 1.2 g in the trial protocol. Check the white count before every pulse.</p></>}</div>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 1e. relapse watch ───────────── */
const KEEP: Record<Keep, { name: string; hue: number }> = { rtx: { name: 'Rituximab for as long as shown', hue: 150 }, rtxstop: { name: 'Rituximab, stop at 2 years', hue: 262 }, aza: { name: 'Azathioprine', hue: 32 }, none: { name: 'No drug', hue: 350 } };
function RelapseWatch() {
  const [pr3, setPr3] = useState(true); const [prior, setPrior] = useState(false); const [keep, setKeep] = useState<Keep>('rtx'); const [yr, setYr] = useState(3); const q = useQuiz<'relapse' | 'watch' | 'infection' | 'scar'>(2); const v = useMemo(() => visit(q.seed), [q.seed]);
  const all = (Object.keys(KEEP) as Keep[]).map((k) => ({ k, pts: relapseFree(k, pr3, prior) })); const mine = all.find((a) => a.k === keep)!; const left = mine.pts[Math.min(mine.pts.length - 1, Math.round(yr * 12))][1]; const gone = Math.round(100 - left);
  return (
    <Frame id="relapse-watch" title="Keeping remission for 5 years" sub="Choose the maintenance plan and see who stays free of a major relapse. The curves are a teaching model set to MAINRITSAN: 5 against 29 in 100 by month 28." src={['vb-mainrit', 'vb-ritaz', 'vb-acr', 'vb-kdigo']}>
      <div className="grid gap-2 sm:grid-cols-2"><Toggle label="PR3 antibody" hint={pr3 ? 'comes back more often' : 'MPO: comes back less'} on={pr3} onChange={setPr3} /><Toggle label="Has relapsed before" on={prior} onChange={setPrior} /></div>
      <div className="mt-3 flex flex-wrap gap-1.5">{(Object.keys(KEEP) as Keep[]).map((k) => <Chip key={k} on={keep === k} onClick={() => setKeep(k)}>{KEEP[k].name}</Chip>)}</div>
      <div className="mt-3"><Trend title="Share of people free of a major relapse over 5 years" x={[0, 5]} y={[0, 100]} xLabel="Years in remission" yLabel="Free of major relapse, of 100" now={yr} xTicks={[0, 1, 2, 3, 4, 5]} series={all.map((a) => ({ name: a.k, pts: a.pts, hue: KEEP[a.k].hue, faint: a.k !== keep, dash: a.k === 'none' }))} /></div>
      <Key items={(Object.keys(KEEP) as Keep[]).map((k) => ({ label: KEEP[k].name, hue: KEEP[k].hue, dash: k === 'none' }))} />
      <div className="mt-3"><Slider label="Look at year" value={yr} min={0.5} max={5} step={0.5} onChange={setYr} /></div>
      <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_180px]"><Crowd title={`${gone} of 100 have had a major relapse by year ${yr}`} groups={[{ count: gone, label: `had a major relapse by year ${yr}`, hue: 350 }]} /><Stat label="Risk in this year" value={`${Math.round((1 - Math.exp(-relapseRate(keep, Math.max(0, yr - 0.5), pr3, prior))) * 100)}%`} /></div>
      <p className="mt-2 text-sm">{{ rtx: 'Scheduled 500 mg every 6 months, by the calendar and not by ANCA or B cells. Measure IgG every 6 months.', rtxstop: 'In the model, protection fades over the year after the last dose. Stop only with a plan for regular urine and creatinine checks.', aza: 'For people who cannot take rituximab. Check the blood count and liver tests.', none: 'Reasonable after years of quiet MPO disease, or on dialysis with no other organ involved. Risky early.' }[keep]}</p>
      <div className="mt-4 space-y-3 border-t pt-3">
        <p className="text-sm font-semibold">Clinic: is this a relapse? In remission until today.</p>
        <dl className="rounded-xl border p-3 text-sm">{v.rows.map(([a, x, bad]) => <div key={a} className="flex flex-wrap justify-between gap-x-3 border-b border-dashed py-1 last:border-0"><dt className="text-muted-foreground">{a}</dt><dd className={cn('font-medium', bad && 'text-rose-600 dark:text-rose-400')}>{x}{bad ? ' *' : ''}</dd></div>)}</dl>
        <Guess q={q} right={v.answer} ask="Your call" options={[{ v: 'relapse', l: 'Relapse: induction' }, { v: 'watch', l: 'Watch closely' }, { v: 'infection', l: 'Infection first' }, { v: 'scar', l: 'Old scar' }]} />
        {q.guess && <><Verdict tone={q.guess === v.answer ? 'ok' : 'warn'} title={{ relapse: 'Relapse', watch: 'No relapse yet', infection: 'Infection', scar: 'Scar, not fire' }[v.answer]}>{v.why}</Verdict><Next onClick={q.next}>Next visit</Next></>}
      </div>
    </Frame>
  );
}

/* ───────────── 2a. EGPA through the years ───────────── */
const ACT: Record<Act, { name: string; hue: number }> = { nose: { name: 'Act 1: nose and asthma', hue: 212 }, eos: { name: 'Act 2: eosinophils in tissue', hue: 32 }, vessel: { name: 'Act 3: vasculitis', hue: 350 } };
function EosJourney() {
  const [seed, setSeed] = useState(1); const j = useMemo(() => journey(seed), [seed]); const [g, setG] = useState<Act[]>([]); const [n, setN] = useState(0); const [ok, setOk] = useState(0);
  const at = Math.min(g.length, j.steps.length - 1); const done = g.length >= j.steps.length; const s = j.steps[at]; const last = g.length ? g.length - 1 : -1;
  const a0 = j.steps[0].age, a1 = j.steps[3].age; const X = (a: number) => 40 + ((a - a0) / Math.max(1, a1 - a0)) * 286; const Y = (e: number) => 150 - (Math.log10(Math.max(100, e)) - 2) / 2.2 * 128;
  const vis = j.steps.slice(0, done ? 4 : at + 1);
  const say = (a: Act) => { if (done) return; setG((v) => [...v, a]); setN((v) => v + 1); if (a === s.act) setOk((v) => v + 1); };
  return (
    <Frame id="eos-journey" title="Nine years before the diagnosis" sub="Follow one person visit by visit. Name the act of EGPA each time. The acts overlap in real life, and some people skip one." src={['vb-egparev', 'vb-egpa383']}>
      <p className="text-sm font-medium">{j.who}</p>
      <svg viewBox="0 0 360 196" className="mt-1 h-auto w-full" role="img" aria-label="Eosinophil count over the years">
        <title>{`Eosinophil count by age, ${vis.length} of 4 visits shown`}</title>
        {[[100, '100'], [500, '500'], [1500, '1,500'], [10000, '10,000']].map(([e, l]) => <g key={l}><line x1={36} x2={350} y1={Y(Number(e))} y2={Y(Number(e))} stroke={e === 1500 ? AMBER : 'currentColor'} strokeOpacity={e === 1500 ? 0.9 : 0.18} strokeDasharray={e === 1500 ? '5 3' : undefined} /><text x={33} y={Y(Number(e)) + 3.5} textAnchor="end" fontSize={9.5} fill="currentColor" className="text-muted-foreground">{l}</text></g>)}
        {vis.length > 1 && <path d={vis.map((v, i) => `${i ? 'L' : 'M'}${X(v.age).toFixed(1)},${Y(v.eos).toFixed(1)}`).join('')} fill="none" stroke="currentColor" strokeOpacity={0.45} strokeWidth={2} />}
        {vis.map((v, i) => { const known = i < g.length; const h = known ? ACT[v.act].hue : 262; const end = i >= 2; return <g key={v.age}><circle cx={X(v.age)} cy={Y(v.eos)} r={7} fill={`hsl(${h} 70% 50%)`} /><text x={X(v.age)} y={Y(v.eos) - 11} textAnchor={end ? 'end' : 'start'} fontSize={11} fontWeight={700} fill="currentColor">{v.eos.toLocaleString('en-US')}</text><text x={X(v.age)} y={i === 3 ? 180 : 167} textAnchor={end ? 'middle' : i ? 'start' : 'middle'} fontSize={10.5} fill="currentColor">{v.age} y</text>{known && <text x={X(v.age)} y={Y(v.eos) + 4} textAnchor="middle" fontSize={10} fontWeight={700} fill="hsl(0 0% 100%)">{v.act === 'nose' ? 1 : v.act === 'eos' ? 2 : 3}</text>}</g>; })}
        <text x={36} y={194} fontSize={10} fill="currentColor" className="text-muted-foreground">Eosinophils per uL by age (log scale); dashed: 1,500</text>
      </svg>
      {last >= 0 && <div className="mt-2"><Verdict tone={g[last] === j.steps[last].act ? 'ok' : 'warn'} title={ACT[j.steps[last].act].name}>{j.steps[last].why}</Verdict></div>}
      {!done ? (
        <div className="mt-3 space-y-2">
          <p className="rounded-xl border p-3 text-sm"><strong>Age {s.age}. </strong>{s.text} Eosinophils {s.eos.toLocaleString('en-US')} per uL.</p>
          <div className="flex items-baseline justify-between text-sm"><span className="font-medium">Which act?</span><span className="text-xs text-muted-foreground" aria-live="polite">{ok} of {n} right</span></div>
          <div className="flex flex-wrap gap-1.5">{(Object.keys(ACT) as Act[]).map((a) => <Chip key={a} on={false} onClick={() => say(a)}>{ACT[a].name}</Chip>)}</div>
        </div>
      ) : (
        <div className="mt-3 space-y-3">
          <Verdict tone="info" title="Where could this have been caught?">At the second visit: adult asthma with polyps deserves one eosinophil count off steroids. At 1,500 or more, send ANCA, urine, troponin and an echocardiogram, and ask about every numb patch.</Verdict>
          <div className="flex items-center gap-3"><Next onClick={() => { setSeed((v) => v + 1); setG([]); }}>Next person</Next><span className="text-xs text-muted-foreground">{ok} of {n} right</span></div>
        </div>
      )}
    </Frame>
  );
}

/* ───────────── 2b. eosinophilia, sorted ───────────── */
const EOS_NEXT: Record<EosDx, string> = {
  egpa: 'Next: ANCA, urine, ECG, troponin, echocardiogram, nerve or skin biopsy. Test for Strongyloides before the steroid.', hes: 'Next: echocardiogram or heart MRI, tryptase and vitamin B12, FIP1L1-PDGFRA test, hematology this week.', abpa: 'Next: lung clinic. Aspergillus IgE and IgG, CT of the chest.',
  worm: 'Next: Strongyloides serology, and treat before prednisone. Under steroids the worm can spread through the body and kill.', dress: 'Next: stop the drug, admit, check liver, kidney and heart.', atopy: 'Next: treat the asthma and eczema, repeat the count once. No vasculitis work-up.',
};
function Smear({ pct, seed }: { pct: number; seed: number }) {
  const cells = useMemo(() => { const R = rng(seed * 43 + 7); const n = 20; const k = Math.round((pct / 100) * n); return Array.from({ length: n }, (_, i) => ({ x: 20 + (i % 7) * 50 + R() * 14, y: 26 + Math.floor(i / 7) * 48 + R() * 12, rot: Math.round(R() * 360), u: R(), i })).sort((a, b) => a.u - b.u).map((c, j) => ({ ...c, eos: j < k, lym: j >= k && c.u > 0.72 })); }, [pct, seed]);
  const reds = useMemo(() => { const R = rng(seed + 90); return Array.from({ length: 70 }, () => [R() * 360, R() * 160] as const); }, [seed]);
  return (
    <svg viewBox="0 0 360 160" className="h-auto w-full rounded-xl" role="img" aria-label="Blood smear">
      <title>{`Blood smear: ${cells.filter((c) => c.eos).length} of 20 white cells are eosinophils`}</title>
      <rect width={360} height={160} fill="hsl(40 45% 95%)" />
      {reds.map(([x, y], i) => <circle key={i} cx={round(x, 1)} cy={round(y, 1)} r={8} fill="hsl(8 55% 80%)" stroke="hsl(8 45% 72%)" />)}
      {cells.map((c) => <g key={c.i} transform={`translate(${c.x.toFixed(1)} ${c.y.toFixed(1)}) rotate(${c.rot})`}>
        <circle r={c.lym ? 11 : 16} fill={c.eos ? 'hsl(22 75% 78%)' : c.lym ? 'hsl(215 50% 82%)' : 'hsl(330 30% 90%)'} stroke="hsl(280 25% 60%)" strokeWidth={0.7} />
        {c.eos && [[0, 9], [6, 9], [-6, 9], [11, 3], [-11, 3], [0, -11], [7, -9], [-7, -9], [12, -4], [-12, -4], [3, 12], [-3, 13], [0, 4]].map(([a, b]) => <circle key={`${a}${b}`} cx={a} cy={b} r={2.3} fill="hsl(14 90% 52%)" />)}
        {c.lym ? <circle r={8.5} fill="hsl(268 50% 38%)" /> : c.eos ? <><ellipse cx={-6} cy={-2} rx={5.5} ry={5} fill="hsl(268 50% 38%)" /><ellipse cx={6} cy={-2} rx={5.5} ry={5} fill="hsl(268 50% 38%)" /><path d="M-3,-2H3" stroke="hsl(268 50% 38%)" strokeWidth={2} /></> : <>{[[-7, -4], [0, 5], [7, -3]].map(([a, b]) => <circle key={a} cx={a} cy={b} r={4.6} fill="hsl(268 50% 38%)" />)}<path d="M-7,-4L0,5L7,-3" stroke="hsl(268 50% 38%)" strokeWidth={2.4} fill="none" /></>}
      </g>)}
    </svg>
  );
}
function EosCauses() {
  const q = useQuiz<EosDx>(1); const c = useMemo(() => eosCase(q.seed), [q.seed]); const abs = Math.round(eosCount(c.wbc, c.pct)); const X = (v: number) => 14 + clamp(Math.log10(Math.max(100, v)) - 2, 0, 2.4) / 2.4 * 332;
  return (
    <Frame id="eos-causes" title="Why so many eosinophils?" sub="Endless patients with a high count. Work out the absolute number, then find the cause. Orange cells with two lobes are eosinophils." src={['vb-egparev', 'vb-hes', 'vb-acr']}>
      <Smear pct={c.pct} seed={q.seed} />
      <div className="mt-3 rounded-xl border p-3 text-sm"><p className="font-medium">{c.who}. White count {c.wbc.toFixed(1)} thousand per uL, {c.pct}% eosinophils.</p><ul className="mt-1 list-disc pl-5">{c.clues.map((x) => <li key={x}>{x}</li>)}</ul></div>
      <p className="mt-2 text-sm tabular-nums">Absolute count: {c.wbc.toFixed(1)} x 1,000 x {c.pct}% = <strong>{abs.toLocaleString('en-US')} per uL</strong></p>
      <svg viewBox="0 0 360 48" className="h-auto w-full" role="img" aria-label="Scale of eosinophil counts"><title>{`Eosinophil count ${abs} per microliter on a log scale`}</title>
        <rect x={X(100)} width={X(500) - X(100)} y={14} height={12} fill="hsl(150 55% 45%)" /><rect x={X(500)} width={X(1500) - X(500)} y={14} height={12} fill="hsl(42 90% 55%)" /><rect x={X(1500)} width={346 - X(1500)} y={14} height={12} fill="hsl(350 70% 55%)" />
        <path d={`M${X(abs).toFixed(1)},14l-6,-10h12Z`} fill="currentColor" /><g fontSize={10.5} fill="currentColor"><text x={X(500)} y={40} textAnchor="middle">500</text><text x={X(1500)} y={40} textAnchor="middle">1,500</text><text x={16} y={40}>normal</text><text x={344} y={40} textAnchor="end">hypereosinophilia</text></g></svg>
      <Guess q={q} right={c.dx} ask="Most likely cause" options={(Object.keys(EOS_NAME) as EosDx[]).map((v) => ({ v, l: EOS_NAME[v] }))} />
      {q.guess && <div className="mt-3 space-y-3"><Verdict tone={q.guess === c.dx ? 'ok' : 'warn'} title={EOS_NAME[c.dx]}><p>{c.why}</p><p className="mt-1">{EOS_NEXT[c.dx]}</p></Verdict><Next onClick={q.next} /></div>}
    </Frame>
  );
}


/* ───────────── 2c. Five-Factor Score and plan ───────────── */
const FFS0: Ffs = { age: 49, heart: false, gut: false, creat: 0.9, protein: false, brain: false, ent: true, nerve: false, bleed: false };
function Tally({ items, title }: { items: { l: string; on: boolean }[]; title: string }) {
  const n = items.filter((i) => i.on).length;
  return (
    <svg viewBox="0 0 360 62" className="h-auto w-full" role="img" aria-label={title}>
      <title>{`${title}: ${n} of 5`}</title>
      <text x={4} y={13} fontSize={12} fontWeight={700} fill="currentColor">{title}</text><text x={354} y={13} textAnchor="end" fontSize={13} fontWeight={700} fill="currentColor">{n}</text>
      {items.map((it, i) => <g key={it.l}><rect x={3 + i * 71.4} y={20} width={68} height={38} rx={7} fill={it.on ? 'hsl(350 70% 48%)' : 'currentColor'} fillOpacity={it.on ? 1 : 0.08} /><text x={37 + i * 71.4} y={43} textAnchor="middle" fontSize={11} fontWeight={it.on ? 700 : 400} fill={it.on ? 'hsl(0 0% 100%)' : 'currentColor'}>{it.l}</text></g>)}
    </svg>
  );
}
function FfsPlan() {
  const [f, setF] = useState<Ffs>({ ...FFS0, nerve: true }); const [ver, setVer] = useState<'96' | '09'>('96'); const set = (p: Partial<Ffs>) => setF((v) => ({ ...v, ...p }));
  const a = ffs96(f), b = ffs09(f); const s = ver === '96' ? a : b; const dead = ver === '96' ? death96(a) : death09(b); const sev = egpaSevere(f);
  return (
    <Frame id="ffs-plan" title="How dangerous is this EGPA, and what follows?" sub="Set the organs. Two versions of the Five-Factor Score count for you; the treatment tier follows the organs, not the score alone." src={['vb-egparev', 'vb-ffs09', 'vb-acr', 'vb-mirra', 'vb-mandara', 'vb-reovas']}>
      <Presets label="Patients:" onPick={(v: Ffs) => setF(v)} items={[{ l: 'Asthma and skin, 41', v: { ...FFS0, age: 41 } }, { l: 'Foot drop, 49', v: { ...FFS0, nerve: true } }, { l: 'Heart, 36', v: { ...FFS0, age: 36, heart: true, ent: false } }, { l: 'Kidney and gut, 70', v: { ...FFS0, age: 70, gut: true, creat: 2.4, protein: true } }]} />
      <div className="space-y-2"><Tally title="1996 version" items={[{ l: 'heart', on: f.heart }, { l: 'gut', on: f.gut }, { l: 'brain', on: f.brain }, { l: 'creat >1.58', on: f.creat > 1.58 }, { l: 'protein >1 g', on: f.protein }]} /><Tally title="2009 version" items={[{ l: 'heart', on: f.heart }, { l: 'gut', on: f.gut }, { l: 'age >65', on: f.age > 65 }, { l: 'creat 1.7+', on: f.creat >= 1.7 }, { l: 'no ENT', on: !f.ent }]} /></div>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <Slider label="Age" value={f.age} min={18} max={90} unit=" years" onChange={(v) => set({ age: v })} /><Slider label="Creatinine" value={f.creat} min={0.5} max={6} step={0.1} unit=" mg/dL" onChange={(v) => set({ creat: v })} />
        <Toggle label="Heart muscle disease" on={f.heart} onChange={(v) => set({ heart: v })} /><Toggle label="Gut: bleeding, hole, infarct" on={f.gut} onChange={(v) => set({ gut: v })} />
        <Toggle label="Brain" on={f.brain} onChange={(v) => set({ brain: v })} /><Toggle label="Urine protein over 1 g a day" on={f.protein} onChange={(v) => set({ protein: v })} />
        <Toggle label="Nose, sinus or ear disease" hint="its ABSENCE scores in 2009" on={f.ent} onChange={(v) => set({ ent: v })} /><Toggle label="Mononeuritis multiplex" hint="no point, still severe" on={f.nerve} onChange={(v) => set({ nerve: v })} />
        <Toggle label="Lung bleeding" hint="no point, still severe" on={f.bleed} onChange={(v) => set({ bleed: v })} />
      </div>
      <div className="mt-4 space-y-2"><Segmented label="Dead within 5 years in the old cohorts" value={ver} onChange={setVer} options={[{ v: '96', l: `1996: score ${a}` }, { v: '09', l: `2009: score ${b}` }]} /><Crowd title={`${dead} of 100 people with this score died within 5 years`} groups={[{ count: dead, label: `died within 5 years at score ${s >= 2 ? '2 or more' : s}`, hue: 350 }]} /><p className="text-xs text-muted-foreground">Those people had PAN, MPA, GPA or EGPA and were treated before today's drugs.</p></div>
      <div className="mt-3"><Verdict tone={sev ? 'stop' : 'ok'} title={sev ? 'Severe: hospital and two drugs' : 'Not severe: steroid plus an IL-5 blocker'}>{sev ? <ul className="list-disc pl-5"><li>High-dose steroid, often IV pulses for 3 days.</li><li>{f.heart ? 'Cyclophosphamide is favored because the heart is involved.' : 'Cyclophosphamide or rituximab. In REOVAS they did equally well: 60% and 64% in remission at 6 months.'}</li><li>Mepolizumab or benralizumab can come later, for the steroid and the asthma.</li>{f.nerve && a === 0 && <li>Both scores ignore the nerve. The organ decides: this is severe with a 1996 score of 0.</li>}</ul> : <ul className="list-disc pl-5"><li>Prednisone, then lower it step by step.</li><li>Mepolizumab 300 mg or benralizumab 30 mg under the skin every 4 weeks.</li><li>{f.protein ? 'Protein in the urine without a raised creatinine still needs a kidney doctor and maybe a biopsy.' : 'Echocardiogram even without symptoms, then urine and creatinine at every visit.'}</li></ul>}</Verdict></div>
    </Frame>
  );
}

/* ───────────── 3a. angiogram ───────────── */
function AngioFilm({ a, phase, show, title }: { a: Angio; phase: number; show: boolean; title: string }) {
  const ink = 'hsl(215 30% 14%)'; const lit = (o: number) => o <= phase;
  return (
    <svg viewBox="0 0 360 250" className="h-auto w-full rounded-xl" role="img" aria-label={title}>
      <title>{title}</title>
      <rect width={360} height={250} fill="hsl(210 14% 76%)" />
      {a.bed === 'kidney' ? <path d="M150,122C132,92 142,28 208,14C290,0 344,62 344,124C344,188 292,246 212,236C146,226 132,158 150,122Z" fill="hsl(210 14% 68%)" fillOpacity={phase > 2 ? 0.85 : 0.35} /> : <g fill="none" stroke="hsl(210 12% 68%)" strokeWidth={18} strokeOpacity={0.6} strokeLinecap="round"><path d="M40,190C40,60 60,30 110,26M320,190C320,60 300,30 250,26M60,226C140,252 240,252 300,226" /></g>}
      {a.limbs.map((l, i) => <path key={i} d={l.d} fill={ink} fillOpacity={lit(l.order) ? 0.92 : 0.05} />)}
      {a.sacs.map((s, i) => <circle key={`s${i}`} cx={round(s.x, 1)} cy={round(s.y, 1)} r={round(s.r, 1)} fill={ink} fillOpacity={phase >= 2 ? 0.95 : 0.05} />)}
      {show && <g fill="none" strokeWidth={2.2}>
        {a.sacs.map((s, i) => <circle key={`rs${i}`} cx={round(s.x, 1)} cy={round(s.y, 1)} r={round(s.r + 5, 1)} stroke="hsl(350 85% 45%)" />)}
        {a.tight.map(([x, y], i) => <rect key={`t${i}`} x={round(x - 7, 1)} y={round(y - 7, 1)} width={14} height={14} stroke="hsl(32 100% 42%)" />)}
        {a.dead.map(([x, y], i) => <path key={`d${i}`} d={`M${round(x - 6, 1)},${round(y - 6, 1)}l12,12m0,-12l-12,12`} stroke="hsl(262 80% 45%)" />)}
        {a.film === 'fmd' && <rect x={62} y={98} width={84} height={42} rx={8} stroke="hsl(200 95% 35%)" />}
        {a.film === 'athero' && <rect x={12} y={104} width={34} height={36} rx={8} stroke="hsl(200 95% 35%)" />}
      </g>}
    </svg>
  );
}
const FILM_WHY: Record<Film, string> = {
  pan: 'Small sacs, tight stretches and cut-off branches INSIDE the organ, with a smooth main artery and a high CRP. Check hepatitis B, and avoid a blind kidney biopsy: a sac can bleed.', fmd: 'The beads sit in the middle and far part of the MAIN artery, wider than the vessel itself, and the branches are clean. CRP is normal. Look at the carotids too. No steroid.',
  athero: 'One tight spot at the mouth of the main artery in an older smoker. Risk factors, not inflammation.', normal: 'Every branch tapers smoothly and fills to the edge. A normal catheter film makes PAN of this organ unlikely, not impossible.',
};
function BeadAngiogram() {
  const q = useQuiz<Film>(1); const [mode, setMode] = useState<'quiz' | 'look'>('quiz'); const [film, setFilm] = useState<Film>('pan'); const [bed, setBed] = useState<'kidney' | 'gut'>('kidney'); const [see, setSee] = useState(true); const c = useClock({ rate: 1, max: 4 }); const [manual, setManual] = useState(3); const [seed, setSeed] = useState(4);
  const canGut = film === 'pan' || film === 'normal';
  const quiz = useMemo(() => angiogram(q.seed), [q.seed]); const free = useMemo(() => angiogram(seed, film, canGut ? bed : 'kidney'), [seed, film, bed, canGut]);
  const a = mode === 'quiz' ? quiz : free; const phase = c.running ? Math.min(3, Math.floor(c.t)) : manual; const open = mode === 'quiz' ? q.guess !== null : see;
  return (
    <Frame id="bead-angiogram" title="Read the angiogram" sub="Every film is new. Dye is dark. Look at the main artery first, then at the small branches inside the organ." src={['vb-fmd', 'vb-acrpan', 'vb-pan348']}>
      <Segmented value={mode} onChange={setMode} options={[{ v: 'quiz', l: 'Unknown films' }, { v: 'look', l: 'Compare the four' }]} />
      {mode === 'quiz' && <p className="mt-3 text-sm"><strong>{a.who}.</strong> CRP {a.crp} mg/L. {a.bed === 'kidney' ? 'Kidney artery.' : 'Artery to the small bowel.'}</p>}
      {mode === 'look' && <div className="mt-3 flex flex-wrap gap-1.5">{(Object.keys(FILM_NAME) as Film[]).map((k) => <Chip key={k} on={film === k} onClick={() => setFilm(k)}>{FILM_NAME[k]}</Chip>)}{canGut && <Chip on={bed === 'gut'} onClick={() => setBed((b) => (b === 'gut' ? 'kidney' : 'gut'))}>Bowel artery</Chip>}</div>}
      <div className="mt-3"><AngioFilm a={a} phase={phase} show={open} title={open ? `Angiogram of the ${a.bed}: ${FILM_NAME[a.film]}` : `Unknown angiogram of the ${a.bed}`} /></div>
      {open && <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs">{a.film === 'pan' ? <><span>Red circle: aneurysm ({a.sacs.length})</span><span>Orange square: narrowing ({a.tight.length})</span><span>Purple cross: closed ({a.dead.length})</span></> : a.film === 'fmd' ? <span>Blue box: beads on the main artery</span> : a.film === 'athero' ? <span>Blue box: narrow mouth of the artery</span> : <span>Nothing to mark</span>}</div>}
      <div className="mt-3 space-y-3">
        <div className="flex flex-wrap items-end gap-3"><Button variant="outline" onClick={() => { if (c.running) { setManual(phase); c.reset(); } else { setManual(3); c.setT(0); c.setRunning(true); } }}>{c.running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />} {c.running ? 'Pause' : 'Inject dye'}</Button><div className="min-w-[160px] flex-1"><Slider label="Dye has reached branch order" value={phase} min={0} max={3} onChange={(v) => { c.reset(); setManual(v); }} /></div></div>
        {mode === 'quiz' ? <>
          <Guess q={q} right={a.film} ask="Your reading" options={(Object.keys(FILM_NAME) as Film[]).map((v) => ({ v, l: FILM_NAME[v] }))} />
          {q.guess && <><Verdict tone={q.guess === a.film ? 'ok' : 'warn'} title={FILM_NAME[a.film]}>{FILM_WHY[a.film]}</Verdict><Next onClick={() => { q.next(); setManual(3); }}>Next film</Next></>}
        </> : <><Verdict tone="info" title={FILM_NAME[film]}>{FILM_WHY[film]}</Verdict><div className="flex flex-wrap gap-2"><Next onClick={() => setSeed((s) => s + 1)}>Another one</Next><Button variant="outline" onClick={() => setSee((s) => !s)}>{see ? 'Hide the marks' : 'Show the marks'}</Button></div></>}
      </div>
    </Frame>
  );
}

/* ───────────── 3b. nerve map ───────────── */
type Side = 'r' | 'l';
/** Zones of skin per nerve: two hands (palm toward you) and two feet (top, and sole beside it). The person's right is on the left. */
function NerveFigure({ on, onPick, truth }: { on: string[]; onPick: (id: string) => void; truth?: string[] }) {
  const HUE: Record<NerveId, number> = { median: 350, ulnar: 212, radial: 32, peroneal: 150, tibial: 262, sural: 46 };
  const zone = (n: NerveId, s: Side, shape: ReactNode) => { const id = `${n}-${s}`; const sel = on.includes(id); const hit = truth?.includes(id); return (
    <g key={id} role="button" tabIndex={0} aria-pressed={sel} aria-label={`${NERVES[n].name}, ${s === 'r' ? 'right' : 'left'}${hit ? ', affected' : ''}`} className="cursor-pointer outline-none focus-visible:opacity-60" fill={sel || hit ? `hsl(${HUE[n]} 70% 52%)` : `hsl(${HUE[n]} 45% 82%)`} stroke={hit ? 'hsl(350 90% 40%)' : sel ? 'hsl(var(--primary))' : `hsl(${HUE[n]} 40% 55%)`} strokeWidth={hit ? 3 : sel ? 2.4 : 0.8} onClick={() => onPick(id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick(id); } }}>{shape}</g>
  ); };
  const hand = (s: Side) => <g transform={s === 'r' ? 'translate(50 26)' : 'translate(310 26) scale(-1 1)'}>
    {zone('radial', s, <rect x={16} y={72} width={14} height={34} rx={5} />)}
    {zone('ulnar', s, <><rect x={-32} y={20} width={11} height={34} rx={5} /><rect x={-19} y={8} width={6} height={42} rx={3} /><path d="M-32,50H-13V92H-22Q-32,80 -32,50Z" /></>)}
    {zone('median', s, <><rect x={-13} y={8} width={6} height={42} rx={3} /><rect x={-5} y={2} width={11} height={48} rx={5} /><rect x={8} y={8} width={11} height={44} rx={5} /><path d="M-13,50H20V70H14V92H-13Z" /><rect x={20} y={36} width={11} height={36} rx={5} transform="rotate(28 25 70)" /></>)}
  </g>;
  const foot = (s: Side) => <g transform={s === 'r' ? 'translate(118 150)' : 'translate(242 150) scale(-1 1)'}>
    {zone('peroneal', s, <><rect x={-13} y={-34} width={26} height={34} rx={5} /><path d="M-10,0H14V52Q14,60 6,60H-10Z" />{[[9, 63, 5.5], [1, 65, 3.6], [-6, 64, 3.2]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} />)}</>)}
    {zone('sural', s, <path d="M-19,2H-10V64Q-19,60 -19,46Z" />)}
    {zone('tibial', s, <path d="M-52,6Q-52,-6 -42,-6Q-33,-6 -33,6L-30,46Q-30,64 -42,64Q-54,64 -54,46Z" />)}
  </g>;
  return (
    <svg viewBox="0 0 360 236" className="h-auto w-full" role="group" aria-label="Skin zones of six nerves on each side">
      <title>{`Skin zones of six nerves on each side${truth ? `, ${truth.length} affected` : ''}`}</title>
      <g fill="currentColor" fillOpacity={0.1}><circle cx={180} cy={26} r={15} /><rect x={155} y={44} width={50} height={66} rx={14} /><rect x={102} y={56} width={52} height={11} rx={5} transform="rotate(-6 154 60)" /><rect x={206} y={56} width={52} height={11} rx={5} transform="rotate(6 206 60)" /><rect x={158} y={106} width={16} height={36} rx={7} /><rect x={186} y={106} width={16} height={36} rx={7} /></g>
      {hand('r')}{hand('l')}{foot('r')}{foot('l')}
      <g fontSize={10.5} fill="currentColor" className="text-muted-foreground"><text x={6} y={13}>right hand, palm</text><text x={354} y={13} textAnchor="end">left hand, palm</text><text x={74} y={231} textAnchor="middle">sole</text><text x={120} y={231} textAnchor="middle">top</text><text x={286} y={231} textAnchor="middle">sole</text><text x={240} y={231} textAnchor="middle">top</text></g>
    </svg>
  );
}
function NerveMap() {
  const q = useQuiz<NervePat>(1); const c = useMemo(() => nerveCase(q.seed), [q.seed]); const [on, setOn] = useState<string[]>([]); const [last, setLast] = useState<NerveId>('peroneal');
  const pick = (id: string) => { setLast(id.split('-')[0] as NerveId); if (!q.guess) setOn((o) => (o.includes(id) ? o.filter((x) => x !== id) : [...o, id])); };
  const got = c.hits.filter((h) => on.includes(h)).length;
  return (
    <Frame id="nerve-map" title="One nerve, then another" sub="Read the story, tap the skin zones of the nerves that failed, then name the pattern." src={['vb-acrpan', 'vb-pan348', 'vb-egpa383']}>
      <p className="rounded-xl border p-3 text-sm">{c.story}</p>
      <div className="mt-2"><NerveFigure on={on} onPick={pick} truth={q.guess ? c.hits : undefined} /></div>
      <p className="mt-1 text-sm" aria-live="polite"><strong>{NERVES[last].name}:</strong> {NERVES[last].weak}; numb: {NERVES[last].numb}.</p>
      <div className="mt-3"><Guess q={q} right={c.pat} ask="The pattern" options={(Object.keys(PAT_NAME) as NervePat[]).map((v) => ({ v, l: PAT_NAME[v] }))} /></div>
      {q.guess && <div className="mt-3 space-y-3"><Verdict tone={q.guess === c.pat ? 'ok' : 'warn'} title={PAT_NAME[c.pat]}><p>{c.why}</p><p className="mt-1">{c.pat === 'root' ? 'The marked zone is where the foot drop would point. It misleads here.' : `Zones: you marked ${got} of ${c.hits.length}. The affected ones have a red edge.`}</p>{c.pat === 'multi' && <p className="mt-1"><strong>Next:</strong> nerve tests to choose a site, biopsy of nerve plus muscle, ANCA, hepatitis B and C, cryoglobulins, eosinophils. Start steroids within days: a dead axon grows back slowly.</p>}</Verdict><Next onClick={() => { q.next(); setOn([]); }} /></div>}
    </Frame>
  );
}

/* ───────────── 3c. PAN plan ───────────── */
function PanPlan() {
  const [p, setP] = useState<PanIn>({ hbv: false, ada2: false, organ: true, skin: false, strep: false }); const set = (x: Partial<PanIn>) => setP((v) => ({ ...v, ...x })); const o = panPlan(p); const [mo, setMo] = useState(6);
  const X = (m: number) => 10 + (clamp(m, 0, 24) / 24) * 336; const H = 26 + o.bars.length * 38;
  const now = o.bars.filter((b) => mo >= b.from && (mo < b.to || b.open));
  return (
    <Frame id="pan-plan" title="Which PAN, which plan" sub="The cause comes before the drug. Answer four questions and see two years of treatment. The lengths are typical ones, drawn from the guideline and the cohorts." src={['vb-acrpan', 'vb-hbvpan', 'vb-dada23', 'vb-medkids', 'vb-mypan']}>
      <Presets label="Patients:" onPick={setP} items={[{ l: 'Man, 52, gut pain', v: { hbv: false, ada2: false, organ: true, skin: false, strep: false } }, { l: 'Hepatitis B, 38', v: { hbv: true, ada2: false, organ: true, skin: false, strep: false } }, { l: 'Girl, 5, stroke and livedo', v: { hbv: false, ada2: true, organ: true, skin: true, strep: false } }, { l: 'Boy, 9, nodules after strep', v: { hbv: false, ada2: false, organ: false, skin: true, strep: true } }]} />
      <div className="grid gap-2 sm:grid-cols-2">
        <Toggle label="ADA2 activity near zero" hint="child, family, early stroke or livedo: test" on={p.ada2} onChange={(v) => set({ ada2: v })} /><Toggle label="Hepatitis B surface antigen positive" on={p.hbv} onChange={(v) => set({ hbv: v })} />
        <Toggle label="Organ or limb at risk" hint="gut, kidney, heart, brain, nerve" on={p.organ} onChange={(v) => set({ organ: v })} /><Toggle label="Skin disease" hint="nodules, livedo, ulcers" on={p.skin} onChange={(v) => set({ skin: v })} />
        <Toggle label="Recent strep infection" on={p.strep} onChange={(v) => set({ strep: v })} />
      </div>
      <p className="mt-4 font-semibold" aria-live="polite">{o.title}</p>
      <svg viewBox={`0 0 360 ${H}`} className="mt-1 h-auto w-full" role="img" aria-label="Treatment over 24 months">
        <title>{`Treatment over 24 months: ${o.bars.map((b) => b.name).join(', ')}`}</title>
        {[0, 6, 12, 18, 24].map((m) => <g key={m}><line x1={X(m)} x2={X(m)} y1={4} y2={H - 18} stroke="currentColor" strokeOpacity={0.16} /><text x={X(m)} y={H - 5} textAnchor={m === 0 ? 'start' : m === 24 ? 'end' : 'middle'} fontSize={10.5} fill="currentColor" className="text-muted-foreground">{m === 0 ? 'month 0' : m}</text></g>)}
        {o.bars.map((b, i) => <g key={b.name}><text x={Math.min(X(b.from) + 2, 190)} y={16 + i * 38} fontSize={11.5} fill="currentColor">{b.name}</text><rect x={X(b.from)} y={20 + i * 38} width={Math.max(5, X(b.to) - X(b.from) - (b.open ? 8 : 0))} height={13} rx={4} fill={`hsl(${b.hue} 65% 52%)`} />{b.open && <path d={`M${X(b.to) - 10},${20 + i * 38}l10,6.5l-10,6.5Z`} fill={`hsl(${b.hue} 65% 52%)`} />}</g>)}
        <line x1={X(mo)} x2={X(mo)} y1={2} y2={H - 18} stroke="currentColor" strokeWidth={1.6} />
      </svg>
      <Slider label="Month" value={mo} min={0} max={24} onChange={setMo} hint={now.length ? `Now: ${now.map((b) => b.name.toLowerCase()).join(', ')}` : 'Now: no drug, only follow-up'} />
      <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">{o.say.map((x) => <li key={x}>{x}</li>)}</ul>
      <div className="mt-3"><Verdict tone="stop" title="What to avoid here">{o.avoid}</Verdict></div>
      {p.ada2 && p.hbv && <p className="mt-2 text-sm">Both found: TNF blockers can wake hepatitis B, so the liver team starts an antiviral first.</p>}
    </Frame>
  );
}


/* ───────────── 4a. ICBD wheel ───────────── */
function IcbdPoints() {
  const [on, setOn] = useState<IcbdKey[]>(['mouth', 'eye']); const flip = (k: IcbdKey) => setOn((o) => (o.includes(k) ? o.filter((x) => x !== k) : [...o, k])); const s = icbd(on); const ok = s >= 4; const has = (k: IcbdKey) => on.includes(k);
  const P = (r: number, a: number) => `${round(180 + Math.sin(a) * r, 1)},${round(116 - Math.cos(a) * r, 1)}`; let at = 0;
  const arcs = ICBD.map((i) => { const a = at * 0.2 * Math.PI + 0.02; at += i.pts; const b = at * 0.2 * Math.PI - 0.02; return { ...i, a, b, m: (a + b) / 2 }; });
  return (
    <Frame id="icbd-points" title="The Behcet wheel" sub="Tap the parts of the body that have been hit, ever, not only today. The wide slices count 2 points, the narrow ones 1." src={['vb-icbd', 'vb-bdrev', 'vb-rnow', 'vb-pedbd']}>
      <Presets label="Patients:" onPick={setOn} items={[{ l: 'Red eye, 27', v: ['mouth', 'eye', 'skin'] }, { l: 'Coughs blood, 31', v: ['mouth', 'genital', 'vessel', 'skin'] }, { l: 'Ulcers only, 19', v: ['mouth'] }, { l: 'Girl, 11', v: ['mouth', 'skin'] }]} />
      <svg viewBox="0 0 360 234" className="h-auto w-full" role="group" aria-label="Wheel of seven features">
        <title>{`Behcet points: ${s} of 10, 4 needed`}</title>
        {arcs.map((i) => { const sel = has(i.k); const [lx, ly] = P(100, i.m).split(',').map(Number); const side = Math.sin(i.m); return (
          <g key={i.k} role="button" tabIndex={0} aria-pressed={sel} aria-label={`${i.l}, ${i.pts} ${i.pts === 1 ? 'point' : 'points'}`} className="cursor-pointer outline-none focus-visible:opacity-60" onClick={() => flip(i.k)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(i.k); } }}>
            <path d={`M${P(46, i.a)}L${P(86, i.a)}A86,86 0 0 1 ${P(86, i.b)}L${P(46, i.b)}A46,46 0 0 0 ${P(46, i.a)}Z`} fill={`hsl(${i.hue} 65% 52%)`} fillOpacity={sel ? 1 : 0.22} stroke="currentColor" strokeOpacity={sel ? 0.8 : 0.2} />
            <text x={lx} y={ly + 3} textAnchor={Math.abs(side) < 0.2 ? 'middle' : side > 0 ? 'start' : 'end'} fontSize={11.5} fontWeight={sel ? 700 : 400} fill="currentColor">{sel ? '✓ ' : ''}{i.l}</text>
          </g>
        ); })}
        <text x={180} y={120} textAnchor="middle" fontSize={34} fontWeight={800} fill={ok ? wordTone('hsl(350 72% 50%)') : 'currentColor'}>{s}</text><text x={180} y={138} textAnchor="middle" fontSize={11} fill="currentColor">4 or more</text>
      </svg>
      <ul className="mt-1 grid gap-x-4 text-xs text-muted-foreground sm:grid-cols-2">{ICBD.map((i) => <li key={i.k}><strong>{i.l} ({i.pts}):</strong> {i.d}</li>)}</ul>
      <div className="mt-3 space-y-2">
        <Verdict tone={ok ? 'warn' : 'info'} title={ok ? `${s} points: classifies as Behcet` : `${s} ${s === 1 ? 'point' : 'points'}: below the line`}>{ok ? 'In the study the rule caught 95 of 100 people with Behcet and passed 91 of 100 without it. Crohn disease can score the same, so ask about diarrhea and weight.' : 'Signs collect over years, above all in children: the same rule catches only 79 of 100 of them. Write each new sign down and count again.'}</Verdict>
        {has('eye') && <Verdict tone="stop" title="Eye: today">An ophthalmologist the same day, even if the pain is mild. Retinal vasculitis takes sight without pain.</Verdict>}
        {has('vessel') && <Verdict tone="stop" title="Vessel: look at the lung arteries first">CT angiography before any anticoagulant. With an aneurysm, thinning the blood can kill. The clot itself is treated with steroid plus an immunosuppressant.</Verdict>}
        {has('brain') && <Verdict tone="stop" title="Brain: admit">MRI with vein images. High-dose steroid plus infliximab for brain stem disease. Avoid ciclosporin.</Verdict>}
      </div>
    </Frame>
  );
}

/* ───────────── 4b. mouth ulcers ───────────── */
/** A closed, slightly irregular outline around 0,0. */
const blob = (seed: number, r: number, asp = 1, rough = 0.12) => { const R = rng(seed * 3 + 11); const n = 14; const p = Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; const q = r * (1 + (R() - 0.5) * 2 * rough); return [Math.cos(a) * q * Math.sqrt(asp), (Math.sin(a) * q) / Math.sqrt(asp)]; }); const f = (v: number) => v.toFixed(1); let d = `M${f((p[0][0] + p[n - 1][0]) / 2)},${f((p[0][1] + p[n - 1][1]) / 2)}`; for (let i = 0; i < n; i++) { const b = p[(i + 1) % n]; d += `Q${f(p[i][0])},${f(p[i][1])} ${f((p[i][0] + b[0]) / 2)},${f((p[i][1] + b[1]) / 2)}`; } return `${d}Z`; };
const ULCER_NEXT: Record<Ulcer, string> = {
  behcet: 'Ask every person with recurring mouth ulcers about genital ulcers, eyes, skin and clots.', aphthae: 'Topical steroid for each one. Check blood count, ferritin, B12, folate and celiac antibodies if they come often. In a young child with clockwork fevers think of PFAPA.',
  herpes: 'Swab if unsure. Keep the child drinking. Antiviral early in a severe first attack.', lupus: 'ANA, blood count, complement, urine protein and creatinine.', crohn: 'Blood count, ferritin, stool calprotectin, growth chart, then endoscopy.',
};
function UlcerSorter() {
  const q = useQuiz<Ulcer>(1); const c = useMemo(() => ulcerCase(q.seed), [q.seed]); const [n, setN] = useState(1); const shown = q.guess ? c.clues.length : Math.min(n, c.clues.length);
  return (
    <Frame id="ulcer-sorter" title="Whose ulcer is this?" sub="Look first, then uncover the history line by line. Fewer clues used, better doctor." src={['vb-icbd', 'vb-bdrev', 'vb-iran', 'vb-ha20']}>
      <svg viewBox="0 0 360 180" className="h-auto w-full rounded-xl" role="img" aria-label="Patch of mouth lining with ulcers">
        <title>{`Mouth lining, ${c.place}: ${c.spots.length} ${c.spots.length === 1 ? 'sore' : 'sores'}`}</title>
        <rect width={360} height={180} fill="hsl(352 58% 74%)" /><path d="M0,24Q90,8 180,22T360,18V0H0Z" fill="hsl(352 50% 66%)" /><path d="M0,160Q90,172 180,160T360,164V180H0Z" fill="hsl(352 50% 66%)" />
        <g stroke="hsl(352 60% 62%)" strokeWidth={1} fill="none"><path d="M20,60q30,-12 60,4t70,-6M210,140q40,10 60,-6t70,8M40,130q20,8 50,-2" /></g>
        {c.spots.map((s) => <g key={s.seed} transform={`translate(${round(s.x, 1)} ${round(s.y, 1)})`}>
          <path d={blob(s.seed, s.r * 1.38, s.asp)} fill="hsl(356 72% 52%)" fillOpacity={c.dx === 'lupus' ? 0.35 : 0.75} /><path d={blob(s.seed, s.r, s.asp)} fill={s.deep > 0.7 ? 'hsl(46 45% 74%)' : c.dx === 'lupus' ? 'hsl(354 60% 60%)' : 'hsl(48 60% 84%)'} stroke="hsl(350 55% 38%)" strokeWidth={0.6 + s.deep * 2.2} />
          {s.deep > 0.7 && <path d={blob(s.seed + 5, s.r * 0.55, s.asp)} fill="hsl(40 30% 62%)" />}
        </g>)}
      </svg>
      <p className="mt-2 text-sm"><strong>{c.who}.</strong> {c.place[0].toUpperCase()}{c.place.slice(1)}. {c.spots.length} {c.spots.length === 1 ? 'sore' : 'sores'}.</p>
      <ul className="mt-1 list-disc pl-5 text-sm" aria-live="polite">{c.clues.slice(0, shown).map((x) => <li key={x}>{x}</li>)}</ul>
      {!q.guess && shown < c.clues.length && <Button variant="outline" className="mt-2" onClick={() => setN((v) => v + 1)}>Ask one more question</Button>}
      <div className="mt-3"><Guess q={q} right={c.dx} ask="Most likely" options={(Object.keys(ULCER_NAME) as Ulcer[]).map((v) => ({ v, l: ULCER_NAME[v] }))} /></div>
      {q.guess && <div className="mt-3 space-y-3"><Verdict tone={q.guess === c.dx ? 'ok' : 'warn'} title={`${ULCER_NAME[c.dx]}${q.guess === c.dx ? `, with ${Math.min(n, c.clues.length)} of ${c.clues.length} clues` : ''}`}><p>{c.why}</p><p className="mt-1"><strong>Next: </strong>{ULCER_NEXT[c.dx]}</p></Verdict><Next onClick={() => { q.next(); setN(1); }} /></div>}
    </Frame>
  );
}

/* ───────────── 4c. cryoglobulin tube ───────────── */
const TUBE: Record<Tube, { name: string; cap: string; note: string }> = { warm: { name: 'Plain, prewarmed', cap: 'hsl(356 70% 48%)', note: 'Right tube: no gel, no anticoagulant.' }, gel: { name: 'Gel tube', cap: 'hsl(46 90% 52%)', note: 'The gel can hold the protein back.' }, purple: { name: 'EDTA tube', cap: 'hsl(280 50% 48%)', note: 'Plasma, not serum: fibrinogen can also fall out in the cold and mislead.' } };
const CRYO_NAME = { 1: 'Type I', 2: 'Type II', 3: 'Type III' } as const;
function CryoTube() {
  const [seed, setSeed] = useState(4); const c = useMemo(() => cryoCase(seed), [seed]); const [tube, setTube] = useState<Tube>('gel'); const [temp, setTemp] = useState(22); const clock = useClock({ rate: 1.4, max: 7 }); const [days, setDays] = useState(2); const [warm, setWarm] = useState(false); const [guess, setGuess] = useState<'1' | '2' | '3' | null>(null); const [score, setScore] = useState([0, 0]);
  const d = clock.running || clock.t > 0 ? round(clock.t, 1) : days; const k = kept(temp, tube); const now = warm ? 0 : cryocrit(c.truth, { tube, temp, days: d }); const week = cryocrit(c.truth, { tube, temp, days: 7 }); const seen = now >= 0.5;
  const flakes = useMemo(() => { const R = rng(seed + 60); return Array.from({ length: 60 }, () => ({ x: 236 + R() * 40, y: 84 + R() * 92, r: 1.2 + R() * 2.2 })); }, [seed]); const inClot = useMemo(() => { const R = rng(seed + 61); return Array.from({ length: 34 }, () => ({ x: 66 + R() * 36, y: 128 + R() * 56 })); }, [seed]);
  const layer = clamp(now * 2.6, 0, 60); const nF = Math.min(60, Math.round(clamp(now / 8, 0, 1) * 55 + (now >= 0.5 ? 5 : 0)));
  const fresh = () => { setGuess(null); setWarm(false); clock.reset(); setDays(2); setSeed((s) => s + 1); };
  const say = (g: '1' | '2' | '3') => { if (guess) return; setGuess(g); setScore(([a, b]) => [a + (Number(g) === c.type ? 1 : 0), b + 1]); };
  const band = (x: number, l: string, smear: boolean, sharp: boolean) => <g key={l}><rect x={x} y={6} width={62} height={70} rx={5} fill="currentColor" fillOpacity={0.08} />{smear && <rect x={x + 8} y={22} width={46} height={42} rx={16} fill="hsl(262 45% 45%)" fillOpacity={0.32} />}{sharp && <rect x={x + 8} y={40} width={46} height={5} rx={2} fill="hsl(262 60% 45%)" />}<text x={x + 31} y={92} textAnchor="middle" fontSize={11} fill="currentColor">{l}</text></g>;
  return (
    <Frame id="cryo-tube" title="Do not let it get cold" sub="Collect the blood, carry it to the lab, keep the serum at 4 C for a week. A cold trip hides the disease. The loss curve is a teaching model." src={['vb-cryotest', 'vb-cryoc4', 'vb-cryorev']}>
      <div className="rounded-xl border p-3 text-sm"><p className="font-medium">{c.who}. C4 {c.c4} mg/dL{c.c4 < 10 ? ' (low)' : ''}, rheumatoid factor {c.rf}.</p><p>{c.clues.join('; ')}.</p></div>
      <svg viewBox="0 0 360 216" className="mt-3 h-auto w-full" role="img" aria-label="Blood tube on the trip and serum tube in the cold">
        <title>{`Trip at ${temp} C keeps ${Math.round(k * 100)}% of the cryoglobulin; day ${d} at 4 C the cryocrit is ${now.toFixed(1)}%`}</title>
        <g fontSize={11} fill="currentColor"><text x={84} y={12} textAnchor="middle" fontWeight={700}>1. The trip</text><text x={256} y={12} textAnchor="middle" fontWeight={700}>2. Serum, {warm ? 'back at 37 C' : `4 C, day ${d}`}</text></g>
        <rect x={56} y={22} width={56} height={18} rx={4} fill={TUBE[tube].cap} /><path d="M61,40V166A23,23 0 0 0 107,166V40Z" fill="hsl(48 80% 78%)" fillOpacity={0.8} stroke="currentColor" strokeOpacity={0.5} strokeWidth={1.5} /><path d="M62,122H106V166A22,22 0 0 1 62,166Z" fill="hsl(356 62% 40%)" />
        {tube === 'gel' && <rect x={62} y={114} width={44} height={10} fill="hsl(200 25% 72%)" />}
        {inClot.slice(0, Math.round((1 - k) * 34)).map((p, i) => <circle key={i} cx={round(p.x, 1)} cy={round(Math.min(p.y, 178), 1)} r={2} fill="hsl(200 80% 88%)" />)}
        <rect x={20} y={40} width={12} height={132} rx={6} fill="currentColor" fillOpacity={0.12} /><rect x={20} y={172 - (temp / 40) * 128} width={12} height={(temp / 40) * 128 + 2} rx={6} fill={temp >= 35 ? 'hsl(150 60% 42%)' : temp >= 25 ? 'hsl(38 90% 50%)' : 'hsl(205 80% 52%)'} /><circle cx={26} cy={178} r={10} fill={temp >= 35 ? 'hsl(150 60% 42%)' : temp >= 25 ? 'hsl(38 90% 50%)' : 'hsl(205 80% 52%)'} />
        <text x={84} y={207} textAnchor="middle" fontSize={11} fill="currentColor">{temp} C: {Math.round((1 - k) * 100)}% lost in the clot</text>
        <path d="M138,104h36m-9,-7l9,7l-9,7" fill="none" stroke="currentColor" strokeWidth={2} strokeOpacity={0.6} />
        <path d="M230,30V166A26,26 0 0 0 282,166V30" fill="none" stroke="currentColor" strokeOpacity={0.5} strokeWidth={1.5} /><path d="M231,56H281V166A25,25 0 0 1 231,166Z" fill="hsl(48 80% 78%)" fillOpacity={0.85} />
        {nF > 0 && <rect x={231} y={56} width={50} height={110} fill="hsl(200 30% 96%)" fillOpacity={round(clamp(now / 12, 0.08, 0.5), 2)} />}
        {flakes.slice(0, nF).map((p, i) => <circle key={i} cx={round(p.x, 1)} cy={round(p.y, 1)} r={round(p.r, 1)} fill="hsl(200 40% 99%)" stroke="hsl(205 25% 60%)" strokeWidth={0.5} />)}
        {layer > 1 && <path d={`M${231 + Math.max(0, 25 - Math.sqrt(Math.max(0, 625 - Math.max(0, 25 - layer) ** 2)))},${round(191 - layer, 1)}H${281 - Math.max(0, 25 - Math.sqrt(Math.max(0, 625 - Math.max(0, 25 - layer) ** 2)))}V${Math.max(166, round(191 - layer, 1))}A25,25 0 0 1 ${231 + Math.max(0, 25 - Math.sqrt(Math.max(0, 625 - Math.max(0, 25 - layer) ** 2)))},${Math.max(166, round(191 - layer, 1))}Z`} fill="hsl(200 35% 92%)" stroke="hsl(205 25% 60%)" />}
        <text x={256} y={207} textAnchor="middle" fontSize={11} fill="currentColor">{seen ? `cryocrit ${now.toFixed(1)}%` : 'clear: nothing seen'}</text>
      </svg>
      <div className="mt-2 space-y-3">
        <Segmented label="Tube" value={tube} onChange={setTube} options={(Object.keys(TUBE) as Tube[]).map((v) => ({ v, l: TUBE[v].name }))} /><p className="text-xs text-muted-foreground">{TUBE[tube].note}</p>
        <Slider label="Temperature until it is spun" value={temp} min={4} max={37} unit=" C" onChange={setTemp} />
        <Slider label="Days at 4 C" value={round(d, 0)} min={0} max={7} onChange={(v) => { clock.reset(); setDays(v); setWarm(false); }} hint={`${Math.round(fallen(d) * 100)}% of what is left has fallen out`} />
        <div className="flex flex-wrap gap-2"><Button variant="outline" onClick={() => { setWarm(false); if (clock.t >= 7) clock.setT(0); clock.setRunning(!clock.running); }}>{clock.running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />} {clock.running ? 'Pause' : 'Run the week'}</Button><Button variant="outline" onClick={() => { clock.setRunning(false); setWarm((w) => !w); }}>{warm ? 'Back to 4 C' : 'Warm it to 37 C'}</Button></div>
        {warm && <p className="text-sm">The cloud is gone and returns in the cold. That proves a cryoglobulin.</p>}
        <Verdict tone={week >= c.truth * 0.8 ? 'ok' : week >= 0.5 ? 'warn' : 'stop'} title={week < 0.5 ? 'The lab will report: negative' : week >= c.truth * 0.8 ? 'A fair test' : 'The lab will report too little'}>{week < 0.5 ? `False. ${c.c4 < 10 ? 'The low C4 should make you repeat it, warm.' : 'The black fingertips should make you repeat it, warm.'}` : week >= c.truth * 0.8 ? 'Plain tube, 37 C to the centrifuge, 7 days at 4 C.' : `The true cryocrit is ${c.truth}%; this sample can show ${week.toFixed(1)}% at day 7.`}</Verdict>
      </div>
      <div className="mt-4 space-y-3 border-t pt-3">
        <p className="text-sm font-semibold">Typing the precipitate</p>
        {week < 0.5 ? <p className="text-sm text-muted-foreground">Nothing to type. Carry the sample warmer first.</p> : <>
          <svg viewBox="0 0 360 98" className="h-auto w-full" role="img" aria-label="Immunofixation of the precipitate"><title>Immunofixation: a sharp line is one clone, a smear is many</title>{c.type === 1 ? [band(80, 'IgG', false, seed % 8 >= 4), band(214, 'IgM', false, seed % 8 < 4)] : [band(80, 'IgG', true, false), band(214, 'IgM', c.type === 3, c.type === 2)]}</svg>
          <div className="flex items-baseline justify-between text-sm"><span className="font-medium">Which type?</span><span className="text-xs text-muted-foreground" aria-live="polite">{score[0]} of {score[1]} right</span></div>
          <div className="flex flex-wrap gap-1.5">{(['1', '2', '3'] as const).map((v) => <Chip key={v} on={guess === v} disabled={!!guess} tone={guess ? (Number(v) === c.type ? 'right' : v === guess ? 'wrong' : undefined) : undefined} onClick={() => say(v)}>{CRYO_NAME[Number(v) as 1 | 2 | 3]}</Chip>)}</div>
          {guess && <><Verdict tone={Number(guess) === c.type ? 'ok' : 'warn'} title={CRYO_NAME[c.type]}>{c.why}</Verdict><Next onClick={fresh} /></>}
        </>}
      </div>
    </Frame>
  );
}

/* ───────────── 4d. age of the purpura ───────────── */
const SKIN: Record<'a' | 'b' | 'c', { l: string; base: string; k: number }> = { a: { l: 'Light', base: 'hsl(26 55% 82%)', k: 1 }, b: { l: 'Brown', base: 'hsl(25 42% 58%)', k: 0.8 }, c: { l: 'Dark', base: 'hsl(20 40% 30%)', k: 0.5 } };
const hueAt = (h: number, k: number) => { const x = clamp(h, 0, 240); const st: [number, number, number, number, number][] = [[0, 356, 78, 50, 0.95], [30, 340, 65, 40, 0.95], [90, 300, 40, 36, 0.85], [150, 24, 55, 38, 0.6], [240, 42, 55, 55, 0.4]]; const i = Math.max(1, st.findIndex((s) => s[0] >= x)); const p = st[i - 1], q = st[i]; const u = (x - p[0]) / Math.max(1, q[0] - p[0]); const m = (a: number, b: number) => a + (b - a) * u; const dh = ((q[1] - p[1] + 540) % 360) - 180; return { fill: `hsl(${Math.round((p[1] + dh * u + 360) % 360)} ${Math.round(m(p[2], q[2]))}% ${Math.round(m(p[3], q[3]) * (0.55 + 0.45 * k))}%)`, op: round(m(p[4], q[4]), 2) }; };
function Lesion({ r, sd: n, hours, k }: { r: number; sd: number; hours: number; k: number }) { const c = hueAt(hours, k); return <><path d={blob(n, r, 1.1, 0.16)} fill={c.fill} fillOpacity={c.op} />{hours < 110 && <path d={blob(n, r * 0.62, 1.1, 0.16)} fill={c.fill} fillOpacity={0.8} transform="translate(-1 -1.5)" stroke="hsl(0 0% 100%)" strokeOpacity={0.35} strokeWidth={0.9} />}{rngDots(n, r).map(([x, y], i) => <circle key={i} cx={x} cy={y} r={1.3} fill={c.fill} fillOpacity={c.op} />)}</>; }
function PurpuraAge() {
  const [seed, setSeed] = useState(1); const spots = useMemo(() => crop(seed), [seed]); const [skin, setSkin] = useState<'a' | 'b' | 'c'>('b'); const [v, setV] = useState<number | null>(null); const [d, setD] = useState<number | null>(null); const [ask, setAsk] = useState(false); const [h, setH] = useState(36);
  const need = v === null ? 'v' : d === null ? 'd' : null; const tap = (id: number) => { if (need === 'v') setV(id); else if (need === 'd') setD(id); }; const S = SKIN[skin];
  const sv = v === null ? null : vesselYield(spots[v].h), sd = d === null ? null : depositYield(spots[d].h); const bv = [...spots].sort((a, b) => vesselYield(b.h) - vesselYield(a.h))[0], bd = [...spots].sort((a, b) => depositYield(b.h) - depositYield(a.h))[0]; const good = v === bv.id && d === bd.id;
  return (
    <Frame id="purpura-age" title="Which spot do you biopsy?" sub="Five spots on one shin, all from the same illness. Choose one for the vessel wall and one for immunofluorescence." src={['vb-lcv']}>
      <Segmented label="Skin" value={skin} onChange={setSkin} options={(['a', 'b', 'c'] as const).map((k) => ({ v: k, l: SKIN[k].l }))} />
      <svg viewBox="0 0 370 170" className="mt-3 h-auto w-full rounded-xl" role="group" aria-label="Shin with five purpuric spots">
        <title>{`Shin with five purpuric spots of different age on ${S.l.toLowerCase()} skin`}</title>
        <rect width={370} height={170} fill={S.base} />
        {spots.map((s) => { const isV = v === s.id, isD = d === s.id; const show = ask || need === null; const c = skin === 'c' ? 'hsl(0 0% 96%)' : 'hsl(220 30% 14%)'; return (
          <g key={s.id} transform={`translate(${s.x.toFixed(1)} ${s.y.toFixed(1)})`} role="button" tabIndex={0} aria-label={`Spot ${s.id + 1}${show ? `, ${s.h} hours old` : ''}`} className="cursor-pointer outline-none focus-visible:opacity-60" onClick={() => tap(s.id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(s.id); } }}>
            <circle r={30} fill="transparent" /><Lesion r={s.r} sd={s.seed} hours={s.h} k={S.k} />
            {(isV || isD) && <circle r={27} fill="none" stroke={c} strokeWidth={2} strokeDasharray={isV && isD ? undefined : isV ? '6 3' : '2 3'} />}
            <text y={s.y > 100 ? -31 : 40} textAnchor="middle" fontSize={11.5} fontWeight={700} fill={c}>{s.id + 1}{show ? `: ${s.h} h` : ''}</text>
          </g>
        ); })}
      </svg>
      <p className="mt-2 text-sm font-medium" aria-live="polite">{need === 'v' ? 'Tap the spot for the vessel wall (routine stain).' : need === 'd' ? 'Now the spot for immunofluorescence.' : 'Both taken.'}</p>
      <div className="mt-2 flex flex-wrap gap-2">{!ask && need && <Button variant="outline" onClick={() => setAsk(true)}>Ask when each one came</Button>}<Next onClick={() => { setSeed((s) => s + 1); setV(null); setD(null); setAsk(false); }}>New patient</Next></div>
      {sv !== null && sd !== null && <div className="mt-3 space-y-3"><div className="grid grid-cols-2 gap-2"><Stat label={`Vessel damage still shown, spot ${(v ?? 0) + 1}`} value={`${Math.round(sv * 100)}%`} tone={sv > 0.8 ? GREEN : AMBER} /><Stat label={`Deposits still there, spot ${(d ?? 0) + 1}`} value={`${Math.round(sd * 100)}%`} tone={sd > 0.8 ? GREEN : AMBER} /></div><Verdict tone={good ? 'ok' : 'warn'} title={good ? 'The best two spots' : `Best: spot ${bv.id + 1} for the wall, spot ${bd.id + 1} for deposits`}>The wall damage is clearest at 24 to 48 hours. Antibody deposits are eaten within days, so take the freshest spot for those. IgA in the wall means IgA vasculitis.</Verdict></div>}
      <div className="mt-4 space-y-3 border-t pt-3">
        <p className="text-sm font-semibold">Watch one spot age</p>
        <div className="grid items-center gap-3 sm:grid-cols-[130px_1fr]"><svg viewBox="0 0 120 100" className="mx-auto h-auto w-full max-w-[130px] rounded-xl" role="img" aria-label="One spot"><title>{`One purpuric spot at ${h} hours`}</title><rect width={120} height={100} fill={S.base} /><g transform="translate(60 50)"><Lesion r={28} sd={77} hours={h} k={S.k} /></g></svg>
          <div className="min-w-0"><Trend h={180} title="Chance that a biopsy still shows the proof, by age of the spot" x={[0, 240]} y={[0, 100]} xLabel="Age of the spot, hours" yLabel="Proof still there, %" now={h} xTicks={[0, 48, 96, 144, 192, 240]} series={[{ name: 'wall', pts: Array.from({ length: 41 }, (_, i) => [i * 6, vesselYield(i * 6) * 100]), hue: 350 }, { name: 'deposits', pts: Array.from({ length: 41 }, (_, i) => [i * 6, depositYield(i * 6) * 100]), hue: 150, dash: true }]} /><Key items={[{ label: 'vessel wall damage', hue: 350 }, { label: 'antibody deposits', hue: 150, dash: true }]} /></div></div>
        <Slider label="Age of the spot" value={h} min={0} max={240} step={6} unit=" hours" onChange={setH} hint={h < 24 ? 'Fresh: red, raised. Best for deposits.' : h <= 48 ? 'The window for the vessel wall.' : h < 120 ? 'Purple, flattening. The neutrophils are leaving.' : 'Brown to yellow: only old blood. A biopsy tells little.'} />
        <p className="text-xs text-muted-foreground">Color is a rough clock, and harder to read on dark skin: ask, press, feel for the bump, and ring new spots with a pen. The curves are a teaching model; the 24 to 48 hour window is from the source.</p>
      </div>
    </Frame>
  );
}
const rngDots = (n: number, r: number): [number, number][] => { const R = rng(n * 7 + 2); return Array.from({ length: 7 }, () => { const a = R() * Math.PI * 2; const q = r * (1.1 + R() * 0.35); return [round(Math.cos(a) * q, 1), round(Math.sin(a) * q, 1)] as [number, number]; }); };

export const TOOLS_VB: Record<string, () => ReactElement> = {
  'anca-lab': () => <AncaLab />,
  'aav-points': () => <AavPoints />,
  'crescent-race': () => <CrescentRace />,
  'steroid-arms': () => <SteroidArms />,
  'relapse-watch': () => <RelapseWatch />,
  'eos-journey': () => <EosJourney />,
  'eos-causes': () => <EosCauses />,
  'ffs-plan': () => <FfsPlan />,
  'bead-angiogram': () => <BeadAngiogram />,
  'nerve-map': () => <NerveMap />,
  'pan-plan': () => <PanPlan />,
  'icbd-points': () => <IcbdPoints />,
  'ulcer-sorter': () => <UlcerSorter />,
  'cryo-tube': () => <CryoTube />,
  'purpura-age': () => <PurpuraAge />,
};
