/* eslint-disable react-refresh/only-export-components */
import { useMemo, useState, type KeyboardEvent, type ReactElement, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Pause, Play, RotateCcw, Shuffle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Segmented, Slider, Toggle, Verdict, type Tone } from '@/components/ui/Controls';
import { Trend, Key } from '@/components/care/Trend';
import { JointMap, JointKey, cycle } from '@/components/joint/JointMap';
import { HandFilm } from '@/components/joint/HandFilm';
import { finger, one, toe, both } from '@/lib/joints';
import { useClock } from '@/lib/useClock';
import { cn, ink } from '@/lib/utils';
import { Frame, Stat } from './Frame';
import {
  DOMS, DOM_NAME, EYE, FAM, FAMS, FEAT, FEATS, GERMS, GUT, PAT, PATS, VDX, VTEST, asasPeripheral, caspar, cellGrade, dots, exposureCase, eyeCase, famCase, fits, gradeWord, gutCase, mda, patCase, patFilm, patMarks, people, rankDrugs, stateAt, tally, viralCase,
  type CasparIn, type Dom, type EyeLook, type Fam, type Feat, type Germ, type Gut, type Lvl, type MdaIn, type Now, type Pat, type Psor, type Urg, type Vdx,
} from '@/lib/clinical/sb';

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
/** Props that turn an SVG group into a button. */
const press = (label: string, on: boolean, f: () => void) => ({ role: 'button', tabIndex: 0, 'aria-pressed': on, 'aria-label': label, className: 'cursor-pointer outline-none focus-visible:opacity-70', onClick: f, onKeyDown: (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } } });

/* ───────────── 1a. patterns: joint map and film ───────────── */
function PsaPatterns() {
  const [mode, setMode] = useState<'quiz' | 'atlas'>('quiz'); const q = useQuiz<Pat>(1); const [skin, setSkin] = useState(false); const [blood, setBlood] = useState(false);
  const [pat, setPat] = useState<Pat>('oligo'); const [yr, setYr] = useState(8); const k = useMemo(() => patCase(q.seed), [q.seed]);
  const quiz = mode === 'quiz'; const dx = quiz ? k.dx : pat; const seed = quiz ? k.seed : 5; const marks = quiz ? k.marks : patMarks(pat, 5); const f = patFilm(dx, quiz ? 8 : yr, seed); const shown = !quiz || !!q.guess; const P = PAT[dx];
  const next = () => { q.next(); setSkin(false); setBlood(false); };
  return (
    <Frame id="psa-patterns" title="Name the pattern" sub="Map of the whole body and a drawn film of the right hand (thumb on the left). New patients without end. Drawings, not real films." src={['sb-ccf', 'sb-caspar', 'sb-mutil']}>
      <Segmented value={mode} options={[{ v: 'quiz', l: 'Quiz' }, { v: 'atlas', l: 'Compare and age' }]} onChange={setMode} />
      {quiz ? <p className="mt-3 text-sm font-medium">{k.story}</p> : <div className="mt-3 flex flex-wrap gap-1.5">{PATS.map((p) => <Chip key={p} on={p === pat} onClick={() => setPat(p)}>{PAT[p].name}</Chip>)}</div>}
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="min-w-0"><JointMap marks={marks} axial entheses title={quiz ? 'Joints of this patient' : `Typical joints: ${P.name}`} /><JointKey stiff /></div>
        <figure className="min-w-0"><HandFilm state={f.state} thin={f.thin} title={quiz ? 'Drawn film of the right hand' : `Hand film after ${yr} years: ${P.name}`} /><figcaption className="mt-1 text-center text-xs text-muted-foreground">right hand, {quiz ? 'today' : `after ${yr} years`}</figcaption></figure>
      </div>
      <div className="mt-3 space-y-3">
        {!quiz && <Slider label="Years without effective treatment" value={yr} min={0} max={20} unit=" years" onChange={setYr} />}
        {quiz && <div className="flex flex-wrap gap-1.5"><Chip on={skin} onClick={() => setSkin(true)}>{skin ? k.skin : 'Look at skin and nails'}</Chip><Chip on={blood} onClick={() => setBlood(true)}>{blood ? k.blood : 'Look at the blood tests'}</Chip></div>}
        {quiz && <Guess q={q} ask="Which pattern is it?" right={k.dx} options={PATS.map((p) => ({ v: p, l: PAT[p].name }))} />}
        {shown && <Verdict tone={!quiz ? 'info' : q.guess === k.dx ? 'ok' : 'warn'} title={!quiz ? P.name : q.guess === k.dx ? `Right: ${P.name}` : `It is ${P.name}, not ${PAT[q.guess ?? 'ra'].name}`}><ul className="list-disc space-y-0.5 pl-4">{P.tell.map((t) => <li key={t}>{t}</li>)}<li><b>Next:</b> {P.next}</li></ul></Verdict>}
        {quiz && <Next onClick={next} />}
      </div>
    </Frame>
  );
}

