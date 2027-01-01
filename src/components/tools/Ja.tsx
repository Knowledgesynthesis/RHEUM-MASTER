/* eslint-disable react-refresh/only-export-components */
import { useMemo, useState, type ReactElement, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Pause, Play, RotateCcw, Shuffle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Segmented, Slider, Toggle, Verdict } from '@/components/ui/Controls';
import { Cite } from '@/components/ui/Cite';
import { Plot } from '@/components/ui/Plot';
import { Trend, Key } from '@/components/care/Trend';
import { Crowd } from '@/components/care/Crowd';
import { YearRing } from '@/components/care/YearRing';
import { JointMap, JointKey, cycle } from '@/components/joint/JointMap';
import { both, one, type Marks } from '@/lib/joints';
import { TONES, lesionColor, rng } from '@/lib/skin';
import { useClock } from '@/lib/useClock';
import { pathOf } from '@/lib/plot';
import { cn, wordTone } from '@/lib/utils';
import { Frame, Stat } from './Frame';
import {
  CUTS, DOSES, LADDER, rungNow, START, EYE_ACT, FEVER_FITS, FEVER_NAME, MIMIC_NAME, PATH_NAME, RX_NAME, SUN, TYPE_NAME, autopilot, bandOf, bsa, cjadas10, countAt, esrPts, eyeCase, eyeCourse, eyeInterval, eyeStep, exclusions, feverCase, flared, jadas10, jiaChild, legAdvice, legDiff, marksAt, mas2016, masCase, mimicCase, quietMonths, rashAt, regained, round, spread, sunGrade, temp, toF, yearAt,
  type Band, type Eye, type EyeAct, type EyeDrug, type EyeType, type Fever, type JType, type Kind, type Labs, type Mimic, type Rx, type Stage,
} from '@/lib/clinical/ja';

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
const optionsOf = <T extends string>(r: Record<T, string>) => (Object.keys(r) as T[]).map((v) => ({ v, l: r[v] }));
const Next = ({ onClick, children = 'Next patient' }: { onClick: () => void; children?: ReactNode }) => <Button variant="outline" onClick={onClick}><Shuffle className="h-4 w-4" /> {children}</Button>;
const Rows = ({ rows }: { rows: [string, string, boolean?][] }) => <dl className="space-y-1 text-sm">{rows.map(([a, b, hot]) => <div key={a} className="flex justify-between gap-3 border-b border-dashed pb-1"><dt className="shrink-0 text-muted-foreground">{a}</dt><dd className={cn('text-right font-medium', hot && 'text-rose-600 dark:text-rose-400')}>{b}{hot ? ' •' : ''}</dd></div>)}</dl>;
const Small = ({ children }: { children: ReactNode }) => <p className="mt-2 text-xs text-muted-foreground">{children}</p>;

