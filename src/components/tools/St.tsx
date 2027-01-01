/* eslint-disable react-refresh/only-export-components */
import { useMemo, useState, type ReactElement, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { RotateCcw, Shuffle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Plot } from '@/components/ui/Plot';
import { Segmented, Slider, Toggle, Verdict } from '@/components/ui/Controls';
import { Crowd } from '@/components/care/Crowd';
import { JointKey, JointMap } from '@/components/joint/JointMap';
import { CrystalField } from '@/components/joint/CrystalField';
import { pathOf } from '@/lib/plot';
import { JOINT, type Marks } from '@/lib/joints';
import { cn, wordTone } from '@/lib/utils';
import { Frame, Stat } from './Frame';
import {
  ACTS, AGES, CAIRD, CLUE_DX, DX, FL, LUMP, LUMPS, KOCHER, LUHM_LR, PGALS, REGION, SHOT, TUBE, TUBES, arcPt, bandOf, cefazolin, clamp, countLR, dayPain, dropsOf, fluidPt, galsHits, galsKid, germs, hotPt, kidDose, lightUp, lumpOf, lymeDose, lymePlan, matrixLoss, patient, pmnLR, post, pour, press, rankDx, review, round, spanText, stiffMin, vanco,
  type Act, type Clue, type Dx, type Fl, type Land, type Lump, type Num, type Pain, type Reg, type Sero, type Src, type Tempo, type Tube,
} from '@/lib/clinical/st';

const RED = 'hsl(350 72% 50%)', GREEN = 'hsl(150 60% 38%)', AMBER = 'hsl(32 92% 42%)', BLUE = 'hsl(204 75% 48%)', VIOLET = 'hsl(262 55% 58%)', BONE = 'hsl(42 45% 82%)', BONE_L = 'hsl(38 30% 48%)';
const Go = ({ id, children }: { id: string; children: ReactNode }) => <Link to={`/learn/${id}`} className="font-medium text-primary hover:underline">{children}</Link>;
type ToneK = 'right' | 'wrong';
function Chip({ on, onClick, children, disabled, tone }: { on: boolean; onClick: () => void; children: ReactNode; disabled?: boolean; tone?: ToneK }) {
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
const Next = ({ onClick, children = 'Next patient' }: { onClick: () => void; children?: ReactNode }) => <Button variant="outline" onClick={onClick}><Shuffle className="h-4 w-4" /> {children}</Button>;

/* ───────────── 1a. pattern reader ───────────── */
const TEMPO: Record<Tempo, string> = { once: 'All at once', migratory: 'Moving on', additive: 'Adding up', intermittent: 'On and off' };
function Course({ p }: { p: ReturnType<typeof patient> }) {
  const H = 26 + p.bars.length * 19 + 18; const X = (v: number) => 92 + v * 256; const six = 42 / p.days;
  return (
    <svg viewBox={`0 0 360 ${H}`} className="h-auto w-full" role="img" aria-label={`Joint by joint over ${spanText(p.days)}`}>
      <title>{`When each joint was swollen or sore, over ${spanText(p.days)}`}</title>
      {p.bars.map((b, i) => <g key={b.name}><text x={86} y={27 + i * 19} textAnchor="end" fontSize={10.5} className="fill-current text-muted-foreground">{b.name}</text><rect x={92} y={17 + i * 19} width={256} height={12} rx={6} className="fill-muted" />{b.runs.map(([a, c], k) => <rect key={k} x={X(a)} y={17 + i * 19} width={Math.max(5, X(c) - X(a))} height={12} rx={6} fill={RED} fillOpacity={0.8} />)}</g>)}
      {six < 1 && <g><line x1={X(six)} x2={X(six)} y1={11} y2={H - 18} stroke="currentColor" strokeDasharray="3 3" /><text x={clamp(X(six), 112, 330)} y={9} fontSize={10} textAnchor="middle" fill="currentColor">6 weeks</text></g>}
      <text x={92} y={H - 5} fontSize={10} className="fill-current text-muted-foreground">start</text><text x={348} y={H - 5} fontSize={10} textAnchor="end" className="fill-current text-muted-foreground">today, {spanText(p.days)}</text>
    </svg>
  );
}
function PatternReader() {
  const q = useQuiz<Dx>(4); const [kids, setKids] = useState(false); const [num, setNum] = useState<Num | null>(null); const [side, setSide] = useState<'sym' | 'lop' | null>(null); const [tempo, setTempo] = useState<Tempo | null>(null);
  const p = useMemo(() => patient(q.seed, kids), [q.seed, kids]); const rank = useMemo(() => rankDx(p).slice(0, 5), [p]); const called = num && side && tempo; const P = DX[p.dx];
  const wipe = () => { setNum(null); setSide(null); setTempo(null); }; const go = () => { q.next(); wipe(); };
  const tone = <T extends string>(mine: T | null, v: T, right: T): ToneK | undefined => (mine ? (v === right ? 'right' : v === mine ? 'wrong' : undefined) : undefined);
  return (
    <Frame id="pattern-reader" title="Read the pattern" sub="Endless patients. Call number, sides and tempo; then name the likeliest cause. The points under the answer are a teaching count, not a probability." src={['st-poly23', 'st-pgals13', 'st-dgi', 'st-parvo']}>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="min-w-0 space-y-2"><JointMap marks={p.marks} title={`Joints of a ${p.age}-year-old ${p.sex}`} /><JointKey /></div>
        <div className="min-w-0 space-y-3">
          <p className="text-sm"><b>{p.age}-year-old {p.sex}.</b> Morning stiffness {p.stiff ? `${p.stiff} minutes` : 'none'}. {called ? p.clue : <span className="text-muted-foreground">Call the pattern to hear the rest of the story.</span>}</p>
          <Course p={p} />
          <div className="space-y-2 text-sm">
            <div className="flex flex-wrap items-center gap-1.5"><span className="w-14 text-xs text-muted-foreground">Number</span>{([['mono', '1'], ['oligo', '2 to 4'], ['poly', '5 or more']] as [Num, string][]).map(([v, l]) => <Chip key={v} on={num === v} disabled={!!num} tone={tone(num, v, p.num)} onClick={() => setNum(v)}>{l}</Chip>)}</div>
            <div className="flex flex-wrap items-center gap-1.5"><span className="w-14 text-xs text-muted-foreground">Sides</span>{([['sym', 'Both alike'], ['lop', 'Lopsided']] as ['sym' | 'lop', string][]).map(([v, l]) => <Chip key={v} on={side === v} disabled={!!side} tone={tone(side, v, p.sym ? 'sym' : 'lop')} onClick={() => setSide(v)}>{l}</Chip>)}</div>
            <div className="flex flex-wrap items-center gap-1.5"><span className="w-14 text-xs text-muted-foreground">Tempo</span>{(Object.keys(TEMPO) as Tempo[]).map((v) => <Chip key={v} on={tempo === v} disabled={!!tempo} tone={tone(tempo, v, p.tempo)} onClick={() => setTempo(v)}>{TEMPO[v]}</Chip>)}</div>
          </div>
        </div>
      </div>
      <div className="mt-4 space-y-3">
        {called && <Guess q={q} ask="Likeliest cause?" right={p.dx} options={p.options.map((d) => ({ v: d, l: DX[d].name }))} />}
        {q.guess && <Verdict tone={q.guess === p.dx ? 'ok' : 'warn'} title={P.name}>{P.why} Read on: <Go id={P.link}>{P.name}</Go>.</Verdict>}
        {q.guess && <div className="space-y-1.5">{rank.map((r) => <div key={r.dx} className="grid grid-cols-[8.5rem_minmax(0,1fr)] items-center gap-2 text-xs"><span className={cn('leading-tight', r.dx === p.dx && 'font-semibold')}>{DX[r.dx].name}</span><div><div className="h-2.5 rounded-full bg-muted"><div className="h-full rounded-full" style={{ width: `${(r.pts / 12) * 100}%`, background: r.dx === p.dx ? GREEN : BLUE }} /></div><span className="text-muted-foreground">fits: {r.hits.join(', ') || 'nothing'}</span></div></div>)}</div>}
        <div className="flex flex-wrap items-center gap-2"><Next onClick={go} /><Button variant="soft" onClick={() => { setKids((k) => !k); go(); }}>{kids ? 'All ages' : 'Children only'}</Button></div>
      </div>
    </Frame>
  );
}

/* ───────────── 1b. pain round the clock ───────────── */
const PAINS: { v: Pain; l: string }[] = [{ v: 'inflam', l: 'Inflamed joints' }, { v: 'mech', l: 'Worn or strained joints' }, { v: 'wide', l: 'Pain that ignores the clock' }];
const hour = (t: number) => `${((Math.floor(t) + 11) % 12) + 1}${t % 1 ? ':30' : ''} ${t % 24 < 12 ? 'am' : 'pm'}`;
function StiffClock() {
  const q = useQuiz<Pain>(5); const kind = PAINS[[0, 1, 0, 2, 1, 0, 1, 2][(q.seed * 5 + 1) % 8]].v; const [wake, setWake] = useState(7); const [rest, setRest] = useState(13); const [load, setLoad] = useState(5);
  const d = dayPain(kind, wake, rest, load); const cx = 180, cy = 158; const pt = (t: number, r: number) => { const a = (t / 24) * 2 * Math.PI - Math.PI / 2; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
  const wedge = (t: number, r0: number, r1: number) => { const [a, b] = pt(t + 0.03, r0), [c, e] = pt(t + 0.03, r1), [f, g] = pt(t + 0.47, r1), [h, i] = pt(t + 0.47, r0); return `M${a.toFixed(1)},${b.toFixed(1)}L${c.toFixed(1)},${e.toFixed(1)}A${r1.toFixed(1)},${r1.toFixed(1)} 0 0 1 ${f.toFixed(1)},${g.toFixed(1)}L${h.toFixed(1)},${i.toFixed(1)}A${r0},${r0} 0 0 0 ${a.toFixed(1)},${b.toFixed(1)}Z`; };
  const at = (t: number) => d[clamp(Math.round(t * 2), 0, 47)].pain; const worst = d.reduce((a, b) => (b.pain > a.pain ? b : a), d[0]);
  return (
    <Frame id="stiff-clock" title="Pain round the clock" sub="A hidden patient. Longer bars mean more pain; gray hours are rest. Move the day around and see what the pain follows. A teaching model." src={['st-poly23', 'st-stiff']}>
      <div className="grid gap-4 sm:grid-cols-2">
        <svg viewBox="0 0 360 316" className="mx-auto h-auto w-full max-w-[420px]" role="img" aria-label={`Pain over 24 hours, worst at ${hour(worst.t)}`}>
          <title>{`Pain over 24 hours, worst at ${hour(worst.t)}`}</title>
          <circle cx={cx} cy={cy} r={132} fill="none" stroke="currentColor" strokeOpacity={0.15} /><circle cx={cx} cy={cy} r={48} fill="none" stroke="currentColor" strokeOpacity={0.3} />
          {d.map((p) => <path key={`b${p.t}`} d={wedge(p.t, 48, 132)} fill="currentColor" fillOpacity={p.still ? 0.12 : 0.02} />)}
          {d.map((p) => <path key={`p${p.t}`} d={wedge(p.t, 48, 48 + p.pain * 8.4)} fill={p.pain >= 6 ? RED : p.pain >= 3.5 ? AMBER : GREEN} fillOpacity={0.85} />)}
          {[0, 3, 6, 9, 12, 15, 18, 21].map((t) => { const [x, y] = pt(t, 145); return <text key={t} x={x} y={y + 4} textAnchor="middle" fontSize={11} fill="currentColor">{t === 0 ? 'midnight' : t === 12 ? 'noon' : hour(t)}</text>; })}
          <text x={cx} y={cy - 6} textAnchor="middle" fontSize={11} fill="currentColor">worst</text><text x={cx} y={cy + 11} textAnchor="middle" fontSize={13} fontWeight={700} fill="currentColor">{hour(worst.t)}</text>
        </svg>
        <div className="min-w-0 space-y-3">
          <Slider label="Gets up at" value={wake} min={5} max={10} onChange={setWake} unit=" am" />
          <Slider label="Two hours on the couch from" value={rest} min={11} max={19} onChange={setRest} hint={hour(rest)} unit=":00" />
          <Slider label="How hard the day is" value={load} min={0} max={10} onChange={setLoad} unit=" of 10" />
          <div className="grid grid-cols-3 gap-2"><Stat label="on getting up" value={round(at(wake), 1)} /><Stat label="just after the couch" value={round(at(Math.min(22, rest + 2)), 1)} /><Stat label="at 9 pm" value={round(at(21), 1)} /></div>
        </div>
      </div>
      <div className="mt-3 space-y-3">
        <Guess q={q} ask="What drives this pain?" right={kind} options={PAINS} />
        {q.guess && <Verdict tone={q.guess === kind ? 'ok' : 'warn'} title={kind === 'inflam' ? `Inflamed: stiff for about ${stiffMin(kind, wake, rest, load)} minutes` : kind === 'mech' ? 'Mechanical: the load decides' : 'Neither rest nor load moves it'}>{kind === 'inflam' ? 'Pain peaks after every rest, at night and after the couch, and fades with movement. A harder day does not make it worse.' : kind === 'mech' ? 'Pain climbs through the day, more on hard days, and rest settles it. Stiffness on getting up lasts minutes.' : <>Much the same at every hour. Think of <Go id="fibromyalgia">widespread pain</Go>, poor sleep, or pain from bone, which also ignores the clock and is a red flag when new.</>} In practice the length of stiffness alone separates poorly (AUC 0.52 to 0.57), so examine the joints.</Verdict>}
        <Next onClick={() => { q.next(); setWake(7); setRest(13); setLoad(5); }} />
      </div>
    </Frame>
  );
}

/* ───────────── 1c. clue board ───────────── */
const SPOTS: { id: Clue; l: string; x: number; y: number; side: 0 | 1 }[] = [
  { id: 'temple', l: 'New temple pain, over 50', x: 168, y: 28, side: 0 }, { id: 'mouth', l: 'Mouth ulcers', x: 178, y: 51, side: 0 }, { id: 'sun', l: 'Rash after sun', x: 163, y: 44, side: 0 }, { id: 'cough', l: 'Breathless, dry cough', x: 164, y: 112, side: 0 }, { id: 'gut', l: 'Belly pain, blood in stool', x: 172, y: 168, side: 0 }, { id: 'cold', l: 'Fingers white, then blue', x: 116, y: 196, side: 0 }, { id: 'purple', l: 'Purple raised spots', x: 163, y: 276, side: 0 }, { id: 'pustule', l: 'Few pustules, sore tendons', x: 166, y: 304, side: 0 },
  { id: 'eye', l: 'Red, painful eye', x: 188, y: 36, side: 1 }, { id: 'dry', l: 'Dry eyes and mouth', x: 185, y: 47, side: 1 }, { id: 'pleura', l: 'Pain on deep breath', x: 198, y: 118, side: 1 }, { id: 'urine', l: 'Blood, foam in urine', x: 193, y: 156, side: 1 }, { id: 'nail', l: 'Nail pits, scaly plaque', x: 244, y: 200, side: 1 }, { id: 'weak', l: 'Weak thighs and arms', x: 196, y: 226, side: 1 }, { id: 'nerve', l: 'Dropped foot, numb patch', x: 198, y: 296, side: 1 }, { id: 'shin', l: 'Tender shin lumps', x: 194, y: 272, side: 1 },
];
function ClueBoard() {
  const [on, setOn] = useState<Clue[]>(['eye', 'gut']); const hit = lightUp(on); const flip = (c: Clue) => setOn((v) => (v.includes(c) ? v.filter((x) => x !== c) : [...v, c]));
  const rows = [0, 1].map((s) => SPOTS.filter((c) => c.side === s)); const Y = (i: number) => 26 + i * 40; const max = Math.max(1, ...hit.map((h) => h.pts));
  return (
    <Frame id="clue-board" title="Clues outside the joints" sub="A person with sore joints. Tap what else you find; the diseases that share those clues light up. Longer bar: more, and more typical, clues shared." src={['st-poly23', 'st-dgi']}>
      <Presets items={[{ l: 'Red eye, bowel', v: ['eye', 'gut'] as Clue[] }, { l: 'Purple legs, belly, urine', v: ['purple', 'gut', 'urine'] }, { l: 'Cough, urine, foot drop', v: ['cough', 'urine', 'nerve'] }, { l: 'Sun rash, ulcers, breath', v: ['sun', 'mouth', 'pleura'] }]} onPick={setOn} />
      <div className="grid gap-4 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <svg viewBox="0 0 360 334" className="h-auto w-full" role="group" aria-label="Figure with sixteen clues to tap">
          <title>Figure with sixteen clues to tap</title>
          <g className="fill-muted" stroke="currentColor" strokeOpacity={0.35}><ellipse cx={180} cy={38} rx={21} ry={26} /><rect x={172} y={62} width={16} height={14} rx={3} /><rect x={150} y={74} width={60} height={112} rx={20} /><rect x={154} y={176} width={24} height={140} rx={11} /><rect x={182} y={176} width={24} height={140} rx={11} /><rect x={124} y={78} width={17} height={112} rx={8} transform="rotate(12 132 80)" /><rect x={219} y={78} width={17} height={112} rx={8} transform="rotate(-12 228 80)" /></g>
          {rows.flatMap((r, s) => r.map((c, i) => { const y = Y(i); const a = on.includes(c.id); const w = c.l.split(' '); const cut = c.l.length > 15 ? Math.ceil(w.length / 2) : w.length; const lines = [w.slice(0, cut).join(' '), w.slice(cut).join(' ')].filter(Boolean); const tx = s ? 270 : 90;
            return (
              <g key={c.id} role="button" tabIndex={0} aria-pressed={a} aria-label={c.l} className="cursor-pointer outline-none focus-visible:opacity-60" onClick={() => flip(c.id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(c.id); } }}>
                <rect x={s ? 264 : 0} y={y - 17} width={96} height={34} rx={9} fill={a ? 'hsl(var(--primary))' : 'transparent'} fillOpacity={0.16} stroke={a ? 'hsl(var(--primary))' : 'currentColor'} strokeOpacity={a ? 1 : 0.25} />
                <line x1={s ? 264 : 96} y1={y} x2={c.x} y2={c.y} stroke={a ? 'hsl(var(--primary))' : 'currentColor'} strokeOpacity={a ? 0.9 : 0.18} strokeWidth={a ? 1.6 : 1} />
                <circle cx={c.x} cy={c.y} r={a ? 5.5 : 3.6} fill={a ? RED : 'hsl(var(--card))'} stroke={a ? RED : 'currentColor'} strokeOpacity={a ? 1 : 0.6} />
                {lines.map((t, k) => <text key={k} x={tx} y={y + (lines.length > 1 ? -2 + k * 12 : 4)} textAnchor={s ? 'start' : 'end'} fontSize={10} fontWeight={a ? 700 : 400} fill="currentColor">{t}</text>)}
              </g>
            ); }))}
        </svg>
        <div className="min-w-0 space-y-2" aria-live="polite">
          {hit.length === 0 && <p className="text-sm text-muted-foreground">Tap a clue. {CLUE_DX.length} diseases are waiting.</p>}
          {hit.map((h) => <div key={h.id} className="rounded-xl border p-2.5"><div className="flex items-baseline justify-between gap-2 text-sm"><Go id={h.link}>{h.name}</Go><span className="text-xs text-muted-foreground">{h.hit.length} of {on.length} clues</span></div><div className="mt-1.5 h-2.5 rounded-full bg-muted"><div className="h-full rounded-full transition-all" style={{ width: `${(h.pts / max) * 100}%`, background: h.miss ? BLUE : GREEN }} /></div></div>)}
          {hit.length > 0 && <p className="text-xs text-muted-foreground">Green: explains every clue you tapped. Urine, breath, nerve and temple clues need action today, before the name is certain: <Go id="rheum-emergencies">emergencies</Go>.</p>}
          <Button variant="outline" onClick={() => setOn([])}><RotateCcw className="h-4 w-4" /> Clear</Button>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 2a. what is this swelling? ───────────── */
function Lumpy({ k, p, bend, open }: { k: Lump; p: number; bend: boolean; open: boolean }) {
  const { dent, far } = press(k, p); const inJoint = k === 'fluid' || k === 'lining'; const top = 62, bot = 158;
  const up = (x: number) => { const g = (c: number, w: number) => Math.exp(-(((x - c) / w) ** 2)); const h = inJoint ? 24 * g(180, 46) : k === 'bone' ? 15 * g(163, 13) + 15 * g(199, 13) : k === 'bursa' ? 30 * g(140, 26) : 0; const c = k === 'bursa' ? 140 : 180; return top - h + dent * g(c, 16) - (k === 'fluid' ? far * 0.35 * (g(140, 14) + g(220, 14)) : 0); };
  const dn = (x: number) => { const g = (c: number, w: number) => Math.exp(-(((x - c) / w) ** 2)); return bot + (inJoint ? 22 * g(180, 46) + far * g(180, 40) : k === 'bone' ? 11 * g(163, 13) + 11 * g(199, 13) : k === 'tendon' ? 17 * Math.min(1, g(180 + (bend ? 10 : 0), 130)) : 0); };
  const xs = Array.from({ length: 37 }, (_, i) => i * 10); const line = (f: (x: number) => number, r = false) => (r ? [...xs].reverse() : xs).map((x) => `L${x},${f(x).toFixed(1)}`).join(''); const fx = k === 'bursa' ? 140 : 180; const tip = up(fx);
  return (
    <svg viewBox="0 0 360 232" className="h-auto w-full" role="img" aria-label="A finger joint from the side with your fingertip pressing on it">
      <title>{`A finger joint from the side${open ? `: ${LUMPS[k].name}` : ', cause hidden'}`}</title>
      <path d={`M0,${up(0).toFixed(1)}${line(up)}${line(dn, true)}Z`} fill="hsl(22 45% 68%)" stroke="hsl(20 35% 45%)" strokeWidth={1.6} />
      {open && <g>
        <path d="M0,92H140Q164,82 170,96Q174,110 170,124Q164,138 140,128H0Z" fill={BONE} stroke={BONE_L} strokeWidth={1.4} /><path d="M360,92H222Q198,82 190,96Q186,110 190,124Q198,138 222,128H360Z" fill={BONE} stroke={BONE_L} strokeWidth={1.4} />
        {inJoint && <path d={`M150,86Q180,${(up(180) + 8).toFixed(1)} 210,86Q196,96 190,110Q196,126 210,134Q180,${(dn(180) - 8).toFixed(1)} 150,134Q166,126 170,110Q166,96 150,86Z`} fill={k === 'fluid' ? 'hsl(48 85% 66%)' : RED} fillOpacity={0.85} stroke={k === 'fluid' ? 'hsl(44 70% 45%)' : 'hsl(350 60% 38%)'} />}
        {k === 'bone' && <g fill={BONE} stroke={BONE_L} strokeWidth={1.3}><path d="M150,87L164,56L172,94Z" /><path d="M210,87L198,56L189,94Z" /><path d="M152,133L164,160L171,126Z" /><path d="M208,133L198,160L190,126Z" /></g>}
        {k === 'bursa' && <ellipse cx={140} cy={64 + dent * 0.5} rx={27} ry={Math.max(6, 20 - dent * 0.6)} fill="hsl(48 85% 66%)" stroke="hsl(44 70% 45%)" strokeWidth={1.4} />}
        <g transform={`translate(${k === 'tendon' && bend ? 12 : 0} 0)`}>{k === 'tendon' && <rect x={18} y={140} width={320} height={27} rx={13} fill={RED} fillOpacity={0.55} />}<rect x={10} y={149} width={330} height={7} rx={3} fill="hsl(210 20% 88%)" stroke="hsl(210 15% 55%)" />{k === 'tendon' && [60, 120, 180, 240, 300].map((x) => <line key={x} x1={x} x2={x} y1={149} y2={156} stroke="hsl(210 15% 45%)" />)}</g>
      </g>}
      {!open && k === 'tendon' && <g transform={`translate(${bend ? 12 : 0} 0)`} stroke="hsl(20 35% 45%)" strokeOpacity={0.5} strokeWidth={2} strokeLinecap="round"><path d="M70,163H130M190,165H260" fill="none" /></g>}
      <g transform={`translate(${fx} ${(tip - 2).toFixed(1)})`}><path d="M-11,0Q-12,-9 -12,-52H12Q12,-9 11,0Q0,8 -11,0Z" fill="hsl(28 50% 78%)" stroke="hsl(20 35% 45%)" strokeWidth={1.4} /><path d="M-6,-4Q0,2 6,-4" stroke="hsl(20 35% 45%)" fill="none" /></g>
      {p > 0 && <path d={`M${fx + 24},${Math.max(16, tip - 34).toFixed(1)}v${8 + p * 1.4}m-5,-6l5,6l5,-6`} stroke="currentColor" fill="none" strokeWidth={2} />}
      {far > 1 && <path d={`M180,${(dn(180) + 6).toFixed(1)}v${(far * 1.1 + 4).toFixed(1)}m-5,-5l5,5l5,-5`} stroke={BLUE} fill="none" strokeWidth={2.4} />}
      <g fontSize={10.5} fill="currentColor"><text x={356} y={14} textAnchor="end">back of the finger</text><text x={356} y={226} textAnchor="end">palm side</text>{far > 1 && <text x={172} y={226} textAnchor="end">it rises here</text>}</g>
    </svg>
  );
}
function SwellingSorter() {
  const q = useQuiz<Lump>(3); const k = lumpOf(q.seed); const [p, setP] = useState(0); const [bend, setBend] = useState(false); const tried = p > 0;
  return (
    <Frame id="swelling-sorter" title="What is under your finger?" sub="Press, watch both sides, then bend the finger. Name the swelling before the cut opens." src={['st-poly23', 'st-pgals13']}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Lumpy k={k} p={p} bend={bend} open={!!q.guess} />
        <div className="min-w-0 space-y-3">
          <Slider label="Press" value={p} min={0} max={10} onChange={setP} hint={tried ? LUMPS[k].feel : 'Press to feel it'} />
          <Toggle label="Bend the finger" on={bend} onChange={setBend} hint={!bend ? 'Does the swelling move with the tendon?' : k === 'tendon' ? 'The swelling slides along and creaks.' : k === 'bursa' ? 'Nothing glides. The joint bends freely.' : k === 'bone' ? 'Nothing glides. The end of the bend is a hard stop.' : 'Nothing glides. The joint is tight and will not bend fully.'} />
          <Guess q={q} ask="What is it?" right={k} options={LUMP.map((v) => ({ v, l: LUMPS[v].name }))} />
        </div>
      </div>
      <div className="mt-3 space-y-3">{q.guess && <Verdict tone={q.guess === k ? 'ok' : 'warn'} title={LUMPS[k].name}>{LUMPS[k].tell}{k === 'fluid' ? ' Fluid can be drawn off: tap it if it is hot or new.' : k === 'lining' ? ' This is the finding that makes arthritis inflammatory.' : ''}</Verdict>}<Next onClick={() => { q.next(); setP(0); setBend(false); }}>Next finger</Next></div>
    </Frame>
  );
}

/* ───────────── 2b. joint, tendon or referred ───────────── */
function ArcView({ reg, full, a, p, mode }: { reg: Reg; full: number; a: number; p: number; mode: 'active' | 'passive' }) {
  const cx = 150, cy = 118, L = 92; const P = (deg: number, r: number) => { const t = ((90 - deg) * Math.PI) / 180; return [cx + r * Math.cos(t), cy + r * Math.sin(t)]; };
  const arc = (deg: number, r: number) => { const d = clamp(deg, 0.5, 179.5); const [x0, y0] = P(0, r), [x1, y1] = P(d, r); return `M${x0.toFixed(1)},${y0.toFixed(1)}A${r},${r} 0 0 0 ${x1.toFixed(1)},${y1.toFixed(1)}`; };
  const now = mode === 'active' ? a : p; const [x, y] = P(now, L);
  return (
    <svg viewBox="0 0 360 236" className="h-auto w-full" role="img" aria-label={`${REGION[reg].name}: active ${a} degrees, passive ${p} degrees, usual ${full} degrees`}>
      <title>{`${REGION[reg].name}: active ${a} degrees, passive ${p} degrees, usual ${full} degrees`}</title>
      <path d={arc(full, 104)} fill="none" stroke="currentColor" strokeOpacity={0.18} strokeWidth={10} /><path d={arc(p, 104)} fill="none" stroke={BLUE} strokeWidth={6} /><path d={arc(a, 90)} fill="none" stroke={AMBER} strokeWidth={6} />
      <rect x={cx - 20} y={14} width={40} height={102} rx={18} className="fill-muted" stroke="currentColor" strokeOpacity={0.4} />
      <line x1={cx} y1={cy} x2={x} y2={y} stroke="hsl(24 45% 62%)" strokeWidth={22} strokeLinecap="round" /><circle cx={cx} cy={cy} r={9} fill={BONE} stroke={BONE_L} strokeWidth={2} />
      <g fontSize={11} fill="currentColor"><text x={268} y={26}>usual {full}°</text><text x={268} y={44} fill={wordTone(BLUE)}>you move it {p}°</text><text x={268} y={62} fill={wordTone(AMBER)}>they move it {a}°</text></g>
    </svg>
  );
}
function JointOrNot() {
  const q = useQuiz<Src>(2); const c = arcPt(q.seed); const [a, setA] = useState(0); const [p, setP] = useState(0); const [mode, setMode] = useState<'active' | 'passive'>('active'); const A = Math.min(a, c.active), Pm = Math.min(p, c.passive); const R = REGION[c.reg];
  const seen = a >= c.active && p >= c.passive;
  return (
    <Frame id="joint-or-not" title="Is it the joint at all?" sub="First they move it, then you do. Compare the two arcs with the usual one." src={['st-pgals13']}>
      <div className="grid gap-4 sm:grid-cols-2">
        <ArcView reg={c.reg} full={c.full} a={A} p={Pm} mode={mode} />
        <div className="min-w-0 space-y-3">
          <p className="text-sm">Age {c.age}, pain at the <b>{R.name}</b>.</p>
          <Slider label="Ask them to move it (active)" value={a} min={0} max={c.full} step={5} unit="°" onChange={(v) => { setA(v); setMode('active'); }} hint={a > c.active ? `Stops at ${c.active}°: ${c.src === 'tendon' ? '"it gives way and catches"' : '"that is as far as it goes"'}` : ' '} />
          <Slider label="Move it for them (passive)" value={p} min={0} max={c.full} step={5} unit="°" onChange={(v) => { setP(v); setMode('passive'); }} hint={p > c.passive ? `Firm, painful stop at ${c.passive}°` : ' '} />
          {seen ? <Guess q={q} ask="Where is the trouble?" right={c.src} options={[{ v: 'joint', l: 'In the joint' }, { v: 'tendon', l: 'Tendon or muscle' }, { v: 'far', l: 'Somewhere else' }]} /> : <p className="text-sm text-muted-foreground">Take both movements to their end first.</p>}
        </div>
      </div>
      <div className="mt-3 space-y-3">{q.guess && <Verdict tone={q.guess === c.src ? 'ok' : 'warn'} title={c.src === 'joint' ? 'The joint or its capsule' : c.src === 'tendon' ? 'Tendon or muscle' : `Referred: look at ${R.far}`}>{c.src === 'joint' ? `Both arcs stop near ${c.active}°. A swollen or scarred capsule does not care who moves it.` : c.src === 'tendon' ? `You reach ${c.passive}°, they reach ${c.active}°. The joint is free; the motor is broken. Test against resistance next.` : `Full and painless both ways, so this joint is not the source. Examine ${R.far}${c.reg === 'knee' ? ', in a child above all' : ''}.`}</Verdict>}<Next onClick={() => { q.next(); setA(0); setP(0); setMode('active'); }} /></div>
    </Frame>
  );
}

/* ───────────── 2c. the two-minute screen ───────────── */
function GalsWalk() {
  const [seed, setSeed] = useState(2); const [i, setI] = useState(0); const [seen, setSeen] = useState<number[]>([0]); const [mine, setMine] = useState<string[]>([]); const [done, setDone] = useState(false); const [score, setScore] = useState([0, 0]);
  const kid = useMemo(() => galsKid(seed), [seed]); const st = PGALS[i]; const hits = galsHits(st, kid.bad); const name = (id: string) => JOINT[id]?.name ?? id; const testable = useMemo(() => Array.from(new Set(PGALS.flatMap((s) => s.bases))), []);
  const only = useMemo(() => Object.keys(JOINT).filter((id) => testable.includes(id.split('-')[0])), [testable]);
  const marks: Marks = Object.fromEntries([...mine.map((id) => [id, 'swollen'] as const), ...(done ? kid.bad.map((id) => [id, mine.includes(id) ? 'both' : 'tender'] as const) : [])]);
  const goto = (k: number) => { setI(k); setSeen((s) => (s.includes(k) ? s : [...s, k])); }; const right = done && mine.length === kid.bad.length && kid.bad.every((b) => mine.includes(b));
  const next = () => { setSeed((s) => s + 1); setI(0); setSeen([0]); setMine([]); setDone(false); };
  return (
    <Frame id="gals-walk" title="The two-minute screen of a child" sub="Walk through twelve steps. Dashed rings show what each step tests. Tap the joints that you suspect, then check." src={['st-pgals06', 'st-pgals13']}>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="min-w-0 space-y-2"><JointMap marks={marks} axial only={only} ring={Object.keys(JOINT).filter((id) => st.bases.includes(id.split('-')[0]))} title="Joints tested in this step" onPick={(id) => { if (!done) setMine((m) => (m.includes(id) ? m.filter((x) => x !== id) : [...m, id])); }} />
          <p className="text-xs text-muted-foreground">{done ? 'Orange ring: truly affected. Red: affected and found. Blue: healthy.' : `Marked by you: ${mine.length ? mine.map(name).join(', ') : 'none'}`}</p></div>
        <div className="min-w-0 space-y-3">
          <p className="text-sm"><b>A {kid.girl ? 'girl' : 'boy'} of {kid.age}.</b> Grandfather says: "Something is off, but nothing hurts."</p>
          <div className="rounded-xl border p-3"><div className="text-xs text-muted-foreground">Step {i + 1} of {PGALS.length}</div><div className="text-base font-semibold">{st.say}</div><p className={cn('mt-1 text-sm', hits.length ? 'font-medium text-rose-700 dark:text-rose-300' : 'text-muted-foreground')} aria-live="polite">{hits.length ? `Not normal${hits.length === 1 && /-[rl]$/.test(hits[0]) ? ` on the ${hits[0].endsWith('r') ? 'right' : 'left'}` : hits.length > 1 ? ' on more than one side or joint' : ''}: ${st.bad}.` : 'Done easily, both sides alike.'}</p></div>
          <div className="flex flex-wrap gap-1">{PGALS.map((s, k) => <button key={s.id} type="button" aria-label={`Step ${k + 1}`} onClick={() => goto(k)} className={cn('h-8 w-8 rounded-lg border text-xs', k === i ? 'border-primary bg-primary/15 font-bold' : seen.includes(k) ? 'bg-muted' : 'text-muted-foreground')}>{k + 1}</button>)}</div>
          <div className="flex flex-wrap gap-2"><Button variant="soft" onClick={() => goto((i + 1) % PGALS.length)}>Next step</Button><Button disabled={done || seen.length < 6} onClick={() => { setDone(true); setScore(([a, b]) => [a + (mine.length === kid.bad.length && kid.bad.every((x) => mine.includes(x)) ? 1 : 0), b + 1]); }}>{kid.bad.length === 0 && mine.length === 0 ? 'Check' : 'Check my joints'}</Button><Next onClick={next}>Next child</Next></div>
          <p className="text-xs text-muted-foreground" aria-live="polite">{score[0]} of {score[1]} children read right. Check opens after six steps.</p>
        </div>
      </div>
      {done && <div className="mt-3"><Verdict tone={right ? 'ok' : 'warn'} title={kid.bad.length ? `Affected: ${kid.bad.map(name).join(', ')}` : 'A healthy screen'}>{kid.bad.length ? <>{kid.bad.map((b) => `${name(b)}: step ${PGALS.map((s, k) => (s.bases.includes(b.split('-')[0]) ? k + 1 : 0)).filter(Boolean).join(', ')}`).join('. ')}. One failed step tests several joints at once; the step that isolates one joint settles it. Now examine that joint fully.</> : 'A clean screen does not end the matter if the story worries you: morning slowness, lost skills or night waking still need a full look.'}</Verdict></div>}
    </Frame>
  );
}

/* ───────────── 3a. fluid bench ───────────── */
function Syringe({ f, string, pull }: { f: (typeof FL)[Fl]; string: number; pull: number }) {
  const [h, s, l] = f.hue; const c = `hsl(${h} ${s}% ${l}%)`; const reach = Math.min(pull, string); const broke = pull > string; const y0 = 150;
  return (
    <svg viewBox="0 0 360 250" className="h-auto w-full" role="img" aria-label={`Syringe with ${f.look} fluid; a string of ${round(reach, 1)} centimeters`}>
      <title>{`Syringe with ${f.look} fluid; a string of ${round(reach, 1)} centimeters`}</title>
      <rect x={12} y={14} width={212} height={64} rx={6} fill="hsl(0 0% 98%)" stroke="currentColor" strokeOpacity={0.3} />
      <g fontFamily="serif" fontSize={13} fill="hsl(220 25% 20%)"><text x={24} y={34}>Can you read this line</text><text x={24} y={52}>through the fluid? Clear</text><text x={24} y={70}>fluid lets you.</text></g>
      <rect x={16} y={18} width={204} height={56} rx={8} fill={c} fillOpacity={0.28 + 0.7 * f.cloud} stroke="hsl(210 20% 55%)" strokeWidth={2} />
      {f.fat && <g fill="hsl(48 95% 62%)" stroke="hsl(40 80% 40%)" strokeWidth={0.7}>{[34, 58, 79, 104, 131, 152, 178, 203].map((x, i) => <ellipse key={x} cx={x} cy={24 + (i % 3) * 2} rx={9 - (i % 3)} ry={3.4} />)}</g>}
      {[48, 80, 112, 144, 176].map((x) => <line key={x} x1={x} x2={x} y1={74} y2={67} stroke="hsl(210 20% 40%)" strokeWidth={1.4} />)}
      <rect x={220} y={28} width={30} height={36} rx={3} fill="hsl(210 15% 45%)" /><rect x={250} y={42} width={52} height={8} fill="hsl(210 15% 62%)" /><rect x={302} y={26} width={7} height={40} rx={3} fill="hsl(210 15% 45%)" />
      <g fontSize={11} fill="currentColor"><text x={14} y={100}>Drop between needle and slide</text></g>
      <rect x={176} y={110} width={8} height={y0 - 118} fill="hsl(210 15% 60%)" /><path d={`M172,${y0 - 8}H188L182,${y0 + 2}H178Z`} fill="hsl(210 15% 60%)" />
      {!broke ? <path d={`M176,${y0 + 1}Q${179.5 - 1 / (1 + reach)},${y0 + 4 + reach * 4} ${180 - 2.4},${y0 + 6 + reach * 8.5}H${180 + 2.4}Q${180.5 + 1 / (1 + reach)},${y0 + 4 + reach * 4} 184,${y0 + 1}Z`} fill={c} stroke="hsl(30 40% 40%)" strokeWidth={0.5} /> : <g fill={c} stroke="hsl(30 40% 40%)" strokeWidth={0.5}><ellipse cx={180} cy={y0 + 5} rx={4} ry={5} /><ellipse cx={180} cy={y0 + 80} rx={11} ry={3} /></g>}
      <rect x={120} y={y0 + 6 + (broke ? 78 : reach * 8.5)} width={120} height={5} rx={2} fill="hsl(200 40% 80%)" stroke="hsl(200 25% 50%)" />
      <g className="text-muted-foreground" fontSize={10} fill="currentColor">{[0, 2, 4, 6, 8].map((k) => <g key={k}><line x1={268} x2={276} y1={y0 + 4 + k * 8.5} y2={y0 + 4 + k * 8.5} stroke="currentColor" /><text x={281} y={y0 + 7 + k * 8.5}>{k} cm</text></g>)}</g>
    </svg>
  );
}
function GramView({ on }: { on: boolean }) {
  return <svg viewBox="0 0 100 100" className="mx-auto h-auto w-full max-w-[200px]" role="img" aria-label={on ? 'Gram stain with clusters of cocci' : 'Gram stain with white cells only'}><title>{on ? 'Gram stain with clusters of cocci' : 'Gram stain with white cells only'}</title><circle cx={50} cy={50} r={48} fill="hsl(345 60% 94%)" stroke="currentColor" strokeOpacity={0.3} />{[[30, 30], [66, 26], [48, 55], [24, 66], [74, 68]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r={9} fill="hsl(345 65% 82%)" />{[0, 1, 2].map((k) => <circle key={k} cx={x + 3.6 * Math.cos(k * 2.1 + i)} cy={y + 3.6 * Math.sin(k * 2.1 + i)} r={3} fill="hsl(345 60% 55%)" />)}</g>)}{on && [[48, 34], [60, 80], [82, 48]].flatMap(([x, y], i) => [0, 1, 2, 3, 4, 5].map((k) => <circle key={`${i}${k}`} cx={x + (k % 3) * 3.1} cy={y + Math.floor(k / 3) * 3.1} r={1.6} fill="hsl(265 65% 35%)" />))}</svg>;
}
type Test = 'count' | 'crystal' | 'gram';
function FluidBench() {
  const q = useQuiz<Fl>(2); const c = useMemo(() => fluidPt(q.seed), [q.seed]); const f = FL[c.kind]; const [pull, setPull] = useState(0); const [open, setOpen] = useState<Test[]>([]); const [stage, setStage] = useState(0); const has = (t: Test) => open.includes(t) || !!q.guess;
  const act: Record<Fl, string> = { oa: 'No infection work-up needed. Care for the worn joint.', gout: 'Treat the attack; culture still runs.', cpp: 'Treat the attack; look for low magnesium, iron or parathyroid disease if the person is under 60.', ra: 'Culture runs. If negative, this is a flare: review the drugs.', septic: 'Blood cultures, antibiotics, and drainage today.', mixed: 'Treat as infection today. Gout treatment by mouth can go beside it.', gc: 'Swab throat, rectum and genital sites; ceftriaxone in hospital.', lyme: 'Two-step antibody test in blood, then oral treatment.', fracture: 'Splint and image. Call orthopedics.', bleed: 'Look for ligament injury; ask about bleeding disease and blood thinners.' };
  return (
    <Frame id="fluid-bench" title="The fluid bench" sub="A new syringe every time. Look, pull the string, order what you need, then name it. Counts are drawn from published ranges; Lyme and crystal ranges are teaching values." src={['st-band', 'st-msd', 'st-nbk', 'st-afp21']}>
      <p className="mb-3 text-sm"><b>The story:</b> {c.story}.</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="min-w-0 space-y-2"><Syringe f={f} string={c.string} pull={pull} /><Slider label="Pull the string" value={pull} min={0} max={9} step={0.5} unit=" cm" onChange={setPull} hint={pull > c.string ? `It broke at ${c.string} cm. ${c.string >= 5 ? 'Normal strings reach 5 to 8 cm.' : 'Short: enzymes have cut the hyaluronan, or it is blood.'}` : 'Still holding'} /></div>
        <div className="min-w-0 space-y-3">
          <div className="flex flex-wrap gap-1.5">{([['count', 'Cell count'], ['crystal', 'Crystals'], ['gram', 'Gram stain']] as [Test, string][]).map(([t, l]) => <Chip key={t} on={has(t)} onClick={() => setOpen((o) => (o.includes(t) ? o : [...o, t]))}>{l}</Chip>)}</div>
          {has('count') && <div className="grid grid-cols-2 gap-2"><Stat label="white cells per µL" value={c.wbc.toLocaleString('en-US')} tone={c.wbc > 50000 ? RED : c.wbc >= 2000 ? AMBER : GREEN} /><Stat label="neutrophils" value={`${c.pmn}%`} tone={c.pmn >= 90 ? RED : c.pmn > 50 ? AMBER : GREEN} /><p className="col-span-2 text-xs text-muted-foreground">Band: {bandOf(c.wbc)}.{c.kind === 'fracture' || c.kind === 'bleed' ? ' In bloody fluid the count mostly reflects the blood.' : ''}</p></div>}
          <div className="grid grid-cols-2 gap-2">{has('crystal') && <div className="min-w-0"><CrystalField kind={f.crystal} seed={q.seed + 5} n={8} cells={clamp(Math.round(c.wbc / 4000) + 3, 3, 14)} light="red" stage={stage} title={`Joint fluid under the red plate, stage ${stage} degrees`} /></div>}{has('gram') && <div className="min-w-0 space-y-1"><GramView on={c.gram} /><p className="text-center text-xs text-muted-foreground">{c.gram ? 'Cocci in clusters' : 'White cells, no organisms'}</p></div>}</div>
          {has('crystal') && <Slider label="Turn the stage" value={stage} min={0} max={180} step={10} unit="°" onChange={setStage} />}
        </div>
      </div>
      <div className="mt-3 space-y-3">
        <Guess q={q} ask="What is in the syringe?" right={c.kind} options={c.options.map((v) => ({ v, l: FL[v].name }))} />
        {q.guess && <Verdict tone={q.guess === c.kind ? 'ok' : ['septic', 'mixed'].includes(c.kind) ? 'stop' : 'warn'} title={f.name}>{f.why} <b>Next:</b> {act[c.kind]}</Verdict>}
        <Next onClick={() => { q.next(); setPull(0); setOpen([]); setStage(0); }}>Next syringe</Next>
      </div>
    </Frame>
  );
}

/* ───────────── 3b. what a count is worth ───────────── */
const STEPS = [500, 1000, 2000, 5000, 10000, 15000, 20000, 24000, 25000, 30000, 40000, 49000, 50000, 60000, 75000, 90000, 100000, 110000, 150000, 200000];
function CountOdds() {
  const [pre, setPre] = useState(27); const [k, setK] = useState(13); const [pmn, setPmn] = useState(92); const [use, setUse] = useState<'count' | 'pmn'>('count'); const w = STEPS[clamp(k, 0, STEPS.length - 1)]; const lr = use === 'count' ? countLR(w) : pmnLR(pmn); const p = post(pre / 100, lr); const n = Math.round(p * 100);
  return (
    <Frame id="count-odds" title="What the count is worth" sub="Set the chance before the tap, then the result. The curve shows every starting chance; the dot is your patient. Adults, native joint." src={['st-jama07', 'st-carp']}>
      <Presets items={[{ l: 'Emergency department, one hot joint', v: [27, 13] }, { l: 'Known gout, no fever', v: [5, 10] }, { l: 'Fever, diabetes, ulcer', v: [60, 7] }, { l: 'Recent joint surgery', v: [50, 17] }]} onPick={([a, b]) => { setPre(a); setK(b); setUse('count'); }} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Plot x={[0, 100]} y={[0, 100]} xTicks={[0, 20, 40, 60, 80, 100]} yTicks={[0, 20, 40, 60, 80, 100]} xLabel="chance before the tap, %" yLabel="chance after, %" h={260} title={`Chance of infection before and after: ${pre}% becomes ${n}%`}>
          {(sx, sy) => <g><rect x={sx(0)} y={sy(100)} width={sx(100) - sx(0)} height={sy(39) - sy(100)} fill={RED} fillOpacity={0.1} /><rect x={sx(0)} y={sy(5)} width={sx(100) - sx(0)} height={sy(0) - sy(5)} fill={GREEN} fillOpacity={0.18} /><line x1={sx(0)} y1={sy(0)} x2={sx(100)} y2={sy(100)} stroke="currentColor" strokeOpacity={0.35} strokeDasharray="4 4" /><path d={pathOf(Array.from({ length: 51 }, (_, i) => [i * 2, post(i / 50, lr) * 100] as [number, number]), sx, sy)} fill="none" stroke={VIOLET} strokeWidth={2.6} /><path d={`M${sx(pre)},${sy(0)}V${sy(p * 100)}H${sx(0)}`} fill="none" stroke={BLUE} strokeDasharray="3 3" /><circle cx={sx(pre)} cy={sy(p * 100)} r={5.5} fill={BLUE} /><text x={sx(99)} y={sy(42)} textAnchor="end" fontSize={10} fill="currentColor">treat above 39%</text></g>}
        </Plot>
        <div className="min-w-0 space-y-3">
          <Slider label="Chance before the tap" value={pre} min={1} max={90} unit="%" onChange={setPre} />
          <Segmented label="Result to use" value={use} onChange={setUse} options={[{ v: 'count', l: 'White count' }, { v: 'pmn', l: 'Neutrophils' }]} />
          {use === 'count' ? <Slider label="White cells" value={k} min={0} max={STEPS.length - 1} onChange={setK} unit="" hint={`${w.toLocaleString('en-US')} per µL (the slider moves in steps)`} /> : <Slider label="Neutrophils" value={pmn} min={10} max={99} unit="%" onChange={setPmn} />}
          <div className="grid grid-cols-3 gap-2"><Stat label="likelihood ratio" value={lr} /><Stat label="before" value={`${pre}%`} /><Stat label="after" value={`${n}%`} tone={n >= 39 ? RED : n > 5 ? AMBER : GREEN} /></div>
        </div>
      </div>
      <div className="mt-3 space-y-3">
        <Crowd n={100} groups={[{ count: n, label: 'infected', hue: 350 }]} title={`Of 100 people like this, ${n} have an infected joint`} />
        <Verdict tone={n >= 39 ? 'stop' : n > 5 ? 'warn' : 'info'} title={n >= 39 ? 'Treat now, sort out later' : n > 5 ? 'Not settled: culture, watch, and think again' : 'Unlikely, if the story agrees'}>Odds before × ratio = odds after: {round(pre / (100 - pre), 2)} × {lr} = {round((pre / (100 - pre)) * lr, 2)}. {use === 'count' && w >= 25000 && w < 50000 ? 'Between 25,000 and 50,000 the count tells you nothing: the ratio is 1.' : use === 'count' && w > 100000 ? 'Above 100,000 the pooled ratio is 28 (12 to 66).' : use === 'count' && w >= 50000 ? 'The often quoted 7.7 covers everyone over 50,000; for 50,000 to 100,000 alone it is 3.59.' : ''} Count and neutrophils come from the same drop and rise together, so do not multiply both. The 5% and 39% lines are one published estimate, not a law.</Verdict>
      </div>
    </Frame>
  );
}

/* ───────────── 3c. a few drops ───────────── */
function WhichTube() {
  const [seed, setSeed] = useState(3); const [order, setOrder] = useState<Tube[]>([]); const drops = dropsOf(seed); const r = pour(order, drops); const best = pour(['culture', 'gram', 'crystal', 'count', 'chem'], drops); const done = order.length === TUBE.length || (order.length > 0 && TUBE.every((t) => order.includes(t) || TUBES[t].need > r.left)); const same = TUBE.every((t) => r.got[t] === best.got[t]);
  return (
    <Frame id="which-tube" title="Only a few drops" sub="A small joint gave little fluid. Tap the tests in the order you would fill them. Needs per test are teaching values, counted in drops." src={['st-nbk', 'st-band', 'st-shmer']}>
      <svg viewBox="0 0 360 150" className="h-auto w-full" role="img" aria-label={`${r.left} of ${drops} drops left`}>
        <title>{`${r.left} of ${drops} drops left`}</title>
        {Array.from({ length: drops }, (_, i) => <path key={i} transform={`translate(${14 + (i % 20) * 17} ${12 + Math.floor(i / 20) * 18})`} d="M0,-6Q5,1 0,6Q-5,1 0,-6Z" fill={i < r.left ? 'hsl(48 85% 55%)' : 'currentColor'} fillOpacity={i < r.left ? 1 : 0.12} />)}
        {TUBE.map((t, i) => { const x = 14 + i * 70; const on = r.got[t]; return <g key={t}><rect x={x + 14} y={56} width={24} height={10} rx={3} fill={TUBES[t].cap} /><path d={`M${x + 16},66V110Q${x + 26},122 ${x + 36},110V66Z`} fill="none" stroke="currentColor" strokeOpacity={0.5} strokeWidth={1.5} />{on && <path d={`M${x + 17},84V110Q${x + 26},120 ${x + 35},110V84Z`} fill="hsl(48 85% 55%)" />}<text x={x + 26} y={136} textAnchor="middle" fontSize={10} fill="currentColor">{t === 'chem' ? 'Chemistry' : TUBES[t].name}</text><text x={x + 26} y={148} textAnchor="middle" fontSize={10} className="fill-current text-muted-foreground">{TUBES[t].need} drop{TUBES[t].need > 1 ? 's' : ''}</text></g>; })}
      </svg>
      <div className="mt-3 flex flex-wrap gap-1.5">{TUBE.map((t) => <Chip key={t} on={order.includes(t)} disabled={order.includes(t)} onClick={() => setOrder((o) => [...o, t])}>{order.includes(t) ? `${order.indexOf(t) + 1}. ` : ''}{TUBES[t].name}{r.lost.includes(t) ? ' (not enough)' : ''}</Chip>)}</div>
      <div className="mt-3 space-y-3">
        {done && <Verdict tone={same ? 'ok' : 'warn'} title={same ? 'Nothing important was lost' : `You gave up: ${TUBE.filter((t) => best.got[t] && !r.got[t]).map((t) => TUBES[t].name.toLowerCase()).join(', ')}`}>{TUBE.filter((t) => r.got[t]).map((t) => `${TUBES[t].name}: ${TUBES[t].why}`).join('. ')}. The order that keeps most: culture, Gram stain, crystals, count, and chemistry only if fluid is plentiful.</Verdict>}
        <p className="text-xs text-muted-foreground">Sterile tube or culture bottle first. Count in EDTA (lavender). Crystals in sodium heparin (green) or straight on a slide; lithium heparin and oxalate make false crystals.</p>
        <div className="flex flex-wrap gap-2"><Button variant="soft" onClick={() => setOrder([])}><RotateCcw className="h-4 w-4" /> Pour again</Button><Next onClick={() => { setSeed((s) => s + 1); setOrder([]); }}>Next joint</Next></div>
      </div>
    </Frame>
  );
}

/* ───────────── 3d. injection plan ───────────── */
function InjectPlan() {
  const [id, setId] = useState('knee-l'); const [kid, setKid] = useState(false); const [kg, setKg] = useState(20); const [ago, setAgo] = useState(7); const [first, setFirst] = useState(false); const [bad, setBad] = useState({ skin: false, hot: false, surgery: false, sugar: false, thin: false });
  const base = id.split('-')[0]; const S = SHOT[base] ?? SHOT.knee; const dose = kidDose(base, kg); const only = Object.keys(JOINT).filter((j) => { const s = SHOT[j.split('-')[0]]; return s && (kid ? s.kid : s.adult); });
  const wait = first ? 0 : Math.max(0, 13 - ago); const stop = bad.skin || bad.hot; const surg = bad.surgery && !kid; const turn = (k: keyof typeof bad) => (v: boolean) => setBad((b) => ({ ...b, [k]: v })); const X = (w: number) => 20 + clamp(w, 0, 26) * 12.3;
  return (
    <Frame id="inject-plan" title="Plan the injection" sub="Pick the joint, the person and the calendar. Joints shown are those with a dose in the sources." src={['st-inj23', 'st-hexa21', 'st-tka23', 'st-doac', 'st-rest']}>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="min-w-0 space-y-2"><JointMap marks={{ [id]: 'both' }} only={only} title={`Joint chosen: ${JOINT[id]?.name ?? S.name}`} onPick={setId} /><Segmented label="Who" value={kid ? 'kid' : 'adult'} onChange={(v) => { setKid(v === 'kid'); if (!(v === 'kid' ? SHOT[base]?.kid : SHOT[base]?.adult)) setId('knee-l'); }} options={[{ v: 'adult', l: 'Adult' }, { v: 'kid', l: 'Child with juvenile arthritis' }]} /></div>
        <div className="min-w-0 space-y-3">
          {kid && <Slider label="Weight" value={kg} min={8} max={50} unit=" kg" onChange={setKg} hint={`${round(kg * 2.205)} lb`} />}
          <div className="rounded-xl border p-3 text-sm"><div className="text-xs text-muted-foreground">{JOINT[id]?.name ?? S.name}</div><div className="text-lg font-bold">{kid ? `${dose ?? ''} mg triamcinolone hexacetonide` : `${S.adult ? (S.adult[0] === S.adult[1] ? S.adult[0] : `${S.adult[0]} to ${S.adult[1]}`) : ''} mg triamcinolone acetonide`}</div><p className="mt-1 text-xs text-muted-foreground">{kid ? `${S.kid} mg/kg × ${kg} kg. The study names no maximum: check your unit's ceiling before a heavier child.` : `Needle ${S.needle}. Of the 40 mg/mL strength, 20 mg is 0.5 mL. In recent studies 20 mg did as well as 40 mg.`}</p></div>
          <Toggle label="First injection in this joint" on={first} onChange={setFirst} />
          {!first && <Slider label="Last injection" value={ago} min={0} max={26} unit=" weeks ago" onChange={setAgo} />}
          <Toggle label="Broken or infected skin over it" on={bad.skin} onChange={turn('skin')} /><Toggle label="Hot joint, or fluid not yet read" on={bad.hot} onChange={turn('hot')} />
          {!kid && <Toggle label="Replacement of this joint within 3 months" on={bad.surgery} onChange={turn('surgery')} />}<Toggle label="Diabetes" on={bad.sugar} onChange={turn('sugar')} /><Toggle label="Takes a blood thinner" on={bad.thin} onChange={turn('thin')} />
        </div>
      </div>
      {!first && <svg viewBox="0 0 360 58" className="mt-3 h-auto w-full" role="img" aria-label={`Last injection ${ago} weeks ago; next possible in ${wait} weeks`}><title>{`Last injection ${ago} weeks ago; next possible in ${wait} weeks`}</title><rect x={20} y={20} width={320} height={12} rx={6} className="fill-muted" /><rect x={20} y={20} width={X(13) - 20} height={12} rx={6} fill={AMBER} fillOpacity={0.55} /><rect x={X(13)} y={20} width={340 - X(13)} height={12} rx={6} fill={GREEN} fillOpacity={0.45} /><circle cx={20} cy={26} r={6} fill={RED} /><path d={`M${X(ago)},12V40`} stroke="currentColor" strokeWidth={2.5} /><g fontSize={10.5} fill="currentColor"><text x={8} y={52}>last</text><text x={X(13)} y={52} textAnchor="middle">3 months</text><text x={clamp(X(ago), 20, 330)} y={9} textAnchor="middle">today</text></g></svg>}
      <div className="mt-3"><Verdict tone={stop ? 'stop' : surg || wait > 0 ? 'warn' : 'ok'} title={stop ? 'No steroid today' : surg ? 'Not this close to surgery' : wait > 0 ? `Wait ${wait} more week${wait === 1 ? '' : 's'}` : 'Can go ahead'}>
        {stop ? (bad.hot ? 'Tap it, read the fluid, wait for the culture. Steroid in an infected joint feeds the infection.' : 'Choose clean skin or wait until it heals.') : surg ? 'Within 3 months before a knee replacement the odds of an infected prosthesis were 1.26 times higher (1.06 to 1.50).' : wait > 0 ? 'More often than every 3 months costs cartilage and tendon. If it does not last 3 months, the plan needs more than injections.' : 'Look at the fluid you draw first: if it is cloudy without a known cause, send it and hold the steroid.'}
        {bad.sugar && ' Diabetes: sugars can run high for hours to almost 2 weeks; plan extra checks.'}{bad.thin && ' Blood thinner: no bleeds in 1,050 procedures on direct oral anticoagulants; no need to hold it. Press longer.'} <b>After:</b> rest the joint for a day (earlier knee trials did better with 24 hours of rest), expect soreness for a day or two in 3 to 25 of 100, and come back the same day for fever or a joint that gets worse.
      </Verdict></div>
    </Frame>
  );
}

/* ───────────── 4a. against the clock ───────────── */
/** First person on the page: a stable adult or child with an infected native joint. */
const HOT0 = Array.from({ length: 40 }, (_, i) => i + 1).find((s) => hotPt(s).kind === 'well') ?? 1;
const clockText = (m: number) => `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min`;
function HotKnee({ loss, metal, pus }: { loss: number; metal: boolean; pus: number }) {
  const t = 11 * (1 - loss / 100); const steel = 'hsl(212 14% 62%)';
  return (
    <svg viewBox="0 0 360 220" className="h-auto w-full" role="img" aria-label={metal ? 'Artificial knee in section' : `Knee in section, cartilage matrix lost ${Math.round(loss)} percent`}>
      <title>{metal ? 'Artificial knee in section' : `Knee in section, cartilage matrix lost ${Math.round(loss)} percent`}</title>
      <path d="M96,0Q84,60 66,104Q70,160 98,220H262Q290,160 294,104Q276,60 264,0Z" fill="hsl(22 45% 72%)" fillOpacity={0.55} />
      <path d="M112,62Q74,84 78,112Q80,146 116,154H244Q280,146 282,112Q286,84 248,62Z" fill={`hsl(${52 - 4 * pus} ${55 + 20 * pus}% ${84 - 20 * pus}%)`} stroke="hsl(352 50% 50%)" strokeWidth={3 + 4 * pus} />
      <path d="M132,0H228Q230,40 254,62Q264,92 236,102Q206,108 180,96Q154,108 124,102Q96,92 106,62Q130,40 132,0Z" fill={BONE} stroke={BONE_L} strokeWidth={1.5} /><path d="M106,136H254Q256,160 226,220H134Q104,160 106,136Z" fill={BONE} stroke={BONE_L} strokeWidth={1.5} />
      {metal ? <g><path d="M104,72Q100,104 126,106Q154,112 180,100Q206,112 234,106Q260,104 256,72" fill="none" stroke={steel} strokeWidth={9} strokeLinecap="round" /><rect x={104} y={129} width={152} height={8} rx={3} fill={steel} /><rect x={174} y={134} width={12} height={46} rx={5} fill={steel} /><rect x={108} y={118} width={144} height={10} rx={4} fill="hsl(200 30% 90%)" stroke="hsl(200 20% 60%)" /></g>
        : <g fill="none" stroke="hsl(204 65% 62%)" strokeLinecap="round"><path d="M106,74Q102,102 126,104Q154,110 180,98Q206,110 234,104Q258,102 254,74" strokeWidth={Math.max(1.5, t)} /><path d="M110,136H250" strokeWidth={Math.max(1.5, t)} /></g>}
      <g fill="hsl(265 60% 38%)">{Array.from({ length: Math.round(pus * 26) }, (_, i) => <circle key={i} cx={92 + ((i * 47) % 178)} cy={i % 2 ? 118 + ((i * 7) % 9) : 78 + ((i * 13) % 42)} r={2} opacity={i % 2 || (i * 47) % 178 < 14 || (i * 47) % 178 > 164 ? 1 : 0} />)}</g>
      <g fontSize={11} fill="hsl(38 40% 22%)"><text x={180} y={36} textAnchor="middle">femur</text><text x={180} y={200} textAnchor="middle">tibia</text></g>
    </svg>
  );
}
function HotJointSim() {
  const [seed, setSeed] = useState(HOT0); const [ev, setEv] = useState<{ a: Act; t: number }[]>([]); const [now, setNow] = useState(0); const [end, setEnd] = useState(false); const [score, setScore] = useState([0, 0]);
  const p = useMemo(() => hotPt(seed), [seed]); const did = (a: Act) => ev.find((e) => e.a === a); const sick = p.kind === 'well' || p.kind === 'ill'; const start = 14;
  const abx = did('abx')?.t; const h = start + (abx ?? now) / 60; const loss = sick ? matrixLoss(h) : 0; const pus = p.kind === 'gout' ? 0.35 : p.kind === 'metal' ? 0.4 : did('wash') ? 0.1 : abx !== undefined ? 0.5 : clamp(0.5 + now / 1800, 0.5, 1);
  const act = (a: Act) => { if (end || did(a)) return; const t = Math.min(4320, now + ACTS[a].min); setNow(t); setEv((v) => [...v, { a, t }]); if (a === 'home') finish([...ev, { a, t }]); };
  const finish = (list: { a: Act; t: number }[]) => { if (end) return; setEnd(true); const r = review(p, list); setScore(([a, b]) => [a + r.filter((x) => x.ok).length, b + r.length]); };
  const res = review(p, ev); const say: Partial<Record<Act, string>> = { blood: sick ? 'CRP 160 mg/L. Cultures are growing in the machine.' : p.kind === 'gout' ? 'CRP 48 mg/L. Cultures sent.' : 'CRP 38 mg/L. Cultures sent.', tap: p.kind === 'metal' ? 'Cloudy fluid from a knee that you should not have entered.' : `Fluid: ${p.lab}.`, film: p.kind === 'metal' ? 'A thin dark line around the tibial part: it may be loose.' : 'Swelling, no fracture.', mri: 'Fluid and a thick lining. It cannot tell pus from gout.', abx: 'Running.', surgeon: p.kind === 'metal' ? '"Send them to me now. No needle, no antibiotic yet."' : '"Call me with the fluid. The operating room can be ready."', wash: 'Rinsed, samples taken.', home: 'Gone.' };
  return (
    <Frame id="hot-joint-sim" title="The hot joint against the clock" sub="Each step costs time. Choose the order for this person, then ask for the review. Blue is cartilage; its loss follows one rabbit study and is a teaching model." src={['st-sanjo', 'st-pids', 'st-rabbit', 'st-afp21', 'st-pji']}>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <HotKnee loss={loss} metal={p.kind === 'metal'} pus={pus} />
          <div className="grid grid-cols-2 gap-2"><Stat label="since arrival" value={clockText(now)} /><Stat label={sick ? 'cartilage matrix lost by week 3' : 'cartilage at risk now'} value={sick ? `${Math.round(loss)}%` : 'little'} tone={loss > 50 ? RED : loss > 18 ? AMBER : GREEN} /></div>
        </div>
        <div className="min-w-0 space-y-3">
          <p className="text-sm"><b>{p.age}-year-old{p.child ? ' child' : ''}:</b> {p.who}. {p.signs}.</p>
          <div className="flex flex-wrap gap-1.5">{(Object.keys(ACTS) as Act[]).map((a) => <Chip key={a} on={!!did(a)} disabled={end || !!did(a)} onClick={() => act(a)}>{ACTS[a].name} <span className="text-muted-foreground">{ACTS[a].min} min</span></Chip>)}<Chip on={false} disabled={end || now >= 4320} onClick={() => setNow((n) => Math.min(4320, n + 360))}>Wait 6 hours</Chip></div>
          <ol className="space-y-1 text-sm" aria-live="polite">{ev.map((e) => <li key={e.a} className="flex gap-2"><span className="w-20 shrink-0 text-xs tabular-nums leading-5 text-muted-foreground">{clockText(e.t)}</span><span><b>{ACTS[e.a].name}.</b> {say[e.a]}</span></li>)}</ol>
        </div>
      </div>
      <div className="mt-3 space-y-3">
        {end && <Verdict tone={res.every((r) => r.ok) ? 'ok' : res.filter((r) => !r.ok).length > 1 ? 'stop' : 'warn'} title={{ well: 'Septic arthritis, stable', ill: 'Septic arthritis with sepsis', gout: 'Gout', metal: 'Infected artificial knee' }[p.kind]}><ul className="space-y-1">{res.map((r) => <li key={r.t}>{r.ok ? '✓' : '✗'} {r.t}</li>)}</ul></Verdict>}
        <div className="flex flex-wrap items-center gap-2"><Button disabled={end || ev.length === 0} onClick={() => finish(ev)}>Review my order</Button><Button variant="soft" onClick={() => { setEv([]); setNow(0); setEnd(false); }}><RotateCcw className="h-4 w-4" /> Same person again</Button><Next onClick={() => { setSeed((s) => s + 1); setEv([]); setNow(0); setEnd(false); }} /><span className="text-xs text-muted-foreground" aria-live="polite">{score[0]} of {score[1]} points</span></div>
      </div>
    </Frame>
  );
}

/* ───────────── 4b. one score, four hospitals ───────────── */
const HIP = ['Fever', 'Will not bear weight', 'ESR 40 or more', 'White count over 12,000'];
function KocherLab() {
  const [on, setOn] = useState([true, true, false, true]); const [crp, setCrp] = useState(true); const [prev, setPrev] = useState(10); const n = on.filter(Boolean).length; const five = n + (crp ? 1 : 0); const here = post(prev / 100, LUHM_LR) * 100;
  const bars: { l: string; v: number | null; note: string }[] = [{ l: 'Boston 1999', v: KOCHER[n], note: 'where the score was made' }, { l: 'St. Louis 2004', v: n === 4 ? 59 : null, note: 'published for 4 findings' }, { l: 'Philadelphia 2006, with CRP', v: CAIRD[five] ?? null, note: 'published for 3 to 5; only 48 children' }, { l: 'Preston 2010, with CRP', v: five === 5 ? 59.9 : null, note: 'published for all 5' }];
  return (
    <Frame id="kocher-lab" title="One hip score, four hospitals" sub="Tap what the child has. The same findings meant different things in different places." src={['st-koch99', 'st-luhm', 'st-caird', 'st-sultan', 'st-koch04']}>
      <Presets items={[{ l: 'After a cold, limping', v: { o: [false, false, false, false], c: false } }, { l: 'Fever, will not walk', v: { o: [true, true, false, false], c: true } }, { l: 'All of them', v: { o: [true, true, true, true], c: true } }]} onPick={(v) => { setOn(v.o); setCrp(v.c); }} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="min-w-0 space-y-2">{HIP.map((l, i) => <Toggle key={l} label={l} on={on[i]} onChange={(v) => setOn((o) => o.map((x, k) => (k === i ? v : x)))} />)}<Toggle label="CRP over 20 mg/L (2 mg/dL)" on={crp} onChange={setCrp} hint="Added in later studies" /></div>
        <div className="min-w-0 space-y-3" aria-live="polite">{bars.map((b) => <div key={b.l} className="text-xs"><div className="flex justify-between gap-2"><b>{b.l}</b><span className="tabular-nums">{b.v === null ? 'no figure' : `${b.v < 1 ? 'under 0.2' : b.v}%`}</span></div><div className="mt-1 h-4 overflow-hidden rounded bg-muted"><div className="h-full rounded transition-all" style={{ width: `${b.v ?? 0}%`, background: (b.v ?? 0) > 50 ? RED : (b.v ?? 0) >= 20 ? AMBER : GREEN }} /></div><span className="text-muted-foreground">{b.note}</span></div>)}</div>
      </div>
      <div className="mt-4 space-y-3 border-t pt-3">
        <Slider label="In your clinic, irritable hips that are infected" value={prev} min={1} max={50} unit="%" onChange={setPrev} hint="Now give a child there all four findings" />
        <Crowd n={100} groups={[{ count: here, label: 'infected', hue: 350 }]} title={`Of 100 such children ${Math.round(here)} are infected`} />
        <Verdict tone={n >= 3 || five >= 3 ? 'stop' : n === 0 && !crp ? 'ok' : 'warn'} title={n === 0 && !crp ? 'Observe, with a plan to return' : n >= 3 || five >= 3 ? 'Ultrasound and tap now' : 'Ultrasound, then decide on the tap'}>In St. Louis 47 of 165 hips were infected and four findings gave 59%, a ratio of about {round(LUHM_LR, 1)}. With {prev}% infected to begin with, four findings give {round(here)}%. A score sorts children for ultrasound; it does not replace the needle. Kingella often scores low.</Verdict>
      </div>
    </Frame>
  );
}

/* ───────────── 4c. germ by age ───────────── */
function BugByAge() {
  const [i, setI] = useState(3); const [kg, setKg] = useState(11); const [o, setO] = useState({ ill: false, sex: false, frail: false }); const A = AGES[clamp(i, 0, AGES.length - 1)]; const r = germs(A.y, o); const col = [RED, AMBER, VIOLET, BLUE];
  const typical = [3.5, 6, 8.5, 11, 14, 20, 37, 62]; const go = (k: number) => { setI(k); if (k < 8) setKg(Math.round(typical[k])); };
  return (
    <Frame id="bug-by-age" title="Which germ at which age" sub="Slide through life. Dot size is how strongly to plan for that germ: a teaching weight, not a count." src={['st-afp21', 'st-king', 'st-pids', 'st-tch', 'st-ucsf']}>
      <Presets items={[{ l: 'Toddler in daycare', v: 3 }, { l: 'Sexually active, 24', v: 8 }, { l: 'Frail, 86', v: 12 }]} onPick={(k) => { go(k); setO({ ill: false, sex: k === 8, frail: k === 12 }); }} />
      <div className="grid gap-4 sm:grid-cols-2">
        <svg viewBox="0 0 360 214" className="h-auto w-full" role="img" aria-label={`Germs to plan for at ${A.l}: ${r.g.map((g) => g.name).join(', ')}`}>
          <title>{`Germs to plan for at ${A.l}: ${r.g.map((g) => g.name).join(', ')}`}</title>
          {r.g.slice(0, 4).map((g, k) => { const y = 26 + k * 46; const R = 6 + g.w * 14; return <g key={g.name}><circle cx={30} cy={y} r={R} fill={col[k]} fillOpacity={0.25} stroke={col[k]} strokeWidth={2} />{g.name.startsWith('Gram') || g.name.startsWith('King') ? [0, 1].map((q) => <rect key={q} x={24 + q * 7} y={y - 5} width={4} height={10} rx={2} fill={col[k]} />) : [0, 1, 2].map((q) => <circle key={q} cx={26 + q * 4.5} cy={y + (q % 2) * 4 - 2} r={2.4} fill={col[k]} />)}<text x={60} y={y - 1} fontSize={13} fontWeight={700} fill="currentColor">{g.name}</text><text x={60} y={y + 13} fontSize={10.5} className="fill-current text-muted-foreground">{g.why}</text></g>; })}
        </svg>
        <div className="min-w-0 space-y-3">
          <Slider label={`Age: ${A.l}`} value={i} min={0} max={AGES.length - 1} onChange={go} hint="The slider moves in steps" />
          <Toggle label="Looks ill, or MRSA is common here" on={o.ill} onChange={(v) => setO({ ...o, ill: v })} />
          {A.y >= 13 && <Toggle label="Sexually active, new partner" on={o.sex} onChange={(v) => setO({ ...o, sex: v })} />}
          <Toggle label="Weak immunity or injection drug use" on={o.frail} onChange={(v) => setO({ ...o, frail: v })} />
          {r.kid && <Slider label="Weight" value={kg} min={3} max={90} unit=" kg" onChange={setKg} hint={`${round(kg * 2.205)} lb`} />}
        </div>
      </div>
      <div className="mt-3"><Verdict tone={o.ill ? 'stop' : 'info'} title={r.drug}>{r.kid ? <>Cefazolin 50 mg/kg × {kg} kg = <b>{cefazolin(kg).toLocaleString('en-US')} mg IV every 8 hours</b>{kg > 40 ? ' (maximum 2 g a dose)' : ''}.{o.ill && <> Vancomycin 15 mg/kg = <b>{vanco(kg).toLocaleString('en-US')} mg IV every 6 to 8 hours</b>, then by blood levels.</>}{A.y >= 0.5 && A.y <= 4 && ' Vancomycin or clindamycin alone would miss Kingella.'}{o.frail && ' Weak immunity: ask infectious diseases about wider cover.'}{o.sex && ' Gonococcal risk: swab all exposed sites and use ceftriaxone.'}</> : A.y < 0.085 ? 'Fever may be absent; the only sign may be a limb that does not move. Lumbar puncture and full cultures are often part of the work-up.' : <>Dose vancomycin by weight, kidney function and levels. {o.sex ? 'For proven gonococcal arthritis: ceftriaxone 1 g every 24 hours, at least 7 days in all, plus doxycycline unless chlamydia is excluded.' : 'Where MRSA is rare, Europe starts cefazolin or cloxacillin plus ceftriaxone.'}</>} Culture first, then narrow.</Verdict></div>
    </Frame>
  );
}

/* ───────────── 4d. Lyme knee ───────────── */
function LymeKnee() {
  const [land, setLand] = useState<Land>('travel'); const [y, setY] = useState(9); const [kg, setKg] = useState(29); const [anc, setAnc] = useState(5.2); const [esr, setEsr] = useState(28); const [sero, setSero] = useState<Sero>('none'); const [ill, setIll] = useState(false);
  const r = lymePlan(land, anc, esr, sero, ill); const d = lymeDose(y, kg); const X = (v: number) => 44 + (clamp(v, 0, 20) / 20) * 300, Y = (v: number) => 176 - (clamp(v, 0, 100) / 100) * 160;
  return (
    <Frame id="lyme-knee" title="One swollen knee in tick season" sub="Where was the child, what does the blood say, which antibody step is back? The two blood cut-offs come from children with a swollen knee in Lyme states." src={['st-lyme', 'st-lymeknee', 'st-lymemap']}>
      <Presets items={[{ l: 'August in Vermont', v: 'a' }, { l: 'Never left Florida', v: 'b' }, { l: 'Hot knee, high ESR', v: 'c' }, { l: 'Both tests positive', v: 'd' }]} onPick={(v) => { setIll(v === 'c'); setLand(v === 'b' ? 'none' : v === 'c' ? 'high' : 'travel'); setAnc(v === 'c' ? 14.5 : 5.2); setEsr(v === 'c' ? 66 : 28); setSero(v === 'd' ? 'two' : 'none'); }} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="min-w-0 space-y-2">
          <svg viewBox="0 0 360 214" className="h-auto w-full" role="img" aria-label={`Neutrophils ${anc} thousand, ESR ${esr}: ${anc >= 10 || esr >= 40 ? 'high' : 'low'} risk of septic arthritis`}>
            <title>{`Neutrophils ${anc} thousand, ESR ${esr}: ${anc >= 10 || esr >= 40 ? 'high' : 'low'} risk of septic arthritis`}</title>
            <rect x={X(0)} y={Y(100)} width={X(20) - X(0)} height={Y(0) - Y(100)} fill={RED} fillOpacity={0.14} /><rect x={X(0)} y={Y(40)} width={X(10) - X(0)} height={Y(0) - Y(40)} fill="hsl(var(--card))" /><rect x={X(0)} y={Y(40)} width={X(10) - X(0)} height={Y(0) - Y(40)} fill={GREEN} fillOpacity={0.25} stroke={GREEN} />
            <g fontSize={11} fill="currentColor"><text x={X(0.4)} y={Y(4)}>0 of 278 septic</text><text x={X(10)} y={Y(74)} textAnchor="middle">all septic knees lay in this zone</text></g>
            <g fontSize={10} className="fill-current text-muted-foreground">{[0, 5, 10, 15, 20].map((v) => <text key={v} x={X(v)} y={190} textAnchor="middle">{v}</text>)}{[0, 40, 100].map((v) => <text key={v} x={38} y={Y(v) + 3} textAnchor="end">{v}</text>)}<text x={194} y={206} textAnchor="middle">neutrophils, thousand per µL</text><text x={12} y={96} textAnchor="middle" transform="rotate(-90 12 96)">ESR, mm/h</text></g>
            <circle cx={X(anc)} cy={Y(esr)} r={7} fill={BLUE} stroke="hsl(var(--card))" strokeWidth={2} />
          </svg>
          <Slider label="Neutrophils" value={anc} min={1} max={20} step={0.2} unit=" thousand" onChange={setAnc} /><Slider label="ESR" value={esr} min={2} max={100} unit=" mm/h" onChange={setEsr} />
        </div>
        <div className="min-w-0 space-y-3">
          <Segmented label="Where, in the last months" value={land} onChange={setLand} options={[{ v: 'high', l: 'Lives in a Lyme state' }, { v: 'travel', l: 'Florida, traveled there' }, { v: 'none', l: 'Florida only' }]} />
          <Segmented label="Lyme antibodies" value={sero} onChange={setSero} options={[{ v: 'none', l: 'Not sent' }, { v: 'neg', l: 'Negative' }, { v: 'one', l: 'Step 1 +' }, { v: 'two', l: 'Both +' }]} />
          <Toggle label="Looks ill, or will not let you move the knee" on={ill} onChange={setIll} />
          <Slider label="Age" value={y} min={2} max={60} unit=" years" onChange={setY} /><Slider label="Weight" value={kg} min={10} max={100} unit=" kg" onChange={setKg} />
        </div>
      </div>
      <div className="mt-3 space-y-3">
        <Verdict tone={r.tone} title={r.title}>{r.body}{r.treat && <> {y >= 18 ? 'Doxycycline 100 mg twice daily, or amoxicillin 500 mg three times daily, or cefuroxime 500 mg twice daily.' : <>{d.doxy !== null && `Doxycycline ${d.doxy} mg twice daily, or `}{d.doxy === null ? 'Amoxicillin' : 'amoxicillin'} {d.amox} mg three times daily, or cefuroxime {d.cefu} mg twice daily{d.doxy === null ? ' (CDC lists no doxycycline for this course under 8 years)' : ''}. Round to a dose you can give.</>} Some swelling can outlast the course: wait or give one more course; after two, rheumatology.</>}</Verdict>
        <p className="text-xs text-muted-foreground">Lyme states: Connecticut, Delaware, Maine, Maryland, Massachusetts, Minnesota, New Hampshire, New Jersey, New York, Pennsylvania, Rhode Island, Vermont, Virginia, West Virginia, Wisconsin, and Washington DC. They reported 95.5% of 62,551 cases in 2022.</p>
      </div>
    </Frame>
  );
}

export const TOOLS_ST: Record<string, () => ReactElement> = {
  'pattern-reader': () => <PatternReader />,
  'stiff-clock': () => <StiffClock />,
  'clue-board': () => <ClueBoard />,
  'swelling-sorter': () => <SwellingSorter />,
  'joint-or-not': () => <JointOrNot />,
  'gals-walk': () => <GalsWalk />,
  'fluid-bench': () => <FluidBench />,
  'count-odds': () => <CountOdds />,
  'which-tube': () => <WhichTube />,
  'inject-plan': () => <InjectPlan />,
  'hot-joint-sim': () => <HotJointSim />,
  'kocher-lab': () => <KocherLab />,
  'bug-by-age': () => <BugByAge />,
  'lyme-knee': () => <LymeKnee />,
};