/* ───────────── 1b. CASPAR on a drawn patient ───────────── */
const PSOR: Psor[] = ['none', 'now', 'past', 'family'];
const PSOR_W: Record<Psor, string> = { none: 'no psoriasis', now: 'now: 2', past: 'in the past: 1', family: 'family: 1' };
const CPRE: { l: string; v: CasparIn }[] = [
  { l: 'No rash at all', v: { entry: true, psor: 'family', nail: true, dact: true, rfNeg: true, bone: false } }, { l: 'Plaques and one knee', v: { entry: true, psor: 'now', nail: false, dact: false, rfNeg: true, bone: false } },
  { l: 'Plaques, RF positive', v: { entry: true, psor: 'now', nail: false, dact: false, rfNeg: false, bone: false } }, { l: 'Plaques, aches only', v: { entry: false, psor: 'now', nail: true, dact: false, rfNeg: true, bone: false } },
];
function CasparBuild() {
  const [c, setC] = useState<CasparIn>(CPRE[0].v); const x = caspar(c); const set = (p: Partial<CasparIn>) => setC((o) => ({ ...o, ...p })); const red = hsl(2, 62, 56), sk = 'hsl(26 42% 62%)', skd = 'hsl(24 32% 40%)', scale = 'hsl(210 12% 92%)';
  const cyc = () => set({ psor: PSOR[(PSOR.indexOf(c.psor) + 1) % 4] });
  const tile = (i: number, on: boolean, label: string, cap: string, pts: number, f: () => void, art: ReactNode) => {
    const gx = 6 + (i % 2) * 176, gy = 6 + Math.floor(i / 2) * 116;
    return <g key={label} transform={`translate(${gx} ${gy})`} {...press(`${label}: ${cap}`, on, f)}><rect width={170} height={110} rx={10} fill="hsl(var(--card))" stroke={on ? hsl(14) : 'currentColor'} strokeOpacity={on ? 1 : 0.25} strokeWidth={on ? 2.4 : 1} />{art}<text x={10} y={90} fontSize={11.5} fontWeight={700} fill="currentColor">{label}</text><text x={10} y={103} fontSize={10.5} fill="currentColor" opacity={0.75}>{cap}</text><circle cx={152} cy={18} r={11} fill={pts ? hsl(14) : 'transparent'} stroke={pts ? 'none' : 'currentColor'} strokeOpacity={0.3} /><text x={152} y={22} textAnchor="middle" fontSize={12} fontWeight={700} fill={pts ? 'hsl(0 0% 100%)' : 'currentColor'}>{pts}</text></g>;
  };
  return (
    <Frame id="caspar-build" title="Build a CASPAR score" sub="Tap a tile. The psoriasis tile steps through none, now, past, family: only one of them counts." src={['sb-caspar']}>
      <Presets items={CPRE} onPick={setC} label="Patient:" />
      <svg viewBox="0 0 358 352" className="mx-auto h-auto w-full max-w-[460px]" role="group" aria-label="Six findings to tap">
        <title>Six findings to tap</title>
        {tile(0, c.entry, 'Inflamed joint', c.entry ? 'swollen: the door is open' : 'ache only: door closed', 0, () => set({ entry: !c.entry }), <g><path d="M22,14Q62,20 64,38T22,64Z" fill={sk} stroke={skd} /><path d="M118,14Q78,20 76,38T118,64Z" fill={sk} stroke={skd} /><ellipse cx={70} cy={39} rx={c.entry ? 25 : 13} ry={c.entry ? 27 : 20} fill={c.entry ? red : sk} opacity={c.entry ? 0.75 : 1} stroke={skd} /></g>)}
        {tile(1, c.psor !== 'none', 'Psoriasis', PSOR_W[c.psor], x.parts.psor, cyc, c.psor === 'family' ? <g stroke="currentColor" strokeOpacity={0.6} fill="none" strokeWidth={1.6}><path d="M48,24H92M70,24V44M46,44H94M46,44V52M94,44V52" /><rect x={34} y={16} width={15} height={15} fill={red} /><circle cx={100} cy={24} r={8} className="fill-muted" /><circle cx={46} cy={60} r={8} fill={hsl(204)} fillOpacity={0.6} /><rect x={86} y={52} width={15} height={15} className="fill-muted" /></g> : <g><path d="M14,58Q48,52 60,30Q72,10 124,12L126,42Q92,40 82,54T54,74Q28,78 14,74Z" fill={sk} stroke={skd} />{c.psor === 'now' && <g><ellipse cx={72} cy={36} rx={17} ry={13} fill={red} transform="rotate(-38 72 36)" /><path d="M62,40l7,-6M68,45l9,-9M72,31l7,-6M79,38l5,-5" stroke={scale} strokeWidth={3.4} strokeLinecap="round" /></g>}{c.psor === 'past' && <ellipse cx={72} cy={36} rx={16} ry={12} fill="hsl(24 34% 48%)" opacity={0.6} transform="rotate(-38 72 36)" />}</g>)}
        {tile(2, c.nail, 'Nails', c.nail ? 'pits, lifted edge' : 'smooth', x.parts.nail, () => set({ nail: !c.nail }), <g><path d="M44,76V34Q44,8 72,8T100,34V76Z" fill={sk} stroke={skd} /><path d="M52,50V32Q52,14 72,14T92,32V50Q72,58 52,50Z" fill="hsl(12 50% 82%)" stroke={skd} />{c.nail && <g><path d="M52,30Q52,14 72,14T92,30Q82,24 72,27T52,30Z" fill="hsl(46 40% 86%)" /><g fill={skd}>{[[60, 38], [67, 34], [76, 37], [84, 41], [64, 45], [72, 43], [80, 47], [87, 35]].map(([a, b]) => <circle key={`${a}`} cx={a} cy={b} r={1.5} />)}</g><ellipse cx={82} cy={31} rx={5} ry={3.4} fill="hsl(16 60% 52%)" opacity={0.7} /></g>}</g>)}
        {tile(3, c.dact, 'Whole digit', c.dact ? 'sausage toe or finger' : 'normal digit', x.parts.dact, () => set({ dact: !c.dact }), <g><path d={c.dact ? 'M8,40C20,14 96,12 122,30Q134,42 122,54C96,72 20,70 8,46Z' : 'M8,34Q26,28 44,33T82,33T122,32Q134,42 122,50Q104,52 82,50T44,51T8,50Z'} fill={sk} stroke={skd} />{c.dact && <path d="M20,40C40,22 96,22 116,36" stroke={red} strokeWidth={9} opacity={0.4} fill="none" strokeLinecap="round" />}<path d="M112,33Q126,34 128,42Q122,38 112,40Z" fill="hsl(12 50% 84%)" stroke={skd} strokeWidth={0.7} /></g>)}
        {tile(4, c.rfNeg, 'Rheumatoid factor', c.rfNeg ? 'negative' : 'positive', x.parts.rf, () => set({ rfNeg: !c.rfNeg }), <g><rect x={58} y={8} width={24} height={64} rx={11} fill="hsl(204 40% 88%)" stroke="currentColor" strokeOpacity={0.4} /><path d="M59.5,34H80.5V60Q80.5,71 70,71T59.5,60Z" fill="hsl(44 70% 66%)" />{!c.rfNeg && <g stroke={hsl(262, 60, 40)} strokeWidth={1.8} strokeLinecap="round">{[[65, 44], [74, 50], [66, 58], [73, 63]].map(([a, b]) => <path key={`${a}`} d={`M${a},${b}v4M${a},${b}l-3,-3M${a},${b}l3,-3`} />)}</g>}<rect x={56} y={5} width={28} height={7} rx={3} fill={hsl(14)} /></g>)}
        {tile(5, c.bone, 'Hand or foot film', c.bone ? 'fluffy new bone' : 'no new bone', x.parts.bone, () => set({ bone: !c.bone }), <g><rect x={16} y={8} width={112} height={66} rx={6} fill="hsl(214 32% 8%)" /><g fill="hsl(200 10% 82%)"><path d="M18,28Q46,34 60,26Q69,40 60,54Q46,46 18,52Z" /><path d="M126,28Q98,34 74,24Q69,40 74,56Q98,46 126,52Z" />{c.bone && [[56, 22], [49, 26], [80, 20], [88, 25], [57, 58], [50, 54], [80, 60], [88, 55]].map(([a, b]) => <circle key={`${a}-${b}`} cx={a} cy={b} r={4.2} opacity={0.85} />)}</g></g>)}
      </svg>
      <svg viewBox="0 0 360 54" className="mt-2 h-auto w-full" role="img" aria-label={`${x.sum} points`}>
        <title>{`${x.sum} points, 3 needed`}</title>
        {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={10 + i * 56} y={8} width={52} height={20} rx={5} className={i < x.sum ? undefined : 'fill-muted'} fill={i < x.sum ? hsl(c.entry ? 14 : 30, c.entry ? 65 : 12) : undefined} stroke="currentColor" strokeOpacity={0.2} />)}
        <path d="M176,2V36" stroke="currentColor" strokeWidth={2} strokeDasharray="4 3" /><text x={176} y={48} textAnchor="middle" fontSize={11} fill="currentColor">3 points needed</text>
      </svg>
      <Verdict tone={!c.entry ? 'info' : x.met ? 'stop' : 'warn'} title={!c.entry ? 'The door is closed: no inflamed joint, spine or insertion' : x.met ? `${x.sum} points: classified as psoriatic arthritis` : `${x.sum} points: not classified`}>
        {!c.entry ? 'Points without inflammation do not count. Psoriasis with aches doubles the risk of arthritis: examine again in months, sooner if a joint swells.' : x.met && c.psor === 'none' ? 'Met with no psoriasis at all: look harder at the scalp, navel and buttock cleft, and ask the family again.' : x.met && c.psor !== 'now' ? 'No rash today, and still classified. This is how the score finds the one in ten whose joints come first.' : x.met ? 'The score sorts patients for studies (sensitivity 91%, specificity 99%). Your judgment names the disease. Next: which places are involved?' : c.rfNeg ? 'Look for what is missing: nails, toes, a film, the family.' : 'Psoriasis with a positive rheumatoid factor and no other sign may be rheumatoid arthritis in a person who also has psoriasis. Test anti-CCP.'}
      </Verdict>
    </Frame>
  );
}

