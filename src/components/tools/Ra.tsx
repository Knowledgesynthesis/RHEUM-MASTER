/* eslint-disable react-refresh/only-export-components */
import { useEffect, useMemo, useState, type ReactElement, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Pause, Play, RotateCcw, Shuffle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Segmented, Slider, Toggle, Verdict, type Tone } from '@/components/ui/Controls';
import { Trend, Key } from '@/components/care/Trend';
import { Crowd } from '@/components/care/Crowd';
import { JointMap, JointKey, cycle } from '@/components/joint/JointMap';
import { HandFilm, JointFilm } from '@/components/joint/HandFilm';
import { JOINT, SET28, both, count, one, type Marks } from '@/lib/joints';
import { useClock } from '@/lib/useClock';
import { cn, wordTone } from '@/lib/utils';
import { Frame, Stat } from './Frame';
import {
  BAND, BAND_HUE, DXS, STEPS, TRUTHS, activityAt, autopilot, boolean2, cdai, cdaiBand, chain, dasBand, dasCrp, dasEsr, dasTerms, drill, erosionOf, filmState, fingerAngles, fingerCase, frontWord, grade, inBoolean, kindOf, load, mimic, narrowOf, neck, points, r1, sdai, sdaiBand, sharpFilm, sharpOf, trap, yearCourse, yearPt,
  type Act, type CourseIn, type Dx, type Fail, type PtsIn, type Sero, type Truth,
} from '@/lib/clinical/ra';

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
/** A curve over the years, six points a year or fewer. */
const yearPts = (max: number, f: (x: number) => number) => Array.from({ length: 61 }, (_, i) => [(i / 60) * max, f((i / 60) * max)] as [number, number]);

/* ───────────── 1a. the 2010 points, live ───────────── */
const SERO: { v: Sero; l: string }[] = [{ v: 'neg', l: 'Normal' }, { v: 'low', l: 'To 3 × ULN' }, { v: 'high', l: 'Over 3 ×' }];
const PRE: { l: string; v: PtsIn }[] = [
  { l: 'Baker, 8 weeks', v: { marks: { ...both(['mcp2', 'mcp3', 'wrist']), ...one(['mtp3'], 'r') }, rf: 'low', acpa: 'high', apr: true, weeks: 8, better: false, erosions: false } },
  { l: 'Seronegative', v: { marks: { ...both(['mcp2', 'mcp3', 'mcp4', 'pip2', 'pip3', 'wrist']), ...one(['knee'], 'l') }, rf: 'neg', acpa: 'neg', apr: true, weeks: 12, better: false, erosions: false } },
  { l: 'Aches, no swelling', v: { marks: both(['mcp2', 'mcp3', 'pip3'], 'tender'), rf: 'neg', acpa: 'high', apr: false, weeks: 20, better: false, erosions: false } },
  { l: 'Knobby fingers', v: { marks: both(['dip2', 'dip3', 'dip5', 'mtp1'], 'both'), rf: 'low', acpa: 'neg', apr: false, weeks: 26, better: false, erosions: false } },
  { l: 'Parvovirus, 3 weeks', v: { marks: both(['mcp2', 'mcp3', 'pip2', 'pip3', 'wrist']), rf: 'low', acpa: 'neg', apr: true, weeks: 3, better: true, erosions: false } },
];
const PART: [string, number, number][] = [['Joints', 5, 352], ['Antibodies', 3, 262], ['CRP or ESR', 1, 28], ['6 weeks', 1, 204]];
function PointsTool() {
  const [p, setP] = useState<PtsIn>(PRE[0].v); const [last, setLast] = useState<string | null>(null); const x = points(p); const set = (q: Partial<PtsIn>) => setP((o) => ({ ...o, ...q }));
  const got = [x.jt, x.se, x.ap, x.du]; let at = 0;
  const out = Object.keys(p.marks).filter((i) => kindOf(i) === 'out').map((i) => JOINT[i].name);
  const kindWord = { small: 'small joint: counts most', large: 'large joint: counts little', out: 'not counted: typical for osteoarthritis', other: 'counts only toward "more than 10"' } as const;
  const tone: Tone = p.better ? 'warn' : p.erosions || x.definite ? 'stop' : !x.entry ? 'info' : 'warn';
  return (
    <Frame id="ra-points" title="The 2010 points, live" sub="Tap joints: once tender, twice swollen, three times both. Tender and swollen both count as involved." src={['ra-crit10', 'ra-perf']}>
      <Presets items={PRE} onPick={(v) => { setP(v); setLast(null); }} label="Patient:" />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0">
          <JointMap marks={p.marks} title="Tap the joints that are tender or swollen" onPick={(id) => { set({ marks: cycle(p.marks, id) }); setLast(id); }} />
          <JointKey />
          <p className="mt-1 min-h-[2.5rem] text-center text-xs text-muted-foreground" aria-live="polite">{last && JOINT[last] ? `${JOINT[last].name}: ${kindWord[kindOf(last)]}.` : 'Tap a joint to see how it counts.'}</p>
        </div>
        <div className="min-w-0 space-y-3">
          <Segmented label="Rheumatoid factor" value={p.rf} options={SERO} onChange={(rf) => set({ rf })} />
          <Segmented label="Anti-CCP" value={p.acpa} options={SERO} onChange={(acpa) => set({ acpa })} />
          <Slider label="Weeks since the first symptom" value={p.weeks} min={1} max={52} unit=" weeks" onChange={(weeks) => set({ weeks })} />
          <Toggle label="CRP or ESR above normal" on={p.apr} onChange={(apr) => set({ apr })} />
          <Toggle label="Something else explains it better" hint="virus, psoriasis, lupus, crystals, osteoarthritis" on={p.better} onChange={(better) => set({ better })} />
          <Toggle label="Typical erosions on a film" on={p.erosions} onChange={(erosions) => set({ erosions })} />
        </div>
      </div>
      <svg viewBox="0 0 360 92" className="mt-3 h-auto w-full" role="img" aria-label={`${x.sum} of 10 points`}>
        <title>{`${x.sum} of 10 points`}</title>
        {Array.from({ length: 10 }, (_, i) => <rect key={i} x={10 + i * 34} y={26} width={32} height={22} rx={4} className="fill-muted" stroke="currentColor" strokeOpacity={0.2} />)}
        {PART.map(([n, , h], i) => { const s = at; at += got[i]; return <g key={n}>{Array.from({ length: got[i] }, (_, j) => <rect key={j} x={10 + (s + j) * 34} y={26} width={32} height={22} rx={4} fill={hsl(h)} />)}<rect x={10 + i * 87} y={68} width={9} height={9} rx={2} fill={hsl(h)} /><text x={22 + i * 87} y={77} fontSize={10.5} fill="currentColor">{`${n} ${got[i]}`}</text></g>; })}
        <path d="M213,18V54" stroke="currentColor" strokeWidth={2} strokeDasharray="4 3" /><text x={218} y={18} fontSize={11} fill="currentColor">6 = definite</text><text x={10} y={18} fontSize={13} fontWeight={700} fill="currentColor">{`${x.sum} of 10`}</text>
      </svg>
      <Verdict tone={tone} title={p.better ? 'Stop: another cause explains it' : p.erosions ? 'Typical erosions with a fitting story: classified without points' : !x.entry ? 'The door is closed: no counted joint is swollen' : x.sum >= 6 ? `${x.sum} points: definite rheumatoid arthritis` : `${x.sum} points: not classified today`}>
        <ul className="list-disc space-y-0.5 pl-4">
          <li>{x.n.small} small, {x.n.large} large{x.n.other ? `, ${x.n.other} other` : ''}: {x.jt} {x.jt === 1 ? 'point' : 'points'}. {x.jt === 5 ? 'More than 10 joints with a small one is the only way to 5.' : x.jt === 3 ? 'Four to 10 small joints.' : x.jt === 2 ? 'One to 3 small joints.' : x.jt === 1 ? 'Two or more large joints.' : 'One large joint alone, or none that counts.'}</li>
          {out.length > 0 && <li>Not counted: {out.join(', ')}.</li>}
          <li>Antibodies: the higher of the two counts, {x.se} points.{x.se === 0 && x.jt < 5 ? ' With both negative, only more than 10 joints can reach 6, and only with raised CRP or ESR or 6 weeks.' : ''}</li>
          <li>{x.sum >= 6 && x.entry && !p.better ? <>The points sort patients for studies. Your decision still needs the search for mimics, films and a call to rheumatology. Next: <Go id="ra-treatment">treatment</Go>.</> : !x.entry && x.se > 0 ? 'Antibody and pain without swelling is a risk stage. Look again in weeks, not months.' : 'A score under 6 can rise. Swollen joints without a name still need rheumatology, and the count again at the next visit.'}</li>
        </ul>
      </Verdict>
    </Frame>
  );
}

