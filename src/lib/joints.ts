import type { SelfTest } from './clinical/types';

// The 68-joint figure: positions, names and standard counts. Suffix -r is the patient's right, drawn on the viewer's left.
export type Mark = 'tender' | 'swollen' | 'both' | 'stiff';
export type Marks = Record<string, Mark>;
export interface JointDef { id: string; base: string; side: 'r' | 'l' | 'm'; x: number; y: number; r: number; name: string }

export const FIG_W = 360;
export const FIG_H = 312;
const FINGER = ['thumb', 'index', 'middle', 'ring', 'little'];
const TOE = ['big toe', 'second toe', 'third toe', 'fourth toe', 'little toe'];

/** One side of the figure, x measured outward from the midline (180). */
const HALF: [string, number, number, number, string][] = [
  ['tmj', 13, 31, 4.6, 'jaw'], ['sc', 8, 62, 4.6, 'collarbone at the breastbone'], ['ac', 34, 60, 4.6, 'collarbone at the shoulder tip'],
  ['shoulder', 47, 73, 7.5, 'shoulder'], ['elbow', 74, 118, 7.5, 'elbow'], ['wrist', 113, 153, 7.5, 'wrist'],
  ['mcp1', 97, 172, 5.4, 'thumb knuckle (MCP)'], ['mcp2', 116, 179, 5.4, 'index knuckle (MCP)'], ['mcp3', 130, 181, 5.4, 'middle knuckle (MCP)'], ['mcp4', 144, 179, 5.4, 'ring knuckle (MCP)'], ['mcp5', 157, 173, 5.4, 'little knuckle (MCP)'],
  ['ip1', 91, 190, 5.4, 'thumb IP'], ['pip2', 115, 200, 5.4, 'index PIP'], ['pip3', 131, 204, 5.4, 'middle PIP'], ['pip4', 147, 201, 5.4, 'ring PIP'], ['pip5', 163, 191, 5.4, 'little PIP'],
  ['dip2', 114, 219, 5, 'index DIP'], ['dip3', 132, 225, 5, 'middle DIP'], ['dip4', 150, 221, 5, 'ring DIP'], ['dip5', 168, 208, 5, 'little DIP'],
  ['hip', 21, 158, 7.5, 'hip'], ['knee', 24, 207, 8, 'knee'], ['ankle', 27, 256, 6.8, 'ankle'], ['midfoot', 32, 270, 5.4, 'midfoot'],
  ['mtp1', 18, 284, 5.2, 'big toe base (MTP)'], ['mtp2', 31, 286, 4.8, 'second toe base (MTP)'], ['mtp3', 43, 285, 4.8, 'third toe base (MTP)'], ['mtp4', 55, 283, 4.8, 'fourth toe base (MTP)'], ['mtp5', 66, 279, 4.8, 'little toe base (MTP)'],
  ['toe1', 16, 300, 5, 'big toe IP'], ['toe2', 31, 301, 4.4, 'second toe PIP'], ['toe3', 44, 300, 4.4, 'third toe PIP'], ['toe4', 57, 297, 4.4, 'fourth toe PIP'], ['toe5', 70, 291, 4.4, 'little toe PIP'],
];
const side = (s: 'r' | 'l'): JointDef[] => HALF.map(([base, dx, y, r, n]) => ({ id: `${base}-${s}`, base, side: s, x: 180 + (s === 'r' ? -dx : dx), y, r, name: `${s === 'r' ? 'right' : 'left'} ${n}` }));
export const JOINTS: JointDef[] = [...side('r'), ...side('l')];
/** Spine and sacroiliac joints: not in the 68, shown when axial = true. */
export const AXIAL: JointDef[] = [
  { id: 'cspine', base: 'cspine', side: 'm', x: 180, y: 50, r: 6, name: 'neck' }, { id: 'tspine', base: 'tspine', side: 'm', x: 180, y: 90, r: 6, name: 'upper back' }, { id: 'lspine', base: 'lspine', side: 'm', x: 180, y: 122, r: 6, name: 'lower back' },
  { id: 'si-r', base: 'si', side: 'r', x: 170, y: 140, r: 5.4, name: 'right sacroiliac joint' }, { id: 'si-l', base: 'si', side: 'l', x: 190, y: 140, r: 5.4, name: 'left sacroiliac joint' },
];
/** Tendon and ligament insertions: shown when entheses = true. */
export const ENTHESES: JointDef[] = (['r', 'l'] as const).flatMap((s) => ([['achilles', 14, 262, 'Achilles insertion'], ['patella', 24, 190, 'top of the kneecap'], ['tubercle', 24, 224, 'shin bump below the knee'], ['epicondyle', 87, 110, 'outer elbow'], ['trochanter', 40, 152, 'outer hip']] as [string, number, number, string][])
  .map(([base, dx, y, n]) => ({ id: `${base}-${s}`, base, side: s, x: 180 + (s === 'r' ? -dx : dx), y, r: 4.6, name: `${s === 'r' ? 'right' : 'left'} ${n}` })));
