import type { Pillar, Topic } from './types';
import { DOMAINS } from './all';

export const PILLARS: Record<Pillar, { name: string; blurb: string; hue: number }> = {
  start: { name: 'The first look', blurb: 'Which joints, for how long, the hands-on exam, joint fluid, the hot joint, blood tests, antibodies, pictures', hue: 204 },
  ra: { name: 'Rheumatoid arthritis', blurb: 'Diagnosis, counting activity, damage, treatment to a target, the next drug, beyond the joints', hue: 352 },
  spine: { name: 'Spondyloarthritis', blurb: 'The back that is better with movement, the fusing spine, psoriasis, infection, gut and eye', hue: 28 },
  lupus: { name: 'Lupus and clotting antibodies', blurb: 'Criteria, organs, flares, treatment, the kidney, antiphospholipid syndrome, children and newborns', hue: 325 },
  vessel: { name: 'Vasculitis', blurb: 'By vessel size: giant cell, Takayasu, ANCA, polyarteritis, Behcet, Kawasaki, IgA vasculitis', hue: 0 },
  crystal: { name: 'Gout and other crystals', blurb: 'The attack, uric acid for life, calcium pyrophosphate, the rarer crystals', hue: 46 },
  child: { name: 'Children', blurb: 'Juvenile arthritis, the silent eye, Still disease, the limp, periodic fevers, bone inflammation, rheumatic fever, flexible joints', hue: 262 },
  tissue: { name: 'Connective tissue and rare disease', blurb: 'Raynaud, systemic sclerosis, Sjogren, myositis, sarcoid, IgG4 and the mimics', hue: 178 },
  wear: { name: 'Joints, soft tissue, pain and bone', blurb: 'Osteoarthritis, shoulders and tendons, fibromyalgia, bone loss from steroids', hue: 142 },
  drugs: { name: 'Drugs and safety', blurb: 'Methotrexate, steroids, biologics and JAK inhibitors, screening before, pregnancy, surgery, emergencies', hue: 228 },
};

export const PILLAR_ORDER: Pillar[] = ['start', 'ra', 'spine', 'lupus', 'vessel', 'crystal', 'child', 'tissue', 'wear', 'drugs'];

/** The parts of the site. */
export const PARTS: { name: string; blurb: string; pillars: Pillar[] }[] = [
  { name: 'Reading a painful joint', blurb: 'Before any diagnosis has a name', pillars: ['start'] },
  { name: 'The five great groups', blurb: 'Rheumatoid arthritis, spondyloarthritis, lupus, vasculitis, crystals', pillars: ['ra', 'spine', 'lupus', 'vessel', 'crystal'] },
  { name: 'Children, rarer disease, wear and drugs', blurb: 'The rest of the course', pillars: ['child', 'tissue', 'wear', 'drugs'] },
];

/** Topics in teaching order: grouped by pillar, domain order within a pillar. */
export const TOPICS: Topic[] = PILLAR_ORDER.flatMap((p) => DOMAINS.flatMap((d) => d.topics).filter((t) => t.pillar === p));
export const TOPIC: Record<string, Topic> = Object.fromEntries(TOPICS.map((t) => [t.id, t]));
