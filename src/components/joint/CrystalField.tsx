import { useId } from 'react';
import { CRYSTAL, FIELD, slide, tint, tintColor, type CrystalKind } from '@/lib/micro';
import { cn } from '@/lib/utils';

/**
 * A drop of joint fluid. light: 'plain' ordinary light, 'polar' crossed polarizers (dark), 'red' with the red compensator.
 * stage rotates the slide in degrees; the slow axis of the compensator is the drawn arrow and never moves.
 */
export function CrystalField({ kind, seed = 1, n = 7, cells = 9, light = 'red', stage = 0, axis = true, title, className }: {
  kind: CrystalKind | 'none'; seed?: number; n?: number; cells?: number; light?: 'plain' | 'polar' | 'red'; stage?: number; axis?: boolean; title: string; className?: string;
}) {
  const id = useId().replace(/:/g, ''); const s = slide(seed, kind, n, cells);
  const bg = light === 'plain' ? '#e9e4d8' : light === 'polar' ? '#0b0a10' : FIELD; const rad = (stage * Math.PI) / 180;
  const at = (x: number, y: number) => [50 + (x - 50) * Math.cos(rad) - (y - 50) * Math.sin(rad), 50 + (x - 50) * Math.sin(rad) + (y - 50) * Math.cos(rad)];
  const color = (sign: number, strength: number, a: number) => {
    // angle from the horizontal slow axis
    const v = tint(sign, strength, a); if (light === 'plain') return '#7d7566'; if (light === 'polar') { const b = Math.pow(Math.sin((2 * a * Math.PI) / 180), 2) * strength; return `rgba(255,252,235,${(0.08 + 0.92 * b).toFixed(2)})`; }
    return tintColor(v);
  };
  return (
    <svg viewBox="0 0 100 100" className={cn('mx-auto h-auto w-full max-w-[300px]', className)} role="img" aria-label={title}>
      <title>{title}</title>
      <defs><clipPath id={id}><circle cx={50} cy={50} r={48} /></clipPath></defs>
      <circle cx={50} cy={50} r={48.5} fill={bg} stroke="currentColor" strokeOpacity={0.4} strokeWidth={0.8} />
      <g clipPath={`url(#${id})`}>
        {s.cells.map((c, i) => { const [x, y] = at(c.x, c.y); return <g key={i} opacity={light === 'polar' ? 0.16 : 0.5} fill={light === 'plain' ? '#c9b9c9' : '#d98cc0'} stroke={light === 'plain' ? '#8d7a92' : '#8f2f70'} strokeWidth={0.4}><circle cx={x} cy={y} r={c.r} />{[0, 1, 2].map((q) => <circle key={q} cx={x + Math.cos(((c.a + stage + q * 120) * Math.PI) / 180) * c.r * 0.4} cy={y + Math.sin(((c.a + stage + q * 120) * Math.PI) / 180) * c.r * 0.4} r={c.r * 0.3} fill={light === 'plain' ? '#7b5f86' : '#7c2a63'} />)}</g>; })}
        {s.crystals.map((c, i) => {
          const [x, y] = at(c.x, c.y); const a = c.angle + stage; const K = kind === 'none' ? CRYSTAL.msu : CRYSTAL[kind]; const f = color(c.sign, K.strength, a); const L = c.len; const T = `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${a.toFixed(1)})`;
          if (kind === 'msu') return <path key={i} transform={T} d={`M${-L / 2},0L0,-0.75L${L / 2},0L0,0.75Z`} fill={f} />;
          if (kind === 'cpp') return i % 3 === 0 ? <path key={i} transform={T} d={`M${-L * 0.42},1.3L${-L * 0.22},-1.5H${L * 0.45}L${L * 0.25},1.3Z`} fill={f} /> : <rect key={i} transform={T} x={-L / 2} y={-0.85} width={L} height={1.7} rx={0.25} fill={f} />;
          if (kind === 'oxalate') return <path key={i} transform={T} d={`M${-L / 2},0L0,${-L * 0.36}L${L / 2},0L0,${L * 0.36}Z`} fill={f} stroke="#fff" strokeOpacity={0.5} strokeWidth={0.25} />;
          if (kind === 'cholesterol') return <path key={i} transform={T} d={`M${-L / 2},${-L * 0.34}H${L * 0.28}V${-L * 0.14}H${L / 2}V${L * 0.34}H${-L / 2}Z`} fill={f} opacity={0.75} stroke="#fff" strokeOpacity={0.6} strokeWidth={0.3} />;
          if (kind === 'lipid') return <g key={i} transform={`translate(${x.toFixed(2)} ${y.toFixed(2)})`}><circle r={L * 0.42} fill={light === 'plain' ? '#d8cfb4' : light === 'polar' ? '#12101a' : FIELD} />{[0, 90, 180, 270].map((q) => <path key={q} transform={`rotate(${q})`} d={`M0,0L${L * 0.4},${-L * 0.12}A${L * 0.42},${L * 0.42} 0 0 0 ${L * 0.12},${-L * 0.4}Z`} fill={light === 'plain' ? '#b8ad8c' : light === 'polar' ? '#f7f3df' : q % 180 === 0 ? '#2f7fe0' : '#ffd83a'} />)}</g>;
          if (kind === 'bcp') return <g key={i} transform={T} fill={light === 'polar' ? '#1b1922' : light === 'plain' ? '#6f6759' : '#9c3b7b'}>{[0, 1, 2, 3].map((q) => <circle key={q} cx={(q % 2) * 1.6 - 0.8} cy={q > 1 ? 1.2 : -0.8} r={1.4} />)}</g>;
          return <path key={i} transform={T} d={`M${-L * 0.4},${-L * 0.12}L${-L * 0.05},${-L * 0.3}L${L * 0.42},${-L * 0.08}L${L * 0.2},${L * 0.26}L${-L * 0.3},${L * 0.2}Z`} fill={f} />;
        })}
      </g>
      {axis && light === 'red' && <g stroke="#fff" strokeWidth={0.8}><path d="M30,92H70M67,90L70,92L67,94M33,90L30,92L33,94" fill="none" /><text x={50} y={90} textAnchor="middle" fontSize={5.4} fill="#fff" stroke="none">slow axis</text></g>}
    </svg>
  );
}
