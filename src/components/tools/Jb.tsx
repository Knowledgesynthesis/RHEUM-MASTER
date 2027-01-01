/* eslint-disable react-refresh/only-export-components */
import { useMemo, useState, type ReactElement, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Pause, Play, RotateCcw, Shuffle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Segmented, Slider, Toggle, Verdict } from '@/components/ui/Controls';
import { Trend, Key } from '@/components/care/Trend';
import { Crowd } from '@/components/care/Crowd';
import { useClock } from '@/lib/useClock';
import { clamp } from '@/lib/longrun';
import { cn, wordTone } from '@/lib/utils';
import { Frame, Stat } from './Frame';
import {
  BONE, CAUSES, GAITS, HIP, MARF, SYN, SYNS, TAGS, TH, WINDOWS, amyloid, asoAt, beightonCut, bendy, boneBase, bpg, bsa, causeFit, cnoCase, cnoDoses, cnoScore, colchRange, colchStart, dnaseAt, feverYear, flow, fmfYear, gaitCase, gapMm, hipCase, hipHeight, jones, kidneyOf, kleinMm,
  legAt, legPts, legStory, marfScore, measure, painWeek, relapseOdds, round, saaRisk, shownSlip, slipGrade, stanceShare, stopAge, tilt, timing, tisCase,
  type Attack, type BTest, type CnoAns, type CnoIn, type Dis, type FmfIn, type Gait, type HipCase, type HipDx, type IlDrug, type Joints, type JonesIn, type Plan, type Side, type Syn, type Tissue, type Valve,
} from '@/lib/clinical/jb';

