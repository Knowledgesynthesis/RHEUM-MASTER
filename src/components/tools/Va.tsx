/* eslint-disable react-refresh/only-export-components */
import { useMemo, useState, type ReactElement, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { RotateCcw, Shuffle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Segmented, Slider, Toggle, Verdict } from '@/components/ui/Controls';
import { Trend, Key } from '@/components/care/Trend';
import { Crowd } from '@/components/care/Crowd';
import { JointMap } from '@/components/joint/JointMap';
import { VesselTree, VESSEL, type VesselMark } from '@/components/joint/VesselTree';
import { both, type Marks } from '@/lib/joints';
import { rng } from '@/lib/skin';
import { cn, ink, wordTone } from '@/lib/utils';
import { Frame, Stat } from './Frame';
import {
  ARMS, BANDS, GIRDLE, HUNT, LR, SCAN, SITES, SIZE_TEST, armDiff, bloodLR, chain, eyeRisk, feel, gcaYear, girdlePt, haloPt, hits, huntPt, lrNeg, lrPos, lvvPt, mimicPt, need, plan15, pmrPt, pmrScore, pmrState, segAt, signPt, takScore, taper, total,
  type Arm, type Band, type Girdle, type Lvv, type Size, type Wall,
} from '@/lib/clinical/va';

const RED = 'hsl(350 72% 50%)';
const GREEN = 'hsl(150 60% 38%)';
const AMBER = 'hsl(32 92% 40%)';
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
const Rows = ({ rows }: { rows: [string, ReactNode][] }) => <dl className="grid grid-cols-2 gap-x-3 gap-y-1 text-sm">{rows.map(([a, b]) => <div key={a} className="flex min-w-0 flex-wrap justify-between gap-x-2 border-b border-dashed py-0.5"><dt className="text-muted-foreground">{a}</dt><dd className="font-medium tabular-nums">{b}</dd></div>)}</dl>;

/* ───────────── 1a. the vessel ladder ───────────── */
const KIND: Record<Band['kind'], { hue: number; name: string; text: string }> = {
  granuloma: { hue: 268, name: 'Granuloma', text: 'Macrophages fuse into giant cells inside the wall. The lining grows until the lumen closes.' },
  necrosis: { hue: 20, name: 'Death of a wall segment', text: 'One side of the wall dies. It clots, or it bulges into an aneurysm.' },
  anca: { hue: 350, name: 'ANCA', text: 'The antibody switches on neutrophils, which burst in the wall. A stain for antibody stays almost empty.' },
  complex: { hue: 205, name: 'Immune complex', text: 'Clumps of antibody and target stick in the wall and call in complement. A stain shows them.' },
  mixed: { hue: 46, name: 'Variable', text: 'Neutrophils around arteries and veins of every size.' },
};
function Cross({ kind }: { kind: Band['kind'] | null }) {
  const R = rng(5); const ring = (n: number, r: number, j = 3) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 + R() * 0.2; const q = r + (R() - 0.5) * j; return [60 + Math.cos(a) * q, 60 + Math.sin(a) * q] as const; });
  const lumen = kind === 'granuloma' ? 13 : kind === null ? 29 : 24;
  return (
    <svg viewBox="0 0 120 120" className="mx-auto h-auto w-full max-w-[150px]" role="img" aria-label="Vessel in cross-section">
      <title>{`Cross-section: ${kind ? KIND[kind].name : 'healthy vessel'}`}</title>
      <circle cx={60} cy={60} r={52} fill="hsl(28 60% 78%)" />
      <circle cx={60} cy={60} r={46} fill="hsl(352 48% 66%)" />
      {kind === 'necrosis' && <path d="M60,60L104,36A50,50 0 0 1 108,82Z" fill="hsl(330 60% 80%)" />}
      <circle cx={60} cy={60} r={34} fill="hsl(352 42% 78%)" />
      <circle cx={60} cy={60} r={lumen} fill="hsl(356 70% 42%)" />
      {kind === null && ring(6, 14, 14).map(([x, y], i) => <circle key={i} cx={x} cy={y} r={4} fill="hsl(356 75% 58%)" />)}
      {kind === 'granuloma' && ring(7, 33, 6).map(([x, y], i) => <g key={i}><ellipse cx={x} cy={y} rx={9} ry={6.5} fill="hsl(268 45% 70%)" stroke="hsl(268 45% 45%)" strokeWidth={0.8} />{[-4, -1.4, 1.4, 4].map((d) => <circle key={d} cx={x + d} cy={y - 2 + Math.abs(d) * 0.6} r={1.3} fill="hsl(268 60% 30%)" />)}</g>)}
      {kind === 'necrosis' && ring(26, 40, 14).filter(([x]) => x > 72).map(([x, y], i) => <circle key={i} cx={x} cy={y} r={2} fill="hsl(262 55% 38%)" />)}
      {(kind === 'anca' || kind === 'mixed') && ring(16, 36, 16).map(([x, y], i) => <g key={i} fill="hsl(262 55% 38%)"><circle cx={x - 1.6} cy={y} r={1.7} /><circle cx={x + 1.6} cy={y + 0.6} r={1.7} /><circle cx={x} cy={y - 1.8} r={1.6} /></g>)}
      {kind === 'complex' && ring(26, 31, 3).map(([x, y], i) => <circle key={i} cx={x} cy={y} r={2.5} fill="hsl(140 75% 45%)" stroke="hsl(140 75% 25%)" strokeWidth={0.5} />)}
      {(kind === 'anca' || kind === 'complex') && ring(9, 52, 9).map(([x, y], i) => <circle key={`r${i}`} cx={x} cy={y} r={3} fill="hsl(356 75% 48%)" />)}
    </svg>
  );
}
function VesselLadder() {
  const [s, setS] = useState(1); const [id, setId] = useState<string | null>(null);
  const seg = segAt(s); const on = hits(s); const b = BANDS.find((x) => x.id === id) ?? null;
  const X = (v: number) => 16 + (v / 6.4) * 328; const hh = (v: number) => 4 + 30 * Math.pow(1 - v / 6.4, 1.7) + (v > 5.4 ? (v - 5.4) * 3 : 0);
  const pts = Array.from({ length: 33 }, (_, i) => (i / 32) * 6.4); const tube = (k: number) => `M${pts.map((v) => `${X(v).toFixed(1)},${(44 - hh(v) * k).toFixed(1)}`).join('L')}L${[...pts].reverse().map((v) => `${X(v).toFixed(1)},${(44 + hh(v) * k).toFixed(1)}`).join('L')}Z`;
  const pick = (x: Band) => { setId(x.id); setS(Math.round(((x.lo + Math.min(6, x.hi)) / 2) * 5) / 5); };
  return (
    <Frame id="vessel-ladder" title="From aorta to venule" sub="Slide along the arterial tree. The bars that light up are the diseases that hit this size most. Tap a bar to see its mechanism." src={['va-chcc']}>
      <svg viewBox="0 0 360 262" className="h-auto w-full" role="group" aria-label="Vessel sizes and diseases">
        <title>{`Vessel sizes from the aorta to the venule, now at: ${seg.name}`}</title>
        <path d={tube(1)} fill="hsl(352 45% 70%)" /><path d={tube(0.72)} fill="hsl(356 68% 46%)" />
        <rect x={X(Math.max(0, s - 0.5))} y={6} width={X(Math.min(6.4, s + 0.5)) - X(Math.max(0, s - 0.5))} height={244} rx={6} fill="hsl(var(--primary))" fillOpacity={0.1} />
        <line x1={X(s)} x2={X(s)} y1={4} y2={250} stroke="hsl(var(--primary))" strokeWidth={1.8} />
        <g fontSize={9.5} fill="currentColor" className="text-muted-foreground">{['aorta', 'branch', 'organ', 'small', 'arteriole', 'capillary', 'venule'].map((t, i) => <text key={t} x={i === 0 ? 14 : Math.min(X(i), 330)} y={91} textAnchor={i === 0 ? 'start' : 'middle'}>{t}</text>)}</g>
        {BANDS.map((x, i) => {
          const lit = on.includes(x); const y = 99 + i * 15.2; const h = KIND[x.kind].hue; const left = x.lo > 2.5; const all = x.id === 'beh';
          return (
            <g key={x.id} role="button" tabIndex={0} aria-pressed={id === x.id} aria-label={x.name} className="cursor-pointer outline-none focus-visible:opacity-60" onClick={() => pick(x)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(x); } }}>
              <rect x={12} y={y - 1} width={336} height={15} fill="transparent" />
              <rect x={X(x.lo)} y={y} width={X(x.hi) - X(x.lo)} height={12.5} rx={6} fill={`hsl(${h} 65% 55%)`} fillOpacity={lit ? 1 : 0.22} stroke={id === x.id ? 'currentColor' : 'none'} strokeWidth={1.6} />
              <text x={all ? X(3.2) : left ? X(x.lo) - 5 : X(x.hi) + 5} y={y + 10} textAnchor={all ? 'middle' : left ? 'end' : 'start'} fontSize={10.5} fontWeight={lit ? 700 : 400} fill={all && lit ? ink(h, 65, 55) : 'currentColor'} fillOpacity={lit ? 1 : 0.8}>{x.name}</text>
            </g>
          );
        })}
      </svg>
      <Slider label="Vessel" value={s} min={0} max={6} step={0.2} onChange={(v) => { setS(v); setId(null); }} hint={`${seg.name}: ${seg.size} vessel`} />
      <div className="mt-3 grid gap-3 sm:grid-cols-[150px_1fr]" aria-live="polite">
        <div><Cross kind={b ? b.kind : null} /><p className="mt-1 text-center text-xs text-muted-foreground">{b ? KIND[b.kind].name : 'Healthy wall'}</p></div>
        <div className="min-w-0 space-y-2 text-sm">
          <p><span className="font-semibold">What it does here: </span>{seg.signs.join('; ')}.</p>
          <p><span className="font-semibold">Test: </span>{seg.test}.</p>
          <p><span className="font-semibold">Tissue: </span>{seg.tissue}.</p>
          {b && <Verdict tone="info" title={b.name}>{b.line} {KIND[b.kind].text} {b.link && <Go id={b.link}>Open the topic</Go>}</Verdict>}
        </div>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Bars show the size hit most. Every one of these diseases can reach a neighboring size.</p>
    </Frame>
  );
}