/* ───────────── 1c. inside the swollen digit ───────────── */
interface Lay { sheath: number; soft: number; joint: number; ext: number }
const LAY: { k: keyof Lay; l: string; hue: number; see: string }[] = [
  { k: 'sheath', l: 'Flexor tendon sheath', hue: 352, see: 'inflamed in 83 to 94% of dactylitis' }, { k: 'soft', l: 'Soft tissue edema', hue: 204, see: '75 to 91%' }, { k: 'joint', l: 'Joint lining', hue: 28, see: 'about half' }, { k: 'ext', l: 'Extensor tendon', hue: 275, see: '10 to 13%' },
];
const DPRE: { l: string; v: Lay; say: string; tone: Tone }[] = [
  { l: 'Hot dactylitis', v: { sheath: 90, soft: 80, joint: 40, ext: 10 }, tone: 'stop', say: 'Even swelling from knuckle to tip, tender, hard to bend. The sheath runs the whole length, so the whole digit swells. NSAID or a small steroid injection into the sheath; early methotrexate, since it marks a harder course.' },
  { l: 'Cold dactylitis', v: { sheath: 35, soft: 45, joint: 60, ext: 0 }, tone: 'warn', say: 'Thick for months, hardly tender. Now the joint lining dominates. Damage on films is more common in such digits.' },
  { l: 'Rheumatoid PIP', v: { sheath: 10, soft: 15, joint: 95, ext: 0 }, tone: 'info', say: 'One joint swells like a spindle. The bone between the joints stays slim.' },
  { l: 'Normal', v: { sheath: 0, soft: 0, joint: 0, ext: 0 }, tone: 'ok', say: 'The tendon glides in a sheath one layer thick. Knuckle creases are visible.' },
];
function SausageDigit() {
  const [v, setV] = useState<Lay>(DPRE[0].v); const [off, setOff] = useState(false); const near = DPRE.map((p) => ({ p, d: LAY.reduce((a, l) => a + Math.abs(p.v[l.k] - v[l.k]), 0) })).sort((a, b) => a.d - b.d)[0].p;
  const s = v.sheath / 100, e = v.soft / 100, j = v.joint / 100, x = v.ext / 100; const top = 46 - 12 * e - 4 * x, bot = 124 + 12 * e + 8 * s; const jt = [96, 178, 250]; const bulge = (w: number) => 15 * j * w;
  const skin = `M8,${top}Q52,${top - 2} ${jt[0]},${top - bulge(0.8)}T${jt[1]},${top - bulge(1)}T${jt[2]},${top + 4 - bulge(0.6)}Q320,${top + 6} 336,82Q322,${bot - 10} ${jt[2]},${bot - 6 + bulge(0.4)}Q${jt[1]},${bot + bulge(0.6)} ${jt[0]},${bot + bulge(0.5)}T8,${bot}Z`; const sh = 5 + 9 * s;
  const R = 62 + 14 * e + 5 * s + 6 * j;
  return (
    <Frame id="sausage-digit" title="Why the whole digit swells" sub="Side view and cross-section of a finger. Swell one layer at a time." src={['sb-dact', 'sb-dactrx']}>
      <Presets items={DPRE.map((p) => ({ l: p.l, v: p.v }))} onPick={setV} />
      <div className="grid gap-3 md:grid-cols-[1.5fr_1fr]">
        <svg viewBox="0 0 344 168" className="h-auto w-full min-w-0" role="img" aria-label="Finger from the side, cut open lengthwise">
          <title>Finger from the side, cut open lengthwise</title>
          <path d={skin} fill="hsl(24 44% 74%)" stroke="hsl(24 30% 44%)" strokeWidth={1.4} />{e > 0 && <path d={skin} fill={hsl(204, 60, 66)} opacity={0.5 * e} />}
          <path d={`M8,${64 - 3 * x}Q170,${57 - 5 * x} 296,70`} fill="none" stroke={hsl(275, 40 + 30 * x, 60)} strokeWidth={3 + 5 * x} strokeLinecap="round" />
          {jt.map((c, i) => <ellipse key={c} cx={c} cy={80} rx={(9 + 15 * j) * (1 - i * 0.12)} ry={(17 + 14 * j) * (1 - i * 0.12)} fill={hsl(28, 40 + 45 * j, 72 - 16 * j)} />)}
          <g fill="hsl(42 45% 84%)" stroke="hsl(38 30% 50%)" strokeWidth={1.2}><path d={`M4,70Q50,77 ${jt[0] - 14},68Q${jt[0] - 2},80 ${jt[0] - 14},92Q50,84 4,92Z`} /><path d={`M${jt[0] + 4},70Q${jt[0] + 40},77 ${jt[1] - 13},70Q${jt[1] - 2},80 ${jt[1] - 13},91Q${jt[0] + 40},84 ${jt[0] + 4},91Q${jt[0] - 2},80 ${jt[0] + 4},70Z`} /><path d={`M${jt[1] + 4},71Q${jt[1] + 34},77 ${jt[2] - 11},71Q${jt[2] - 2},80 ${jt[2] - 11},89Q${jt[1] + 34},84 ${jt[1] + 4},90Q${jt[1] - 2},80 ${jt[1] + 4},71Z`} /><path d={`M${jt[2] + 4},72Q${jt[2] + 30},76 316,76Q324,81 316,85Q${jt[2] + 30},84 ${jt[2] + 4},89Q${jt[2] - 1},80 ${jt[2] + 4},72Z`} /></g>
          <path d="M6,107Q150,106 290,97" fill="none" stroke={hsl(352, 40 + 35 * s, 74 - 16 * s)} strokeWidth={2 * sh} strokeLinecap="round" /><path d="M6,107Q150,106 290,97" fill="none" stroke="hsl(40 30% 92%)" strokeWidth={6} strokeLinecap="round" />
          <path d="M308,66Q326,66 334,76Q322,72 308,73Z" fill="hsl(12 50% 88%)" stroke="hsl(24 30% 44%)" strokeWidth={0.8} />
          {!off && <g fontSize={10.5} fill="currentColor"><text x={8} y={14}>extensor side</text><text x={jt[0]} y={14} textAnchor="middle" fontWeight={700}>MCP</text><text x={jt[1]} y={14} textAnchor="middle" fontWeight={700}>PIP</text><text x={jt[2]} y={14} textAnchor="middle" fontWeight={700}>DIP</text><text x={8} y={164}>palm side: flexor tendon (white) in its sheath (red)</text></g>}
        </svg>
        <svg viewBox="0 0 200 196" className="mx-auto h-auto w-full max-w-[240px]" role="img" aria-label="Cross-section of the finger">
          <title>Cross-section of the finger</title>
          <circle cx={100} cy={88} r={R} fill="hsl(24 44% 74%)" stroke="hsl(24 30% 44%)" strokeWidth={1.6} />{e > 0 && <circle cx={100} cy={88} r={R - 3} fill={hsl(204, 60, 66)} opacity={0.5 * e} />}
          <ellipse cx={100} cy={40} rx={18} ry={3 + 4 * x} fill={hsl(275, 40 + 30 * x, 60)} /><ellipse cx={100} cy={70} rx={27 + 11 * j} ry={21 + 9 * j} fill={hsl(28, 40 + 45 * j, 72 - 16 * j)} /><ellipse cx={100} cy={70} rx={24} ry={18} fill="hsl(42 45% 84%)" stroke="hsl(38 30% 50%)" strokeWidth={1.4} />
          <ellipse cx={100} cy={114} rx={17 + 11 * s} ry={13 + 10 * s} fill={hsl(352, 40 + 35 * s, 74 - 16 * s)} /><ellipse cx={100} cy={114} rx={13} ry={9} fill="hsl(40 30% 92%)" stroke="hsl(38 20% 60%)" strokeWidth={0.8} />
          {[-1, 1].map((q) => <g key={q}><circle cx={100 + q * 42} cy={108} r={3.6} fill={hsl(352)} /><circle cx={100 + q * 48} cy={100} r={3.6} fill={hsl(48)} /></g>)}
          <text x={100} y={191} textAnchor="middle" fontSize={10} fill="currentColor">bone above, tendon below</text>
        </svg>
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">{LAY.map((l) => <div key={l.k}><Slider label={l.l} value={v[l.k]} min={0} max={100} step={5} unit="%" onChange={(n) => setV((o) => ({ ...o, [l.k]: n }))} accent={hsl(l.hue)} /><p className="text-xs text-muted-foreground">On ultrasound: {l.see}</p></div>)}</div>
      <div className="mt-3 space-y-3"><Toggle label="Hide the labels" on={off} onChange={setOff} />
        <Verdict tone={near.tone} title={`Closest to: ${near.l}`}>{near.say}</Verdict>
        <p className="text-sm text-muted-foreground">A single bent, swollen finger after a cut or bite, with pain when you straighten it, is a tendon sheath infection until a hand surgeon says no. Go today.</p></div>
    </Frame>
  );
}

