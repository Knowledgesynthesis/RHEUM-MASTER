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
import { cn, wordTone } from '@/lib/utils';
import { Frame, Stat } from './Frame';
import {
  ACTS, BANDS, BRIDGE, CLUE, CLUES, DRUGS, FALL, NSAIDS, PATS, PATTERNS, TRIALS, asdasBand, asdasCrp, b27Table, bendShape, bridgeCase, bridges, clamp, climb, cordLeft, damage, edemaCase, edemaCount, filmCase, fits, kyphosis, minutes, mnyMet, nightCase, nnt, nsaidYear, painAt, person, phaseOf, round, schoberScore, siJoint, spineShape, tape, visit,
  type Act, type Ans, type Answers, type Bridge, type Joint, type Life, type Need, type Ns, type Pattern, type SpineCase,
} from '@/lib/clinical/sa';

const RED = 'hsl(350 72% 50%)';
const GREEN = 'hsl(150 60% 38%)';
const AMBER = 'hsl(32 92% 42%)';
const BLUE = 'hsl(212 75% 52%)';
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

/* ───────────── 1a. pain around the clock ───────────── */
const CX = 180, CY = 146;
const spot = (h: number, r: number): [number, number] => { const a = (h / 24) * 2 * Math.PI - Math.PI / 2; return [CX + Math.cos(a) * r, CY + Math.sin(a) * r]; };
const radius = (p: number) => 30 + p * 8.6;
const ring = (f: (h: number) => number) => `${Array.from({ length: 97 }, (_, i) => { const [x, y] = spot(i / 4, radius(f((i / 4) % 24))); return `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`; }).join('')}Z`;
function PainClock({ curves, hour }: { curves: { f: (h: number) => number; hue: number; faint?: boolean }[]; hour?: number }) {
  const [a, b] = [spot(22, 118), spot(6, 118)]; const main = curves[curves.length - 1]; const h = hour ?? 0; const dot = spot(h, radius(main.f(h % 24)));
  return (
    <svg viewBox="0 0 360 292" className="mx-auto h-auto w-full max-w-md" role="img" aria-label="Pain around a 24 hour clock">
      <path d={`M${CX},${CY}L${a[0]},${a[1]}A118,118 0 0 1 ${b[0]},${b[1]}Z`} fill="hsl(235 45% 45% / .16)" />
      <g className="text-muted-foreground">
        {[0, 5, 10].map((p) => <circle key={p} cx={CX} cy={CY} r={radius(p)} fill="none" stroke="currentColor" strokeOpacity={0.25} strokeDasharray={p === 5 ? '3 3' : undefined} />)}
        {[0, 3, 6, 9, 12, 15, 18, 21].map((t) => { const [x, y] = spot(t, t % 12 === 6 ? 136 : 130); return <text key={t} x={x} y={y + 4} fontSize={11} textAnchor="middle" fill="currentColor">{t === 0 ? '12 am' : t === 12 ? '12 pm' : t === 6 ? '6 am' : t === 18 ? '6 pm' : t % 12}</text>; })}
        <text x={CX} y={CY - 3} fontSize={10} textAnchor="middle" fill="currentColor">pain 0</text>
        <text x={CX} y={CY + 9} fontSize={10} textAnchor="middle" fill="currentColor">at center</text>
      </g>
      <text x={spot(1.2, 104)[0]} y={spot(1.2, 104)[1]} fontSize={10} fill="hsl(235 60% 60%)">night</text>
      {curves.map((c, i) => <path key={i} d={ring(c.f)} fill={`hsl(${c.hue} 75% 52% / ${c.faint ? 0 : 0.2})`} stroke={`hsl(${c.hue} 75% 48%)`} strokeWidth={c.faint ? 1.2 : 2.6} strokeOpacity={c.faint ? 0.45 : 1} strokeLinejoin="round" />)}
      {hour !== undefined && <g><line x1={CX} y1={CY} x2={dot[0]} y2={dot[1]} stroke="currentColor" strokeOpacity={0.5} /><circle cx={dot[0]} cy={dot[1]} r={6} fill={`hsl(${main.hue} 75% 45%)`} stroke="hsl(var(--background))" strokeWidth={2} /></g>}
    </svg>
  );
}
const hourName = (h: number) => `${h % 12 === 0 ? 12 : h % 12} ${h < 12 || h === 24 ? 'am' : 'pm'}`;
function BackNight() {
  const [mode, setMode] = useState<'look' | 'quiz'>('look'); const [p, setP] = useState<Pattern>('inflam'); const [h, setH] = useState(5); const [still, setStill] = useState(false); const [all, setAll] = useState(false);
  const q = useQuiz<Pattern>(3); const c = useMemo(() => nightCase(q.seed), [q.seed]); const f = (x: number) => painAt(p, x, still ? 1 : 0); const P = PATTERNS[mode === 'look' ? p : c.p];
  return (
    <Frame id="back-night" title="Back pain around the clock" sub="Noon at the bottom, midnight on top. The farther out, the worse the pain. Teaching shapes, drawn from the way each pattern is described." src={['sa-ibp', 'sa-lbp']}>
      <div className="mb-3"><Segmented label="Mode" value={mode} options={[{ v: 'look', l: 'Compare patterns' }, { v: 'quiz', l: 'Name the pattern' }]} onChange={setMode} /></div>
      {mode === 'look' ? (
        <>
          <div className="mb-2 flex flex-wrap gap-1.5">{PATS.map((x) => <Chip key={x} on={p === x} onClick={() => setP(x)}>{PATTERNS[x].name}</Chip>)}</div>
          <PainClock hour={h} curves={[...(all ? PATS.filter((x) => x !== p).map((x) => ({ f: (t: number) => painAt(x, t), hue: PATTERNS[x].hue, faint: true })) : []), { f, hue: P.hue }]} />
          <Slider label={`At ${hourName(h)} the pain is ${f(h % 24).toFixed(1)} of 10`} value={h} min={0} max={24} unit=" h" onChange={setH} />
          <div className="mt-2 grid gap-2 sm:grid-cols-2"><Toggle label="A lazy day on the couch" hint="Rest feeds one pattern and calms another" on={still} onChange={setStill} /><Toggle label="Show the others behind" on={all} onChange={setAll} /></div>
          <div className="mt-3"><Verdict tone={p === 'cancer' || p === 'disc' ? 'warn' : 'info'} title={`${P.name}: ${P.why}`}>{P.next}</Verdict></div>
        </>
      ) : (
        <>
          <PainClock curves={[{ f: c.at, hue: q.guess ? P.hue : 235 }]} />
          <Guess q={q} ask="Which pattern is this?" right={c.p} options={PATS.map((v) => ({ v, l: PATTERNS[v].name }))} />
          {q.guess && <div className="mt-3 space-y-2"><Verdict tone={q.guess === c.p ? 'ok' : 'stop'} title={`${P.name}. ${P.why}`}>{P.next}</Verdict><Next onClick={q.next} /></div>}
        </>
      )}
    </Frame>
  );
}

