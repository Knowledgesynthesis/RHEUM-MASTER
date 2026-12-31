/* eslint-disable react-refresh/only-export-components */
import { rng } from '@/lib/skin';
import { cn } from '@/lib/utils';

export type AnaPattern = 'none' | 'homogeneous' | 'fine' | 'coarse' | 'dense-fine' | 'centromere' | 'nucleolar' | 'envelope' | 'dots' | 'cytoplasmic';
/** plate: does the dividing cell's chromosome plate light up? It separates patterns that look alike at rest. */
export const ANA: Record<AnaPattern, { name: string; plate: 'bright' | 'dark' | 'dots'; look: string }> = {
  none: { name: 'negative', plate: 'dark', look: 'dark nuclei' },
  homogeneous: { name: 'homogeneous', plate: 'bright', look: 'even glow, bright plate in the dividing cell' },
  fine: { name: 'fine speckled', plate: 'dark', look: 'tiny dots, dark plate' },
  coarse: { name: 'coarse speckled', plate: 'dark', look: 'large dots, dark nucleoli, dark plate' },
  'dense-fine': { name: 'dense fine speckled', plate: 'bright', look: 'uneven dense dots and a bright speckled plate' },
  centromere: { name: 'centromere', plate: 'dots', look: '40 to 80 separate dots, lined up in the dividing cell' },
  nucleolar: { name: 'nucleolar', plate: 'dark', look: 'a few bright balls' },
  envelope: { name: 'nuclear envelope', plate: 'dark', look: 'bright rim' },
  dots: { name: 'few or multiple nuclear dots', plate: 'dark', look: 'a handful of round dots' },
  cytoplasmic: { name: 'cytoplasmic speckled', plate: 'dark', look: 'dark nuclei in a dotted, glowing cell body' },
};
const CELLS: [number, number][] = [[28, 30], [70, 26], [112, 34], [40, 74], [120, 80], [30, 116], [74, 122], [116, 124]];

/** A field of HEp-2 cells under the fluorescence microscope, drawn from a pattern name. level 0..1 is brightness (it falls with each dilution). */
export function Hep2({ pattern, level = 1, seed = 1, title, className }: { pattern: AnaPattern; level?: number; seed?: number; title: string; className?: string }) {
  const L = Math.min(1, Math.max(0, level)); const R = rng(seed); const g = (o: number) => `rgba(120,255,140,${(Math.min(1, o) * L).toFixed(2)})`; const G = 'rgb(70,150,85)';
  const dots = (n: number, rx: number, ry: number, r0: number, r1: number, o: number, key: string) => Array.from({ length: n }, (_, i) => { const a = R() * 6.283, q = Math.sqrt(R()) * 0.9; return <circle key={`${key}${i}`} cx={(Math.cos(a) * q * rx).toFixed(1)} cy={(Math.sin(a) * q * ry).toFixed(1)} r={(r0 + R() * (r1 - r0)).toFixed(2)} fill={g(o)} />; });
  const cell = (x: number, y: number, k: number) => {
    const rx = 13 + R() * 2, ry = 10.5 + R() * 1.5, rot = R() * 180;
    return (
      <g key={k} transform={`translate(${x} ${y}) rotate(${rot.toFixed(0)})`}>
        <ellipse rx={rx * 1.55} ry={ry * 1.55} fill={pattern === 'cytoplasmic' ? g(0.22) : 'rgba(60,110,70,.12)'} />
        {pattern === 'cytoplasmic' && Array.from({ length: 34 }, (_, i) => { const a = R() * 6.283, q = 1.08 + R() * 0.4; return <circle key={i} cx={(Math.cos(a) * q * rx).toFixed(1)} cy={(Math.sin(a) * q * ry).toFixed(1)} r={0.9} fill={g(0.95)} />; })}
        <ellipse rx={rx} ry={ry} fill={pattern === 'homogeneous' ? g(0.85) : pattern === 'dense-fine' ? g(0.5) : pattern === 'fine' ? g(0.4) : pattern === 'coarse' ? g(0.28) : pattern === 'envelope' ? g(0.3) : 'rgba(40,80,50,.25)'} stroke={pattern === 'envelope' ? g(1) : G} strokeOpacity={pattern === 'envelope' ? 1 : 0.25} strokeWidth={pattern === 'envelope' ? 1.8 : 0.5} />
        {pattern === 'fine' && dots(46, rx, ry, 0.45, 0.75, 0.9, 'f')}
        {pattern === 'dense-fine' && dots(70, rx, ry, 0.5, 1.1, 0.95, 'd')}
        {pattern === 'coarse' && <>{dots(26, rx, ry, 1, 1.7, 0.95, 'c')}<circle cx={-3} cy={1} r={2.6} fill="#0a140d" /><circle cx={4.5} cy={-2} r={2} fill="#0a140d" /></>}
        {pattern === 'centromere' && dots(38, rx, ry, 0.75, 0.95, 1, 'e')}
        {pattern === 'nucleolar' && <><circle cx={-3.6} cy={1.4} r={3.1} fill={g(1)} /><circle cx={4.4} cy={-2.2} r={2.3} fill={g(1)} />{k % 2 === 0 && <circle cx={2} cy={4.4} r={1.7} fill={g(0.95)} />}</>}
        {pattern === 'dots' && dots(7, rx, ry, 1.1, 1.5, 1, 'n')}
      </g>
    );
  };
  const plate = ANA[pattern].plate;
  return (
    <svg viewBox="0 0 148 150" className={cn('mx-auto h-auto w-full max-w-[300px] rounded-xl', className)} role="img" aria-label={title}>
      <title>{title}</title>
      <rect width={148} height={150} rx={6} fill="#070d09" />
      {CELLS.map(([x, y], i) => cell(x, y, i))}
      {/* the dividing cell */}
      <g transform="translate(80 76) rotate(24)">
        <ellipse rx={17} ry={17} fill={pattern === 'cytoplasmic' || pattern === 'fine' || pattern === 'coarse' ? g(0.3) : 'rgba(60,110,70,.14)'} stroke={G} strokeOpacity={0.3} strokeWidth={0.5} />
        {plate === 'bright' ? <rect x={-3} y={-11} width={6} height={22} rx={3} fill={g(1)} /> : plate === 'dots' ? Array.from({ length: 13 }, (_, i) => <circle key={i} cx={i % 2 ? 1 : -1} cy={-10 + i * 1.7} r={0.9} fill={g(1)} />) : <rect x={-3} y={-11} width={6} height={22} rx={3} fill="#0a140d" opacity={0.85} />}
      </g>
    </svg>
  );
}