export const JOINT: Record<string, JointDef> = Object.fromEntries([...JOINTS, ...AXIAL, ...ENTHESES].map((j) => [j.id, j]));

const B28 = new Set(['shoulder', 'elbow', 'wrist', 'mcp1', 'mcp2', 'mcp3', 'mcp4', 'mcp5', 'ip1', 'pip2', 'pip3', 'pip4', 'pip5', 'knee']);
/** The 28 joints of DAS28, CDAI and SDAI: no feet, no ankles, no DIPs. */
export const SET28: string[] = JOINTS.filter((j) => B28.has(j.base)).map((j) => j.id);
export const isTender = (m?: Mark) => m === 'tender' || m === 'both';
export const isSwollen = (m?: Mark) => m === 'swollen' || m === 'both';
/** Tender and swollen counts, over all joints or a set. */
export function count(marks: Marks, set?: string[]) {
  const ids = set ? set.filter((i) => marks[i]) : Object.keys(marks).filter((i) => JOINT[i] && JOINTS.includes(JOINT[i]));
  return { tender: ids.filter((i) => isTender(marks[i])).length, swollen: ids.filter((i) => isSwollen(marks[i])).length };
}
/** Both sides of one or more bases: both(['mcp2', 'wrist'], 'both'). */
export const both = (bases: string[], m: Mark = 'both'): Marks => Object.fromEntries(bases.flatMap((b) => [[`${b}-r`, m], [`${b}-l`, m]]));
/** One side: one(['knee'], 'l', 'swollen'). */
export const one = (bases: string[], s: 'r' | 'l', m: Mark = 'both'): Marks => Object.fromEntries(bases.map((b) => [`${b}-${s}`, m]));
/** Whole swollen digit: finger 1 to 5 or toe 1 to 5 (dactylitis). */
export const finger = (n: number, s: 'r' | 'l', m: Mark = 'both'): Marks => one(n === 1 ? ['mcp1', 'ip1'] : [`mcp${n}`, `pip${n}`, `dip${n}`], s, m);
export const toe = (n: number, s: 'r' | 'l', m: Mark = 'both'): Marks => one([`mtp${n}`, `toe${n}`], s, m);
export const next = (m?: Mark): Mark | undefined => (m === undefined ? 'tender' : m === 'tender' ? 'swollen' : m === 'swollen' ? 'both' : undefined);
export const fingerName = (n: number) => FINGER[n - 1] ?? '';
export const toeName = (n: number) => TOE[n - 1] ?? '';

/** Share of involved paired joints whose partner is involved too, 0 to 1. */
export function symmetry(marks: Marks) {
  const ids = Object.keys(marks).filter((i) => /-[rl]$/.test(i)); if (!ids.length) return 0;
  return ids.filter((i) => marks[i.replace(/-([rl])$/, (_, s) => (s === 'r' ? '-l' : '-r'))]).length / ids.length;
}

export const TESTS: SelfTest[] = [
  ['joints in the figure', JOINTS.length, 68, 0],
  ['joints in the 28 set', SET28.length, 28, 0],
  ['tender in 28: both wrists and both MTP2', count(both(['wrist', 'mtp2']), SET28).tender, 2, 0],
  ['swollen in 68: both wrists and both MTP2', count(both(['wrist', 'mtp2'])).swollen, 4, 0],
  ['symmetry of one knee and two wrists', symmetry({ ...both(['wrist']), ...one(['knee'], 'l') }), 2 / 3, 0.001],
];