/* ───────────── 1b. sign to size ───────────── */
function SignToSize() {
  const q = useQuiz<Size>(1); const p = useMemo(() => signPt(q.seed), [q.seed]);
  const W: Record<Size, number> = { large: 26, medium: 13, small: 4 };
  return (
    <Frame id="sign-to-size" title="Read the vessel from the sign" sub="Endless patients. Which size of vessel is inflamed?" src={['va-chcc', 'va-takcrit', 'va-nerve', 'va-csvv2']}>
      <div className="rounded-xl border p-3 text-sm">
        <p className="font-medium">A {p.age}-year-old {p.age < 18 ? (p.who === 'woman' ? 'girl' : 'boy') : p.who}. CRP {p.crp.toFixed(1)} mg/dL.</p>
        <ul className="mt-1 list-disc pl-5">{p.signs.map((x) => <li key={x.s}>{x.s}</li>)}</ul>
      </div>
      <svg viewBox="0 0 360 84" className="my-3 h-auto w-full" role="img" aria-label="Three vessel sizes">
        <title>Three vessel sizes: large, medium, small</title>
        {(['large', 'medium', 'small'] as Size[]).map((z, i) => { const cx = 62 + i * 118; const shown = q.guess !== null && z === p.size; return <g key={z}><circle cx={cx} cy={34} r={W[z] + 5} fill={shown ? 'hsl(46 95% 55%)' : 'hsl(352 45% 72%)'} /><circle cx={cx} cy={34} r={W[z]} fill="hsl(356 68% 46%)" /><text x={cx} y={78} textAnchor="middle" fontSize={11} fontWeight={shown ? 700 : 400} fill="currentColor">{z}{shown ? ': inflamed' : ''}</text></g>; })}
      </svg>
      <Guess q={q} right={p.size} ask="Which size?" options={[{ v: 'large', l: 'Large' }, { v: 'medium', l: 'Medium' }, { v: 'small', l: 'Small' }]} />
      {q.guess && <div className="mt-3 space-y-3"><Verdict tone={q.guess === p.size ? 'ok' : 'warn'} title={`${p.size[0].toUpperCase()}${p.size.slice(1)} vessel`}>{p.signs.map((x) => <span key={x.s} className="block">{x.s}: {x.w}.</span>)}<span className="mt-1 block"><strong>Next: </strong>{SIZE_TEST[p.size]}</span></Verdict><Next onClick={q.next} /></div>}
    </Frame>
  );
}

/* ───────────── 1c. mimics ───────────── */
function Mimics() {
  const q = useQuiz<'yes' | 'no'>(1); const { m, age } = useMemo(() => mimicPt(q.seed), [q.seed]); const [t, setT] = useState<number | null>(null); const right = m.true ? 'yes' : 'no';
  return (
    <Frame id="vasculitis-mimics" title="Vasculitis or a copycat?" sub="Decide first whether the vessel wall is inflamed. Then choose the test that moves the case." src={['va-mimic', 'va-levam', 'va-chol', 'va-rcvs', 'va-chcc']}>
      <div className="mb-3 rounded-xl border p-3 text-sm"><p className="mb-2">{m.story(age)}</p><Rows rows={m.rows} /></div>
      <Guess q={q} right={right} ask="Is this primary vasculitis?" options={[{ v: 'yes', l: 'Yes, vasculitis' }, { v: 'no', l: 'No, a copycat' }]} />
      {q.guess && (
        <div className="mt-3 space-y-3">
          <div><div className="mb-1.5 text-sm font-medium">What do you do first?</div><div className="flex flex-wrap gap-1.5">{m.tests.map((x, i) => <Chip key={x} on={t === i} disabled={t !== null} tone={t === null ? undefined : i === m.right ? 'right' : i === t ? 'wrong' : undefined} onClick={() => setT(i)}>{x}</Chip>)}</div></div>
          {t !== null && <><Verdict tone={q.guess === right && t === m.right ? 'ok' : 'warn'} title={`${m.name}: ${m.true ? 'a true vasculitis' : 'a copycat'}`}>{m.why}</Verdict><Next onClick={() => { q.next(); setT(null); }} /></>}
        </div>
      )}
    </Frame>
  );
}

/* ───────────── 1d. where to biopsy ───────────── */
const BX = [
  { id: 'temple', name: 'Temporal artery', x: 116, y: 26, y1: 77, y1l: 'positive in people with GCA, pooled', how: 'One side, over 1 cm long, within 2 weeks of the first steroid dose.', src: 'positive in 39% in the TABUL trial' },
  { id: 'brain', name: 'Brain and its lining', x: 92, y: 12, y1: null, y1l: '', how: 'Last resort, at a spot that lights up on MRI. Rule out infection, lymphoma and vasoconstriction first.', src: '' },
  { id: 'sinus', name: 'Nose or sinus', x: 100, y: 36, y1: null, y1l: '', how: 'Easy to reach, but often shows only inflammation. Useful if it shows a granuloma with vasculitis.', src: '' },
  { id: 'lung', name: 'Lung', x: 82, y: 96, y1: null, y1l: '', how: 'A surgical sample shows more than one taken through a bronchoscope. Lavage proves bleeding.', src: '' },
  { id: 'kidney', name: 'Kidney', x: 116, y: 136, y1: null, y1l: '', how: 'When urine shows red cells and protein. Tells the type and how much can be saved. Not when an artery aneurysm is likely.', src: '' },
  { id: 'skin', name: 'Skin of the leg', x: 82, y: 246, y1: 92, y1l: 'positive in cholesterol emboli', how: 'A spot 24 to 48 hours old. Go deep into fat for a nodule. Second piece for immunofluorescence.', src: 'no pooled figure for vasculitis' },
  { id: 'nerve', name: 'Nerve with muscle', x: 121, y: 262, y1: 60, y1l: 'definite in true nerve vasculitis', how: 'Superficial peroneal nerve and peroneus brevis muscle through one cut, on the side with symptoms.', src: '86% when suspicious findings count too' },
];
const BXQ = [
  { t: 'Woman, 73, new headache, jaw pain, started prednisone 5 days ago. No scan clinic here.', a: 'temple', w: 'The artery that hurts, easy to reach, and the yield holds for about 2 weeks.' },
  { t: 'Man, 61, foot drop then wrist drop, calf pain, clean urine, ANCA negative.', a: 'nerve', w: 'The nerve is sick. Adding muscle through the same cut finds about a quarter more.' },
  { t: 'Boy, 15, creatinine 2.1, red cell casts, MPO-ANCA positive.', a: 'kidney', w: 'The kidney is in danger, and its tissue shows type, crescents and scar.' },
  { t: 'Man, 72, blue toes and creatinine of 3 after a catheter 5 weeks ago.', a: 'skin', w: 'Skin shows cholesterol clefts in about 92% and is the safest site.' },
  { t: 'Woman, 38, raised purple spots since yesterday, normal urine and creatinine.', a: 'skin', w: 'Fresh spot, two pieces: one for the microscope, one for immunofluorescence.' },
  { t: 'Man, 49, years of crusts and nose bleeds, PR3-ANCA positive, clean urine, clear lungs.', a: 'sinus', w: 'The nose is sick and close at hand. If the sample shows only inflammation, that does not rule out GPA.' },
];
function WhereBiopsy() {
  const q = useQuiz<string>(1); const c = BXQ[(q.seed - 1) % BXQ.length]; const [look, setLook] = useState('temple'); const id = q.guess ? c.a : look; const site = BX.find((b) => b.id === look) ?? BX[0]; const show = q.guess ? BX.find((b) => b.id === id) ?? site : site;
  return (
    <Frame id="where-to-biopsy" title="Where to take tissue" sub="Tap a site to see what it yields. Then answer the case below." src={['va-tab', 'va-tabul', 'va-nerve', 'va-nerve2', 'va-chol', 'va-csvv2', 'va-acr']}>
      <div className="grid gap-3 sm:grid-cols-[200px_1fr]">
        <svg viewBox="0 0 200 300" className="mx-auto h-auto w-full max-w-[200px]" role="group" aria-label="Biopsy sites on a simple figure">
          <title>Biopsy sites on a simple figure</title>
          <g className="fill-muted" stroke="currentColor" strokeOpacity={0.3}><circle cx={100} cy={26} r={20} /><rect x={92} y={44} width={16} height={14} /><rect x={66} y={56} width={68} height={104} rx={18} /><rect x={49} y={60} width={16} height={104} rx={8} /><rect x={135} y={60} width={16} height={104} rx={8} /><rect x={70} y={154} width={26} height={134} rx={11} /><rect x={104} y={154} width={26} height={134} rx={11} /></g>
          {BX.map((b, i) => <g key={b.id} role="button" tabIndex={0} aria-pressed={show.id === b.id} aria-label={b.name} className="cursor-pointer outline-none focus-visible:opacity-60" onClick={() => setLook(b.id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setLook(b.id); } }}><circle cx={b.x} cy={b.y} r={9} fill={show.id === b.id ? RED : 'hsl(212 75% 52%)'} stroke="hsl(var(--card))" strokeWidth={1.5} /><text x={b.x} y={b.y + 3.8} textAnchor="middle" fontSize={11} fontWeight={700} fill="hsl(0 0% 100%)">{i + 1}</text></g>)}
        </svg>
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap gap-1.5">{BX.map((b, i) => <Chip key={b.id} on={show.id === b.id} onClick={() => setLook(b.id)}>{i + 1}. {b.name}</Chip>)}</div>
          <div className="rounded-xl border p-3 text-sm" aria-live="polite">
            <div className="font-semibold">{show.name}</div>
            {show.y1 !== null ? <><div className="my-1.5 h-3 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full" style={{ width: `${show.y1}%`, background: 'hsl(212 75% 52%)' }} /></div><div className="text-xs">{show.y1} of 100 {show.y1l}; {show.src}</div></> : <div className="text-xs text-muted-foreground">Yield depends on the case. We found no open pooled figure, so none is shown.</div>}
            <p className="mt-1.5">{show.how}</p>
          </div>
        </div>
      </div>
      <div className="mt-3 border-t pt-3">
        <p className="mb-2 text-sm">{c.t}</p>
        <Guess q={q} right={c.a} ask="Which site?" options={[{ v: 'temple', l: 'Temporal artery' }, { v: 'sinus', l: 'Nose or sinus' }, { v: 'kidney', l: 'Kidney' }, { v: 'skin', l: 'Skin' }, { v: 'nerve', l: 'Nerve with muscle' }]} />
        {q.guess && <div className="mt-3 space-y-3"><Verdict tone={q.guess === c.a ? 'ok' : 'warn'} title={BX.find((b) => b.id === c.a)?.name ?? ''}>{c.w}</Verdict><Next onClick={q.next}>Next case</Next></div>}
      </div>
    </Frame>
  );
}