/* ───────────── 1b. before the joint ───────────── */
interface Stage { id: string; x: number; y: number; name: string; what: string; base: number; when: string; tx?: { n: number; name: string; note: string }; src: string }
const STAGES: Stage[] = [
  { id: 'all', x: 30, y: 134, name: 'Everyone', what: 'US women. For men it is 1.7 of 100.', base: 4, when: 'over a lifetime (3.6 of 100)', src: 'Minnesota population study' },
  { id: 'smoke', x: 92, y: 126, name: 'Smoke', what: 'Women who smoked more than 20 pack-years: about double. With two shared epitope genes far more.', base: 7, when: 'over a lifetime (3.6 of 100 times 1.94)', src: 'dose-response analysis; our multiplication' },
  { id: 'csa', x: 168, y: 104, name: 'Ache + MRI', what: 'Suspect joint pain with inflammation on MRI, with or without antibodies.', base: 18, when: 'within 2 years', tx: { n: 19, name: 'a year of methotrexate', note: 'No fewer cases, but less pain and better function. At 5 years only the antibody-negative group had fewer (3 of 35 vs 10 of 31).' }, src: 'TREAT EARLIER' },
  { id: 'two', x: 236, y: 78, name: 'Ache + both', what: 'Joint pain with both RF and anti-CCP.', base: 37, when: 'within 2 years', tx: { n: 25, name: 'a year of abatacept', note: 'At 1 year it was 6 vs 29. The gap closes after the drug stops: a delay of months.' }, src: 'APIPPRA' },
  { id: 'mri', x: 306, y: 44, name: 'CCP + MRI', what: 'Joint pain, anti-CCP and inflammation on MRI of the hand.', base: 57, when: 'within 18 months', tx: { n: 35, name: 'six months of abatacept', note: 'At 6 months it was 8 vs 35. Not approved for this use.' }, src: 'ARIAA' },
];
function BeforeTool() {
  const [i, setI] = useState(3); const [tx, setTx] = useState(false); const s = STAGES[i]; const n = tx && s.tx ? s.tx.n : s.base;
  return (
    <Frame id="before-the-joint" title="Before the first swollen joint" sub="Tap a stage. The number is how many of 100 people like this get the disease." src={['ra-life', 'ra-smoke', 'ra-donors', 'ra-treat2', 'ra-treat5', 'ra-apippra', 'ra-ariaa']}>
      <svg viewBox="0 0 360 196" className="h-auto w-full" role="group" aria-label="Stages from genes to arthritis">
        <title>Stages from genes to arthritis</title>
        <path d="M10,150Q90,142 168,118T350,34V168H10Z" fill={hsl(352)} opacity={0.13} /><path d="M10,150Q90,142 168,118T350,34" fill="none" stroke={hsl(352)} strokeWidth={2.5} />
        <path d="M10,160C120,158 150,136 200,112S300,86 350,84" fill="none" stroke={hsl(262)} strokeWidth={2} strokeDasharray="5 4" />
        <text x={14} y={16} fontSize={11} fill={wordTone(hsl(352, 65, 48))}>risk (solid)</text><text x={14} y={31} fontSize={11} fill={wordTone(hsl(262, 60, 58))}>antibodies (dashed): median 4.5 years ahead</text>
        <g className="text-muted-foreground" fontSize={10} fill="currentColor"><path d="M10,170H350" stroke="currentColor" strokeOpacity={0.5} /><text x={12} y={184}>genes, smoke</text><text x={150} y={184} textAnchor="middle">immune, no pain</text><text x={246} y={184} textAnchor="middle">pain</text><text x={350} y={184} textAnchor="end">swelling</text></g>
        {STAGES.map((q, k) => (
          <g key={q.id} role="button" tabIndex={0} aria-pressed={k === i} aria-label={q.name} className="cursor-pointer outline-none focus-visible:opacity-70" onClick={() => setI(k)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setI(k); } }}>
            <circle cx={q.x} cy={q.y} r={18} fill="transparent" /><circle cx={q.x} cy={q.y} r={k === i ? 12 : 9} fill={k === i ? hsl(352) : 'hsl(var(--card))'} stroke={hsl(352)} strokeWidth={2} />
            <text x={q.x} y={q.y + 3.6} fontSize={10} fontWeight={700} textAnchor="middle" fill={k === i ? 'hsl(0 0% 100%)' : 'currentColor'}>{q.base}</text>
            <text x={Math.min(q.x, 326)} y={q.y - 18} fontSize={10} textAnchor="middle" fill="currentColor">{q.name}</text>
          </g>))}
      </svg>
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <Crowd n={100} title={`${n} of 100 develop rheumatoid arthritis`} groups={[{ count: n, label: 'develop the disease', hue: 352 }]} />
        <div className="space-y-3">
          <p className="text-sm">{s.what}</p>
          {s.tx ? <Toggle label={`With ${s.tx.name}`} on={tx} onChange={setTx} /> : <p className="text-sm text-muted-foreground">No drug has been tested here. Not smoking is the one step that lowers this risk.</p>}
          <Verdict tone={n > 30 ? 'warn' : 'info'} title={`${n} of 100 ${s.when}`}>{tx && s.tx ? s.tx.note : `From ${s.src}. ${i >= 2 ? 'These people were chosen in specialist clinics, so the number is too high for a person tested by chance.' : 'Low risk is why nobody should be screened with antibodies.'}`}</Verdict>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 1c. lining, pannus, bone ───────────── */