/* ───────────── 1b. the odds climb (showpiece) ───────────── */
const PPL: { l: string; v: { pre: number; a: Answers } }[] = [
  { l: 'Line cook, 33', v: { pre: 5, a: { ibp: 'yes', eye: 'yes', fam: 'yes' } } },
  { l: 'Soldier, 24', v: { pre: 5, a: { ibp: 'yes', b27: 'yes' } } },
  { l: 'Runner, 29', v: { pre: 5, a: { ibp: 'no', b27: 'no', mri: 'yes' } } },
  { l: 'Woman with Crohn disease', v: { pre: 5, a: { ibp: 'yes', gut: 'yes', b27: 'no', crp: 'yes' } } },
];
function OddsPlot({ pre, steps }: { pre: number; steps: { id: string; lr: number; p: number }[] }) {
  const n = Math.max(5, steps.length); const pts: [number, number][] = [[0, pre * 100], ...steps.map((s, i) => [i + 1, s.p * 100] as [number, number])];
  return (
    <Plot w={360} h={236} x={[0, n + 0.4]} y={[0, 100]} yTicks={[0, 20, 50, 80, 90, 100]} yLabel="chance of axSpA, %" title="Chance of axial spondyloarthritis after each clue">
      {(sx, sy) => (
        <g>
          <rect x={sx(0)} width={sx(n + 0.4) - sx(0)} y={sy(100)} height={sy(90) - sy(100)} fill="hsl(150 60% 45% / .25)" />
          <rect x={sx(0)} width={sx(n + 0.4) - sx(0)} y={sy(90)} height={sy(80) - sy(90)} fill="hsl(45 90% 50% / .22)" />
          <path d={pathOf(pts.flatMap((p, i) => (i ? [[p[0], pts[i - 1][1]] as [number, number], p] : [p])), sx, sy)} fill="none" stroke={BLUE} strokeWidth={2.5} strokeLinejoin="round" />
          {pts.map(([x, y], i) => { const up = i === 0 || y >= pts[i - 1][1]; return (
            <g key={i}><circle cx={sx(x)} cy={sy(y)} r={4.5} fill={up ? BLUE : RED} />
              <text x={sx(x) + (i === 0 ? 8 : 0)} y={y > 88 ? sy(y) + 16 : sy(y) - 8} fontSize={11} fontWeight={700} textAnchor={i === 0 ? 'start' : 'middle'} fill="currentColor">{y < 1 ? y.toFixed(1) : y > 99 ? '99+' : Math.round(y)}</text></g>
          ); })}
          <g className="text-muted-foreground" fontSize={10}>{steps.map((s, i) => <text key={s.id} x={sx(i + 1)} y={sy(0) + 13} textAnchor="middle" fill="currentColor">{s.lr === 1 ? 'x1' : `x${s.lr}`}</text>)}<text x={sx(0) + 2} y={sy(0) + 13} fill="currentColor">start</text></g>
        </g>
      )}
    </Plot>
  );
}
const advice = (p: number, a: Answers): [('ok' | 'warn' | 'info'), string, string] => {
  const img = (a.mri ?? 'none') !== 'none';
  if (p >= 0.9) return ['ok', 'Above 90%: name it, if nothing else explains it', img ? 'Look for damage and activity, talk about exercise and an NSAID, and refer.' : 'Still take the pelvis film (adults) or SI joint MRI (children): it shows damage and confirms the disease.'];
  if (p >= 0.8) return ['ok', '80 to 90%: probable', 'One more clue settles it. MRI of the SI joints is the strongest one left, if not yet done.'];
  if (p >= 0.12) return ['info', 'Worth a picture', img ? 'The scan is done; go back to the story and look for clues you did not ask about.' : 'Adults: pelvis film, then SI joint MRI without contrast. HLA-B27 also moves the odds most in this range.'];
  return ['warn', 'Unlikely so far', 'Ask the free questions first. A scan at this chance brings more false alarms than answers.'];
};
function BackPainOdds() {
  const [mode, setMode] = useState<'build' | 'game'>('build');
  const [pre, setPre] = useState(5); const [a, setA] = useState<Answers>({ ibp: 'yes', b27: 'yes' }); const [order, setOrder] = useState<string[]>(['ibp', 'b27']);
  const [seed, setSeed] = useState(2); const [asked, setAsked] = useState<string[]>([]); const [said, setSaid] = useState<'ax' | 'not' | null>(null); const [score, setScore] = useState({ n: 0, ok: 0, pts: 0 });
  const who = useMemo(() => person(seed), [seed]); const build = mode === 'build';
  const ans: Answers = build ? a : Object.fromEntries(asked.map((i) => [i, who.ans[i]])); const start = (build ? pre : 50) / 100;
  const steps = climb(start, build ? order : asked, ans); const p = steps.length ? steps[steps.length - 1].p : start; const [tone, title, body] = advice(p, ans);
  const set = (id: string, v: Ans) => { const nv: Ans = a[id] === v ? 'none' : v; setA({ ...a, [id]: nv }); setOrder((o) => (nv === 'none' ? o.filter((x) => x !== id) : o.includes(id) ? o : [...o, id])); };
  const cost = asked.reduce((s, i) => s + (CLUE[i].test ? 3 : 1), 0); const last = steps[steps.length - 1];
  const commit = (v: 'ax' | 'not') => { if (said) return; setSaid(v); const ok = (v === 'ax') === who.ax; setScore((s) => ({ n: s.n + 1, ok: s.ok + (ok ? 1 : 0), pts: s.pts + (ok ? Math.max(1, 14 - cost) : 0) })); };
  return (
    <Frame id="back-pain-odds" title="The odds climb" sub="Start at 5 in 100 people with chronic back pain. Each clue multiplies the odds by its likelihood ratio. Treating clues as independent flatters the end result a little." src={['sa-lr06', 'sa-lr04']}>
      <div className="mb-3"><Segmented label="Mode" value={mode} options={[{ v: 'build', l: 'Build the odds' }, { v: 'game', l: 'Work up a patient' }]} onChange={setMode} /></div>
      {build ? <Presets items={PPL} onPick={(v) => { setPre(v.pre); setA(v.a); setOrder(CLUES.map((c) => c.id).filter((i) => v.a[i] && v.a[i] !== 'none')); }} />
        : <p className="mb-2 text-sm"><b>{who.sex === 'woman' ? 'Woman' : 'Man'}, {who.age}, {who.job}.</b> Back pain for more than 3 months. In this game clinic half the patients have axial spondyloarthritis. A question costs 1 point, a test 3.</p>}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="min-w-0">
          <OddsPlot pre={start} steps={steps} />
          {last ? <p className="text-sm text-muted-foreground" aria-live="polite">{CLUE[last.id].name}, {ans[last.id] === 'yes' ? 'present' : 'absent'}: odds {last.lr === 1 ? 'unchanged, because this feature often comes later' : `times ${last.lr}`}. Now <b>{p > 0.995 ? 'over 99' : round(p * 100, p < 0.1 ? 1 : 0)}%</b>.</p> : <p className="text-sm text-muted-foreground">No clue yet: {round(start * 100)}%.</p>}
          {build && <div className="mt-2"><Slider label="Chance before any clue" value={pre} min={1} max={60} unit="%" onChange={setPre} hint="5% in chronic back pain; higher in a specialist clinic" /></div>}
        </div>
        <div className="min-w-0 space-y-1.5">
          {CLUES.map((c) => { const v = ans[c.id] ?? 'none'; return (
            <div key={c.id} className="flex items-center justify-between gap-2 rounded-lg border px-2 py-1">
              <div className="min-w-0 text-sm"><span className="font-medium">{c.name}</span>{c.test && <span className="ml-1 text-xs text-muted-foreground">test</span>}</div>
              {build ? <div className="flex shrink-0 gap-1">{(['yes', 'no'] as Ans[]).map((x) => <button key={x} type="button" aria-label={`${c.name}: ${x}`} aria-pressed={v === x} onClick={() => set(c.id, x)} className={cn('rounded-md border px-2 py-0.5 text-xs font-medium', v === x ? (x === 'yes' ? 'border-emerald-600 bg-emerald-500/20' : 'border-rose-500 bg-rose-500/20') : 'hover:bg-muted')}>{x}</button>)}</div>
                : v === 'none' ? <button type="button" disabled={!!said} aria-label={`Ask: ${c.name}`} onClick={() => setAsked((l) => [...l, c.id])} className="shrink-0 rounded-md border px-2 py-0.5 text-xs font-medium hover:bg-muted disabled:opacity-50">{c.test ? 'Test' : 'Ask'}</button>
                  : <span className="shrink-0 text-xs font-bold" style={{ color: v === 'yes' ? wordTone(GREEN) : wordTone(RED) }}>{v}</span>}
            </div>
          ); })}
        </div>
      </div>
      <div className="mt-3 space-y-2">
        {build ? <Verdict tone={tone} title={title}>{body}</Verdict> : (
          <>
            <div className="flex flex-wrap items-center gap-2"><Button onClick={() => commit('ax')} disabled={!!said}>It is axSpA</Button><Button variant="outline" onClick={() => commit('not')} disabled={!!said}>It is something else</Button><span className="text-xs text-muted-foreground" aria-live="polite">Cost {cost}. {score.ok} of {score.n} right, {score.pts} points.</span></div>
            {said && <><Verdict tone={(said === 'ax') === who.ax ? 'ok' : 'stop'} title={`${who.ax ? 'Axial spondyloarthritis' : 'Another cause of back pain'}. You stopped at ${Math.round(p * 100)}%.`}>{(said === 'ax') === who.ax ? (cost > 10 ? 'Right, but the free questions could have saved a test.' : 'Right, and cheaply.') : p > 0.2 && p < 0.8 ? 'You stopped in the gray zone. One more strong clue would have helped.' : 'The clues pointed the wrong way. It happens: even at 90%, 1 in 10 is wrong.'}</Verdict><Next onClick={() => { setSeed((s) => s + 1); setAsked([]); setSaid(null); }} /></>}
          </>
        )}
      </div>
    </Frame>
  );
}

/* ───────────── 1c. HLA-B27 in a crowd ───────────── */
const GROUPS = [
  { l: 'US adults, no symptoms', pre: 1, sens: 90, spec: 94.7 }, { l: 'Chronic back pain', pre: 5, sens: 90, spec: 90 }, { l: 'Inflammatory back pain', pre: 14, sens: 90, spec: 90 }, { l: 'Plus uveitis', pre: 54, sens: 90, spec: 90 }, { l: 'Crohn disease and back pain like this', pre: 40, sens: 50, spec: 90 },
];
function B27Truth() {
  const [i, setI] = useState(0); const [pre, setPre] = useState(1); const [show, setShow] = useState(false); const [g, setG] = useState(50); const G = GROUPS[i]; const t = b27Table(1000, pre / 100, G.sens / 100, G.spec / 100); const ppv = t.ppv * 100; const pos = Math.round(t.tp) + Math.round(t.fp);
  return (
    <Frame id="b27-truth" title="What a positive HLA-B27 means" sub="A thousand people take the test. The test stays the same; the people change." src={['sa-lr06', 'sa-b27us', 'sa-prev']}>
      <div className="mb-3 flex flex-wrap gap-1.5">{GROUPS.map((x, k) => <Chip key={x.l} on={i === k} onClick={() => { setI(k); setPre(x.pre); setShow(false); }}>{x.l}</Chip>)}</div>
      <Slider label="How many of these people have axSpA" value={pre} min={1} max={80} unit="%" onChange={(v) => { setPre(v); }} />
      <div className="my-3 rounded-xl border p-3">
        <Slider label="Your guess: of 100 people with a positive test, how many are ill?" value={g} min={0} max={100} onChange={(v) => { setG(v); }} />
        <div className="mt-2"><Button variant={show ? 'soft' : 'primary'} onClick={() => setShow((s) => !s)}>{show ? 'Hide the crowd' : 'Test all 1,000'}</Button></div>
      </div>
      {show && (
        <div className="space-y-3">
          <Crowd n={1000} title={`${Math.round(t.tp)} ill with the gene, ${Math.round(t.fn)} ill without it, ${Math.round(t.fp)} well carriers`} groups={[{ count: t.tp, label: 'ill, test positive', hue: 350 }, { count: t.fn, label: 'ill, test negative', hue: 280 }, { count: t.fp, label: 'well, test positive', hue: 45 }]} />
          <div>
            <div className="mb-1 text-sm font-medium">Only the {pos} who tested positive</div>
            <svg viewBox="0 0 360 30" className="h-auto w-full" role="img" aria-label={`${Math.round(ppv)} percent of positives are ill`}><rect width={360} height={24} rx={5} fill="hsl(45 80% 50%)" /><rect width={3.6 * ppv} height={24} rx={5} fill={RED} /><line x1={3.6 * g} x2={3.6 * g} y1={0} y2={30} stroke="currentColor" strokeWidth={2} strokeDasharray="3 2" /></svg>
            <div className="text-xs text-muted-foreground">Red: ill. Yellow: well. Dashed line: your guess.</div>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4"><Stat label="Positive and ill" value={`${ppv.toFixed(0)}%`} tone={RED} /><Stat label="Negative and well" value={`${(t.npv * 100).toFixed(1)}%`} tone={GREEN} /><Stat label="Sensitivity" value={`${G.sens}%`} /><Stat label="Specificity" value={`${Math.round(G.spec)}%`} /></div>
          <Verdict tone={Math.abs(g - ppv) <= 10 ? 'ok' : 'info'} title={`About ${Math.round(ppv)} of 100 positives are ill. You said ${g}.`}>{ppv < 30 ? 'Specificity is high, yet the well outnumber the ill so heavily that most positives are well. Do not order this test in people without the story.' : 'In people with the story the same test is powerful. First the story, then the gene.'}</Verdict>
        </div>
      )}
    </Frame>
  );
}