/* ───────────── 2a. the odds of GCA ───────────── */
type Feat = keyof typeof LR; type Tri = 0 | 1 | -1;
const FEATS: { id: Feat; l: string }[] = [{ id: 'jaw', l: 'Jaw pain with chewing' }, { id: 'headache', l: 'Headache' }, { id: 'scalp', l: 'Sore scalp' }, { id: 'vision', l: 'Loss of sight' }, { id: 'double', l: 'Double vision' }, { id: 'limb', l: 'Arm or leg pain with use' }, { id: 'thick', l: 'Thick temporal artery' }, { id: 'pulse', l: 'No temporal pulse' }, { id: 'platelets', l: 'Platelets over 400,000' }];
const F0: Record<Feat, Tri> = { jaw: 0, headache: 0, scalp: 0, vision: 0, double: 0, limb: 0, thick: 0, pulse: 0, platelets: 0 };
interface OddsPt { pre: number; esr: number; crp: number; f: Partial<Record<Feat, Tri>> }
const ODDS: { l: string; v: OddsPt }[] = [
  { l: 'Classic, 76', v: { pre: 30, esr: 88, crp: 7, f: { jaw: 1, headache: 1 } } },
  { l: 'Headache only, 61', v: { pre: 20, esr: 22, crp: 0.6, f: { headache: 1, jaw: -1, thick: -1 } } },
  { l: 'Arms, no headache, 68', v: { pre: 30, esr: 74, crp: 5.5, f: { limb: 1, headache: -1, jaw: -1 } } },
  { l: 'In between, 71', v: { pre: 30, esr: 52, crp: 1.8, f: { headache: 1, scalp: 1, jaw: -1 } } },
];
function GcaOdds() {
  const [pre, setPre] = useState(30); const [esr, setEsr] = useState(88); const [crp, setCrp] = useState(7); const [f, setF] = useState<Record<Feat, Tri>>({ ...F0, jaw: 1, headache: 1 });
  const load = (p: OddsPt) => { setPre(p.pre); setEsr(p.esr); setCrp(p.crp); setF({ ...F0, ...p.f }); };
  const artery = f.thick === 1 && f.pulse === 1; const used = FEATS.filter((x) => f[x.id] !== 0 && !(artery && x.id === 'pulse')).map((x) => ({ l: x.l, yes: f[x.id] === 1, lr: f[x.id] === 1 ? LR[x.id][0] : LR[x.id][1] }));
  const blood = bloodLR(esr, crp); const p = chain(pre / 100, [...used.map((x) => x.lr), blood]); const up = chain(p, [lrPos(SCAN.sens, SCAN.spec)]); const dn = chain(p, [lrNeg(SCAN.sens, SCAN.spec)]);
  const pc = (v: number) => (v > 0.97 ? 'over 97' : v < 0.01 ? 'under 1' : String(Math.round(v * 100))); const eye = f.vision === 1 || f.double === 1; const X = (v: number) => 20 + clampP(v) * 320;
  const tone = p < 0.1 ? 'ok' : p < 0.5 ? 'warn' : 'stop';
  return (
    <Frame id="gca-odds" title="How likely is it?" sub="Each finding multiplies the odds by its likelihood ratio (JAMA Internal Medicine 2020, 68 studies). Tap a finding: once for yes, twice for no." src={['va-lr', 'va-scan', 'va-eular', 'va-acr']}>
      <Presets items={ODDS} onPick={load} label="Patient:" />
      <div className="flex flex-wrap gap-1.5">
        {FEATS.map((x) => { const v = f[x.id]; return <button key={x.id} type="button" aria-label={`${x.l}: ${v === 1 ? 'yes' : v === -1 ? 'no' : 'not known'}`} onClick={() => setF((o) => ({ ...o, [x.id]: (o[x.id] === 0 ? 1 : o[x.id] === 1 ? -1 : 0) as Tri }))} className={cn('rounded-xl border px-2.5 py-1.5 text-xs transition sm:text-sm', v === 1 ? 'border-rose-500 bg-rose-500/15 font-semibold' : v === -1 ? 'border-emerald-500 bg-emerald-500/10' : 'hover:bg-muted')}>{v === 1 ? '+ ' : v === -1 ? 'no ' : '? '}{x.l}</button>; })}
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        <Slider label="Chance before you ask" value={pre} min={2} max={70} unit="%" onChange={setPre} hint="30% in the pooled referral studies" />
        <Slider label="ESR" value={esr} min={2} max={130} unit=" mm/h" onChange={setEsr} />
        <Slider label="CRP" value={crp} min={0} max={15} step={0.1} unit=" mg/dL" onChange={setCrp} />
      </div>
      <svg viewBox="0 0 360 122" className="mt-3 h-auto w-full" role="img" aria-label="Probability of giant cell arteritis">
        <title>{`Probability before ${pre}%, after findings ${pc(p)}%, after a positive scan ${pc(up)}%, after a negative scan ${pc(dn)}%`}</title>
        <rect x={20} y={54} width={32} height={12} fill="hsl(150 60% 45%)" fillOpacity={0.35} /><rect x={52} y={54} width={128} height={12} fill="hsl(40 90% 50%)" fillOpacity={0.35} /><rect x={180} y={54} width={160} height={12} fill="hsl(350 75% 55%)" fillOpacity={0.35} />
        <g fontSize={10} fill="currentColor" className="text-muted-foreground">{[0, 10, 50, 100].map((t) => <text key={t} x={X(t / 100)} y={80} textAnchor="middle">{t}%</text>)}</g>
        <path d={`M${X(pre / 100)},38Q${(X(pre / 100) + X(p)) / 2},14 ${X(p)},38`} fill="none" stroke="currentColor" strokeOpacity={0.5} strokeDasharray="3 3" />
        <circle cx={X(pre / 100)} cy={46} r={5} fill="none" stroke="currentColor" strokeWidth={2} /><text x={X(pre / 100)} y={12} textAnchor="middle" fontSize={10} fill="currentColor">before</text>
        <path d={`M${X(p)},53l-6,-12h12Z`} fill={RED} /><text x={Math.min(330, Math.max(30, X(p)))} y={33} textAnchor="middle" fontSize={13} fontWeight={700} fill="currentColor">{pc(p)}%</text>
        <line x1={X(dn)} x2={X(up)} y1={96} y2={96} stroke="currentColor" strokeOpacity={0.4} strokeWidth={2} /><circle cx={X(dn)} cy={96} r={5} fill={GREEN} /><circle cx={X(up)} cy={96} r={5} fill={RED} />
        <g fontSize={10} fill="currentColor"><text x={20} y={117}>{`green: scan clean, ${pc(dn)}%`}</text><text x={340} y={117} textAnchor="end">{`red: halo seen, ${pc(up)}%`}</text></g>
      </svg>
      <p className="text-xs text-muted-foreground">Used: {[...used.map((x) => `${x.l.toLowerCase()} ${x.yes ? '' : 'absent '}${x.lr}`), `blood ${blood.toFixed(2)}`].join(', ')}. ESR and CRP follow one signal, so only one factor counts. {artery && 'Thick and pulseless are one sign here. '}Findings overlap, so real odds are less extreme.</p>
      <div className="mt-3" aria-live="polite">
        {eye ? <Verdict tone="stop" title="Eye sign: treat now">Give high-dose steroid within the hour, whatever the number says. Then scan.</Verdict>
          : <Verdict tone={tone} title={p < 0.1 ? 'Low: look for another cause' : p < 0.5 ? 'Uncertain: urgent scan decides' : 'High: steroid today, then proof'}>{p < 0.1 ? 'Migraine, neck pain, high pressure, infection, cancer. A clean scan at this level makes GCA very unlikely.' : p < 0.5 ? `Specialist within 24 hours. A clean scan leaves ${pc(dn)}%, a halo makes it ${pc(up)}%.` : `Prednisone 40 to 60 mg today. A clean scan still leaves ${pc(dn)}%, so it does not end the search: biopsy or image the aorta.`}</Verdict>}
      </div>
      <p className="mt-2 text-xs text-muted-foreground">The zones at 10% and 50% are teaching marks, not guideline cut-offs.</p>
    </Frame>
  );
}
const clampP = (v: number) => Math.min(1, Math.max(0, Number.isFinite(v) ? v : 0));