const RED = 'hsl(350 72% 50%)', GREEN = 'hsl(150 60% 38%)', AMBER = 'hsl(32 92% 40%)', BLUE = 'hsl(212 75% 52%)', ORANGE = 'hsl(24 90% 52%)';
const Go = ({ id, children }: { id: string; children: ReactNode }) => <Link to={`/learn/${id}`} className="font-medium text-primary hover:underline">{children}</Link>;
function Chip({ on, onClick, children, disabled, tone }: { on: boolean; onClick: () => void; children: ReactNode; disabled?: boolean; tone?: 'right' | 'wrong' }) {
  return <button type="button" aria-pressed={on} disabled={disabled} onClick={onClick} className={cn('rounded-xl border px-2.5 py-1.5 text-left text-xs transition sm:text-sm', on ? 'border-primary bg-primary/15 font-semibold' : 'hover:bg-muted', tone === 'right' && 'border-emerald-500 bg-emerald-500/15', tone === 'wrong' && 'border-rose-500 bg-rose-500/15')}>{children}{tone === 'right' ? ' ✓' : tone === 'wrong' ? ' ✗' : ''}</button>;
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
const Next = ({ onClick, children = 'Next child' }: { onClick: () => void; children?: ReactNode }) => <Button variant="outline" onClick={onClick}><Shuffle className="h-4 w-4" /> {children}</Button>;
const Rows = ({ rows }: { rows: [string, string][] }) => <dl className="divide-y rounded-xl border text-sm">{rows.map(([a, b]) => <div key={a} className="flex gap-3 px-3 py-1.5"><dt className="w-28 shrink-0 text-muted-foreground">{a}</dt><dd className="min-w-0">{b}</dd></div>)}</dl>;
const n1 = (v: number) => v.toFixed(1);

/* ───────────── 1a. gait lab ───────────── */
function Walker({ g, t, hide }: { g: Gait; t: number; hide: boolean }) {
  const H = hipHeight(g, t), G = 196; const hy = G - H; const c = tilt(g, t); const HX = 86; const BX = 262; const legs = (['l', 'r'] as Side[]).map((s) => ({ s, a: legAt(g, s, t), p: legPts(legAt(g, s, t)) })); const col = (s: Side) => (s === 'r' ? ORANGE : BLUE);
  const lean = (c.lean * Math.PI) / 180, dr = (c.drop * Math.PI) / 180; const nx = BX + Math.sin(lean) * 60, ny = hy - Math.cos(lean) * 60; const swing = Math.sin(t * 2 * Math.PI);
  // back view: patient's right is on the viewer's right
  const hip = (s: Side) => ({ x: BX + (s === 'r' ? 1 : -1) * 15 * Math.cos(dr), y: hy + (s === 'r' ? -1 : 1) * 15 * Math.sin(dr) });
  return (
    <svg viewBox="0 -14 360 240" className="h-auto w-full" role="img" aria-label="Walking figure from the side and from behind">
      <title>{hide ? 'A walking child from the side and from behind, gait to be named' : `Walking figure from the side and from behind: ${g}`}</title>
      <g className="text-muted-foreground" fontSize={10.5}><text x={HX} y={-3} textAnchor="middle" fill="currentColor">from the side</text><text x={BX} y={-3} textAnchor="middle" fill="currentColor">from behind</text><line x1={178} x2={178} y1={18} y2={206} stroke="currentColor" strokeOpacity={0.2} /></g>
      <line x1={8} x2={352} y1={G} y2={G} stroke="currentColor" strokeOpacity={0.5} />
      <g stroke="currentColor" strokeOpacity={0.35}>{Array.from({ length: 8 }, (_, i) => { const x = 8 + ((((i * 22 - t * 66) % 176) + 176) % 176) * 0.94; return <line key={i} x1={x} x2={x - 5} y1={G + 1} y2={G + 7} />; })}</g>
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d={`M${HX},${n1(hy - 52)}L${n1(HX - 22 * swing)},${n1(hy - 26)}L${n1(HX - 27 * swing + 9)},${n1(hy - 4)}`} stroke={BLUE} strokeWidth={5} opacity={0.55} />
        {legs.map(({ s, p }) => <g key={s} transform={`translate(${HX} ${n1(hy)})`} stroke={col(s)} opacity={s === 'l' ? 0.75 : 1}><path d={`M0,0L${n1(p.kx)},${n1(p.ky)}L${n1(p.ax)},${n1(p.ay)}`} strokeWidth={8} /><path d={`M${n1(p.hx)},${n1(p.hy - 2)}L${n1(p.tx)},${n1(p.ty - 2)}`} strokeWidth={6} /></g>)}
        <path d={`M${HX},${n1(hy)}L${HX + 2},${n1(hy - 56)}`} stroke="currentColor" strokeOpacity={0.75} strokeWidth={11} />
        <path d={`M${HX},${n1(hy - 52)}L${n1(HX + 22 * swing)},${n1(hy - 26)}L${n1(HX + 27 * swing + 9)},${n1(hy - 4)}`} stroke={ORANGE} strokeWidth={5} />
      </g>
      <circle cx={HX + 4} cy={n1(hy - 75)} r={13} fill="currentColor" fillOpacity={0.75} />
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {legs.map(({ s, a, p }) => { const h = hip(s); const k = s === 'r' ? 1 : -1; const off = Math.tan((a.out * Math.PI) / 180) * 70 * k; const fx = (s === 'r' ? 1 : -1) * 11 + BX + off; const fy = hy + Math.max(p.hy, p.ty) - 3; const mx = (h.x + fx) / 2 + k * (off ? 3 : 1), my = h.y + (fy - h.y) * (TH / (TH + 50)); return <g key={s} stroke={col(s)}><path d={`M${n1(h.x)},${n1(h.y)}L${n1(mx)},${n1(my)}L${n1(fx)},${n1(fy - 4)}`} strokeWidth={8} /><path d={`M${n1(fx - 1)},${n1(fy - 1)}h${4 * k}`} strokeWidth={7} /></g>; })}
        <line x1={n1(hip('l').x - 7)} y1={n1(hip('l').y)} x2={n1(hip('r').x + 7)} y2={n1(hip('r').y)} stroke="currentColor" strokeWidth={8} strokeOpacity={0.85} />
        <path d={`M${BX},${n1(hy)}L${n1(nx)},${n1(ny)}`} stroke="currentColor" strokeOpacity={0.75} strokeWidth={12} />
        <path d={`M${n1(nx - 20)},${n1(ny + 6)}L${n1(nx + 20)},${n1(ny + 6)}`} stroke="currentColor" strokeOpacity={0.75} strokeWidth={8} />
        <path d={`M${n1(nx - 21)},${n1(ny + 8)}L${n1(nx - 29)},${n1(ny + 48)}`} stroke={BLUE} strokeWidth={5} /><path d={`M${n1(nx + 21)},${n1(ny + 8)}L${n1(nx + 29)},${n1(ny + 48)}`} stroke={ORANGE} strokeWidth={5} />
      </g>
      <circle cx={n1(nx + Math.sin(lean) * 16)} cy={n1(ny - 15)} r={13} fill="currentColor" fillOpacity={0.75} />
      <g strokeDasharray="3 3" stroke={RED} strokeOpacity={Math.abs(c.drop) > 6 ? 0.9 : 0}><line x1={BX - 46} x2={BX + 46} y1={n1(hy)} y2={n1(hy)} /></g>
      <g fontSize={10.5}><text x={BX - 40} y={216} textAnchor="middle" fill={wordTone(BLUE)}>left</text><text x={BX + 40} y={216} textAnchor="middle" fill={ORANGE}>right</text></g>
    </svg>
  );
}
function GaitLab() {
  const [mode, setMode] = useState<'see' | 'guess'>('see'); const [g, setG] = useState<Gait>('trend'); const [speed, setSpeed] = useState(0.5); const q = useQuiz<Gait>(2); const c = useClock({ rate: speed, start: true });
  const cur = mode === 'see' ? g : gaitCase(q.seed); const t = c.t % 1; const D = GAITS.find((x) => x.v === cur)!; const T = timing(cur); const open = mode === 'see' || !!q.guess;
  return (
    <Frame id="gait-lab" title="Gait lab: name the limp from ten steps" sub="The orange leg is the right one. Slow the walk down and read the footprint bars: they show how long each foot stays on the ground." src={['jb-limp']}>
      <div className="mb-3"><Segmented value={mode} onChange={setMode} options={[{ v: 'see', l: 'Learn the gaits' }, { v: 'guess', l: 'Guess the gait' }]} /></div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="min-w-0 space-y-2">
          <Walker g={cur} t={t} hide={!open} />
          <svg viewBox="0 0 360 44" className="h-auto w-full" role="img" aria-label="Time on the ground for each foot"><title>Time on the ground for each foot over one cycle</title>
            {(['r', 'l'] as Side[]).map((s, i) => { const y = 4 + i * 20, a = T[s].start, b = a + T[s].dur; const X = (v: number) => 60 + v * 290; return <g key={s}><text x={4} y={y + 11} fontSize={10.5} fill={s === 'r' ? ORANGE : wordTone(BLUE)}>{s === 'r' ? 'right' : 'left'}</text><rect x={60} y={y} width={290} height={14} rx={4} fill="currentColor" fillOpacity={0.08} /><rect x={X(a)} y={y} width={X(Math.min(1, b)) - X(a)} height={14} rx={4} fill={s === 'r' ? ORANGE : BLUE} />{b > 1 && <rect x={60} y={y} width={X(b - 1) - 60} height={14} rx={4} fill={BLUE} />}</g>; })}
            <line x1={n1(60 + t * 290)} x2={n1(60 + t * 290)} y1={0} y2={42} stroke="currentColor" strokeWidth={1.5} />
          </svg>
          <Slider label="Speed" value={speed} min={0.1} max={1.2} step={0.1} unit=" cycles/s" onChange={setSpeed} />
          <div className="flex flex-wrap gap-2"><Button variant="soft" onClick={() => c.setRunning(!c.running)}>{c.running ? <><Pause className="h-4 w-4" /> Pause</> : <><Play className="h-4 w-4" /> Walk</>}</Button><Button variant="outline" onClick={() => { c.setRunning(false); c.setT((v) => v + 0.05); }}>One frame on</Button></div>
        </div>
        <div className="min-w-0 space-y-3">
          {mode === 'see' ? <div className="flex flex-wrap gap-1.5">{GAITS.map((x) => <Chip key={x.v} on={g === x.v} onClick={() => setG(x.v)}>{x.l}</Chip>)}</div> : <Guess q={q} ask="Which gait is this?" right={cur} options={GAITS.map((x) => ({ v: x.v, l: x.l }))} />}
          {open && <><div className="grid grid-cols-2 gap-2"><Stat label="right foot on the ground" value={`${Math.round(stanceShare(cur, 'r') * 100)}%`} tone={stanceShare(cur, 'r') < 0.56 ? RED : undefined} /><Stat label="left foot on the ground" value={`${Math.round(stanceShare(cur, 'l') * 100)}%`} /></div>
            <Verdict tone={cur === 'normal' ? 'ok' : 'info'} title={D.l}>{D.look} {D.why}</Verdict><p className="text-sm"><b>Next:</b> {D.then}</p></>}
          {mode === 'guess' && <Next onClick={q.next} />}
          <p className="text-xs text-muted-foreground">A teaching model of joint angles. Shares of the cycle are typical values, not a measured child.</p>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 1b. causes by age ───────────── */
function LimpByAge() {
  const [age, setAge] = useState(4); const [tags, setTags] = useState<string[]>(['cold']); const [open, setOpen] = useState('syn');
  const list = CAUSES.map((k) => ({ k, f: causeFit(k, age, tags) })).sort((a, b) => b.f - a.f || a.k.name.localeCompare(b.k.name)); const O = CAUSES.find((k) => k.id === open) ?? CAUSES[0];
  const say = age < 3 ? 'Under 3: look for injury, the story behind it, infection and a hip that never sat right.' : age < 11 ? 'School age: synovitis leads; Perthes and leukemia are the ones to lose sleep over.' : 'Teenage years: the slipped epiphysis first, even when only the knee hurts.';
  const ask = tags.includes('story') ? 'A story that does not fit comes first, whatever the bars say: examine the whole skin and report today.' : tags.includes('fever') ? 'Fever moves infection to the front of the line at every age.' : tags.includes('night') ? 'Night pain that wakes the child: blood count with smear and a film before any other label.' : say;
  return (
    <Frame id="limp-by-age" title="What limps at this age?" sub="Move the age, add what you heard. Bars show how well age and story fit, from the ranges in the sources. They are not frequencies." src={['jb-limp', 'jb-scfe', 'jb-perthes', 'jb-disc']}>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <Presets items={[{ l: 'Toddler tripped', v: { a: 1.5, t: ['injury'] } }, { l: 'Feverish at 3', v: { a: 3, t: ['fever', 'weight'] } }, { l: 'Night pain at 5', v: { a: 5, t: ['night'] } }, { l: 'Teen with knee pain', v: { a: 13, t: [] } }]} onPick={(p) => { setAge(p.a); setTags(p.t); }} />
          <Slider label="Age" value={age} min={1} max={17} step={0.5} unit=" years" onChange={setAge} />
          <div className="flex flex-wrap gap-1.5">{TAGS.map((t) => <Chip key={t.v} on={tags.includes(t.v)} onClick={() => setTags(tags.includes(t.v) ? tags.filter((x) => x !== t.v) : [...tags, t.v])}>{t.l}</Chip>)}</div>
          <Verdict tone={tags.some((t) => ['story', 'fever', 'night', 'weight'].includes(t)) ? 'stop' : 'info'} title={age < 3 ? 'Toddler' : age < 11 ? 'School-age child' : 'Adolescent'}>{ask}</Verdict>
        </div>
        <div className="min-w-0">
          <ul className="space-y-1">{list.map(({ k, f }) => <li key={k.id}><button type="button" onClick={() => setOpen(k.id)} aria-pressed={open === k.id} className={cn('grid w-full grid-cols-[1fr_6.5rem] items-center gap-2 rounded-lg px-2 py-1 text-left text-sm transition hover:bg-muted', open === k.id && 'bg-muted font-semibold', f === 0 && 'opacity-75')}><span className="min-w-0">{k.name}{k.urgent ? <span className="text-rose-600 dark:text-rose-400"> !</span> : null}</span><span className="h-2.5 overflow-hidden rounded-full bg-muted-foreground/20"><span className="block h-full rounded-full transition-all" style={{ width: `${Math.round(f * 100)}%`, background: k.urgent ? RED : BLUE }} /></span></button></li>)}</ul>
          <p className="mt-1 text-xs text-muted-foreground">! must not be missed. Tap a cause.</p>
          <div className="mt-2 rounded-xl border p-3 text-sm" aria-live="polite"><b>{O.name}.</b> {O.clue} <span className="text-muted-foreground">First test:</span> {O.test}</div>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 1c. hip film ───────────── */
type View = 'ap' | 'frog' | 'us';
/** One hip on a film, drawn for the image's left side (patient's right); mirrored for the other side. */
function FilmHip({ c, sick, view, line }: { c: HipCase; sick: boolean; view: 'ap' | 'frog'; line: boolean }) {
  const s = sick ? shownSlip(c.slip, view) : 0, flat = sick ? c.flat : 0; const ang = (view === 'ap' ? 43 : 20) * (Math.PI / 180); const ux = Math.cos(ang), uy = -Math.sin(ang); const px = -uy, py = ux; const R = HIP.R, W = HIP.neck / 2; const C = { x: 112, y: 96 };
  const P = (u: number, v: number) => `${n1(C.x + ux * u + px * v)},${n1(C.y + uy * u + py * v)}`; const d = -11; const sh = -s * HIP.neck; const edge = Math.acos(d / R);
  const head = Array.from({ length: 25 }, (_, i) => { const a = -edge + (2 * edge * i) / 24; const u = Math.cos(a) * R, v = Math.sin(a) * R; const up = Math.max(0, Math.cos(a - (view === 'ap' ? -0.75 : -0.35))); return P(u - flat * R * 0.5 * up * Math.cos(-0.5), v + flat * R * 0.26 * up); }).join('L');
  const base = -52; const shaft = view === 'ap' ? `L${n1(C.x + ux * base + px * (sh + 20) + 2)},${n1(C.y + uy * base + py * (sh + 20) + 18)}L94,234L68,234L${P(base - 16, sh + 2)}` : `L${P(base - 10, sh + 24)}L10,182L2,158L${P(base - 20, sh - 4)}`;
  const femur = `M${P(d - 2.5, sh - W)}L${P(d - 2.5, sh + W)}Q${P(-34, sh + W - 3)} ${P(base + 6, sh + W + 8)}${shaft}L${P(base - 12, sh - W - 10)}L${P(base + 2, sh - W - 6)}Q${P(-34, sh - W + 1)} ${P(d - 2.5, sh - W)}Z`;
  const bone = 'hsl(200 14% 80%)';
  return (
    <g strokeLinejoin="round">
      <path d="M180,18Q150,8 120,20Q92,34 84,66Q96,56 112,56Q142,58 148,92Q150,112 142,128Q150,150 180,150V132Q164,130 163,112Q164,92 180,90Z" fill="hsl(205 12% 46%)" stroke="hsl(200 14% 66%)" strokeWidth={1.2} />
      <path d={`M${78},${72}A37,37 0 0 1 149,100`} fill="none" stroke="hsl(200 16% 88%)" strokeWidth={3.4} />
      <path d={femur} fill={bone} fillOpacity={0.86} stroke="hsl(200 20% 92%)" strokeWidth={1.3} />
      <path d={`M${head}Z`} fill={flat > 0 ? 'hsl(195 18% 92%)' : bone} fillOpacity={0.9} stroke="hsl(200 20% 94%)" strokeWidth={1.4} />
      {flat > 0 && <g stroke="hsl(210 25% 22%)" strokeWidth={2.2} strokeLinecap="round"><path d={`M${P(R * 0.55, -9)}L${P(-4, -6)}`} /><path d={`M${P(R * 0.5, 4)}L${P(-6, 5)}`} /><path d={`M${P(R * 0.3, 12)}L${P(-5, 14)}`} strokeWidth={1.5} /></g>}
      {line && <line x1={Number(P(-58, sh - W).split(',')[0])} y1={Number(P(-58, sh - W).split(',')[1])} x2={Number(P(36, sh - W).split(',')[0])} y2={Number(P(36, sh - W).split(',')[1])} stroke="hsl(46 95% 58%)" strokeWidth={1.8} strokeDasharray="5 3" />}
    </g>
  );
}
function HipScan({ mm, label }: { mm: number; label: string }) {
  const top = (x: number) => 62 - 8 * Math.exp(-(((x - 78) / 30) ** 2)) * (mm > 5 ? 1.2 : 0.3) - mm * 2.1 * Math.exp(-(((x - 84) / 34) ** 2)); const bone = (x: number) => 74 - 16 * Math.exp(-(((x - 128) / 24) ** 2)) + (x < 96 ? 2 : 0);
  const xs = Array.from({ length: 33 }, (_, i) => 10 + i * 5); const a = xs.map((x) => `${x},${n1(bone(x))}`), b = [...xs].reverse().map((x) => `${x},${n1(Math.min(bone(x) - 5, top(x)))}`); const mx = 86, y0 = bone(mx), y1 = Math.min(y0 - 5, top(mx));
  return (
    <g>
      <rect x={6} y={18} width={168} height={130} rx={8} fill="hsl(215 20% 10%)" /><g stroke="hsl(210 10% 46%)" strokeOpacity={0.5}>{[28, 34, 40].map((y) => <path key={y} d={`M10,${y}Q90,${y + 5} 170,${y - 1}`} fill="none" />)}</g>
      <path d={`M${a.join('L')}L${b.join('L')}Z`} fill={mm > 5 ? 'hsl(215 35% 4%)' : 'hsl(210 10% 30%)'} stroke="hsl(210 15% 70%)" strokeWidth={1} /><path d={`M${a.join('L')}`} fill="none" stroke="hsl(50 30% 92%)" strokeWidth={3} />
      <line x1={mx} x2={mx} y1={n1(y0 - 2)} y2={n1(y1 + 1)} stroke="hsl(46 95% 58%)" strokeWidth={1.6} /><text x={mx} y={Math.min(33, Number(n1(y1 - 5)))} textAnchor="middle" fontSize={12} fontWeight={700} fill="hsl(46 95% 66%)">{mm} mm</text>
      <g fontSize={10.5} fill="hsl(210 15% 80%)"><text x={24} y={98}>neck</text><text x={118} y={90}>head</text><text x={14} y={142}>{label}</text></g>
    </g>
  );
}
const HIPS: { v: HipDx; l: string }[] = [{ v: 'scfe', l: 'Slipped epiphysis' }, { v: 'perthes', l: 'Perthes disease' }, { v: 'fluid', l: 'Fluid in the hip' }, { v: 'normal', l: 'Normal hips' }];
function HipFilm() {
  const q = useQuiz<HipDx>(1); const [view, setView] = useState<View>('ap'); const [line, setLine] = useState(false); const c = useMemo(() => hipCase(q.seed), [q.seed]);
  const mm = (s: Side) => gapMm(s === c.bad ? c.fluid : 0, q.seed * 2 + (s === 'r' ? 0 : 1)); const out = (s: Side, v: 'ap' | 'frog') => kleinMm(s === c.bad ? c.slip : 0, v, s === c.bad ? c.flat : 0);
  const V = view === 'us' ? null : view;
  return (
    <Frame id="hip-film" title="Read the hips: slip, collapse, fluid or nothing" sub="A new child each time. Start with the front film, then ask for the frog-leg view and the ultrasound." src={['jb-klein', 'jb-scfe', 'jb-perthes', 'jb-usg']}>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="min-w-0 space-y-2">
          <svg viewBox={V ? '0 0 360 236' : '0 0 360 160'} className="h-auto w-full rounded-xl" role="img" aria-label="Hip imaging of both sides"><title>{V ? `${V === 'ap' ? 'Front' : 'Frog-leg'} film of both hips` : 'Ultrasound of both hips, front recess'}</title>
            {V ? <><rect width={360} height={236} fill="hsl(215 30% 8%)" /><FilmHip c={c} sick={c.bad === 'r'} view={V} line={line} /><g transform="translate(360 0) scale(-1 1)"><FilmHip c={c} sick={c.bad === 'l'} view={V} line={line} /></g><g fontSize={12} fontWeight={700} fill="hsl(200 20% 88%)"><text x={8} y={18}>R</text><text x={352} y={18} textAnchor="end">L</text></g>
              {line && <g fontSize={11} fill="hsl(46 95% 66%)"><text x={100} y={228} textAnchor="middle">{out('r', V)} mm outside</text><text x={260} y={228} textAnchor="middle">{out('l', V)} mm outside</text></g>}</>
              : <><HipScan mm={mm('r')} label="right hip" /><g transform="translate(180 0)"><HipScan mm={mm('l')} label="left hip" /></g></>}
          </svg>
          <Segmented value={view} onChange={setView} options={[{ v: 'ap', l: 'Front film' }, { v: 'frog', l: 'Frog-leg film' }, { v: 'us', l: 'Ultrasound' }]} />
          {V && <Toggle label="Draw Klein’s line and measure the head outside it" on={line} onChange={setLine} hint="2 mm less than the other side means a slip" />}
        </div>
        <div className="min-w-0 space-y-3">
          <p className="rounded-xl border p-3 text-sm">{c.story}</p>
          <Guess q={q} ask="What do the pictures show?" right={c.dx} options={HIPS} />
          {q.guess && <><Verdict tone={q.guess === c.dx ? 'ok' : 'warn'} title={`${HIPS.find((h) => h.v === c.dx)!.l}${c.dx === 'normal' ? '' : `, ${c.bad === 'r' ? 'right' : 'left'}`}`}>{c.why}</Verdict>
            {c.dx === 'scfe' && <div className="grid grid-cols-3 gap-2"><Stat label="slip" value={`${Math.round(c.slip * 100)}%`} /><Stat label="grade" value={slipGrade(c.slip)} /><Stat label="side difference, front" value={`${round(Math.abs(out('r', 'ap') - out('l', 'ap')), 1)} mm`} /></div>}
            <p className="text-sm"><b>Next:</b> {c.next}{c.dx === 'fluid' ? <> See <Go id="hot-joint">the hot joint</Go>.</> : null}</p></>}
          <Next onClick={() => { q.next(); setView('ap'); setLine(false); }} />
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 1d. growing pains or not ───────────── */
function LegChart({ marks }: { marks: Record<string, number> }) {
  const f = (id: string) => (marks[id] ? `hsl(350 75% 52% / ${0.3 + 0.6 * marks[id]})` : 'hsl(210 10% 55% / .25)'); const S = { stroke: 'currentColor', strokeOpacity: 0.45, strokeWidth: 1 };
  return (
    <svg viewBox="0 0 150 238" className="mx-auto h-auto w-full max-w-[150px]" role="img" aria-label="Where it hurts"><title>{`Where it hurts: ${Object.keys(marks).join(', ')}`}</title>
      <circle cx={75} cy={18} r={13} fill="hsl(210 10% 55% / .25)" {...S} /><rect x={55} y={34} width={40} height={40} rx={8} fill="hsl(210 10% 55% / .25)" {...S} /><rect x={56} y={74} width={38} height={18} rx={4} fill={f('back-low')} {...S} /><rect x={58} y={92} width={34} height={13} rx={5} fill={f('groin')} {...S} />
      {(['r', 'l'] as const).map((s) => { const x = s === 'r' ? 57 : 77; return <g key={s}><rect x={s === 'r' ? 42 : 98} y={36} width={10} height={56} rx={5} fill="hsl(210 10% 55% / .25)" {...S} /><rect x={x} y={105} width={16} height={44} rx={6} fill={f(`thigh-${s}`)} {...S} /><circle cx={x + 8} cy={155} r={8} fill={f(`knee-${s}`)} {...S} /><rect x={x + 1} y={163} width={14} height={44} rx={6} fill={f(`leg-${s}`)} {...S} /><rect x={s === 'r' ? x - 5 : x + 1} y={208} width={20} height={9} rx={4} fill={f(`foot-${s}`)} {...S} /></g>; })}
      <g fontSize={11} fill="currentColor" className="text-muted-foreground"><text x={38} y={230} textAnchor="middle">right</text><text x={112} y={230} textAnchor="middle">left</text></g>
    </svg>
  );
}
const RULES = ['one side', 'in the joint', 'day pain', 'morning limp', 'limp', 'abnormal examination', 'looks unwell'];
function GrowingOrNot() {
  const q = useQuiz<'ok' | 'test'>(1); const c = useMemo(() => legStory(q.seed), [q.seed]); const right = c.ok ? 'ok' : 'test';
  return (
    <Frame id="growing-or-not" title="Growing pains, or a reason to look?" sub="The label is safe only when every rule holds. One broken rule means a cause to find." src={['jb-grow', 'jb-limp', 'jb-apo']}>
      <div className="grid gap-4 sm:grid-cols-[150px_1fr]">
        <LegChart marks={c.marks} />
        <div className="min-w-0 space-y-3">
          <div className="text-sm font-semibold">{c.who}</div><Rows rows={c.rows} />
          <svg viewBox="0 0 360 40" className="h-auto w-full" role="img" aria-label="Hours of pain"><title>Hours of the day with pain</title>{Array.from({ length: 24 }, (_, h) => <rect key={h} x={4 + h * 14.7} y={4} width={13} height={16} rx={3} fill={c.hours.includes(h) ? RED : 'currentColor'} fillOpacity={c.hours.includes(h) ? 0.9 : 0.1} />)}<g fontSize={10.5} fill="currentColor" className="text-muted-foreground"><text x={4} y={34}>midnight</text><text x={94} y={34}>6 am</text><text x={182} y={34}>noon</text><text x={270} y={34}>6 pm</text></g></svg>
          <Guess q={q} ask="Your call?" right={right} options={[{ v: 'ok', l: 'Growing pains: reassure' }, { v: 'test', l: 'Something else: look' }]} />
          {q.guess && <><div className="flex flex-wrap gap-1.5 text-xs">{RULES.map((r) => <span key={r} className={cn('rounded-full border px-2 py-0.5', c.broken.includes(r) ? 'border-rose-500 bg-rose-500/15 font-semibold' : 'text-muted-foreground')}>{c.broken.includes(r) ? '✗ ' : 'no '}{r}</span>)}</div><Verdict tone={q.guess === right ? 'ok' : 'warn'} title={c.ok ? 'All rules hold' : `Broken: ${c.broken.join(', ')}`}>{c.next}</Verdict></>}
          <Next onClick={q.next} />
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 2a. fever calendar ───────────── */
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function YearStrip({ attacks, hue, pick, onPick }: { attacks: Attack[]; hue: number; pick: number; onPick: (i: number) => void }) {
  const of = (d: number) => attacks.findIndex((a) => d >= a.start && d < a.start + a.len); const X = (d: number) => 30 + (d % 30) * 10.9, Y = (d: number) => 16 + Math.floor(d / 30) * 15;
  return (
    <svg viewBox="0 0 360 200" className="h-auto w-full" role="img" aria-label={`Year calendar with ${attacks.length} fevers`}>
      <title>{`Year calendar with ${attacks.length} fevers`}</title>
      <g fontSize={10} fill="currentColor" className="text-muted-foreground">{[1, 10, 20, 30].map((d) => <text key={d} x={30 + (d - 1) * 10.9 + 5} y={10} textAnchor="middle">{d}</text>)}{MONTHS.map((m, i) => <text key={m} x={26} y={26 + i * 15} textAnchor="end">{m}</text>)}</g>
      {Array.from({ length: 360 }, (_, d) => { const i = of(d); return <rect key={d} x={n1(X(d))} y={Y(d)} width={9.6} height={12.5} rx={2.5} fill={i >= 0 ? `hsl(${hue} 80% 52%)` : 'currentColor'} fillOpacity={i >= 0 ? (i === pick ? 1 : 0.72) : 0.09} stroke={i === pick && i >= 0 ? 'currentColor' : 'none'} strokeWidth={1.4} onClick={i >= 0 ? () => onPick(i) : undefined} className={i >= 0 ? 'cursor-pointer' : undefined} />; })}
    </svg>
  );
}
function FeverCalendar() {
  const q = useQuiz<Syn>(1); const [at, setAt] = useState(0); const [ruler, setRuler] = useState(false); const Y = useMemo(() => feverYear(q.seed), [q.seed]); const m = measure(Y.attacks); const i = clamp(at, 0, Math.max(0, Y.attacks.length - 1)); const a = Y.attacks[i]; const D = SYN[Y.syn];
  return (
    <Frame id="fever-calendar" title="One year of fevers: read the rhythm" sub="Each row is a month of 30 days. Step through the fevers, measure them, then name the syndrome." src={['jb-pfapa', 'jb-euro', 'jb-genes', 'jb-mkd', 'jb-cyclic', 'jb-fmfderm']}>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="min-w-0 space-y-2">
          <p className="text-sm"><b>{Y.who}.</b> Between fevers: {Y.well}.</p>
          <YearStrip attacks={Y.attacks} hue={q.guess ? D.hue : 12} pick={i} onPick={setAt} />
          <div className="flex items-center gap-2"><Button variant="outline" onClick={() => setAt(i > 0 ? i - 1 : Y.attacks.length - 1)}>Earlier</Button><Button variant="outline" onClick={() => setAt((i + 1) % Math.max(1, Y.attacks.length))}>Later</Button><span className="text-xs text-muted-foreground">fever {i + 1} of {Y.attacks.length}</span></div>
          {a && <p className="rounded-xl border p-2.5 text-sm" aria-live="polite"><b>{MONTHS[Math.min(11, Math.floor(a.start / 30))]} {(a.start % 30) + 1}:</b> {a.len} {a.len === 1 ? 'day' : 'days'} of fever; {a.sign}.</p>}
        </div>
        <div className="min-w-0 space-y-3">
          <Toggle label="Measure the year for me" on={ruler} onChange={setRuler} hint="Try first with your eyes" />
          {(ruler || q.guess) && <div className="grid grid-cols-3 gap-2"><Stat label="usual length" value={`${round(m.len, 1)} d`} /><Stat label="start to start" value={`${round(m.gap)} d`} /><Stat label="rhythm" value={m.even ? 'even' : 'uneven'} tone={m.even ? GREEN : AMBER} /></div>}
          {(ruler || q.guess) && <p className="text-xs text-muted-foreground">Gaps run from {m.lo} to {m.hi} days.</p>}
          <Guess q={q} ask="Name it" right={Y.syn} options={SYNS.map((s) => ({ v: s.v, l: s.l }))} />
          {q.guess && <><Verdict tone={q.guess === Y.syn ? 'ok' : 'warn'} title={D.l}>{D.why}</Verdict><p className="text-sm"><b>Next:</b> {D.next}</p></>}
          <Next onClick={() => { q.next(); setAt(0); setRuler(false); }} />
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 2b. inflammasome ───────────── */
const DIS: { v: Dis; l: string }[] = [{ v: 'fmf', l: 'FMF' }, { v: 'mkd', l: 'MKD' }, { v: 'caps', l: 'CAPS' }, { v: 'traps', l: 'TRAPS' }, { v: 'none', l: 'Healthy' }];
const ILD: { v: IlDrug; l: string }[] = [{ v: 'none', l: 'No drug' }, { v: 'colch', l: 'Colchicine' }, { v: 'nsaid', l: 'NSAID' }, { v: 'pred', l: 'Prednisone' }, { v: 'anak', l: 'Anakinra' }, { v: 'cana', l: 'Canakinumab' }, { v: 'rilo', l: 'Rilonacept' }];
const DTX: Record<Dis, string> = { fmf: 'MEFV variants loosen the brake on pyrin: small triggers set it off.', mkd: 'A blocked step in making cholesterol leaves pyrin unguarded.', caps: 'NLRP3 is switched on by itself. Cold or nothing at all starts it.', traps: 'The faulty TNF receptor stays folded up inside the cell, stresses it and feeds the same road.', none: 'Both sensors sleep until a germ or a crystal comes.' };
const ITX: Record<IlDrug, string> = { none: 'Nothing blocks the road.', colch: 'Colchicine acts on the cell skeleton and holds pyrin back. That is why it is the drug for FMF and little help in CAPS.', nsaid: 'An NSAID lowers fever and pain at the end of the road. IL-1, CRP and SAA stay high.', pred: 'Steroid turns the whole road down. Fast for PFAPA; in FMF it is not used for attacks.', anak: 'Anakinra sits on the IL-1 receptor for about a day. IL-1 is still made, but no one hears it.', cana: 'An antibody that catches IL-1 beta. One injection every 4 weeks, every 8 in CAPS.', rilo: 'A receptor trap that mops up IL-1. One injection a week in CAPS, from age 12.' };
function Inflammasome() {
  const [d, setD] = useState<Dis>('fmf'); const [x, setX] = useState<IlDrug>('none'); const f = flow(d, x);
  const hot = (v: number) => `hsl(${round(210 - 200 * v)} ${round(30 + 50 * v)}% ${round(62 - 10 * v)}%)`; const pipe = (v: number, D: string, k: string) => <path key={k} d={D} fill="none" stroke={hot(v)} strokeWidth={1.5 + 8 * v} strokeLinecap="round" opacity={0.85} />;
  const Stop = ({ x: a, y: b }: { x: number; y: number }) => <g transform={`translate(${a} ${b})`}><circle r={10} fill={GREEN} /><path d="M-5,0H5" stroke="hsl(0 0% 100%)" strokeWidth={3} /></g>;
  return (
    <Frame id="inflammasome" title="The stuck alarm: where does each drug cut the wire?" sub="Pick a disease to jam a switch, then a drug. Pipe width shows the flow. A teaching model." src={['jb-genes', 'jb-cana', 'jb-anak', 'jb-rilo', 'jb-colch']}>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="min-w-0">
          <svg viewBox="0 0 360 268" className="h-auto w-full" role="img" aria-label="Inflammasome pathway"><title>{`Inflammasome pathway: ${d}, drug ${x}, IL-1 signal ${Math.round(f.seen * 100)} percent`}</title>
            <rect x={6} y={6} width={252} height={212} rx={34} fill="hsl(40 60% 60% / .12)" stroke="hsl(38 50% 50%)" strokeWidth={2.5} /><text x={22} y={208} fontSize={10.5} fill="currentColor">white cell</text>
            {pipe(f.pyrin, 'M64,62Q70,104 116,116', 'p')}{pipe(f.nlrp, 'M132,62V102', 'n')}{pipe(f.tnf, 'M202,62Q196,102 148,114', 't')}{pipe(f.casp, 'M132,138V158', 'c')}{pipe(f.il1, 'M160,174Q230,176 292,150', 'i')}{pipe(f.seen, 'M306,136V98', 's')}
            {([[64, 'pyrin', f.pyrin, 'MEFV'], [132, 'NLRP3', f.nlrp, 'cryopyrin'], [202, 'TNF', f.tnf, 'receptor']] as [number, string, number, string][]).map(([X, l, v, s]) => <g key={l}><circle cx={X} cy={44} r={24} fill={hot(v)} /><text x={X} y={43} textAnchor="middle" fontSize={11} fontWeight={700} fill="hsl(215 40% 12%)">{l}</text><text x={X} y={55} textAnchor="middle" fontSize={9.5} fill="hsl(215 40% 12%)">{s}</text></g>)}
            <g transform="translate(132 120)">{Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * 2 * Math.PI; return <ellipse key={i} cx={n1(14 * Math.cos(a))} cy={n1(14 * Math.sin(a))} rx={9} ry={5} transform={`rotate(${round((a * 180) / Math.PI)} ${n1(14 * Math.cos(a))} ${n1(14 * Math.sin(a))})`} fill={hot(f.casp)} stroke="hsl(215 30% 30%)" strokeWidth={0.8} />; })}<circle r={6} fill="hsl(215 30% 30%)" /></g><text x={166} y={130} fontSize={10.5} fill="currentColor">caspase-1</text>
            <rect x={104} y={160} width={56} height={26} rx={8} fill={hot(f.casp)} /><text x={132} y={177} textAnchor="middle" fontSize={11} fontWeight={700} fill="hsl(215 40% 12%)">IL-1 cut</text>
            {Array.from({ length: Math.round(f.il1 * 14) }, (_, i) => <circle key={i} cx={268 + (i % 5) * 15} cy={148 + Math.floor(i / 5) * 12} r={4} fill={RED} />)}<text x={304} y={200} textAnchor="middle" fontSize={10.5} fill="currentColor">free IL-1</text>
            <path d="M286,92V72h12v14h16V72h12v20Z" fill={hot(f.seen)} stroke="currentColor" strokeOpacity={0.5} /><text x={306} y={64} textAnchor="middle" fontSize={10.5} fill="currentColor">IL-1 receptor</text>
            <g fontSize={10.5} fill="currentColor"><text x={8} y={238}>fever</text><text x={8} y={256}>CRP, SAA</text></g><rect x={66} y={229} width={286} height={10} rx={5} fill="currentColor" fillOpacity={0.1} /><rect x={66} y={229} width={n1(286 * f.fever)} height={10} rx={5} fill={hot(f.fever)} /><rect x={66} y={247} width={286} height={10} rx={5} fill="currentColor" fillOpacity={0.1} /><rect x={66} y={247} width={n1(286 * f.crp)} height={10} rx={5} fill={hot(f.crp)} />
            {x === 'colch' && <Stop x={82} y={96} />}{x === 'pred' && <Stop x={132} y={148} />}{x === 'nsaid' && <Stop x={340} y={222} />}{x === 'anak' && <Stop x={306} y={82} />}{(x === 'cana' || x === 'rilo') && <Stop x={246} y={168} />}
          </svg>
        </div>
        <div className="min-w-0 space-y-3">
          <Segmented label="Which switch is stuck?" value={d} onChange={setD} options={DIS} /><p className="text-sm">{DTX[d]}</p>
          <div><div className="mb-1 text-sm font-medium">Drug</div><div className="flex flex-wrap gap-1.5">{ILD.map((o) => <Chip key={o.v} on={x === o.v} onClick={() => setX(o.v)}>{o.l}</Chip>)}</div></div>
          <Verdict tone={d === 'none' ? 'info' : f.crp < 0.25 ? 'ok' : f.crp < 0.6 ? 'warn' : 'stop'} title={d === 'none' ? 'A quiet cell' : f.crp < 0.25 ? 'The signal is cut' : f.crp < 0.6 ? 'Partly cut' : 'The liver still makes SAA'}>{ITX[x]}</Verdict>
          <p className="text-xs text-muted-foreground">PFAPA has no single gene. It uses the same IL-1 road, which is why one steroid dose stops it.</p>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 2c. a year on colchicine ───────────── */
function FmfYear() {
  const [p, setP] = useState<FmfIn>({ age: 9, dose: 0.9, missed: 0.3, il1: false, seed: 4 }); const [mix, setMix] = useState(false); const [seen, setSeen] = useState(true);
  const R = colchRange(p.age) ?? [0.3, 1.8]; const top = Math.max(0, mix ? Math.min(0.6, R[1]) : R[1]); const dose = clamp(p.dose, 0, 2.4); const Y = useMemo(() => fmfYear({ ...p, dose }), [p, dose]); const set = (q: Partial<FmfIn>) => setP({ ...p, ...q });
  const over = dose > top + 0.001, under = dose > 0 && dose < R[0] - 0.001; const bad = Y.saa >= 10 || Y.n >= 12; const res = !over && dose >= R[1] - 0.001 && p.missed <= 0.1 && (Y.n >= 12 || Y.saa >= 10) && !p.il1;
  const tone = over ? 'stop' : Y.saa < 10 && Y.n <= 4 ? 'ok' : 'warn';
  const title = over ? 'Above the label maximum' : res ? 'True resistance' : Y.saa < 10 && Y.n <= 4 ? 'Attacks rare, well days quiet' : p.missed >= 0.2 ? 'Start with the missed doses' : 'Room to go up';
  return (
    <Frame id="fmf-year" title="A year with FMF: dose, missed doses, attacks, SAA" sub="Set the plan and read the year. Red spikes are attacks; the line between them is what the kidney sees. A model scaled to the published remission rates." src={['jb-colch', 'jb-fmf24', 'jb-fmfderm', 'jb-saa']}>
      <Presets items={[{ l: 'Untreated, 5 years', v: { age: 5, dose: 0, missed: 0, il1: false, seed: 2 } }, { l: 'Forgets every third', v: { age: 14, dose: 1.5, missed: 0.35, il1: false, seed: 5 } }, { l: 'Well controlled', v: { age: 11, dose: 1.8, missed: 0.05, il1: false, seed: 6 } }, { l: 'With IL-1 blocker', v: { age: 16, dose: 1.2, missed: 0.1, il1: true, seed: 7 } }]} onPick={(v) => { setP(v); setMix(false); }} />
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="min-w-0 space-y-2">
          <Trend title={`SAA over one year with ${Y.n} attacks`} x={[0, 12]} y={[0, 400]} xTicks={[0, 2, 4, 6, 8, 10, 12]} yTicks={[0, 100, 200, 300, 400]} xLabel="months" yLabel="SAA, mg/L" series={[{ name: 'SAA', pts: Y.pts, hue: 350 }]} band={{ lo: 0, hi: 10 }} />
          <div className="grid grid-cols-3 gap-2"><Stat label="attacks this year" value={Y.n} tone={Y.n >= 12 ? RED : Y.n > 4 ? AMBER : GREEN} /><Stat label="SAA on a well day" value={Y.saa} tone={Y.saa >= 10 ? RED : GREEN} /><Stat label="dose that arrives" value={`${Y.eff} mg`} /></div>
          <Verdict tone={tone} title={title}>{over ? (mix ? 'With clarithromycin, an azole or another strong blocker the label allows at most 0.6 mg a day. Choose another drug for the infection.' : `The US label stops at ${R[1]} mg a day at this age. Too much colchicine is dangerous: do not go past it.`) : res ? 'Highest dose, taken, and still active: add an IL-1 blocker and keep the colchicine.' : Y.saa < 10 && Y.n <= 4 ? 'Keep the dose for life. See the child every 6 months; check blood count, liver, CK, urine protein and SAA.' : p.missed >= 0.2 ? `${Math.round(p.missed * 100)}% of doses never arrive. Ask why: loose stools, taste, shame, a busy morning. Split the dose, set an alarm.` : bad ? 'Go up by 0.3 mg a day and measure SAA again on a well day.' : 'Attacks are fewer. One more step of 0.3 mg a day may end them.'}{under ? ` Below the usual label range (from ${R[0]} mg).` : ''}</Verdict>
        </div>
        <div className="min-w-0 space-y-3">
          <Slider label="Age" value={p.age} min={4} max={40} unit=" years" onChange={(age) => set({ age })} hint={`US label: ${R[0]} to ${R[1]} mg a day. European start: ${colchStart(p.age)} mg a day.`} />
          <Slider label="Colchicine a day" value={dose} min={0} max={2.4} step={0.3} unit=" mg" onChange={(v) => set({ dose: round(v, 1) })} accent={over ? RED : undefined} />
          <Slider label="Doses missed" value={Math.round(p.missed * 100)} min={0} max={100} step={5} unit="%" onChange={(v) => set({ missed: v / 100 })} />
          <Toggle label="IL-1 blocker added" on={p.il1} onChange={(il1) => set({ il1 })} hint="Canakinumab: no attacks at week 16 in 61 vs 6 of 100 on placebo" />
          <Toggle label="Clarithromycin prescribed for a cough" on={mix} onChange={setMix} />
          <div className="flex flex-wrap gap-2"><Button variant="outline" onClick={() => set({ seed: p.seed + 1 })}><Shuffle className="h-4 w-4" /> Another year</Button><Button variant="outline" onClick={() => setSeen(!seen)}>{seen ? 'Hide' : 'Show'} the rule for resistance</Button></div>
          {seen && <p className="rounded-xl border p-3 text-sm">Resistance (2024): one attack or more a month over 3 months, or raised markers between attacks, on the highest dose the child tolerates and takes.</p>}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 2d. amyloid ───────────── */
function Glomerulus({ v }: { v: number }) {
  const loops = Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * 2 * Math.PI; return { x: 90 + 34 * Math.cos(a), y: 78 + 34 * Math.sin(a) }; }); const spots = Array.from({ length: 48 }, (_, i) => { const a = i * 2.4, r = 8 + 46 * Math.sqrt(((i * 37) % 48) / 48); return { x: 90 + r * Math.cos(a), y: 78 + r * Math.sin(a), r: 4 + ((i * 7) % 5) }; });
  return (
    <svg viewBox="0 0 180 168" className="h-auto w-full" role="img" aria-label="Kidney filter with amyloid"><title>{`Kidney filter, amyloid load ${Math.round(v)} of 100`}</title>
      <circle cx={90} cy={78} r={70} fill="hsl(350 40% 70% / .18)" stroke="hsl(350 40% 50%)" strokeWidth={2.5} />
      {loops.map((l, i) => <circle key={i} cx={n1(l.x)} cy={n1(l.y)} r={17} fill="hsl(350 60% 62% / .35)" stroke="hsl(350 60% 50%)" strokeWidth={2.5} />)}<circle cx={90} cy={78} r={15} fill="hsl(350 60% 62% / .35)" stroke="hsl(350 60% 50%)" strokeWidth={2.5} />
      <g fill="hsl(28 90% 52%)" fillOpacity={0.85}>{spots.slice(0, Math.round((48 * v) / 100)).map((s, i) => <circle key={i} cx={n1(s.x)} cy={n1(s.y)} r={s.r} />)}</g>
      <text x={90} y={163} textAnchor="middle" fontSize={10.5} fill="currentColor">orange: amyloid</text>
    </svg>
  );
}
function AmyloidRisk() {
  const [a, setA] = useState(90); const [b, setB] = useState(5); const [sw, setSw] = useState(12); const [t, setT] = useState(20);
  const line = (x: number, y: number, s: number) => Array.from({ length: 41 }, (_, i) => [i, round(amyloid(x, y, s, i), 1)] as [number, number]); const v = amyloid(a, b, sw, t); const K = kidneyOf(v); const now = t < sw ? a : b;
  return (
    <Frame id="amyloid-risk" title="Forty years of SAA, seen from the kidney" sub="Set SAA on well days before and after good control. The curve is a teaching model; the risk figures come from 374 patients." src={['jb-saa', 'jb-fmf24']}>
      <Presets items={[{ l: 'Controlled early', v: [90, 5, 5] }, { l: 'Controlled late', v: [90, 5, 20] }, { l: '"Fewer attacks" only', v: [90, 40, 10] }, { l: 'Never', v: [90, 90, 40] }]} onPick={([x, y, s]) => { setA(x); setB(y); setSw(s); }} />
      <div className="grid gap-4 lg:grid-cols-[1fr_180px]">
        <div className="min-w-0 space-y-2">
          <Trend title="Amyloid load over 40 years" x={[0, 40]} y={[0, 100]} xTicks={[0, 10, 20, 30, 40]} yTicks={[0, 25, 50, 75, 100]} xLabel="years of disease" yLabel="amyloid load (model)" now={t} marks={sw < 40 ? [{ t: sw, label: 'control begins', hue: 150 }] : []} series={[{ name: 'never controlled', pts: line(a, a, 40), hue: 24, dash: true, faint: true }, { name: 'your plan', pts: line(a, b, sw), hue: 262 }]} />
          <Key items={[{ label: 'your plan', hue: 262 }, { label: 'never controlled', hue: 24, dash: true }]} />
        </div>
        <div className="mx-auto w-full max-w-[180px]"><Glomerulus v={v} /></div>
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2"><Slider label="SAA on well days, before" value={a} min={2} max={250} unit=" mg/L" onChange={setA} /><Slider label="SAA on well days, after" value={b} min={2} max={250} unit=" mg/L" onChange={setB} /><Slider label="Good control from" value={sw} min={0} max={40} unit=" years" onChange={setSw} /><Slider label="Look at" value={t} min={0} max={40} unit=" years" onChange={setT} /></div>
      <div className="mt-3 grid grid-cols-3 gap-2"><Stat label="kidney function left" value={`${Math.round(K)}%`} tone={K < 40 ? RED : K < 80 ? AMBER : GREEN} /><Stat label="SAA at that time" value={`${now} mg/L`} /><Stat label="risk of death vs SAA under 4" value={`${saaRisk(now)} x`} tone={saaRisk(now) > 6 ? RED : undefined} /></div>
      <div className="mt-3"><Verdict tone={now < 10 ? 'ok' : v > 35 ? 'stop' : 'warn'} title={now < 10 ? 'Under 10: deposits can shrink' : v > 35 ? 'Protein in the urine is likely by now' : 'Silent years: nothing hurts, the load grows'}>{now < 10 ? 'In the cohort 60 of 100 people with a median SAA under 10 mg/L lost amyloid.' : 'Inflammation had lasted a median of 17 years before amyloid was found. Check urine protein at each visit and treat until SAA is normal.'} {now >= 9 && now < 155 ? 'The risk figure is drawn between two published points (3.9 at SAA 4 to 9, and 17.7 at 155 or more).' : ''}</Verdict></div>
    </Frame>
  );
}

/* ───────────── 3a. skeleton ───────────── */
const BX: { id: string; d: string }[] = (() => {
  const two = (id: string, f: (m: (x: number) => number) => string) => [{ id: `${id}-r`, d: f((x) => 130 - x) }, { id: `${id}-l`, d: f((x) => 130 + x) }]; const box = (m: (x: number) => number, x0: number, y0: number, x1: number, y1: number, w0: number, w1: number) => `M${m(x0 - w0)},${y0}L${m(x0 + w0)},${y0}L${m(x1 + w1)},${y1}L${m(x1 - w1)},${y1}Z`;
  return [
    { id: 'skull', d: 'M108,30Q108,8 130,8Q152,8 152,30Q152,42 145,46H115Q108,42 108,30Z' }, { id: 'jaw', d: 'M115,49H145Q144,63 130,65Q116,63 115,49Z' }, { id: 'stern', d: 'M125,90H135L134,136L130,142L126,136Z' }, { id: 'spine', d: 'M125,67H135V86H125ZM126,144H134V192H126Z' },
    ...two('clav', (m) => `M${m(6)},86Q${m(24)},78 ${m(46)},83L${m(46)},89Q${m(24)},85 ${m(6)},93Z`), ...two('hum', (m) => box(m, 50, 92, 62, 152, 6, 5)), ...two('hand', (m) => box(m, 78, 214, 84, 240, 7, 9)), ...two('pelv', (m) => `M${m(6)},188Q${m(20)},176 ${m(38)},182Q${m(42)},198 ${m(28)},210Q${m(18)},224 ${m(3)},220L${m(3)},212Q${m(10)},204 ${m(6)},188Z`),
    ...two('femu', (m) => box(m, 32, 212, 28, 246, 7, 5)), ...two('femd', (m) => box(m, 28, 248, 23, 286, 5, 8)), ...two('tibp', (m) => box(m, 23, 292, 22, 326, 8, 5)), ...two('tibd', (m) => box(m, 22, 328, 21, 364, 5, 6)), ...two('foot', (m) => `M${m(16)},368L${m(28)},368L${m(40)},382L${m(14)},382Z`),
  ];
})();
function Skeleton({ sites, onPick, title }: { sites: string[]; onPick?: (id: string) => void; title: string }) {
  return (
    <svg viewBox="0 0 260 404" className="mx-auto h-auto w-full max-w-[300px]" role="group" aria-label={title}><title>{title}</title>
      <g fill="none" stroke="currentColor" strokeOpacity={0.3} strokeWidth={3}>{[98, 108, 118, 128].map((y, i) => <g key={y}><path d={`M124,${y}Q${98 - i * 2},${y - 6} ${100 - i * 2},${y + 10}`} /><path d={`M136,${y}Q${162 + i * 2},${y - 6} ${160 + i * 2},${y + 10}`} /></g>)}<path d="M68,154L54,210M192,154L206,210" strokeWidth={7} /><path d="M118,96V140M142,96V140" strokeWidth={0} /></g>
      {BX.map((b) => { const on = sites.includes(b.id); const nm = `${BONE[boneBase(b.id)].name}${b.id.endsWith('-r') ? ', right' : b.id.endsWith('-l') ? ', left' : ''}`; return <path key={b.id} d={b.d} fill={on ? RED : 'hsl(42 30% 72%)'} fillOpacity={on ? 0.95 : 0.55} stroke={on ? 'hsl(350 80% 35%)' : 'currentColor'} strokeOpacity={on ? 1 : 0.5} strokeWidth={on ? 2 : 1} strokeLinejoin="round" {...(onPick ? { role: 'button', tabIndex: 0, 'aria-label': nm, 'aria-pressed': on, className: 'cursor-pointer outline-none focus-visible:stroke-[3]', onClick: () => onPick(b.id), onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick(b.id); } } } : {})} />; })}
      <g fontSize={11} fill="currentColor" className="text-muted-foreground"><text x={4} y={14}>right</text><text x={256} y={14} textAnchor="end">left</text></g>
    </svg>
  );
}
const CNO0: CnoIn = { sites: ['clav-r', 'tibd-r', 'tibd-l'], whole: true, onset: 9, biopsy: 'none', mate: 'none', hb: 12.4, fever: false, esr: 24, crp: 9, plt: 310, ldh: false };
function BoneMap() {
  const [p, setP] = useState<CnoIn>(CNO0); const [last, setLast] = useState('clav'); const S = cnoScore(p); const set = (q: Partial<CnoIn>) => setP({ ...p, ...q }); const B = BONE[last] ?? BONE.clav;
  return (
    <Frame id="bone-map" title="Mark the bones, watch the points" sub="Tap bones with lesions on imaging. The 2025 score counts site, pattern, age, blood and tissue: 55 of 100 or more fits CNO." src={['jb-cno25', 'jb-prag', 'jb-colo']}>
      <Presets items={[{ l: 'Collarbone and shins', v: CNO0 }, { l: 'One thigh, feverish', v: { ...CNO0, sites: ['femd-l'], whole: false, fever: true, esr: 72, crp: 64, hb: 10.8 } }, { l: 'Jaw, with Crohn disease', v: { ...CNO0, sites: ['jaw'], mate: 'ibd' as const, onset: 12 } }, { l: 'Many bones, platelets 70', v: { ...CNO0, sites: ['tibp-r', 'tibp-l', 'femd-r', 'femd-l', 'spine'], plt: 70, hb: 8.2, ldh: true, onset: 5 } }]} onPick={setP} />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0"><Skeleton sites={p.sites} title="Skeleton from the front; tap a bone to mark a lesion" onPick={(id) => { setLast(boneBase(id)); set({ sites: p.sites.includes(id) ? p.sites.filter((x) => x !== id) : [...p.sites, id] }); }} /><div className="mt-1 rounded-xl border p-2.5 text-sm" aria-live="polite"><b>{B.name}</b> <span className="text-muted-foreground">({B.share})</span>. {B.note}</div></div>
        <div className="min-w-0 space-y-3">
          <svg viewBox="0 0 360 52" className="h-auto w-full" role="img" aria-label={`${S.sum} of 100 points`}><title>{`${S.sum} of 100 points, 55 needed`}</title><rect x={6} y={20} width={348} height={16} rx={8} fill="currentColor" fillOpacity={0.1} /><rect x={6} y={20} width={n1(3.48 * S.sum)} height={16} rx={8} fill={S.met ? GREEN : AMBER} /><line x1={6 + 3.48 * 55} x2={6 + 3.48 * 55} y1={14} y2={42} stroke="currentColor" strokeWidth={2} /><text x={6 + 3.48 * 55} y={11} textAnchor="middle" fontSize={10.5} fill="currentColor">55 needed</text><text x={n1(clamp(6 + 3.48 * S.sum, 16, 340))} y={50} textAnchor="middle" fontSize={12} fontWeight={700} fill="currentColor">{S.sum}</text></svg>
          <Verdict tone={S.stop ? 'stop' : S.met ? 'ok' : 'warn'} title={!p.sites.length ? 'No lesion, no score' : S.stop ? 'Excluded: marrow or tumor first' : S.met ? 'Fits CNO' : 'Not enough: image the rest or biopsy'}>{!p.sites.length ? 'The rule starts with at least 6 weeks of bone pain before age 18 and a lesion on imaging.' : S.stop ? 'Platelets under 100,000 or an LDH that suggests a tumor stop the count, whatever the sum.' : S.met ? 'In the test group 82 of 100 children with CNO passed, and 98 of 100 without it did not. Infection and tumor must still be excluded.' : 'A whole-body MRI may find silent lesions. One site, an odd site or a sick child needs tissue.'}</Verdict>
          <div className="flex flex-wrap gap-1 text-xs">{S.parts.map(([l, v]) => <span key={l} className={cn('rounded-full border px-2 py-0.5', v > 0 ? 'border-emerald-500/60 bg-emerald-500/10' : 'text-muted-foreground')}>{l}: <b>{p.sites.length ? v : 0}</b></span>)}</div>
          <Slider label="Age at first pain" value={p.onset} min={1} max={17} unit=" years" onChange={(onset) => set({ onset })} />
          <div className="grid gap-3 sm:grid-cols-2"><Slider label="ESR" value={p.esr} min={2} max={120} unit=" mm/h" onChange={(esr) => set({ esr })} /><Slider label="CRP" value={p.crp} min={1} max={150} unit=" mg/L" onChange={(crp) => set({ crp })} /><Slider label="Hemoglobin" value={p.hb} min={6} max={15} step={0.2} unit=" g/dL" onChange={(hb) => set({ hb: round(hb, 1) })} /><Slider label="Platelets" value={p.plt} min={20} max={600} step={10} unit=" x10³" onChange={(plt) => set({ plt })} /></div>
          <div className="grid gap-2 sm:grid-cols-2"><Toggle label="Fever" on={p.fever} onChange={(fever) => set({ fever })} /><Toggle label="LDH suggests tumor" on={p.ldh} onChange={(ldh) => set({ ldh })} /></div>
          <Toggle label="Whole-body scan done" on={p.whole} onChange={(whole) => set({ whole })} />
          <Segmented label="Biopsy" value={p.biopsy} onChange={(biopsy) => set({ biopsy })} options={[{ v: 'none', l: 'Not done' }, { v: 'inflam', l: 'Inflamed' }, { v: 'scar', l: 'Scar' }, { v: 'both', l: 'Both' }, { v: 'neither', l: 'Neither' }]} />
          <Segmented label="Companion disease" value={p.mate} onChange={(mate) => set({ mate })} options={[{ v: 'none', l: 'None' }, { v: 'ibd', l: 'Bowel' }, { v: 'skin', l: 'Skin' }, { v: 'axial', l: 'Spine arthritis' }]} />
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 3b. CNO or tumor ───────────── */
const CNOA: { v: CnoAns; l: string }[] = [{ v: 'treat', l: 'Treat as CNO, no biopsy' }, { v: 'biopsy', l: 'Biopsy and culture first' }, { v: 'marrow', l: 'Smear and marrow test first' }];
function CnoOrTumor() {
  const q = useQuiz<CnoAns>(1); const c = useMemo(() => cnoCase(q.seed), [q.seed]); const S = cnoScore(c);
  return (
    <Frame id="cno-or-tumor" title="Treat, biopsy, or look at the marrow?" sub="A new child each time: bones, blood and film. Choose the next step." src={['jb-cno25', 'jb-carra', 'jb-limp']}>
      <div className="grid gap-4 md:grid-cols-[220px_1fr]">
        <Skeleton sites={c.sites} title={`Skeleton with lesions: ${c.sites.map((s) => BONE[boneBase(s)].name).join(', ')}`} />
        <div className="min-w-0 space-y-3">
          <p className="rounded-xl border p-3 text-sm"><b>{c.who}.</b> {c.fever ? 'Fever 38.6 °C (101.5 °F).' : 'No fever.'} {c.mate === 'skin' ? 'Pustules on both palms.' : c.mate === 'ibd' ? 'Crohn disease since last year.' : ''}</p>
          <Rows rows={[['Imaging', `${c.film}${c.whole ? '' : ' (this site only)'}`], ['Hemoglobin', `${c.hb} g/dL`], ['Platelets', `${c.plt},000`], ['ESR, CRP', `${c.esr} mm/h, ${c.crp} mg/L`], ['LDH', c.ldh ? 'over twice normal' : 'normal']]} />
          <Guess q={q} ask="Next step?" right={c.right} options={CNOA} />
          {q.guess && <><Verdict tone={q.guess === c.right ? 'ok' : 'stop'} title={c.dx}>{c.why}</Verdict><p className="text-sm text-muted-foreground">2025 points: {S.sum}{S.stop ? ', but excluded by platelets or LDH' : ''}. {c.right !== 'treat' && S.met ? 'The sum alone would have fooled you: the film and the story decide.' : ''}</p></>}
          <Next onClick={q.next} />
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 3c. treatment ladder ───────────── */
type Rung = 'mtx' | 'tnf' | 'pam';
function Vertebrae({ loss }: { loss: number }) {
  const h = [30, 30 * (1 - loss), 30, 30]; let y = 10; return (
    <svg viewBox="0 0 120 176" className="mx-auto h-auto w-full max-w-[130px]" role="img" aria-label="Four vertebrae from the side"><title>{`Four vertebrae; the second has lost ${Math.round(loss * 100)} percent of its height`}</title>
      {h.map((v, i) => { const y0 = y; y += v + 10; return <g key={i}><path d={`M34,${n1(y0)}Q60,${n1(y0 + 3)} 86,${n1(y0)}L84,${n1(y0 + v)}Q60,${n1(y0 + v - 3)} 36,${n1(y0 + v)}Z`} fill={i === 1 ? 'hsl(350 60% 62%)' : 'hsl(42 40% 76%)'} stroke="hsl(38 30% 42%)" strokeWidth={1.5} />{i < 3 && <rect x={36} y={n1(y0 + v + 1.5)} width={48} height={7} rx={3} fill="hsl(204 50% 70%)" />}</g>; })}
      <text x={60} y={172} textAnchor="middle" fontSize={11} fill="currentColor">{Math.round(loss * 100)}% lost</text>
    </svg>
  );
}
function CnoLadder() {
  const [kg, setKg] = useState(32); const [cm, setCm] = useState(138); const [spine, setSpine] = useState(false); const [rung, setRung] = useState<Rung>('tnf'); const [m, setM] = useState(6); const [step, setStep] = useState(false); const D = cnoDoses(kg, cm); const on2 = step || spine;
  const P2 = { mtx: 91, tnf: 91, pam: 67 }[rung]; const first = spine ? 0 : 57; const second = Math.round(((100 - first) * P2) / 100); const course = (x: number) => (on2 ? (x < 1 ? 5 - 0.3 * x : 4.7 * Math.pow(0.5, (x - 1) / (rung === 'pam' ? 4 : 6))) : 5 * Math.pow(2.25 / 5, x / 12)); const loss = spine ? (step ? 0.1 : 0.1 + 0.022 * m) : 0;
  return (
    <Frame id="cno-ladder" title="The CNO ladder: dose, response, next step" sub="Shares come from patient records, not trials: 70 children in Boston, and 22 with jaw disease for pamidronate." src={['jb-carra', 'jb-borz', 'jb-jaw', 'jb-wurz', 'jb-colo']}>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <div className="grid gap-3 sm:grid-cols-2"><Slider label="Weight" value={kg} min={10} max={90} unit=" kg" onChange={setKg} /><Slider label="Height" value={cm} min={80} max={190} unit=" cm" onChange={setCm} /></div>
          <Toggle label="Active lesion in the spine" on={spine} onChange={(v) => { setSpine(v); setStep(false); }} hint="Start at step 2 at once" />
          <ol className="space-y-2 text-sm">
            <li className={cn('rounded-xl border p-3', !on2 && 'border-primary bg-primary/5')}><b>Step 1, NSAID, 4 weeks, every day.</b> Naproxen about {D.naproxen} mg twice a day (15 mg/kg a day).</li>
            <li className={cn('rounded-xl border p-3', on2 && 'border-primary bg-primary/5')}><b>Step 2, for a year.</b> <div className="my-2"><Segmented value={rung} onChange={setRung} options={[{ v: 'mtx', l: 'Methotrexate' }, { v: 'tnf', l: 'TNF blocker' }, { v: 'pam', l: 'Pamidronate' }]} /></div>
              {rung === 'mtx' ? `${D.mtx} mg once a WEEK (15 mg/m², maximum 25; surface ${round(bsa(kg, cm), 2)} m²), with folic acid. Or sulfasalazine, up to ${D.ssz.toLocaleString('en-US')} mg a day (50 mg/kg); check the product maximum.` : rung === 'tnf' ? `Adalimumab ${D.ada} mg under the skin every 2 weeks. Screen for tuberculosis and hepatitis B. Watch for new psoriasis.` : `${D.pam} mg into a vein once a month (1 mg/kg, maximum 60 mg), at most ${D.pamYear} mg a year. Calcium, vitamin D, kidney and teeth first.`}</li>
          </ol>
          <Button variant="soft" onClick={() => setStep(!step)}>{spine ? (step ? 'Hold step 2' : 'Start step 2') : step ? 'Back to step 1' : 'Not better at 4 weeks: step up'}</Button>
        </div>
        <div className="min-w-0 space-y-3">
          <Crowd n={100} title={`Response among 100 children`} groups={[...(first ? [{ count: first, label: 'better on an NSAID', hue: 150 }] : []), { count: second, label: 'better on step 2', hue: 212 }]} />
          <div className={cn('grid gap-3', spine && 'sm:grid-cols-[1fr_120px]')}><div className="min-w-0"><Trend title="Lesions on whole-body MRI over a year" x={[0, 12]} y={[0, 6]} xTicks={[0, 3, 6, 9, 12]} yTicks={[0, 2, 4, 6]} xLabel="months" yLabel="lesions on MRI (model)" now={m} series={[{ name: 'lesions', pts: Array.from({ length: 25 }, (_, i) => [i / 2, round(course(i / 2), 2)]), hue: 350 }]} marks={[{ t: 6, label: 'MRI', hue: 262 }, { t: 12, label: 'MRI', hue: 262 }]} /></div>{spine && <Vertebrae loss={loss} />}</div>
          <Slider label="Month" value={m} min={0} max={12} unit=" months" onChange={setM} />
          <Verdict tone={spine && !step ? 'stop' : 'info'} title={spine ? (step ? 'Spine covered' : 'The vertebra is losing height') : on2 ? 'Judge at 3 months, scan at 6 and 12' : 'Most start here'}>{spine ? (step ? 'Pain is a poor guide. Repeat the spine MRI at 6 and 12 months even if the child feels well.' : '13 of 100 Colorado children had lost vertebral height. Start step 2 now.') : 'In Würzburg lesions fell from 5.0 to 2.25 in a year. Half of the children who did well on an NSAID had relapsed by 2 years in Dresden: keep the phone number handy.'}</Verdict>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 4a. Jones board ───────────── */
const J0: JonesIn = { high: true, again: false, strep: true, joints: 'arth1', card: 'none', chorea: false, ring: false, nodule: false, temp: 38.2, esr: 48, crp: 2.1, pr: false };
const JT: { v: Joints; l: string }[] = [{ v: 'none', l: 'Quiet' }, { v: 'pain1', l: 'Pain in one' }, { v: 'painN', l: 'Pain in several' }, { v: 'arth1', l: 'One swollen' }, { v: 'arthN', l: 'Several swollen' }];
function Slots({ label, got, need, hue, y }: { label: string; got: string[]; need: number; hue: number; y: number }) {
  const n = Math.max(need, got.length, 2); const w = Math.min(112, 264 / n); return <g><text x={4} y={y + 22} fontSize={12} fontWeight={700} fill="currentColor">{label}</text>{Array.from({ length: n }, (_, i) => <g key={i}><rect x={66 + i * (w + 4)} y={y} width={w} height={36} rx={9} fill={got[i] ? `hsl(${hue} 70% 50% / .28)` : 'none'} stroke={got[i] ? `hsl(${hue} 70% 45%)` : 'currentColor'} strokeOpacity={got[i] ? 1 : 0.35} strokeDasharray={got[i] ? undefined : '4 3'} strokeWidth={1.6} />{got[i] && (() => { const s = got[i]; const words = s.split(' '); const k = Math.ceil(words.length / 2); const two = s.length > 11; return <text x={66 + i * (w + 4) + w / 2} y={y + (two ? 15 : 22)} textAnchor="middle" fontSize={n > 3 ? 9.5 : 10.5} fill="currentColor"><tspan>{two ? words.slice(0, k).join(' ') : s}</tspan>{two && <tspan x={66 + i * (w + 4) + w / 2} dy={12}>{words.slice(k).join(' ')}</tspan>}</text>; })()}</g>)}</g>;
}
function JonesBoard() {
  const [p, setP] = useState<JonesIn>(J0); const set = (q: Partial<JonesIn>) => setP({ ...p, ...q }); const r = jones(p), o = jones({ ...p, high: !p.high });
  const why = r.met ? (r.major.length >= 2 ? 'Two major signs' : r.major.length === 1 ? 'One major and at least two minor' : 'A second attack with three minor signs, after other causes are ruled out') : !r.rule ? (r.major.length === 1 ? `One major, ${r.minor.length} minor: ${2 - r.minor.length} more minor, or a second major` : 'No major sign') : 'The signs fit, but there is no proof of strep yet: throat test, ASO, anti-DNase B';
  return (
    <Frame id="jones-board" title="Jones 2015: the same child, two settings" sub="Switch the setting and watch signs move between major and minor." src={['jb-jones', 'jb-jonesfev']}>
      <Presets items={[{ l: 'One knee, from Haiti', v: J0 }, { l: 'Same knee, low-risk suburb', v: { ...J0, high: false } }, { l: 'Chorea alone', v: { ...J0, joints: 'none' as const, temp: 36.8, esr: 8, crp: 0.3, chorea: true, strep: false } }, { l: 'Silent leak on echo', v: { ...J0, high: false, joints: 'arthN' as const, card: 'echo' as const, temp: 38.7, esr: 92, crp: 8, pr: true } }]} onPick={setP} />
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <Segmented label="Where does the child live, or come from?" value={p.high ? 'hi' : 'lo'} onChange={(v) => set({ high: v === 'hi' })} options={[{ v: 'lo', l: 'Low risk' }, { v: 'hi', l: 'Moderate or high risk' }]} />
          <p className="text-xs text-muted-foreground">Low: under 2 cases per 100,000 school-age children a year, or valve disease in 1 per 1,000 or fewer.</p>
          <Segmented label="Joints" value={p.joints} onChange={(joints) => set({ joints })} options={JT} />
          <Segmented label="Heart valves" value={p.card} onChange={(card) => set({ card })} options={[{ v: 'none', l: 'Normal' }, { v: 'echo', l: 'Leak on echo only' }, { v: 'murmur', l: 'Murmur and leak' }]} />
          <div className="flex flex-wrap gap-1.5"><Chip on={p.chorea} onClick={() => set({ chorea: !p.chorea })}>Chorea</Chip><Chip on={p.ring} onClick={() => set({ ring: !p.ring })}>Ring rash</Chip><Chip on={p.nodule} onClick={() => set({ nodule: !p.nodule })}>Nodules</Chip><Chip on={p.pr} onClick={() => set({ pr: !p.pr })}>Long PR interval</Chip><Chip on={p.strep} onClick={() => set({ strep: !p.strep })}>Proof of strep</Chip><Chip on={p.again} onClick={() => set({ again: !p.again })}>Had it before</Chip></div>
          <Slider label="Temperature" value={p.temp} min={36} max={41} step={0.1} unit=" °C" onChange={(temp) => set({ temp: round(temp, 1) })} hint={`${round(p.temp * 1.8 + 32, 1)} °F. Counts from ${p.high ? '38.0' : '38.5'} °C here.`} />
          <div className="grid gap-3 sm:grid-cols-2"><Slider label="ESR" value={p.esr} min={2} max={130} unit=" mm/h" onChange={(esr) => set({ esr })} hint={`Counts from ${p.high ? 30 : 60}`} /><Slider label="CRP" value={p.crp} min={0.1} max={20} step={0.1} unit=" mg/dL" onChange={(crp) => set({ crp: round(crp, 1) })} hint="Counts above 3.0" /></div>
        </div>
        <div className="min-w-0 space-y-3">
          <svg viewBox="0 0 360 100" className="h-auto w-full" role="img" aria-label={`${r.major.length} major and ${r.minor.length} minor signs`}><title>{`${r.major.length} major and ${r.minor.length} minor signs`}</title><Slots label="Major" got={r.major} need={2} hue={350} y={6} /><Slots label="Minor" got={r.minor} need={p.again ? 3 : 2} hue={212} y={54} /></svg>
          <Verdict tone={r.met ? 'stop' : r.major.length ? 'warn' : 'info'} title={r.met ? 'The rule is met: acute rheumatic fever' : 'The rule is not met'}>{why}.{p.chorea && !p.strep ? ' Chorea may stand without proof of strep.' : ''}</Verdict>
          <div className="rounded-xl border p-3 text-sm"><b>The same child at {p.high ? 'low' : 'moderate or high'} risk:</b> {o.met ? 'met' : 'not met'} ({o.major.length} major, {o.minor.length} minor).{r.met !== o.met ? ' The setting decides this diagnosis. Ask where the child grew up.' : ''}</div>
          {(p.pr && p.card !== 'none') && <p className="text-sm text-muted-foreground">The long PR interval does not count beside carditis.</p>}
          <p className="text-sm"><b>Next:</b> {p.card === 'none' ? 'echo for every suspected case, repeated if the first is normal and doubt remains; ' : 'cardiology; '}{p.joints === 'arth1' ? <>tap the single joint first (<Go id="hot-joint">hot joint</Go>); </> : null}hold NSAIDs until you have looked; clear the strep.</p>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 4b. strep clock ───────────── */
function StrepClock() {
  const [w, setW] = useState(3); const c = useClock({ rate: 3, max: 30 }); const t = c.running || c.t > 0 ? round(c.t, 1) : w; const a = asoAt(t), d = dnaseAt(t); const ln = (f: (x: number) => number) => Array.from({ length: 61 }, (_, i) => [i / 2, round(f(i / 2), 2)] as [number, number]); const on = WINDOWS.filter((x) => t >= x.a && t <= x.b); const X = (v: number) => 8 + (v / 30) * 344;
  return (
    <Frame id="strep-clock" title="Thirty weeks after a sore throat" sub="Move the week the child comes to you. Which test is still positive, and what can show up now? Curves are a model set to the published timing." src={['jb-aso', 'jb-dnase', 'jb-arfmsd', 'jb-psra', 'jb-chorea']}>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="min-w-0 space-y-2">
          <Trend title="ASO and anti-DNase B after a strep throat" x={[0, 30]} y={[0, 4]} xTicks={[0, 5, 10, 15, 20, 25, 30]} yTicks={[0, 1, 2, 3, 4]} xLabel="weeks after the sore throat" yLabel="times the upper limit" now={t} band={{ lo: 0, hi: 1, label: 'normal' }} series={[{ name: 'ASO', pts: ln(asoAt), hue: 24 }, { name: 'anti-DNase B', pts: ln(dnaseAt), hue: 262 }]} />
          <Key items={[{ label: 'ASO', hue: 24 }, { label: 'anti-DNase B', hue: 262 }]} />
          <svg viewBox="0 0 360 104" className="h-auto w-full" role="img" aria-label="When each sign appears"><title>When each sign appears</title>{WINDOWS.map((x, i) => { const live = on.includes(x); const wide = X(x.b) - X(x.a); const y = 4 + i * 24; const inside = wide > 118; return <g key={x.id}><rect x={n1(X(x.a))} y={y} width={n1(wide)} height={18} rx={6} fill={`hsl(${x.hue} 70% 50%)`} fillOpacity={live ? 0.85 : 0.25} /><text x={n1(inside ? X(x.a) + 8 : X(x.b) + 6)} y={y + 13} fontSize={11} fontWeight={live ? 700 : 400} fill="currentColor">{x.l}</text></g>; })}<line x1={n1(X(t))} x2={n1(X(t))} y1={0} y2={102} stroke="currentColor" strokeWidth={1.5} /></svg>
        </div>
        <div className="min-w-0 space-y-3">
          <Slider label="The child is seen after" value={t} min={0} max={30} step={0.5} unit=" weeks" onChange={(v) => { c.reset(); setW(v); }} />
          <div className="flex flex-wrap gap-2"><Button variant="soft" onClick={() => { if (c.t >= 30) c.setT(0); c.setRunning(!c.running); }}>{c.running ? <><Pause className="h-4 w-4" /> Pause</> : <><Play className="h-4 w-4" /> Play</>}</Button><Button variant="outline" onClick={() => { c.reset(); setW(3); }}><RotateCcw className="h-4 w-4" /> Reset</Button></div>
          <div className="grid grid-cols-3 gap-2"><Stat label="throat culture" value={t < 1.5 ? 'likely +' : t < 4 ? 'often −' : 'mostly −'} /><Stat label="ASO" value={`${round(a, 1)} x`} tone={a > 1 ? RED : undefined} /><Stat label="anti-DNase B" value={`${round(d, 1)} x`} tone={d > 1 ? RED : undefined} /></div>
          <Verdict tone={a > 1 || d > 1 ? 'ok' : 'warn'} title={a > 1 && d > 1 ? 'Both titers can prove strep' : a > 1 ? 'ASO leads' : d > 1 ? 'Only anti-DNase B is still up' : t < 3 ? 'Too early for titers: repeat in 2 weeks' : 'The blood has forgotten'}>{on.length ? `Possible now: ${on.map((x) => `${x.l.toLowerCase()} (${x.note})`).join('; ')}.` : t < 1 ? 'Now is the time to prevent it: treatment within 9 days of the sore throat still protects.' : 'The joints are quiet; a valve leak may remain.'}</Verdict>
          <p className="text-xs text-muted-foreground">ASO is raised in 80 of 100 people with rheumatic fever, so one normal ASO never rules it out. Normal values change with age.</p>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 4c. prophylaxis ───────────── */
function ProphylaxisYears() {
  const [at, setAt] = useState(10); const [now, setNow] = useState(14); const [v, setV] = useState<Valve>('healed'); const [kg, setKg] = useState(26); const [miss, setMiss] = useState<number[]>([4, 5, 9]); const end = stopAge(at, v); const N = Math.max(now, at); const left = Math.max(0, end - N); const given = (13 - miss.length) / 13; const X = (y: number) => 10 + ((y - 3) / 57) * 340;
  return (
    <Frame id="prophylaxis-years" title="How long, how much, and what a missed injection costs" sub="AHA rule: count from the last attack. Tap injections to miss them." src={['jb-aha09', 'jb-adh', 'jb-goal', 'jb-nz', 'jb-short']}>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <Slider label="Age at the last attack" value={at} min={4} max={45} unit=" years" onChange={setAt} />
          <Slider label="Age now" value={N} min={4} max={60} unit=" years" onChange={setNow} />
          <Segmented label="The heart" value={v} onChange={setV} options={[{ v: 'none', l: 'No carditis' }, { v: 'healed', l: 'Carditis, healed' }, { v: 'valve', l: 'Valve disease stays' }]} />
          <svg viewBox="0 0 360 66" className="h-auto w-full" role="img" aria-label={`Prevention from age ${at} to ${end}`}><title>{`Prevention from age ${at} to ${end}`}</title><rect x={10} y={24} width={340} height={14} rx={7} fill="currentColor" fillOpacity={0.1} /><rect x={n1(X(at))} y={24} width={n1(Math.max(3, X(end) - X(at)))} height={14} rx={7} fill={v === 'valve' ? RED : v === 'healed' ? AMBER : GREEN} fillOpacity={0.8} />{v === 'valve' && <path d={`M${n1(X(end))},31H350`} stroke={RED} strokeWidth={3} strokeDasharray="4 4" />}<path d={`M${n1(X(N))},20V42`} stroke="currentColor" strokeWidth={2.5} /><g fontSize={10.5} fill="currentColor"><text x={n1(clamp(X(at), 20, 330))} y={14} textAnchor="middle">attack {at}</text><text x={n1(clamp(Math.max(X(end), X(at) + 62), 20, 336))} y={14} textAnchor="middle">stop {end}</text><text x={n1(clamp(X(N), 20, 336))} y={54} textAnchor="middle">now {N}</text></g></svg>
          <div className="grid grid-cols-2 gap-2"><Stat label={v === 'valve' ? 'stop age at the earliest' : 'stop age'} value={end} /><Stat label="years to go" value={left} tone={left ? AMBER : GREEN} /></div>
          <p className="text-sm">{v === 'none' ? '5 years from the attack or to age 21, whichever is longer.' : v === 'healed' ? '10 years from the attack or to age 21, whichever is longer.' : '10 years from the attack or to age 40, whichever is longer. Sometimes for life.'}</p>
        </div>
        <div className="min-w-0 space-y-3">
          <Slider label="Weight" value={kg} min={10} max={90} unit=" kg" onChange={setKg} hint={`US: ${bpg(kg).toLocaleString('en-US')} units into the muscle every 4 weeks (change at 27 kg). New Zealand: ${bpg(kg, true).toLocaleString('en-US')} units every 28 days (change at 20 kg).`} />
          <div><div className="mb-1 text-sm font-medium">One year: 13 injections, tap to miss</div><div className="grid grid-cols-7 gap-1.5">{Array.from({ length: 13 }, (_, i) => { const no = miss.includes(i); return <button key={i} type="button" aria-pressed={!no} aria-label={`Injection ${i + 1}, ${no ? 'missed' : 'given'}`} onClick={() => setMiss(no ? miss.filter((x) => x !== i) : [...miss, i])} className={cn('rounded-lg border py-2 text-xs font-semibold transition', no ? 'border-rose-500 bg-rose-500/15' : 'border-emerald-500 bg-emerald-500/15')}>{no ? '✗' : '✓'}<span className="block text-[10px] font-normal">wk {i * 4}</span></button>; })}</div></div>
          <div className="grid grid-cols-2 gap-2"><Stat label="injections given" value={`${Math.round(given * 100)}%`} tone={given < 0.8 ? RED : GREEN} /><Stat label="odds of another attack" value={relapseOdds(given) > 1 ? '4 x' : 'lowest group'} tone={given < 0.8 ? RED : GREEN} /></div>
          <Verdict tone={given < 0.8 ? 'stop' : 'ok'} title={given < 0.8 ? 'Under 80%: four times the odds' : 'At or above 80%'}>{given < 0.8 ? 'Compared with people who got 80% or more (odds ratio 4.00, 1.72 to 9.29, Northern Territory). Ask about pain, transport, school hours, the nurse. Numb the skin, book the next date before they leave.' : 'Keep the rhythm. Days without cover still count: a dose that is two weeks late leaves a gap.'}</Verdict>
          <p className="text-xs text-muted-foreground">Supply: Bicillin L-A is short in the US to the end of 2027. Bridge with penicillin V 250 mg twice a day. In severe valve disease the AHA prefers tablets anyway.</p>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 5a. Beighton ───────────── */
function BendPic({ t }: { t: BTest }) {
  const bone = { stroke: 'hsl(28 55% 58%)', strokeWidth: 9, strokeLinecap: 'round' as const, fill: 'none' }; const lim = { stroke: 'currentColor', strokeDasharray: '3 3', strokeOpacity: 0.7, strokeWidth: 1.4 }; const R = (d: number) => (d * Math.PI) / 180;
  if (t.kind === 'finger') { const a = R(t.val); return <svg viewBox="0 0 120 84" className="h-auto w-full" aria-hidden><path d="M8,66H58" {...bone} strokeWidth={15} /><line x1={60} y1={62} x2={60} y2={14} {...lim} /><path d={`M60,62L${n1(60 + 42 * Math.cos(a))},${n1(62 - 42 * Math.sin(a))}`} {...bone} /></svg>; }
  if (t.kind === 'thumb') { const g = t.val * 4.6; return <svg viewBox="0 0 120 84" className="h-auto w-full" aria-hidden><path d="M8,70H74" {...bone} strokeWidth={14} /><path d="M74,70L92,34" {...bone} strokeWidth={14} /><path d={`M88,42Q66,${n1(34 - g * 0.5)} ${n1(56 + g * 0.3)},${n1(62 - g)}`} {...bone} strokeWidth={8} />{t.val > 0 && <line x1={50} x2={50} y1={62} y2={n1(58 - g)} {...lim} />}</svg>; }
  if (t.kind === 'elbow' || t.kind === 'knee') { const a = R(t.val); const v = t.kind === 'knee'; return <svg viewBox="0 0 120 84" className="h-auto w-full" aria-hidden>{v ? <g transform="translate(0 6)"><path d="M6,36H58" {...bone} strokeWidth={15} /><path d={`M58,36L${n1(58 + 48 * Math.cos(a))},${n1(36 - 48 * Math.sin(a))}l4,-9`} {...bone} strokeWidth={12} /><line x1={58} y1={36} x2={n1(58 + 54 * Math.cos(R(10)))} y2={n1(36 - 54 * Math.sin(R(10)))} {...lim} /></g> : <><path d="M6,30H56" {...bone} strokeWidth={12} /><path d={`M56,30L${n1(56 + 48 * Math.cos(a))},${n1(30 + 48 * Math.sin(a))}`} {...bone} /><line x1={56} y1={30} x2={n1(56 + 54 * Math.cos(R(10)))} y2={n1(30 + 54 * Math.sin(R(10)))} {...lim} /></>}</svg>; }
  const g = Math.min(26, t.val * 1.1); return <svg viewBox="0 0 120 84" className="h-auto w-full" aria-hidden><line x1={6} x2={114} y1={79} y2={79} stroke="currentColor" strokeWidth={1.5} /><path d="M78,76V40" {...bone} strokeWidth={10} /><path d={`M78,38Q62,${n1(18 - g * 0.3)} 46,${n1(44 - g * 0.6)}`} {...bone} strokeWidth={12} /><circle cx={38} cy={n1(54 - g * 0.6)} r={8} fill="hsl(28 55% 58%)" /><path d={`M52,${n1(36 - g * 0.5)}L54,${n1(74 - g)}h-8`} {...bone} strokeWidth={6} /></svg>;
}
function Beighton() {
  const [seed, setSeed] = useState(3); const [pts, setPts] = useState<string[]>([]); const [done, setDone] = useState(false); const P = useMemo(() => bendy(seed), [seed]); const cut = beightonCut(P.age, P.grown) ?? 9; const wrong = P.tests.filter((t) => t.pos !== pts.includes(t.id)).length;
  return (
    <Frame id="beighton" title="Nine points: measure, count, compare with age" sub="The dashed line is the limit. Tap each picture that earns a point, then check." src={['jb-heds17', 'jb-child23', 'jb-alspac']}>
      <p className="mb-2 text-sm"><b>{P.age} years old, {P.grown ? 'grown' : 'still growing'}.</b> {P.age < 18 ? 'Came for a sports form.' : 'Came for sore knees.'}</p>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">{P.tests.map((t) => { const on = pts.includes(t.id); const bad = done && t.pos !== on; return <button key={t.id} type="button" disabled={done} aria-pressed={on} onClick={() => setPts(on ? pts.filter((x) => x !== t.id) : [...pts, t.id])} className={cn('min-w-0 rounded-xl border p-2 text-left text-xs transition', on ? 'border-primary bg-primary/10' : 'hover:bg-muted', done && (bad ? 'border-rose-500 bg-rose-500/10' : 'border-emerald-500'))}><BendPic t={t} /><span className="block font-semibold">{t.name}{t.side ? `, ${t.side}` : ''}</span><span className="text-muted-foreground">{t.kind === 'thumb' || t.kind === 'floor' ? (t.val === 0 ? (t.kind === 'thumb' ? 'touches the forearm' : 'palms flat') : t.kind === 'thumb' ? `${t.val} cm away` : `${t.val} cm short`) : `${t.val}${t.unit}`}</span><span className="block font-semibold">{on ? '1 point' : '0'}{done ? (bad ? ` ✗ (${t.pos ? 1 : 0})` : ' ✓') : ''}</span></button>; })}</div>
      <div className="mt-3 flex flex-wrap items-center gap-2"><Button onClick={() => setDone(true)} disabled={done}>Check my count: {pts.length}</Button><Next onClick={() => { setSeed(seed + 1); setPts([]); setDone(false); }}>Next person</Next></div>
      {done && <div className="mt-3 space-y-3">
        <svg viewBox="0 0 360 54" className="h-auto w-full" role="img" aria-label={`Score ${P.score} of 9, cut-off ${cut}`}><title>{`Score ${P.score} of 9, cut-off ${cut}`}</title>{Array.from({ length: 9 }, (_, i) => <rect key={i} x={8 + i * 38.6} y={22} width={34} height={18} rx={5} fill={i < P.score ? (P.score >= cut ? AMBER : GREEN) : 'currentColor'} fillOpacity={i < P.score ? 0.9 : 0.1} />)}<line x1={6 + (cut - 1) * 38.6} x2={6 + (cut - 1) * 38.6} y1={14} y2={46} stroke="currentColor" strokeWidth={2} /><text x={6 + (cut - 1) * 38.6} y={10} textAnchor="middle" fontSize={11} fill="currentColor">from {cut} at this age</text></svg>
        <Verdict tone={P.score >= cut ? 'warn' : 'ok'} title={`${P.score} of 9: ${P.score >= cut ? 'generalized hypermobility' : 'below the cut-off for this age'}`}>{wrong ? `${wrong} ${wrong === 1 ? 'picture was' : 'pictures were'} counted wrong. ` : 'Every picture right. '}{P.score >= cut ? 'A range, not a disease. Ask about pain, slipping joints, skin, eyes and family.' : P.score >= 4 && cut === 6 ? 'With the old cut-off of 4 this child would have been called abnormal, like 27.5% of healthy 14-year-old girls in England.' : 'If something hurts, the reason is elsewhere.'}</Verdict></div>}
    </Frame>
  );
}

/* ───────────── 5b. tissue red flags ───────────── */
function SpanFigure({ h, span }: { h: number; span: number }) {
  const k = 150 / 200, H = h * k, S = span * k, cx = 90, g = 172, y = g - H; return (
    <svg viewBox="0 0 180 198" className="mx-auto h-auto w-full max-w-[210px]" role="img" aria-label="Height against arm span"><title>{`Height ${h} cm, arm span ${span} cm`}</title>
      <rect x={n1(cx - H / 2)} y={n1(y)} width={n1(H)} height={n1(H)} fill="none" stroke="currentColor" strokeOpacity={0.45} strokeDasharray="4 3" />
      <g stroke="hsl(212 45% 55%)" strokeLinecap="round" fill="none"><path d={`M${n1(cx - S / 2)},${n1(y + H * 0.2)}H${n1(cx + S / 2)}`} strokeWidth={8} /><path d={`M${cx},${n1(y + H * 0.17)}V${n1(y + H * 0.5)}`} strokeWidth={18} /><path d={`M${cx - 5},${n1(y + H * 0.52)}L${cx - 9},${g - 4}M${cx + 5},${n1(y + H * 0.52)}L${cx + 9},${g - 4}`} strokeWidth={9} /></g><circle cx={cx} cy={n1(y + H * 0.065)} r={n1(H * 0.06)} fill="hsl(212 45% 55%)" />
      <text x={cx} y={190} textAnchor="middle" fontSize={11} fill="currentColor">span {span}, height {h} cm</text>
    </svg>
  );
}
const TIS: { v: Tissue; l: string }[] = [{ v: 'benign', l: 'Flexible, otherwise healthy' }, { v: 'marfan', l: 'Marfan: look at the aorta' }, { v: 'vascular', l: 'Vascular EDS: urgent genetics' }];
function TissueRedFlags() {
  const q = useQuiz<Tissue>(1); const c = useMemo(() => tisCase(q.seed), [q.seed]); const s = marfScore(c.marf);
  return (
    <Frame id="tissue-red-flags" title="Just flexible, or a tissue disease?" sub="The dashed square has the side of the height: arms that leave it are long for the body." src={['jb-marfan', 'jb-veds', 'jb-child23']}>
      <div className="grid gap-4 sm:grid-cols-[210px_1fr]">
        <SpanFigure h={c.h} span={c.span} />
        <div className="min-w-0 space-y-3">
          <p className="text-sm"><b>{c.who}.</b> Beighton {c.beighton} of 9.</p>
          <Rows rows={[...c.rows, ['Examination', c.marf.length ? MARF.filter((m) => c.marf.includes(m.id)).map((m) => m.l.toLowerCase()).join(', ') : 'nothing special']]} />
          <Guess q={q} ask="What is it, until shown otherwise?" right={c.dx} options={TIS} />
          {q.guess && <><div className="flex flex-wrap gap-1 text-xs">{MARF.map((m) => <span key={m.id} className={cn('rounded-full border px-2 py-0.5', c.marf.includes(m.id) ? 'border-amber-500 bg-amber-500/15 font-semibold' : 'text-muted-foreground')}>{m.l} {m.p}</span>)}</div><div className="grid grid-cols-2 gap-2"><Stat label="Marfan points (7 is positive)" value={s} tone={s >= 7 ? RED : undefined} /><Stat label="span to height" value={round(c.span / c.h, 2)} /></div><Verdict tone={q.guess === c.dx ? 'ok' : 'stop'} title={TIS.find((t) => t.v === c.dx)!.l}>{c.why}</Verdict><p className="text-sm"><b>Next:</b> {c.next}</p></>}
          <Next onClick={q.next} />
        </div>
      </div>
      <p className="mt-3 text-xs text-muted-foreground">Dural sac, hip socket and facial signs also count but need pictures or a trained eye.</p>
    </Frame>
  );
}

/* ───────────── 5c. pain school ───────────── */
const PLANS: { v: Plan; l: string }[] = [{ v: 'graded', l: 'A little more each week' }, { v: 'rest', l: 'Rest until it stops hurting' }, { v: 'boom', l: 'All on good days, bed on bad ones' }];
function PainSchool() {
  const [plan, setPlan] = useState<Plan>('graded'); const [rate, setRate] = useState(15); const [sleep, setSleep] = useState(true); const [w, setW] = useState(3); const line = (k: 'fn' | 'pain') => Array.from({ length: 33 }, (_, i) => [i / 4, round(painWeek(plan, rate, sleep, i / 4)[k], 1)] as [number, number]); const P = painWeek(plan, rate, sleep, w), P0 = painWeek(plan, rate, sleep, 0);
  const share = clamp(Math.round((P.fn / 55) * 30), 0, 30);
  return (
    <Frame id="pain-school" title="Eight weeks back to school: function first, pain follows" sub="A 13-year-old with widespread pain, 9 weeks out of school. Choose the plan and step through the weeks. A teaching model; the direction comes from an intensive program in 64 children." src={['jb-sherry15', 'jb-sherry99', 'jb-crps']}>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="min-w-0 space-y-2">
          <Trend title="Function and pain over eight weeks" x={[0, 8]} y={[0, 100]} xTicks={[0, 1, 2, 3, 4, 5, 6, 7, 8]} yTicks={[0, 25, 50, 75, 100]} xLabel="weeks" yLabel="0 to 100" now={w} series={[{ name: 'function', pts: line('fn'), hue: 150 }, { name: 'pain', pts: line('pain'), hue: 350 }]} />
          <Key items={[{ label: 'function, share of a usual day', hue: 150 }, { label: 'pain', hue: 350 }]} />
          <svg viewBox="0 0 360 92" className="h-auto w-full" role="img" aria-label={`School week: ${share} of 30 hours`}><title>{`School in week ${w}: ${share} of 30 hours`}</title>{['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((d, i) => <g key={d}><text x={44 + i * 68} y={10} textAnchor="middle" fontSize={11} fill="currentColor">{d}</text>{Array.from({ length: 6 }, (_, h) => { const on = h * 5 + i < share; return <rect key={h} x={14 + i * 68} y={15 + h * 12} width={60} height={10} rx={3} fill={on ? GREEN : 'currentColor'} fillOpacity={on ? 0.85 : 0.1} />; })}</g>)}</svg>
          <p className="text-xs text-muted-foreground">One bar is one school hour: {share} of 30 this week.</p>
        </div>
        <div className="min-w-0 space-y-3">
          <Segmented label="Plan" value={plan} onChange={setPlan} options={PLANS} />
          {plan === 'graded' && <Slider label="More activity each week" value={rate} min={0} max={50} step={5} unit="%" onChange={setRate} accent={rate > 20 ? RED : undefined} />}
          <Toggle label="Same bedtime and wake time every day" on={sleep} onChange={setSleep} />
          <Slider label="Week" value={w} min={0} max={8} step={0.5} unit=" weeks" onChange={setW} />
          <div className="grid grid-cols-3 gap-2"><Stat label="function" value={Math.round(P.fn)} tone={P.fn > P0.fn + 3 ? GREEN : undefined} /><Stat label="pain" value={Math.round(P.pain)} tone={P.pain < P0.pain - 3 ? GREEN : RED} /><Stat label="school hours" value={share} /></div>
          <Verdict tone={plan === 'graded' ? (rate > 20 ? 'warn' : rate === 0 ? 'info' : 'ok') : 'stop'} title={plan === 'rest' ? 'Rest feeds the pain' : plan === 'boom' ? 'Boom and bust' : rate > 20 ? 'Too fast: a setback is likely' : rate === 0 ? 'Standing still' : w < 3.5 ? 'This is the hard part' : 'Now pain starts to follow'}>{plan === 'rest' ? 'Muscles, sleep rhythm and friends fade while the alarm stays loud.' : plan === 'boom' ? 'Good days are overspent and paid back in bed. Set the day by the clock, not by the pain.' : rate > 20 ? 'Set a step she can do on a bad day, and keep it.' : rate === 0 ? 'Add a small step each week.' : w < 3.5 ? 'She does more and hurts as much, or a little more. Say so in advance and count steps, not pain.' : 'In the program pain fell from 66 to 25 of 100 over a year, and a third had none. Keep going after it fades.'}</Verdict>
          <p className="text-sm">Ask about mood at each visit, and ask directly about thoughts of suicide. Yes means help the same day; 988 answers calls and texts day and night.</p>
        </div>
      </div>
    </Frame>
  );
}

export const TOOLS_JB: Record<string, () => ReactElement> = {
  'gait-lab': () => <GaitLab />,
  'limp-by-age': () => <LimpByAge />,
  'hip-film': () => <HipFilm />,
  'growing-or-not': () => <GrowingOrNot />,
  'fever-calendar': () => <FeverCalendar />,
  'inflammasome': () => <Inflammasome />,
  'fmf-year': () => <FmfYear />,
  'amyloid-risk': () => <AmyloidRisk />,
  'bone-map': () => <BoneMap />,
  'cno-or-tumor': () => <CnoOrTumor />,
  'cno-ladder': () => <CnoLadder />,
  'jones-board': () => <JonesBoard />,
  'strep-clock': () => <StrepClock />,
  'prophylaxis-years': () => <ProphylaxisYears />,
  'beighton': () => <Beighton />,
  'tissue-red-flags': () => <TissueRedFlags />,
  'pain-school': () => <PainSchool />,
};
