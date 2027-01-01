import type { SelfTest } from './types';
import { TESTS as st } from './st';
import { TESTS as lt } from './lt';
import { TESTS as ra } from './ra';
import { TESTS as rb } from './rb';
import { TESTS as sa } from './sa';
import { TESTS as sb } from './sb';
import { TESTS as la } from './la';
import { TESTS as lb } from './lb';
import { TESTS as va } from './va';
import { TESTS as vb } from './vb';
import { TESTS as vc } from './vc';
import { TESTS as cr } from './cr';
import { TESTS as ja } from './ja';
import { TESTS as jb } from './jb';
import { TESTS as ct } from './ct';
import { TESTS as wr } from './wr';
import { TESTS as dr } from './dr';
import { TESTS as rr } from './rr';
import { TESTS as growth } from '../growth';
import { TESTS as longrun } from '../longrun';
import { TESTS as joints } from '../joints';
import { TESTS as micro } from '../micro';

export type { SelfTest };
/** Hand-worked numbers every formula must reproduce; run by scripts/check-content.ts before each build. */
export const SELF_TESTS: SelfTest[] = [...growth, ...longrun, ...joints, ...micro, ...st, ...lt, ...ra, ...rb, ...sa, ...sb, ...la, ...lb, ...va, ...vb, ...vc, ...cr, ...ja, ...jb, ...ct, ...wr, ...dr, ...rr];