/* ───────────── 2b. the halo ───────────── */
function Scan({ seed, siteIx, kind, wall, press, caliper }: { seed: number; siteIx: number; kind: Wall; wall: number; press: number; caliper: boolean }) {
  const S = SITES[siteIx] ?? SITES[0]; const R0 = S.lumen * S.px; const w = wall * S.px; const k = 1 - press; const ry = R0 * k, rx = R0 * (1 + 0.22 * press); const cy = 76, cx = 268; const H = 152;
  const dots = useMemo(() => { const R = rng(seed + 40); return Array.from({ length: 190 }, () => ({ x: 8 + R() * 344, y: R() * H, r: 0.7 + R() * 1.9, g: 26 + R() * 34 })); }, [seed]);
  const wallFill = kind === 'halo' ? 'hsl(215 25% 7%)' : 'hsl(215 10% 40%)'; const wallOp = kind === 'halo' ? 1 : Math.max(0.05, 0.75 * k); const flow = k > 0.06;
  const mm = 5; const id = `va${seed}`;
  return (
    <svg viewBox="0 0 360 186" className="h-auto w-full rounded-xl" role="img" aria-label="Drawn ultrasound: along the artery and across it">
      <title>{`Ultrasound of the ${S.name}: along the artery on the left, across it on the right`}</title>
      <defs><clipPath id={`${id}a`}><rect x={8} y={0} width={166} height={H} /></clipPath><clipPath id={`${id}b`}><rect x={186} y={0} width={166} height={H} /></clipPath></defs>
      <rect width={360} height={186} fill="hsl(220 25% 6%)" />
      {(['a', 'b'] as const).map((p) => <g key={p} clipPath={`url(#${id}${p})`}><rect x={p === 'a' ? 8 : 186} y={0} width={166} height={H} fill="hsl(215 10% 27%)" />{dots.filter((d) => (p === 'a' ? d.x < 176 : d.x > 184)).map((d, i) => <ellipse key={i} cx={d.x} cy={d.y} rx={d.r * 1.8} ry={d.r} fill={`hsl(215 8% ${d.g.toFixed(0)}%)`} />)}</g>)}
      <g clipPath={`url(#${id}a)`}>
        <rect x={8} y={cy - ry - w - 2} width={166} height={2 * (ry + w) + 4} fill="hsl(215 10% 58%)" fillOpacity={kind === 'halo' ? 0.75 : 0.35 * k} />
        <rect x={8} y={cy - ry - w} width={166} height={2 * (ry + w)} fill={wallFill} fillOpacity={wallOp} />
        {flow && <rect x={8} y={cy - ry} width={166} height={2 * ry} fill="hsl(8 88% 50%)" />}
        {flow && <rect x={8} y={cy - ry * 0.45} width={166} height={0.9 * ry} fill="hsl(38 95% 58%)" fillOpacity={0.8} />}
        {kind === 'plaque' && [[34, 26, 0.42], [92, 34, 0.55]].map(([x, len, t]) => <g key={x}><path d={`M${x},${cy + ry}q${len / 2},${-R0 * t * (0.35 + 0.65 * k)} ${len},0z`} fill="hsl(50 15% 88%)" /><rect x={x + 3} y={cy + ry + 2} width={len - 6} height={H} fill="hsl(220 25% 6%)" fillOpacity={0.55} /></g>)}
      </g>
      <g clipPath={`url(#${id}b)`}>
        <ellipse cx={cx} cy={cy} rx={rx + w + 2} ry={ry + w + 2} fill="hsl(215 10% 58%)" fillOpacity={kind === 'halo' ? 0.75 : 0.35 * k} />
        <ellipse cx={cx} cy={cy} rx={rx + w} ry={ry + w} fill={wallFill} fillOpacity={wallOp} />
        {flow && <><ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="hsl(8 88% 50%)" /><ellipse cx={cx} cy={cy} rx={rx * 0.55} ry={ry * 0.5} fill="hsl(38 95% 58%)" fillOpacity={0.8} /></>}
        {kind === 'plaque' && <><path d={`M${cx - rx * 0.7},${cy + ry * 0.7}Q${cx},${cy + ry * (0.25 + 0.5 * press)} ${cx + rx * 0.75},${cy + ry * 0.66}Q${cx},${cy + ry * 1.25 + 3} ${cx - rx * 0.7},${cy + ry * 0.7}Z`} fill="hsl(50 15% 88%)" /><rect x={cx - rx * 0.55} y={cy + ry + 3} width={rx * 1.1} height={H} fill="hsl(220 25% 6%)" fillOpacity={0.55} /></>}
      </g>
      {caliper && <g stroke="hsl(60 95% 60%)" strokeWidth={1.4}>{[60, cx].map((x) => <g key={x}><line x1={x - 5} x2={x + 5} y1={cy - ry} y2={cy - ry} /><line x1={x - 5} x2={x + 5} y1={cy - ry - w} y2={cy - ry - w} /><line x1={x} x2={x} y1={cy - ry - w} y2={cy - ry} /></g>)}</g>}
      <g fontSize={10.5} fill="hsl(210 20% 88%)"><text x={12} y={168}>along the artery</text><text x={190} y={168}>across the artery</text><line x1={300} x2={300 + mm * 0.2 * S.px} y1={177} y2={177} stroke="hsl(210 20% 88%)" strokeWidth={2} /><text x={294} y={181} textAnchor="end">1 mm</text>{caliper && <text x={12} y={182} fill="hsl(60 95% 65%)" fontWeight={700}>wall {wall.toFixed(2)} mm</text>}</g>
    </svg>
  );
}
function HaloScan() {
  const q = useQuiz<Wall>(1); const p = useMemo(() => haloPt(q.seed), [q.seed]); const [press, setPress] = useState(0); const [cal, setCal] = useState(false);
  const say: Record<Wall, string> = { halo: 'Halo: inflamed wall', normal: 'Healthy artery', plaque: 'Plaque, not vasculitis' };
  const gone = press >= 90;
  return (
    <Frame id="halo-scan" title="Find the halo" sub="A drawn ultrasound, new each time. Press the probe, measure the wall, then decide." src={['va-imt', 'va-imgrev', 'va-scan', 'va-tabul']}>
      <p className="mb-2 text-sm">Age {p.age}, new headache. The {p.side} {p.site.name}. {p.day === 0 ? 'No steroid yet.' : `Day ${p.day} of steroid.`}</p>
      <Scan seed={q.seed} siteIx={SITES.indexOf(p.site)} kind={p.kind} wall={p.wall} press={press / 100} caliper={cal} />
      <div className="mt-3 grid gap-3 sm:grid-cols-2"><Slider label="Pressure on the probe" value={press} min={0} max={100} step={5} unit="%" onChange={setPress} hint={gone ? (p.kind === 'halo' ? 'Lumen shut. A dark band is still there.' : 'Lumen shut. Look at what is left.') : 'Press until the red flow is gone'} /><Toggle label="Measure the wall" on={cal} onChange={setCal} hint="Calipers on the near wall" /></div>
      <div className="mt-3"><Guess q={q} right={p.kind} ask="What do you see?" options={[{ v: 'halo', l: 'Inflamed wall' }, { v: 'normal', l: 'Healthy' }, { v: 'plaque', l: 'Plaque' }]} /></div>
      {q.guess && <div className="mt-3 space-y-3"><Verdict tone={q.guess === p.kind ? 'ok' : 'warn'} title={say[p.kind]}>{p.kind === 'halo' ? `The wall is ${p.wall.toFixed(2)} mm, over the cut-off of ${p.site.cut.toFixed(2)} mm for this artery. The ring is even, dark, and stays under pressure. With a fitting story this confirms GCA.` : p.kind === 'normal' ? `The wall is ${p.wall.toFixed(2)} mm, under ${p.site.cut.toFixed(2)} mm, and it vanishes when you press. Scan the other temporal artery with both branches and both axillary arteries before you call the study clean.` : 'Bright, patchy, on one side, with a shadow behind it. The wall beside it is thin. Plaque is common at this age and can sit next to a halo, so scan the rest.'}</Verdict><Next onClick={() => { q.next(); setPress(0); setCal(false); }}>Next scan</Next></div>}
      <p className="mt-2 text-xs text-muted-foreground">Cut-offs: common temporal 0.42 mm, front branch 0.34, axillary 1.0. The walls are drawn at the sizes measured in that study.</p>
    </Frame>
  );
}

