/* eslint-disable react-refresh/only-export-components */
import { useMemo, useState, type ReactElement, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Pause, Play, RotateCcw, Shuffle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Segmented, Slider, Toggle, Verdict, type Tone } from '@/components/ui/Controls';
import { Trend, Key } from '@/components/care/Trend';
import { Crowd } from '@/components/care/Crowd';
import { rng, TONES, mix } from '@/lib/skin';
import { useClock } from '@/lib/useClock';
import { cn, ink, wordTone } from '@/lib/utils';
import { Frame, Stat } from './Frame';
import {
  APS0, FEATS, LN_CLASSES, LONG, PLASMA, RASH, ROAD, RX, apsPoints, apsPt, beats, biopsy, blockBy, blockRisk, clotShare, csleDose, cup, fall, goalAt, igg, lnPlans, onRoad, r2, rashPt, readUpcr, road, side, strip, tubes, upcr,
  type AgeBand, type ApsIn, type Biopsy, type Block, type Fit, type LnClass, type LnIn, type Plasma, type Prof, type RashKind, type RashPt, type Rx, type Step,
} from '@/lib/clinical/lb';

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

/* ───────────── 1a. one cup of urine ───────────── */
const CUPS: { l: string; v: { p: number; c: number; w: number; age: AgeBand; am: boolean; sway: number } }[] = [
  { l: 'Lupus, class IV', v: { p: 1.6, c: 1.1, w: 1.5, age: 'adult', am: true, sway: 0 } },
  { l: 'Same, 4 L of water', v: { p: 1.6, c: 1.1, w: 4, age: 'adult', am: true, sway: 0 } },
  { l: 'Teen, standing leak', v: { p: 0.12, c: 1.2, w: 1.2, age: 'child', am: false, sway: 0.7 } },
  { l: 'Girl of 7, 23 kg', v: { p: 0.35, c: 0.4, w: 0.9, age: 'child', am: true, sway: 0 } },
  { l: 'Baby of 9 months', v: { p: 0.03, c: 0.08, w: 0.4, age: 'infant', am: true, sway: 0 } },
];
function UrineTool() {
  const [s, setS] = useState(CUPS[0].v); const set = (q: Partial<typeof s>) => setS((o) => ({ ...o, ...q }));
  const g = s.p + (s.am ? 0 : s.sway); const u = cup(g, s.c, s.w); const v = upcr(u.p, u.c); const st = strip(u.p); const b = readUpcr(v, s.age);
  const words: Record<typeof b, [Tone, string, string]> = {
    normal: ['ok', 'Normal', 'Test again in 6 to 12 months, and at once with any flare.'], raised: ['info', 'A little high', 'Repeat with first-morning urine. Exclude infection, fever and hard exercise.'],
    biopsy: ['warn', 'Over the biopsy line', 'Repeat within days with sediment and creatinine. Lasting: biopsy.'], nephrotic: ['stop', 'Nephrotic range', 'Swelling, low albumin, clots. Biopsy soon, and ask for antiphospholipid antibodies.'],
  };
  const lvl = 40 + Math.min(1, s.w / 4) * 74; const deep = Math.max(0.12, Math.min(0.95, 1.05 - s.w / 4.4)); const strips = ['negative', 'trace', '1+', '2+', '3+', '4+']; const si = strips.indexOf(st);
  return (
    <Frame id="spot-urine" title="One cup of urine" sub="Water changes both numbers in the cup, not their ratio. That is why you divide." src={['lb-uprot', 'lb-acr24', 'lb-share']}>
      <Presets items={CUPS} onPick={setS} label="Cup:" />
      <svg viewBox="0 0 360 176" className="h-auto w-full" role="img" aria-label={`Protein ${Math.round(u.p)} over creatinine ${Math.round(u.c)} is ${r2(v)}`}>
        <title>{`Protein ${Math.round(u.p)} over creatinine ${Math.round(u.c)} is ${r2(v)}`}</title>
        <path d={`M16,${150 - lvl}H92L86,150Q54,158 22,150Z`} fill="hsl(46 85% 52%)" opacity={deep} /><path d="M12,22L22,150Q54,158 86,150L96,22" fill="none" stroke="currentColor" strokeOpacity={0.6} strokeWidth={2} />
        {Array.from({ length: Math.min(26, Math.max(1, Math.round(u.p / 12))) }, (_, i) => <circle key={`p${i}`} cx={28 + ((i * 37) % 54)} cy={146 - ((i * 23) % Math.max(6, lvl - 10))} r={3.2} fill={hsl(352)} />)}
        {Array.from({ length: Math.min(26, Math.max(1, Math.round(u.c / 12))) }, (_, i) => <rect key={`c${i}`} x={25 + ((i * 29 + 11) % 56)} y={141 - ((i * 31 + 9) % Math.max(6, lvl - 12))} width={5} height={5} fill={hsl(210)} />)}
        <text x={54} y={172} fontSize={10.5} textAnchor="middle" fill="currentColor">{`${s.w} L a day`}</text>
        <text x={112} y={16} fontSize={10.5} fill="currentColor">test strip</text>
        {strips.map((x, i) => <g key={x}><rect x={112} y={22 + i * 21} width={18} height={17} rx={3} fill={`hsl(${70 + i * 18} 55% ${80 - i * 9}%)`} stroke="currentColor" strokeWidth={i === si ? 3 : 0.5} strokeOpacity={i === si ? 1 : 0.3} /><text x={136} y={35 + i * 21} fontSize={10.5} fontWeight={i === si ? 700 : 400} fill="currentColor">{x}</text></g>)}
        <circle cx={206} cy={34} r={5} fill={hsl(352)} /><text x={216} y={38} fontSize={12} fill="currentColor">{`protein ${Math.round(u.p)} mg/dL`}</text>
        <path d="M200,52H346" stroke="currentColor" strokeWidth={1.6} /><rect x={201} y={64} width={10} height={10} fill={hsl(210)} /><text x={216} y={73} fontSize={12} fill="currentColor">{`creatinine ${Math.round(u.c)} mg/dL`}</text>
        <text x={272} y={112} fontSize={26} fontWeight={700} textAnchor="middle" fill="currentColor">{`${r2(v)} g/g`}</text>
        <path d="M200,136H346" stroke="currentColor" strokeOpacity={0.35} strokeWidth={6} strokeLinecap="round" /><path d={`M${200 + 146 * (0.5 / 5)},126V146M${200 + 146 * (3.5 / 5)},126V146`} stroke="currentColor" strokeWidth={1.4} /><circle cx={200 + 146 * Math.min(1, v / 5)} cy={136} r={7} fill={hsl(b === 'normal' ? 150 : b === 'raised' ? 200 : b === 'biopsy' ? 34 : 352)} stroke="hsl(var(--card))" strokeWidth={2} />
        <text x={215} y={160} fontSize={10} textAnchor="middle" fill="currentColor">0.5</text><text x={302} y={160} fontSize={10} textAnchor="middle" fill="currentColor">3.5</text>
      </svg>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <Slider label="Water: urine in a day" value={s.w} min={0.3} max={5} step={0.1} unit=" L" onChange={(w) => set({ w })} />
        <Slider label="Protein leaking at rest" value={s.p} min={0} max={6} step={0.01} unit=" g a day" onChange={(p) => set({ p })} />
        <Slider label="Creatinine made (muscle)" value={s.c} min={0.05} max={2.5} step={0.05} unit=" g a day" hint="little muscle: the ratio reads high" onChange={(c) => set({ c })} />
        <Slider label="Extra leak when standing" value={s.sway} min={0} max={1.5} step={0.05} unit=" g a day" onChange={(sway) => set({ sway })} />
        <Segmented label="When was it taken?" value={s.am ? 'am' : 'pm'} options={[{ v: 'am', l: 'First morning' }, { v: 'pm', l: 'Afternoon' }]} onChange={(x) => set({ am: x === 'am' })} />
        <Segmented<AgeBand> label="Age" value={s.age} options={[{ v: 'infant', l: '6 to 24 mo' }, { v: 'child', l: '2 to 17 y' }, { v: 'adult', l: 'Adult' }]} onChange={(age) => set({ age })} />
      </div>
      <div className="mt-3"><Verdict tone={words[b][0]} title={`${Math.round(u.p)} ÷ ${Math.round(u.c)} = ${r2(v)} g/g: ${words[b][1].toLowerCase()}`}>
        {words[b][2]} {!s.am && s.sway > 0.1 ? 'This cup was filled after hours of standing. Take the first-morning cup before you call it nephritis.' : ''} {si <= 2 && v > 0.5 ? `The strip shows only ${st}: thin urine hides a real leak.` : si >= 3 && v <= 0.5 ? `The strip shows ${st} only because the urine is concentrated.` : ''} Normal at this age: {s.age === 'infant' ? '0.5' : '0.2'} or less.
      </Verdict></div>
    </Frame>
  );
}

