/* eslint-disable react-refresh/only-export-components */
import { cn } from '@/lib/utils';

export interface Vessel { id: string; name: string; d: string; w: number; size: 'large' | 'medium'; mid: [number, number] }
const pair = (id: string, name: string, f: (X: (d: number) => number) => string, w: number, size: Vessel['size'], mid: [number, number]): Vessel[] =>
  (['r', 'l'] as const).map((s) => ({ id: `${id}-${s}`, name: `${s === 'r' ? 'right' : 'left'} ${name}`, d: f((d) => 110 + (s === 'r' ? -d : d)), w, size, mid: [110 + (s === 'r' ? -mid[0] : mid[0]), mid[1]] }));
/** The arteries named in vasculitis, front view. -r is the patient's right, drawn on the viewer's left. */
export const VESSELS: Vessel[] = [
  { id: 'ascending', name: 'ascending aorta', d: 'M106,124Q98,112 102,100', w: 11, size: 'large', mid: [100, 112] },
  { id: 'arch', name: 'aortic arch', d: 'M102,100Q108,90 119,100', w: 10, size: 'large', mid: [111, 95] },
  { id: 'thoracic', name: 'descending thoracic aorta', d: 'M119,100Q122,126 115,160', w: 9, size: 'large', mid: [120, 134] },
  { id: 'abdominal', name: 'abdominal aorta', d: 'M115,160Q112,186 110,212', w: 8, size: 'large', mid: [112, 200] },
  ...pair('carotid', 'carotid artery', (X) => `M${X(5)},94Q${X(9)},76 ${X(10)},50`, 5, 'large', [9, 70]),
  ...pair('vertebral', 'vertebral artery', (X) => `M${X(18)},88Q${X(4)},74 ${X(3)},46`, 2.6, 'large', [6, 62]),
  ...pair('temporal', 'temporal artery', (X) => `M${X(10)},50Q${X(20)},40 ${X(18)},20`, 2.8, 'large', [18, 32]),
  ...pair('eye', 'artery to the eye', (X) => `M${X(10)},50Q${X(7)},42 ${X(8)},35`, 2, 'medium', [8, 40]),
  ...pair('subclavian', 'subclavian artery', (X) => `M${X(6)},93Q${X(20)},84 ${X(38)},92`, 5.4, 'large', [26, 88]),
  ...pair('axillary', 'axillary artery', (X) => `M${X(38)},92Q${X(48)},98 ${X(54)},116`, 4.6, 'large', [49, 103]),
  ...pair('arm', 'artery of the arm', (X) => `M${X(54)},116L${X(62)},158L${X(72)},206`, 3, 'medium', [62, 160]),
  { id: 'coronary', name: 'coronary arteries', d: 'M104,121Q92,128 95,142M106,122Q120,128 121,144M113,128Q108,138 108,148', w: 2.4, size: 'medium', mid: [108, 136] },
  ...pair('pulmonary', 'pulmonary artery', (X) => `M${X(2)},112Q${X(16)},108 ${X(30)},120`, 4.4, 'large', [22, 113]),
  { id: 'celiac', name: 'celiac artery', d: 'M114,168Q104,166 94,170M114,168Q124,166 134,172', w: 2.8, size: 'medium', mid: [98, 168] },
  { id: 'mesenteric', name: 'mesenteric artery', d: 'M113,178Q104,190 96,196M113,178Q106,194 104,202M113,178Q116,194 122,200', w: 2.8, size: 'medium', mid: [104, 192] },
  ...pair('renal', 'kidney artery', (X) => `M${X(-1)},184Q${X(14)},182 ${X(26)},186`, 3.4, 'medium', [20, 184]),
  ...pair('iliac', 'iliac artery', (X) => `M110,212Q${X(12)},224 ${X(18)},240`, 5.4, 'large', [13, 228]),
  ...pair('femoral', 'artery of the leg', (X) => `M${X(18)},240L${X(20)},290L${X(20)},334`, 4, 'medium', [20, 286]),
];
export type VesselMark = { kind: 'narrow' | 'bulge' | 'thick' | 'closed'; amount?: number };
export const VESSEL: Record<string, Vessel> = Object.fromEntries(VESSELS.map((v) => [v.id, v]));
const HUE = { narrow: 28, bulge: 262, thick: 46, closed: 352 };
const WORD = { narrow: 'narrowed', bulge: 'widened', thick: 'thick wall', closed: 'closed' };

/** Artery map. marks: vessel id to what is wrong. onPick makes each artery a button; ring outlines some. */
export function VesselTree({ marks = {}, title, onPick, ring = [], className }: { marks?: Record<string, VesselMark>; title: string; onPick?: (id: string) => void; ring?: string[]; className?: string }) {
  return (
    <svg viewBox="0 0 220 344" className={cn('mx-auto h-auto w-full max-w-[280px]', className)} role={onPick ? 'group' : 'img'} aria-label={title}>
      <title>{title}</title>
      <g className="fill-muted" stroke="currentColor" strokeOpacity={0.25}>
        <path d="M110,6Q134,8 132,36Q130,60 118,68L118,78Q160,82 166,100L190,206Q188,216 180,212L152,124L148,212Q152,280 142,340H122L112,236H108L98,340H78Q68,280 72,212L68,124L40,212Q32,216 30,206L54,100Q60,82 102,78L102,68Q90,60 88,36Q86,8 110,6Z" />
        <ellipse cx={82} cy={188} rx={7} ry={11} /><ellipse cx={138} cy={188} rx={7} ry={11} /><path d="M98,118Q90,140 112,154Q130,142 124,120Q112,112 98,118Z" fill="hsl(352 40% 60% / .3)" />
      </g>
      <g className="text-muted-foreground" fontSize={10} fill="currentColor"><text x={4} y={14}>right</text><text x={216} y={14} textAnchor="end">left</text></g>
      {VESSELS.map((v) => {
        const m = marks[v.id]; const a = Math.min(1, Math.max(0, m?.amount ?? 0.7)); const say = `${v.name}${m ? `, ${WORD[m.kind]}` : ''}`; const base = 'hsl(352 62% 56%)';
        return (
          <g key={v.id} fill="none" strokeLinecap="round" {...(onPick ? { role: 'button', tabIndex: 0, 'aria-pressed': !!m, 'aria-label': say, className: 'cursor-pointer outline-none focus-visible:opacity-60', onClick: () => onPick(v.id), onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick(v.id); } } } : {})}>
            <title>{say}</title>
            {onPick && <path d={v.d} stroke="transparent" strokeWidth={v.w + 9} />}
            {ring.includes(v.id) && <path d={v.d} stroke="hsl(var(--primary))" strokeOpacity={0.35} strokeWidth={v.w + 7} />}
            {m && m.kind !== 'bulge' && <path d={v.d} stroke={`hsl(${HUE[m.kind]} 90% 55%)`} strokeWidth={v.w + 3.4} />}
            <path d={v.d} stroke={base} strokeWidth={m?.kind === 'narrow' ? Math.max(0.8, v.w * (1 - 0.8 * a)) : m?.kind === 'closed' ? 0.6 : v.w} strokeDasharray={m?.kind === 'closed' ? '2 3' : undefined} />
            {m?.kind === 'bulge' && <circle cx={v.mid[0]} cy={v.mid[1]} r={v.w * (0.8 + 0.9 * a)} fill={`hsl(${HUE.bulge} 65% 60%)`} stroke={base} strokeWidth={1} />}
          </g>
        );
      })}
    </svg>
  );
}