function PannusTool() {
  const [start, setStart] = useState(24); const [never, setNever] = useState(true); const [ab, setAb] = useState(true); const c = useClock({ rate: 1, max: 10 }); const { t, setT } = c;
  useEffect(() => setT(2), [setT]);
  const cs: CourseIn = { start: never ? 99 : start / 12, act: 1, ab, reach: 0.12 }; const l = load(cs, t), a = activityAt(cs, t); const e = erosionOf(l), n = narrowOf(l);
  const curve = useMemo(() => { const k: CourseIn = { start: never ? 99 : start / 12, act: 1, ab, reach: 0.12 }; return { a: yearPts(10, (x) => activityAt(k, x) * 100), e: yearPts(10, (x) => erosionOf(load(k, x)) * 100), n: yearPts(10, (x) => narrowOf(load(k, x)) * 100) }; }, [start, never, ab]);
  const word = t < 0.05 ? 'Healthy: a thin lining, thick blue cartilage.' : e < 0.03 ? 'The lining is swollen. No bone is lost yet: everything you see can go back.' : n < 0.12 ? 'The swollen lining bites the bare bone at the margin. Space between the bones is still normal.' : n < 0.6 ? 'Pannus covers the cartilage and thins it. The gap on the film is closing.' : 'Cartilage is nearly gone. Quieting the lining now stops pain from swelling, not from the lost surface.';
  return (
    <Frame id="pannus-time" title="Ten years inside one knuckle" sub="A teaching model. Its pace follows a Vienna cohort: most first erosions in year one, nearly all by year two." src={['ra-eros', 'ra-delay', 'ra-jama']}>
      <Presets<[boolean, number]> items={[{ l: 'Never treated', v: [true, 24] }, { l: 'Treated at 3 months', v: [false, 3] }, { l: 'Treated at 2 years', v: [false, 24] }]} onPick={([a2, m]) => { setNever(a2); setStart(m); }} />
      <div className="grid grid-cols-2 gap-2">
        <figure><JointFilm film={false} title={`Section of the knuckle at year ${t.toFixed(1)}`} j={{ swell: a, erosion: e, narrow: n }} /><figcaption className="text-center text-xs text-muted-foreground">section: red lining, blue cartilage</figcaption></figure>
        <figure><JointFilm title={`Film of the knuckle at year ${t.toFixed(1)}`} j={{ swell: a, erosion: e, narrow: n }} /><figcaption className="text-center text-xs text-muted-foreground">the same joint on film</figcaption></figure>
      </div>
      <div className="mt-3 space-y-3">
        <Slider label="Years of disease" value={r1(t)} min={0} max={10} step={0.1} unit=" years" onChange={(v) => { c.setRunning(false); c.setT(v); }} />
        <PlayBar c={c} label="Play 10 years" />
        <Verdict tone={e < 0.03 ? 'ok' : n < 0.12 ? 'warn' : 'stop'} title={`Year ${t.toFixed(1)}`}>{word}</Verdict>
        <Trend h={190} x={[0, 10]} y={[0, 100]} xLabel="Years" yLabel="% of the worst possible" title="Swelling, erosion and space loss over ten years" now={t} marks={never ? [] : [{ t: start / 12, label: 'treatment', hue: 150 }]} series={[{ name: 'swelling', pts: curve.a, hue: 352 }, { name: 'erosion', pts: curve.e, hue: 28 }, { name: 'space lost', pts: curve.n, hue: 204, dash: true }]} />
        <Key items={[{ label: 'swelling', hue: 352 }, { label: 'erosion', hue: 28 }, { label: 'space lost', hue: 204, dash: true }]} />
        <Toggle label="Treat this joint" on={!never} onChange={(v) => setNever(!v)} />
        {!never && <Slider label="Start of effective treatment" value={start} min={1} max={96} unit=" months" onChange={setStart} />}
        <Toggle label="RF or anti-CCP positive" hint="erodes faster" on={ab} onChange={setAb} />
      </div>
    </Frame>
  );
}

