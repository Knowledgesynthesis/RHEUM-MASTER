// Pages that carry guideline links and the author's own text (none on this site yet), and pointers to the sister sites.
import type { Pillar } from './types';

export interface NoteLink { label: string; url: string }
export interface Note { id: string; name: string; pillar: Pillar; blurb: string; icon: string; hue: number; text: string; links: NoteLink[]; more?: NoteLink[] }

export const NOTES: Note[] = [];

/** Where a subject this site leaves out is covered, shown on the topic it belongs to and on the Sources page. */
export const ELSEWHERE: Record<string, { text: string; links: NoteLink[] }> = {
  'lupus-organs': { text: 'Skin lupus and other rashes, drawn on six skin tones:', links: [{ label: 'Derm Master', url: 'https://derm-master.vercel.app' }] },
  'lupus-nephritis': { text: 'Glomerular disease and kidney function in depth:', links: [{ label: 'Uroflow Master', url: 'https://uroflow-master.vercel.app' }] },
  'rheumatic-fever': { text: 'Valve disease and heart sounds:', links: [{ label: 'Cardio Master', url: 'https://cardio-master.vercel.app' }] },
  'rheum-emergencies': { text: 'The first hour in the emergency department:', links: [{ label: 'Emergency Master', url: 'https://emergency-master.vercel.app' }] },
  'pregnancy-surgery': { text: 'Pregnancy and birth:', links: [{ label: 'OBGYN Master', url: 'https://obgyn-master.vercel.app' }] },
  'jia-treatment': { text: 'School, growing up and the move to adult care:', links: [{ label: 'Chronic Care Master', url: 'https://chronic-care-master.vercel.app/learn/growing-up' }] },
};