/* ───────────── 1d. sacroiliac joints: film and MRI ───────────── */
const jx = (s: 1 | -1, t: number): [number, number] => [180 + s * (74 - 34 * t + 9 * Math.sin(Math.PI * t)), 44 + 138 * t];
const jPath = (s: 1 | -1, off = 0, a = 0, b = 1) => Array.from({ length: 25 }, (_, i) => { const t = a + ((b - a) * i) / 24; const [x, y] = jx(s, t); return `${i ? 'L' : 'M'}${(x + s * off).toFixed(1)},${y.toFixed(1)}`; }).join('');
function Bones({ mri }: { mri?: boolean }) {
  const bone = mri ? 'hsl(215 8% 30%)' : 'hsl(205 12% 62%)'; const L = jx(-1, 0), R = jx(1, 0), l = jx(-1, 1), r = jx(1, 1);
  return (
    <g>
      <rect width={360} height={228} rx={10} fill="hsl(215 35% 7%)" />
      <path d={`M${L[0]},${L[1]}C70,14 22,40 26,96C30,140 66,170 ${l[0] - 14},206L${l[0]},${l[1]}${jPath(-1).replace(/^M[^L]+/, '').split('L').filter(Boolean).reverse().map((p) => `L${p}`).join('')}Z`} fill={bone} />
      <path d={`M${R[0]},${R[1]}C290,14 338,40 334,96C330,140 294,170 ${r[0] + 14},206L${r[0]},${r[1]}${jPath(1).replace(/^M[^L]+/, '').split('L').filter(Boolean).reverse().map((p) => `L${p}`).join('')}Z`} fill={bone} />
      <path d={`${jPath(-1)}L180,214L${r[0]},${r[1]}${jPath(1).replace(/^M[^L]+/, '').split('L').filter(Boolean).reverse().map((p) => `L${p}`).join('')}L${R[0]},${R[1]}Q180,26 ${L[0]},${L[1]}Z`} fill={mri ? 'hsl(215 8% 34%)' : 'hsl(205 12% 68%)'} />
      {[82, 112, 140, 164].map((y, i) => <g key={y} fill="hsl(215 30% 22%)" fillOpacity={0.55}><ellipse cx={180 - 26 + i * 3} cy={y} rx={6 - i * 0.6} ry={4.5} /><ellipse cx={180 + 26 - i * 3} cy={y} rx={6 - i * 0.6} ry={4.5} /></g>)}
    </g>
  );
}
function FilmJoint({ s, j }: { s: 1 | -1; j: Joint }) {
  const gap = 'hsl(215 35% 12%)';
  return (
    <g fill="none" strokeLinecap="round">
      {j.scl > 0.13 && <><path d={jPath(s, 9, 0.12, 0.92)} stroke="hsl(200 30% 94%)" strokeOpacity={j.scl * 0.75} strokeWidth={15} /><path d={jPath(s, -6, 0.3, 0.9)} stroke="hsl(200 30% 94%)" strokeOpacity={j.scl * 0.45} strokeWidth={8} /></>}
      {j.width > 0 ? <><path d={jPath(s)} stroke={gap} strokeWidth={5.4 * j.width} strokeOpacity={j.blur ? 0.55 : 1} />{j.blur > 0 && <path d={jPath(s)} stroke={gap} strokeWidth={11} strokeOpacity={0.25} />}</> : <path d={jPath(s)} stroke="hsl(200 25% 88%)" strokeWidth={2.5} strokeOpacity={0.55} strokeDasharray="7 5" />}
      {j.fused > 0 && j.width > 0 && [0.24, 0.62].map((t) => <path key={t} d={jPath(s, 0, t, t + 0.1)} stroke="hsl(205 14% 74%)" strokeWidth={5.4 * j.width + 2} strokeLinecap="butt" />)}
      {j.erosions.map((e, i) => { const [x, y] = jx(s, e.t); return <circle key={i} cx={x - s * e.side * (2.7 * j.width + e.r * 0.35)} cy={y} r={e.r} fill={gap} />; })}
    </g>
  );
}
const GRADE_TEXT = ['Grade 0: sharp margins, even joint space.', 'Grade 1: margins blurred, nothing definite.', 'Grade 2: small erosions and a little sclerosis, width kept.', 'Grade 3: large erosions, broad sclerosis, the space too wide, too narrow or partly bridged.', 'Grade 4: no joint space left; bone runs across.'];
function SiGrader() {
  const [mode, setMode] = useState<'film' | 'mri'>('film'); const [seed, setSeed] = useState(4); const [g, setG] = useState<{ r: number | null; l: number | null }>({ r: null, l: null }); const [sc, setSc] = useState({ n: 0, ok: 0 }); const [atlas, setAtlas] = useState(false);
  const c = useMemo(() => filmCase(seed), [seed]); const jr = useMemo(() => siJoint(c.r, seed), [c, seed]), jl = useMemo(() => siJoint(c.l, seed + 77), [c, seed]);
  const done = g.r !== null && g.l !== null; const q = useQuiz<'yes' | 'no'>(3); const e = useMemo(() => edemaCase(q.seed), [q.seed]);
  const pick = (side: 'r' | 'l', v: number) => { if (g[side] !== null) return; setG({ ...g, [side]: v }); setSc((s) => ({ n: s.n + 1, ok: s.ok + (v === c[side] ? 1 : 0) })); };
  return (
    <Frame id="si-grader" title="Grade the sacroiliac joints" sub="Schematic joints drawn from numbers, new each time. As on a real film, the patient's right is on your left." src={['sa-mny', 'sa-grades', 'sa-mrifp', 'sa-mricut']}>
      <div className="mb-3"><Segmented label="Picture" value={mode} options={[{ v: 'film', l: 'Plain film, grade 0 to 4' }, { v: 'mri', l: 'MRI, edema' }]} onChange={setMode} /></div>
      {mode === 'film' ? (
        <>
          <svg viewBox="0 0 360 228" className="h-auto w-full" role="img" aria-label="Schematic film of both sacroiliac joints"><Bones /><FilmJoint s={-1} j={jr} /><FilmJoint s={1} j={jl} /><g fontSize={11} fill="hsl(200 20% 85%)"><text x={12} y={20}>right</text><text x={348} y={20} textAnchor="end">left</text></g></svg>
          {(['r', 'l'] as const).map((side) => (
            <div key={side} className="mt-2 flex flex-wrap items-center gap-1.5"><span className="w-20 text-sm font-medium">{side === 'r' ? 'Right joint' : 'Left joint'}</span>{[0, 1, 2, 3, 4].map((v) => <Chip key={v} on={g[side] === v} disabled={g[side] !== null} tone={g[side] !== null ? (v === c[side] ? 'right' : v === g[side] ? 'wrong' : undefined) : undefined} onClick={() => pick(side, v)}><span className="px-1">{v}</span></Chip>)}</div>
          ))}
          <div className="mt-2 text-xs text-muted-foreground" aria-live="polite">{sc.ok} of {sc.n} joints right. Grades 1 and 2 are the hard pair.</div>
          {done && <div className="mt-2 space-y-2"><Verdict tone={mnyMet(c.r, c.l) ? 'warn' : 'info'} title={mnyMet(c.r, c.l) ? 'The film rule is met: radiographic disease, if the clinical side fits' : 'The film rule is not met: non-radiographic at most'}><div>Right: {GRADE_TEXT[c.r]}</div><div>Left: {GRADE_TEXT[c.l]}</div><div>Rule: 2 or more on both sides, or 3 to 4 on one.</div></Verdict><Next onClick={() => { setSeed((s) => s + 1); setG({ r: null, l: null }); }}>Next film</Next></div>}
          <div className="mt-3"><Toggle label="Show the five grades side by side" on={atlas} onChange={setAtlas} /></div>
          {atlas && <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-5">{[0, 1, 2, 3, 4].map((v) => <figure key={v}><svg viewBox="196 26 92 176" className="h-auto w-full rounded-lg" role="img" aria-label={`Grade ${v}`}><Bones /><FilmJoint s={1} j={siJoint(v, 5)} /></svg><figcaption className="mt-1 text-xs">{GRADE_TEXT[v]}</figcaption></figure>)}</div>}
        </>
      ) : (
        <>
          <p className="mb-2 text-sm font-medium">{e.who}</p>
          <svg viewBox="0 0 360 228" className="h-auto w-full" role="img" aria-label="Schematic fluid-sensitive MRI of the sacroiliac joints">
            <Bones mri />
            {e.q.map((v, i) => { if (v <= 0) return null; const s = i < 4 ? -1 as const : 1 as const; const up = i % 4 < 2; const il = i % 2 === 0; const [x, y] = jx(s, up ? 0.28 : 0.72); const cx = x + s * (il ? 13 : -13); const big = e.deep ? 1 : 0.55; return <g key={i} fill="hsl(200 30% 96%)">{[1, 0.72, 0.45].map((k) => <ellipse key={k} cx={cx} cy={y} rx={17 * k * big} ry={26 * k * big} fillOpacity={v * 0.36} />)}</g>; })}
            <path d={jPath(-1)} fill="none" stroke="hsl(215 35% 9%)" strokeWidth={4} /><path d={jPath(1)} fill="none" stroke="hsl(215 35% 9%)" strokeWidth={4} />
            {Array.from({ length: e.erosions }, (_, i) => { const s = i % 2 ? 1 as const : -1 as const; const [x, y] = jx(s, 0.2 + i * 0.17); return <circle key={i} cx={x + s * 4} cy={y} r={4} fill="hsl(215 35% 9%)" />; })}
            <g fontSize={11} fill="hsl(200 20% 85%)"><text x={12} y={20}>right</text><text x={348} y={20} textAnchor="end">left</text></g>
          </svg>
          <Guess q={q} ask="Does this scan make a convincing case for sacroiliitis?" right={e.sick ? 'yes' : 'no'} options={[{ v: 'yes', l: 'Yes, convincing' }, { v: 'no', l: 'No, could be a healthy joint' }]} />
          {q.guess && <div className="mt-3 space-y-2"><Verdict tone={(q.guess === 'yes') === e.sick ? 'ok' : 'stop'} title={`${edemaCount(e)} of 8 quadrants bright, ${e.erosions} erosion${e.erosions === 1 ? '' : 's'}`}>{e.sick ? 'Four or more quadrants, depth over 1 cm and erosions: a high-confidence scan.' : 'Few, shallow and no erosions. By the older rule, 11 of 47 healthy people and 3 of 24 runners were called positive.'}</Verdict><Next onClick={q.next}>Next scan</Next></div>}
        </>
      )}
    </Frame>
  );
}

/* ───────────── 2a. thirty years of one spine (showpiece) ───────────── */
const LIVES: { l: string; v: Life & { move: boolean } }[] = [
  { l: 'Quiet disease', v: { crp: 4, smoke: false, b: 'none', move: true } }, { l: 'Smoker, high CRP, no drug', v: { crp: 28, smoke: true, b: 'none', move: false } }, { l: 'Same person, drug at year 2', v: { crp: 28, smoke: false, b: 'early', move: true } }, { l: 'Drug at year 12', v: { crp: 28, smoke: true, b: 'late', move: true } },
];
function SpineSide({ d, hot, k }: { d: number; hot: boolean; k: number }) {
  const V = useMemo(() => spineShape(k), [k]); const B = bridges(d); const top = V[V.length - 1]; const sq = clamp((d - 4) / 14, 0, 1);
  const corner = (v: (typeof V)[number], up: boolean): [number, number] => { const r = (v.a * Math.PI) / 180; const dx = v.w / 2, dy = up ? -v.h / 2 : v.h / 2; return [v.x + dx * Math.cos(r) - dy * Math.sin(r), v.y + dx * Math.sin(r) + dy * Math.cos(r)]; };
  const hr = (top.a * Math.PI) / 180; const hx = top.x + Math.sin(hr) * 26 + 5, hy = top.y - Math.cos(hr) * 26;
  const z = clamp((d - 6) / 24, 0, 1);
  return (
    <svg viewBox="0 0 360 430" className="h-auto w-full" role="img" aria-label={`Side view of the spine: ${phaseOf(d)}`}>
      <title>{`Side view of the spine: ${phaseOf(d)}`}</title>
      <g transform={`rotate(${top.a * 0.75} ${hx} ${hy})`}><ellipse cx={hx + 3} cy={hy - 4} rx={24} ry={21} fill="currentColor" fillOpacity={0.12} stroke="currentColor" strokeOpacity={0.35} /><path d={`M${hx + 26},${hy - 4}l7,7l-7,2`} fill="currentColor" fillOpacity={0.12} stroke="currentColor" strokeOpacity={0.35} /><line x1={hx + 36} x2={hx + 62} y1={hy - 6} y2={hy - 6} stroke={BLUE} strokeDasharray="4 3" strokeWidth={1.6} /></g>
      <path d="M78,396L112,390L104,424L84,428Z" fill="hsl(40 40% 76%)" stroke="hsl(35 35% 42%)" />
      {V.map((v, i) => (
        <g key={v.name} transform={`translate(${v.x.toFixed(1)} ${v.y.toFixed(1)}) rotate(${v.a.toFixed(1)})`}>
          <path d={`M${-v.w / 2},${-v.h / 2}H${v.w / 2}Q${v.w / 2 - v.w * 0.14 * (1 - sq)},0 ${v.w / 2},${v.h / 2}H${-v.w / 2}Z`} fill="hsl(40 48% 80%)" stroke="hsl(35 35% 42%)" strokeWidth={0.9} />
          <path d={`M${-v.w / 2},0l${-v.w * 0.42},${v.h * 0.45}`} stroke="hsl(35 30% 55%)" strokeWidth={2.4} strokeLinecap="round" />
          {hot && i > 1 && i < 21 && (B[i] ?? 0) < 0.35 && Math.abs(i - 5) < 3 + d / 5 && <g fill={RED} fillOpacity={0.85}><circle cx={v.w / 2 - 1} cy={-v.h / 2 + 1} r={2.4} /><circle cx={v.w / 2 - 1} cy={v.h / 2 - 1} r={2.4} /></g>}
        </g>
      ))}
      {V.slice(0, 21).map((v, i) => { const b = B[20 - i] > 0 ? B[20 - i] : 0; if (b <= 0.02) return null; const p = corner(v, true), q = corner(V[i + 1], false); const f = Math.min(1, b * 1.15) / 2; const m = (t: number): [number, number] => [p[0] + (q[0] - p[0]) * t + 2.6 * Math.sin(Math.PI * t), p[1] + (q[1] - p[1]) * t]; const seg = (a: number, c: number) => [0, 0.5, 1].map((u, j) => { const [x, y] = m(a + (c - a) * u); return `${j ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`; }).join(''); return <g key={i} stroke="hsl(24 88% 48%)" strokeWidth={2.2 + b * 1.6} fill="none" strokeLinecap="round"><path d={seg(-0.2, f)} /><path d={seg(1.2, 1 - f)} /></g>; })}
      <g>
        <rect x={238} y={258} width={114} height={164} rx={10} fill="hsl(var(--muted))" stroke="currentColor" strokeOpacity={0.2} />
        {[306, 374].map((y, i) => <g key={y}><path d={`M254,${y - 20}H306Q${306 - 9 * (1 - sq)},${y} 306,${y + 20}H254Z`} fill="hsl(40 48% 80%)" stroke="hsl(35 35% 42%)" />{sq > 0.05 && d < 45 && <path d={i ? `M306,${y - 20}h-12l12,12z` : `M306,${y + 20}h-12l12,-12z`} fill="hsl(48 100% 96%)" stroke="hsl(35 35% 42%)" strokeWidth={0.6} />}</g>)}
        <rect x={256} y={328} width={46} height={24} rx={6} fill="hsl(205 55% 72%)" fillOpacity={0.85} />
        {hot && z < 0.9 && <g fill={RED} fillOpacity={0.35 * (1 - z * 0.7) + 0.15}><circle cx={304} cy={326} r={9} /><circle cx={304} cy={354} r={9} /></g>}
        {z > 0.02 && <g stroke="hsl(24 88% 48%)" strokeWidth={5} fill="none" strokeLinecap="round"><path d={`M306,322Q${306 + 7 * z},${322 + 9 * z} ${306 + 6 * Math.min(1, z * 1.2)},${322 + 18 * z}`} /><path d={`M306,358Q${306 + 7 * z},${358 - 9 * z} ${306 + 6 * Math.min(1, z * 1.2)},${358 - 18 * z}`} /></g>}
        <text x={295} y={274} fontSize={11} textAnchor="middle" fill="currentColor">T12 to L1 close up</text><text x={295} y={413} fontSize={11} textAnchor="middle" fill="currentColor">front edge at right</text>
      </g>
    </svg>
  );
}
function SpineYears() {
  const c = useClock({ rate: 2.2, max: 30 }); const [L, setL] = useState<Life & { move: boolean }>(LIVES[1].v); const y = clamp(c.t, 0, 30); const d = damage(L, y); const on = L.b === 'early' ? y >= 2 : L.b === 'late' ? y >= 12 : false;
  const curve = useMemo(() => Array.from({ length: 31 }, (_, t) => [t, damage(L, t)] as [number, number]), [L]); const base = useMemo(() => Array.from({ length: 31 }, (_, t) => [t, damage({ ...L, b: 'none', smoke: true }, t)] as [number, number]), [L]);
  const sch = Math.max(0.4, 6.5 - d * 0.07); const hot = !on && L.crp > 5;
  return (
    <Frame id="spine-years" title="Thirty years of one spine" sub="A teaching model. Its speeds follow the cohort odds for CRP, smoking and existing bridges, and the halved odds seen with TNF blockers. One real person can do better or worse." src={['sa-progress', 'sa-haroon', 'sa-surpass', 'sa-merck']}>
      <Presets items={LIVES} onPick={(v) => { setL(v); c.setT(0); c.setRunning(true); }} label="Play:" />
      <div className="grid gap-4 md:grid-cols-2">
        <SpineSide d={d} hot={hot} k={kyphosis(d, L.move)} />
        <div className="min-w-0 space-y-3">
          <div className="flex flex-wrap gap-2"><Button variant="soft" onClick={() => { if (y >= 30) c.setT(0); c.setRunning(!c.running || y >= 30); }}>{c.running ? <><Pause className="h-4 w-4" /> Pause</> : <><Play className="h-4 w-4" /> Play the years</>}</Button><Button variant="outline" onClick={c.reset}><RotateCcw className="h-4 w-4" /> Year 0</Button></div>
          <Slider label="Year since the first pain" value={round(y, 1)} min={0} max={30} step={0.5} onChange={(v) => { c.setRunning(false); c.setT(v); }} />
          <Slider label="Average CRP without a biologic" value={L.crp} min={1} max={40} unit=" mg/L" onChange={(v) => setL({ ...L, crp: v })} />
          <div className="grid gap-2 sm:grid-cols-2"><Toggle label="Smokes" on={L.smoke} onChange={(v) => setL({ ...L, smoke: v })} /><Toggle label="Exercises daily" hint="Changes the posture drawn, not the bone" on={L.move} onChange={(v) => setL({ ...L, move: v })} /></div>
          <Segmented label="TNF or IL-17 blocker" value={L.b} options={[{ v: 'none', l: 'Never' }, { v: 'late', l: 'From year 12' }, { v: 'early', l: 'From year 2' }]} onChange={(v) => setL({ ...L, b: v })} />
          <div className="grid grid-cols-3 gap-2"><Stat label="Bone built" value={`${Math.round(d)}%`} tone={d > 60 ? RED : d > 20 ? AMBER : GREEN} /><Stat label="Schober" value={`${sch.toFixed(1)} cm`} /><Stat label="Bridged levels" value={`${bridges(d).filter((b) => b > 0.85).length}/21`} /></div>
        </div>
      </div>
      <Trend h={176} x={[0, 30]} y={[0, 100]} xLabel="years" yLabel="bone built, %" title="New bone over thirty years" now={y} marks={L.b === 'none' ? [] : [{ t: L.b === 'early' ? 2 : 12, label: 'drug starts', hue: 150 }]} series={[{ name: 'smoking, no drug', pts: base, hue: 350, dash: true, faint: true }, { name: 'this person', pts: curve, hue: 28 }]} />
      <Key items={[{ label: 'this person', hue: 28 }, { label: 'same CRP, smoking, never treated', hue: 350, dash: true }]} />
      <div className="mt-3"><Verdict tone={d > 60 ? 'stop' : d > 15 ? 'warn' : 'info'} title={`${phaseOf(d)}${on ? '; inflammation held down' : hot ? '; corners still inflamed' : ''}`}>{d < 15 ? 'Films may look normal. This is when treatment and stopping smoking have the most to save.' : d < 60 ? 'Bridges now predict more bridges (odds 6 times). Measure the Schober, neck rotation and tragus to wall at each visit.' : 'Bridged and thin at once. After any fall, new pain means CT. Check hip bone density and fall risks.'}</Verdict></div>
    </Frame>
  );
}

/* ───────────── 2b. which bridge? ───────────── */
function SpineFront({ c, label }: { c: SpineCase; label?: boolean }) {
  const col = 'hsl(200 28% 90%)'; const top = (i: number) => 22 + i * 60; const bh = 44; const narrow = c.k === 'osteo' ? c.levels[0] : -1; const X = 180, W = 47;
  const off = (i: number) => (narrow >= 0 && i > narrow ? -9 : 0); const yb = (i: number) => top(i) + off(i) + bh; const yt = (i: number) => top(i + 1) + off(i + 1);
  return (
    <svg viewBox="0 0 360 326" className="h-auto w-full" role="img" aria-label="Schematic front film of five vertebrae">
      <rect width={360} height={326} rx={10} fill="hsl(215 35% 7%)" />
      {[0, 1, 2, 3, 4].map((i) => { const y = top(i) + off(i); return <g key={i}><path d={`M${X - W},${y}H${X + W}Q${X + W - 9},${y + bh / 2} ${X + W},${y + bh}H${X - W}Q${X - W + 9},${y + bh / 2} ${X - W},${y}Z`} fill="hsl(205 12% 60%)" stroke="hsl(200 20% 82%)" strokeWidth={1.4} /><ellipse cx={X - 24} cy={y + 17} rx={6} ry={8} fill="none" stroke="hsl(200 20% 82%)" strokeOpacity={0.7} /><ellipse cx={X + 24} cy={y + 17} rx={6} ry={8} fill="none" stroke="hsl(200 20% 82%)" strokeOpacity={0.7} /><path d={`M${X},${y + 16}l-4,17h8z`} fill="hsl(200 20% 82%)" fillOpacity={0.6} /></g>; })}
      {c.k === 'synd' && c.levels.map((l) => [-1, 1].map((s) => <path key={`${l}${s}`} d={`M${X + s * W},${yb(l) - 3}Q${X + s * (W + 6 + c.thick * 2)},${(yb(l) + yt(l)) / 2} ${X + s * W},${yt(l) + 3}`} fill="none" stroke={col} strokeWidth={4} />))}
      {c.k === 'osteo' && c.levels.map((l) => [-1, 1].map((s) => { const k = 16 + c.lean * 8; return <g key={`${l}${s}`} fill={col}><path d={`M${X + s * W},${yb(l) - 15}Q${X + s * (W + 7)},${yb(l) - 5} ${X + s * (W + k)},${yb(l) - 1}L${X + s * (W - 4)},${yb(l)}Z`} /><path d={`M${X + s * W},${yt(l) + 14}Q${X + s * (W + 7)},${yt(l) + 6} ${X + s * (W + k - 3)},${yt(l) + 1}L${X + s * (W - 4)},${yt(l)}Z`} /></g>; }))}
      {c.k === 'osteo' && <rect x={X - W + 4} y={yb(narrow) - 3} width={2 * W - 8} height={3} fill={col} />}
      {c.k === 'dish' && <path d={`M${X - W - 2},${top(0) + 12}${[0, 1, 2, 3].map((i) => `C${X - W + 3},${top(i) + 30} ${X - W - 9 - c.lean * 4},${top(i) + 38} ${X - W - 9 - c.lean * 4},${top(i) + 52}C${X - W - 9 - c.lean * 4},${top(i + 1) + 2} ${X - W - 2},${top(i + 1) + 8} ${X - W - 2},${top(i + 1) + 14}`).join('')}L${X - W - 1},${top(4) + 28}`} fill="none" stroke={col} strokeWidth={11 + c.thick * 3} strokeLinejoin="round" strokeLinecap="round" />}
      {c.k === 'psa' && c.levels.map((l) => { const s = c.lean < 0.5 ? -1 : 1; return <path key={l} d={`M${X + s * (W - 4)},${yb(l) - 20}Q${X + s * (W + 34)},${yb(l) - 6} ${X + s * (W + 27)},${yb(l) + 14}Q${X + s * (W + 16)},${yb(l) + 32} ${X + s * (W + 5)},${yb(l) + 26}Q${X + s * (W + 17)},${yb(l) + 6} ${X + s * (W - 4)},${yb(l) - 20}Z`} fill={col} />; })}
      <g fontSize={11} fill="hsl(200 20% 85%)"><text x={12} y={20}>right</text><text x={348} y={20} textAnchor="end">left</text>{label && <text x={180} y={321} textAnchor="middle" fontSize={14} fontWeight={700}>{BRIDGE[c.k].name}</text>}</g>
    </svg>
  );
}
const KINDS = Object.keys(BRIDGE) as Bridge[];
const MODEL = Object.fromEntries(KINDS.map((k) => { let s = 1; while (bridgeCase(s).k !== k) s++; return [k, bridgeCase(s)]; })) as Record<Bridge, SpineCase>;
function BonyBridge() {
  const q = useQuiz<Bridge>(5); const c = useMemo(() => bridgeCase(q.seed), [q.seed]); const [cmp, setCmp] = useState(false); const [si, setSi] = useState(false);
  const siText = { synd: 'SI joints: erosions and part fusion on both sides.', osteo: 'SI joints: normal for age.', dish: 'SI joints: clean, no erosion or fusion.', psa: 'SI joints: grade 3 on one side only.' }[c.k];
  return (
    <Frame id="bony-bridge" title="Which bony bridge is this?" sub="A front view of five vertebrae, drawn new each time. Look at the angle, the side, the disc and the levels." src={['sa-bony']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0"><p className="mb-1 text-sm font-medium">{c.hint}</p><SpineFront c={c} /></div>
        <div className="min-w-0 space-y-3">
          <Guess q={q} ask="Name it" right={c.k} options={KINDS.map((v) => ({ v, l: BRIDGE[v].name }))} />
          <Toggle label="Look at the SI joints" hint={si ? siText : 'One more clue'} on={si} onChange={setSi} />
          {q.guess && <><Verdict tone={q.guess === c.k ? 'ok' : 'stop'} title={BRIDGE[c.k].name}>{BRIDGE[c.k].why}</Verdict><Next onClick={() => { q.next(); setSi(false); }}>Next spine</Next></>}
          <Toggle label="Compare all four" on={cmp} onChange={setCmp} />
        </div>
      </div>
      {cmp && <div className="mt-3 grid grid-cols-2 gap-2 lg:grid-cols-4">{KINDS.map((k) => <figure key={k}><SpineFront c={MODEL[k]} label /><figcaption className="mt-1 text-xs text-muted-foreground">{BRIDGE[k].why}</figcaption></figure>)}</div>}
    </Frame>
  );
}

/* ───────────── 2c. the tape on the back ───────────── */
const BENDERS: { l: string; v: { s: number; hip: number; who: string; med: number } }[] = [
  { l: 'Healthy, 24', v: { s: 6.5, hip: 62, who: 'a healthy woman of 24', med: 6.5 } }, { l: 'axSpA, 28, loose hips', v: { s: 2.5, hip: 95, who: 'a man of 28 with axSpA and loose hips', med: 6.5 } }, { l: 'Healthy, 63', v: { s: 6, hip: 48, who: 'a healthy man of 63', med: 6 } }, { l: 'Fused, 58', v: { s: 0.5, hip: 55, who: 'a man of 58 with a bamboo spine', med: 6 } },
];
function SchoberTape() {
  const [w, setW] = useState(BENDERS[1].v); const [b, setB] = useState(60); const full = b >= 99; const S = useMemo(() => bendShape(b / 100, w.s, w.hip), [b, w]); const len = tape(b / 100, w.s); const gain = tape(1, w.s) - 15;
  const nrm = (i: number, off: number): [number, number] => { const p = S.P[i]; const r = (p.a * Math.PI) / 180; return [p.x - Math.cos(r) * off, p.y - Math.sin(r) * off]; };
  const line = (off: number, a: number, c: number) => Array.from({ length: c - a + 1 }, (_, i) => { const [x, y] = nrm(a + i, off); return `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`; }).join('');
  const pr = (S.P[0].a * Math.PI) / 180; const low: [number, number] = [S.P[0].x - Math.cos(pr) * 13 - Math.sin(pr) * 17, S.P[0].y - Math.sin(pr) * 13 + Math.cos(pr) * 17];
  const [m0, m1] = [nrm(0, 13), nrm(10, 13)]; const head = S.P[22]; const hr = (head.a * Math.PI) / 180;
  return (
    <Frame id="schober-tape" title="The tape on the back" sub="Modified Schober test: marks 10 cm above and 5 cm below the line of the dimples. Standing, the tape reads 15 cm." src={['sa-basmi', 'sa-mobility']}>
      <Presets items={BENDERS} onPick={(v) => { setW(v); setB(100); }} label="Bend:" />
      <div className="grid gap-4 md:grid-cols-2">
        <svg viewBox="0 0 360 330" className="h-auto w-full" role="img" aria-label={`Side view of a forward bend, tape at ${len.toFixed(1)} centimeters`}>
          <title>{`Side view of a forward bend, tape at ${len.toFixed(1)} centimeters`}</title>
          <line x1={20} x2={340} y1={312} y2={312} stroke="currentColor" strokeOpacity={0.4} strokeWidth={2} />
          <g stroke="currentColor" strokeOpacity={0.28} strokeLinecap="round" fill="none"><path d={`M${S.P[0].x},${S.P[0].y}L118,256L116,306h20`} strokeWidth={20} strokeLinejoin="round" /><path d={line(0, 0, 21)} strokeWidth={26} strokeLinejoin="round" /><path d={`M${S.sh.x},${S.sh.y}l5,52l2,${Math.min(52, 312 - S.sh.y - 54)}`} strokeWidth={9} strokeOpacity={0.45} /></g>
          <circle cx={head.x + Math.sin(hr) * 19} cy={head.y - Math.cos(hr) * 19} r={16} fill="currentColor" fillOpacity={0.28} />
          <path d={line(4, 0, 20)} fill="none" stroke="hsl(40 45% 65%)" strokeWidth={6} strokeDasharray="4 1.6" />
          <path d={`M${low[0]},${low[1]}L${m0[0]},${m0[1]}${line(13, 0, 10).replace(/^M[^L]+/, '')}`} fill="none" stroke="hsl(45 95% 50%)" strokeWidth={4.5} />
          {[{ p: low, t: '5 below' }, { p: m0, t: 'dimples' }, { p: m1, t: '10 above' }].map(({ p, t }) => <g key={t}><circle cx={p[0]} cy={p[1]} r={4.5} fill={RED} /><text x={p[0] + (t === '10 above' && b > 25 ? 4 : -8)} y={p[1] + 4 + (b > 25 && t === '10 above' ? -14 : b > 25 && t === '5 below' ? 10 : 0)} fontSize={11} textAnchor={t === '10 above' && b > 25 ? 'start' : 'end'} fill="currentColor">{t}</text></g>)}
          <g><rect x={236} y={12} width={112} height={44} rx={8} fill="hsl(45 95% 50% / .2)" stroke="hsl(45 95% 42%)" /><text x={292} y={29} fontSize={11} textAnchor="middle" fill="currentColor">tape between marks</text><text x={292} y={48} fontSize={16} fontWeight={700} textAnchor="middle" fill="currentColor">{len.toFixed(1)} cm</text></g>
          <text x={345} y={306} fontSize={11} textAnchor="end" fill="currentColor">{S.floor <= 1 ? 'fingers touch the floor' : `fingers ${S.floor} cm off the floor`}</text>
        </svg>
        <div className="min-w-0 space-y-3">
          <Slider label="Bend forward" value={b} min={0} max={100} unit="%" onChange={setB} />
          <Slider label="How far the lumbar spine can open" value={w.s} min={0} max={7.5} step={0.5} unit=" cm" onChange={(v) => setW({ ...w, s: v, who: 'your patient' })} />
          <Slider label="How far the hips can bend" value={w.hip} min={20} max={100} unit="°" onChange={(v) => setW({ ...w, hip: v, who: 'your patient' })} />
          <div className="grid grid-cols-2 gap-2"><Stat label="Gain so far" value={`${(len - 15).toFixed(1)} cm`} tone={full ? (gain < 5 ? RED : GREEN) : undefined} /><Stat label="BASMI part score" value={full ? `${schoberScore(gain)} of 10` : 'full bend'} /></div>
          {full ? <Verdict tone={gain < 3 ? 'stop' : gain < 5 ? 'warn' : 'ok'} title={`${gain.toFixed(1)} cm in ${w.who}. Healthy median ${w.med} cm.`}>{gain < 5 && S.floor <= 5 ? 'The fingers get close to the floor, yet the spine hardly opens: the hips do the work. Trust the tape.' : gain < 5 ? 'A stiff lumbar spine. Repeat it the same way at each visit; the trend matters more than one number.' : 'The lumbar spine opens as it should. A normal test does not rule out early disease.'}</Verdict> : <p className="text-sm text-muted-foreground">Read the test only at the deepest bend, knees straight.</p>}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 2d. ASDAS bench ───────────── */
interface Asd { back: number; stiff: number; glob: number; joint: number; crp: number }
const ASD: { l: string; v: Asd }[] = [{ l: 'Flare', v: { back: 6, stiff: 5, glob: 6, joint: 3, crp: 18 } }, { l: '12 weeks later', v: { back: 3, stiff: 2, glob: 3, joint: 1, crp: 4 } }, { l: 'Teen, 19', v: { back: 7, stiff: 6, glob: 7, joint: 4, crp: 24 } }, { l: 'Pain, normal CRP', v: { back: 8, stiff: 5, glob: 8, joint: 6, crp: 1 } }];
const QS: { k: Exclude<keyof Asd, 'crp'>; l: string; hue: number; w: number }[] = [{ k: 'back', l: 'Back pain', hue: 212, w: 0.12 }, { k: 'stiff', l: 'Length of morning stiffness (10 = 2 hours or more)', hue: 280, w: 0.06 }, { k: 'glob', l: 'How active the disease feels', hue: 28, w: 0.11 }, { k: 'joint', l: 'Joint pain or swelling', hue: 330, w: 0.07 }];
function AsdasBench() {
  const [a, setA] = useState<Asd>(ASD[0].v); const [us, setUs] = useState(true); const [first, setFirst] = useState<number | null>(null); const v = asdasCrp(a.back, a.stiff, a.glob, a.joint, a.crp); const band = asdasBand(v); const used = Math.max(2, a.crp);
  const parts = [...QS.map((q) => ({ l: q.l, hue: q.hue, v: q.w * a[q.k] })), { l: 'CRP', hue: 350, v: 0.58 * Math.log(used + 1) }]; const X = (s: number) => 12 + (clamp(s, 0, 6) / 6) * 336; let run = 0;
  const drop = first === null ? null : first - v;
  return (
    <Frame id="asdas-bench" title="Build an ASDAS" sub="Four answers from 0 to 10 and the CRP. The strip shows how much each part adds." src={['sa-asdas', 'sa-sap']}>
      <Presets items={ASD} onPick={setA} />
      <svg viewBox="0 0 360 122" className="h-auto w-full" role="img" aria-label={`ASDAS ${v.toFixed(1)}, ${BANDS[band].name}`}>
        <title>{`ASDAS ${v.toFixed(1)}, ${BANDS[band].name}`}</title>
        {[[0, 1.3], [1.3, 2.1], [2.1, 3.5], [3.5, 6]].map(([p, q], i) => <g key={i}><rect x={X(p)} width={X(q) - X(p)} y={44} height={18} fill={`hsl(${BANDS[i].hue} 70% 50% / ${band === i ? 0.75 : 0.28})`} /><text x={(X(p) + X(q)) / 2} y={57} fontSize={10} textAnchor="middle" fill="currentColor" fontWeight={band === i ? 700 : 400}>{BANDS[i].name}</text></g>)}
        {[0, 1.3, 2.1, 3.5, 6].map((t) => <text key={t} x={X(t)} y={76} fontSize={10} textAnchor={t === 0 ? 'start' : t === 6 ? 'end' : 'middle'} fill="currentColor">{t}</text>)}
        <path d={`M${X(v)},42l-7,-11h14z`} fill="currentColor" /><text x={clamp(X(v), 20, 340)} y={26} fontSize={16} fontWeight={700} textAnchor="middle" fill="currentColor">{v.toFixed(1)}</text>
        {first !== null && <g><path d={`M${X(first)},42l-5,-8h10z`} fill="none" stroke="currentColor" />{Math.abs(X(first) - X(v)) > 34 && <text x={clamp(X(first), 20, 340)} y={28} fontSize={11} textAnchor="middle" fill="currentColor">{first.toFixed(1)}</text>}</g>}
        {parts.map((p) => { const x = X(run); run += p.v; return <rect key={p.l} x={x} y={88} width={Math.max(0, X(run) - x)} height={14} fill={`hsl(${p.hue} 70% 52%)`} />; })}
        <text x={12} y={118} fontSize={10} fill="currentColor">parts, on the same scale</text>
      </svg>
      <div className="mt-2 grid gap-3 sm:grid-cols-2">
        {QS.map((q) => <Slider key={q.k} label={q.l} value={a[q.k]} min={0} max={10} accent={`hsl(${q.hue} 70% 50%)`} onChange={(x) => setA({ ...a, [q.k]: x })} hint={`${q.w} x ${a[q.k]} = ${(q.w * a[q.k]).toFixed(2)}`} />)}
        <Slider label="CRP" value={us ? round(a.crp / 10, 1) : a.crp} min={us ? 0.1 : 1} max={us ? 8 : 80} step={us ? 0.1 : 1} unit={us ? ' mg/dL' : ' mg/L'} accent={RED} onChange={(x) => setA({ ...a, crp: us ? Math.round(x * 10) : x })} hint={`0.58 x ln(${used} + 1) = ${(0.58 * Math.log(used + 1)).toFixed(2)}${a.crp < 2 ? ' (below 2, so 2 goes in)' : ''}`} />
        <Segmented label="Lab unit" value={us ? 'us' : 'si'} options={[{ v: 'us', l: 'mg/dL (US)' }, { v: 'si', l: 'mg/L' }]} onChange={(x) => setUs(x === 'us')} />
      </div>
      <div className="mt-3 flex flex-wrap gap-2"><Button variant="soft" onClick={() => setFirst(v)}>Save as the first visit</Button>{first !== null && <Button variant="ghost" onClick={() => setFirst(null)}>Clear</Button>}</div>
      <div className="mt-3 space-y-2">
        <Verdict tone={band === 0 ? 'ok' : band === 1 ? 'info' : band === 2 ? 'warn' : 'stop'} title={`ASDAS ${v.toFixed(1)}: ${BANDS[band].name.toLowerCase()} disease activity`}>{a.crp <= 5 && a.back + a.glob >= 12 ? 'High answers with a normal CRP: check for another source of pain before you change the drug. MRI can show whether inflammation is there.' : band >= 2 ? 'At 2.1 or more after two NSAIDs, European guidance opens the door to a biologic.' : 'Below 2.1: hold the plan. If it stays below 1.3 for months, a slow taper can be discussed.'}</Verdict>
        {drop !== null && <Verdict tone={drop >= 1.1 ? 'ok' : 'warn'} title={`Change from the first visit: ${drop >= 0 ? 'down' : 'up'} ${Math.abs(drop).toFixed(1)}`}>{drop >= 2 ? 'A major gain (2.0 or more).' : drop >= 1.1 ? 'An important gain (1.1 or more): continue at 12 weeks.' : 'Under 1.1. At 12 weeks this does not count as a response: ask why before you switch.'}</Verdict>}
        {us && <p className="text-xs text-muted-foreground">If you forgot to convert and typed {round(a.crp / 10, 1)}, the score would read {asdasCrp(a.back, a.stiff, a.glob, a.joint, a.crp / 10).toFixed(1)}.</p>}
      </div>
    </Frame>
  );
}

/* ───────────── 2e. fall in a fused spine ───────────── */
function FusedFall() {
  const [picks, setPicks] = useState<number[]>([]); const [cur, setCur] = useState<number | null>(null); const i = Math.min(picks.length, FALL.length - 1); const over = picks.length >= FALL.length; const S = FALL[i]; const all = cur !== null ? [...picks, cur] : picks; const left = cordLeft(all); const gap = (100 - left) / 100;
  const next = () => { if (cur === null) return; setPicks([...picks, cur]); setCur(null); };
  return (
    <Frame id="fused-fall" title="A small fall, a fused spine" sub="Decide step by step for a man of 71 with a bamboo spine. The function bar is a teaching device, not a forecast." src={['sa-fracture', 'sa-ao', 'sa-boast']}>
      <div className="grid gap-4 md:grid-cols-2">
        <svg viewBox="0 0 360 232" className="h-auto w-full" role="img" aria-label={`Fused neck with a break; function left ${left} percent`}>
          <title>{`Fused neck with a break; function left ${left} percent`}</title>
          {Array.from({ length: 9 }, (_, k) => { const up = k > 4; const a = 16 + k * 5.5; const bx = 92 + k * 15 + k * k * 0.9; const by = 204 - k * 18.5 + k * k * 0.5; const dx = up ? -gap * 13 : 0, dy = up ? -gap * 9 : 0; const rot = a - (up ? gap * 13 : 0); return (
            <g key={k} transform={`translate(${bx + dx} ${by + dy}) rotate(${rot})`}><rect x={-17} y={-8} width={34} height={15} rx={2.5} fill="hsl(40 48% 80%)" stroke="hsl(35 35% 42%)" />{k < 8 && k !== 4 && <path d="M17,-6Q21,-11 18,-16" stroke="hsl(24 88% 48%)" strokeWidth={4} fill="none" strokeLinecap="round" />}<rect x={-34} y={-10} width={9} height={20.5} fill={left > 60 ? 'hsl(48 85% 62%)' : left > 25 ? 'hsl(30 85% 55%)' : RED} /></g>
          ); })}
          <g transform={`translate(${-gap * 13} ${-gap * 9})`}><ellipse cx={294} cy={62} rx={30} ry={26} transform="rotate(42 294 62)" fill="currentColor" fillOpacity={0.13} stroke="currentColor" strokeOpacity={0.35} /></g>
          <path d="M132,131l14,-4l6,6l12,-5l22,6" stroke={RED} strokeWidth={2.5} fill="none" /><text x={196} y={150} fontSize={11} fill={wordTone(RED)}>break, C6 to C7</text>
          <text x={14} y={22} fontSize={11} fill="currentColor">nerve function</text><rect x={14} y={28} width={130} height={12} rx={6} fill="currentColor" fillOpacity={0.12} /><rect x={14} y={28} width={1.3 * left} height={12} rx={6} fill={left > 60 ? GREEN : left > 25 ? AMBER : RED} /><text x={150} y={38} fontSize={11} fontWeight={700} fill="currentColor">{left}%</text>
          <text x={346} y={222} fontSize={11} textAnchor="end" fill="currentColor">{minutes(all)} min since arrival</text>
        </svg>
        <div className="min-w-0 space-y-3">
          {!over ? (
            <>
              <div className="text-xs text-muted-foreground">Step {i + 1} of {FALL.length}: {S.at}</div><p className="text-sm">{S.see}</p><p className="text-sm font-semibold">{S.ask}</p>
              <div className="grid gap-1.5">{S.opts.map((o, k) => <Chip key={o.t} on={cur === k} disabled={cur !== null} tone={cur !== null ? (o.ok ? 'right' : cur === k ? 'wrong' : undefined) : undefined} onClick={() => setCur(k)}>{o.t}</Chip>)}</div>
              {cur !== null && <><Verdict tone={S.opts[cur]?.ok ? 'ok' : 'stop'} title={S.opts[cur]?.why ?? ''} /><Button onClick={next}>{i + 1 === FALL.length ? 'See the outcome' : 'Go on'}</Button></>}
            </>
          ) : (
            <>
              <Verdict tone={left > 80 ? 'ok' : left > 40 ? 'warn' : 'stop'} title={left > 80 ? 'He walks out on a stick' : left > 40 ? 'He lives, with weak hands' : 'The cord is badly hurt'}>{left === 100 ? 'Usual posture, CT, whole spine, early MRI, and a warned anesthesiologist: every step counted.' : 'Look back at the steps marked red. In the published series 14 of 100 got worse after arrival and 18 of 100 died within 3 months.'}</Verdict>
              <ul className="space-y-1 text-sm">{picks.map((p, k) => <li key={k}><b style={{ color: FALL[k].opts[p]?.ok ? wordTone(GREEN) : wordTone(RED) }}>{FALL[k].opts[p]?.ok ? 'Right' : 'Costly'}</b> {FALL[k].at}: {FALL[k].opts[p]?.t}</li>)}</ul>
              <Button variant="outline" onClick={() => { setPicks([]); setCur(null); }}><RotateCcw className="h-4 w-4" /> Play it again</Button>
            </>
          )}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 3a. guideline walker ───────────── */
const NODES: { id: Act; x: number; y: number; w: number; t: string[] }[] = [
  { id: 'nsaid1', x: 12, y: 18, w: 104, t: ['Exercise and', 'first NSAID'] }, { id: 'nsaid2', x: 128, y: 18, w: 104, t: ['Second NSAID,', 'full dose'] }, { id: 'gut', x: 244, y: 18, w: 104, t: ['Bowel symptoms?', 'Test stool first'] },
  { id: 'tnf', x: 12, y: 84, w: 104, t: ['TNF antibody:', 'eye, bowel'] }, { id: 'either', x: 128, y: 84, w: 104, t: ['Either class:', 'spine only'] }, { id: 'il17', x: 244, y: 84, w: 104, t: ['IL-17 blocker:', 'psoriasis'] },
  { id: 'taper', x: 12, y: 150, w: 104, t: ['In remission:', 'stretch, not stop'] }, { id: 'rethink', x: 128, y: 150, w: 104, t: ['No response:', 'still inflamed?'] }, { id: 'swap', x: 244, y: 150, w: 104, t: ['Inflamed: change', 'class, then JAK'] },
];
function AxspaPath() {
  const q = useQuiz<Act>(2); const v = useMemo(() => visit(q.seed), [q.seed]); const lit = q.guess ? v.right : null;
  return (
    <Frame id="axspa-path" title="What would you do at this visit?" sub="New patients without end. The rules follow the 2026 US summary and the 2022 European recommendations." src={['sa-acr26', 'sa-asas22', 'sa-optimise']}>
      <svg viewBox="0 0 360 206" className="h-auto w-full" role="img" aria-label="Treatment map from exercise and an NSAID to biologics and taper">
        <g stroke="currentColor" strokeOpacity={0.35} strokeWidth={1.6} fill="none"><path d="M116,37H128M232,37H244M180,56V84M180,70H64V84M180,70H296V84M180,122V150M64,122V150M296,122V136H180M232,169H244" /></g>
        {NODES.map((n) => { const on = lit === n.id; return <g key={n.id}><rect x={n.x} y={n.y} width={n.w} height={38} rx={9} fill={on ? 'hsl(150 65% 42% / .35)' : 'hsl(var(--muted))'} stroke={on ? GREEN : 'currentColor'} strokeOpacity={on ? 1 : 0.25} strokeWidth={on ? 2.5 : 1} />{n.t.map((t, i) => <text key={t} x={n.x + n.w / 2} y={n.y + 16 + i * 13} fontSize={11} textAnchor="middle" fill="currentColor" fontWeight={i === 0 ? 700 : 400}>{t}</text>)}</g>; })}
      </svg>
      <div className="my-3 rounded-xl border p-3 text-sm">
        <div className="font-semibold">{v.who}</div><ul className="mt-1 list-disc pl-5">{v.lines.map((l) => <li key={l}>{l}</li>)}</ul>
        <div className="mt-2 grid grid-cols-2 gap-2"><Stat label="ASDAS" value={v.asdas.toFixed(1)} tone={v.asdas > 3.5 ? RED : v.asdas >= 2.1 ? AMBER : GREEN} /><Stat label="CRP, mg/L" value={v.crp} tone={v.crp > 5 ? AMBER : undefined} /></div>
      </div>
      <Guess q={q} ask="Next step" right={v.right} options={v.opts.map((o) => ({ v: o, l: ACTS[o] }))} />
      {q.guess && <div className="mt-3 space-y-2"><Verdict tone={q.guess === v.right ? 'ok' : 'stop'} title={ACTS[v.right]}>{v.why}</Verdict><Next onClick={q.next} /></div>}
    </Frame>
  );
}

/* ───────────── 3b. which biologic ───────────── */
const N0: Need = { eye: false, gut: false, skin: false, tnfFailed: false, heart: false, nr: false };
const NEEDS: { l: string; v: Need }[] = [{ l: 'Spine only', v: N0 }, { l: 'Uveitis 3 times', v: { ...N0, eye: true } }, { l: 'Crohn disease', v: { ...N0, gut: true } }, { l: 'Psoriasis', v: { ...N0, skin: true } }, { l: 'TNF blocker failed, 61, smoker', v: { ...N0, tnfFailed: true, heart: true } }];
const MARK: Record<string, { s: string; t: string; hue: number }> = { '2': { s: '++', t: 'preferred', hue: 150 }, '1': { s: '+', t: 'helps', hue: 95 }, '0': { s: '?', t: 'little data', hue: 215 }, '-1': { s: 'no', t: 'weak', hue: 32 }, '-2': { s: 'x', t: 'avoid if active', hue: 350 } };
function WhichBiologic() {
  const [n, setN] = useState<Need>(NEEDS[1].v); const [pick, setPick] = useState<string>('ada'); const list = useMemo(() => DRUGS.map((d) => ({ d, f: fits(d, n) })).sort((a, b) => b.f.score - a.f.score), [n]); const best = list[0].f.score; const D = DRUGS.find((d) => d.id === pick) ?? DRUGS[0]; const F0 = fits(D, n);
  return (
    <Frame id="which-biologic" title="Which drug fits this person?" sub="Turn on what the patient has. The list sorts itself, best fit first. The bars show ASAS40 responders per 100: placebo gray, extra from the drug in color." src={['sa-acr26', 'sa-asas22', 'sa-uvereg', 'sa-uvebim', 'sa-rinvoq', 'sa-xeljanz']}>
      <Presets items={NEEDS} onPick={setN} label="Patient:" />
      <div className="mb-3 flex flex-wrap gap-1.5">
        {([['eye', 'Repeated uveitis'], ['gut', 'Active bowel disease'], ['skin', 'Marked psoriasis'], ['nr', 'Non-radiographic'], ['tnfFailed', 'TNF blocker failed'], ['heart', 'Over 65, or heart risk or smoking']] as [keyof Need, string][]).map(([k, l]) => <Chip key={k} on={n[k]} onClick={() => setN({ ...n, [k]: !n[k] })}>{n[k] ? '✓ ' : ''}{l}</Chip>)}
      </div>
      <div className="space-y-1.5" aria-live="polite">
        {list.map(({ d, f }) => { const t = n.nr ? d.nr : d.r; const bad = f.score < 1; return (
          <button key={d.id} type="button" aria-pressed={pick === d.id} onClick={() => setPick(d.id)} className={cn('block w-full rounded-xl border p-2 text-left transition', pick === d.id ? 'border-primary bg-primary/10' : 'hover:bg-muted', bad && 'opacity-90')}>
            <div className="flex flex-wrap items-center justify-between gap-x-2"><span className="text-sm font-semibold">{d.name} <span className="font-normal text-muted-foreground">{d.cls}</span></span><span className="text-xs font-bold" style={{ color: wordTone(bad ? RED : f.score === best ? GREEN : AMBER) }}>{bad ? 'poor choice' : f.score === best ? 'best fit' : 'possible'}</span></div>
            <div className="mt-1 grid items-center gap-2 sm:grid-cols-[1fr_auto]">
              <svg viewBox="0 0 200 14" className="h-auto w-full" role="img" aria-label={t ? `${t[0]} of 100 respond, placebo ${t[1]}` : 'no figure checked here'}><rect width={200} height={14} rx={4} fill="currentColor" fillOpacity={0.08} />{t && <><rect width={t[1] * 3.2} height={14} rx={4} fill="currentColor" fillOpacity={0.35} /><rect x={t[1] * 3.2} width={(t[0] - t[1]) * 3.2} height={14} fill={BLUE} /></>}<text x={t ? t[0] * 3.2 + 4 : 6} y={11} fontSize={10} fill="currentColor">{t ? `${t[0]}${t[0] < 50 ? ` v ${t[1]}` : ''}` : n.nr ? 'not shown here' : 'no figure here'}</text></svg>
              <span className="flex gap-1 text-[11px]">{([['eye', d.eye], ['gut', d.gut], ['skin', d.skin]] as [string, number][]).map(([k, s]) => { const m = MARK[String(s)]; return <span key={k} title={`${k}: ${m.t}`} className="rounded px-1 py-0.5" style={{ background: `hsl(${m.hue} 65% 50% / .22)` }}>{k} {m.s}</span>; })}</span>
            </div>
          </button>
        ); })}
      </div>
      <div className="mt-1 text-xs text-muted-foreground">++ preferred, + helps, ? little data, no = weak, x = avoid if active. Trials differ, so compare each drug with its own placebo.</div>
      <div className="mt-3"><Verdict tone={F0.score < 1 ? 'stop' : F0.score === best ? 'ok' : 'warn'} title={`${D.name}: ${F0.why.join('; ')}`}><div>{D.note}</div><div>Children: {D.child}</div></Verdict></div>
      <p className="mt-2 text-xs text-muted-foreground">Before the first dose: <Go id="before-you-suppress">infection checks and vaccines</Go>. Drug class details: <Go id="biologics-jak">biologics and JAK inhibitors</Go>.</p>
    </Frame>
  );
}

/* ───────────── 3c. a year of NSAID ───────────── */
const NSP: { l: string; v: { who: string; m: number; g: number; flags: string[] } }[] = [
  { l: 'Man, 26, healthy', v: { who: 'A healthy man of 26', m: 1, g: 1, flags: [] } }, { l: 'Woman, 47, smoker, high pressure', v: { who: 'A woman of 47 who smokes and has high blood pressure', m: 8, g: 2, flags: ['Check blood pressure after 2 to 4 weeks: any NSAID can raise it.'] } }, { l: 'Man, 68, past ulcer', v: { who: 'A man of 68 with a past bleeding ulcer', m: 20, g: 14, flags: ['A past bleed is the strongest reason to look for another plan.', 'Ask about aspirin, blood thinners and kidney function.'] } }, { l: 'Woman, 30, trying for a baby', v: { who: 'A woman of 30 planning a pregnancy', m: 1, g: 1, flags: ['No NSAID from 30 weeks; from 20 weeks only the lowest dose for the shortest time.'] } },
];
function NsaidYear() {
  const [w, setW] = useState(NSP[1].v); const [d, setD] = useState<Ns>('cox'); const [daily, setDaily] = useState(true); const r = nsaidYear(d, w.m, w.g, daily ? 1 : 0.4); const n = NSAIDS[d]; const show = (x: number) => (x < 0.95 ? 'under 1' : String(Math.round(x)));
  return (
    <Frame id="nsaid-year" title="A year on an NSAID" sub="Extra harms per 1,000 people like this one. The ratios come from the CNT analysis of high doses; the starting risks are teaching values that you can move. On-demand use is drawn as 40% of the exposure." src={['sa-cnt', 'sa-enradas', 'sa-naprosyn', 'sa-celebrex']}>
      <Presets items={NSP} onPick={setW} label="Person:" />
      <div className="grid gap-3 sm:grid-cols-2"><Segmented label="Drug, high dose" value={d} options={(Object.keys(NSAIDS) as Ns[]).map((v) => ({ v, l: NSAIDS[v].name }))} onChange={setD} /><Segmented label="How it is taken" value={daily ? 'd' : 'o'} options={[{ v: 'd', l: 'Every day' }, { v: 'o', l: 'On demand' }]} onChange={(v) => setDaily(v === 'd')} />
        <Slider label="Major vascular events a year without it" value={w.m} min={0} max={30} unit=" per 1,000" onChange={(v) => setW({ ...w, m: v })} /><Slider label="Serious upper gut events a year without it" value={w.g} min={0} max={20} unit=" per 1,000" onChange={(v) => setW({ ...w, g: v })} /></div>
      <div className="mt-3"><Crowd n={1000} title={`${n.name}: extra harms in 1,000 people over a year`} groups={[{ count: w.m, label: 'vascular event anyway', hue: 215 }, { count: r.mve, label: 'extra vascular event', hue: 350 }, { count: w.g, label: 'gut event anyway', hue: 175 }, { count: r.gi, label: 'extra gut event', hue: 32 }]} /></div>
      <div className="mt-3 grid grid-cols-2 gap-2"><Stat label="Extra vascular events" value={show(r.mve)} tone={r.mve >= 1 ? RED : GREEN} /><Stat label="Extra gut events" value={show(r.gi)} tone={r.gi >= 5 ? RED : r.gi >= 1 ? AMBER : GREEN} /></div>
      <div className="mt-3 space-y-2">
        <Verdict tone={r.mve + r.gi > 15 ? 'stop' : r.mve + r.gi > 3 ? 'warn' : 'info'} title={`${w.who}, ${n.name.toLowerCase()} ${daily ? 'every day' : 'on demand'}`}>{d === 'nap' ? 'Naproxen: no clear rise in vascular events, but about four times the gut events.' : d === 'ibu' ? 'Ibuprofen: about four times the gut events; its vascular ratio of 1.4 is uncertain (0.9 to 2.3).' : 'About a third more vascular events, and fewer gut events than naproxen or ibuprofen.'} Heart failure roughly doubles with every NSAID.</Verdict>
        {w.flags.map((x) => <Verdict key={x} tone="warn" title={x} />)}
        <p className="text-sm text-muted-foreground">What it buys: less pain and stiffness. What it does not buy: slower fusion. In ENRADAS the film score rose 1.28 points with daily and 0.79 with on-demand diclofenac over 2 years.</p>
      </div>
    </Frame>
  );
}

/* ───────────── 3d. ASAS40 crowds ───────────── */
function Asas40() {
  const [i, setI] = useState(0); const [g, setG] = useState(30); const [show, setShow] = useState(false); const T = TRIALS[clamp(i, 0, TRIALS.length - 1)]; const extra = T.on - T.pbo;
  return (
    <Frame id="asas40" title="A hundred patients, sixteen weeks" sub="ASAS40 means at least 40% and 2 points better in three of four areas. Many get better on placebo as well." src={['sa-coastv', 'sa-coastx', 'sa-cosentyx', 'sa-bimzelx', 'sa-axis1', 'sa-axis2', 'sa-tofa']}>
      <div className="mb-3 flex flex-wrap gap-1.5">{TRIALS.map((t, k) => <Chip key={t.id} on={i === k} onClick={() => { setI(k); setShow(false); }}>{t.name}</Chip>)}</div>
      <p className="text-sm text-muted-foreground">{T.trial}: {T.who}. Judged at week {T.wk}.</p>
      <div className="my-3 rounded-xl border p-3"><Slider label="Your guess: how many of 100 respond because of the drug, beyond placebo?" value={g} min={0} max={60} onChange={setG} /><div className="mt-2"><Button variant={show ? 'soft' : 'primary'} onClick={() => setShow((s) => !s)}>{show ? 'Hide' : 'Show the trial'}</Button></div></div>
      {show && (
        <div className="space-y-3">
          <Crowd n={100} title={`${T.name}: ${T.on} of 100 respond, ${T.pbo} on placebo`} groups={[{ count: T.pbo, label: 'would respond on placebo', hue: 215 }, { count: extra, label: 'respond because of the drug', hue: 150 }]} />
          <div className="grid grid-cols-3 gap-2"><Stat label="On the drug" value={`${T.on}%`} tone={GREEN} /><Stat label="On placebo" value={`${T.pbo}%`} /><Stat label="Treat for one more" value={nnt(T.on, T.pbo)} /></div>
          <Verdict tone={Math.abs(g - extra) <= 5 ? 'ok' : 'info'} title={`${extra} more per 100. You said ${g}.`}>About {100 - T.on} of 100 do not reach ASAS40 by week {T.wk}. Many of them gain less but still gain. That is why the ASDAS at 12 weeks and an honest talk decide, not hope.</Verdict>
          <svg viewBox={`0 0 360 ${TRIALS.length * 22 + 18}`} className="h-auto w-full" role="img" aria-label="All trials: responders on drug and placebo">
            {TRIALS.map((t, k) => { const y = k * 22 + 4; const x = (v: number) => 176 + v * 3; return <g key={t.id}><text x={170} y={y + 11} fontSize={10} textAnchor="end" fill="currentColor" fontWeight={k === i ? 700 : 400}>{t.name}</text><line x1={x(t.pbo)} x2={x(t.on)} y1={y + 7} y2={y + 7} stroke={GREEN} strokeWidth={k === i ? 5 : 3} strokeOpacity={k === i ? 1 : 0.5} /><circle cx={x(t.pbo)} cy={y + 7} r={4} fill="hsl(215 20% 55%)" /><circle cx={x(t.on)} cy={y + 7} r={5} fill={GREEN} /></g>; })}
            {[0, 20, 40, 60].map((v) => <text key={v} x={176 + v * 3} y={TRIALS.length * 22 + 14} fontSize={10} textAnchor="middle" fill="currentColor">{v}</text>)}
          </svg>
          <p className="text-xs text-muted-foreground">Gray dot placebo, green dot drug. Different trials took different patients: read the length of each line, not the height of the green dots.</p>
        </div>
      )}
    </Frame>
  );
}

export const TOOLS_SA: Record<string, () => ReactElement> = {
  'back-night': () => <BackNight />,
  'back-pain-odds': () => <BackPainOdds />,
  'b27-truth': () => <B27Truth />,
  'si-grader': () => <SiGrader />,
  'spine-years': () => <SpineYears />,
  'bony-bridge': () => <BonyBridge />,
  'schober-tape': () => <SchoberTape />,
  'asdas-bench': () => <AsdasBench />,
  'fused-fall': () => <FusedFall />,
  'axspa-path': () => <AxspaPath />,
  'which-biologic': () => <WhichBiologic />,
  'nsaid-year': () => <NsaidYear />,
  'asas40': () => <Asas40 />,
};