/* ───────────── 2c. the first day ───────────── */
interface Opt { l: string; h?: number; bad?: boolean; good?: boolean; say: string }
const DAY: { ask: string; opts: Opt[] }[] = [
  { ask: '9:00. She lost sight in the left eye yesterday; it did not return. This morning the right eye went gray for 5 minutes. Jaw pain for 2 weeks. When is the first dose?', opts: [
    { l: 'Now, while the blood is drawn', h: 0.5, good: true, say: 'First dose within 30 minutes. The blood result can wait, the eye cannot.' },
    { l: 'After ESR and CRP come back', h: 3, say: 'Three hours lost for a result that would not change the plan.' },
    { l: 'After the eye clinic tomorrow', h: 26, bad: true, say: 'A full day with the second eye at risk.' },
    { l: 'After the scan on Thursday', h: 78, bad: true, say: 'The scan stays useful for days after the dose. There was no need to wait.' } ] },
  { ask: 'Which dose?', opts: [
    { l: 'Methylprednisolone 500 to 1,000 mg by vein, 3 days', good: true, say: 'The US guideline prefers it when sight is threatened. EULAR allows it and notes that proof is thin.' },
    { l: 'Prednisone 60 mg by mouth', good: true, say: 'Correct if the infusion is not at hand. Never wait for a drip.' },
    { l: 'Prednisone 15 mg by mouth', bad: true, say: 'That is a polymyalgia dose. It does not protect the eye.' } ] },
  { ask: 'How do you prove it?', opts: [
    { l: 'Ultrasound within 72 hours', good: true, say: 'The wall thins within days of steroid, so go early. Add the axillary arteries.' },
    { l: 'Biopsy within 2 weeks', good: true, say: 'One side, over 1 cm. The US guideline prefers it where scans are not expert.' },
    { l: 'No proof needed', bad: true, say: 'She faces a year of steroid. Without proof every later doctor will doubt it.' } ] },
  { ask: 'What else today?', opts: [
    { l: 'Eye doctor, glucose, tuberculosis test, bone plan', good: true, say: 'The eye doctor confirms the cause. The rest makes a year of treatment safe and lets tocilizumab start early.' },
    { l: 'Aspirin for every patient', say: 'Only with critical carotid or vertebral narrowing, or for another reason.' },
    { l: 'Heparin by vein', bad: true, say: 'The artery closes from its own swollen wall. Heparin adds bleeding only.' } ] },
];
function Field({ x, label, lost, risk }: { x: number; label: string; lost: boolean; risk: number }) {
  return (
    <g>
      <circle cx={x} cy={62} r={52} fill="hsl(200 70% 86%)" stroke="currentColor" strokeOpacity={0.5} strokeWidth={2} />
      <path d={`M${x - 50},76A52,52 0 0 0 ${x + 50},76Z`} fill="hsl(110 35% 62%)" /><rect x={x - 20} y={52} width={40} height={30} fill="hsl(28 60% 72%)" /><path d={`M${x - 26},53L${x},32L${x + 26},53Z`} fill="hsl(8 55% 50%)" /><rect x={x - 6} y={64} width={12} height={18} fill="hsl(24 40% 35%)" /><circle cx={x + 28} cy={30} r={7} fill="hsl(46 95% 60%)" />
      {lost && <circle cx={x} cy={62} r={51} fill="hsl(220 15% 18%)" fillOpacity={0.9} />}
      {!lost && <circle cx={x} cy={62} r={51} fill="hsl(220 15% 18%)" fillOpacity={(risk / 100) * 1.4} />}
      <text x={x} y={132} textAnchor="middle" fontSize={11} fill="currentColor">{label}</text>
    </g>
  );
}
function FirstDay() {
  const [picks, setPicks] = useState<number[]>([]); const i = picks.length; const opts = picks.map((p, k) => DAY[k].opts[p]);
  const hours = opts[0]?.h ?? 0; const weak = !!opts[1]?.bad; const risk = i === 0 ? 9 : weak ? 41 : eyeRisk(hours); const done = i >= DAY.length;
  const clock = hours < 24 ? `${hours} h` : `${Math.floor(hours / 24)} d ${hours % 24} h`;
  return (
    <Frame id="gca-first-day" title="The first 24 hours" sub="A teaching model. The second eye follows in 20 to 62 of 100 without treatment, mostly within 14 days, and in about 9 with it. The line in between is ours." src={['va-eye', 'va-sight', 'va-acr', 'va-eular', 'va-imgrev']}>
      <svg viewBox="0 0 360 140" className="h-auto w-full" role="img" aria-label="What each eye sees">
        <title>{`Left eye: no sight. Right eye: risk of loss ${risk} of 100`}</title>
        <Field x={96} label="left eye: lost" lost risk={100} /><Field x={264} label={i === 0 ? 'right eye: at risk' : `right eye: risk ${risk} of 100`} lost={false} risk={risk} />
      </svg>
      <ol className="mt-2 space-y-1.5 text-sm">{opts.map((o, k) => <li key={k} className="flex gap-2"><span className="font-semibold" style={{ color: o.good ? wordTone(GREEN) : o.bad ? wordTone(RED) : wordTone(AMBER) }}>{o.good ? 'Good' : o.bad ? 'Harm' : 'Hm'}</span><span className="min-w-0"><span className="font-medium">{o.l}. </span>{o.say}</span></li>)}</ol>
      {!done ? (
        <div className="mt-3"><p className="mb-2 text-sm font-medium">{DAY[i].ask}</p><div className="flex flex-col gap-1.5">{DAY[i].opts.map((o, k) => <Chip key={o.l} on={false} onClick={() => setPicks((v) => [...v, k])}>{o.l}</Chip>)}</div></div>
      ) : (
        <div className="mt-3 space-y-3" aria-live="polite">
          <div className="grid grid-cols-2 gap-2"><Stat label="First effective dose after" value={weak ? 'not given' : clock} tone={weak || hours > 6 ? RED : GREEN} /><Stat label="Second eye lost, of 100" value={risk} tone={risk > 15 ? RED : GREEN} /></div>
          <Crowd n={100} title={`${risk} of 100 people lose the second eye`} groups={[{ count: 9, label: 'lose it even with treatment', hue: 32 }, { count: Math.max(0, risk - 9), label: 'lose it through delay or dose', hue: 350 }]} />
          <Verdict tone={opts.every((o) => o.good) ? 'ok' : 'warn'} title={opts.every((o) => o.good) ? 'Steroid first, proof second, safety third' : 'One change would have helped'}>{opts.find((o) => !o.good)?.say ?? 'After treatment starts, new loss is rare: 2 of 100 in a cohort of 282, at a median of 40 days. The lost eye seldom recovers.'}</Verdict>
        </div>
      )}
      {i > 0 && <div className="mt-3"><Button variant="outline" onClick={() => setPicks([])}><RotateCcw className="h-4 w-4" /> Start again</Button></div>}
    </Frame>
  );
}

/* ───────────── 2d. a year of taper ───────────── */
function GcaTaper() {
  const [arm, setArm] = useState<Arm>('toc'); const [start, setStart] = useState(60); const [seed, setSeed] = useState(1); const [week, setWeek] = useState(52);
  const a = ARMS[arm]; const y = useMemo(() => gcaYear(seed, arm, start), [seed, arm, start]); const base = useMemo(() => taper(start, 52), [start]);
  const got = total(y.dose.slice(0, week + 1)); const flared = y.flare !== null && y.flare <= week;
  return (
    <Frame id="gca-taper" title="One year on prednisone" sub="Pick a plan and draw patients. Flare shares come from the trials; the dose lines are our own schedules on the EULAR milestones." src={['va-giacta', 'va-giacta2', 'va-selgca', 'va-eular']}>
      <Segmented label="Plan" value={arm} onChange={setArm} options={[{ v: 'p52', l: 'Steroid, 52 wk' }, { v: 'p26', l: 'Steroid, 26 wk' }, { v: 'toc', l: '+ tocilizumab' }, { v: 'upa', l: '+ upadacitinib' }]} />
      <div className="my-3 grid grid-cols-3 gap-2"><Stat label="Week" value={week} /><Stat label="Dose, mg a day" value={y.dose[week] ?? 0} /><Stat label="Total so far, mg" value={got.toLocaleString('en-US')} tone={got > 4500 ? RED : undefined} /></div>
      <Trend h={210} x={[0, 52]} y={[0, 80]} xLabel="Week" yLabel="Prednisone, mg a day" title="Prednisone dose over one year" now={week} xTicks={[0, 12, 26, 39, 52]} marks={y.flare !== null ? [{ t: y.flare, label: y.major ? 'flare: jaw or eye' : 'flare: stiff, headache', hue: 350 }] : []}
        series={[{ name: 'long', pts: base.map((d, w) => [w, d] as [number, number]), hue: 215, dash: true, faint: true }, { name: 'this patient', pts: y.dose.map((d, w) => [w, d] as [number, number]), hue: arm === 'toc' ? 150 : arm === 'upa' ? 268 : 20 }]} />
      <Key items={[{ label: 'this patient', hue: arm === 'toc' ? 150 : arm === 'upa' ? 268 : 20 }, { label: '52-week taper without a flare', hue: 215, dash: true }]} />
      <div className="mt-3 grid gap-3 sm:grid-cols-2"><Slider label="Week of the year" value={week} min={0} max={52} onChange={setWeek} /><Slider label="Start dose" value={start} min={40} max={80} step={5} unit=" mg" onChange={setStart} hint="EULAR 40 to 60; US 1 mg/kg, at most 80" /></div>
      <div className="mt-3 space-y-3" aria-live="polite">
        <Verdict tone={flared ? 'warn' : 'ok'} title={flared ? `Flare in week ${y.flare}` : 'No flare so far'}>{flared ? (y.major ? 'Jaw or eye sign: treat as new disease, full dose today.' : 'Stiffness or headache: back to the last dose that worked, then slower.') : 'Ask at each visit about head, jaw, eyes and arms.'} {arm === 'toc' && 'CRP stays low on tocilizumab, so it cannot warn you.'}</Verdict>
        <Crowd n={100} title={`${a.remission} of 100 in lasting remission at one year`} groups={[{ count: a.remission, label: 'in lasting remission at one year', hue: 150 }]} />
        <p className="text-sm">{a.note} Median steroid over the year in the trial: {a.dose}.</p>
        <Next onClick={() => setSeed((s) => s + 1)} />
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Trial totals are lower than these lines because people entered on 20 to 60 mg, many after weeks of treatment.</p>
    </Frame>
  );
}

/* ───────────── 3a. the 2012 points ───────────── */
interface PIn { age: number; both: boolean; marker: boolean; stiff: number; hip: boolean; sero: boolean; clean: boolean; us: boolean; usOne: boolean; usBoth: boolean }
const PMRS: { l: string; v: PIn }[] = [
  { l: 'Classic, 72', v: { age: 72, both: true, marker: true, stiff: 120, hip: true, sero: true, clean: true, us: false, usOne: true, usBoth: true } },
  { l: 'Swollen wrists, 67', v: { age: 67, both: true, marker: true, stiff: 90, hip: false, sero: false, clean: false, us: true, usOne: false, usBoth: true } },
  { l: 'Cuff tears, 63', v: { age: 63, both: true, marker: false, stiff: 15, hip: false, sero: true, clean: true, us: true, usOne: false, usBoth: false } },
  { l: 'Sore at 44', v: { age: 44, both: true, marker: true, stiff: 60, hip: true, sero: true, clean: true, us: false, usOne: false, usBoth: false } },
];
function PmrPoints() {
  const [p, setP] = useState<PIn>(PMRS[0].v); const set = <T extends keyof PIn>(k: T, v: PIn[T]) => setP((o) => ({ ...o, [k]: v }));
  const r = pmrScore({ ...p, stiff: p.stiff > 45 }); const marks: Marks = { ...(p.both ? both(['shoulder'], 'stiff') : {}), ...(p.hip ? both(['hip'], 'stiff') : {}), ...(p.clean ? {} : both(['wrist', 'mcp2', 'mcp3'], 'both')) };
  return (
    <Frame id="pmr-points" title="The 2012 points" sub="Three doors first, then points. For studies, but a good memory aid at the bedside." src={['va-pmrcrit']}>
      <Presets items={PMRS} onPick={setP} label="Patient:" />
      <div className="grid gap-4 sm:grid-cols-2">
        <JointMap marks={marks} title="Where it hurts" only={['shoulder-r', 'shoulder-l', 'hip-r', 'hip-l', 'wrist-r', 'wrist-l', 'mcp2-r', 'mcp3-r', 'mcp2-l', 'mcp3-l', 'knee-r', 'knee-l']} />
        <div className="min-w-0 space-y-2">
          <Slider label="Age" value={p.age} min={35} max={90} onChange={(v) => set('age', v)} />
          <Toggle label="Both shoulders ache" on={p.both} onChange={(v) => set('both', v)} /><Toggle label="ESR or CRP raised" on={p.marker} onChange={(v) => set('marker', v)} />
          <Slider label="Morning stiffness" value={p.stiff} min={0} max={180} step={5} unit=" min" onChange={(v) => set('stiff', v)} hint="Over 45 minutes: 2 points" />
        </div>
      </div>
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        <Toggle label="Hip pain or limited hips" on={p.hip} onChange={(v) => set('hip', v)} hint="1 point" /><Toggle label="No rheumatoid factor, no anti-CCP" on={p.sero} onChange={(v) => set('sero', v)} hint="2 points" />
        <Toggle label="No other joint involved" on={p.clean} onChange={(v) => set('clean', v)} hint="1 point" /><Toggle label="Use ultrasound" on={p.us} onChange={(v) => set('us', v)} hint="Cut-off moves from 4 to 5" />
        {p.us && <><Toggle label="A shoulder and a hip show fluid" on={p.usOne} onChange={(v) => set('usOne', v)} hint="1 point: bursitis, biceps sheath or joint" /><Toggle label="Both shoulders show fluid" on={p.usBoth} onChange={(v) => set('usBoth', v)} hint="1 point" /></>}
      </div>
      <svg viewBox="0 0 360 58" className="mt-3 h-auto w-full" role="img" aria-label="Score">
        <title>{`${r.s} of ${r.max} points, cut-off ${r.cut}`}</title>
        {Array.from({ length: r.max }, (_, i) => <rect key={i} x={20 + i * (320 / r.max)} y={16} width={320 / r.max - 4} height={20} rx={5} fill={i < r.s ? (r.fits ? 'hsl(262 60% 58%)' : 'hsl(38 90% 52%)') : 'currentColor'} fillOpacity={i < r.s ? 1 : 0.12} />)}
        <line x1={18 + (r.cut) * (320 / r.max)} x2={18 + (r.cut) * (320 / r.max)} y1={10} y2={42} stroke="currentColor" strokeWidth={2} strokeDasharray="3 2" /><text x={18 + r.cut * (320 / r.max)} y={54} textAnchor="middle" fontSize={10.5} fill="currentColor">{r.cut} or more</text>
      </svg>
      <Verdict tone={r.fits ? 'ok' : r.entry ? 'warn' : 'info'} title={r.entry ? `${r.s} of ${r.max}: ${r.fits ? 'fits PMR' : 'does not reach the line'}` : 'A door is closed'}>
        {!r.entry ? (p.age < 50 ? 'Under 50 the name does not apply. Look for inflammatory arthritis, thyroid or muscle disease.' : !p.both ? 'One shoulder points to the cuff, the neck or an infection.' : 'With normal ESR and CRP, PMR is unlikely. Think of cuff disease, frozen shoulders, low thyroid, fibromyalgia.')
          : r.fits ? (p.clean && p.sero ? 'Ask the four giant cell questions, check CK and TSH if weak, then 15 to 25 mg of prednisone.' : 'Points are met, but swollen joints or a positive antibody point to rheumatoid arthritis. The criteria miss about 1 in 3 of those.') : 'Look again: hands, CK, TSH, films, and the story of weight loss.'}
      </Verdict>
    </Frame>
  );
}