/* ───────────── 1d. pick a drug by place ───────────── */
const DOM_HUE: Record<Dom, number> = { joints: 14, spine: 42, heel: 180, digit: 352, skin: 330, nail: 300, eye: 204, gut: 120 };
const SPOT: Record<Dom, [number, number][]> = { joints: [[52, 104], [128, 104], [76, 164], [104, 164]], spine: [[90, 74], [90, 90], [90, 106]], heel: [[74, 206], [106, 206]], digit: [[48, 122]], skin: [[62, 82], [118, 82], [90, 12]], nail: [[134, 128]], eye: [[84, 26], [96, 26]], gut: [[90, 98]] };
const LVW: Record<string, string> = { '2': 'backed first', '1': 'weaker or later', '0': 'does not help enough', '-1': 'avoid', '9': 'too little data' };
function Lv({ v }: { v: Lvl }) {
  const h = v === 2 ? 150 : v === 1 ? 44 : v === -1 ? 352 : 220;
  return <svg viewBox="0 0 22 22" className="mx-auto h-5 w-5" role="img" aria-label={LVW[`${v}`]}><circle cx={11} cy={11} r={8} fill={v === 2 ? hsl(h) : 'none'} stroke={v === 9 || v === 0 ? 'currentColor' : hsl(h)} strokeOpacity={v === 9 || v === 0 ? 0.4 : 1} strokeWidth={2} strokeDasharray={v === 9 ? '2 3' : undefined} />{v === 1 && <path d="M11,3A8,8 0 0 0 11,19Z" fill={hsl(h)} />}{v === -1 && <path d="M6,6L16,16M16,6L6,16" stroke={hsl(h)} strokeWidth={2.4} />}</svg>;
}
const QPRE: { l: string; v: Dom[] }[] = [{ l: 'Fingers and skin', v: ['joints', 'skin', 'nail'] }, { l: 'Back and heel', v: ['spine', 'heel'] }, { l: 'Joints and Crohn', v: ['joints', 'gut'] }, { l: 'Back and red eyes', v: ['spine', 'eye'] }];
function PsaDomains() {
  const [d, setD] = useState<Dom[]>(QPRE[0].v); const [risk, setRisk] = useState(false); const [preg, setPreg] = useState(false); const [sel, setSel] = useState('il17'); const doms = DOMS.filter((q) => d.includes(q)); const rows = rankDrugs(doms, risk, preg); const pick = rows.find((r) => r.d.id === sel) ?? rows[0]; const lead = rows.filter((r) => !r.avoid && r.score === rows[0].score);
  const tog = (q: Dom) => setD((o) => (o.includes(q) ? (o.length > 1 ? o.filter((z) => z !== q) : o) : [...o, q]));
  return (
    <Frame id="psa-domains" title="Six places, one drug" sub="Mark what is active. Classes sort themselves by how many places they cover." src={['sb-eular', 'sb-grappa', 'sb-doses', 'sb-ecco24']}>
      <Presets items={QPRE} onPick={setD} label="Patient:" />
      <div className="grid gap-4 md:grid-cols-[170px_1fr]">
        <svg viewBox="0 0 180 216" className="mx-auto h-auto w-full max-w-[170px]" role="img" aria-label="Active places on the body">
          <title>Active places on the body</title>
          <g className="fill-muted" stroke="currentColor" strokeOpacity={0.35}><rect x={84} y={36} width={12} height={12} /><ellipse cx={90} cy={24} rx={14} ry={17} /><path d="M66,46H114L132,122L124,125L108,74V118L112,206H98L90,132L82,206H68L72,118V74L56,125L48,122Z" /></g>
          {doms.flatMap((q) => SPOT[q].map(([x, y], i) => <circle key={`${q}${i}`} cx={x} cy={y} r={q === 'gut' ? 11 : q === 'eye' ? 4 : 6.5} fill={hsl(DOM_HUE[q])} fillOpacity={0.75} stroke={hsl(DOM_HUE[q], 70, 35)} />))}
        </svg>
        <div className="min-w-0 space-y-3">
          <div className="flex flex-wrap gap-1.5">{DOMS.map((q) => <Chip key={q} on={d.includes(q)} onClick={() => tog(q)}>{DOM_NAME[q]}</Chip>)}</div>
          <Toggle label="65 or older, smoker, heart, clot or cancer risk" hint="JAK inhibitors move to the end" on={risk} onChange={setRisk} /><Toggle label="Planning a pregnancy" on={preg} onChange={setPreg} />
        </div>
      </div>
      <div className="mt-3 overflow-x-auto"><table className="w-full text-xs sm:text-sm"><thead><tr><th className="py-1 text-left font-medium">Class</th>{doms.map((q) => <th key={q} className="px-0.5 text-center text-[10px] font-medium leading-tight sm:text-xs">{DOM_NAME[q].replace('Active bowel disease', 'Bowel')}</th>)}</tr></thead>
        <tbody>{rows.map((r) => <tr key={r.d.id} className={cn('border-t', r.avoid && 'opacity-60', pick.d.id === r.d.id && 'bg-primary/10')}><td className="py-1"><button type="button" aria-pressed={pick.d.id === r.d.id} onClick={() => setSel(r.d.id)} className={cn('text-left font-medium hover:underline', r.avoid && 'line-through')}>{r.d.name}</button></td>{r.v.map((v, i) => <td key={doms[i]}><Lv v={v} /></td>)}</tr>)}</tbody></table></div>
      <p className="mt-1 text-xs text-muted-foreground">Full green: backed first. Half: weaker or later. Empty: does not help enough. Dashed: too little data. Red cross: avoid. Skin follows EULAR, the rest EULAR and GRAPPA together.</p>
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <Verdict tone={pick.avoid ? 'stop' : 'info'} title={pick.d.name}>{pick.avoid ? (preg && pick.d.preg ? 'Not when planning a pregnancy: stop it in good time and change to a safer drug first.' : pick.d.id === 'etn' ? 'Etanercept does not prevent uveitis and can provoke bowel inflammation.' : 'IL-17 blockers can worsen active bowel disease.') : `${pick.d.dose}. Covers ${pick.covers} of ${doms.length} marked ${doms.length === 1 ? 'place' : 'places'}, ${pick.full} of them as a first choice.`}</Verdict>
        <Verdict tone="ok" title={`Best cover: ${lead.map((r) => r.d.name).slice(0, 3).join(', ')}`}>{doms.includes('spine') ? 'The spine decides: tablets such as methotrexate and the IL-23 group drop out.' : doms.includes('gut') ? 'The bowel decides: no IL-17 blocker, no etanercept.' : 'Without spine, eye or bowel the choice is wide. EULAR starts with methotrexate, then any biologic; marked skin disease points to IL-17 or IL-23.'} In mild disease begin with an NSAID and injections. <Go id="before-you-suppress">Screen first</Go>. {preg && <Go id="pregnancy-surgery">Pregnancy plan</Go>}</Verdict>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">New in 2026: deucravacitinib 6 mg daily (TYK2) for psoriatic arthritis. It came after these guidelines, so it has no rank here.</p>
    </Frame>
  );
}

/* ───────────── 1e. minimal disease activity ───────────── */
const MPRE: { l: string; v: MdaIn }[] = [
  { l: 'Nearly there', v: { marks: { ...one(['pip3'], 'r'), 'achilles-l': 'tender' }, skin: 2, pain: 30, global: 25, haq: 0.4, crp: 0.3 } }, { l: 'First visit', v: { marks: { ...finger(2, 'r'), ...one(['wrist'], 'r'), ...one(['knee'], 'l', 'swollen'), ...toe(4, 'l'), 'achilles-l': 'tender', 'epicondyle-r': 'tender' }, skin: 8, pain: 65, global: 60, haq: 1.1, crp: 1.8 } },
  { l: 'Quiet joints, itchy skin', v: { marks: {}, skin: 12, pain: 10, global: 40, haq: 0.1, crp: 0.2 } }, { l: 'Tender everywhere', v: { marks: { ...both(['mcp2', 'pip2', 'elbow', 'knee'], 'tender'), 'epicondyle-r': 'tender', 'epicondyle-l': 'tender', 'trochanter-r': 'tender' }, skin: 1, pain: 70, global: 70, haq: 1, crp: 0.2 } },
];
const ITEM = ['Tender joints ≤1', 'Swollen joints ≤1', 'Insertions ≤1', 'Skin ≤3%', 'Pain ≤15', 'Global ≤20', 'HAQ ≤0.5'];
const DB = ['remission', 'low', 'moderate', 'high'], DH = [150, 90, 38, 352];
function MdaCheck() {
  const [m, setM] = useState<MdaIn>(MPRE[0].v); const x = mda(m); const set = (p: Partial<MdaIn>) => setM((o) => ({ ...o, ...p })); const vals = [`${x.t}`, `${x.s}`, `${x.ent}`, `${m.skin}%`, `${m.pain}`, `${m.global}`, m.haq.toFixed(1)];
  const tap = (id: string) => set({ marks: /^(achilles|patella|tubercle|epicondyle|trochanter)-/.test(id) ? (m.marks[id] ? Object.fromEntries(Object.entries(m.marks).filter(([k]) => k !== id)) : { ...m.marks, [id]: 'tender' as const }) : cycle(m.marks, id) });
  const pain = x.met === false && x.s <= 1 && m.crp <= 0.5 && x.t >= 4;
  return (
    <Frame id="mda-check" title="Seven lamps: minimal disease activity" sub="Tap joints (circles) and insertions (diamonds). Five green lamps are enough." src={['sb-mda', 'sb-dapsa', 'sb-ticopa']}>
      <Presets items={MPRE} onPick={setM} label="Visit:" />
      <svg viewBox="0 0 360 74" className="h-auto w-full" role="img" aria-label={`${x.n} of 7 met`}>
        <title>{`${x.n} of 7 limits met`}</title>
        {ITEM.map((t, i) => <g key={t}><circle cx={28 + i * 50.6} cy={24} r={17} fill={x.ok[i] ? hsl(150, 60, 42) : 'none'} stroke={x.ok[i] ? hsl(150, 60, 30) : hsl(352)} strokeWidth={2.5} strokeDasharray={x.ok[i] ? undefined : '4 3'} /><text x={28 + i * 50.6} y={28} textAnchor="middle" fontSize={12} fontWeight={700} fill={x.ok[i] ? ink(150, 60, 42) : 'currentColor'}>{vals[i]}</text><text x={28 + i * 50.6} y={55} textAnchor="middle" fontSize={10} fill="currentColor">{['tender', 'swollen', 'insert.', 'skin', 'pain', 'global', 'HAQ'][i]}</text><text x={28 + i * 50.6} y={68} textAnchor="middle" fontSize={10} fill="currentColor" opacity={0.7}>{['≤1', '≤1', '≤1', '≤3%', '≤15', '≤20', '≤0.5'][i]}</text></g>)}
      </svg>
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="min-w-0"><JointMap marks={m.marks} entheses onPick={tap} title="Tap tender and swollen joints and tender insertions" /><JointKey /></div>
        <div className="min-w-0 space-y-3">
          <Slider label="Skin involved" hint="your palm with fingers is about 1%" value={m.skin} min={0} max={30} unit="%" onChange={(skin) => set({ skin })} /><Slider label="Pain, 0 to 100" value={m.pain} min={0} max={100} step={5} onChange={(p) => set({ pain: p })} /><Slider label="Patient global, 0 to 100" value={m.global} min={0} max={100} step={5} onChange={(g) => set({ global: g })} />
          <Slider label="HAQ disability, 0 to 3" value={m.haq} min={0} max={3} step={0.1} onChange={(haq) => set({ haq })} /><Slider label="CRP (for the DAPSA)" value={m.crp} min={0} max={10} step={0.1} unit=" mg/dL" onChange={(crp) => set({ crp })} />
        </div>
      </div>
      <div className="mt-3 space-y-3">
        <Verdict tone={x.met ? 'ok' : 'warn'} title={x.met ? `${x.n} of 7: minimal disease activity${x.n === 7 ? ', all seven' : ''}` : `${x.n} of 7: not at target`}>{x.met ? <>Missing: {ITEM.filter((_, i) => !x.ok[i]).join(', ') || 'nothing'}. Keep the plan; look at what is still red on its own.</> : pain ? <>No swelling and a low CRP, but many tender places: ask about sleep, mood and <Go id="fibromyalgia">widespread pain</Go> before you change the drug.</> : <>Red: {ITEM.filter((_, i) => !x.ok[i]).join(', ')}. Under 3 months on this drug, look for half the activity gone. After 6 months, change. In TICOPA this rule with visits every 4 weeks nearly doubled the odds of response.</>}</Verdict>
        <div className="rounded-xl border p-3"><div className="mb-1 text-sm">DAPSA = {x.t} tender + {x.s} swollen + {(m.pain / 10).toFixed(1)} pain + {(m.global / 10).toFixed(1)} global + {m.crp.toFixed(1)} CRP = <b>{x.dapsa.toFixed(1)}: {DB[x.band]}</b></div>
          <svg viewBox="0 0 360 44" className="h-auto w-full" role="img" aria-label={`DAPSA ${x.dapsa.toFixed(1)}`}><title>{`DAPSA ${x.dapsa.toFixed(1)}, ${DB[x.band]}`}</title>{[[0, 4], [4, 14], [14, 28], [28, 50]].map(([a, b], i) => <g key={a}><rect x={10 + a * 6.8} y={14} width={(b - a) * 6.8 - 2} height={12} rx={3} fill={hsl(DH[i])} /><text x={10 + a * 6.8} y={40} fontSize={10} fill="currentColor">{i ? a : 0}</text></g>)}<path d={`M${10 + Math.min(50, x.dapsa) * 6.8},12l-6,-10h12Z`} fill="currentColor" /></svg>
          <p className="text-xs text-muted-foreground">Of 68 tender and 66 swollen joints. DAPSA ignores skin and insertions; MDA ignores CRP.</p></div>
      </div>
    </Frame>
  );
}

