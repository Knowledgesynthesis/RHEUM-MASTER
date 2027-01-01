import type { ReactElement } from 'react';
import { TOOLS_ST } from './St';
import { TOOLS_LT } from './Lt';
import { TOOLS_RA } from './Ra';
import { TOOLS_RB } from './Rb';
import { TOOLS_SA } from './Sa';
import { TOOLS_SB } from './Sb';
import { TOOLS_LA } from './La';
import { TOOLS_LB } from './Lb';
import { TOOLS_VA } from './Va';
import { TOOLS_VB } from './Vb';
import { TOOLS_VC } from './Vc';
import { TOOLS_CR } from './Cr';
import { TOOLS_JA } from './Ja';
import { TOOLS_JB } from './Jb';
import { TOOLS_CT } from './Ct';
import { TOOLS_WR } from './Wr';
import { TOOLS_DR } from './Dr';
import { TOOLS_RR } from './Rr';

/** Every interactive tool, by the key topics use. */
export const TOOLS: Record<string, () => ReactElement> = {
  ...TOOLS_ST, ...TOOLS_LT, ...TOOLS_RA, ...TOOLS_RB, ...TOOLS_SA, ...TOOLS_SB, ...TOOLS_LA, ...TOOLS_LB, ...TOOLS_VA, ...TOOLS_VB, ...TOOLS_VC, ...TOOLS_CR, ...TOOLS_JA, ...TOOLS_JB, ...TOOLS_CT, ...TOOLS_WR, ...TOOLS_DR, ...TOOLS_RR,
};
