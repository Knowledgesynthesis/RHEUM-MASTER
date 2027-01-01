/* eslint-disable react-refresh/only-export-components */
import { AXIAL, ENTHESES, FIG_H, FIG_W, JOINTS, JOINT, next, type JointDef, type Mark, type Marks } from '@/lib/joints';
import { cn } from '@/lib/utils';

const WORD: Record<Mark, string> = { tender: 'tender', swollen: 'swollen', both: 'tender and swollen', stiff: 'stiff, not swollen' };
/** Ring = tender, filled = swollen, filled with a dark ring = both, dashed = stiff only. */
const LOOK: Record<Mark, { fill: string; stroke: string; w: number; dash?: string; k: number }> = {
  tender: { fill: 'hsl(var(--card))', stroke: 'hsl(28 90% 48%)', w: 2.6, k: 0.95 },
  swollen: { fill: 'hsl(204 80% 52%)', stroke: 'hsl(204 80% 38%)', w: 0.8, k: 1.18 },
  both: { fill: 'hsl(352 78% 54%)', stroke: 'hsl(28 95% 55%)', w: 2.4, k: 1.18 },
  stiff: { fill: 'hsl(var(--card))', stroke: 'hsl(262 60% 58%)', w: 2, dash: '2.4 1.8', k: 0.95 },
};
const LIMB = (s: 1 | -1) => {
  const X = (d: number) => 180 + s * d;
  return [`M${X(33)},64Q${X(56)},64 ${X(56)},80L${X(82)},116L${X(121)},150L${X(107)},158L${X(67)},124L${X(38)},84Z`, `M${X(4)},146L${X(36)},146L${X(34)},206L${X(35)},262L${X(18)},262L${X(14)},206Z`,
    `M${X(104)},152Q${X(114)},144 ${X(124)},152L${X(165)},170Q${X(174)},208 ${X(172)},216Q${X(166)},218 ${X(163)},208L${X(156)},224Q${X(152)},234 ${X(146)},226L${X(138)},228Q${X(132)},240 ${X(126)},228L${X(121)},220Q${X(114)},234 ${X(108)},220L${X(107)},186L${X(97)},194Q${X(90)},204 ${X(84)},194Q${X(86)},170 ${X(104)},152Z`,
    `M${X(18)},260L${X(38)},260Q${X(66)},264 ${X(75)},282Q${X(80)},296 ${X(70)},299Q${X(40)},312 ${X(12)},309Q${X(5)},300 ${X(9)},282Z`];
};

/**
 * The 68-joint figure with enlarged hands and feet. marks: joint id to 'tender' | 'swollen' | 'both' | 'stiff' (ids in lib/joints.ts).
 * With onPick every joint is a button. only limits which joints are drawn (for example SET28). axial and entheses add the spine and tendon insertions.
 */
export function JointMap({ marks = {}, title, onPick, only, axial = false, entheses = false, ring = [], className }: {
  marks?: Marks; title: string; onPick?: (id: string) => void; only?: string[]; axial?: boolean; entheses?: boolean; ring?: string[]; className?: string;
}) {
  const list: JointDef[] = [...JOINTS.filter((j) => !only || only.includes(j.id)), ...(axial ? AXIAL : []), ...(entheses ? ENTHESES : [])];
  return (
    <svg viewBox={`0 0 ${FIG_W} ${FIG_H}`} className={cn('mx-auto h-auto w-full max-w-[420px]', className)} role={onPick ? 'group' : 'img'} aria-label={title}>
      <title>{title}</title>
      <g className="fill-muted" stroke="currentColor" strokeOpacity={0.35} strokeWidth={1}>
        {([-1, 1] as const).flatMap((s) => LIMB(s).map((d, i) => <path key={`${s}${i}`} d={d} />))}
        <path d="M146,62Q180,50 214,62L212,84Q206,104 208,122L212,150Q180,160 148,150L152,122Q154,104 148,84Z" />
        <rect x={172} y={42} width={16} height={16} rx={3} /><ellipse cx={180} cy={24} rx={16} ry={20} />
      </g>
      {axial && <path d="M180,46V130M180,130L170,140M180,130L190,140" stroke="currentColor" strokeOpacity={0.35} strokeWidth={5} strokeLinecap="round" fill="none" />}
      <g className="text-muted-foreground" fontSize={10} fill="currentColor"><text x={4} y={12}>right</text><text x={356} y={12} textAnchor="end">left</text></g>
      {list.map((j) => {
        const m = marks[j.id]; const L = m ? LOOK[m] : undefined; const say = `${j.name}${m ? `, ${WORD[m]}` : ''}`; const en = ENTHESES.includes(j);
        const shape = en ? <rect x={j.x - j.r * 0.85} y={j.y - j.r * 0.85} width={j.r * 1.7} height={j.r * 1.7} transform={`rotate(45 ${j.x} ${j.y})`} fill={L ? L.fill : 'hsl(var(--card))'} stroke={L ? L.stroke : 'currentColor'} strokeOpacity={L ? 1 : 0.5} strokeWidth={L ? L.w : 1} strokeDasharray={L?.dash} />
          : <circle cx={j.x} cy={j.y} r={j.r * (L ? L.k : 0.82)} fill={L ? L.fill : 'hsl(var(--card))'} stroke={L ? L.stroke : 'currentColor'} strokeOpacity={L ? 1 : 0.5} strokeWidth={L ? L.w : 1} strokeDasharray={L?.dash} />;
        return (
          <g key={j.id} {...(onPick ? { role: 'button', tabIndex: 0, 'aria-pressed': !!m, 'aria-label': say, className: 'cursor-pointer outline-none focus-visible:opacity-70', onClick: () => onPick(j.id), onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick(j.id); } } } : {})}>
            <title>{say}</title>
            {onPick && <circle cx={j.x} cy={j.y} r={j.r + 2.2} fill="transparent" />}
            {ring.includes(j.id) && <circle cx={j.x} cy={j.y} r={j.r + 4} fill="none" stroke="hsl(var(--primary))" strokeWidth={1.6} strokeDasharray="3 2" />}
            {shape}
          </g>
        );
      })}
    </svg>
  );
}

/** What the marks mean; show it once under a map. */
export function JointKey({ stiff = false }: { stiff?: boolean }) {
  const items: Mark[] = stiff ? ['tender', 'swollen', 'both', 'stiff'] : ['tender', 'swollen', 'both'];
  return <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-muted-foreground">{items.map((m) => <span key={m} className="inline-flex items-center gap-1.5"><svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden><circle cx={8} cy={8} r={5.5} fill={LOOK[m].fill} stroke={LOOK[m].stroke} strokeWidth={LOOK[m].w} strokeDasharray={LOOK[m].dash} /></svg>{WORD[m]}</span>)}</div>;
}
/** One tap moves a joint along: none, tender, swollen, both, none. */
export function cycle(marks: Marks, id: string): Marks { const m = next(marks[id]); const out = { ...marks }; if (m) out[id] = m; else delete out[id]; return JOINT[id] ? out : marks; }