/* ───────────── 2a. match infection to joint ───────────── */
function AfterInfection() {
  const [mode, setMode] = useState<'case' | 'clock'>('clock'); const [g, setG] = useState<Germ>('salm'); const [day, setDay] = useState(14); const q = useQuiz<'a' | 'b' | 'c'>(1); const k = useMemo(() => exposureCase(q.seed), [q.seed]);
  const G = GERMS.find((x) => x.id === g) ?? GERMS[0]; const f = fits(g, day); const X = (d: number) => 14 + (Math.min(63, d) / 63) * 332; const viral = ['parvo', 'chik', 'hbv'].includes(g); const strep = g === 'strep';
  const CX = (d: number) => 346 - Math.sqrt(d / 310) * 322;
  return (
    <Frame id="after-infection" title="Infection, silence, joint" sub="Move the first swollen joint along the clock, or find the guilty infection in a patient’s calendar." src={['sb-enteric', 'sb-hannu', 'sb-stat', 'sb-bovis', 'sb-viral']}>
      <Segmented value={mode} options={[{ v: 'clock', l: 'The clock' }, { v: 'case', l: 'Find the trigger' }]} onChange={setMode} />
      {mode === 'clock' ? <div className="mt-3 space-y-3">
        <div className="flex flex-wrap gap-1.5">{GERMS.map((x) => <Chip key={x.id} on={x.id === g} onClick={() => setG(x.id)}>{x.name}</Chip>)}</div>
        <svg viewBox="0 0 360 170" className="h-auto w-full" role="img" aria-label={`Time from ${G.name} to the joint`}>
          <title>{`Time from ${G.name} to the joint: day ${day}`}</title>
          <path d={`M14,104H346`} stroke="currentColor" strokeOpacity={0.5} />{[0, 7, 14, 21, 28, 42, 56].map((d) => <g key={d}><path d={`M${X(d)},100v8`} stroke="currentColor" strokeOpacity={0.5} /><text x={X(d)} y={120} textAnchor="middle" fontSize={10} fill="currentColor">{d}</text></g>)}<text x={180} y={136} textAnchor="middle" fontSize={10.5} fill="currentColor" opacity={0.75}>days after the infection began</text>
          <rect x={X(G.lo)} y={74} width={Math.max(4, X(G.hi) - X(G.lo))} height={22} rx={5} fill={hsl(G.hue)} opacity={0.28} /><rect x={X(G.use[0])} y={74} width={Math.max(6, X(G.use[1]) - X(G.use[0]))} height={22} rx={5} fill={hsl(G.hue)} opacity={0.8} />
          <g transform="translate(14 46)"><circle r={11} fill={hsl(G.hue)} /><path d="M-15,0H-11M15,0H11M0,-15V-11M0,15V11M-10,-10L-8,-8M10,10L8,8M10,-10L8,-8M-10,10L-8,8" stroke={hsl(G.hue)} strokeWidth={2} /></g><text x={34} y={50} fontSize={11} fill="currentColor">{G.story}</text>
          <g transform={`translate(${X(day)} 0)`}><path d="M0,26V104" stroke="currentColor" strokeWidth={1.6} strokeDasharray="3 3" /><path d="M-7,2H7Q9,8 6,13Q9,18 7,26H-7Q-9,18 -6,13Q-9,8 -7,2Z" fill="hsl(24 44% 74%)" stroke="hsl(24 30% 44%)" /><ellipse cx={0} cy={13} rx={10} ry={6} fill={hsl(352)} opacity={0.75} /></g>
          <text x={14} y={160} fontSize={10.5} fill="currentColor">{`Dark: usual (day ${G.use[0]} to ${G.use[1]}). Pale: possible (day ${G.lo} to ${G.hi}).`}</text>
        </svg>
        <Slider label="First swollen joint on day" value={day} min={0} max={63} onChange={setDay} />
        <Verdict tone={f === 'usual' ? (strep ? 'stop' : 'ok') : f === 'window' ? 'info' : 'warn'} title={f === 'early' ? 'Too early for this link' : f === 'late' ? 'Too late for this link' : `${G.name}: ${f === 'usual' ? 'the usual gap' : 'possible, less typical'}`}>
          {f === 'early' ? 'Aches in the first days are the fever itself. One hot joint this early may be infected: put a needle in it.' : f === 'late' ? 'Look for a newer infection, or another disease: crystals, bowel disease, psoriatic or juvenile arthritis.' : G.note} {(f === 'usual' || f === 'window') && <>Test: {G.test}. {G.share !== null && `About ${G.share} of 100 infected people get arthritis.`} {strep && <Go id="rheumatic-fever">Rheumatic fever</Go>}{viral && 'A viral arthritis, not a reactive one: the virus is there while the joints hurt.'}</>}
        </Verdict>
      </div> : <div className="mt-3 space-y-3">
        <p className="text-sm"><b>{k.who}.</b> New arthritis today. Which event in the calendar fits as the trigger?</p>
        <div className="grid gap-4 md:grid-cols-2"><div className="min-w-0"><JointMap marks={k.marks} entheses title="Joints today" /></div>
          <div className="min-w-0 space-y-3">
            <svg viewBox="0 0 360 96" className="h-auto w-full" role="img" aria-label="Calendar of the last ten months">
              <title>Calendar of the last ten months</title>
              <rect x={CX(42)} y={28} width={CX(3) - CX(42)} height={40} rx={5} fill={q.guess ? hsl(150) : 'transparent'} opacity={0.22} /><path d="M14,48H346" stroke="currentColor" strokeOpacity={0.5} strokeWidth={2} />
              {[300, 180, 90, 30, 7].map((d) => <text key={d} x={CX(d)} y={90} textAnchor="middle" fontSize={10} fill="currentColor" opacity={0.75}>{d}</text>)}<text x={346} y={90} textAnchor="end" fontSize={10} fill="currentColor">today</text>
              {k.rows.map((r) => <g key={r.id}><circle cx={CX(r.day)} cy={48} r={11} fill={q.guess && r.id === k.right ? hsl(150, 60, 38) : hsl(262)} /><text x={CX(r.day)} y={52} textAnchor="middle" fontSize={12} fontWeight={700} fill="hsl(0 0% 100%)">{r.id.toUpperCase()}</text></g>)}<text x={14} y={14} fontSize={10.5} fill="currentColor" opacity={0.75}>days ago (scale stretched near today)</text>
            </svg>
            <Guess q={q} ask="The trigger is" right={k.right} options={k.rows.map((r) => ({ v: r.id, l: `${r.id.toUpperCase()}: ${r.what}, ${r.day === 0 ? 'today' : `${r.day} ${r.day === 1 ? 'day' : 'days'} ago`}` }))} />
          </div></div>
        {q.guess && <Verdict tone={q.guess === k.right ? 'ok' : 'warn'} title={`${k.right.toUpperCase()}: ${k.day} days ago, inside the window of 3 to 42 days`}>It points to {k.germ}. The old infection is too far back, and the newest event had no time to act or is no trigger at all. Still aspirate a hot knee, and {k.germ === 'chlamydia' ? 'test for HIV, syphilis and gonorrhea as well and treat partners.' : 'send stool if loose stools persist. Ask about genital infection too, in private.'}</Verdict>}
        <Next onClick={q.next} />
      </div>}
    </Frame>
  );
}