/* ───────────── 3b. shoulder girdle ───────────── */
const GMAP: Record<Girdle, Marks> = { pmr: both(['shoulder', 'hip'], 'stiff'), myo: {}, frozen: both(['shoulder'], 'stiff'), ra: { ...both(['shoulder'], 'stiff'), ...both(['wrist', 'mcp2', 'mcp3', 'pip3'], 'both') }, thyroid: {} };
function ArmArc({ act, pass }: { act: number; pass: number }) {
  const pt = (deg: number, r: number) => { const a = ((90 - deg) * Math.PI) / 180; return [100 + Math.cos(a) * r, 80 + Math.sin(a) * r] as const; };
  const arc = (a: number, b: number, r: number) => { const [x1, y1] = pt(a, r), [x2, y2] = pt(b, r); return `M${x1.toFixed(1)},${y1.toFixed(1)}A${r},${r} 0 ${b - a > 180 ? 1 : 0} 0 ${x2.toFixed(1)},${y2.toFixed(1)}`; };
  const [ax, ay] = pt(act, 58), [px, py] = pt(pass, 58);
  return (
    <svg viewBox="0 0 200 160" className="mx-auto h-auto w-full max-w-[240px]" role="img" aria-label="Arm lift">
      <title>{`The person lifts the arm to ${act} degrees, the examiner to ${pass} degrees`}</title>
      <g className="fill-muted" stroke="currentColor" strokeOpacity={0.35}><circle cx={74} cy={44} r={16} /><rect x={54} y={66} width={44} height={88} rx={14} /></g>
      <path d={arc(0, 180, 66)} fill="none" stroke="currentColor" strokeOpacity={0.15} strokeWidth={7} /><path d={arc(0, act, 66)} fill="none" stroke="hsl(212 75% 52%)" strokeWidth={7} />
      {pass > act + 2 && <path d={arc(act, pass, 66)} fill="none" stroke="hsl(32 92% 52%)" strokeWidth={7} strokeDasharray="4 3" />}
      <line x1={100} y1={80} x2={px} y2={py} stroke="hsl(32 92% 48%)" strokeWidth={5} strokeLinecap="round" strokeOpacity={0.45} /><line x1={100} y1={80} x2={ax} y2={ay} stroke="hsl(212 75% 52%)" strokeWidth={9} strokeLinecap="round" /><circle cx={100} cy={80} r={6} fill="currentColor" />
    </svg>
  );
}
function ShoulderGirdle() {
  const q = useQuiz<Girdle>(1); const p = useMemo(() => girdlePt(q.seed), [q.seed]); const g = GIRDLE[p.kind];
  return (
    <Frame id="shoulder-girdle" title="Stiff, weak or stuck?" sub="Two sore shoulders, endless patients. Compare power, who can lift the arm, stiffness and blood." src={['va-pmrcrit', 'va-pmr15', 'va-eular']}>
      <div className="grid items-center gap-3 sm:grid-cols-2">
        <div><ArmArc act={p.act} pass={p.pass} /><p className="text-center text-xs text-muted-foreground"><span style={{ color: wordTone('hsl(212 75% 45%)') }}>solid: the person lifts to {p.act}°</span>; <span style={{ color: wordTone(AMBER) }}>dashed: you lift to {p.pass}°</span></p></div>
        <Rows rows={[['Age', p.age], ['Power, 0 to 5', p.power], ['Stiff after waking', `${p.stiff} min`], ['CRP, mg/dL', p.crp.toFixed(1)], ['CK, U/L', p.ck.toLocaleString('en-US')], ['Wrists, knuckles', p.hands ? 'swollen' : 'quiet']]} />
      </div>
      <div className="mt-3"><Guess q={q} right={p.kind} ask="What is it?" options={[{ v: 'pmr', l: 'PMR' }, { v: 'myo', l: 'Myositis' }, { v: 'frozen', l: 'Frozen shoulders' }, { v: 'ra', l: 'Late RA' }, { v: 'thyroid', l: 'Low thyroid' }]} /></div>
      {q.guess && <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_190px]"><div className="space-y-3"><Verdict tone={q.guess === p.kind ? 'ok' : 'warn'} title={g.name}>{g.why}<span className="mt-1 block"><strong>Next: </strong>{g.next}</span></Verdict><Next onClick={q.next} /></div><JointMap marks={GMAP[p.kind]} title={`Joints in ${g.name}`} /></div>}
      <p className="mt-2 text-xs text-muted-foreground">Normal CK is up to about 200 U/L, CRP under 1 mg/dL. Values are drawn for teaching.</p>
    </Frame>
  );
}

