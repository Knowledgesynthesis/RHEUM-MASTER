import { useEffect } from 'react';
import { Cite } from '@/components/ui/Cite';
import { TOOLS } from '@/components/tools';
import { useProgress } from '@/store/progress';

interface F { name: string; formula: string; example: string; note?: string }
const GROUPS: { title: string; src: string[]; items: F[] }[] = [
  { title: 'How active is the arthritis?', src: ['ra-crpform', 'ra-cdai', 'ra-sdai', 'sa-asdas', 'sb-dapsa', 'ja-jadas'], items: [
    { name: 'DAS28 with ESR', formula: '0.56 x root(tender) + 0.28 x root(swollen) + 0.70 x ln(ESR) + 0.014 x global (0 to 100)', example: '6 tender, 4 swollen, ESR 28, global 50: 4.96, moderate', note: 'Under 2.6 remission, to 3.2 low, to 5.1 moderate, above that high.' },
    { name: 'DAS28 with CRP', formula: '0.56 x root(tender) + 0.28 x root(swollen) + 0.36 x ln(CRP + 1) + 0.014 x global + 0.96', example: 'Same patient, CRP 20 mg/L: 4.69', note: 'It often reads lower than the ESR form. IL-6 blockers pull CRP down by themselves.' },
    { name: 'CDAI', formula: 'tender + swollen + patient global (0 to 10) + doctor global (0 to 10)', example: '6 + 4 + 5 + 4 = 19, moderate', note: 'Up to 2.8 remission, to 10 low, to 22 moderate. No blood test needed.' },
    { name: 'SDAI', formula: 'CDAI + CRP in mg/dL', example: '19 + 2.0 = 21' },
    { name: 'ASDAS with CRP', formula: '0.12 x back pain + 0.06 x stiffness + 0.11 x global + 0.07 x joints + 0.58 x ln(CRP + 1)', example: '6, 5, 6, 3, CRP 18 mg/L: 3.6, very high', note: 'Cut-offs 1.3, 2.1, 3.5. CRP under 2 counts as 2.' },
    { name: 'DAPSA', formula: 'tender (68) + swollen (66) + pain + global + CRP in mg/dL', example: '6 + 4 + 5 + 4 + 1.2 = 20.2, moderate', note: 'Up to 4 remission, to 14 low, to 28 moderate.' },
    { name: 'cJADAS10, children', formula: 'doctor global + parent global + active joints (10 at most)', example: '3 + 2 + 1 = 6', note: 'The bands differ for few and many joints.' },
  ] },
  { title: 'Doses by size', src: ['la-aao', 'vc-lopez', 'vc-privigen'], items: [
    { name: 'Hydroxychloroquine ceiling', formula: '5 mg x real body weight in kg a day, 400 mg at most', example: '60 kg: 300 mg a day' },
    { name: 'Body surface (Mosteller)', formula: 'root(height in cm x weight in kg / 3600)', example: '140 cm, 36 kg: 1.18 m2' },
    { name: 'Body surface (Haycock)', formula: '0.024265 x kg^0.5378 x cm^0.3964', example: '13 kg, 90 cm: 0.57 m2', note: 'The coronary Z scores on this site use it.' },
    { name: 'Immune globulin, Kawasaki', formula: '2 g x kg, once', example: '13 kg: 26 g, or 260 mL of a 10% product' },
  ] },
  { title: 'What does the result mean?', src: ['st-jama07', 'lt-afp'], items: [
    { name: 'Odds after a test', formula: 'odds before x likelihood ratio', example: 'Chance 30% (odds 0.43) x 7.7 = 3.3: 77%', note: 'Odds = chance / (1 - chance). Chance = odds / (1 + odds).' },
    { name: 'Upper limit of the ESR by age', formula: 'men: age / 2. Women: (age + 10) / 2', example: 'Woman of 70: 40 mm/h' },
  ] },
];

const CALCS: string[] = ['das-bench', 'ra-points', 'asdas-bench', 'schober-tape', 'caspar-build', 'mda-check', 'lupus-points', 'hcq-dose', 'spot-urine', 'aps-points', 'csle-dose', 'pmr-points', 'tak-points', 'aav-points', 'icbd-points', 'coronary-z', 'ivig-math', 'gout-points', 'cppd-points', 'jadas-bench', 'jia-dose', 'mas-score', 'jones-board', 'beighton', 'ssc-points', 'skin-score', 'jdm-dose', 'wpi-map', 'giop-tier', 'count-odds', 'steroid-swap', 'taper-builder', 'dmard-kidney', 'tpmt-dose', 'surgery-calendar', 'vaccine-window'];

export default function Formulas() {
  const visit = useProgress((s) => s.visit);
  useEffect(() => visit('formulas'), [visit]);
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Formulas</h1>
        <p className="mt-1 text-muted-foreground">The arithmetic of rheumatology, each line with a worked example. The calculators from across the site are collected at the bottom.</p>
      </div>
      {GROUPS.map((g) => (
        <section key={g.title}>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2"><h2 className="text-lg font-semibold">{g.title}</h2><Cite ids={g.src} /></div>
          <div className="overflow-hidden rounded-2xl border">
            {g.items.map((f) => (
              <div key={f.name} className="grid gap-1 border-b p-3 last:border-b-0 sm:grid-cols-[11rem_1fr]">
                <div className="text-sm font-semibold">{f.name}</div>
                <div className="space-y-0.5 text-sm">
                  <code className="block rounded bg-muted px-2 py-1 font-mono text-[13px]">{f.formula}</code>
                  <div className="text-muted-foreground">e.g. {f.example}</div>
                  {f.note && <div className="text-xs text-muted-foreground">{f.note}</div>}
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Calculators</h2>
        {CALCS.map((k) => <div key={k}>{TOOLS[k]?.()}</div>)}
      </section>
    </div>
  );
}