/* ───────────── 2b. virus or not ───────────── */
function ViralOrNot() {
  const q = useQuiz<Vdx>(1); const k = useMemo(() => viralCase(q.seed), [q.seed]); const [lab, setLab] = useState(false); const V = VTEST[k.dx];
  return (
    <Frame id="viral-or-not" title="Virus, reaction or rheumatoid?" sub="New patients without end. Read the map, the days and the clue, then send one test." src={['sb-parvo', 'sb-chik', 'sb-viral', 'sb-stat']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0"><JointMap marks={k.marks} entheses title="Joints of this patient" /><JointKey /></div>
        <div className="min-w-0 space-y-3">
          <Rows rows={[['Patient', k.who], ['Joints for', `${k.days} days`], ['Clue', k.clue]]} />
          <svg viewBox="0 0 360 40" className="h-auto w-full" role="img" aria-label={`${k.days} days of arthritis; six weeks marked`}><title>{`${k.days} days of arthritis; six weeks marked`}</title><rect x={10} y={8} width={340} height={12} rx={6} className="fill-muted" /><rect x={10} y={8} width={Math.min(340, (k.days / 126) * 340)} height={12} rx={6} fill={hsl(352)} opacity={0.75} /><path d={`M${10 + (42 / 126) * 340},3V25`} stroke="currentColor" strokeWidth={2} /><text x={14 + (42 / 126) * 340} y={36} fontSize={10.5} fill="currentColor">6 weeks: most viruses are gone</text></svg>
          <Chip on={lab} onClick={() => setLab(true)}>{lab ? k.lab : 'Show the first blood tests'}</Chip>
          <Guess q={q} ask="Which test do you send?" right={k.dx} options={VDX.map((v) => ({ v, l: VTEST[v].test }))} />
        </div>
      </div>
      <div className="mt-3 space-y-3">{q.guess && <Verdict tone={q.guess === k.dx ? 'ok' : 'warn'} title={`${V.name}: ${V.test}`}><p>{V.why}</p><p className="mt-1"><b>Then:</b> {V.then}</p>{q.guess !== k.dx && <p className="mt-1"><b>{VTEST[q.guess].name}</b> would look different: {VTEST[q.guess].why}</p>}</Verdict>}<Next onClick={() => { q.next(); setLab(false); }} /></div>
    </Frame>
  );
}

/* ───────────── 2c. a hundred people for two years ───────────── */
const NOWS: { v: Now; l: string; hue: number }[] = [{ v: 'active', l: 'swollen, first 6 months', hue: 352 }, { v: 'well', l: 'well', hue: 150 }, { v: 'again', l: 'back again', hue: 38 }, { v: 'chronic', l: 'over 6 months without a pause', hue: 275 }];
function ReactiveCourse() {
  const c = useClock({ rate: 2.4, max: 24 }); const [b27, setB27] = useState(false); const [seed, setSeed] = useState(1); const [who, setWho] = useState(57); const ps = useMemo(() => people(seed, b27), [seed, b27]); const t = tally(ps, c.t);
  const curves = useMemo(() => NOWS.map((n) => ({ name: n.l, hue: n.hue, dash: n.v === 'again', pts: Array.from({ length: 49 }, (_, i) => [i / 2, tally(ps, i / 2)[n.v]] as [number, number]) })), [ps]); const p = ps[who] ?? ps[0];
  return (
    <Frame id="reactive-course" title="A hundred people, two years" sub="A teaching model set to published figures: most well in 3 to 5 months, 15 to 30 of 100 with lasting trouble, 25 to 50 with a return. The HLA-B27 effect is our estimate." src={['sb-stat', 'sb-hannu', 'sb-clegg', 'sb-barber']}>
      <svg viewBox="0 0 360 156" className="h-auto w-full" role="group" aria-label={`Month ${c.t.toFixed(0)}: ${t.well} of 100 well`}>
        <title>{`Month ${c.t.toFixed(0)}: ${t.well} of 100 well`}</title>
        {ps.map((x, i) => { const s = stateAt(x, c.t); const h = NOWS.find((n) => n.v === s)?.hue ?? 0; const cx = 14 + (i % 20) * 17.4, cy = 14 + Math.floor(i / 20) * 31; const on = i === who; return <g key={i} {...press(`Person ${i + 1}: ${s}`, on, () => setWho(i))}><rect x={cx - 8.5} y={cy - 13} width={17} height={30} rx={4} fill={on ? 'hsl(var(--primary) / 0.2)' : 'transparent'} stroke={on ? 'hsl(var(--primary))' : 'none'} /><circle cx={cx} cy={cy - 6} r={4} fill={hsl(h)} /><rect x={cx - 5} y={cy} width={10} height={14} rx={4} fill={s === 'again' ? 'none' : hsl(h)} stroke={hsl(h)} strokeWidth={1.6} />{s === 'chronic' && <path d={`M${cx - 5},${cy + 7}H${cx + 5}`} stroke="hsl(0 0% 100%)" strokeWidth={2} />}</g>; })}
      </svg>
      <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs">{NOWS.map((n) => <span key={n.v} className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full" style={{ background: hsl(n.hue) }} />{t[n.v]} {n.l}</span>)}</div>
      <div className="mt-3 space-y-3">
        <Slider label="Months since the first swollen joint" value={Math.round(c.t * 2) / 2} min={0} max={24} step={0.5} unit=" months" onChange={(v) => { c.setRunning(false); c.setT(v); }} />
        <PlayBar c={c} label="Play two years" />
        <div className="grid gap-3 md:grid-cols-2"><div className="min-w-0"><Trend h={180} x={[0, 24]} y={[0, 100]} xLabel="Months" yLabel="People of 100" title="People in each state over two years" now={c.t} xTicks={[0, 6, 12, 18, 24]} series={curves} /><Key items={NOWS.map((n) => ({ label: n.l, hue: n.hue, dash: n.v === 'again' }))} /></div>
          <div className="space-y-3"><Toggle label="All HLA-B27 positive" hint="longer, and more who never settle" on={b27} onChange={setB27} /><Next onClick={() => setSeed((s) => s + 1)}>Another hundred</Next>
            <Verdict tone={p.chronic ? 'warn' : p.back !== null ? 'info' : 'ok'} title={`Person ${who + 1}`}>{p.chronic ? 'Never settles in these two years. From month 3 to 6: sulfasalazine 2 g a day (62 vs 48 of 100 respond), and look for sacroiliitis and bowel disease.' : `Settles after ${p.heal.toFixed(1)} months${p.back !== null ? ` and flares again at month ${p.back.toFixed(0)} for ${p.dur.toFixed(1)} months. Look for a new infection and test again.` : ' and stays well.'}`}</Verdict></div></div>
        <p className="text-sm text-muted-foreground">There is no switch for antibiotics: 12 trials found no clear change in this picture. They treat the chlamydia, not the knee.</p>
      </div>
    </Frame>
  );
}

/* ───────────── 3a. bowel and joint curves ───────────── */
function GutTracker() {
  const q = useQuiz<Gut>(1); const k = useMemo(() => gutCase(q.seed), [q.seed]); const [map, setMap] = useState(false); const [calm, setCalm] = useState(false); const pts = (f: (t: number) => number) => Array.from({ length: 97 }, (_, i) => [i / 4, f(i / 4)] as [number, number]); const G = GUT[k.dx]; const on = calm && !!q.guess;
  const late = (f: (t: number) => number) => Math.round(Array.from({ length: 48 }, (_, i) => f(12 + i / 4)).reduce((a, b) => a + b, 0) / 48);
  return (
    <Frame id="gut-joint-tracker" title="Does the joint follow the bowel?" sub="Two years of one patient with bowel disease, generated. Compare the lines first, then open the map." src={['sb-orchard', 'sb-ecco16', 'sb-ecco24']}>
      <Trend h={230} x={[0, 24]} y={[0, 100]} xLabel="Months" yLabel="% of the worst" title="Bowel and joint activity over two years" xTicks={[0, 6, 12, 18, 24]} marks={on ? [{ t: 12, label: 'bowel treated well from here', hue: 150 }] : []} series={[{ name: 'bowel', hue: 120, pts: pts((t) => k.bowel(t, on)) }, { name: 'joint', hue: 352, dash: true, pts: pts((t) => k.joint(t, on)) }]} />
      <Key items={[{ label: 'bowel (calprotectin, stools)', hue: 120 }, { label: k.dx === 'ax' && q.guess ? 'morning back stiffness' : 'joint or back score', hue: 352, dash: true }]} />
      <div className="mt-3 space-y-3">
        {map || q.guess ? <div className="mx-auto max-w-[360px]"><JointMap marks={k.marks} axial title="Joints of this patient" /></div> : <Chip on={false} onClick={() => setMap(true)}>Open the joint map</Chip>}
        <Guess q={q} ask="Which kind is it?" right={k.dx} options={(['t1', 't2', 'ax'] as Gut[]).map((v) => ({ v, l: GUT[v].name }))} />
        {q.guess && <><Verdict tone={q.guess === k.dx ? 'ok' : 'warn'} title={G.name}><p>{G.what}</p><p className="mt-1"><b>Plan:</b> {G.tx}</p></Verdict>
          <Toggle label="Treat the bowel perfectly from month 12" hint="what happens to the joints?" on={calm} onChange={setCalm} />
          {calm && <div className="grid grid-cols-2 gap-2"><Stat label="Bowel, second year" value={`${late(k.bowel)} → ${late((t) => k.bowel(t, true))}`} /><Stat label="Joints, second year" value={`${late(k.joint)} → ${late((t) => k.joint(t, true))}`} /></div>}
          {calm && <p className="text-sm">{k.dx === 't1' ? 'The joints fall with the bowel. No separate joint drug was needed.' : 'The bowel is calm and the joints hardly notice. They need a drug of their own, and one that is safe for the gut: not etanercept, not an IL-17 blocker.'}</p>}</>}
        <Next onClick={() => { q.next(); setMap(false); setCalm(false); }} />
      </div>
    </Frame>
  );
}