/* ───────────── 1d. rheumatoid or mimic ───────────── */
function MimicTool() {
  const q = useQuiz<Dx>(4); const p = mimic(q.seed);
  return (
    <Frame id="ra-or-mimic" title="Rheumatoid, or a mimic?" sub="Endless new patients. Read the joints, the clock and the side clues, then name it." src={['ra-poly', 'ra-parvo', 'ra-iron', 'ra-late', 'ra-crit10']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div><JointMap marks={p.marks} title={`Joints of a ${p.who}`} /><JointKey /></div>
        <div className="space-y-3">
          <p className="text-sm font-medium">{p.who}. Sick for {p.weeks} {p.weeks === 1 ? 'week' : 'weeks'}. Morning stiffness: {p.stiff}.</p>
          <Rows rows={p.rows} />
          <Guess q={q} options={DXS} right={p.dx} ask="Most likely?" />
          {q.guess && <Verdict tone={q.guess === p.dx ? 'ok' : 'warn'} title={DXS.find((d) => d.v === p.dx)?.l ?? ''}><p>{p.why}</p><p className="mt-1"><b>Next:</b> {p.next}</p></Verdict>}
          <Next onClick={q.next} />
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 2a. the score bench ───────────── */
interface Bench { marks: Marks; esr: number; crp: number; pg: number; mg: number }
const BENCH: { l: string; v: Bench }[] = [
  { l: 'New disease', v: { marks: { ...both(['mcp2', 'mcp3', 'wrist', 'pip3']), ...both(['shoulder'], 'tender'), ...one(['knee'], 'l') }, esr: 48, crp: 32, pg: 7, mg: 6 } },
  { l: 'Low activity', v: { marks: { ...one(['mcp2'], 'r', 'both'), ...one(['wrist'], 'l', 'tender') }, esr: 16, crp: 5, pg: 3, mg: 2 } },
  { l: 'Remission', v: { marks: one(['mcp3'], 'r', 'tender'), esr: 8, crp: 2, pg: 1, mg: 0 } },
  { l: 'On an IL-6 blocker', v: { marks: both(['mcp2', 'mcp3', 'wrist'], 'swollen'), esr: 2, crp: 0, pg: 3, mg: 5 } },
  { l: 'With fibromyalgia', v: { marks: both(['shoulder', 'elbow', 'wrist', 'mcp2', 'mcp5', 'pip2', 'pip4', 'knee'], 'tender'), esr: 9, crp: 2, pg: 8, mg: 2 } },
];
const Gauge = ({ y, name, v, cuts, max, band }: { y: number; name: string; v: number; cuts: number[]; max: number; band: number }) => {
  // bands share the bar equally, so every cut can be read
  const edge = [0, ...cuts, max]; const X = (q: number) => { const c = Math.min(max, Math.max(0, q)); let i = edge.findIndex((e, k) => k > 0 && c <= e) - 1; if (i < 0) i = 0; return 8 + 86 * (i + (c - edge[i]) / Math.max(1e-6, edge[i + 1] - edge[i])); };
  return (
    <g>
      <text x={8} y={y - 6} fontSize={11.5} fontWeight={600} fill="currentColor">{name}</text><text x={352} y={y - 6} fontSize={11.5} fontWeight={700} textAnchor="end" fill="currentColor">{`${v.toFixed(1)} ${BAND[band]}`}</text>
      {[0, 1, 2, 3].map((i) => <rect key={i} x={8 + 86 * i} y={y} width={85} height={11} rx={3} fill={hsl(BAND_HUE[i], 60, 52)} opacity={i === band ? 1 : 0.32} />)}
      {cuts.map((c, i) => <text key={c} x={94 + 86 * i} y={y + 22} fontSize={10} textAnchor="middle" className="text-muted-foreground" fill="currentColor">{c}</text>)}
      <path d={`M${X(v)},${y + 13}l-5,-17h10Z`} fill="hsl(var(--foreground))" stroke="hsl(var(--card))" />
    </g>);
};
function BenchTool() {
  const [b, setB] = useState<Bench>(BENCH[0].v); const set = (q: Partial<Bench>) => setB((o) => ({ ...o, ...q }));
  const c = count(b.marks, SET28); const a: Act = { t: c.tender, s: c.swollen, esr: b.esr, crp: b.crp, pg: b.pg, mg: b.mg };
  const e = dasEsr(a), p = dasCrp(a), cd = cdai(a), sd = sdai(a); const T = dasTerms(a); const terms: [string, number, number][] = [['tender', T.tender, 28], ['swollen', T.swollen, 204], ['ESR', T.blood, 352], ['patient', T.global, 262]]; const sum = Math.max(0.01, e); let at = 0;
  const top = [...terms].sort((x, y) => y[1] - x[1])[0]; const bo = boolean2(a);
  const soft = T.tender + T.global, hard = T.swollen + T.blood; const lowBlood = b.esr <= 4 && b.crp <= 1 && a.s >= 3;
  return (
    <Frame id="das-bench" title="The score bench" sub="Tap the 28 joints, set the blood tests and both globals. Four scores move at once." src={['ra-meas', 'ra-crpform', 'ra-acr19', 'ra-rem22', 'ra-cdai']}>
      <Presets items={BENCH} onPick={(v) => setB(v)} label="Patient:" />
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <JointMap marks={b.marks} only={SET28} title="Tap the 28 joints" onPick={(id) => set({ marks: cycle(b.marks, id) })} /><JointKey />
          <div className="mt-2 grid grid-cols-2 gap-2"><Stat label="Tender of 28" value={a.t} /><Stat label="Swollen of 28" value={a.s} /></div>
        </div>
        <div className="space-y-3">
          <Slider label="ESR" value={b.esr} min={1} max={120} unit=" mm/h" onChange={(esr) => set({ esr })} />
          <Slider label="CRP" value={b.crp} min={0} max={120} unit=" mg/L" onChange={(crp) => set({ crp })} hint={`${(b.crp / 10).toFixed(1)} mg/dL: this is the number SDAI wants`} />
          <Slider label="Patient global" value={b.pg} min={0} max={10} step={0.5} unit=" of 10" onChange={(pg) => set({ pg })} />
          <Slider label="Your global" value={b.mg} min={0} max={10} step={0.5} unit=" of 10" onChange={(mg) => set({ mg })} />
        </div>
      </div>
      <svg viewBox="0 0 360 212" className="mt-4 h-auto w-full" role="img" aria-label={`CDAI ${cd.toFixed(1)}, SDAI ${sd.toFixed(1)}, DAS28-ESR ${e.toFixed(1)}, DAS28-CRP ${p.toFixed(1)}`}>
        <title>{`CDAI ${cd.toFixed(1)}, SDAI ${sd.toFixed(1)}, DAS28-ESR ${e.toFixed(1)}, DAS28-CRP ${p.toFixed(1)}`}</title>
        <Gauge y={20} name="CDAI" v={cd} cuts={[2.8, 10, 22]} max={76} band={cdaiBand(cd)} /><Gauge y={72} name="SDAI" v={sd} cuts={[3.3, 11, 26]} max={88} band={sdaiBand(sd)} />
        <Gauge y={124} name="DAS28-ESR" v={e} cuts={[2.6, 3.2, 5.1]} max={9.4} band={dasBand(e)} /><Gauge y={176} name="DAS28-CRP" v={p} cuts={[2.6, 3.2, 5.1]} max={9.4} band={dasBand(p)} />
      </svg>
      <div className="mt-3 text-sm font-medium">What makes up DAS28-ESR</div>
      <svg viewBox="0 0 360 46" className="h-auto w-full" role="img" aria-label="Parts of the DAS28-ESR"><title>Parts of the DAS28-ESR</title>
        {terms.map(([n, v, h], i) => { const w = (344 * v) / sum; const x0 = 8 + at; at += w; return <g key={n}><rect x={x0} y={4} width={Math.max(0, w - 1.5)} height={14} rx={3} fill={hsl(h)} /><rect x={8 + i * 88} y={29} width={9} height={9} rx={2} fill={hsl(h)} /><text x={20 + i * 88} y={38} fontSize={10.5} fill="currentColor">{`${n} ${v.toFixed(2)}`}</text></g>; })}
      </svg>
      <div className="mt-3 space-y-2">
        <Verdict tone={cdaiBand(cd) === 0 ? 'ok' : cdaiBand(cd) === 1 ? 'info' : cdaiBand(cd) === 2 ? 'warn' : 'stop'} title={`CDAI ${a.t} + ${a.s} + ${b.pg} + ${b.mg} = ${r1(cd)}: ${BAND[cdaiBand(cd)]}`}>
          {cdaiBand(cd) === 0 ? 'At target. See every 6 months.' : cdaiBand(cd) === 1 ? 'Low activity: the second-best target. Fine in long disease; early on, aim for remission.' : 'Not at target. Adjust treatment now and look again in 1 to 3 months.'} The largest part of DAS28 is {top[0] === 'patient' ? 'the patient global' : top[0] === 'ESR' ? 'the ESR' : `the ${top[0]} count`}.
        </Verdict>
        {lowBlood && <Verdict tone="warn" title="Swollen joints with blood tests on the floor">Think of an IL-6 blocker. DAS28 is flattered; trust the CDAI.</Verdict>}
        {a.t >= 6 && a.s <= 1 && soft > hard && <Verdict tone="warn" title="Almost all of it is tenderness and the global">Look for fibromyalgia before you change a drug.</Verdict>}
        <div className="rounded-xl border p-3 text-sm"><div className="font-semibold">Remission, 2022 rule: {inBoolean(a) ? 'met' : 'not met'}</div><div className="mt-1 flex flex-wrap gap-x-4 gap-y-1">{['tender 1 or less', 'swollen 1 or less', 'CRP 1 mg/dL or less', 'patient global 2 or less'].map((n, i) => <span key={n}>{bo[i] ? '✓' : '✗'} {n}</span>)}</div></div>
      </div>
    </Frame>
  );
}

/* ───────────── 2b. count against the clock ───────────── */
function DrillTool() {
  const [seed, setSeed] = useState(2); const [t, setTn] = useState(0); const [s, setSw] = useState(0); const [done, setDone] = useState(false); const [n, setN] = useState(0); const [ok, setOk] = useState(0); const c = useClock({ rate: 1, max: 600 });
  const m = useMemo(() => drill(seed), [seed]); const r = count(m, SET28); const right = r.tender === t && r.swollen === s; const outs = Object.keys(m).filter((i) => !SET28.includes(i));
  const check = () => { if (done) return; c.setRunning(false); setDone(true); setN((v) => v + 1); if (right) setOk((v) => v + 1); };
  const next = () => { setSeed((v) => v + 1); setTn(0); setSw(0); setDone(false); c.setT(0); c.setRunning(true); };
  return (
    <Frame id="count-drill" title="Count 28 joints" sub="Only the joints of the 28-joint count score. The map also shows joints that do not." src={['ra-meas', 'ra-das28', 'ra-feet']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div><JointMap marks={m} title="Count the tender and the swollen joints" ring={done ? outs : []} /><JointKey /></div>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2"><Stat label="Seconds" value={Math.floor(c.t)} /><Stat label="Right so far" value={`${ok} of ${n}`} /></div>
          {!done && !c.running && <Button variant="soft" onClick={() => c.setRunning(true)}><Play className="h-4 w-4" /> Start the clock</Button>}
          {c.running && <Button variant="soft" onClick={() => c.setRunning(false)}><Pause className="h-4 w-4" /> Pause</Button>}
          <Slider label="Tender joints" value={t} min={0} max={28} onChange={(v) => { if (!done) setTn(v); }} hint="orange ring, filled or not" />
          <Slider label="Swollen joints" value={s} min={0} max={28} onChange={(v) => { if (!done) setSw(v); }} hint="filled, with or without a ring" />
          <div className="flex flex-wrap gap-2"><Button onClick={check} disabled={done}>Check</Button><Next onClick={next}>New map</Next></div>
          {done && <Verdict tone={right ? 'ok' : 'warn'} title={right ? `Right, in ${Math.floor(c.t)} seconds` : `Tender ${r.tender}, swollen ${r.swollen}`}>Outside the 28 (circled): {outs.map((i) => JOINT[i].name).join(', ')}. {outs.some((i) => /mtp|ankle/.test(i)) ? 'The feet do not score, but they do count: write them beside the number.' : 'Write them beside the number.'}</Verdict>}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 2c. a year and a half to target ───────────── */
function YearTool() {
  const [seed, setSeed] = useState(3); const [steps, setSteps] = useState<number[]>([]); const [seen, setSeen] = useState<number[]>([0]); const p = yearPt(seed); const M = 18;
  const mine = yearCourse(p, steps); const now = steps.length; const v = mine[now]; const cur = steps[now - 1] ?? 0; const over = now >= M;
  const rule = useMemo(() => autopilot(yearPt(seed), 'rule', M), [seed]); const usual = useMemo(() => autopilot(yearPt(seed), 'usual', M), [seed]);
  const go = (s: number, m: number) => { const k = Math.min(m, M - now); if (k <= 0) return; setSteps((o) => [...o, ...Array<number>(k).fill(s)]); setSeen((o) => [...o, now + k]); };
  const reset = (n: number) => { setSeed(n); setSteps([]); setSeen([0]); };
  const pts = (c: number[]) => c.map((y, i) => [i, y] as [number, number]); const months = (c: number[]) => c.filter((y, i) => i > 0 && y <= 10).length; const sinceStep = (() => { let k = 0; for (let i = steps.length - 1; i >= 0 && steps[i] === cur; i--) k += 1; return k; })();
  const advice = now === 0 ? 'Start now. No erosion waits for the next appointment.' : cdaiBand(v) === 0 ? 'Remission. Keep the step; longer gaps are fine.' : sinceStep < 2 ? 'This step needs 2 to 3 months to show its full effect.' : v > 10 ? 'This step has had its time and the target is not reached: step up.' : 'Low activity. In early disease go on for remission.';
  return (
    <Frame id="target-year" title="Eighteen months to target" sub="A teaching model. You decide at each visit. The two autopilot curves are tuned so that groups end near the TICORA remission rates (65 and 16 of 100)." src={['ra-ticora', 'ra-t2t', 'ra-jama', 'ra-eular26']}>
      <div className="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-4"><Stat label="Month" value={now} /><Stat label="CDAI today" value={v.toFixed(1)} tone={hsl(BAND_HUE[cdaiBand(v)], 65, 42)} /><Stat label="State" value={BAND[cdaiBand(v)]} /><Stat label="Months at 10 or less" value={months(mine)} /></div>
      <Trend h={220} x={[0, M]} y={[0, 50]} xLabel="Months" yLabel="CDAI" title="Disease activity over 18 months" band={{ lo: 0, hi: 10, label: 'target' }} now={now} xTicks={[0, 3, 6, 9, 12, 15, 18]}
        series={[...(over ? [{ name: 'usual care', pts: pts(usual.cdai), hue: 28, dash: true }, { name: 'monthly rule', pts: pts(rule.cdai), hue: 150, dash: true }] : []), { name: 'your patient', pts: seen.map((m) => [m, mine[m]] as [number, number]), hue: 212, dots: true }]} />
      <Key items={[{ label: 'your patient, at visits', hue: 212 }, ...(over ? [{ label: 'monthly rule', hue: 150, dash: true }, { label: 'usual care', hue: 28, dash: true }] : [])]} />
      <p className="mt-2 text-sm"><span className="text-muted-foreground">Now on:</span> <b>{STEPS[cur]}</b></p>
      {!over ? (
        <div className="mt-2 space-y-2">
          <div className="flex flex-wrap gap-2">
            {cur < 4 && <Button onClick={() => go(cur + 1, 1)}>Step up, see in 1 month</Button>}
            {cur < 4 && <Button variant="soft" onClick={() => go(cur + 1, 3)}>Step up, see in 3</Button>}
            {now > 0 && <Button variant="outline" onClick={() => go(cur, 1)}>Keep, see in 1 month</Button>}
            {now > 0 && <Button variant="outline" onClick={() => go(cur, 3)}>Keep, see in 3</Button>}
          </div>
          {cur < 4 && <p className="text-xs text-muted-foreground">Next step: {STEPS[cur + 1]}</p>}
          <Verdict tone={now === 0 || (v > 10 && sinceStep >= 2) ? 'warn' : 'info'} title={`Month ${now}: ${BAND[cdaiBand(v)]}`}>{advice}</Verdict>
        </div>
      ) : (
        <Verdict tone={months(mine) + 1 >= months(rule.cdai) ? 'ok' : 'warn'} title={`You: ${months(mine)} of 18 months at 10 or less. Monthly rule: ${months(rule.cdai)}. Usual care: ${months(usual.cdai)}.`}>
          End CDAI {v.toFixed(1)} (rule {rule.cdai[M].toFixed(1)}, usual care {usual.cdai[M].toFixed(1)}). The same drugs were open to all three. What differs is how often someone looked and whether a number forced a change. In TICORA that alone gave remission in 65 vs 16 of 100. Drug choice and doses: <Go id="ra-treatment">treatment</Go>.
        </Verdict>
      )}
      <div className="mt-3 flex flex-wrap gap-2"><Next onClick={() => reset(seed + 1)} /><Button variant="ghost" onClick={() => reset(seed)}><RotateCcw className="h-4 w-4" /> Same patient again</Button></div>
    </Frame>
  );
}

/* ───────────── 2d. scores that mislead ───────────── */
function TrapTool() {
  const q = useQuiz<Truth>(5); const p = trap(q.seed); const c = cdai(p.a), d = dasEsr(p.a); const shown: Marks = q.guess ? p.marks : Object.fromEntries(Object.entries(p.marks).filter(([k]) => SET28.includes(k)));
  return (
    <Frame id="score-trap" title="Does the score tell the truth?" sub="Endless new patients. The numbers are right; the meaning may not be." src={['ra-il6', 'ra-fibro', 'ra-feet', 'ra-feet2']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div><JointMap marks={shown} title={q.guess ? 'All joints examined' : 'The 28 joints as recorded'} ring={q.guess && p.truth === 'feet' ? Object.keys(p.marks).filter((k) => !SET28.includes(k)) : []} only={q.guess ? undefined : SET28} /><JointKey /></div>
        <div className="space-y-3">
          <p className="text-sm font-medium">{p.who}, on {p.drug}. {p.note}</p>
          <div className="grid grid-cols-2 gap-2"><Stat label="DAS28-ESR" value={`${d.toFixed(1)} ${BAND[dasBand(d)]}`} /><Stat label="CDAI" value={`${r1(c)} ${BAND[cdaiBand(c)]}`} /></div>
          <Rows rows={[['Tender / swollen', `${p.a.t} / ${p.a.s}`], ['ESR and CRP', `${p.a.esr} mm/h, ${p.a.crp} mg/L`], ['Patient / your global', `${p.a.pg} / ${p.a.mg}`]]} />
          <Guess q={q} options={TRUTHS} right={p.truth} ask="What is really going on?" />
          {q.guess && <Verdict tone={q.guess === p.truth ? 'ok' : 'warn'} title={TRUTHS.find((x) => x.v === p.truth)?.l ?? ''}><p>{p.why}</p><p className="mt-1"><b>Next:</b> {p.next}</p></Verdict>}
          <Next onClick={q.next} />
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 3a. fifteen years of films ───────────── */
function FilmYears() {
  const [act, setAct] = useState(80); const [ab, setAb] = useState(true); const [start, setStart] = useState(48); const [never, setNever] = useState(false); const [seg, setSeg] = useState<string | null>(null); const c = useClock({ rate: 1.5, max: 15 }); const { t, setT } = c;
  useEffect(() => setT(6), [setT]);
  const cs: CourseIn = { start: never ? 99 : start / 12, act: act / 100, ab, reach: 0.12 }; const f = filmState(cs, t); const l = f.load; const sc = sharpOf(l);
  const curve = useMemo(() => { const k: CourseIn = { start: never ? 99 : start / 12, act: act / 100, ab, reach: 0.12 }; const e: CourseIn = { ...k, start: 0.25 }; return { mine: yearPts(15, (x) => sharpOf(load(k, x))), early: yearPts(15, (x) => sharpOf(load(e, x))) }; }, [start, never, ab, act]);
  const top = Math.max(20, Math.ceil(Math.max(...curve.mine.map((q) => q[1])) / 20) * 20); const j = seg ? f.state[seg] : undefined; const E = erosionOf(l);
  const read = t < 0.05 ? ['Normal film', 'Smooth edges, even gaps.'] : E < 0.03 ? ['Soft tissue only', 'Swelling shows as grey clouds and the bone near the knuckles looks thin. No bite yet.'] : narrowOf(l) < 0.12 ? ['First bites', 'Look at the margins of MCP 2 and 3 and at the end of the ulna.'] : l < 5 ? ['Bites and lost space', 'The gaps close evenly, and more joints join in.'] : l < 11 ? ['Slipping', 'Knuckles slide toward the palm and the fingers drift to the little-finger side.'] : ['Fused wrist', 'The small wrist bones have grown into one block. Pain falls, movement is gone.'];
  return (
    <Frame id="film-years" title="Fifteen years of films" sub="A drawn hand from a teaching model, no real film. Early pace follows the Vienna and BeSt cohorts; the course without treatment is an estimate." src={['ra-eros', 'ra-best1', 'ra-best10', 'ra-film']}>
      <Presets<[number, boolean, number, boolean]> items={[{ l: 'Found and treated early', v: [80, true, 3, false] }, { l: 'Four years late', v: [80, true, 48, false] }, { l: 'Mild, no antibody', v: [45, false, 12, false] }, { l: 'Never treated', v: [90, true, 48, true] }]} onPick={([a, b, s, n]) => { setAct(a); setAb(b); setStart(s); setNever(n); }} />
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <HandFilm state={f.state} thin={f.thin} title={`Hand film at year ${t.toFixed(1)}`} onPick={setSeg} ring={seg ? [seg] : []} />
          <p className="mt-1 text-center text-xs text-muted-foreground" aria-live="polite">{seg ? `${seg.toUpperCase()}: ${j ? `erosion ${Math.round((j.erosion ?? 0) * 100)}%, space lost ${Math.round((j.narrow ?? 0) * 100)}%, swelling ${Math.round((j.swell ?? 0) * 100)}%` : 'spared. End joints are not a rheumatoid site'}.` : 'Tap a joint to read it.'}</p>
        </div>
        <div className="space-y-3">
          <Slider label="Years since the start" value={r1(t)} min={0} max={15} step={0.1} unit=" years" onChange={(v) => { c.setRunning(false); c.setT(v); }} />
          <PlayBar c={c} label="Play 15 years" />
          <Verdict tone={E < 0.03 ? 'ok' : l < 5 ? 'warn' : 'stop'} title={`Year ${t.toFixed(1)}: ${read[0]}`}>{read[1]} Sharp score about {Math.round(sc)} of 448 (both hands and feet).</Verdict>
          <Slider label="Activity before treatment" value={act} min={20} max={100} step={5} unit="%" onChange={setAct} />
          <Toggle label="RF or anti-CCP positive" on={ab} onChange={setAb} />
          <Toggle label="Treated" on={!never} onChange={(v) => setNever(!v)} />
          {!never && <Slider label="Effective treatment starts at" value={start} min={1} max={120} unit=" months" onChange={setStart} />}
        </div>
      </div>
      <div className="mt-3"><Trend h={190} x={[0, 15]} y={[0, top]} xLabel="Years" yLabel="Estimated Sharp score" title="Estimated damage score over 15 years" now={t} series={[{ name: 'treated at 3 months', pts: curve.early, hue: 150, dash: true }, { name: 'this patient', pts: curve.mine, hue: 28 }]} /><Key items={[{ label: 'this patient', hue: 28 }, { label: 'same disease, treated at 3 months', hue: 150, dash: true }]} /></div>
    </Frame>
  );
}

/* ───────────── 3b. the finger workshop ───────────── */
const FAILS: { v: Fail; l: string; part: string; look: string; how: string; help: string }[] = [
  { v: 'none', l: 'Healthy', part: 'nothing', look: 'A gentle curve.', how: 'The extensor pulls on the back, the flexors on the palm side. The central slip straightens the middle joint, the two side bands the end joint.', help: 'Nothing to do.' },
  { v: 'plate', l: 'Swan neck', part: 'palm-side plate of the PIP', look: 'Middle joint bent backward, end joint bent down.', how: 'Swelling stretches the plate that stops the PIP from bending backward. The side bands ride up on the back and pull it further. The end tendon goes slack and the tip drops.', help: 'Ring splint that blocks the backward bend.' },
  { v: 'slip', l: 'Boutonniere', part: 'central slip', look: 'Middle joint bent, end joint stretched backward.', how: 'The slip on the back of the PIP tears. The side bands slide toward the palm and now bend the joint they used to straighten. The bone head pokes through like a button.', help: 'Splint the middle joint straight, move the end joint.' },
  { v: 'end', l: 'Mallet', part: 'end tendon at the DIP', look: 'Only the tip droops.', how: 'The tendon to the last bone is off. Usually an injury, seldom rheumatoid disease.', help: 'Splint the tip straight, day and night, for weeks.' },
  { v: 'thumb', l: 'Z thumb', part: 'short extensor and hood of the MCP', look: 'Knuckle bent, end joint stretched backward.', how: 'The MCP swells and its extensor slips off. The long extensor then pulls the end joint back.', help: 'Thumb splint and jar openers; fusion of the MCP if fixed.' },
];
function Finger({ f, k, title }: { f: Fail; k: number; title: string }) {
  const thumb = f === 'thumb'; const ang = fingerAngles(f, k); const len = thumb ? [88, 72, 46] : [88, 78, 54, 38]; const P = chain(26, 78, len, ang); const W = thumb ? [12, 11, 9] : [11, 10, 8.5, 7];
  const nrm = (h: number, d: number) => { const r = (h * Math.PI) / 180; return { dx: Math.sin(r) * d, dy: -Math.cos(r) * d }; };
  const at = (i: number, d: number) => { const h = i === 0 ? P[0].h : i >= P.length - 1 ? P[P.length - 2].h : (P[i - 1].h + P[i].h) / 2; const o = nrm(h, d); return { x: P[i].x + o.dx, y: P[i].y + o.dy }; };
  const mid = (i: number, d: number, q = 0.5) => { const o = nrm(P[i].h, d); return { x: P[i].x + (P[i + 1].x - P[i].x) * q + o.dx, y: P[i].y + (P[i + 1].y - P[i].y) * q + o.dy }; };
  const path = (a: { x: number; y: number }[]) => a.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(''); const e = hsl(204, 70, 48), fl = hsl(28, 85, 48);
  const band = f === 'slip' ? 13 - 24 * k : f === 'plate' ? 13 + 5 * k : 13; const bad = f === 'plate' ? at(2, -14) : f === 'slip' ? at(2, 15) : f === 'end' ? at(3, 12) : f === 'thumb' ? at(1, 16) : null; const names = thumb ? ['MCP', 'IP'] : ['MCP', 'PIP', 'DIP'];
  return (
    <svg viewBox="0 0 330 186" className="mx-auto h-auto w-full max-w-[460px]" role="img" aria-label={title}>
      <title>{title}</title>
      <path d={path(P)} fill="none" stroke={hsl(20, 45, 72)} strokeWidth={38} strokeLinecap="round" strokeLinejoin="round" opacity={0.55} />
      {P.slice(0, -1).map((p, i) => <g key={i} transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${p.h.toFixed(1)})`}><path d={`M3,${-W[i]}Q${len[i] / 2},${-W[i] * 0.45} ${len[i] - 5},${-W[i] * 0.9}Q${len[i] + 1},0 ${len[i] - 5},${W[i] * 0.9}Q${len[i] / 2},${W[i] * 0.45} 3,${W[i]}Q-1,0 3,${-W[i]}Z`} fill={hsl(42, 45, 84)} stroke={hsl(38, 30, 50)} strokeWidth={1.2} /></g>)}
      <path d={path([mid(0, -14, 0.1), at(1, -15), ...(thumb ? [mid(2, -9, 0.3)] : [mid(1, -13), at(2, -14), mid(2, -11), mid(3, -8, 0.35)])])} fill="none" stroke={fl} strokeWidth={3} strokeLinejoin="round" />
      {thumb ? <path d={path([mid(0, 14, 0.1), at(1, 15 - 6 * k), mid(1, 12), at(2, 12), mid(2, 8, 0.4)])} fill="none" stroke={e} strokeWidth={3} strokeLinejoin="round" />
        : <g fill="none" stroke={e} strokeLinejoin="round"><path d={path([mid(0, 14, 0.1), at(1, 15), mid(1, 12)])} strokeWidth={3.4} /><path d={path([mid(1, 12), at(2, 13), mid(2, 9, 0.25)])} strokeWidth={3} strokeDasharray={f === 'slip' && k > 0.1 ? '3 6' : undefined} /><path d={path([mid(1, 12), at(2, band), mid(2, f === 'slip' ? 9 - 8 * k : 9), at(3, 10), mid(3, 6, 0.35)])} strokeWidth={2} strokeDasharray={f === 'end' && k > 0.1 ? '3 6' : undefined} stroke={hsl(176, 65, 40)} /></g>}
      {bad && k > 0.1 && <g><circle cx={bad.x} cy={bad.y} r={9} fill="none" stroke={hsl(352, 78, 52)} strokeWidth={2.4} /><path d={`M${bad.x - 4},${bad.y - 4}l8,8m0,-8l-8,8`} stroke={hsl(352, 78, 52)} strokeWidth={2} /></g>}
      {names.map((n, i) => { const p = at(i + 1, -32); return <text key={n} x={Math.max(16, Math.min(314, p.x))} y={Math.min(168, p.y + 6)} fontSize={11} fontWeight={600} textAnchor="middle" fill="currentColor">{n}</text>; })}
      <g className="text-muted-foreground" fontSize={10.5} fill="currentColor"><text x={8} y={13}>back of the hand</text><text x={8} y={181}>palm side</text></g>
    </svg>
  );
}
function DeformityTool() {
  const [mode, setMode] = useState<'learn' | 'quiz'>('learn'); const [f, setF] = useState<Fail>('plate'); const [k, setK] = useState(80); const q = useQuiz<Fail>(1); const z = fingerCase(q.seed); const D = FAILS.find((x) => x.v === f) ?? FAILS[0]; const R = FAILS.find((x) => x.v === z.f) ?? FAILS[0];
  return (
    <Frame id="deformity-lab" title="The finger workshop" sub="Side view. Break one part and watch the balance tip." src={['ra-hand', 'ra-hand10']}>
      <Segmented value={mode} options={[{ v: 'learn', l: 'Break a part' }, { v: 'quiz', l: 'Name the finger' }]} onChange={setMode} />
      {mode === 'learn' ? (
        <div className="mt-3 space-y-3">
          <Finger f={f} k={f === 'none' ? 0 : k / 100} title={`${D.l}, side view of the finger`} />
          <Key items={[{ label: 'extensor and central slip', hue: 204 }, { label: 'side band', hue: 176 }, { label: 'flexor', hue: 28 }]} />
          <div className="flex flex-wrap gap-1.5">{FAILS.map((x) => <Chip key={x.v} on={f === x.v} onClick={() => setF(x.v)}>{x.l}</Chip>)}</div>
          {f !== 'none' && <Slider label="How far it has gone" value={k} min={0} max={100} unit="%" onChange={setK} />}
          <Verdict tone={f === 'none' ? 'ok' : 'warn'} title={f === 'none' ? 'Balance' : `${D.l}: the ${D.part} gave way`}><p><b>Look:</b> {D.look}</p><p><b>Why:</b> {D.how}</p><p><b>Help:</b> {D.help} {f !== 'none' && 'Try to correct it with your own hand first: if it goes, splints and therapy work. If it is stiff, ask the hand surgeon.'}</p></Verdict>
        </div>
      ) : (
        <div className="mt-3 space-y-3">
          <Finger f={z.f} k={z.k} title="Unknown finger, side view" />
          <Guess q={q} options={FAILS.filter((x) => x.v !== 'none').map((x) => ({ v: x.v, l: x.l }))} right={z.f} ask="Which deformity?" />
          {q.guess && <Verdict tone={q.guess === z.f ? 'ok' : 'warn'} title={`${R.l}: the ${R.part}`}>{R.look} {R.how}</Verdict>}
          <Next onClick={q.next}>Next finger</Next>
        </div>
      )}
    </Frame>
  );
}

/* ───────────── 3c. the neck ───────────── */
const NP = [{ l: 'Healthy', v: [2, 20, 0] }, { l: 'Loose, roomy canal', v: [8, 24, 0] }, { l: 'Loose, tight canal', v: [8, 17, 2] }] as { l: string; v: [number, number, number] }[];
function NeckTool() {
  const [gap, setGap] = useState(8); const [room, setRoom] = useState(18); const [pan, setPan] = useState(1); const [fx, setFx] = useState(false); const [sg, setSg] = useState(false); const [risk, setRisk] = useState<string[]>([]);
  const n = neck({ gap, room, pannus: pan, flexed: fx }); const bent = neck({ gap, room, pannus: pan, flexed: true }); const S = 5, dl = 150, dr = 205; const ax = dl - n.front * S, px = dr + n.back * S; const cw = Math.min(50, Math.max(9, (n.free - 3) * S)); const cx0 = dr + pan * S + (n.free * S) / 2; const bad = n.back < 14 || n.free < 11;
  const RISK: [string, string][] = [['sign', 'Neck pain or nerve signs'], ['long', 'Long disease with erosions'], ['ster', 'Years of steroids'], ['known', 'Known slip']];
  const tone: Tone = sg || bent.back < 14 ? 'stop' : bent.front >= 3 ? 'warn' : 'ok'; const hidden = !fx && n.front < 3 && bent.front > 3;
  return (
    <Frame id="neck-check" title="The gap nobody feels" sub="C1 and C2 from the side, face to the left. Bend the neck and measure. Adult numbers." src={['ra-boden', 'ra-neck', 'ra-necktime', 'ra-neckor']}>
      <Presets items={NP} onPick={([g, r, p]) => { setGap(g); setRoom(r); setPan(p); }} />
      <svg viewBox="0 0 360 236" className="mx-auto h-auto w-full max-w-[520px]" role="img" aria-label={`Front gap ${n.front} mm, back gap ${n.back} mm`}>
        <title>{`Front gap ${n.front} mm, back gap ${n.back} mm`}</title>
        <g transform={`translate(${(fx ? -6 : 0) + (ax - dl)} 0) rotate(${fx ? -9 : 0} 200 60)`}><path d="M66,42Q60,2 150,2H300Q352,6 344,40Q330,50 290,46L262,40Q240,34 214,42L120,46Q90,52 66,42Z" className="fill-muted" stroke="currentColor" strokeOpacity={0.35} /><text x={196} y={26} fontSize={11} textAnchor="middle" fill="currentColor" className="text-muted-foreground">skull</text></g>
        <path d={`M${cx0 - cw / 2},52C${cx0 - cw / 2},90 ${cx0 - cw / 2},120 ${dr + 22},236H${dr + 72}C${dr + 78},180 ${cx0 + cw / 2},120 ${cx0 + cw / 2},52Z`} fill={bad ? hsl(352, 70, 60) : hsl(48, 80, 66)} stroke={bad ? hsl(352, 70, 45) : hsl(42, 60, 45)} />
        <g fill={hsl(42, 45, 84)} stroke={hsl(38, 30, 48)} strokeWidth={1.5}>
          <path d={`M${dl},76Q${dl},56 ${dl + 27},56Q${dr},56 ${dr},76L${dr - 2},128H${dr + 6}V168H${dl - 14}V128H${dl + 2}Z`} /><rect x={dl - 14} y={176} width={72} height={30} rx={5} /><rect x={dl - 14} y={213} width={72} height={30} rx={5} />
          <ellipse cx={ax - 13} cy={88} rx={13} ry={18} /><ellipse cx={px + 13} cy={88} rx={13} ry={16} /><path d={`M${dr + 78},140l44,14q8,10 -6,14l-40,-6Z`} /><path d={`M${dr + 76},184l36,8q6,8 -4,12l-34,-4Z`} />
        </g>
        {pan > 0 && <ellipse cx={dr + (pan * S) / 2} cy={86} rx={(pan * S) / 2 + 2} ry={20} fill={hsl(352, 60, 62)} />}
        <g fontSize={11} fill="currentColor"><text x={dl + 27} y={96} textAnchor="middle" fill="hsl(30 30% 25%)">dens</text><text x={dl + 22} y={152} textAnchor="middle" fill="hsl(30 30% 25%)">C2</text><text x={ax - 13} y={92} textAnchor="middle" fill="hsl(30 30% 25%)">C1</text><text x={px + 13} y={92} textAnchor="middle" fill="hsl(30 30% 25%)">C1</text></g>
        <g strokeWidth={2} fontSize={11.5} fontWeight={700}><path d={`M${ax},116H${dl}M${ax},111v10M${dl},111v10`} stroke={hsl(204, 80, 45)} /><text x={Math.min(ax, 136)} y={134} textAnchor="end" fill={wordTone(hsl(204, 80, 45))}>{`front ${n.front} mm`}</text><path d={`M${dr},116H${px}M${dr},111v10M${px},111v10`} stroke={hsl(262, 60, 55)} /><text x={356} y={130} textAnchor="end" fill={wordTone(hsl(262, 60, 55))}>{`back ${n.back} mm`}</text></g>
        <text x={dr + 47} y={226} fontSize={11} textAnchor="middle" fill="hsl(30 30% 25%)">cord</text>
      </svg>
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="space-y-3">
          <Segmented value={fx ? 'b' : 's'} options={[{ v: 's', l: 'Neck straight' }, { v: 'b', l: 'Neck bent' }]} onChange={(v) => setFx(v === 'b')} />
          <Slider label="Front gap when bent" value={gap} min={1} max={14} step={0.5} unit=" mm" onChange={setGap} hint="under 3 normal, over 5 unstable" />
          <Slider label="Room behind the dens, no slip" value={room} min={15} max={24} step={0.5} unit=" mm" onChange={setRoom} hint="people differ; this is birth luck" />
          <Slider label="Pannus behind the dens" value={pan} min={0} max={5} step={0.5} unit=" mm" onChange={setPan} hint="seen on MRI, not on a film" />
          <Toggle label="Electric shocks, clumsy hands, unsteady legs or bladder change" on={sg} onChange={setSg} />
        </div>
        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-2"><Stat label="Front gap" value={`${n.front} mm`} /><Stat label="Back gap" value={`${n.back} mm`} /><Stat label="Left for the cord" value={`${n.free} mm`} tone={bad ? hsl(352, 75, 48) : undefined} /></div>
          {hidden && <Verdict tone="info" title="Hidden on this film">The straight neck looks normal. Bent, the gap is {bent.front} mm. Order films in both positions.</Verdict>}
          <Verdict tone={tone} title={sg ? 'Cord signs: today' : bent.back < 14 ? 'Too little room for the cord' : frontWord(bent.front) === 'unstable' ? 'Unstable, with room to spare' : frontWord(bent.front) === 'slip' ? 'A small slip' : 'Normal'}>{sg ? 'Collar, no manipulation, MRI and spine surgeon the same day, whatever the film says. Signs outrank millimeters.' : bent.back < 14 ? `Bent, the back gap is ${bent.back} mm. Under 14 mm went with paralysis in the classic series, and under 10 mm nobody recovered. MRI and spine surgeon soon, before any planned operation.` : bent.front > 5 ? 'The front gap proves the slip but does not predict the cord. The back gap does, and it is 14 mm or more. MRI if symptoms, films again over time, tell every anesthesiologist.' : bent.front >= 3 ? 'Record it, control the disease, repeat films if symptoms come.' : 'No slip at C1. Slips can also occur lower down.'}</Verdict>
          <div><div className="mb-1 text-sm font-medium">Planned anesthesia. What applies?</div><div className="flex flex-wrap gap-1.5">{RISK.map(([v, l]) => <Chip key={v} on={risk.includes(v)} onClick={() => setRisk((o) => (o.includes(v) ? o.filter((x) => x !== v) : [...o, v]))}>{l}</Chip>)}</div></div>
          <p className="text-sm" aria-live="polite">{risk.length ? `${risk.length} ${risk.length === 1 ? 'reason' : 'reasons'} for side films with the neck bent and stretched before the operation${risk.includes('sign') || risk.includes('known') ? ', and an MRI' : ''}.` : 'No special reason: tell the anesthesiologist about the disease and ask about the neck.'} <span className="text-muted-foreground">No agreed rule exists; these reasons are a sensible list, not a guideline.</span></p>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 3d. score a film ───────────── */
function SharpTool() {
  const [seed, setSeed] = useState(1); const [mode, setMode] = useState<'e' | 'n'>('e'); const [ero, setEro] = useState<string[]>([]); const [nar, setNar] = useState<string[]>([]); const [done, setDone] = useState(false); const [tot, setTot] = useState([0, 0]);
  const F = useMemo(() => sharpFilm(seed), [seed]); const ge = grade(ero, F.ero), gn = grade(nar, F.nar); const all = F.ero.length + F.nar.length; const hits = ge.hit + gn.hit; const extra = ge.extra.length + gn.extra.length; const up = (a: string[]) => (a.length ? a.map((x) => x.toUpperCase()).join(', ') : 'none');
  const tap = (id: string) => { if (done) return; (mode === 'e' ? setEro : setNar)((o) => (o.includes(id) ? o.filter((x) => x !== id) : [...o, id])); };
  const check = () => { if (done) return; setDone(true); setTot(([a, b]) => [a + hits, b + all]); }; const next = () => { setSeed((s) => s + 1); setEro([]); setNar([]); setDone(false); setMode('e'); };
  return (
    <Frame id="sharp-count" title="Read the film like a trial does" sub="First tap every joint with a bite at the edge, then every joint with a closed gap. A drawn hand, no real film." src={['ra-svdh', 'ra-svdh2', 'ra-film']}>
      <div className="grid gap-4 md:grid-cols-2">
        <HandFilm state={F.state} title="Unknown hand film: tap the damaged joints" onPick={tap} ring={done ? (mode === 'e' ? F.ero : F.nar) : mode === 'e' ? ero : nar} />
        <div className="space-y-3">
          <Segmented value={mode} options={[{ v: 'e', l: 'Erosions' }, { v: 'n', l: 'Closed gaps' }]} onChange={setMode} />
          <Rows rows={[['Your erosions', up(ero)], ['Your closed gaps', up(nar)]]} />
          <div className="flex flex-wrap gap-2"><Button onClick={check} disabled={done}>Check</Button><Next onClick={next}>New film</Next></div>
          {done && <Verdict tone={hits === all && !extra ? 'ok' : 'warn'} title={`${hits} of ${all} found${extra ? `, ${extra} too many` : ''}`}>
            <p>Erosions: {up(F.ero)}. Closed gaps: {up(F.nar)}. The dashed rings show the answer for the list you select.</p>
            {F.fake.length > 0 && <p className="mt-1">{up(F.fake)} has spurs and a lost gap: osteoarthritis. End joints are not scored.</p>}
          </Verdict>}
          <Stat label="Found so far" value={`${tot[0]} of ${tot[1]}`} />
          <svg viewBox="0 0 360 96" className="h-auto w-full" role="img" aria-label="Maximum of the Sharp score by part"><title>Maximum of the Sharp score by part</title>
            {([['hands, erosion', 160, 352], ['hands, space', 120, 204], ['feet, erosion', 120, 28], ['feet, space', 48, 262]] as [string, number, number][]).map(([l, v, h], i) => <g key={l}><text x={92} y={16 + i * 22} fontSize={11} textAnchor="end" fill="currentColor">{l}</text><rect x={98} y={5 + i * 22} width={v * 1.4} height={14} rx={3} fill={hsl(h)} /><text x={104 + v * 1.4} y={16 + i * 22} fontSize={11} fill="currentColor">{v}</text></g>)}
          </svg>
          <p className="text-xs text-muted-foreground">Together 448. In real use each area is graded: erosion 0 to 5, space 0 to 4. A change under about 9 points can be reading error.</p>
        </div>
      </div>
    </Frame>
  );
}

export const TOOLS_RA: Record<string, () => ReactElement> = {
  'ra-points': () => <PointsTool />,
  'before-the-joint': () => <BeforeTool />,
  'pannus-time': () => <PannusTool />,
  'ra-or-mimic': () => <MimicTool />,
  'das-bench': () => <BenchTool />,
  'count-drill': () => <DrillTool />,
  'target-year': () => <YearTool />,
  'score-trap': () => <TrapTool />,
  'film-years': () => <FilmYears />,
  'deformity-lab': () => <DeformityTool />,
  'neck-check': () => <NeckTool />,
  'sharp-count': () => <SharpTool />,
};