/* ───────────── 1b. the glomerulus, class by class ───────────── */
type Look = 'light' | 'glow' | 'wall';
const LOOPS: [number, number, number][] = [[180, 78, 27], [126, 98, 27], [234, 98, 27], [102, 146, 26], [258, 146, 26], [122, 194, 26], [238, 194, 26], [180, 214, 27], [152, 142, 25], [208, 142, 25], [180, 178, 21]];
const LN_WORD: Record<LnClass, { name: string; look: string; where: string; tx: string; mes: boolean; endo: number; epi: boolean }> = {
  I: { name: 'Class I, minimal mesangial', look: 'Normal under the light microscope.', where: 'A little deposit in the stalk, seen only by glow.', tx: 'Treat the lupus, not the kidney.', mes: true, endo: 0, epi: false },
  II: { name: 'Class II, mesangial', look: 'Four or more nuclei crowd each stalk; open capillaries.', where: 'Deposits in the stalk only.', tx: 'Hydroxychloroquine, block the leak, watch: up to half move on to III or IV.', mes: true, endo: 0, epi: false },
  III: { name: 'Class III, focal', look: 'Cells fill some loops in under half of the glomeruli.', where: 'Deposits between lining and wall: blood sees them.', tx: 'Three drugs, like class IV.', mes: true, endo: 0.35, epi: false },
  IV: { name: 'Class IV, diffuse', look: 'Loops full of cells, stiff pink wire loops, half or more of the glomeruli.', where: 'Thick deposits on the blood side of the wall.', tx: 'Three drugs now, today’s steroid pulse first.', mes: true, endo: 1, epi: false },
  V: { name: 'Class V, membranous', look: 'Thick walls, open loops, few extra cells.', where: 'Grains on the urine side of the wall: podocytes lose their feet.', tx: 'With 1 g/g or more: mycophenolate, a CNI and steroid.', mes: true, endo: 0, epi: true },
  VI: { name: 'Class VI, scarred', look: 'Nine of ten glomeruli are solid balls of scar.', where: 'Little glow is left.', tx: 'No stronger drugs. Protect what works and plan a transplant.', mes: false, endo: 0, epi: false },
  'IV+V': { name: 'Class IV + V', look: 'Full loops and thick walls together.', where: 'Deposits on both sides of the wall.', tx: 'Treat as class IV; a CNI fits when the leak is heavy.', mes: true, endo: 1, epi: true },
};
function Glomerulus({ b, look }: { b: Biopsy; look: 'light' | 'glow' }) {
  const w = LN_WORD[b.cls]; const R = rng(b.seed + 91); const glow = look === 'glow'; const scar = b.cls === 'VI'; const wall = w.epi ? 6 : 2.6; const q = Array.from({ length: 400 }, () => R()); let k = 0; const n = () => q[k++ % 400];
  const hit = LOOPS.map((_, i) => (w.endo >= 1 ? i % 5 !== 3 : w.endo > 0 ? [2, 4, 6].includes(i) : false)); const cyt = glow ? 'hsl(150 40% 12%)' : 'hsl(330 45% 86%)'; const nuc = 'hsl(262 45% 42%)'; const green = 'hsl(125 85% 62%)';
  return (
    <svg viewBox="0 0 360 300" className="h-auto w-full rounded-xl" role="img" aria-label={`A glomerulus, ${glow ? 'by immunofluorescence' : 'by light microscope'}`}>
      <title>{`A glomerulus, ${glow ? 'by immunofluorescence' : 'by light microscope'}`}</title>
      <rect width={360} height={300} fill={glow ? 'hsl(150 40% 5%)' : 'hsl(330 45% 93%)'} />
      {!glow && Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; const x = 180 + Math.cos(a) * 186, y = 148 + Math.sin(a) * 164; return <g key={i}><circle cx={x} cy={y} r={30} fill="hsl(338 50% 80%)" stroke="hsl(338 40% 62%)" /><circle cx={x} cy={y} r={11} fill="hsl(330 45% 95%)" /></g>; })}
      <path d="M150,28C150,8 140,2 128,-4H232C220,2 210,8 210,28" fill={glow ? 'hsl(150 30% 10%)' : 'hsl(350 55% 78%)'} />
      <circle cx={180} cy={146} r={122} fill={glow ? 'hsl(150 40% 7%)' : 'hsl(330 40% 97%)'} stroke={glow ? 'hsl(150 30% 22%)' : 'hsl(338 45% 58%)'} strokeWidth={4} />
      {scar ? <g>
        <path d="M180,46C236,44 262,96 256,146S224,230 178,226 96,196 100,142 126,48 180,46Z" fill={glow ? 'hsl(150 40% 13%)' : 'hsl(338 62% 74%)'} />
        {Array.from({ length: 16 }, (_, i) => <path key={i} d={`M${118 + n() * 110},${72 + n() * 130}q${10 + n() * 14},${-8 + n() * 16} ${26 + n() * 12},0`} fill="none" stroke={glow ? 'hsl(125 60% 34%)' : 'hsl(338 45% 60%)'} strokeWidth={2} />)}
        {!glow && Array.from({ length: 7 }, (_, i) => <ellipse key={`n${i}`} cx={120 + n() * 110} cy={80 + n() * 120} rx={4} ry={3} fill={nuc} opacity={0.6} />)}
      </g> : <g>
        <path d="M180,30L180,110M180,110L152,142M180,110L208,142M180,110V178M152,142L126,98M152,142L102,146M152,142L122,194M208,142L234,98M208,142L258,146M208,142L238,194M180,178V214M180,110V78" stroke={glow ? 'hsl(150 40% 14%)' : 'hsl(334 50% 74%)'} strokeWidth={17} strokeLinecap="round" fill="none" />
        {LOOPS.map(([x, y, r], i) => <g key={i}>
          <circle cx={x} cy={y} r={r} fill={hit[i] && !glow ? 'hsl(326 50% 78%)' : cyt} stroke={glow ? 'hsl(150 30% 24%)' : 'hsl(338 60% 58%)'} strokeWidth={glow ? 1.4 : hit[i] ? (i % 3 === 1 ? 8 : 4) : wall} />
          {!hit[i] && !glow && <circle cx={x} cy={y} r={r - wall - 3} fill="hsl(345 60% 96%)" />}
          {!hit[i] && !glow && [0, 1].map((j) => <circle key={j} cx={x - 7 + j * 13} cy={y - 3 + j * 8} r={5} fill="hsl(356 70% 64%)" />)}
          {hit[i] && !glow && Array.from({ length: 7 }, (_, j) => <ellipse key={j} cx={x + (n() - 0.5) * r * 1.3} cy={y + (n() - 0.5) * r * 1.3} rx={4.6} ry={3.4} fill={nuc} />)}
          {!glow && [0, 1].map((j) => { const a = n() * 6.28; return <ellipse key={`e${j}`} cx={x + Math.cos(a) * (r + 4)} cy={y + Math.sin(a) * (r + 4)} rx={4} ry={2.6} fill={nuc} opacity={0.75} />; })}
          {glow && hit[i] && <circle cx={x} cy={y} r={r - 3} fill="none" stroke={green} strokeWidth={5.5} strokeDasharray={`${12 + n() * 10} 3 ${6 + n() * 8} 2`} />}
          {glow && w.epi && <circle cx={x} cy={y} r={r + 2.5} fill="none" stroke={green} strokeWidth={3} strokeDasharray="0.4 4.6" strokeLinecap="round" />}
        </g>)}
        {[[180, 110], [152, 116], [208, 116], [128, 124], [232, 124], [140, 168], [220, 168], [180, 196], [166, 160], [196, 160]].map(([x, y], i) => glow
          ? (w.mes && Array.from({ length: b.cls === 'I' ? 3 : 6 }, (_, j) => <circle key={`${i}-${j}`} cx={x + (n() - 0.5) * 13} cy={y + (n() - 0.5) * 13} r={1.6 + n() * 1.5} fill={green} opacity={b.cls === 'I' ? 0.75 : 1} />))
          : Array.from({ length: b.cls === 'II' ? 6 : w.endo >= 1 ? 4 : 2 }, (_, j) => <ellipse key={`${i}-${j}`} cx={x + (n() - 0.5) * 16} cy={y + (n() - 0.5) * 15} rx={3.8} ry={3} fill={nuc} />))}
        {b.crescent && !glow && <g><path d="M66,180A122,122 0 0 0 226,258C204,240 178,246 150,240 112,232 88,214 66,180Z" fill="hsl(320 45% 72%)" />{Array.from({ length: 16 }, (_, i) => { const a = 2.75 - (i / 15) * 1.45; return <ellipse key={i} cx={180 + Math.cos(a) * (108 - (i % 2) * 9)} cy={146 + Math.sin(a) * (108 - (i % 2) * 9)} rx={4.4} ry={3} fill={nuc} />; })}</g>}
      </g>}
    </svg>
  );
}
/** One capillary wall, enlarged: blood side on the left, urine side on the right. */
function Wall({ cls }: { cls: LnClass }) {
  const w = LN_WORD[cls]; const feet = !w.epi && cls !== 'VI';
  return (
    <svg viewBox="0 0 360 300" className="h-auto w-full rounded-xl border" role="img" aria-label="One capillary wall, enlarged">
      <title>One capillary wall, enlarged</title>
      <rect width={150} height={300} fill="hsl(352 70% 55%)" opacity={0.14} /><rect x={200} width={160} height={300} fill="hsl(46 90% 55%)" opacity={0.16} />
      <text x={12} y={20} fontSize={12} fontWeight={700} fill="currentColor">blood</text><text x={348} y={20} fontSize={12} fontWeight={700} textAnchor="end" fill="currentColor">urine</text>
      {[60, 118].map((y) => <ellipse key={y} cx={54} cy={y} rx={24} ry={15} fill={hsl(356, 65, 60)} />)}
      {w.endo > 0 && [178, 226].map((y) => <g key={y}><circle cx={84} cy={y} r={20} fill="hsl(262 50% 80%)" stroke={hsl(262)} />{[-7, 0, 7].map((d) => <circle key={d} cx={84 + d} cy={y + (d ? -3 : 4)} r={5} fill="hsl(262 45% 42%)" />)}</g>)}
      {Array.from({ length: 11 }, (_, i) => <rect key={i} x={136} y={34 + i * 21} width={8} height={16} rx={3} fill={hsl(330, 50, 62)} />)}
      <rect x={156} y={30} width={cls === 'V' || cls === 'IV+V' ? 26 : 16} height={232} rx={4} fill="hsl(215 25% 58%)" />
      {w.endo > 0 && [66, 124, 188, 236].map((y) => <ellipse key={y} cx={150} cy={y} rx={8} ry={20} fill="hsl(28 85% 48%)" />)}
      {w.epi && Array.from({ length: 9 }, (_, i) => <path key={i} d={`M182,${40 + i * 25}q18,8 0,17Z`} fill="hsl(28 85% 48%)" />)}
      {feet ? Array.from({ length: 12 }, (_, i) => <path key={i} d={`M176,${34 + i * 19}h12v13h-12Z`} fill={hsl(172, 45, 48)} />) : <rect x={w.epi ? 200 : 176} y={34} width={13} height={226} rx={6} fill={hsl(172, 45, 48)} />}
      <path d={`M${w.epi ? 212 : 188},40C236,70 232,110 250,140S236,220 ${w.epi ? 212 : 188},254`} fill={hsl(172, 45, 48)} opacity={0.45} />
      {w.mes && <g>{[0, 1, 2, 3].map((i) => <circle key={i} cx={104 + i * 13} cy={284 - (i % 2) * 8} r={5.5} fill="hsl(28 85% 48%)" />)}</g>}
      <g fontSize={10.5} fill="currentColor"><text x={8} y={287}>stalk (mesangium)</text><text x={262} y={106}>podocyte</text><text x={262} y={120}>{feet ? 'feet in place' : 'feet melted'}</text><text x={262} y={60}>{w.epi ? 'grains outside' : ''}</text><text x={14} y={160}>{w.endo > 0 ? 'white cells' : ''}</text></g>
    </svg>
  );
}
const GLOM_HUE = { ok: 'hsl(150 35% 62%)', fire: 'hsl(8 78% 55%)', scar: 'hsl(338 25% 62%)' };
function GlomTool() {
  const [mode, setMode] = useState<'quiz' | 'free'>('quiz'); const [look, setLook] = useState<Look>('light'); const [free, setFree] = useState<LnClass>('IV'); const q = useQuiz<LnClass>(4);
  const b = useMemo(() => (mode === 'quiz' ? biopsy(q.seed) : biopsy(20 + LN_CLASSES.indexOf(free), free)), [mode, q.seed, free]); const w = LN_WORD[b.cls]; const hit = b.gloms.filter((g) => g !== 'ok').length; const show = mode === 'free' || !!q.guess;
  return (
    <Frame id="glomerulus-class" title="Read the biopsy" sub="Look by light, by glow, and at one wall. Count the glomeruli. Then name the class." src={['lb-padua', 'lb-isn18', 'lb-acr24']}>
      <Segmented value={mode} options={[{ v: 'quiz', l: 'New biopsies' }, { v: 'free', l: 'Pick a class' }]} onChange={setMode} label="Mode" />
      {mode === 'free' && <div className="mt-2 flex flex-wrap gap-1.5">{LN_CLASSES.map((c) => <Chip key={c} on={c === free} onClick={() => setFree(c)}>{c}</Chip>)}</div>}
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-2">
          <Segmented<Look> value={look} options={[{ v: 'light', l: 'Light' }, { v: 'glow', l: 'Glow (IgG)' }, { v: 'wall', l: 'One wall' }]} onChange={setLook} label="View" />
          {look === 'wall' ? <Wall cls={b.cls} /> : <Glomerulus b={b} look={look} />}
        </div>
        <div className="min-w-0 space-y-3">
          <svg viewBox="0 0 300 76" className="h-auto w-full" role="img" aria-label={`${hit} of ${b.gloms.length} glomeruli involved`}>
            <title>{`${hit} of ${b.gloms.length} glomeruli involved`}</title>
            {b.gloms.map((g, i) => { const x = 16 + (i % 10) * 29.5, y = 18 + Math.floor(i / 10) * 32; return <g key={i}><circle cx={x} cy={y} r={11} fill={GLOM_HUE[g]} />{g === 'fire' && <path d={`M${x - 5},${y}h10M${x},${y - 5}v10`} stroke="hsl(0 0% 100%)" strokeWidth={2} />}{g === 'scar' && <path d={`M${x - 5},${y - 5}l10,10M${x + 5},${y - 5}l-10,10`} stroke="hsl(0 0% 100%)" strokeWidth={2} />}</g>; })}
          </svg>
          <p className="text-xs text-muted-foreground">The whole sample: <b>{hit} of {b.gloms.length}</b> hit ({Math.round((hit / b.gloms.length) * 100)}%). Plus = inflamed, cross = scarred, plain = looks normal by light.</p>
          <Rows rows={[['Urine ratio', `${b.upcr} g/g`], ['Lines', 'under 50% III, 50% or more IV, 90% scar VI']]} />
          {mode === 'quiz' && <Guess q={q} ask="Which class?" right={b.cls} options={LN_CLASSES.map((c) => ({ v: c, l: c }))} />}
          {show && <Verdict tone={b.cls === 'IV' || b.cls === 'IV+V' || b.cls === 'III' ? 'stop' : b.cls === 'V' ? 'warn' : 'info'} title={w.name}>
            <ul className="list-disc space-y-0.5 pl-4"><li>{w.look}{b.crescent ? ' A crescent of cells presses on the tuft: activity points count double.' : ''}</li><li>{w.where}</li><li>{w.tx}</li></ul>
          </Verdict>}
          {mode === 'quiz' && <Next onClick={q.next}>Next biopsy</Next>}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 1c. the first three drugs ───────────── */
const LN_PRE: { l: string; v: LnIn }[] = [
  { l: 'Heavy leak, good kidney', v: { cls: 'III/IV', upcr: 4.2, gfr: 95, bp: false, extra: false, scar: false, child: false, baby: false } },
  { l: 'Joints and rash too', v: { cls: 'III/IV', upcr: 1.8, gfr: 82, bp: false, extra: true, scar: false, child: false, baby: false } },
  { l: 'Weak kidney', v: { cls: 'III/IV', upcr: 3.4, gfr: 38, bp: false, extra: false, scar: true, child: false, baby: false } },
  { l: 'Girl of 13', v: { cls: 'III/IV', upcr: 1.9, gfr: 88, bp: false, extra: true, scar: false, child: true, baby: false } },
  { l: 'Class V, 0.6 g/g', v: { cls: 'V', upcr: 0.6, gfr: 100, bp: false, extra: false, scar: false, child: false, baby: true } },
];
const FIT: Record<Fit, { l: string; hue: number }> = { best: { l: 'fits best', hue: 150 }, ok: { l: 'possible', hue: 210 }, no: { l: 'not here', hue: 352 } };
function RegimenTool() {
  const [i, setI] = useState<LnIn>(LN_PRE[0].v); const set = (q: Partial<LnIn>) => setI((o) => ({ ...o, ...q })); const { need, plans } = lnPlans(i); const [id, setId] = useState<string>('cni'); const p = plans.find((x) => x.id === id) ?? plans[0];
  return (
    <Frame id="ln-regimen" title="Choose the third drug" sub="Steroid and mycophenolate are given. The partner depends on leak, kidney and the rest of the body." src={['lb-acr24', 'lb-eular25', 'lb-aurora', 'lb-bliss', 'lb-regency', 'lb-voclabel', 'lb-bellabel', 'lb-obilabel']}>
      <Presets items={LN_PRE} onPick={(v) => { setI(v); setId((lnPlans(v).plans.find((x) => x.fit === 'best') ?? lnPlans(v).plans[0]).id); }} label="Patient:" />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <Segmented<LnIn['cls']> label="Class" value={i.cls} options={[{ v: 'II', l: 'II' }, { v: 'III/IV', l: 'III or IV' }, { v: 'IV+V', l: 'With V' }, { v: 'V', l: 'V alone' }]} onChange={(cls) => set({ cls })} />
          <Slider label="Urine ratio" value={i.upcr} min={0.1} max={8} step={0.1} unit=" g/g" onChange={(u) => set({ upcr: u })} />
          <Slider label="eGFR" value={i.gfr} min={10} max={120} unit=" mL/min" onChange={(gfr) => set({ gfr })} />
          <Toggle label="Pressure over 165/105" on={i.bp} onChange={(bp) => set({ bp })} />
          <Toggle label="Joints, skin or blood active" on={i.extra} onChange={(extra) => set({ extra })} />
          <Toggle label="Much scar on the biopsy" on={i.scar} onChange={(scar) => set({ scar })} />
          <Toggle label="Under 18" on={i.child} onChange={(child) => set({ child })} />
          <Toggle label="Could become pregnant" on={i.baby} onChange={(baby) => set({ baby })} />
        </div>
        <div className="min-w-0 space-y-3">
          {!need ? <Verdict tone="info" title={i.cls === 'II' ? 'Class II: no third drug for the kidney' : 'Class V under 1 g/g: go gently'}>{i.cls === 'II' ? 'Hydroxychloroquine, block the leak with an ACE inhibitor or ARB, treat the rest of the lupus, test urine every 3 months. Protein over 0.5 g/g that lasts: talk about steroid or mycophenolate, or biopsy again.' : 'Hydroxychloroquine and an ACE inhibitor or ARB. The ACR still leans toward a steroid, an immune drug or both. The three-drug plan starts at 1 g/g.'}</Verdict> : <>
            <ol className="space-y-1.5" aria-label="Partners">
              {plans.map((x) => <li key={x.id}><button type="button" aria-pressed={x.id === p.id} onClick={() => setId(x.id)} className={cn('flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-sm', x.id === p.id ? 'border-primary bg-primary/10' : 'hover:bg-muted', x.fit === 'no' && 'opacity-60')}><span className={cn('min-w-0 font-medium', x.fit === 'no' && 'line-through')}>{x.name}</span><span className="shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold" style={{ background: hsl(FIT[x.fit].hue, 60, 50).replace(')', ' / .18)') }}>{FIT[x.fit].l}</span></button></li>)}
            </ol>
            <Verdict tone={p.fit === 'best' ? 'ok' : p.fit === 'no' ? 'stop' : 'info'} title={`${p.name}: ${FIT[p.fit].l}`}><ul className="list-disc space-y-0.5 pl-4">{p.why.map((y) => <li key={y}>{y}</li>)}<li>{p.dose}</li></ul></Verdict>
            {p.crr && <svg viewBox="0 0 320 74" className="h-auto w-full" role="img" aria-label={`${p.trial}: complete response ${p.crr[0]} against ${p.crr[1]} of 100`}>
              <title>{`${p.trial}: complete response ${p.crr[0]} against ${p.crr[1]} of 100`}</title>
              <text x={4} y={12} fontSize={11} fill="currentColor">{`${p.trial}: complete response of 100 adults`}</text>
              {p.crr.map((v, k) => <g key={k}><rect x={78} y={20 + k * 26} width={200} height={19} rx={4} className="fill-muted" /><rect x={78} y={20 + k * 26} width={v * 2} height={19} rx={4} fill={hsl(k ? 220 : 200, k ? 12 : 65, k ? 60 : 48)} /><text x={72} y={34 + k * 26} fontSize={11} textAnchor="end" fill="currentColor">{k ? 'placebo' : 'with it'}</text><text x={84 + v * 2} y={34 + k * 26} fontSize={12} fontWeight={700} fill="currentColor">{v}</text></g>)}
            </svg>}
          </>}
          <Rows rows={[['Pulse', i.child ? '30 mg/kg, max 1,000 mg, up to 3' : '250 to 1,000 mg, 1 to 3 days'], ['Prednisone', i.child ? '0.6 to 1 mg/kg, then fast down' : '0.5 mg/kg or less, max 40 mg'], ['By month 6', '5 mg or less'], ['Mycophenolate', i.child ? '600 mg/m² twice a day' : '2 to 3 g a day'], ['Always', 'hydroxychloroquine, ACE inhibitor or ARB']]} />
          {i.baby && <p className="text-sm">Pregnancy test before mycophenolate and 8 to 10 days later. IUD, or two other methods. Tacrolimus and azathioprine are the drugs that can go on: <Go id="pregnancy-surgery">pregnancy</Go>.</p>}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 1d. the road ───────────── */
type Act = 'stay' | 'talk' | 'biopsy' | 'change';
const ACTS: { v: Act; l: string }[] = [{ v: 'stay', l: 'Stay the course' }, { v: 'talk', l: 'Sort out the tablets' }, { v: 'change', l: 'Change the treatment' }, { v: 'biopsy', l: 'Biopsy again' }];
const ROAD_WHY: Record<Act, string> = {
  stay: 'The protein is under the mark. Changing a plan that works only adds harm. Keep prednisone falling and look again in 3 months.',
  talk: 'The marks are missed, and so is every second tablet. Ask why: nausea, cost, night shifts, school, fear for a pregnancy. Fix that before you add a drug.',
  change: 'The tablets are taken and the marks are missed: add the third drug, swap the partner, or go to an anti-CD20 drug. A fast fall in function is a reason to act before month 6.',
  biopsy: 'Protein stands still, blood tests are quiet and a year has gone. Fire and scar look alike in the cup. Tissue decides whether drugs go up or down.',
};
function RoadTool() {
  const q = useQuiz<Act>(2); const p = useMemo(() => road(q.seed), [q.seed]); const last = p.pts[p.pts.length - 1][1]; const g0 = p.gfr[0][1], g1 = p.gfr[p.gfr.length - 1][1]; const right = ROAD[p.kind].act; const top = Math.ceil(p.base + 1); const on = onRoad(p.base, last, p.see);
  return (
    <Frame id="upcr-road" title="On the road or off it?" sub="A teaching model on the EULAR marks: 25% down at 3 months, 50% at 6, under 0.7 g/g at 12." src={['lb-eular25', 'lb-acr24', 'lb-padua']}>
      <Trend h={230} x={[0, 12]} y={[0, top]} xLabel="Months of treatment" yLabel="UPCR, g/g" title={`Urine ratio over ${p.see} months`} xTicks={[0, 3, 6, 9, 12]} band={{ lo: 0, hi: 0.5, label: 'complete response' }} now={p.see}
        series={[{ name: 'most allowed', hue: 34, dash: true, pts: [[0, p.base], [3, goalAt(p.base, 3)], [6, goalAt(p.base, 6)], [12, goalAt(p.base, 12)]] }, { name: 'patient', hue: 200, dots: true, pts: p.pts }]} />
      <Key items={[{ label: 'this patient', hue: 200 }, { label: 'the road: highest value allowed', hue: 34, dash: true }]} />
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label="Protein now" value={`${last} g/g`} /><Stat label="Fall so far" value={`${fall(p.base, last)}%`} /><Stat label="eGFR first, now" value={`${g0}, ${g1}`} tone={g1 < g0 * 0.8 ? hsl(352) : undefined} /><Stat label="Tablets taken" value={`${p.taken}%`} tone={p.taken < 80 ? hsl(34, 80, 42) : undefined} />
      </div>
      <p className="mt-2 text-sm text-muted-foreground">Month {p.see}. dsDNA {p.dna}, complement {p.dna === 'high' ? 'a little low' : 'normal'}. Prednisone {p.see >= 6 ? '5' : '7.5'} mg.</p>
      <div className="mt-3 space-y-3">
        <Guess q={q} ask="What do you do at this visit?" right={right} options={ACTS} />
        {q.guess && <Verdict tone={right === 'stay' ? 'ok' : right === 'change' ? 'stop' : 'warn'} title={`${ACTS.find((a) => a.v === right)?.l}: ${ROAD[p.kind].name}`}>{on ? `Down ${fall(p.base, last)}% at month ${p.see}: within the mark of ${r2(goalAt(p.base, p.see))} g/g.` : `Allowed at month ${p.see}: ${r2(goalAt(p.base, p.see))} g/g. Measured: ${last}.`} {ROAD_WHY[right]}{p.kind === 'slow' ? ' People who start with a heavy leak may need more than 12 months.' : ''}</Verdict>}
        <Next onClick={q.next} />
      </div>
    </Frame>
  );
}

/* ───────────── 2a. the mixing bench ───────────── */
const BENCH: { v: Step; l: string; sub: string }[] = [{ v: 'base', l: 'Plasma alone', sub: 'aPTT' }, { v: 'mix', l: 'Mix 1:1', sub: 'normal plasma' }, { v: 'warm', l: 'Mix, 2 h warm', sub: '37 °C' }, { v: 'lipid', l: 'More lipid', sub: 'phospholipid' }];
const DXS: { v: Plasma; l: string }[] = [{ v: 'f8', l: 'Factor VIII or IX missing' }, { v: 'f12', l: 'Factor XII missing' }, { v: 'inhib', l: 'Factor VIII inhibitor' }, { v: 'la', l: 'Lupus anticoagulant' }, { v: 'heparin', l: 'Heparin in the tube' }, { v: 'normal', l: 'Nothing wrong' }];
const BENCH_WHY: Record<Plasma, string> = {
  normal: 'All tubes clot in normal time.', f8: 'Normal plasma brings the missing factor: the mix clots in time, at once and after 2 hours. Measure factors VIII, IX and XI. He bleeds.', f12: 'The longest time of all, corrected by the mix, and no bleeding ever. Factor XII is needed in the tube only. No plasma before surgery.',
  inhib: 'The fresh mix looks fine. After two warm hours the antibody has eaten the factor VIII of the normal plasma too. Emergency: hematology today.', la: 'The mix stays long, so nothing is missing, and extra phospholipid soaks up the antibody. Repeat after 12 weeks with aCL and anti-β2GPI. It is the blood that clots, not bleeds.', heparin: 'The mix stays long and lipid does not help. Look at the line. Repeat from a clean vein, or add an enzyme that breaks heparin.',
};
function MixTool() {
  const q = useQuiz<Plasma>(3); const s = useMemo(() => tubes(q.seed), [q.seed]); const [ran, setRan] = useState<Step[]>([]); const c = useClock({ rate: 32, max: 130 }); const all = ran.length === 4; const known = !!q.guess;
  const run = (v: Step) => { if (!ran.includes(v)) setRan([...ran, v]); c.setT(0); c.setRunning(true); }; const seen = (v: Step) => ran.includes(v) && (c.t >= s.t[v] || !c.running);
  return (
    <Frame id="mixing-bench" title="The mixing bench" sub="Run the tubes and watch them clot. Times are model values; your laboratory has its own limits." src={['lb-lab', 'lb-aha', 'lb-mix', 'lb-kidla']}>
      <p className="mb-2 rounded-xl border-2 border-dashed p-3 text-sm font-medium">{s.story} Bleeding: {PLASMA[s.kind].bleeds}.</p>
      <svg viewBox="0 0 360 214" className="h-auto w-full" role="img" aria-label="Four test tubes with their clotting times">
        <title>Four test tubes with their clotting times</title>
        <rect x={8} y={150} width={344} height={12} rx={4} fill="hsl(28 35% 50%)" opacity={0.6} />
        {BENCH.map((b, i) => { const x = 46 + i * 89, on = ran.includes(b.v), done = on && seen(b.v), t = s.t[b.v]; const now = on ? Math.min(c.running ? c.t : t, t) : 0; const mixed = b.v === 'mix' || b.v === 'warm'; return (
          <g key={b.v} opacity={on ? 1 : 0.7}>
            <path d={`M${x - 15},28V138A15,15 0 0 0 ${x + 15},138V28`} fill="hsl(200 40% 80%)" fillOpacity={0.15} stroke="currentColor" strokeOpacity={0.55} strokeWidth={2} />
            <path d={`M${x - 13},74V138A13,13 0 0 0 ${x + 13},138V74Z`} fill={mixed ? 'hsl(52 90% 68%)' : 'hsl(44 85% 58%)'} />
            {mixed && <path d={`M${x - 13},74V106H${x + 13}V74Z`} fill="hsl(80 65% 66%)" />}
            {b.v === 'lipid' && Array.from({ length: 9 }, (_, j) => <circle key={j} cx={x - 9 + (j % 3) * 9} cy={86 + Math.floor(j / 3) * 17} r={3.4} fill="hsl(200 80% 88%)" stroke={hsl(200)} />)}
            {done && <path d={`M${x - 12},96C${x - 6},86 ${x + 6},104 ${x + 12},92V138A12,12 0 0 1 ${x - 12},138Z`} fill={hsl(352, 60, 42)} opacity={0.88} />}
            <text x={x} y={16} fontSize={16} fontWeight={700} textAnchor="middle" fill={done ? wordTone(hsl(t > LONG ? 352 : 150, 65, 42)) : 'currentColor'}>{on ? `${Math.round(done ? t : now)} s` : '?'}</text>
            <text x={x} y={178} fontSize={10.5} fontWeight={600} textAnchor="middle" fill="currentColor">{b.l}</text><text x={x} y={191} fontSize={10} textAnchor="middle" fill="currentColor" opacity={0.75}>{b.sub}</text>
            {done && <text x={x} y={207} fontSize={10.5} fontWeight={700} textAnchor="middle" fill={wordTone(hsl(t > LONG ? 352 : 150, 65, 42))}>{t > LONG ? 'stays long' : 'in time'}</text>}
          </g>); })}
      </svg>
      <div className="mt-2 flex flex-wrap gap-2">{BENCH.map((b) => <Button key={b.v} variant={ran.includes(b.v) ? 'soft' : 'outline'} onClick={() => run(b.v)}>{b.l}</Button>)}</div>
      <p className="mt-2 text-xs text-muted-foreground" aria-live="polite">{ran.length === 0 ? 'Start with the plasma alone.' : `${ran.length} of 4 tubes run. ${all ? 'You have what you need.' : 'Which tube would change your mind?'}`} In this bench more than {LONG} seconds is long.</p>
      <div className="mt-3 space-y-3">
        {ran.length > 0 && <Guess q={q} ask="What is wrong?" right={s.kind} options={DXS} />}
        {known && <Verdict tone={s.kind === 'inhib' || s.kind === 'f8' ? 'stop' : s.kind === 'la' ? 'warn' : 'info'} title={PLASMA[s.kind].name}>{BENCH_WHY[s.kind]} {BENCH.map((b) => `${b.l} ${s.t[b.v]} s`).join(', ')}.</Verdict>}
        <Next onClick={() => { q.next(); setRan([]); c.reset(); }}>Next sample</Next>
      </div>
    </Frame>
  );
}

/* ───────────── 2b. the 2023 points ───────────── */
const APS_PRE: { l: string; v: ApsIn }[] = [
  { l: 'Stroke at 34', v: { ...APS0, art: 'yes', valve: 'veg', plt: true, la: 'lasting', igg: 'both' } },
  { l: 'Clot after hip surgery', v: { ...APS0, vte: 'risk', la: 'lasting', igg: 'mod' } },
  { l: 'IgM only', v: { ...APS0, vte: 'yes', igm: true } },
  { l: 'Preeclampsia, week 29', v: { ...APS0, ob: 'one', la: 'lasting' } },
  { l: 'Boy, low platelets', v: { ...APS0, plt: true, la: 'lasting', igg: 'high' } },
];
const HOLD: Record<string, string> = { vte: 'Vein clot', art: 'Artery clot', micro: 'Small vessels', ob: 'Pregnancy', valve: 'Heart valve', plt: 'Platelets', la: 'Lupus anticoagulant', elisa: 'aCL, anti-β2GPI' };
function ApsTool() {
  const [i, setI] = useState<ApsIn>(APS_PRE[0].v); const set = (q: Partial<ApsIn>) => setI((o) => ({ ...o, ...q })); const x = apsPoints(i);
  const tower = (parts: [string, number][], total: number, cx: number, label: string) => { let at = 0; const cap = 12; return (
    <g><rect x={cx - 34} y={20} width={68} height={cap * 13} rx={6} className="fill-muted" />
      {parts.filter(([, v]) => v > 0).map(([k, v]) => { const y0 = Math.min(at, cap), y1 = Math.min(at + v, cap); at += v; const hu = { vte: 220, art: 352, micro: 280, ob: 320, valve: 20, plt: 170, la: 250, elisa: 45 }[k] ?? 200; return y1 > y0 ? <g key={k}><rect x={cx - 32} y={20 + (cap - y1) * 13 + 1} width={64} height={(y1 - y0) * 13 - 2} rx={3} fill={hsl(hu, 60, 52)} /><text x={cx} y={20 + (cap - (y0 + y1) / 2) * 13 + 4} fontSize={11} fontWeight={700} textAnchor="middle" fill={ink(hu, 60, 52)}>{v}</text></g> : null; })}
      <path d={`M${cx - 42},${20 + (cap - 3) * 13}H${cx + 42}`} stroke="currentColor" strokeWidth={2} strokeDasharray="4 3" /><text x={cx} y={12} fontSize={12} fontWeight={700} textAnchor="middle" fill="currentColor">{`${label} ${total}`}</text></g>); };
  const legend = [...Object.entries(x.clin), ...Object.entries(x.labs)].filter(([, v]) => v > 0) as [string, number][];
  return (
    <Frame id="aps-points" title="Two towers: the 2023 points" sub="Both towers must reach the line at 3. In each row only the heaviest item counts." src={['lb-aps23']}>
      <Presets items={APS_PRE} onPick={setI} label="Patient:" />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-2.5">
          <Segmented<ApsIn['vte']> label="Vein clot" value={i.vte} options={[{ v: 'no', l: 'None' }, { v: 'risk', l: 'With strong cause' }, { v: 'yes', l: 'Without' }]} onChange={(vte) => set({ vte })} />
          <Segmented<ApsIn['art']> label="Artery clot (stroke, heart, limb)" value={i.art} options={[{ v: 'no', l: 'None' }, { v: 'risk', l: 'Many vessel risks' }, { v: 'yes', l: 'Few' }]} onChange={(art) => set({ art })} />
          <Segmented<ApsIn['micro']> label="Small vessels" value={i.micro} options={[{ v: 'no', l: 'None' }, { v: 'sus', l: 'Suspected' }, { v: 'est', l: 'Proven' }]} onChange={(micro) => set({ micro })} />
          <Segmented<ApsIn['ob']> label="Pregnancy, before week 34" value={i.ob} options={[{ v: 'no', l: 'None' }, { v: 'loss', l: 'Losses alone' }, { v: 'one', l: 'Severe PE or placenta' }, { v: 'both', l: 'Both' }]} onChange={(ob) => set({ ob })} />
          <Segmented<ApsIn['valve']> label="Valve" value={i.valve} options={[{ v: 'no', l: 'Normal' }, { v: 'thick', l: 'Thick' }, { v: 'veg', l: 'Vegetation' }]} onChange={(valve) => set({ valve })} />
          <Toggle label="Platelets once 20 to 130 thousand" on={i.plt} onChange={(plt) => set({ plt })} />
        </div>
        <div className="min-w-0 space-y-2.5">
          <Segmented<ApsIn['la']> label="Lupus anticoagulant" value={i.la} options={[{ v: 'no', l: 'No' }, { v: 'once', l: 'Once' }, { v: 'lasting', l: '12 weeks apart' }]} onChange={(la) => set({ la })} />
          <Segmented<ApsIn['igg']> label="IgG, lasting: aCL or anti-β2GPI" value={i.igg} options={[{ v: 'no', l: 'No' }, { v: 'mod', l: '40 to 79' }, { v: 'high', l: '80 or more' }, { v: 'both', l: 'Both 80+' }]} onChange={(igg) => set({ igg })} />
          <Toggle label="IgM 40 units or more" on={i.igm} onChange={(igm) => set({ igm })} />
          <Toggle label="Test and event within 3 years" on={i.near} onChange={(near) => set({ near })} />
          <svg viewBox="0 0 300 184" className="h-auto w-full" role="img" aria-label={`Clinical ${x.c} points, laboratory ${x.l} points`}>
            <title>{`Clinical ${x.c} points, laboratory ${x.l} points`}</title>
            {tower(Object.entries(x.clin) as [string, number][], x.c, 80, 'Clinical')}{tower(Object.entries(x.labs) as [string, number][], x.l, 220, 'Laboratory')}
            <text x={150} y={20 + 9 * 13 + 4} fontSize={11} textAnchor="middle" fill="currentColor">3 each</text>
          </svg>
          <p className="text-xs text-muted-foreground">{legend.length ? legend.map(([k, v]) => `${HOLD[k]} ${v}`).join(', ') : 'Nothing counted yet'}.</p>
        </div>
      </div>
      <div className="mt-3"><Verdict tone={x.yes ? 'stop' : x.c >= 3 || x.l >= 3 ? 'warn' : 'info'} title={x.yes ? 'Classified as APS' : !i.near ? 'The door is closed: test and event are too far apart' : `Not classified: ${x.c < 3 ? 'the clinical side is short' : 'the laboratory side is short'}`}>
        {x.yes ? 'The criteria are strict (specificity 99%), so this is firm ground. ' : 'The points serve studies. One in six people whom experts call APS falls short, so treat the event and the person. '}
        {i.vte === 'risk' ? 'A clot within 3 months of surgery counts 1, not 3. ' : ''}{i.igm && i.igg === 'no' && i.la === 'no' ? 'IgM alone brings 1 point. ' : ''}{i.la === 'once' ? 'Repeat the lupus anticoagulant after 12 weeks. ' : ''}{x.l >= 3 && x.c < 3 ? <>High-risk antibodies without the clinical side: a carrier. See the clot odds below. </> : ''}Livedo reticularis does not count; the broken, lasting racemosa does.
      </Verdict></div>
    </Frame>
  );
}

/* ───────────── 2c. clot odds ───────────── */
const PROF: Record<Prof, { l: string; who: string; src: string }> = {
  mixed: { l: 'Mixed carriers', who: 'Antibodies of any strength, no clot so far, many with lupus.', src: '79 first clots in 3,469 person-years, five cohorts' },
  triple: { l: 'Triple positive', who: 'All three tests, twice, no clot so far.', src: '104 carriers followed 4.5 years: 37 of 100 by year 10' },
  after: { l: 'Triple, had a clot', who: 'All three tests and a first event. Most take an anticoagulant.', src: '160 people: 12, 26 and 44 of 100 at 1, 5 and 10 years' },
};
type AsaView = 'no' | 'pooled' | 'prosp';
const EXTRA: { id: string; l: string; say: string }[] = [
  { id: 'male', l: 'Male', say: 'In triple-positive carriers men had 4.4 times the hazard of women (1.5 to 13).' }, { id: 'smoke', l: 'Smokes', say: 'Smoking pushes toward artery clots. The step with the surest gain.' },
  { id: 'pill', l: 'Estrogen pill', say: 'Stop: IUD or progestin-only pill instead.' }, { id: 'op', l: 'Surgery ahead', say: 'Clot prevention with heparin from the day of surgery; tell the surgeon.' }, { id: 'sle', l: 'Lupus', say: 'Hydroxychloroquine for all; aspirin advice is stronger.' },
];
function OddsTool() {
  const [p, setP] = useState<Prof>('triple'); const [yr, setYr] = useState(10); const [asa, setAsa] = useState<AsaView>('no'); const [ex, setEx] = useState<string[]>(['smoke']); const hr = p === 'after' || asa === 'no' ? 1 : asa === 'pooled' ? 0.43 : 0.91;
  const base = clotShare(p, yr), now = clotShare(p, yr, hr); const line = (h: number) => Array.from({ length: 41 }, (_, i) => [i / 4, clotShare(p, i / 4, h)] as [number, number]);
  return (
    <Frame id="clot-odds" title="A hundred carriers, ten years" sub="Curves pass through published rates. No cohort gives a rate for one weak passing test: it is low." src={['lb-pengo11', 'lb-pengo10', 'lb-asa15', 'lb-asa14', 'lb-eular19']}>
      <div className="flex flex-wrap gap-1.5">{(Object.keys(PROF) as Prof[]).map((k) => <Chip key={k} on={k === p} onClick={() => setP(k)}>{PROF[k].l}</Chip>)}</div>
      <p className="mt-2 text-sm">{PROF[p].who} <span className="text-muted-foreground">{PROF[p].src}.</span></p>
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="min-w-0"><Crowd n={100} title={`${Math.round(now)} of 100 have a clot by year ${yr}`} groups={[{ count: Math.round(now), label: 'clot', hue: 352 }, { count: Math.max(0, Math.round(base) - Math.round(now)), label: 'clot avoided with aspirin', hue: 150 }]} />
          <div className="mt-3"><Slider label="Years" value={yr} min={1} max={10} unit=" years" onChange={setYr} /></div></div>
        <div className="min-w-0 space-y-3">
          <Trend h={190} x={[0, 10]} y={[0, 50]} xLabel="Years" yLabel="% with a clot" title="Share with a clot over ten years" now={yr} series={[{ name: 'no aspirin', hue: 352, pts: line(1) }, ...(hr < 1 ? [{ name: 'aspirin', hue: 150, dash: true, pts: line(hr) }] : [])]} />
          {p === 'after' ? <p className="text-sm">After a clot aspirin alone is not enough: go to the INR tool.</p> : <Segmented<AsaView> label="Aspirin 75 to 100 mg: which evidence do you believe?" value={asa} options={[{ v: 'no', l: 'No aspirin' }, { v: 'pooled', l: 'Pooled data' }, { v: 'prosp', l: 'Prospective only' }]} onChange={setAsa} />}
        </div>
      </div>
      <div className="mt-3 text-sm font-medium">What else pushes?</div>
      <div className="mt-1 flex flex-wrap gap-1.5">{EXTRA.map((e) => <Chip key={e.id} on={ex.includes(e.id)} onClick={() => setEx(ex.includes(e.id) ? ex.filter((y) => y !== e.id) : [...ex, e.id])}>{e.l}</Chip>)}</div>
      <div className="mt-3"><Verdict tone={p === 'mixed' ? 'warn' : 'stop'} title={`${Math.round(now)} of 100 by year ${yr}${hr < 1 ? `, instead of ${Math.round(base)}` : ''}`}>
        {asa === 'pooled' && p !== 'after' ? 'Pooled patient data: hazard ratio 0.43 (0.25 to 0.75). Most of it is not randomized. ' : asa === 'prosp' && p !== 'after' ? 'Prospective studies alone: odds ratio 0.91 (0.52 to 1.59), so perhaps no effect. ' : ''}{p === 'after' ? 'Even on treatment triple positive people clot again. INR in range, pressure, smoking and lipids are the levers.' : 'EULAR advises aspirin for high-risk profiles after weighing bleeding.'}
        {ex.length > 0 && <ul className="mt-1 list-disc space-y-0.5 pl-4">{EXTRA.filter((e) => ex.includes(e.id)).map((e) => <li key={e.id}>{e.say}</li>)}</ul>}
      </Verdict></div>
    </Frame>
  );
}

/* ───────────── 2d. which drug, which INR ───────────── */
const RXS = Object.keys(RX) as Rx[];
function InrTool() {
  const q = useQuiz<Rx>(0); const p = apsPt(q.seed); const [inr, setInr] = useState(2.5); const X = (v: number) => 24 + ((v - 1) / 4) * 312; const show = !!q.guess; const zone = inr < 2 ? 'Too thin a shield: clots come back.' : inr <= 3 ? 'The usual target: 2 of 58 clotted again in 2.7 years.' : inr <= 4 ? 'No gain in the trial: 6 of 56 clotted again. Kept for artery clots or failure at 2 to 3.' : 'Bleeding rises and nothing is won.';
  return (
    <Frame id="inr-choice" title="Which drug, which INR?" sub="Eight people. Choose first, then read the evidence." src={['lb-eular19', 'lb-traps', 'lb-doac', 'lb-inr03', 'lb-repro', 'lb-doaclab', 'lb-shareaps']}>
      <p className="rounded-xl border-2 border-dashed p-3 text-sm font-medium">{p.story}</p>
      <div className="mt-3"><Guess q={q} ask="What do you give?" right={p.best} options={RXS.map((v) => ({ v, l: RX[v] }))} /></div>
      {show && <div className="mt-3"><Verdict tone={q.guess === p.best ? 'ok' : 'warn'} title={RX[p.best]}>{p.why} {p.not}</Verdict></div>}
      <div className="mt-3"><Next onClick={q.next}>Next person</Next></div>
      <svg viewBox="0 0 360 112" className="mt-4 h-auto w-full" role="img" aria-label={`INR scale with ${inr} marked`}>
        <title>{`INR scale with ${inr} marked`}</title>
        <rect x={X(1)} y={44} width={X(2) - X(1)} height={18} fill={hsl(210, 55, 60)} opacity={0.45} /><rect x={X(2)} y={44} width={X(3) - X(2)} height={18} fill={hsl(150, 60, 42)} /><rect x={X(3)} y={44} width={X(4) - X(3)} height={18} fill={hsl(34, 85, 52)} /><rect x={X(4)} y={44} width={X(5) - X(4)} height={18} fill={hsl(352)} />
        {[1, 2, 3, 4, 5].map((v) => <text key={v} x={X(v)} y={78} fontSize={11} textAnchor="middle" fill="currentColor">{v}</text>)}
        <text x={X(2.5)} y={96} fontSize={10.5} textAnchor="middle" fill="currentColor">vein clot</text><text x={X(3.5)} y={96} fontSize={10.5} textAnchor="middle" fill="currentColor">artery, failure</text><text x={X(1.5)} y={96} fontSize={10.5} textAnchor="middle" fill="currentColor">too low</text><text x={X(4.5)} y={96} fontSize={10.5} textAnchor="middle" fill="currentColor">bleeding</text>
        {show && p.inr && <path d={`M${X(p.inr[0])},38V30H${X(p.inr[1])}V38`} fill="none" stroke="currentColor" strokeWidth={2} />}{show && p.inr && <text x={X((p.inr[0] + p.inr[1]) / 2)} y={16} fontSize={11} fontWeight={700} textAnchor="middle" fill="currentColor">{`this person ${p.inr[0]} to ${p.inr[1]}`}</text>}
        <path d={`M${X(inr)},40l-7,-11h14Z`} fill="currentColor" /><path d={`M${X(inr)},40V64`} stroke="currentColor" strokeWidth={2.5} />
      </svg>
      <Slider label="Today’s INR" value={inr} min={1} max={5} step={0.1} onChange={setInr} />
      <p className="mt-1 text-sm" aria-live="polite">{zone}</p>
      <div className="mt-4 text-sm font-medium">TRAPS: triple positive, 59 on rivaroxaban and 61 on warfarin</div>
      <svg viewBox="0 0 360 116" className="h-auto w-full" role="img" aria-label="Clots: 7 of 59 on rivaroxaban, none of 61 on warfarin">
        <title>Clots: 7 of 59 on rivaroxaban, none of 61 on warfarin</title>
        {[[59, 4, 3, 'rivaroxaban'], [61, 0, 0, 'warfarin']].map(([n, st, mi, name], k) => <g key={String(name)}><text x={6 + k * 180} y={12} fontSize={11} fontWeight={700} fill="currentColor">{String(name)}</text>{Array.from({ length: Number(n) }, (_, j) => <circle key={j} cx={13 + k * 180 + (j % 11) * 15} cy={26 + Math.floor(j / 11) * 14.5} r={5} fill={j < Number(st) ? hsl(352) : j < Number(st) + Number(mi) ? hsl(28, 90, 50) : 'currentColor'} fillOpacity={j < Number(st) + Number(mi) ? 1 : 0.18} />)}</g>)}
      </svg>
      <p className="text-xs text-muted-foreground">Red: 4 strokes. Orange: 3 heart attacks. Mean follow-up 569 days; the trial was stopped early.</p>
    </Frame>
  );
}

/* ───────────── 3a. child against adult ───────────── */
type Side = 'child' | 'adult' | 'same';
const SIDE: { v: Side; l: string }[] = [{ v: 'child', l: 'Children' }, { v: 'same', l: 'No difference' }, { v: 'adult', l: 'Adults' }];
const ASK_ORDER = [3, 10, 8, 1, 11, 4, 9, 0, 6, 2, 7, 5];
function SidesTool() {
  const [ans, setAns] = useState<Record<string, Side>>({}); const open = ASK_ORDER.find((i) => !ans[FEATS[i].id]); const f = open === undefined ? null : FEATS[open]; const X = (v: number) => 246 + (Math.log(v) / Math.log(2)) * 78; const n = Object.keys(ans).length, ok = FEATS.filter((y) => ans[y.id] === side(y)).length; const lastF = n ? FEATS[ASK_ORDER[n - 1]] : null;
  return (
    <Frame id="child-vs-adult-sle" title="Who gets it more?" sub="1,560 children against 8,701 adults with lupus. Guess, and the point drops into place." src={['lb-meta', 'lb-oni']}>
      {f ? <div>
        <div className="mb-1.5 flex items-baseline justify-between text-sm"><span className="font-medium">{f.name}: seen more often in</span><span className="text-xs text-muted-foreground" aria-live="polite">{ok} of {n} right</span></div>
        <div className="flex flex-wrap gap-1.5">{SIDE.map((s) => <Chip key={s.v} on={false} onClick={() => setAns({ ...ans, [f.id]: s.v })}>{s.l}</Chip>)}</div>
      </div> : <div className="flex flex-wrap items-center gap-3 text-sm"><span className="font-semibold" aria-live="polite">{ok} of 12 right</span><Button variant="outline" onClick={() => setAns({})}><RotateCcw className="h-4 w-4" /> Again</Button></div>}
      {f && <div className="mt-2"><Button variant="ghost" onClick={() => setAns(Object.fromEntries(FEATS.map((y) => [y.id, ans[y.id] ?? side(y)])))}>Show all</Button></div>}
      <svg viewBox="0 0 360 318" className="mt-2 h-auto w-full" role="img" aria-label="Risk of each problem in adults divided by the risk in children">
        <title>Risk of each problem in adults divided by the risk in children</title>
        <rect x={120} y={22} width={126} height={264} fill={hsl(45, 90, 55)} opacity={0.12} /><rect x={246} y={22} width={108} height={264} fill={hsl(262)} opacity={0.1} />
        <text x={183} y={14} fontSize={11} fontWeight={700} textAnchor="middle" fill="currentColor">more in children</text><text x={300} y={14} fontSize={11} fontWeight={700} textAnchor="middle" fill="currentColor">more in adults</text>
        <path d="M246,22V286" stroke="currentColor" strokeWidth={1.5} />
        {FEATS.map((y, i) => { const Y = 36 + i * 21.5, sh = !!ans[y.id], sd = side(y); return <g key={y.id} opacity={sh ? 1 : 0.75}><text x={4} y={Y + 4} fontSize={11} fontWeight={f?.id === y.id ? 700 : 400} fill="currentColor">{y.name}</text>{sh && <g stroke={hsl(sd === 'child' ? 34 : sd === 'adult' ? 262 : 210, 70, 48)} fill={hsl(sd === 'child' ? 34 : sd === 'adult' ? 262 : 210, 70, 48)}><path d={`M${X(y.lo)},${Y}H${X(y.hi)}`} strokeWidth={2.4} />{sd === 'same' ? <rect x={X(y.rr) - 5} y={Y - 5} width={10} height={10} /> : <circle cx={X(y.rr)} cy={Y} r={6} />}</g>}</g>; })}
        {[0.4, 0.6, 1, 1.5, 2].map((v) => <text key={v} x={X(v)} y={300} fontSize={10} textAnchor="middle" fill="currentColor">{v}</text>)}<text x={240} y={314} fontSize={10} textAnchor="middle" fill="currentColor">adult risk divided by child risk</text>
      </svg>
      {lastF && <Verdict tone={ans[lastF.id] === side(lastF) ? 'ok' : 'warn'} title={`${lastF.name}: ${side(lastF) === 'same' ? 'no difference' : `more in ${side(lastF) === 'child' ? 'children' : 'adults'}`}`}>Ratio {lastF.rr} (95% interval {lastF.lo} to {lastF.hi}). {lastF.id === 'kid' ? 'Nephritis is found in 50 to 82% of children and 20 to 40% of adults. Urine at every visit.' : lastF.id === 'seiz' || lastF.id === 'neuro' ? 'A first seizure in a child with lupus: exclude infection, clot and high pressure first.' : lastF.id === 'joint' ? 'Joints alone do not separate the ages, and they are often taken for juvenile arthritis.' : side(lastF) === 'same' ? 'The interval crosses 1.' : 'The interval does not touch 1.'}</Verdict>}
    </Frame>
  );
}

/* ───────────── 3b. doses for a child ───────────── */
const KIDS: { l: string; v: [number, number] }[] = [{ l: '6 years', v: [20, 116] }, { l: '11 years', v: [38, 145] }, { l: '14, small', v: [41, 152] }, { l: '16, heavy', v: [92, 168] }];
const DAY = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
function DoseTool() {
  const [kg, setKg] = useState(38); const [cm, setCm] = useState(145); const d = csleDose(kg, cm);
  return (
    <Frame id="csle-dose" title="Doses that fit the child" sub="Weight for hydroxychloroquine and steroid, body surface for mycophenolate, and a ceiling on each." src={['lb-csle', 'lb-carra', 'lb-share', 'lb-eular25', 'lb-bellabel']}>
      <Presets items={KIDS} onPick={([w, h]) => { setKg(w); setCm(h); }} label="Child:" />
      <div className="grid gap-3 sm:grid-cols-2"><Slider label="Weight" value={kg} min={12} max={110} unit=" kg" hint={`${Math.round(kg * 2.2046)} lb`} onChange={setKg} /><Slider label="Height" value={cm} min={85} max={190} unit=" cm" hint={`${Math.round(cm / 2.54)} in`} onChange={setCm} /></div>
      <svg viewBox="0 0 360 130" className="mt-3 h-auto w-full" role="img" aria-label={`Hydroxychloroquine: ${d.tabs} tablets of 200 mg in a week`}>
        <title>{`Hydroxychloroquine: ${d.tabs} tablets of 200 mg in a week`}</title>
        <text x={6} y={14} fontSize={11.5} fontWeight={700} fill="currentColor">{`Hydroxychloroquine 200 mg: ${d.tabs} ${d.tabs === 1 ? 'tablet' : 'tablets'} a week`}</text>
        <rect x={4} y={24} width={352} height={72} rx={10} fill={hsl(200, 55, 60)} opacity={0.2} stroke="currentColor" strokeOpacity={0.35} />
        {d.week.map((n, i) => <g key={i}><rect x={10 + i * 49.3} y={30} width={45} height={60} rx={7} className="fill-background" stroke="currentColor" strokeOpacity={0.35} /><text x={32 + i * 49.3} y={44} fontSize={11} textAnchor="middle" fill="currentColor">{DAY[i]}</text>{Array.from({ length: n }, (_, j) => <g key={j}><rect x={(n > 1 ? 13 : 21) + j * 20 + i * 49.3} y={58} width={18} height={15} rx={7} fill="hsl(40 60% 88%)" stroke={hsl(34, 60, 45)} /><path d={`M${(n > 1 ? 22 : 30) + j * 20 + i * 49.3},59v13`} stroke={hsl(34, 60, 45)} /></g>)}{n === 0 && <text x={32 + i * 49.3} y={70} fontSize={10} textAnchor="middle" fill="currentColor" opacity={0.7}>rest</text>}</g>)}
        <text x={6} y={114} fontSize={11} fill="currentColor">{`5 × ${kg} = ${5 * kg} mg a day${5 * kg > 400 ? ', cap 400' : ''}. This week ${r2(d.real)} mg/kg.`}</text>
      </svg>
      <div className="grid gap-4 md:grid-cols-2">
        <Rows rows={[['Body surface', `√(${cm} × ${kg} ÷ 3,600) = ${r2(d.m2)} m²`], ['Mycophenolate mofetil', `600 × ${r2(d.m2)} = ${Math.round(600 * d.m2)} mg twice a day`], ['With 250 mg capsules', `${d.mmf250} mg twice a day${d.mmfCap ? ' (ceiling)' : ''}`], ['Steroid pulse', `${d.pulse} mg${d.pulseCap ? ' (ceiling)' : ''}, up to 3 days`]]} />
        <Rows rows={[['Prednisone, severe disease', `${d.pred[0]} to ${Math.min(60, d.pred[1])} mg a day`], ['Goal by month 6', '5 mg a day or less'], ['Belimumab under the skin', d.bel], ['Belimumab IV', `${10 * kg} mg each time, from 5 years`]]} />
      </div>
      <div className="mt-3"><Verdict tone={kg >= 80 ? 'info' : d.mmfCap ? 'info' : 'ok'} title={kg < 80 ? 'One adult tablet twice a day is too much here' : 'The ceiling of 400 mg applies'}>
        {kg < 80 ? `400 mg a day would be ${r2(400 / kg)} mg/kg. Over years that raises the risk for the retina.` : 'In heavier teenagers a level can show if the dose reaches the blood.'} Kidney weak: ask for a lower dose. Mycophenolate builds up over up to 4 weeks; the European ceiling is 1,000 mg twice a day at first. Nephritis loading for belimumab: weekly for 4 doses.
      </Verdict></div>
    </Frame>
  );
}

/* ───────────── 3c. antibody and fetal heart ───────────── */
const BLOCKS: Record<Block, { l: string; say: string }> = {
  none: { l: 'Normal', say: 'Every P is followed by a beat.' }, first: { l: 'First degree', say: 'Every P gets through, but late. The ACR suggests dexamethasone 4 mg a day; the evidence is weak.' },
  second: { l: 'Second degree', say: 'Every other P is lost. Hours matter: urgent echo. Dexamethasone may turn some back.' }, third: { l: 'Complete', say: 'Atria at 140, ventricles at 56, each on its own. It stays. No dexamethasone for block alone.' },
};
function FetusTool() {
  const [w, setW] = useState(21); const [prior, setPrior] = useState(false); const [hcq, setHcq] = useState(true); const [bl, setBl] = useState<Block>('none'); const c = useClock({ rate: 1, max: 100000 });
  const ab = igg(w), risk = blockRisk(prior, hcq), by = blockBy(w); const b = useMemo(() => beats(bl), [bl]); const X = (v: number) => 24 + ((v - 6) / 34) * 326; const beat = 1 + 0.05 * Math.sin((c.t * b.rate * Math.PI) / 30); const t0 = (c.t % 4) * 85; const node = bl === 'none' ? 150 : bl === 'first' ? 45 : bl === 'second' ? 25 : 352;
  const ecg = b.p.map((x) => `M${8 + x * 85},58q4,-10 8,0`).join('') + b.q.map((x) => `M${8 + x * 85},58l3,5 4,-34 4,40 3,-11`).join('');
  const say = w < 13 ? 'No antibody has crossed yet. This is the time to start hydroxychloroquine: before week 10.' : w < 16 ? 'Antibody starts to cross. The first scan is planned for week 16 to 18.' : w <= 26 ? 'Inside the window. Most blocks appear between 18 and 24.' : w <= 37 ? 'Few new blocks now. Scans for the rhythm can end if all were normal. Antibody goes on rising: it will show on the skin after birth.' : 'At birth: ECG, look at the skin, blood count and liver tests.';
  return (
    <Frame id="ro-fetus" title="Anti-Ro and the small heart" sub="Move through the pregnancy. The antibody curve is schematic; the window and the risks are from cohorts." src={['lb-repro', 'lb-patch', 'lb-bloq', 'lb-window', 'lb-cardiacnl', 'lb-roqa']}>
      <svg viewBox="0 0 360 166" className="h-auto w-full" role="img" aria-label={`Week ${w} of pregnancy`}>
        <title>{`Week ${w} of pregnancy`}</title>
        <rect x={X(18)} y={26} width={X(24) - X(18)} height={104} fill={hsl(352)} opacity={0.2} /><rect x={X(16)} y={26} width={X(26) - X(16)} height={104} fill={hsl(352)} opacity={0.09} /><text x={X(21)} y={20} fontSize={10.5} textAnchor="middle" fill="currentColor">block window</text>
        <path d={Array.from({ length: 69 }, (_, i) => { const q = 6 + i / 2; return `${i ? 'L' : 'M'}${X(q).toFixed(1)},${(128 - igg(q) * 0.88).toFixed(1)}`; }).join('')} fill="none" stroke={hsl(262)} strokeWidth={2.4} />
        <path d={Array.from({ length: 69 }, (_, i) => { const q = 6 + i / 2; return `${i ? 'L' : 'M'}${X(q).toFixed(1)},${(128 - blockBy(q) * 0.88).toFixed(1)}`; }).join('')} fill="none" stroke={hsl(352)} strokeWidth={2.4} strokeDasharray="5 4" />
        <path d={`M24,130H350M${X(w)},26V136`} stroke="currentColor" strokeWidth={1.4} />
        {[10, 16, 20, 26, 32, 38].map((v) => <text key={v} x={X(v)} y={145} fontSize={10.5} textAnchor="middle" fill="currentColor">{v}</text>)}<text x={186} y={160} fontSize={10.5} textAnchor="middle" fill="currentColor">weeks of pregnancy</text>
        <text x={352} y={102} fontSize={10.5} textAnchor="end" fill={wordTone(hsl(262, 60, 50))}>antibody</text>
        {hcq && <g><rect x={X(9)} y={112} width={X(40) - X(9)} height={9} rx={4} fill={hsl(172, 55, 42)} /><text x={X(9)} y={108} fontSize={10} fill="currentColor">hydroxychloroquine</text></g>}
        {(prior ? [16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26] : [17, 20, 23, 26]).map((v) => <path key={v} d={`M${X(v)},38l-4,-7h8Z`} fill="currentColor" />)}
      </svg>
      <Key items={[{ label: 'antibody in the fetus', hue: 262 }, { label: 'share of blocks that have appeared', hue: 352, dash: true }]} /><p className="text-xs text-muted-foreground">Triangles: echo of the fetal heart.</p>
      <div className="mt-3 space-y-3"><Slider label="Week" value={w} min={6} max={40} onChange={setW} /><Verdict tone={w >= 16 && w <= 26 ? 'warn' : 'info'} title={`Week ${w}: antibody at ${Math.round(ab)}% of the mother’s, ${Math.round(by)}% of blocks have appeared`}>{say}</Verdict></div>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-2">
          <svg viewBox="0 0 360 220" className="h-auto w-full" role="img" aria-label={`Fetal heart, conduction: ${BLOCKS[bl].l}`}>
            <title>{`Fetal heart, conduction: ${BLOCKS[bl].l}`}</title>
            <g transform={`translate(180 104) scale(${beat.toFixed(3)}) translate(-180 -104)`}>
              <path d="M180,196C110,164 92,120 100,84C104,54 134,38 158,48C168,34 194,34 204,48C230,38 258,56 260,86C266,122 246,166 180,196Z" fill={hsl(352, 55, 62)} opacity={0.35} stroke={hsl(352, 55, 45)} strokeWidth={2.5} />
              <ellipse cx={140} cy={78} rx={27} ry={21} fill={hsl(210, 55, 60)} opacity={0.55} /><ellipse cx={220} cy={78} rx={27} ry={21} fill={hsl(352)} opacity={0.5} /><path d="M112,112C120,148 146,166 170,176V112Z" fill={hsl(210, 55, 60)} opacity={0.55} /><path d="M190,112V176C216,166 240,146 246,112Z" fill={hsl(352)} opacity={0.5} />
              <circle cx={128} cy={62} r={6} fill={hsl(50, 95, 50)} stroke="currentColor" /><path d="M132,66C146,82 160,92 176,101" fill="none" stroke={hsl(50, 95, 42)} strokeWidth={3} /><path d="M180,110V140M180,140L156,160M180,140L204,160" fill="none" stroke={hsl(50, 95, 42)} strokeWidth={3} strokeDasharray={bl === 'third' ? '2 6' : undefined} />
              <circle cx={180} cy={104} r={9} fill={hsl(node, 75, 48)} stroke="currentColor" strokeWidth={1.5} />{bl === 'third' && <path d="M172,96L188,112M188,96L172,112" stroke="hsl(0 0% 100%)" strokeWidth={2.5} />}
            </g>
            <text x={6} y={60} fontSize={10.5} fill="currentColor">sinus node</text><text x={272} y={108} fontSize={10.5} fill="currentColor">AV node</text><path d="M270,104H192M66,57L120,61" stroke="currentColor" strokeOpacity={0.6} />
            {w >= 13 && Array.from({ length: Math.round(ab / 10) + 1 }, (_, i) => { const a = i * 2.4; const x = 180 + Math.cos(a) * (30 + i * 2.5), y = 104 + Math.sin(a) * (22 + i * 2.2); return <path key={i} d={`M${x},${y + 6}V${y}l-5,-6M${x},${y}l5,-6`} fill="none" stroke={hsl(262)} strokeWidth={2.2} />; })}
          </svg>
          <svg viewBox="0 0 360 82" className="h-auto w-full rounded-xl border" role="img" aria-label={`Rhythm strip: atria ${b.atria}, ventricles ${b.rate} a minute`}>
            <title>{`Rhythm strip: atria ${b.atria}, ventricles ${b.rate} a minute`}</title>
            <path d="M4,58H356" stroke={hsl(172, 45, 45)} strokeWidth={1.6} /><path d={ecg} fill="none" stroke={hsl(172, 60, 38)} strokeWidth={2} /><path d={b.p.map((x) => `M${12 + x * 85},72v6`).join('')} stroke={hsl(210)} strokeWidth={2.5} /><rect x={6 + t0} y={8} width={2} height={66} fill="currentColor" opacity={0.4} /><text x={8} y={15} fontSize={10.5} fill="currentColor">{`atria ${b.atria}, ventricles ${b.rate} a minute`}</text>
          </svg>
          <div className="flex flex-wrap gap-1.5">{(Object.keys(BLOCKS) as Block[]).map((k) => <Chip key={k} on={k === bl} onClick={() => setBl(k)}>{BLOCKS[k].l}</Chip>)}</div>
          <PlayBar c={c} label="Let it beat" /><p className="text-sm" aria-live="polite">{BLOCKS[bl].say}</p>
        </div>
        <div className="min-w-0 space-y-3">
          <Toggle label="Earlier child with heart block" on={prior} onChange={setPrior} /><Toggle label="Hydroxychloroquine from before week 10" on={hcq} onChange={setHcq} />
          <Crowd n={100} title={`${risk} of 100 fetuses develop heart block`} groups={[{ count: Math.round(risk), label: 'heart block', hue: 352 }]} />
          <Verdict tone={risk > 10 ? 'stop' : risk > 3 ? 'warn' : 'info'} title={`About ${risk} of 100`}>{prior ? (hcq ? 'PATCH: 4 of 54 (7.4%) on 400 mg a day, against 18% before. No control group. Weekly echo from week 16 to 18 through 26.' : '13 to 18 of 100 without the drug. Offer it before week 10.') : `2 of 100 without an affected child. ${hcq ? 'The drug is advised for all mothers with anti-Ro; how much it lowers a 2% risk has not been measured. ' : ''}Low titers: none affected in STOP BLOQ. Echo less often than weekly.`} Of children with block 70 of 100 need a pacemaker.</Verdict>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 3d. the ring on the baby ───────────── */
function BabyFace({ p }: { p: RashPt }) {
  const T = TONES[p.tone]; const R = rng(p.seed + 5); const dark = p.tone >= 3; const red = mix(T.base, T.hues.red, 0.62), edge = mix(T.base, dark ? T.hues.violet : T.hues.red, 0.72), mid = mix(T.base, dark ? T.hues.pale : T.hues.white, 0.28);
  const ring = (x: number, y: number, r: number, k: string, fine = false) => <g key={k}><circle cx={x} cy={y} r={r} fill={mid} stroke={edge} strokeWidth={fine ? 3 : 5} />{!fine && Array.from({ length: 6 }, (_, i) => { const a = i * 1.05 + r; return <path key={i} d={`M${x + Math.cos(a) * r},${y + Math.sin(a) * r}l${Math.cos(a) * 4},${Math.sin(a) * 4}`} stroke={T.scale} strokeWidth={2} />; })}</g>;
  const j = () => (R() - 0.5) * 8;
  return (
    <svg viewBox="0 0 300 250" className="mx-auto h-auto w-full max-w-xs" role="img" aria-label="Simple drawing of a baby’s head with the marks">
      <title>Simple drawing of a baby’s head with the marks</title>
      <circle cx={42} cy={132} r={16} fill={T.base} stroke={T.line} strokeWidth={2} /><circle cx={258} cy={132} r={16} fill={T.base} stroke={T.line} strokeWidth={2} />
      <path d="M150,14C226,14 258,70 256,128C254,190 206,236 150,236S46,190 44,128C42,70 74,14 150,14Z" fill={T.base} stroke={T.line} strokeWidth={2.5} />
      {p.kind === 'nle' && <g>{ring(100 + j(), 128, 27, 'a')}{ring(200 + j(), 128, 28, 'b')}{ring(142 + j(), 48 + j(), 15, 'c')}{ring(214 + j(), 66 + j(), 11, 'd')}</g>}
      {p.kind === 'tinea' && <g>{ring(206 + j(), 172 + j(), 24, 'a')}<circle cx={206} cy={172} r={5} fill={red} opacity={0.5} /></g>}
      {p.kind === 'seb' && <g>{Array.from({ length: 16 }, (_, i) => <ellipse key={i} cx={90 + R() * 120} cy={28 + R() * 46} rx={10 + R() * 8} ry={6 + R() * 4} fill={mix(T.base, T.hues.yellow, 0.75)} stroke={T.scale} strokeWidth={1.5} />)}{[104, 196].map((x) => <ellipse key={x} cx={x} cy={98} rx={18} ry={5} fill={mix(T.base, T.hues.yellow, 0.6)} />)}</g>}
      {p.kind === 'urt' && <g>{[[92, 60, 20], [210, 90, 17], [94, 182, 22], [190, 196, 15], [150, 34, 13]].map(([x, y, r], i) => ring(x + j(), y + j(), r, `u${i}`, true))}</g>}
      {[104, 196].map((x) => <g key={x}><path d={`M${x - 13},130q13,-9 26,0`} fill="none" stroke={T.line} strokeWidth={3.5} strokeLinecap="round" /></g>)}
      <path d="M143,158q7,6 14,0M132,192q18,13 36,0" fill="none" stroke={T.line} strokeWidth={3} strokeLinecap="round" />
    </svg>
  );
}
const RKS = Object.keys(RASH) as RashKind[];
function RashTool() {
  const q = useQuiz<RashKind>(3); const p = useMemo(() => rashPt(q.seed), [q.seed]); const [ecg, setEcg] = useState<boolean | null>(null); const r = RASH[p.kind]; const need = p.kind === 'nle';
  return (
    <Frame id="newborn-rash" title="A ring on a baby" sub="Endless babies in all skin tones. Name the rash, then decide about the ECG." src={['lb-rash', 'lb-nlstat', 'lb-lee']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0"><BabyFace p={p} /><Rows rows={[['Age', `${p.weeks} weeks`], ...p.rows]} /></div>
        <div className="min-w-0 space-y-3">
          <Guess q={q} ask="What is it?" right={p.kind} options={RKS.map((v) => ({ v, l: RASH[v].name }))} />
          {q.guess && <div><div className="mb-1.5 text-sm font-medium">ECG today?</div><div className="flex gap-1.5"><Chip on={ecg === true} disabled={ecg !== null} tone={ecg === null ? undefined : need ? 'right' : ecg ? 'wrong' : undefined} onClick={() => setEcg(true)}>Yes</Chip><Chip on={ecg === false} disabled={ecg !== null} tone={ecg === null ? undefined : !need ? 'right' : ecg === false ? 'wrong' : undefined} onClick={() => setEcg(false)}>No</Chip></div></div>}
          {q.guess && ecg !== null && <Verdict tone={need ? 'stop' : 'ok'} title={r.name}>{r.why} {r.next}{need ? ` Seen at a mean of 6 weeks, gone after about 17. ${p.rows[3][1] === 'no complaints at all' ? 'A mother without symptoms does not speak against it: about half have none.' : 'Her complaints need a name too.'}` : ''}{p.tone >= 3 ? ' On brown skin the edge looks violet or dark, not red.' : ''}</Verdict>}
          <Next onClick={() => { q.next(); setEcg(null); }}>Next baby</Next>
        </div>
      </div>
    </Frame>
  );
}

export const TOOLS_LB: Record<string, () => ReactElement> = {
  'spot-urine': () => <UrineTool />,
  'glomerulus-class': () => <GlomTool />,
  'ln-regimen': () => <RegimenTool />,
  'upcr-road': () => <RoadTool />,
  'mixing-bench': () => <MixTool />,
  'aps-points': () => <ApsTool />,
  'clot-odds': () => <OddsTool />,
  'inr-choice': () => <InrTool />,
  'child-vs-adult-sle': () => <SidesTool />,
  'csle-dose': () => <DoseTool />,
  'ro-fetus': () => <FetusTool />,
  'newborn-rash': () => <RashTool />,
};