/* ───────────── 3b. the red eye ───────────── */
/** An eye from the front, schematic, with the beam window of a slit lamp. */
function EyeFace({ e, seed, title, beam = true }: { e: EyeLook; seed: number; title: string; beam?: boolean }) {
  const cx = 128, cy = 92; const n = 28; const R = Math.max(4, Math.min(24, e.pupil * 1.25)); const pts = Array.from({ length: n }, (_, i) => { const a = (i / n) * 2 * Math.PI; const st = [4, 5, 13, 14, 22].includes(i) ? e.stuck : 0; const r = R * (1 + 0.95 * st) + (e.stuck > 0 && st === 0 ? 1.5 : 0); return `${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}`; }).join(' ');
  const veins = Array.from({ length: 26 }, (_, i) => { const a = (i / 26) * 2 * Math.PI; const sec = Math.cos(a) > 0.55 ? e.patch : 0; return { a, ring: Math.max(e.ring, sec * 0.8), far: Math.max(e.pink, sec) }; }); const cells = dots(e.cells, seed, 76, 96);
  return (
    <svg viewBox="0 0 360 190" className="h-auto w-full" role="img" aria-label={title}>
      <title>{title}</title>
      <path d="M8,96Q62,18 128,18T248,96Q190,160 128,160T8,96Z" fill="hsl(30 20% 96%)" stroke="hsl(24 30% 40%)" strokeWidth={2.4} /><path d="M8,96Q62,18 128,18T248,96Q190,160 128,160T8,96Z" fill={hsl(355, 75, 62)} opacity={0.42 * e.pink} />
      {e.patch > 0 && <path d="M176,58Q212,66 230,92Q212,118 178,124Q190,92 176,58Z" fill={hsl(355, 75, 55)} opacity={0.6 * e.patch} />}
      {e.ring > 0 && <circle cx={cx} cy={cy} r={57} fill="none" stroke={hsl(338, 65, 48)} strokeWidth={13} opacity={0.6 * e.ring} />}
      <g stroke={hsl(355, 70, 48)} fill="none" strokeWidth={1.2}>{veins.map((v, i) => { const x0 = cx + Math.cos(v.a) * 54, y0 = cy + Math.sin(v.a) * 54, l = 58 + 22 * Math.abs(Math.cos(v.a)), x1 = cx + Math.cos(v.a + 0.1) * l * (1 + 0.32 * Math.abs(Math.cos(v.a))), y1 = cy + Math.sin(v.a + 0.1) * Math.min(l, 66); return <path key={i} d={`M${x0.toFixed(1)},${y0.toFixed(1)}Q${((x0 + x1) / 2 + 3).toFixed(1)},${((y0 + y1) / 2 - 3).toFixed(1)} ${x1.toFixed(1)},${y1.toFixed(1)}`} opacity={Math.min(1, 0.12 + 0.8 * Math.max(v.far, v.ring * 0.8))} />; })}</g>
      <circle cx={cx} cy={cy} r={50} fill="hsl(204 30% 46%)" stroke="hsl(210 34% 26%)" strokeWidth={2} /><g stroke="hsl(204 34% 62%)" strokeWidth={1} opacity={0.6}>{Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * 2 * Math.PI; return <path key={i} d={`M${(cx + Math.cos(a) * 27).toFixed(1)},${(cy + Math.sin(a) * 27).toFixed(1)}L${(cx + Math.cos(a) * 47).toFixed(1)},${(cy + Math.sin(a) * 47).toFixed(1)}`} />; })}</g>
      <polygon points={pts} fill="hsl(220 30% 7%)" />{e.hypo > 0 && <path d={`M${cx - 38},${cy + 32}Q${cx},${cy + 32 - 2 * e.hypo} ${cx + 38},${cy + 32}Q${cx + 20},${cy + 50} ${cx},${cy + 50}T${cx - 38},${cy + 32}Z`} fill="hsl(50 60% 88%)" />}
      {e.haze > 0 && <circle cx={cx} cy={cy} r={49} fill="hsl(200 20% 86%)" opacity={0.55 * e.haze} />}{e.dend && <path d="M112,72L124,84L120,98L134,110M124,84L138,78M120,98L108,104M134,110L146,108M138,78L144,70" stroke={hsl(130, 90, 60)} strokeWidth={3.2} fill="none" strokeLinecap="round" />}
      <circle cx={112} cy={74} r={5} fill="hsl(0 0% 100%)" opacity={0.75} />
      {e.goo > 0 && <g fill="hsl(50 60% 74%)" opacity={0.9}><ellipse cx={22} cy={96} rx={10 * e.goo} ry={6} /><ellipse cx={96} cy={155} rx={20 * e.goo} ry={4} /><ellipse cx={170} cy={151} rx={14 * e.goo} ry={3.6} /></g>}
      {beam && <g><rect x={272} y={24} width={80} height={104} rx={6} fill="hsl(220 30% 8%)" stroke="currentColor" strokeOpacity={0.4} /><path d="M300,26L332,26L322,126L290,126Z" fill="hsl(200 50% 70%)" opacity={0.16 + Math.min(0.3, e.cells / 160)} />{cells.map(([x, y, r], i) => <circle key={i} cx={(274 + x).toFixed(1)} cy={(28 + y).toFixed(1)} r={(1.4 * r).toFixed(2)} fill="hsl(48 80% 88%)" />)}<text x={312} y={144} textAnchor="middle" fontSize={10.5} fill="currentColor">1 × 1 mm beam</text><path d={`M${cx + 34},${cy - 26}L272,40`} stroke="currentColor" strokeOpacity={0.35} strokeDasharray="3 3" /></g>}
      <text x={128} y={182} textAnchor="middle" fontSize={10.5} fill="currentColor" opacity={0.75}>front of the eye, schematic</text>
    </svg>
  );
}
const URG: { v: Urg; l: string }[] = [{ v: 'today', l: 'Eye doctor or ER today' }, { v: 'week', l: 'Eye visit this week' }, { v: 'home', l: 'Home care' }];
function RedEye() {
  const [mode, setMode] = useState<'case' | 'build'>('case'); const q = useQuiz<Urg>(1); const k = useMemo(() => eyeCase(q.seed), [q.seed]); const [cells, setCells] = useState(20); const [stick, setStick] = useState(1); const [drops, setDrops] = useState(false); const E = EYE[k.dx]; const g = cellGrade(cells); const kg = cellGrade(k.look.cells);
  const stuck = Math.min(1, (Math.max(0, stick - 1) / 6) * (0.3 + cells / 60) * (drops ? 0.1 : 1)); const look: EyeLook = { ring: Math.min(1, 0.15 + cells / 45), pink: 0.2, patch: 0, pupil: drops ? 17 : Math.max(5.5, 11 - cells / 9), stuck, cells, hypo: cells > 50 ? 0.6 : 0, goo: 0, haze: 0, dend: false };
  return (
    <Frame id="red-eye-spa" title="The red eye: how fast?" sub="Read redness, pupil and the beam. Then decide who must be seen today." src={['sb-eyecpg', 'sb-eyewiki', 'sb-uvstat', 'sb-duet']}>
      <Segmented value={mode} options={[{ v: 'case', l: 'Patients' }, { v: 'build', l: 'Build an iritis' }]} onChange={setMode} />
      {mode === 'case' ? <div className="mt-3 space-y-3">
        <p className="text-sm"><b>{k.who}.</b> {k.says}</p>
        <EyeFace e={k.look} seed={q.seed} title="Red eye of this patient" />
        <Guess q={q} ask="How fast?" right={E.urg} options={URG} />
        {q.guess && <Verdict tone={q.guess === E.urg ? 'ok' : 'stop'} title={`${E.name}: ${URG.find((u) => u.v === E.urg)?.l.toLowerCase()}`}><p>{E.why}{k.dx === 'uveitis' ? ` Here: ${k.look.cells} cells, ${gradeWord(kg)}${k.look.stuck > 0 ? ', iris already stuck in places' : ''}.` : ''}</p><p className="mt-1"><b>Next:</b> {E.next}</p></Verdict>}
        <Next onClick={q.next} />
      </div> : <div className="mt-3 space-y-3">
        <EyeFace e={look} seed={3} title={`Iritis with ${cells} cells, day ${stick}`} />
        <div className="grid gap-3 sm:grid-cols-2"><Slider label="Cells in the beam" value={cells} min={0} max={70} onChange={setCells} /><Slider label="Day of the attack" value={stick} min={1} max={7} onChange={setStick} /></div>
        <Toggle label="Pupil-widening drops from day 1" hint="keep the iris moving and off the lens" on={drops} onChange={setDrops} />
        <svg viewBox="0 0 360 46" className="h-auto w-full" role="img" aria-label={`Cell grade ${gradeWord(g)}`}><title>{`Cell grade ${gradeWord(g)}`}</title>{[['0', 0], ['0.5+', 0.5], ['1+', 1], ['2+', 2], ['3+', 3], ['4+', 4]].map(([l, v], i) => <g key={l}><rect x={8 + i * 58} y={4} width={54} height={20} rx={5} fill={v === g ? hsl(204) : 'none'} stroke="currentColor" strokeOpacity={0.35} /><text x={35 + i * 58} y={18} textAnchor="middle" fontSize={11} fontWeight={700} fill={v === g ? 'hsl(0 0% 100%)' : 'currentColor'}>{l}</text><text x={35 + i * 58} y={38} textAnchor="middle" fontSize={10} fill="currentColor" opacity={0.75}>{['none', '1-5', '6-15', '16-25', '26-50', 'over 50'][i]}</text></g>)}</svg>
        <Verdict tone={g === 0 ? 'ok' : g >= 3 ? 'stop' : 'warn'} title={g === 0 ? 'Quiet chamber' : `Grade ${gradeWord(g)}: review in ${g <= 1 ? '1 week' : g === 2 ? '3 to 7 days' : g === 3 ? '3 to 5 days' : '1 to 2 days'}`}>{stuck > 0.25 ? 'The iris is glued to the lens: the pupil is ragged. If it sticks all round, fluid cannot pass and pressure climbs. That is what one lost week costs.' : drops ? 'The wide pupil keeps the iris off the lens. Reading is blurred while the drops act.' : g === 0 ? 'Drops are tapered over weeks, never stopped in one day.' : 'The pupil is small and lies against the lens. Without widening drops it can stick within days.'} Pace of sticking is a teaching model.</Verdict>
        <p className="text-sm text-muted-foreground">Afterwards ask about the back, heels, skin and bowel: about 40 of 100 with a first unexplained attack have a spondyloarthritis. <Go id="axspa-diagnosis">Back pain work-up</Go></p>
      </div>}
    </Frame>
  );
}