/* ───────────── 1a. seven names ───────────── */
const TYPES = optionsOf(TYPE_NAME);
const LETTER: Record<string, string> = { a: 'psoriasis, own or first-degree relative', b: 'B27-positive boy over 6', c: 'spondyloarthritis in a first-degree relative', d: 'RF positive twice', e: 'systemic arthritis' };
function SorterTool() {
  const q = useQuiz<JType>(2); const [m, setM] = useState(6); const c = useMemo(() => jiaChild(q.seed), [q.seed]); const { f } = c; const marks = marksAt(c.course, m); const n = countAt(c.course, m); const x = exclusions(f);
  const skin = [f.psor && 'psoriasis behind the ears', f.nail && 'pits in 4 nails', f.dact && 'a whole swollen digit', f.fever && f.sysSign && 'pink spots with the fever'].filter(Boolean).join(', ') || 'clear';
  const fam = [f.psorFam && 'father has psoriasis', f.famSpa && 'mother has ankylosing spondylitis'].filter(Boolean).join(', ') || 'nothing relevant';
  return (
    <Frame id="jia-sorter" title="Name the arthritis" sub="Move through the first year, read the row of clues, then choose. Endless children." src={['ja-ilar', 'ja-sur', 'ja-excl', 'ja-mac']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0">
          <JointMap marks={marks} axial entheses title={`${f.boy ? 'Boy' : 'Girl'}, ${f.age} years: joints at month ${m}`} />
          <JointKey />
          <Slider label="Months since the start" value={m} min={1} max={12} unit=" months" onChange={setM} />
          <svg viewBox="0 0 360 58" className="mt-2 h-auto w-full" role="img" aria-label={`${n} joints at month ${m}`}>
            <title>{`${n} joints at month ${m}`}</title>
            {Array.from({ length: 12 }, (_, i) => { const k = countAt(c.course, i + 1); const h = Math.min(30, k * 2.6); return <g key={i}><rect opacity={i + 1 <= m ? 1 : 0.25} x={12 + i * 28.4} y={38 - (i + 1 <= m ? h : 2)} width={22} height={i + 1 <= m ? h : 2} rx={2} fill={hsl(k > 4 ? 352 : 204)} />{i + 1 <= m && <text x={23 + i * 28.4} y={34 - h} fontSize={10} textAnchor="middle" fill="currentColor">{k}</text>}<text x={23 + i * 28.4} y={51} fontSize={10} textAnchor="middle" fill="currentColor" opacity={0.75}>{i + 1}</text></g>; })}
            <path d="M180.6,4V42" stroke="currentColor" strokeDasharray="3 3" strokeOpacity={0.7} /><text x={176} y={10} fontSize={10} textAnchor="end" fill="currentColor">these months set the name</text>
          </svg>
        </div>
        <div className="min-w-0 space-y-3">
          <Rows rows={[
            ['Child', `${f.boy ? 'boy' : 'girl'}, onset at ${f.age}`], ['Fever', f.fever ? '104 °F (40 °C) once a day, 3 weeks' : 'none', f.fever], ['Skin and nails', skin, skin !== 'clear'], ['Heels, kneecaps', f.enth ? 'tender insertions' : 'free', f.enth], ['Low back', f.si ? 'stiff at night, sacroiliac pain' : 'free', f.si], ['Family', fam, fam !== 'nothing relevant'],
            ['RF', f.rf2 ? 'positive, again after 3 months' : 'negative', f.rf2], ['ANA', c.ana ? '1:320' : 'negative'], ['HLA-B27', f.b27 ? 'positive' : 'negative', f.b27], ['CRP', `${c.crp} mg/L`, c.crp > 10]]} />
          <Guess q={q} options={TYPES} right={c.type} ask="Which type is it?" />
        </div>
      </div>
      {q.guess && (
        <div className="mt-3 space-y-3">
          <Verdict tone={q.guess === c.type ? 'ok' : 'stop'} title={`${TYPE_NAME[c.type]}. ${c.key}`}>
            <ul className="list-disc space-y-0.5 pl-4">
              <li>Joints: {countAt(c.course, 6)} by month 6, {countAt(c.course, 12)} by month 12.</li>
              {c.blocked.map((b) => <li key={b}>Not allowed: {b}.</li>)}
              <li>{c.type === 'era' || c.type === 'psa' ? 'The count alone would give a joint-count name too. The named pattern goes first.' : c.type === 'und' ? 'The treatment is the same as for other children with these joints.' : c.ana ? 'ANA is not part of the rule. It sets the eye checks.' : 'A negative ANA changes nothing in the name.'}</li>
            </ul>
          </Verdict>
          <div className="flex flex-wrap gap-1.5 text-xs">{(Object.keys(LETTER) as (keyof typeof x)[]).map((k) => <span key={k} className={cn('rounded-lg border px-2 py-1', x[k] ? 'border-rose-500 bg-rose-500/10 font-semibold' : 'opacity-60')}>{k}: {LETTER[k]}{x[k] ? ' (present)' : ''}</span>)}</div>
          <Next onClick={() => { q.next(); setM(6); }}>Next child</Next>
        </div>
      )}
    </Frame>
  );
}

/* ───────────── 1b. what it is not ───────────── */
function DayClock({ hours, title }: { hours: number[]; title: string }) {
  const c = 90; const at = (h: number, r: number) => { const a = (h / 24) * 2 * Math.PI - Math.PI / 2; return [c + Math.cos(a) * r, c + Math.sin(a) * r]; };
  const wedge = (h: number, r: number) => { const [a, b] = at(h + 0.06, 26), [d, e] = at(h + 0.06, r), [f, g] = at(h + 0.94, r), [i, j] = at(h + 0.94, 26); return `M${a.toFixed(1)},${b.toFixed(1)}L${d.toFixed(1)},${e.toFixed(1)}A${r},${r} 0 0 1 ${f.toFixed(1)},${g.toFixed(1)}L${i.toFixed(1)},${j.toFixed(1)}A26,26 0 0 0 ${a.toFixed(1)},${b.toFixed(1)}Z`; };
  return (
    <svg viewBox="0 0 180 180" className="mx-auto h-auto w-full max-w-[230px]" role="img" aria-label={title}>
      <title>{title}</title>
      <path d={`M${c},${c}L${at(20, 74).map((v) => v.toFixed(1)).join(',')}A74,74 0 0 1 ${at(6, 74).map((v) => v.toFixed(1)).join(',')}Z`} fill={hsl(240, 40, 40)} opacity={0.16} />
      <circle cx={c} cy={c} r={74} fill="none" stroke="currentColor" strokeOpacity={0.2} />
      {hours.map((v, h) => <path key={h} d={wedge(h, 27 + v * 4.5)} fill={hsl(50 - v * 5, 85, 52)} opacity={v < 0.4 ? 0.25 : 0.95} />)}
      {[0, 6, 12, 18].map((h) => { const [x, y] = at(h, 82); return <text key={h} x={x} y={y + 4} fontSize={11} textAnchor="middle" fill="currentColor">{h === 0 ? '12a' : h === 12 ? '12p' : h === 6 ? '6a' : '6p'}</text>; })}
      <text x={c} y={c + 4} fontSize={11} textAnchor="middle" fill="currentColor">pain</text>
    </svg>
  );
}
function NotJiaTool() {
  const q = useQuiz<Mimic>(1); const c = useMemo(() => mimicCase(q.seed), [q.seed]);
  return (
    <Frame id="not-jia" title="Is it JIA at all?" sub="The clock shows when it hurts: long wedges mean more pain, the dark half is the night." src={['ja-leuk', 'ja-ilar']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="grid min-w-0 items-center gap-2 sm:grid-cols-2"><JointMap marks={c.marks} title="Sore and swollen joints" /><DayClock hours={c.hours} title="Pain over 24 hours" /></div>
        <div className="min-w-0 space-y-3"><p className="text-sm font-medium">{c.boy ? 'Boy' : 'Girl'}, {c.age}. Duration: {c.weeks}.</p><Rows rows={c.rows.map(([a, b, h]) => [a, b, q.guess ? h : false])} /></div>
      </div>
      <div className="mt-3"><Guess q={q} options={optionsOf(MIMIC_NAME)} right={c.dx} ask="What is most likely?" /></div>
      {q.guess && <div className="mt-3 space-y-3"><Verdict tone={q.guess === c.dx ? 'ok' : 'stop'} title={`${MIMIC_NAME[c.dx]}: ${c.next}`}>{c.clue}{c.dx === 'leukemia' && ' In 277 children, low white cells, platelets of 150 to 250 and night pain together were 100% sensitive and 85% specific.'} {c.dx === 'septic' && <Go id="hot-joint">The hot joint</Go>}{(c.dx === 'grow' || c.dx === 'thorn') && <Go id="limping-child">The limping child</Go>}</Verdict><Next onClick={q.next}>Next child</Next></div>}
    </Frame>
  );
}

/* ───────────── 1c. will it spread? ───────────── */
function SpreadTool() {
  const q = useQuiz<'stay' | 'ext'>(3); const [m, setM] = useState(6); const c = useMemo(() => spread(q.seed), [q.seed]); const right = c.ext ? 'ext' : 'stay'; const now = q.guess ? m : 6;
  const marks: Marks = Object.fromEntries(c.first.map((j) => [j, 'both' as const])); if (q.guess && c.counts[now] > c.first.length) Object.assign(marks, Object.fromEntries(Object.keys({ ...both(['pip2', 'mcp2', 'knee', 'wrist']), ...both(['pip3', 'ankle']) }).filter((k) => !marks[k]).slice(0, c.counts[now] - c.first.length).map((k) => [k, 'both' as const])));
  return (
    <Frame id="jia-spread" title="Four joints or fewer: will it stay so?" sub="Six months of few joints. Guess, then run the next 18 months." src={['ja-mac']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0"><JointMap marks={marks} title={`Joints at month ${now}`} /></div>
        <div className="min-w-0 space-y-3">
          <Trend title="Active joints ever involved over 24 months" series={[{ name: 'joints', hue: c.counts[now] > 4 ? 352 : 204, dots: true, pts: c.counts.slice(0, now + 1).map((v, i) => [i, v]) }]} x={[0, 24]} y={[0, 12]} xTicks={[0, 6, 12, 18, 24]} yTicks={[0, 4, 8, 12]} xLabel="months" yLabel="joints" band={{ lo: 0, hi: 4, label: 'oligo: 4 or fewer' }} marks={[{ t: 6, label: 'name set' }]} />
          <p className="text-sm">First joints: {c.risk ? 'an ankle or a wrist is among them.' : 'knee, no ankle, no wrist.'} About half of all children with oligoarthritis extend.</p>
          <Guess q={q} options={[{ v: 'stay', l: 'Stays persistent' }, { v: 'ext', l: 'Extends' }]} right={right} ask="Your bet?" />
          {q.guess && <Slider label="Month" value={now} min={6} max={24} unit=" months" onChange={setM} />}
        </div>
      </div>
      {q.guess && <div className="mt-3 space-y-3"><Verdict tone={c.ext ? 'warn' : 'ok'} title={c.ext ? `Extends from month ${c.when}: treat like polyarthritis` : 'Persistent: 4 joints or fewer'}>{c.ext ? 'The name becomes extended oligoarthritis. A drug for the whole body is due, methotrexate first or a TNF blocker.' : 'Injections and a short NSAID course often do. Keep counting joints, and keep the eye dates.'} In this model the chance to extend was {c.chance} in 100 ({c.risk ? 'ankle or wrist early' : 'no early ankle or wrist'}): the half is from the review, the split between the two groups is ours. {c.ext !== c.risk && 'One child can go against the odds.'}</Verdict><Next onClick={() => { q.next(); setM(6); }}>Next child</Next></div>}
    </Frame>
  );
}

/* ───────────── 1d. leg length ───────────── */
function Leg({ x, len, sick, plate, name }: { x: number; len: number; sick: boolean; plate: number; name: string }) {
  const top = 22, fem = len * 0.54, tib = len - fem, kn = top + fem; const hot = hsl(352);
  return (
    <g>
      <circle cx={x} cy={top} r={8} className="fill-muted" stroke="currentColor" strokeOpacity={0.5} />
      <path d={`M${x - 5},${top + 6}L${x - 5},${kn - 14}Q${x - 12},${kn - 8} ${x - 12},${kn - 3}H${x + 12}Q${x + 12},${kn - 8} ${x + 5},${kn - 14}L${x + 5},${top + 6}Z`} className="fill-muted" stroke="currentColor" strokeOpacity={0.5} />
      <path d={`M${x - 12},${kn + 3}H${x + 12}Q${x + 10},${kn + 12} ${x + 5},${kn + 18}L${x + 4},${kn + tib - 8}H${x - 4}L${x - 5},${kn + 18}Q${x - 10},${kn + 12} ${x - 12},${kn + 3}Z`} className="fill-muted" stroke="currentColor" strokeOpacity={0.5} />
      {sick && <ellipse cx={x} cy={kn} rx={20} ry={14} fill={hot} opacity={0.28} />}
      {[kn - 9, kn + 9].map((y) => <path key={y} d={`M${x - 10},${y}H${x + 10}`} stroke={plate > 0.05 ? (sick ? hot : hsl(204)) : 'currentColor'} strokeOpacity={plate > 0.05 ? 1 : 0.25} strokeWidth={Math.max(1, plate * 4)} />)}
      <path d={`M${x - 5},${kn + tib - 7}H${x + 5}L${x + 18},${kn + tib + 2}H${x - 6}Z`} className="fill-muted" stroke="currentColor" strokeOpacity={0.5} />
      <text x={x} y={12} fontSize={10.5} textAnchor="middle" fill="currentColor">{name}</text>
    </g>
  );
}
function LegTool() {
  const [on, setOn] = useState(3); const [act, setAct] = useState(5); const [boy, setBoy] = useState(false); const [age, setAge] = useState(7);
  const end = boy ? 16 : 14; const A = Math.max(on, Math.min(17, age)); const d = legDiff(on, act, A, boy); const base = 96 + (Math.min(A, end) / 16) * 66; const early = legDiff(on, Math.min(act, 0.5), A, boy);
  const line = (a: number): [number, number][] => Array.from({ length: 81 }, (_, i) => on + ((17 - on) * i) / 80).map((g) => [g, legDiff(on, a, g, boy)]);
  const open = Math.max(0, Math.min(1, (end - A) / 5)); const sickOpen = on >= 9 && act >= 1 && A > on + 1 ? 0 : open;
  return (
    <Frame id="leg-length" title="One hot knee, two legs" sub="The knee drives most of the growth of the leg. Move the age at onset across 9 and watch the difference change its sign." src={['ja-leg', 'ja-leg2', 'ja-leg3']}>
      <Presets items={[{ l: 'Onset at 3, 5 years active', v: [3, 5, 8] }, { l: 'Onset at 3, injected early', v: [3, 0.5, 8] }, { l: 'Onset at 11', v: [11, 4, 15] }]} onPick={([a, b, c]) => { setOn(a); setAct(b); setAge(c); }} />
      <div className="grid gap-4 md:grid-cols-2">
        <svg viewBox="0 0 360 216" className="h-auto w-full" role="img" aria-label={`Leg difference ${d.toFixed(1)} centimeters`}>
          <title>{`Leg difference ${d.toFixed(1)} centimeters`}</title>
          <Leg x={96} len={base + d * 7} sick={act > 0 && A < on + act} plate={sickOpen} name="knee with arthritis" /><Leg x={196} len={base} sick={false} plate={open} name="other leg" />
          {(() => { const y1 = 22 + base + d * 7, y2 = 22 + base; return <g stroke={hsl(28, 90)} strokeWidth={1.5}><line x1={70} x2={262} y1={y1 + 3} y2={y1 + 3} strokeDasharray="4 3" /><line x1={170} x2={262} y1={y2 + 3} y2={y2 + 3} strokeDasharray="4 3" />{Math.abs(d) > 0.15 && <path d={`M252,${y1 + 3}V${y2 + 3}`} />}</g>; })()}
          <text x={268} y={22 + base + d * 3.5 + 1} fontSize={14} fontWeight={700} fill={wordTone(hsl(28, 90, 45))}>{`${d > 0 ? '+' : ''}${d.toFixed(1)} cm`}</text>
          <text x={268} y={22 + base + d * 3.5 + 15} fontSize={10} fill="currentColor">{d > 0.1 ? 'longer' : d < -0.1 ? 'shorter' : 'equal'}</text>
          <text x={4} y={208} fontSize={10} fill="currentColor" opacity={0.7}>Difference drawn larger than life.</text>
        </svg>
        <div className="space-y-3">
          <Slider label="Arthritis starts at" value={on} min={1} max={14} unit=" years" onChange={(v) => { setOn(v); setAge((a) => Math.max(v, a)); }} />
          <Slider label="Knee stays active for" value={act} min={0} max={10} step={0.5} unit=" years" onChange={setAct} />
          <Slider label="Age now" value={A} min={on} max={17} unit=" years" onChange={setAge} />
          <Segmented label="Growth ends at about" value={boy ? 'b' : 'g'} options={[{ v: 'g', l: 'Girl: 14' }, { v: 'b', l: 'Boy: 16' }]} onChange={(v) => setBoy(v === 'b')} />
        </div>
      </div>
      <Trend title="Leg length difference by age" series={[{ name: 'this child', hue: 352, pts: line(act) }, { name: 'injected early', hue: 150, dash: true, pts: line(Math.min(act, 0.5)) }]} x={[on, 17]} y={[-5, 4]} yTicks={[-4, -2, 0, 2, 4]} xLabel="age, years" yLabel="cm, + is longer" band={{ lo: -2, hi: 2 }} now={A} h={190} />
      <Key items={[{ label: 'this child', hue: 352 }, { label: 'quiet within 6 months', hue: 150, dash: true }]} /><p className="text-xs text-muted-foreground">Green band: under 2 cm, a shoe lift at most.</p>
      <div className="mt-3"><Verdict tone={Math.abs(d) >= 2 ? 'stop' : Math.abs(d) >= 0.5 ? 'warn' : 'ok'} title={legAdvice(d)}>{on < 9 ? 'Before 9 the inflamed knee grows faster. In the long series no child passed 3 cm, most of it came in the first 3 to 4 years, and it can shrink later.' : 'From 9 on the growth plates of the inflamed knee can close early, so the leg falls behind until the other one stops as well.'} Quiet within 6 months it would be {early.toFixed(1)} cm.</Verdict></div>
      <Small>Teaching model. Size and sign follow a 1981 series of 36 children followed to full growth; the loss after early closure uses about 1.6 cm of growth a year at the knee, a rule of thumb.</Small>
    </Frame>
  );
}

/* ───────────── 2a. the ladder ───────────── */
const KINDS: { v: Kind; l: string }[] = [{ v: 'few', l: '1 to 4 joints' }, { v: 'many', l: '5 or more' }, { v: 'heel', l: 'Heels, entheses' }, { v: 'digit', l: 'Sausage digit' }, { v: 'jaw', l: 'Jaw' }, { v: 'sys', l: 'Systemic' }];
const STAGES: { v: Stage; l: string }[] = [{ v: 'new', l: 'New' }, { v: 'second', l: 'Step 1 failed' }, { v: 'third', l: 'Step 2 failed' }, { v: 'fourth', l: 'Step 3 failed' }];
const KIND_MARKS: Record<Kind, Marks> = { few: one(['knee'], 'l'), many: { ...both(['wrist', 'mcp2', 'pip3', 'knee', 'ankle']) }, heel: { ...both(['achilles', 'patella'], 'tender'), ...one(['ankle'], 'r') }, digit: { ...one(['mtp3', 'toe3'], 'r'), ...one(['knee'], 'l') }, jaw: { ...both(['tmj']), ...one(['wrist'], 'r') }, sys: { ...both(['wrist', 'knee']) } };
const RISKS = ['hip, ankle, wrist, jaw or sacroiliac joint', 'erosion on a film', 'RF or anti-CCP positive', 'high CRP or ESR', 'long delay before diagnosis'];
function RegimenTool() {
  const [k, setK] = useState<Kind>('few'); const [st, setSt] = useState<Stage>('new'); const [risk, setRisk] = useState<string[]>([]); const at = rungNow(k, st, risk.length > 0); const L = LADDER[k]; const now = L[at];
  return (
    <Frame id="child-regimen" title="Where on the ladder?" sub="The ACR steps of 2026. Choose the pattern, what has failed and the risk features." src={['ja-acr26', 'ja-acr26n']}>
      <Segmented label="Pattern" value={k} options={KINDS} onChange={setK} />
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="min-w-0"><JointMap marks={KIND_MARKS[k]} entheses={k === 'heel'} title={`Example: ${KINDS.find((x) => x.v === k)?.l ?? ''}`} /></div>
        <div className="min-w-0 space-y-3">
          <Segmented label="So far" value={st} options={STAGES} onChange={setSt} />
          <div><p className="mb-1 text-sm font-medium">Risk features</p><div className="flex flex-wrap gap-1.5">{RISKS.map((r) => <Chip key={r} on={risk.includes(r)} onClick={() => setRisk((o) => (o.includes(r) ? o.filter((y) => y !== r) : [...o, r]))}>{r}</Chip>)}</div></div>
          <ol className="flex flex-col-reverse gap-1.5" aria-label="Steps, first at the bottom">
            {L.map((r, i) => <li key={r.title} className={cn('rounded-xl border px-3 py-2 text-sm transition', i === at ? 'border-primary bg-primary/10 ring-1 ring-primary' : i < at ? 'opacity-50' : 'opacity-75')} style={{ marginLeft: `${i * 14}px` }}><span className="font-semibold">{i + 1}. {r.title}</span>{i < at && <span className="text-xs"> (done or skipped)</span>}</li>)}
          </ol>
        </div>
      </div>
      <div className="mt-3"><Verdict tone={now.strong ? 'ok' : 'info'} title={`Now: ${now.title}`}>
        <p>{now.body} {now.strong ? 'Strong recommendation.' : 'Conditional: decide with the family.'}</p>
        <p className="mt-1">{k === 'few' && risk.length > 0 && st === 'new' ? 'Risk features with few joints: start methotrexate early, together with the injection. The guideline asks you to weigh them and sets no fixed rule, so this rung is our reading. ' : risk.length > 1 && k !== 'sys' && at === 0 ? 'Several risk features argue for a biologic in the first weeks. ' : ''}{k === 'sys' ? <>More: <Go id="still-disease">Still disease</Go>.</> : 'A routine course of oral steroid is advised against at every rung. Look again in 3 months: any active joint means the next step.'}</p>
      </Verdict></div>
    </Frame>
  );
}

/* ───────────── 2b. the score ───────────── */
const BHUE: Record<Band, number> = { inactive: 150, minimal: 85, moderate: 35, high: 352 };
const BWORD: Record<Band, string> = { inactive: 'Inactive disease', minimal: 'Minimal activity', moderate: 'Moderate activity', high: 'High activity' };
function JadasTool() {
  const P1 = { marks: { ...both(['wrist', 'mcp2', 'mcp3', 'knee', 'ankle']), ...one(['pip3', 'elbow'], 'r') } as Marks, doc: 6, par: 5.5, esr: 46 };
  const [s, setS] = useState(P1); const [lab, setLab] = useState<'j' | 'c'>('j'); const n = Object.keys(s.marks).length; const [grp, setGrp] = useState<'few' | 'many'>('many');
  const v = lab === 'j' ? jadas10(s.doc, s.par, n, s.esr) : cjadas10(s.doc, s.par, n); const cuts = CUTS[lab === 'j' ? 'jadas' : 'cjadas'][grp]; const b = bandOf(v, cuts); const max = lab === 'j' ? 40 : 30;
  const parts: [string, number, number][] = [['Doctor', s.doc, 246], ['Parent', s.par, 190], ['Joints', Math.min(10, n), 352], ...(lab === 'j' ? [['ESR', esrPts(s.esr), 28] as [string, number, number]] : [])]; const sx = (q: number) => 10 + (q / max) * 340; let x0 = 0; const edges = [0, ...cuts, max];
  return (
    <Frame id="jadas-bench" title="The JADAS10 bench" sub="Tap joints that are active: swollen, or limited with pain. Any mark counts once." src={['ja-jform', 'ja-jadas']}>
      <Presets label="Child:" items={[{ l: 'Before treatment', v: { s: P1, g: 'many' as const } }, { l: '3 months: "much better"', v: { s: { marks: { ...one(['wrist', 'ankle'], 'r') }, doc: 1.5, par: 1, esr: 12 }, g: 'many' as const } }, { l: 'One knee', v: { s: { marks: one(['knee'], 'l'), doc: 2, par: 0.5, esr: 8 }, g: 'few' as const } }, { l: 'Quiet, but sore', v: { s: { marks: {}, doc: 0, par: 4, esr: 6 }, g: 'few' as const } }]} onPick={(q) => { setS(q.s); setGrp(q.g); }} />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0"><JointMap marks={s.marks} title={`${n} active joints`} onPick={(id) => setS((o) => ({ ...o, marks: cycle(o.marks, id) }))} /><p className="text-center text-xs text-muted-foreground">{n} active, counted as {Math.min(10, n)}</p></div>
        <div className="space-y-3">
          <Slider label="Doctor: disease activity" value={s.doc} min={0} max={10} step={0.5} onChange={(doc) => setS((o) => ({ ...o, doc }))} />
          <Slider label="Parent or child: how are you?" value={s.par} min={0} max={10} step={0.5} hint="0 very well, 10 very poor" onChange={(par) => setS((o) => ({ ...o, par }))} />
          <Slider label="ESR" value={s.esr} min={2} max={130} unit=" mm/h" hint={`(${s.esr} - 20) / 10 = ${esrPts(s.esr).toFixed(1)} points, never under 0 or over 10`} onChange={(esr) => setS((o) => ({ ...o, esr }))} />
          <Segmented label="Form" value={lab} options={[{ v: 'j', l: 'JADAS10, with ESR' }, { v: 'c', l: 'Clinical, no ESR' }]} onChange={setLab} />
          <Segmented label="Cuts for" value={grp} options={[{ v: 'few', l: 'Oligoarthritis' }, { v: 'many', l: 'Polyarthritis' }]} onChange={setGrp} />
        </div>
      </div>
      <svg viewBox="0 0 360 104" className="mt-3 h-auto w-full" role="img" aria-label={`Score ${v.toFixed(1)} of ${max}`}>
        <title>{`Score ${v.toFixed(1)} of ${max}`}</title>
        {(['inactive', 'minimal', 'moderate', 'high'] as Band[]).map((z, i) => <rect key={z} x={sx(edges[i])} width={sx(edges[i + 1]) - sx(edges[i])} y={52} height={9} fill={hsl(BHUE[z])} opacity={z === b ? 1 : 0.35} />)}
        {parts.map(([w, q, h]) => { const x = sx(x0); x0 += q; return <rect key={w} x={x} y={24} width={Math.max(0, sx(x0) - x)} height={24} fill={hsl(h)} />; })}
        <path d={`M${sx(v)},18V64`} stroke="currentColor" strokeWidth={2} /><text x={Math.min(300, Math.max(20, sx(v)))} y={14} fontSize={13} fontWeight={700} textAnchor="middle" fill="currentColor">{v.toFixed(1)}</text>
        {cuts.map((c) => <text key={c} x={sx(c)} y={73} fontSize={10} textAnchor={c < 3 ? 'middle' : 'start'} fill="currentColor">{c}</text>)}<text x={350} y={73} fontSize={10} textAnchor="end" fill="currentColor">{max}</text>
        {parts.map(([w, q, h], i) => <g key={w}><rect x={10 + i * 86} y={86} width={9} height={9} rx={2} fill={hsl(h)} /><text x={22 + i * 86} y={95} fontSize={10.5} fill="currentColor">{`${w} ${q.toFixed(1)}`}</text></g>)}
      </svg>
      <Verdict tone={b === 'inactive' ? 'ok' : b === 'high' ? 'stop' : 'warn'} title={`${BWORD[b]}: ${v.toFixed(1)}`}>{n > 0 && (b === 'inactive' || b === 'minimal') ? 'Low score, yet a joint is still active. The joint wins: inject it or change the drug.' : b === 'inactive' ? 'The target. Keep going, and note the date.' : n === 0 && s.par >= 3 ? 'No active joint: the points come from how the child feels. Ask about pain, sleep, mood and school before you add an immune drug.' : 'Not at target. Change something today and look again in 3 months.'}</Verdict>
    </Frame>
  );
}

/* ───────────── 2c. a year ───────────── */
const ORDER = Object.keys({ ...both(['wrist', 'mcp2', 'knee', 'mcp3', 'ankle', 'pip3']) });
const RXS: Rx[] = ['nsaid', 'mtx', 'combo', 'tnf', 'next'];
function YearTool() {
  const [seed, setSeed] = useState(4); const [plan, setPlan] = useState<Rx[]>([]); const t = plan.length * 3; const pts = (p: Rx[], to: number): [number, number][] => Array.from({ length: Math.round(to * 5) + 1 }, (_, i) => [i / 5, yearAt(seed, p, i / 5)]);
  const v = plan.length ? yearAt(seed, plan, t) : START; const n = v <= 2.5 ? 0 : Math.max(1, Math.round(v * 0.6)); const done = plan.length === 4; const auto = autopilot(seed, plan[0] ?? 'mtx'); const qm = done ? quietMonths(seed, plan) : 0, am = done ? quietMonths(seed, auto) : 0;
  const marks = Object.fromEntries(ORDER.slice(0, n).map((j) => [j, 'both' as const])) as Marks; const last = plan[plan.length - 1]; const stuck = plan.length > 1 && last === plan[plan.length - 2] && v > 2.5;
  return (
    <Frame id="jia-year" title="Twelve months with Lena" sub="Lena is 8 and has 12 active joints. You see her every 3 months. Choose what she takes until the next visit." src={['ja-stop', 'ja-stop3', 'ja-best', 'ja-acr26']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0"><JointMap marks={marks} title={`Month ${t}: ${n} active joints`} /><div className="mt-2 grid grid-cols-3 gap-2"><Stat label="Month" value={t} /><Stat label="Active joints" value={n} /><Stat label="cJADAS10" value={v.toFixed(1)} tone={hsl(v <= 2.5 ? 150 : v <= 5 ? 85 : v <= 16 ? 35 : 352)} /></div></div>
        <div className="min-w-0 space-y-3">
          <Trend title="Disease activity over the year" series={[{ name: 'Lena', hue: 352, dots: plan.length === 0, pts: pts(plan.length ? plan : ['nsaid'], t) }, ...(done ? [{ name: 'target clinic', hue: 150, dash: true, pts: pts(auto, 12) }] : [])]} x={[0, 12]} y={[0, 24]} xTicks={[0, 3, 6, 9, 12]} yTicks={[0, 5, 10, 16, 20]} xLabel="months" yLabel="cJADAS10" band={{ lo: 0, hi: 2.5, label: 'inactive' }} marks={plan.slice(1).map((_, i) => ({ t: (i + 1) * 3, label: `visit ${i + 1}` }))} now={t} />
          {!done && <div><p className="mb-1.5 text-sm font-medium">Month {t} to {t + 3}: what does she take?</p><div className="flex flex-wrap gap-1.5">{RXS.filter((r) => r !== 'next' || plan.includes('combo') || plan.includes('tnf')).map((r) => <Chip key={r} on={last === r} onClick={() => setPlan((p) => (p.length < 4 ? [...p, r] : p))}>{RX_NAME[r]}</Chip>)}</div></div>}
          {plan.length > 0 && !done && <Verdict tone={v <= 2.5 ? 'ok' : stuck ? 'stop' : 'warn'} title={v <= 2.5 ? 'Inactive: keep it going' : `${n} active joints left on ${RX_NAME[last]}`}>{v <= 2.5 ? 'No reason to change. Look again in 3 months.' : last === 'nsaid' ? 'An NSAID eases pain. With this many joints a DMARD was due from day one.' : stuck ? 'Same drug, same joints. Another 3 months will not change that.' : last === 'mtx' ? 'Methotrexate shows most of its effect by 3 months. Any active joint: add a TNF blocker.' : 'A partial answer. Change the biologic or its dose.'}</Verdict>}
          <Button variant="outline" onClick={() => setPlan([])} disabled={!plan.length}><RotateCcw className="h-4 w-4" /> Start again</Button>
        </div>
      </div>
      {done && <div className="mt-3 space-y-3"><Verdict tone={qm >= am - 0.5 ? 'ok' : 'warn'} title={`${qm.toFixed(1)} of 12 months without active disease. A clinic that changes at every missed target: ${am.toFixed(1)}.`}>{plan.map((p, i) => <span key={i}>{i ? ' → ' : ''}{RX_NAME[p]}</span>)}. The clinic: {auto.map((p, i) => <span key={i}>{i ? ' → ' : ''}{RX_NAME[p]}</span>)}. {v > 2.5 && am < 1 ? 'Some children resist several drugs: this is one of them, and an expert center is the next stop.' : 'What matters most is that nothing stays the same while a joint is active.'}</Verdict><Next onClick={() => { setSeed((x) => x + 1); setPlan([]); }}>Another Lena</Next></div>}
      <Small>Teaching model with chance: on one steady plan 43 of 100 Lenas are quiet at 12 months with methotrexate, 59 with the combination and 47 with a TNF blocker alone, as in the STOP-JIA groups (not randomized; children there could change drugs). Changing every 3 months lifts all three to about 7 in 10, the figure of the randomized BeSt for Kids trial at 2 years.</Small>
    </Frame>
  );
}

/* ───────────── 2d. doses ───────────── */
function DoseTool() {
  const [kg, setKg] = useState(22); const [cm, setCm] = useState(118); const [age, setAge] = useState(6); const [id, setId] = useState('mtx'); const d = DOSES.find((x) => x.id === id) ?? DOSES[0]; const m2 = bsa(kg, cm); const r = d.how(kg, m2);
  const kids = (w: number) => Math.min(178, 44 + 36.5 * Math.pow(w, 0.32)); const pts = Array.from({ length: 153 }, (_, i) => 4 + i * 0.5).map((w) => [w, d.how(w, bsa(w, kids(w))).mg] as [number, number]).filter(([w]) => w >= d.minKg); const top = Math.max(...pts.map((p) => p[1]), r.mg) * 1.15;
  const tooSmall = kg < d.minKg, tooYoung = age < (d.id === 'sec' ? 2 : d.from); const no = tooSmall || tooYoung;
  return (
    <Frame id="jia-dose" title="Doses by weight and size" sub="Label starting doses. The curve shows how the dose climbs, jumps and stops at the cap." src={['ja-mtx', 'ja-etn', 'ja-ada', 'ja-toc', 'ja-aba', 'ja-sec', 'ja-upa', 'ja-kan', 'ja-ila', 'ja-kin', 'ja-inj']}>
      <Presets label="Child:" items={[{ l: '2 years, 12 kg', v: [12, 86, 2] }, { l: '6 years, 22 kg', v: [22, 118, 6] }, { l: '10 years, 31 kg', v: [31, 138, 10] }, { l: '16 years, 68 kg', v: [68, 172, 16] }]} onPick={([a, b, c]) => { setKg(a); setCm(b); setAge(c); }} />
      <div className="mb-3 flex flex-wrap gap-1.5">{DOSES.map((x) => <Chip key={x.id} on={x.id === id} onClick={() => setId(x.id)}>{x.name}</Chip>)}</div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-3">
          <Slider label="Weight" value={kg} min={6} max={80} unit=" kg" hint={`${Math.round(kg * 2.2)} lb`} onChange={setKg} />
          <Slider label="Height" value={cm} min={60} max={185} unit=" cm" onChange={setCm} />
          <Slider label="Age" value={age} min={1} max={17} unit=" years" onChange={setAge} />
          <div className="grid grid-cols-2 gap-2"><Stat label="Body surface" value={`${m2.toFixed(2)} m²`} /><Stat label={d.kind} value={no ? 'not labeled' : `${round(r.mg)} mg`} tone={no ? hsl(352) : undefined} /></div>
          <p className="text-xs text-muted-foreground">Body surface = √(kg × cm / 3600) = √({kg} × {cm} / 3600)</p>
        </div>
        <Plot x={[0, 80]} y={[0, top]} xTicks={[0, 20, 40, 60, 80]} yTicks={[0, 0.25, 0.5, 0.75, 1].map((q) => Number((top * q).toPrecision(2)))} xLabel="weight, kg" yLabel="mg per dose" title={`${d.name}: dose by weight`}>
          {(sx, sy) => <g><path d={pathOf(pts, sx, sy)} fill="none" stroke={hsl(228)} strokeWidth={2.4} />{d.minKg > 0 && <rect x={sx(0)} y={sy(top)} width={sx(d.minKg) - sx(0)} height={sy(0) - sy(top)} fill={hsl(352)} opacity={0.12} />}{!no && <g><path d={`M${sx(kg)},${sy(0)}V${sy(r.mg)}H${sx(0)}`} stroke={hsl(28, 90)} strokeDasharray="4 3" fill="none" /><circle cx={sx(kg)} cy={sy(r.mg)} r={5} fill={hsl(28, 90)} /></g>}</g>}
        </Plot>
      </div>
      <div className="mt-3"><Verdict tone={no ? 'stop' : d.id === 'mtx' ? 'warn' : 'info'} title={no ? `${d.name}: ${tooYoung ? `labeled from ${d.from} years` : `from ${d.minKg} kg`}` : `${d.name}: ${round(r.mg)} ${r.unit}, ${r.every}`}>{!no && `Rule: ${r.rule}. `}{d.note} {d.id === 'sec' && age < 4 && !no && 'At this age only for psoriatic arthritis.'} {d.id === 'mtx' && !no && `The marrow warning line of 20 mg/m² is ${round(20 * m2)} mg a week for this child.`} <Cite ids={[d.src]} /></Verdict></div>
      <Small>Round to what the syringe or tablet allows, check the weight at every visit, and read the current label before you prescribe.</Small>
    </Frame>
  );
}

/* ───────────── 2e. stopping ───────────── */
function StopTool() {
  const [w, setW] = useState<'joint' | 'eye'>('joint'); const [m, setM] = useState(8); const [r, setR] = useState(6); const joint = w === 'joint'; const max = joint ? 8 : 11; const mm = Math.min(m, max);
  const share = joint ? flared(mm) : flared(mm, 0.68, 11); const fl = Math.round(share * 100); const back = joint ? Math.round(fl * regained(r)) : Math.round(fl * Math.min(1, 1 - Math.pow(0.5, r / 3.5))); const well = 100 - fl;
  const pts = Array.from({ length: 45 }, (_, i) => (i / 44) * max).map((x) => [x, 100 * (1 - (joint ? flared(x) : flared(x, 0.68, 11)))] as [number, number]);
  return (
    <Frame id="stop-and-see" title="Stop, and see" sub="A hundred children who were quiet and stopped the drug. Move the months, then restart the ones who flared." src={joint ? ['ja-off', 'ja-back', 'ja-acr26'] : ['ja-adj', 'ja-acr26']}>
      <Segmented value={w} options={[{ v: 'joint', l: 'TNF blocker, joints' }, { v: 'eye', l: 'Adalimumab, eyes' }]} onChange={(v) => { setW(v); setM(v === 'joint' ? 8 : 11); }} />
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <Crowd n={100} title={`${well} still quiet, ${fl - back} flared, ${back} quiet again`} groups={[{ count: well, label: `${well} quiet without the drug`, hue: 150 }, { count: back, label: `${back} quiet again after restart`, hue: 204 }, { count: fl - back, label: `${fl - back} in flare`, hue: 352 }]} />
        <div className="space-y-3">
          <Slider label="Months since stopping" value={mm} min={0} max={max} unit=" months" onChange={setM} />
          <Slider label="Months since restart, for those who flared" value={r} min={0} max={12} unit=" months" onChange={setR} />
          <Trend title="Still quiet after stopping" series={[{ name: 'quiet', hue: 150, pts }]} x={[0, max]} y={[0, 100]} xTicks={joint ? [0, 2, 4, 6, 8] : [0, 3, 6, 9, 11]} yTicks={[0, 25, 50, 75, 100]} xLabel="months off the drug" yLabel="% still quiet" now={mm} h={170} />
        </div>
      </div>
      <div className="mt-3"><Verdict tone={joint ? 'info' : 'warn'} title={joint ? `${fl} of 100 flare within ${mm} months` : `${fl} of 100 relapse within ${mm} months`}>{joint ? 'From 106 children who had been inactive for months on a TNF blocker: 39 flared by month 8. After a flare and restart 55 of 100 were inactive at 6 months and 67 at 12. Lower risk: older at onset, control reached early.' : 'ADJUST: 30 of 44 relapsed on placebo in 48 weeks, against 6 of 43 who continued. All who restarted and finished follow-up regained control, half of them by about 15 weeks.'} Taper rather than cut, stop the conventional drug first when there are two, and book the visits before the last dose.</Verdict></div>
      <Small>The curves join the published points with a constant monthly risk.</Small>
    </Frame>
  );
}

/* ───────────── 3a. the quiet eye ───────────── */
function pupilPath(cx: number, cy: number, r: number, syn: number) {
  const at = [0.6, 2.4, 4.1, 5.4].slice(0, syn); const p = Array.from({ length: 72 }, (_, i) => { const a = (i / 72) * 2 * Math.PI; const pull = at.reduce((m, q) => { const d = Math.min(Math.abs(a - q), 2 * Math.PI - Math.abs(a - q)); return Math.max(m, Math.exp(-((d / 0.3) ** 2))); }, 0); const q = r * (1 - 0.5 * pull); return `${(cx + Math.cos(a) * q).toFixed(1)},${(cy + Math.sin(a) * q).toFixed(1)}`; });
  return `M${p.join('L')}Z`;
}
function EyeView({ e, lamp }: { e: Eye; lamp: boolean }) {
  const cx = 84, cy = 88; const iris = '#6b4a2f'; const lines = useMemo(() => Array.from({ length: 30 }, (_, i) => { const a = (i / 30) * 2 * Math.PI; return `M${(cx + Math.cos(a) * 28).toFixed(1)},${(cy + Math.sin(a) * 28).toFixed(1)}L${(cx + Math.cos(a) * 41).toFixed(1)},${(cy + Math.sin(a) * 41).toFixed(1)}`; }).join(''), []);
  return (
    <svg viewBox="0 0 360 184" className="h-auto w-full" role="img" aria-label={lamp ? 'Eye through the slit lamp, with a magnified field of 1 millimeter' : 'The eye as parents see it'}>
      <title>{lamp ? 'Eye through the slit lamp, with a magnified field of 1 millimeter' : 'The eye as parents see it'}</title>
      <path d="M8,92Q84,8 160,92Q84,164 8,92Z" fill="hsl(40 30% 96%)" stroke="currentColor" strokeWidth={1.5} strokeOpacity={0.6} />
      <circle cx={cx} cy={cy} r={43} fill={iris} stroke="#3b2716" strokeWidth={2} /><path d={lines} stroke="#94683f" strokeWidth={1.4} />
      <path d={lamp ? pupilPath(cx, cy, 27, e.syn) : pupilPath(cx, cy, 14, 0)} fill="#0b0b10" />
      {lamp && e.band && <path d={`M${cx - 42},${cy - 5}Q${cx},${cy - 9} ${cx + 42},${cy - 5}V${cy + 8}Q${cx},${cy + 13} ${cx - 42},${cy + 8}Z`} fill="hsl(45 25% 88%)" opacity={0.75} />}
      {lamp ? <path d={`M${cx - 26},${cy - 44}Q${cx - 6},${cy} ${cx - 26},${cy + 44}L${cx - 18},${cy + 44}Q${cx + 3},${cy} ${cx - 18},${cy - 44}Z`} fill="hsl(200 90% 88%)" opacity={0.5 + e.flare * 0.08} /> : <circle cx={cx - 9} cy={cy - 10} r={4.5} fill="hsl(0 0% 100%)" />}
      <path d="M8,92Q84,8 160,92" fill="none" stroke="currentColor" strokeWidth={3} strokeOpacity={0.7} />
      <text x={84} y={180} fontSize={11} textAnchor="middle" fill="currentColor">{lamp ? 'pupil widened, thin beam' : 'white, clear, round pupil'}</text>
      {lamp ? <g>
        <path d={`M${cx - 10},${cy - 12}L196,12M${cx - 10},${cy + 2}L196,162`} stroke="currentColor" strokeOpacity={0.4} strokeDasharray="3 3" />
        <rect x={196} y={12} width={150} height={150} rx={4} fill={`hsl(215 40% ${10 + e.flare * 9}%)`} stroke="currentColor" strokeOpacity={0.6} />
        {e.flare === 4 && <path d="M204,40Q250,60 300,34T342,60M200,120Q240,90 290,126T344,108" stroke="hsl(45 30% 85%)" strokeOpacity={0.6} strokeWidth={2} fill="none" />}
        {e.dots.map((d, i) => <circle key={i} cx={(200 + d.x * 142).toFixed(1)} cy={(16 + d.y * 142).toFixed(1)} r={(2.5 * d.r).toFixed(1)} fill="hsl(48 90% 92%)" />)}
        <text x={271} y={177} fontSize={11} textAnchor="middle" fill="currentColor">1 mm × 1 mm of the beam</text>
      </g> : <g><rect x={196} y={12} width={150} height={150} rx={4} className="fill-muted" stroke="currentColor" strokeOpacity={0.3} /><text x={271} y={82} fontSize={12} textAnchor="middle" fill="currentColor">nothing to see</text><text x={271} y={98} fontSize={12} textAnchor="middle" fill="currentColor">without the lamp</text></g>}
    </svg>
  );
}
const FLARE = ['clear', 'faint haze', 'haze, iris details sharp', 'dense haze, iris details blurred', 'fibrin strands'];
function QuietEyeTool() {
  const q = useQuiz<string>(2); const [lamp, setLamp] = useState(false); const e = useMemo(() => eyeCase(q.seed), [q.seed]); const g = sunGrade(e.cells); const threat = e.syn > 0 || e.band;
  return (
    <Frame id="quiet-eye" title="The quiet eye" sub="First look as a parent does. Then switch on the slit lamp, count the cells and grade them." src={['ja-sun', 'ja-uvout', 'ja-uv19', 'ja-acr26']}>
      <Segmented value={lamp ? 'l' : 'p'} options={[{ v: 'p', l: 'What parents see' }, { v: 'l', l: 'What the slit lamp sees' }]} onChange={(v) => setLamp(v === 'l')} />
      <div className="mx-auto mt-3 max-w-xl"><EyeView e={e} lamp={lamp} /></div>
      {!lamp ? <p className="mt-2 text-sm">No redness, no pain, no complaint. Is this eye healthy? You cannot know from here.</p> : (
        <div className="mt-3 space-y-3">
          <Guess q={q} options={SUN.map((v) => ({ v, l: v }))} right={g} ask="Which grade of cells?" />
          {q.guess && <><div className="overflow-x-auto"><table className="w-full text-center text-xs sm:text-sm"><thead><tr>{SUN.map((v) => <th key={v} className={cn('px-1 py-1', v === g && 'rounded-t-lg bg-primary/15')}>{v}</th>)}</tr></thead><tbody><tr>{['none', '1 to 5', '6 to 15', '16 to 25', '26 to 50', 'over 50'].map((v, i) => <td key={v} className={cn('px-1 py-1 text-muted-foreground', SUN[i] === g && 'rounded-b-lg bg-primary/15 font-semibold text-foreground')}>{v}</td>)}</tr></tbody></table></div>
            <Verdict tone={threat ? 'stop' : e.cells ? 'warn' : 'ok'} title={`${e.cells} cells: grade ${g}. Flare ${e.flare} (${FLARE[e.flare]})`}>
              {threat ? `Damage already: ${[e.syn > 0 && `iris stuck to the lens in ${e.syn} ${e.syn === 1 ? 'place' : 'places'}, so the pupil is not round`, e.band && 'a chalky band across the cornea'].filter(Boolean).join(', and ')}. Sight is at risk: drops, methotrexate and a TNF antibody start together.` : e.cells ? 'Active uveitis without damage: this is the moment that screening exists for. Drops now; a DMARD as well if 1 to 2 drops a day stay necessary.' : 'Quiet today. A clean exam holds for weeks, not for a year: keep the next date.'} The view for the parents was the same in every one of these eyes.
            </Verdict><Next onClick={() => { q.next(); setLamp(false); }}>Next eye</Next></>}
        </div>)}
      <Small>Schematic. The grades of cells are the SUN grades; the wording for middle flare grades is ours.</Small>
    </Frame>
  );
}

/* ───────────── 3b. the calendar ───────────── */
const ETYPES: { v: EyeType; l: string }[] = [{ v: 'oligo', l: 'Oligo' }, { v: 'polyN', l: 'Poly RF negative' }, { v: 'psa', l: 'Psoriatic' }, { v: 'und', l: 'Undifferentiated' }, { v: 'era', l: 'Enthesitis-related' }, { v: 'polyP', l: 'Poly RF positive' }, { v: 'sys', l: 'Systemic' }];
type Change = 'none' | 'drops' | 'dmard' | 'stable';
function ScheduleTool() {
  const [ty, setTy] = useState<EyeType>('oligo'); const [ana, setAna] = useState(true); const [on, setOn] = useState(3); const [yr, setYr] = useState(1); const [ch, setCh] = useState<Change>('none'); const r = eyeInterval(ty, ana, on, yr);
  const items = ch === 'drops' ? [{ id: 'c', label: 'within 1 month of the step', months: [1], hue: 28 }, { id: 's', label: 'then at least every 3 months', months: [3, 6, 9], hue: 190 }] : ch === 'dmard' ? [{ id: 'c', label: 'within 2 months of the change', months: [2], hue: 28 }, { id: 's', label: 'then at least every 3 months', months: [3, 6, 9], hue: 190 }] : ch === 'stable' ? [{ id: 's', label: 'at least every 3 months', months: [0, 3, 6, 9], hue: 190 }] : r.high ? [{ id: 's', label: 'every 3 months', months: [0, 3, 6, 9], hue: 352 }] : [{ id: 'a', label: 'every 6 months, the tighter end', months: [0, 6], hue: 190 }, { id: 'b', label: 'every 12 months, the wider end', months: [0], hue: 262 }];
  const cond: [string, boolean][] = [['Risk type', ['oligo', 'polyN', 'psa', 'und'].includes(ty)], ['ANA positive', ana], ['Onset before 7', on < 7], ['4 years or less', yr <= 4]];
  return (
    <Frame id="eye-schedule" title="When is the next slit lamp?" sub="Four conditions, all needed for the 3-month group. The ring shows one year, starting now." src={['ja-uv19', 'ja-acr26']}>
      <Presets label="Child:" items={[{ l: 'Oligo, ANA+, onset 3', v: ['oligo', true, 3, 1] as const }, { l: 'Same child, 5 years on', v: ['oligo', true, 3, 5] as const }, { l: 'Teen with heel pain', v: ['era', false, 12, 1] as const }, { l: 'Systemic, age 4', v: ['sys', false, 4, 1] as const }]} onPick={([a, b, c, d]) => { setTy(a); setAna(b); setOn(c); setYr(d); setCh('none'); }} />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <Segmented label="Type of JIA" value={ty} options={ETYPES} onChange={setTy} />
          <Toggle label="ANA positive" on={ana} onChange={setAna} />
          <Slider label="Age when the arthritis began" value={on} min={1} max={15} unit=" years" onChange={setOn} />
          <Slider label="Time since then" value={yr} min={0} max={10} step={0.5} unit=" years" onChange={setYr} />
          <Segmented label="Uveitis now?" value={ch} options={[{ v: 'none', l: 'Never found' }, { v: 'stable', l: 'Quiet on treatment' }, { v: 'drops', l: 'Drops stepped down' }, { v: 'dmard', l: 'Drug stepped down' }]} onChange={setCh} />
        </div>
        <div className="min-w-0"><YearRing items={items} now={0} labels={['now', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11']} title="Eye exams over the next 12 months" />
          <ul className="mt-1 space-y-1 text-xs">{items.map((i) => <li key={i.id} className="flex items-center justify-center gap-2"><span className="h-2.5 w-2.5 rounded-full" style={{ background: hsl(i.hue, 68) }} />{i.label}</li>)}</ul>
          {ch === 'none' && <div className="mt-2 flex flex-wrap justify-center gap-1.5 text-xs">{cond.map(([l, y]) => <span key={l} className={cn('rounded-lg border px-2 py-1', y ? 'border-rose-500 bg-rose-500/10 font-semibold' : 'opacity-60')}>{y ? '✓' : '✗'} {l}</span>)}</div>}
        </div>
      </div>
      <div className="mt-3"><Verdict tone={ch !== 'none' ? 'warn' : r.high ? 'stop' : 'info'} title={ch === 'drops' ? 'Exam within 1 month of each step' : ch === 'dmard' ? 'Exam within 2 months of the change' : ch === 'stable' ? 'At least every 3 months' : r.high ? 'High risk: every 3 months' : 'Every 6 to 12 months'}>{ch !== 'none' ? 'Once uveitis has been found, the treatment sets the calendar and not the JIA type.' : r.high ? `All four are true. The group ends ${on + 4 >= 7 ? `at about ${on + 4} years` : 'after 4 years'}, if no uveitis is found.` : `Not high risk, because ${r.why.join(', and ')}. The more risk features remain, the closer to 6 months.`} {ty === 'era' && ch === 'none' ? 'Teach the red-eye rule too: pain, redness and light-shyness mean the same day.' : ''} The first exam belongs in the weeks after diagnosis.</Verdict></div>
    </Frame>
  );
}

/* ───────────── 3c. drops or step ───────────── */
const DRUG: Record<EyeDrug, string> = { none: 'none', mtx: 'methotrexate', ada: 'adalimumab, standard dose, + methotrexate' };
function DropsTool() {
  const q = useQuiz<EyeAct>(1); const c = useMemo(() => eyeCourse(q.seed), [q.seed]); const { s } = c; const r = eyeStep(s);
  return (
    <Frame id="drops-or-step" title="Drops, or the next step?" sub="Read the last months of a child with chronic uveitis and decide." src={['ja-acr26', 'ja-syc', 'ja-adj']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0"><Trend title="Drops per day and cell grade over the last months" series={[{ name: 'drops', hue: 28, dots: true, pts: c.drops }, { name: 'cells', hue: 190, dots: true, dash: true, pts: c.cells }]} x={[0, 6]} y={[0, 7]} xTicks={[0, 1, 2, 3, 4, 5, 6]} yTicks={[0, 2, 4, 6]} xLabel="last 6 months" yLabel="drops a day, cell grade" now={6} h={200} /><Key items={[{ label: 'steroid drops a day', hue: 28 }, { label: 'cells, grade 0 to 4', hue: 190, dash: true }]} /></div>
        <Rows rows={[['Age', `${c.age} years`], ['Drug for the whole body', DRUG[s.drug]], ...(s.drug === 'none' ? [] : [['On it at this dose for', s.quiet ? `${s.quiet + 4} months` : `${s.months} months`] as [string, string]]), ['Drops now', s.drops ? `${s.drops} a day` : 'none', s.drops > 0], ['On fewer drops', s.threat ? 'first visit' : s.need ? 'cells came back' : 'stays quiet', s.need && !s.threat], ['Iris and cornea', s.threat ? 'iris stuck in 3 places, early band' : 'round pupil, clear cornea', s.threat], ['Quiet without drops for', s.quiet ? `${s.quiet} months` : 'not yet']]} />
      </div>
      <div className="mt-3"><Guess q={q} options={optionsOf(EYE_ACT)} right={r.act} ask="What do you do?" /></div>
      {q.guess && <div className="mt-3 space-y-3"><Verdict tone={q.guess === r.act ? 'ok' : 'stop'} title={EYE_ACT[r.act]}>{r.why} {r.act === 'ada' && 'In SYCAMORE failure fell from 60 to 27 of 100.'} {r.act === 'wean' && 'In ADJUST 68 of 100 relapsed within 48 weeks after stopping adalimumab, 14 of 100 on it.'} {(r.act === 'mtx' || r.act === 'raise') && 'Two or more drops a day raise the eye pressure, and more than 3 add to cataract.'}</Verdict><Next onClick={q.next}>Next child</Next></div>}
    </Frame>
  );
}

/* ───────────── 4a. the fever chart ───────────── */
function Skin({ tone, k, seed }: { tone: number; k: number; seed: number }) {
  const spots = useMemo(() => { const R = rng(seed + 40); return Array.from({ length: 26 }, () => ({ x: 14 + R() * 152, y: 12 + R() * 86, r: 3.5 + R() * 6 })); }, [seed]); const T = TONES[tone]; const word = k > 0.6 ? 'rash in full view' : k > 0.15 ? 'rash faint' : 'no rash';
  return (
    <svg viewBox="0 0 180 128" className="h-auto w-full" role="img" aria-label={`Skin of the trunk now: ${word}`}>
      <title>{`Skin of the trunk now: ${word}`}</title>
      <rect x={4} y={4} width={172} height={102} rx={12} fill={T.base} stroke={T.line} />
      {k > 0.03 && spots.map((s, i) => <ellipse key={i} cx={s.x} cy={s.y} rx={s.r * 1.15} ry={s.r} fill={lesionColor(tone, 'red', 0.55 * k)} opacity={0.9} />)}
      <text x={90} y={122} fontSize={11} textAnchor="middle" fill="currentColor">{word}</text>
    </svg>
  );
}
function FeverTool() {
  const q = useQuiz<Fever>(3); const [h, setH] = useState(43); const [tone, setTone] = useState(4); const [f, setF] = useState(true); const c = useMemo(() => feverCase(q.seed), [q.seed]);
  const u = (v: number) => (f ? toF(v) : v); const at = temp(c.kind, h, c.shift); const clock = ((h % 24) + 11) % 12 + 1; const show = (v: number) => `${u(v).toFixed(1)} °${f ? 'F' : 'C'}`;
  const normals = c.pts.filter(([, v]) => v < 37.5).length / c.pts.length;
  return (
    <Frame id="fever-chart" title="Read the fever chart" sub="Seven days, a reading every 2 hours, no fever drugs. Move the clock and look at the skin at that hour." src={['ja-still', 'ja-aosd']}>
      <Plot h={220} x={[0, 168]} y={f ? [96, 106] : [35.5, 41]} xTicks={[]} yTicks={f ? [96, 98, 100, 102, 104, 106] : [36, 37, 38, 39, 40, 41]} xLabel="day" yLabel={f ? 'temperature, °F' : 'temperature, °C'} title="Temperature over 7 days">
        {(sx, sy) => <g>
          {Array.from({ length: 7 }, (_, d) => <g key={d}><rect x={sx(d * 24)} y={14} width={sx(6) - sx(0)} height={170} fill="currentColor" opacity={0.06} /><rect x={sx(d * 24 + 20)} y={14} width={sx(4) - sx(0)} height={170} fill="currentColor" opacity={0.06} /><text x={sx(d * 24 + 12)} y={197} fontSize={10} textAnchor="middle" fill="currentColor">{d + 1}</text></g>)}
          <path d={`M${sx(0)},${sy(u(39))}H${sx(168)}`} stroke={hsl(352)} strokeDasharray="5 4" /><text x={sx(3)} y={25} fontSize={10} fill={wordTone(hsl(352, 70, 45))}>{f ? 'dashed: 102.2 °F' : 'dashed: 39 °C'}</text>
          <path d={`M${sx(0)},${sy(u(37.5))}H${sx(168)}`} stroke={hsl(150)} strokeDasharray="2 3" />
          <path d={pathOf(c.pts.map(([a, b]) => [a, u(b)]), sx, sy)} fill="none" stroke={hsl(5, 75)} strokeWidth={2} strokeLinejoin="round" />
          <path d={`M${sx(h)},14V184`} stroke="currentColor" strokeWidth={1.4} /><circle cx={sx(h)} cy={sy(u(at))} r={4.5} fill={hsl(28, 90)} />
        </g>}
      </Plot>
      <div className="mt-2 grid gap-4 md:grid-cols-2">
        <div className="space-y-3"><Slider label="Clock" value={h} min={0} max={168} onChange={setH} hint={h >= 168 ? 'end of day 7' : `day ${Math.floor(h / 24) + 1}, ${clock} ${h % 24 < 12 ? 'am' : 'pm'}: ${show(at)}`} unit=" h" />
          <div><p className="mb-1 text-sm font-medium">Skin tone</p><div className="flex gap-1.5">{TONES.map((t, i) => <button key={t.id} type="button" aria-label={t.name} aria-pressed={tone === i} onClick={() => setTone(i)} className={cn('h-8 w-8 rounded-full border-2', tone === i ? 'border-primary ring-2 ring-primary/40' : 'border-transparent')} style={{ background: t.base }} />)}</div></div>
          <Segmented value={f ? 'f' : 'c'} options={[{ v: 'f', l: '°F' }, { v: 'c', l: '°C' }]} onChange={(v) => setF(v === 'f')} /></div>
        <Skin tone={tone} k={rashAt(c, h)} seed={q.seed} />
      </div>
      <div className="mt-3"><Guess q={q} options={optionsOf(FEVER_NAME)} right={c.kind} ask="Which pattern is it?" /></div>
      {q.guess && <div className="mt-3 space-y-3"><Verdict tone={q.guess === c.kind ? 'ok' : 'stop'} title={FEVER_NAME[c.kind]}>{FEVER_FITS[c.kind]} This chart was normal in {Math.round(normals * 100)}% of the readings.{c.rash ? ' The rash rose and faded with the spike: at noon you would have missed it.' : ''} {c.kind === 'spell' && <Go id="periodic-fevers">Periodic fevers</Go>}</Verdict><Next onClick={q.next}>Next chart</Next></div>}
    </Frame>
  );
}

/* ───────────── 4b. day by day ───────────── */
interface Lane { k: 'ferritin' | 'platelets' | 'ast' | 'tg' | 'fibrinogen' | 'esr'; l: string; lo: number; hi: number; cut?: number; up: boolean; log?: boolean }
const LANES: Lane[] = [{ k: 'ferritin', l: 'Ferritin', lo: 80, hi: 25000, cut: 684, up: true, log: true }, { k: 'platelets', l: 'Platelets', lo: 0, hi: 700, cut: 181, up: false }, { k: 'fibrinogen', l: 'Fibrinogen', lo: 0, hi: 800, cut: 360, up: false }, { k: 'ast', l: 'AST', lo: 0, hi: 380, cut: 48, up: true }, { k: 'tg', l: 'Triglycerides', lo: 0, hi: 360, cut: 156, up: true }, { k: 'esr', l: 'ESR', lo: 0, hi: 130, up: false }];
function WatchTool() {
  const [seed, setSeed] = useState(1); const [d, setD] = useState(2); const [act, setAct] = useState<number | null>(null); const [score, setScore] = useState({ n: 0, ok: 0 }); const c = useMemo(() => masCase(seed), [seed]); const over = act !== null || d >= 9; const day = c.days[d]; const r = mas2016(day);
  const storm = c.path === 'storm'; const early = act !== null && storm && act <= c.turn; const good = storm ? act !== null && !early && (c.firstMet < 0 || act <= c.firstMet) : act === null;
  const end = (a: number | null, ok: boolean) => { setAct(a); setScore((s) => ({ n: s.n + 1, ok: s.ok + (ok ? 1 : 0) })); };
  const X = (i: number, x: number) => x + 6 + i * 11; const Y = (L: Lane, v: number, y: number) => { const q = L.log ? Math.log(Math.max(L.lo, v) / L.lo) / Math.log(L.hi / L.lo) : (v - L.lo) / (L.hi - L.lo); return y + 72 - Math.max(0, Math.min(1, q)) * 46; };
  const until = over ? 9 : d; const path3 = day.platelets / c.days[Math.max(0, d - 2)].platelets - 1;
  return (
    <Frame id="mas-watch" title="Night watch: is it macrophage activation?" sub="A child in hospital with Still disease. New labs each day. Call the team when the pattern turns, not when every box is ticked." src={['ja-still', 'ja-mas16', 'ja-mas362', 'ja-hlh']}>
      <svg viewBox="0 0 360 186" className="h-auto w-full" role="img" aria-label={`Labs up to day ${until + 1}`}>
        <title>{`Labs up to day ${until + 1}`}</title>
        {LANES.map((L, i) => { const x = (i % 3) * 120 + 2, y = Math.floor(i / 3) * 93 + 3; const v = c.days[d][L.k]; const hit = L.cut !== undefined && (L.up ? v > L.cut : v <= L.cut); const P = c.days.slice(0, until + 1); return (
          <g key={L.k}>
            <rect x={x} y={y} width={114} height={86} rx={8} className="fill-muted" stroke={hit ? hsl(352) : 'currentColor'} strokeOpacity={hit ? 1 : 0.15} strokeWidth={hit ? 2 : 1} />
            <text x={x + 6} y={y + 14} fontSize={10.5} fill="currentColor">{L.l}</text><text x={x + 108} y={y + 14} fontSize={11} fontWeight={700} textAnchor="end" fill={hit ? wordTone(hsl(352, 75, 48)) : 'currentColor'}>{v.toLocaleString('en-US')}</text>
            {L.cut !== undefined && <path d={`M${x + 4},${Y(L, L.cut, y)}H${x + 110}`} stroke={hsl(352)} strokeDasharray="3 3" strokeOpacity={0.7} />}
            <path d={P.map((q, j) => `${j ? 'L' : 'M'}${X(j, x).toFixed(1)},${Y(L, q[L.k], y).toFixed(1)}`).join('')} fill="none" stroke={hsl(228)} strokeWidth={2} />
            <circle cx={X(d, x)} cy={Y(L, v, y)} r={3.4} fill={hit ? hsl(352) : hsl(228)} />
            <text x={x + 6} y={y + 82} fontSize={9.5} fill="currentColor" opacity={0.7}>{L.cut === undefined ? 'no cut: watch the fall' : `rule: ${L.up ? 'over' : 'at most'} ${L.cut}`}</text>
          </g>); })}
      </svg>
      <div className="mt-3 grid grid-cols-3 gap-2"><Stat label="Day" value={d + 1} /><Stat label="Temperature" value={`${toF(day.t).toFixed(1)} °F`} tone={day.fever ? hsl(352) : undefined} /><Stat label="2016 rule" value={r.met ? 'met' : `${r.n} of 2`} tone={r.met ? hsl(352) : undefined} /></div>
      {!over ? <div className="mt-3 flex flex-wrap gap-2"><Button variant="outline" onClick={() => { if (d >= 8) end(null, !storm); setD((v) => Math.min(9, v + 1)); }}>Next day</Button><Button onClick={() => end(d, storm && d > c.turn && (c.firstMet < 0 || d <= c.firstMet))}>Call the team: macrophage activation</Button><span className="self-center text-xs text-muted-foreground">Platelets over 2 days: {path3 > 0 ? '+' : ''}{Math.round(path3 * 100)}%</span></div> : (
        <div className="mt-3 space-y-3"><Verdict tone={good ? 'ok' : storm && act === null ? 'stop' : 'warn'} title={`${PATH_NAME[c.path]}. ${good ? (storm ? 'You called in time.' : 'Right to keep watching.') : storm ? (act === null ? 'No one called.' : early ? 'You called before anything had turned.' : `You called ${act - c.firstMet} ${act - c.firstMet === 1 ? 'day' : 'days'} after the rule was met.`) : 'A false alarm, and a cheap one.'}`}>
          {storm ? `The counts turned after day ${c.turn + 1}. The 2016 rule was met only on day ${c.firstMet + 1}. Platelets fell from ${c.days[c.turn].platelets} while ferritin rose: that is the pattern to act on. High-dose methylprednisolone the same day, with anakinra or an IL-6 blocker, and a search for infection.` : c.path === 'flare' ? 'High ferritin, high platelets, high fibrinogen, low AST: active disease without a turn. It needs better treatment of Still disease, and daily ferritin and counts.' : 'Everything moves toward normal together: temperature, ferritin, platelets and ESR. In macrophage activation the ferritin goes the other way.'}
        </Verdict><div className="flex flex-wrap items-center gap-3"><Next onClick={() => { setSeed((s) => s + 1); setD(2); setAct(null); }}>Next child</Next><span className="text-sm text-muted-foreground" aria-live="polite">{score.ok} of {score.n} right</span></div></div>)}
      <Small>Generated courses: ranges follow the published pattern (over 50% change in platelets, liver tests, ferritin and triglycerides at the start). Units: ferritin ng/mL, platelets ×10⁹/L, fibrinogen and triglycerides mg/dL, AST U/L, ESR mm/h.</Small>
    </Frame>
  );
}

/* ───────────── 4c. the rule ───────────── */
const M0: Labs & { before: number; toc: boolean } = { fever: true, ferritin: 5200, platelets: 210, ast: 96, tg: 170, fibrinogen: 310, before: 560, toc: false };
function Bar({ label, v, lo, hi, cut, up, unit, hit, log = false }: { label: string; v: number; lo: number; hi: number; cut: number; up: boolean; unit: string; hit: boolean; log?: boolean }) {
  const p = (q: number) => 10 + Math.max(0, Math.min(1, log ? Math.log(q / lo) / Math.log(hi / lo) : (q - lo) / (hi - lo))) * 340; const c = p(cut);
  return (
    <svg viewBox="0 0 360 40" className="h-auto w-full" role="img" aria-label={`${label} ${v} ${unit}, ${hit ? 'counts' : 'does not count'}`}>
      <title>{`${label} ${v} ${unit}, ${hit ? 'counts' : 'does not count'}`}</title>
      <text x={10} y={12} fontSize={11.5} fontWeight={600} fill="currentColor">{label}</text><text x={350} y={12} fontSize={11.5} textAnchor="end" fontWeight={700} fill={hit ? wordTone(hsl(352, 75, 48)) : 'currentColor'}>{`${v.toLocaleString('en-US')} ${unit}${hit ? ' ✓' : ''}`}</text>
      <rect x={10} y={20} width={340} height={9} rx={4} className="fill-muted" stroke="currentColor" strokeOpacity={0.15} /><rect x={up ? c : 10} y={20} width={up ? 350 - c : c - 10} height={9} rx={4} fill={hsl(352)} opacity={0.3} />
      <path d={`M${c},16V33`} stroke={hsl(352)} strokeWidth={1.5} /><circle cx={p(v)} cy={24.5} r={6} fill={hit ? hsl(352) : hsl(228)} />
    </svg>
  );
}
function MasTool() {
  const [s, setS] = useState(M0); const set = (o: Partial<typeof M0>) => setS((q) => ({ ...q, ...o })); const r = mas2016(s); const fall = s.before > 0 ? Math.round((1 - s.platelets / s.before) * 100) : 0; const looks = [s.fever && 'fever', s.ferritin > 684 && 'high ferritin', (s.platelets <= 181 || fall >= 40) && 'low or falling platelets', s.ast > 48 && 'liver', s.fibrinogen <= 360 && 'fibrinogen used up'].filter(Boolean) as string[];
  const worry = !r.met && (looks.length >= 3 || (s.toc && (fall >= 40 || r.n >= 2)));
  return (
    <Frame id="mas-score" title="The 2016 rule, and what it misses" sub="Fever and ferritin open the door; two of four must follow. Red zones count." src={['ja-mas16', 'ja-hlh', 'ja-still']}>
      <Presets items={[{ l: 'Early turn', v: M0 }, { l: 'Full picture', v: { ...M0, ferritin: 18000, platelets: 88, ast: 340, tg: 320, fibrinogen: 140 } }, { l: 'Active disease only', v: { ...M0, ferritin: 2400, platelets: 610, ast: 32, tg: 110, fibrinogen: 640, before: 580 } }, { l: 'On tocilizumab', v: { ...M0, fever: false, ferritin: 640, platelets: 140, ast: 210, tg: 180, fibrinogen: 170, before: 330, toc: true } }]} onPick={setS} label="Patient:" />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-1">
          <Bar label="Ferritin (the door)" v={s.ferritin} lo={20} hi={50000} cut={684} up unit="ng/mL" hit={s.ferritin > 684} log />
          <Bar label="Platelets" v={s.platelets} lo={0} hi={800} cut={181} up={false} unit="×10⁹/L" hit={r.items.platelets} />
          <Bar label="AST" v={s.ast} lo={0} hi={500} cut={48} up unit="U/L" hit={r.items.ast} />
          <Bar label="Triglycerides" v={s.tg} lo={0} hi={500} cut={156} up unit="mg/dL" hit={r.items.tg} />
          <Bar label="Fibrinogen" v={s.fibrinogen} lo={0} hi={800} cut={360} up={false} unit="mg/dL" hit={r.items.fibrinogen} />
        </div>
        <div className="space-y-3">
          <Toggle label="Fever" on={s.fever} onChange={(fever) => set({ fever })} />
          <Slider label="Ferritin" value={s.ferritin} min={20} max={30000} step={20} unit=" ng/mL" onChange={(ferritin) => set({ ferritin })} />
          <Slider label="Platelets today" value={s.platelets} min={10} max={800} step={1} unit=" ×10⁹/L" onChange={(platelets) => set({ platelets })} />
          <Slider label="Platelets last week" value={s.before} min={50} max={900} step={10} unit=" ×10⁹/L" onChange={(before) => set({ before })} />
          <Slider label="AST" value={s.ast} min={10} max={500} unit=" U/L" onChange={(ast) => set({ ast })} />
          <Slider label="Triglycerides" value={s.tg} min={40} max={500} unit=" mg/dL" onChange={(tg) => set({ tg })} />
          <Slider label="Fibrinogen" value={s.fibrinogen} min={40} max={800} step={5} unit=" mg/dL" onChange={(fibrinogen) => set({ fibrinogen })} />
          <Toggle label="On tocilizumab or canakinumab" hint="hides fever, CRP and part of the ferritin" on={s.toc} onChange={(toc) => set({ toc })} />
        </div>
      </div>
      <div className="mt-3"><Verdict tone={r.met ? 'stop' : worry ? 'warn' : 'info'} title={r.met ? `Rule met: ferritin and ${r.n} of 4` : worry ? 'Rule not met, and still suspicious' : 'Rule not met'}>
        {r.met ? 'Specificity 99%: call rheumatology and hematology now, steroid today.' : !s.fever && !s.toc ? 'No fever: the door is closed.' : s.ferritin <= 684 ? `Ferritin is not over 684${s.toc ? ', but this drug can hold it and the fever down' : ''}.` : `Only ${r.n} of 4: two are needed.`} {fall >= 40 ? `Platelets fell by ${fall}% in a week: in Still disease this alone is an alarm.` : ''} {worry ? `The 2022 EULAR/ACR paper has no score. It asks you to see the features together and over time. Present here: ${looks.join(', ') || 'low counts on a masking drug'}. Repeat ferritin and counts within 12 to 24 hours, and start treatment if they move the wrong way.` : ''} {!r.met && !worry ? 'Sensitivity is only 73%, so repeat the labs daily while the disease is active.' : ''}
      </Verdict></div>
    </Frame>
  );
}

/* ───────────── 4d. the window ───────────── */
type Gate = 'd7' | 'w4' | 'm3' | 'm6';
const GATES: { v: Gate; l: string; items: string[]; miss: string }[] = [
  { v: 'd7', l: 'Day 7', items: ['No fever', 'CRP down by more than half'], miss: 'Raise anakinra toward 4 mg/kg/day in a child, or add steroid for severe disease.' },
  { v: 'w4', l: 'Week 4', items: ['No fever', 'Active joints down by more than half', 'CRP normal', 'Both ratings under 20 of 100'], miss: 'Think about the other class: IL-6 after IL-1, or the reverse.' },
  { v: 'm3', l: 'Month 3', items: ['Inactive disease', 'Steroid under 0.2 mg/kg/day in a child, 0.1 in an adult'], miss: 'Change to the other class and go on tapering the steroid.' },
  { v: 'm6', l: 'Month 6', items: ['Inactive disease', 'No steroid at all'], miss: 'Both classes tried? Then it is difficult-to-treat disease: expert center.' },
];
const COHORT = [{ v: '1', l: '1 year', q: 76, off: 52 }, { v: '5', l: '5 years', q: 96, off: 75 }] as const;
function WindowTool() {
  const [g, setG] = useState<Gate>('d7'); const [done, setDone] = useState<Record<string, boolean>>({}); const [y, setY] = useState<'1' | '5'>('1'); const G = GATES.find((x) => x.v === g) ?? GATES[0]; const co = COHORT.find((x) => x.v === y) ?? COHORT[0]; const met = G.items.filter((i) => done[`${g}${i}`]).length; const all = met === G.items.length;
  const c = useClock({ rate: 25, max: 180 }); const crp = (t: number) => 150 * Math.pow(0.5, t / 4) + 2; const temp0 = (t: number) => Math.max(0, 100 * Math.pow(0.5, t / 2)); const D = Math.round(c.t);
  return (
    <Frame id="il1-window" title="The early window" sub="What an early IL-1 blocker achieved, and the four gates a patient should pass on the way." src={['ja-ana1', 'ja-still', 'ja-acr26']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-3">
          <Segmented label="42 children, anakinra as the first drug" value={y} options={COHORT.map((x) => ({ v: x.v, l: x.l }))} onChange={setY} />
          <Crowd n={100} title={`${co.q} of 100 inactive at ${co.l}, ${co.off} without any drug`} groups={[{ count: co.off, label: `${co.off} inactive, off all drugs`, hue: 150 }, { count: co.q - co.off, label: `${co.q - co.off} inactive on treatment`, hue: 204 }, { count: 100 - co.q, label: `${100 - co.q} still active`, hue: 352 }]} />
          <p className="text-sm">Half were inactive by day 33. Only 1 in 3 ever needed steroid. With the older plans about half still had active disease after a year. It was one center without a control group; neutrophils over 9 ×10⁹/L at the start predicted success.</p>
        </div>
        <div className="space-y-3">
          <Segmented label="Gate" value={g} options={GATES.map((x) => ({ v: x.v, l: x.l }))} onChange={setG} />
          <div className="space-y-1.5">{G.items.map((i) => <Toggle key={`${g}${i}`} label={i} on={!!done[`${g}${i}`]} onChange={(v) => setDone((o) => ({ ...o, [`${g}${i}`]: v }))} />)}</div>
          <Verdict tone={all ? 'ok' : 'warn'} title={all ? `Gate ${G.l.toLowerCase()} passed` : `${met} of ${G.items.length}: gate not passed`}>{all ? (g === 'm6' ? 'Keep it for 3 to 6 months, then stretch the injections step by step.' : 'Stay on course to the next gate.') : G.miss} {g !== 'm6' && 'On tocilizumab a normal CRP proves little.'}</Verdict>
        </div>
      </div>
      <div className="mt-3"><Trend title="A good course over 180 days" series={[{ name: 'CRP ahead', hue: 352, faint: true, pts: Array.from({ length: 61 }, (_, i) => [i * 3, crp(i * 3)]) }, { name: 'fever ahead', hue: 28, dash: true, faint: true, pts: Array.from({ length: 61 }, (_, i) => [i * 3, temp0(i * 3)]) }, { name: 'CRP', hue: 352, pts: Array.from({ length: 61 }, (_, i) => i * 3).filter((t) => t <= Math.max(3, D)).map((t) => [t, crp(t)]) }, { name: 'fever', hue: 28, dash: true, pts: Array.from({ length: 61 }, (_, i) => i * 3).filter((t) => t <= Math.max(3, D)).map((t) => [t, temp0(t)]) }]} x={[0, 180]} y={[0, 160]} xTicks={[0, 30, 60, 90, 120, 150, 180]} yTicks={[0, 50, 100, 150]} xLabel="days on an IL-1 blocker" yLabel="mg/L, %" marks={[{ t: 7, label: 'day 7' }, { t: 28, label: 'wk 4' }, { t: 90, label: 'month 3' }, { t: 180, label: 'month 6' }]} now={c.t} h={190} /><Key items={[{ label: 'CRP', hue: 352 }, { label: 'hours of fever, % of start', hue: 28, dash: true }]} /></div>
      <div className="mt-2 flex flex-wrap gap-2"><Button variant="soft" onClick={() => c.setRunning(!c.running)}>{c.running ? <><Pause className="h-4 w-4" /> Pause</> : <><Play className="h-4 w-4" /> Run</>}</Button><Button variant="outline" onClick={c.reset}><RotateCcw className="h-4 w-4" /> Reset</Button></div>
      <Small>The curve is a teaching drawing of a course that passes every gate, not a patient from the cohort.</Small>
    </Frame>
  );
}

export const TOOLS_JA: Record<string, () => ReactElement> = {
  'jia-sorter': () => <SorterTool />,
  'not-jia': () => <NotJiaTool />,
  'jia-spread': () => <SpreadTool />,
  'leg-length': () => <LegTool />,
  'child-regimen': () => <RegimenTool />,
  'jadas-bench': () => <JadasTool />,
  'jia-year': () => <YearTool />,
  'jia-dose': () => <DoseTool />,
  'stop-and-see': () => <StopTool />,
  'quiet-eye': () => <QuietEyeTool />,
  'eye-schedule': () => <ScheduleTool />,
  'drops-or-step': () => <DropsTool />,
  'fever-chart': () => <FeverTool />,
  'mas-watch': () => <WatchTool />,
  'mas-score': () => <MasTool />,
  'il1-window': () => <WindowTool />,
};