/* ───────────── 3c. the PMR taper ───────────── */
interface PV { dose: number; drug: boolean }
function PmrTaper() {
  const [seed, setSeed] = useState(1); const [log, setLog] = useState<PV[]>([]); const [end, setEnd] = useState<'saved' | 'late' | null>(null); const [drug, setDrug] = useState(false); const p = useMemo(() => pmrPt(seed), [seed]);
  const v = log.length; const week = v * 4; const last = log[v - 1]; const st = last ? pmrState(p, week, last.dose, last.drug) : { stiff: 120, crp: 5.2, flare: true, spare: 0 };
  const states = log.map((l, i) => pmrState(p, (i + 1) * 4, l.dose, l.drug)); const good = log.filter((_, i) => !states[i].flare).map((l) => l.dose); const safe = good.length ? good[good.length - 1] : null; const relapses = states.filter((s, i) => s.flare && i > 0 && !states[i - 1].flare).length;
  const alarm = p.gcaAt !== null && v === p.gcaAt && !drug; const offWeek = log.findIndex((l) => l.dose === 0); const done = end !== null || v >= 26 || (last?.dose === 0 && !st.flare && v - offWeek >= 3);
  const dtotal = log.reduce((a, l) => a + l.dose * 28, 0); const plan = Array.from({ length: 14 }, (_, i) => [i * 4, plan15(i)] as [number, number]);
  const go = (dose: number) => { if (done) return; if (alarm) { setEnd('late'); return; } setLog((l) => [...l, { dose: Math.max(0, Math.round(dose * 2) / 2), drug }]); };
  const reset = (s: number) => { setSeed(s); setLog([]); setEnd(null); setDrug(false); };
  const drop = last && v > 1 ? log[v - 2].dose - last.dose : 0; const d = last?.dose ?? 0;
  const moves: { l: string; v: number }[] = v === 0 ? [10, 15, 20, 25, 60].map((x) => ({ l: `Start ${x} mg`, v: x })) : [...(safe !== null && safe > d ? [{ l: `Back to ${safe} mg, last good dose`, v: safe }] : []), ...(d > 0 ? [{ l: `Stay on ${d} mg`, v: d }] : [{ l: 'Stay off prednisone', v: 0 }]), ...(d >= 1 ? [{ l: '1 mg less', v: d - 1 }] : []), ...(d > 10 ? [{ l: '2.5 mg less', v: d - 2.5 }] : []), ...(d > 5 ? [{ l: '5 mg less', v: d - 5 }] : []), ...(d > 1 ? [{ l: 'Stop now', v: 0 }] : []), ...(st.flare && d < 25 ? [{ l: 'Up to 25 mg', v: 25 }] : [])];
  return (
    <Frame id="pmr-taper" title="Bring the dose down" sub="Each step is 4 weeks. A teaching model: on the 2015 plan about 43 of 100 of these patients relapse in a year, as in the pooled cohorts." src={['va-pmr15', 'va-pmrlong', 'va-eular', 'va-saphyr', 'va-silent']}>
      <p className="mb-2 text-sm">{p.name}, {p.age}. {v === 0 ? 'New PMR, stiff for 2 hours, CRP 5.2 mg/dL. Choose the first dose.' : `Visit ${v}, week ${week}.`}</p>
      <div className="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-4"><Stat label="Stiff each morning, min" value={st.stiff} tone={st.stiff > 45 ? RED : GREEN} /><Stat label="CRP, mg/dL" value={st.crp.toFixed(1)} tone={st.crp > 1 ? RED : undefined} /><Stat label="Prednisone, mg a day" value={d} /><Stat label="Total so far, mg" value={Math.round(dtotal).toLocaleString('en-US')} /></div>
      <Trend h={215} x={[0, Math.max(56, week + 4)]} y={[0, 30]} yTicks={[0, 5, 10, 15, 20, 25, 30]} xLabel="Week" yLabel="mg a day; stiffness in units of 6 min" title="Dose and stiffness over the weeks" now={week} marks={log.findIndex((l) => l.drug) >= 0 ? [{ t: log.findIndex((l) => l.drug) * 4, label: 'sarilumab', hue: 150 }] : []}
        series={[{ name: 'plan', pts: plan, hue: 215, dash: true, faint: true }, { name: 'dose', pts: log.flatMap((l, i) => [[i * 4, l.dose], [(i + 1) * 4, l.dose]] as [number, number][]), hue: 262 }, { name: 'stiffness', pts: [[0, 20] as [number, number], ...states.map((s, i) => [(i + 1) * 4, s.stiff / 6] as [number, number])], hue: 20, dots: true }]} />
      <Key items={[{ label: 'your dose', hue: 262 }, { label: 'morning stiffness', hue: 20 }, { label: '2015 plan: 10 mg by week 8, then 1 mg a month', hue: 215, dash: true }]} />
      <div className="mt-3 space-y-3" aria-live="polite">
        {end === 'saved' ? <Verdict tone="ok" title="You heard it">Jaw pain with chewing during a PMR taper is giant cell arteritis until shown otherwise. Prednisone 40 to 60 mg today, scan this week. <Go id="giant-cell-arteritis">Open the topic</Go></Verdict>
          : end === 'late' ? <Verdict tone="stop" title="The warning was missed">The jaw pain was giant cell arteritis. Two weeks later one eye went dark. A PMR dose does not protect the eye. Ask the four questions at every visit.</Verdict>
          : alarm ? <Verdict tone="warn" title="New at this visit">“By the way, my jaw gets tired when I eat meat, and my scalp hurts when I comb my hair.”</Verdict>
          : done ? <Verdict tone={relapses > 1 ? 'warn' : 'ok'} title={d === 0 ? 'Off prednisone and well' : 'Two years have passed'}>{relapses === 0 ? 'No relapse.' : relapses === 1 ? 'One relapse, handled.' : `${relapses} relapses.`} Total {Math.round(dtotal).toLocaleString('en-US')} mg. In SAPHYR the median year cost 2,044 mg on steroid alone and 777 mg with sarilumab.</Verdict>
          : v > 0 && <Verdict tone={st.flare ? 'warn' : st.spare > 6 ? 'info' : 'ok'} title={st.flare ? (v === 1 && d < 15 ? 'Not enough to start with' : 'Relapse') : st.spare > 6 ? 'Well, but on more than needed' : 'In control'}>{st.flare ? (drop > 2.5 ? `The last step was ${drop} mg. Below 10 mg go down by 1 mg.` : 'The disease was still alive at this dose. Go back to the last dose that worked, then slower.') : st.spare > 6 ? (d > 30 ? 'Over 30 mg is advised against in PMR. Come down now.' : 'You have room to come down faster.') : 'Bring the dose down by the next step.'} {st.flare && last?.drug && 'CRP is low although it is a flare: the drug hides it.'}</Verdict>}
        {!done && v > 1 && relapses > 0 && <Toggle label="Add sarilumab 200 mg every 2 weeks" on={drug} onChange={setDrug} hint="After a relapse. Neutrophils 2,000 and platelets 150,000 or more. CRP no longer guides you." />}
        {!done && <div className="flex flex-wrap gap-1.5">{moves.map((m) => <Chip key={m.l} on={false} onClick={() => go(m.v)}>{m.l}</Chip>)}{v > 0 && <Chip on={false} onClick={() => (alarm ? setEnd('saved') : undefined)} disabled={!alarm}>Treat as GCA today</Chip>}</div>}
        <div className="flex flex-wrap gap-2"><Button variant="outline" onClick={() => reset(seed)}><RotateCcw className="h-4 w-4" /> Same patient again</Button><Next onClick={() => reset(seed + 1)} /></div>
        {done && end === null && <p className="text-xs text-muted-foreground">What this patient needed: {need(p, 8, false).toFixed(1)} mg at week 8, {need(p, 26, false).toFixed(1)} at week 26, {need(p, 52, false).toFixed(1)} at week 52, without a second drug.</p>}
      </div>
    </Frame>
  );
}

/* ───────────── 4a. hunt the narrowing ───────────── */
const LIMBS: [keyof ReturnType<typeof huntPt>['bp'], string][] = [['ra', 'Right arm'], ['la', 'Left arm'], ['rl', 'Right leg'], ['ll', 'Left leg']];
function PulseHunt() {
  const [seed, setSeed] = useState(1); const p = useMemo(() => huntPt(seed), [seed]); const [mode, setMode] = useState<'feel' | 'listen' | 'mark'>('feel'); const [found, setFound] = useState<{ k: string; t: string; bad: boolean }[]>([]); const [mark, setMark] = useState<string[]>([]); const [done, setDone] = useState(false); const [score, setScore] = useState({ n: 0, ok: 0 });
  const reset = (s: number) => { setSeed(s); setFound([]); setMark([]); setDone(false); setMode('feel'); };
  const tap = (id: string) => {
    if (done) return; const name = VESSEL[id]?.name ?? id;
    if (mode === 'mark') { if (HUNT.includes(id)) setMark((m) => (m.includes(id) ? m.filter((x) => x !== id) : [...m, id])); return; }
    const f = feel(id, p.les); const r = mode === 'feel' ? f.pulse : f.bruit;
    const t = r === null ? (mode === 'feel' ? 'too deep to feel' : 'nothing to hear') : r; const bad = r !== null && r !== 'full' && r !== 'silent';
    setFound((l) => [{ k: `${mode}-${id}`, t: `${mode === 'feel' ? 'Pulse' : 'Sound'}, ${name}: ${t}`, bad }, ...l.filter((x) => x.k !== `${mode}-${id}`)].slice(0, 8));
  };
  const ok = mark.length === p.les.length && mark.every((m) => p.les.includes(m)); const top = Math.max(p.bp.ra, p.bp.la, p.bp.rl, p.bp.ll); const d = armDiff(p.bp.ra, p.bp.la); const arms = Math.max(p.bp.ra, p.bp.la); const legs = Math.max(p.bp.rl, p.bp.ll);
  const marks: Record<string, VesselMark> = done ? Object.fromEntries(p.les.map((l) => [l, { kind: 'narrow', amount: 0.8 }])) : Object.fromEntries(mark.map((l) => [l, { kind: 'narrow', amount: 0.5 }]));
  const why = [d >= 20 && `Arms ${d} mm Hg apart: the lower arm is behind a narrowing, near the collarbone or in the armpit. The bruit tells which.`, legs < arms - 10 && 'Legs below arms: the aorta is narrow above the legs, or an iliac artery on one side.', legs > arms + 25 && 'Both arms far below the legs: both arm arteries are narrow. The leg gives the true pressure.', p.les.some((l) => l.startsWith('renal')) && 'High pressure with a flank bruit: a renal artery. The kidney calls for more pressure.', p.les.some((l) => l.startsWith('carotid')) && 'A weak, tender carotid with a bruit. It does not change any cuff.'].filter((x): x is string => !!x);
  return (
    <Frame id="pulse-hunt" title="Find the narrow artery" sub="Four cuffs, two fingers, one stethoscope. Tap an artery to feel or listen, then mark what is narrow. Pressures come from a teaching model." src={['va-takcrit', 'va-takkid', 'va-acr']}>
      <p className="mb-2 text-sm">A {p.age}-year-old {p.age < 18 ? p.who : p.who === 'girl' ? 'woman' : 'man'} with fatigue and a high CRP. Upper pressures, mm Hg:</p>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{LIMBS.map(([k, l]) => <Stat key={k} label={l} value={p.bp[k]} tone={top - p.bp[k] >= 30 ? RED : p.bp[k] >= 140 ? AMBER : undefined} />)}</div>
      <div className="mt-3 grid gap-3 sm:grid-cols-[260px_1fr]">
        <VesselTree marks={marks} ring={done ? mark : []} onPick={tap} title="Arteries of the body: tap one" />
        <div className="min-w-0 space-y-3">
          <Segmented label="Your tap will" value={mode} onChange={setMode} options={[{ v: 'feel', l: 'Feel' }, { v: 'listen', l: 'Listen' }, { v: 'mark', l: 'Mark narrow' }]} />
          <ul className="min-h-[5rem] space-y-0.5 text-sm" aria-live="polite">{found.length === 0 && <li className="text-muted-foreground">Start with both arm arteries, then the legs. The patient’s right side is on your left.</li>}{found.map((f) => <li key={f.k} style={{ color: f.bad ? wordTone(RED) : undefined }}>{f.t}</li>)}</ul>
          <div className="text-sm"><span className="font-medium">Marked: </span>{mark.length ? mark.map((m) => VESSEL[m]?.name ?? m).join(', ') : 'none yet'}</div>
          {!done && <Button disabled={!mark.length} onClick={() => { setDone(true); setScore((x) => ({ n: x.n + 1, ok: x.ok + (ok ? 1 : 0) })); }}>Check my answer</Button>}
          <div className="text-xs text-muted-foreground">{score.ok} of {score.n} right</div>
        </div>
      </div>
      {done && <div className="mt-3 space-y-3" aria-live="polite"><Verdict tone={ok ? 'ok' : 'warn'} title={`Narrow: ${p.les.map((l) => VESSEL[l]?.name ?? l).join(', ')}`}>{why.map((w) => <span key={w} className="block">{w}</span>)}<span className="mt-1 block"><strong>Pressure to treat: {top}, </strong>from the limb with the highest reading.{top !== arms && ' Write that limb in the chart.'}</span></Verdict><Next onClick={() => reset(seed + 1)} /></div>}
    </Frame>
  );
}