/* ───────────── 3c. the family web ───────────── */
const FX: Record<Feat, [number, number]> = { spine: [180, 34], psoriasis: [292, 72], digit: [318, 160], heel: [272, 246], infection: [180, 282], bowel: [88, 246], eye: [42, 160], b27: [68, 72] };
function SpaFamily() {
  const [mode, setMode] = useState<'case' | 'web'>('case'); const q = useQuiz<Fam>(1); const k = useMemo(() => famCase(q.seed), [q.seed]); const [fam, setFam] = useState<Fam>('psa'); const shown: Fam = mode === 'case' ? k.dx : fam; const F = FAM[shown]; const open = mode === 'web' || !!q.guess; const lit = mode === 'case' ? k.f : F.typical; const a = asasPeripheral(k.f, k.arthritis);
  return (
    <Frame id="spa-family" title="One family, shared features" sub="Eight features tie the spondyloarthritis family together. Find where a new patient belongs today." src={['sb-asas', 'sb-era', 'sb-stat', 'sb-ecco24']}>
      <Segmented value={mode} options={[{ v: 'case', l: 'Place a patient' }, { v: 'web', l: 'Walk the web' }]} onChange={setMode} />
      {mode === 'web' && <div className="mt-3 flex flex-wrap gap-1.5">{FAMS.map((f) => <Chip key={f} on={f === fam} onClick={() => setFam(f)}>{FAM[f].name}</Chip>)}</div>}
      <div className="mt-3 grid gap-4 md:grid-cols-[1.2fr_1fr]">
        <svg viewBox="0 0 360 324" className="mx-auto h-auto w-full min-w-0 max-w-[420px]" role="img" aria-label="Web of shared features">
          <title>Web of shared features</title>
          {FEATS.map((f) => { const [x, y] = FX[f]; const on = lit.includes(f); const typ = open && F.typical.includes(f); return <path key={f} d={`M180,158L${x},${y}`} stroke={on ? hsl(open ? F.hue : 262) : 'currentColor'} strokeOpacity={on ? 0.9 : 0.15} strokeWidth={on ? 5 : typ ? 3 : 1.4} strokeDasharray={!on && typ ? '4 4' : undefined} />; })}
          <circle cx={180} cy={158} r={46} fill={open ? hsl(F.hue, 60, 45) : hsl(262, 40, 45)} /><text x={180} y={open ? 155 : 162} textAnchor="middle" fontSize={11} fontWeight={700} fill={open ? ink(F.hue, 60, 45) : ink(262, 40, 45)}>{open ? F.name.split(' ')[0].split('(')[0] : mode === 'case' ? `Age ${k.age}` : ''}</text>{open && <text x={180} y={170} textAnchor="middle" fontSize={10.5} fill={ink(F.hue, 60, 45)}>{F.name.split(' ').slice(1).join(' ')}</text>}
          {FEATS.map((f) => { const [x, y] = FX[f]; const on = lit.includes(f); return <g key={f}><circle cx={x} cy={y} r={23} fill="hsl(var(--card))" stroke={on ? hsl(open ? F.hue : 262) : 'currentColor'} strokeOpacity={on ? 1 : 0.3} strokeWidth={on ? 3.5 : 1.2} /><FeatIcon f={f} x={x} y={y} on={on} /><text x={f === 'spine' ? 208 : Math.min(312, Math.max(48, x))} y={f === 'spine' ? 26 : y + 36} textAnchor={f === 'spine' ? 'start' : 'middle'} fontSize={10.5} fontWeight={on ? 700 : 400} fill="currentColor">{FEAT[f]}</text></g>; })}
        </svg>
        <div className="min-w-0 space-y-3">
          {mode === 'case' ? <><p className="text-sm"><b>Age {k.age}.</b> {k.arthritis ? 'Swollen joints below the waist' : 'No swollen joint'}; {k.lines.join('; ')}.</p><Guess q={q} ask="Which name fits today?" right={k.dx} options={FAMS.map((v) => ({ v, l: FAM[v].name }))} />
            {q.guess && <Verdict tone={q.guess === k.dx ? 'ok' : 'warn'} title={F.name}><p>{F.key}</p><p className="mt-1">ASAS peripheral rule: {!a.entry ? 'no arthritis, insertion or digit, so the axial criteria apply.' : a.met ? `met, by ${a.major.length ? a.major.map((m) => FEAT[m]).join(', ') : 'two of the further features'}.` : 'not met yet.'}</p></Verdict>}<Next onClick={q.next} /></>
            : <><Verdict tone="info" title={F.name}><p>{F.key}</p><p className="mt-1">Usual company: {F.typical.map((t) => FEAT[t].toLowerCase().replace('hla-b27', 'HLA-B27')).join(', ')}.</p></Verdict><p className="text-sm text-muted-foreground">Names can change over the years: reactive arthritis may turn axial, and an undifferentiated case may show psoriasis or Crohn disease later. The treatment follows the active places, not the name.</p></>}
        </div>
      </div>
    </Frame>
  );
}
function FeatIcon({ f, x, y, on }: { f: Feat; x: number; y: number; on: boolean }) {
  const p = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, opacity: on ? 1 : 0.45 };
  const art: Record<Feat, ReactNode> = {
    spine: <g {...p}>{[-12, -4, 4, 12].map((d) => <rect key={d} x={-6} y={d - 3} width={12} height={5.5} rx={1.5} />)}</g>, psoriasis: <g {...p}><path d="M-12,-2Q-6,-12 4,-9T12,4Q4,12 -5,9T-12,-2Z" /><path d="M-6,-1l4,-3M-2,4l5,-4M3,-3l3,-2" /></g>,
    digit: <path {...p} d="M-13,-5C-5,-12 8,-11 13,0C8,11 -5,12 -13,5M7,-5Q13,-3 12,2" />, heel: <path {...p} d="M-3,-14V0Q-10,2 -10,10Q-4,13 12,11Q13,6 5,1V-14M-3,-6Q-7,2 -9,6" />, infection: <g {...p}><rect x={-9} y={-5} width={18} height={10} rx={5} /><path d="M-9,0h-5M9,-2q3,-4 5,-1M-3,-5v-5M4,5v5" /></g>,
    bowel: <path {...p} d="M-11,12V-8Q-11,-12 -6,-12H6Q11,-12 11,-8V6Q11,11 6,11T1,6V0Q1,-4 -2,-4T-5,0V12" />, eye: <g {...p}><path d="M-14,0Q0,-13 14,0Q0,13 -14,0Z" /><circle r={4.5} /></g>, b27: <g {...p}><path d="M-6,-13C-6,-4 6,-4 6,4S-6,8 -6,13M6,-13C6,-4 -6,-4 -6,4S6,8 6,13M-4,-9H4M-4,9H4" /></g>,
  };
  return <g transform={`translate(${x} ${y})`}>{art[f]}</g>;
}

export const TOOLS_SB: Record<string, () => ReactElement> = {
  'psa-patterns': () => <PsaPatterns />,
  'caspar-build': () => <CasparBuild />,
  'sausage-digit': () => <SausageDigit />,
  'psa-domains': () => <PsaDomains />,
  'mda-check': () => <MdaCheck />,
  'after-infection': () => <AfterInfection />,
  'viral-or-not': () => <ViralOrNot />,
  'reactive-course': () => <ReactiveCourse />,
  'gut-joint-tracker': () => <GutTracker />,
  'red-eye-spa': () => <RedEye />,
  'spa-family': () => <SpaFamily />,
};