/* ───────────── 4b. the 2022 points ───────────── */
interface TIn { age: number; ra: number; la: number; arteries: string[]; f: Record<'female' | 'angina' | 'claud' | 'bruit' | 'pulse' | 'carotid', boolean> }
const TF0: TIn['f'] = { female: false, angina: false, claud: false, bruit: false, pulse: false, carotid: false };
const TPTS: { l: string; v: TIn }[] = [
  { l: 'Girl, 11, high pressure', v: { age: 11, ra: 154, la: 118, arteries: ['subclavian-l', 'abdominal', 'renal-l', 'renal-r'], f: { ...TF0, female: true, bruit: true } } },
  { l: 'Woman, 26, dizzy', v: { age: 26, ra: 124, la: 82, arteries: ['subclavian-l', 'carotid-l', 'carotid-r'], f: { ...TF0, female: true, claud: true, bruit: true, pulse: true } } },
  { l: 'Man, 66, smoker', v: { age: 66, ra: 146, la: 122, arteries: ['subclavian-l'], f: { ...TF0, bruit: true } } },
  { l: 'Woman, 34, beads', v: { age: 34, ra: 152, la: 150, arteries: ['renal-r'], f: { ...TF0, female: true } } },
];
const TFL: [keyof TIn['f'], string, number][] = [['female', 'Female', 1], ['angina', 'Angina', 2], ['claud', 'Arm or leg pain with use', 2], ['bruit', 'Bruit', 2], ['pulse', 'Weak arm pulse', 2], ['carotid', 'Weak or tender carotid', 2]];
function TakPoints() {
  const [p, setP] = useState<TIn>(TPTS[0].v); const d = armDiff(p.ra, p.la); const r = takScore({ age: p.age, ...p.f, diff: d, arteries: p.arteries });
  const tap = (id: string) => setP((o) => ({ ...o, arteries: o.arteries.includes(id) ? o.arteries.filter((x) => x !== id) : [...o.arteries, id] }));
  return (
    <Frame id="tak-points" title="The 2022 points on the artery map" sub="Tap each artery that is narrowed, closed or widened on the scan. The nine territories, pairs and belly points count themselves." src={['va-takcrit']}>
      <Presets items={TPTS} onPick={setP} label="Patient:" />
      <div className="grid gap-3 sm:grid-cols-[250px_1fr]">
        <VesselTree marks={Object.fromEntries(p.arteries.map((a) => [a, { kind: 'narrow', amount: 0.7 } as VesselMark]))} onPick={tap} title="Tap arteries that are narrowed on the scan" />
        <div className="min-w-0 space-y-3">
          <Slider label="Age" value={p.age} min={2} max={80} onChange={(v) => setP((o) => ({ ...o, age: v }))} />
          <Slider label="Right arm, upper pressure" value={p.ra} min={60} max={200} onChange={(v) => setP((o) => ({ ...o, ra: v }))} /><Slider label="Left arm, upper pressure" value={p.la} min={60} max={200} onChange={(v) => setP((o) => ({ ...o, la: v }))} hint={`Difference ${d} mm Hg; 20 or more scores 1`} />
          <div className="flex flex-wrap gap-1.5">{TFL.map(([k, l, n]) => <Chip key={k} on={p.f[k]} onClick={() => setP((o) => ({ ...o, f: { ...o.f, [k]: !o.f[k] } }))}>{l}, {n}</Chip>)}</div>
        </div>
      </div>
      <div className="mt-3 space-y-3" aria-live="polite">
        <Rows rows={r.rows.filter((x) => x[1] > 0 || x[0].startsWith('Terr')).map(([a, b]) => [a, `+${b}`])} />
        <Verdict tone={r.fits ? 'ok' : r.entry ? 'warn' : 'info'} title={!r.entry ? 'The entry door is closed' : `${r.s} points; the line is 5`}>{p.age > 60 ? 'Over 60 at diagnosis the criteria do not apply. Plaque or giant cell arteritis is far more likely.' : !r.n ? 'Without proof on imaging there is no classification. Scan the aorta and its branches.' : r.fits ? 'Fits Takayasu, once mimics are out: fibromuscular dysplasia, coarctation, infection such as tuberculosis or syphilis, and IgG4 disease.' : 'Not enough. One narrow artery in a young person can be fibromuscular dysplasia, a clot or trauma. Look at the wall and the CRP.'}</Verdict>
      </div>
    </Frame>
  );
}

/* ───────────── 4c. GCA, Takayasu or plaque ───────────── */
const LVV: Record<Lvv, { name: string; map: Record<string, VesselMark>; pts: string[] }> = {
  gca: { name: 'Giant cell arteritis', map: { 'temporal-l': { kind: 'thick' }, 'temporal-r': { kind: 'thick' }, 'axillary-l': { kind: 'narrow' }, 'axillary-r': { kind: 'narrow' }, thoracic: { kind: 'thick' } }, pts: ['Over 50, often over 70', 'Head, jaw, eyes; PMR in about half', 'Both axillary arteries, long and smooth', 'Late aneurysm of the chest aorta', 'Steroid; tocilizumab or upadacitinib'] },
  tak: { name: 'Takayasu arteritis', map: { 'subclavian-l': { kind: 'narrow' }, 'carotid-l': { kind: 'narrow' }, abdominal: { kind: 'narrow' }, 'renal-l': { kind: 'narrow' }, 'renal-r': { kind: 'narrow' } }, pts: ['Usually under 50, mostly 20 to 30; children too', 'Lost pulse, high pressure, fainting', 'Subclavian (left first), carotid, belly aorta, renal', 'Narrowings in 98 of 100', 'Steroid plus a conventional drug at once'] },
  plaque: { name: 'Atherosclerosis', map: { 'iliac-l': { kind: 'narrow' }, 'femoral-r': { kind: 'narrow' }, 'carotid-r': { kind: 'narrow' }, abdominal: { kind: 'bulge' } }, pts: ['Older, smoking, diabetes, LDL', 'Normal CRP, no fever', 'Branch points and legs; armpit spared', 'Short, rough, calcified', 'Statin, stop smoking, antiplatelet'] },
};
function GcaOrTak() {
  const q = useQuiz<Lvv>(1); const p = useMemo(() => lvvPt(q.seed), [q.seed]); const [view, setView] = useState<Lvv>('gca'); const L = LVV[q.guess ? p.kind : view];
  return (
    <Frame id="gca-or-tak" title="Giant cell, Takayasu or plaque?" sub="Endless scans. Read age, story and map together." src={['va-chcc', 'va-gcacrit', 'va-takcrit', 'va-nih', 'va-mimic']}>
      <div className="grid gap-3 sm:grid-cols-2">
        <div><VesselTree marks={Object.fromEntries(Object.entries(p.marks).map(([k, v]) => [k, { kind: v } as VesselMark]))} title="This patient’s arteries" /><p className="text-center text-xs text-muted-foreground">Orange: narrow. Yellow: thick wall. Violet ball: aneurysm.</p></div>
        <div className="min-w-0 space-y-3">
          <Rows rows={[['Age', p.age], ['Sex', p.who], ['CRP, mg/dL', p.crp.toFixed(1)], ['Story', p.extra]]} />
          <svg viewBox="0 0 300 54" className="h-auto w-full" role="img" aria-label="Age at onset">
            <title>{`Age ${p.age} on the scale of usual onset: Takayasu under 50, giant cell arteritis over 50`}</title>
            <rect x={10} y={18} width={140} height={12} rx={6} fill="hsl(340 70% 60%)" fillOpacity={0.6} /><rect x={150} y={18} width={140} height={12} rx={6} fill="hsl(12 80% 58%)" fillOpacity={0.6} /><g fontSize={10.5} fill="currentColor"><text x={80} y={48} textAnchor="middle">Takayasu</text><text x={220} y={48} textAnchor="middle">giant cell, plaque</text><text x={150} y={48} textAnchor="middle">50</text></g>
            <path d={`M${10 + (Math.min(100, p.age) / 100) * 280},17l-5,-10h10Z`} fill="currentColor" />
          </svg>
          <Guess q={q} right={p.kind} ask="Which one?" options={[{ v: 'gca', l: 'Giant cell' }, { v: 'tak', l: 'Takayasu' }, { v: 'plaque', l: 'Plaque' }]} />
          {q.guess && <><Verdict tone={q.guess === p.kind ? 'ok' : 'warn'} title={LVV[p.kind].name}>{p.kind === 'plaque' ? 'A normal CRP, leg arteries and risk factors. No steroid.' : p.kind === 'gca' ? `At ${p.age} with inflammation, and arms rather than kidneys on the map.` : `At ${p.age} with inflammation, and aortic branches on the map.`}</Verdict><Next onClick={q.next} /></>}
        </div>
      </div>
      <div className="mt-4 border-t pt-3">
        {!q.guess && <Segmented label="Typical maps" value={view} onChange={setView} options={[{ v: 'gca', l: 'Giant cell' }, { v: 'tak', l: 'Takayasu' }, { v: 'plaque', l: 'Plaque' }]} />}
        <div className="mt-3 grid items-center gap-3 sm:grid-cols-[180px_1fr]"><VesselTree marks={L.map} title={`Typical arteries in ${L.name}`} className="max-w-[180px]" /><div className="text-sm"><div className="font-semibold">Typical: {L.name}</div><ul className="mt-1 list-disc space-y-0.5 pl-5">{L.pts.map((x) => <li key={x}>{x}</li>)}</ul></div></div>
      </div>
    </Frame>
  );
}

export const TOOLS_VA: Record<string, () => ReactElement> = {
  'vessel-ladder': () => <VesselLadder />,
  'sign-to-size': () => <SignToSize />,
  'vasculitis-mimics': () => <Mimics />,
  'where-to-biopsy': () => <WhereBiopsy />,
  'gca-odds': () => <GcaOdds />,
  'halo-scan': () => <HaloScan />,
  'gca-first-day': () => <FirstDay />,
  'gca-taper': () => <GcaTaper />,
  'pmr-points': () => <PmrPoints />,
  'pmr-taper': () => <PmrTaper />,
  'shoulder-girdle': () => <ShoulderGirdle />,
  'pulse-hunt': () => <PulseHunt />,
  'tak-points': () => <TakPoints />,
  'gca-or-tak': () => <GcaOrTak />,
};
