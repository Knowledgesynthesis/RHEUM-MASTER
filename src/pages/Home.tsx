import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useProgress } from '@/store/progress';
import { topicMastery } from '@/lib/mastery';
import { PARTS, PILLARS, TOPICS } from '@/content/topics';
import { QUESTIONS } from '@/content/questions';
import { CASES } from '@/content/cases';
import { NOTES } from '@/content/notes';
import { Card } from '@/components/ui/Card';
import { Ring } from '@/components/ui/Ring';
import { TopicIcon } from '@/components/ui/TopicIcon';

const CHANGED: string[] = [
  "Gout: uric acid treatment can start during the attack, with colchicine cover. The old app said to wait. A 24-hour urine test is no longer routine.",
  "Rheumatoid factor negative but anti-CCP positive is seropositive arthritis. The old app called it seronegative.",
  "HLA-B27 is fairly specific. What is low is the chance of disease when it is positive and nothing else fits.",
  "Giant cell arteritis: steroids are no longer the only drug. Tocilizumab and, since 2025, upadacitinib let people come off them.",
  "Juvenile arthritis: the May 2026 US guideline puts methotrexate or a biologic first in many joints, not an anti-inflammatory drug alone.",
  "Lupus nephritis: three drugs from the start. Obinutuzumab joined them in 2025, and in December 2026 it was approved for lupus beyond the kidney.",
  "Avacopan for ANCA vasculitis: the main trial paper was retracted in June 2026, and the FDA has proposed to withdraw approval. No final decision by mid-December.",
  "Kawasaki disease: two large 2026 trials found that a steroid for every child does not protect the coronary arteries.",
  "JAK inhibitors: in the US only after a TNF blocker, with boxed warnings. The old app listed them as a plain alternative.",
  "Axial spondyloarthritis: daily anti-inflammatory tablets treat symptoms. They did not slow bone growth in the trial that tested it.",
  "Osteoarthritis: a new US guideline came out in September 2026.",
  "Sjogren disease has its first targeted drug (ianalumab, December 2026, severe disease in adults). The effect is small. Dermatomyositis has brepocitinib (August 2026).",
];

export default function Home() {
  const p = useProgress();
  const ms = TOPICS.map((t) => ({ t, v: topicMastery(t.id, p) }));
  const overall = ms.reduce((a, m) => a + m.v, 0) / ms.length;
  const right = Object.entries(p.answers).filter(([, v]) => v).length;
  const next = ms.find((m) => m.v < 0.7)?.t ?? TOPICS[0];

  return (
    <div className="space-y-6">
      <Card className="relative overflow-hidden p-5 sm:p-7">
        <div className="absolute -right-12 -top-12 h-52 w-52 rounded-full bg-primary/10" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="min-w-0 flex-1">
            <h1 className="text-3xl font-bold tracking-tight">Rheum Master</h1>
            <p className="mt-2 max-w-xl text-muted-foreground">Rheumatology for children and adults. Start with a painful joint, then the five great groups: rheumatoid arthritis, spondyloarthritis, lupus, vasculitis, and crystals. Then childhood disease, rarer disease, wear and pain, and the drugs. Count joints, read films, turn crystals under polarized light, then see patients in the clinic with no name on the chart. Every fact links to its source.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link to={`/learn/${next.id}`} className="inline-flex items-center gap-1 rounded-xl bg-primary px-4 py-2 font-medium text-primary-foreground">{overall > 0 ? 'Continue' : 'Start'}: {next.name} <ArrowRight className="h-4 w-4" /></Link>
              <Link to="/clinic" className="inline-flex items-center gap-1 rounded-xl border px-4 py-2 font-medium">See a patient</Link>
              <Link to="/practice" className="inline-flex items-center gap-1 rounded-xl border px-4 py-2 font-medium">Quiz me</Link>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Ring value={overall} size={96} stroke={9} label={`Mastery ${Math.round(overall * 100)}%`} />
            <div className="text-sm text-muted-foreground"><div className="font-semibold text-foreground">Mastery</div>{right}/{QUESTIONS.length} questions<br />{Object.values(p.cases).filter(Boolean).length}/{CASES.length} cases</div>
          </div>
        </div>
      </Card>

      {PARTS.map((part) => (
        <section key={part.name} className="space-y-3">
          <div><h2 className="text-xl font-bold">{part.name}</h2><p className="text-sm text-muted-foreground">{part.blurb}</p></div>
          <div className="grid gap-4 md:grid-cols-2">
            {part.pillars.map((pid) => {
              const pl = PILLARS[pid];
              return (
                <Card key={pid} className="min-w-0 p-4">
                  <div className="mb-3 sm:flex sm:items-baseline sm:justify-between sm:gap-4">
                    <h3 className="shrink-0 font-semibold" style={{ color: `hsl(${pl.hue} 60% 42%)` }}>{pl.name}</h3>
                    <span className="block text-xs text-muted-foreground sm:text-right">{pl.blurb}</span>
                  </div>
                  <div className="grid grid-cols-1 gap-1">
                    {ms.filter((m) => m.t.pillar === pid).map(({ t, v }) => (
                      <Link key={t.id} to={`/learn/${t.id}`} className="flex min-w-0 items-center gap-3 rounded-xl p-1.5 hover:bg-muted">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl" style={{ background: `hsl(${t.hue} 70% 50% / .15)` }}><TopicIcon name={t.icon} className="h-5 w-5" style={{ color: `hsl(${t.hue} 65% 40%)` }} /></span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-medium">{t.name}</span>
                          <span className="block truncate text-xs text-muted-foreground">{t.oneLiner}</span>
                        </span>
                        <Ring value={v} size={34} stroke={4} color={`hsl(${t.hue} 65% 45%)`} label={`${t.name} ${Math.round(v * 100)}%`} />
                      </Link>
                    ))}
                    {NOTES.filter((n) => n.pillar === pid).map((n) => (
                      <Link key={n.id} to={`/learn/${n.id}`} className="flex min-w-0 items-center gap-3 rounded-xl p-1.5 hover:bg-muted">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl" style={{ background: `hsl(${n.hue} 70% 50% / .15)` }}><TopicIcon name={n.icon} className="h-5 w-5" style={{ color: `hsl(${n.hue} 65% 40%)` }} /></span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-medium">{n.name}</span>
                          <span className="block truncate text-xs text-muted-foreground">{n.blurb}</span>
                        </span>
                      </Link>
                    ))}
                  </div>
                </Card>
              );
            })}
          </div>
        </section>
      ))}

      <Card className="p-4">
        <h2 className="mb-3 font-semibold">What changed lately</h2>
        <ul className="grid gap-2 text-sm md:grid-cols-2">{CHANGED.map((c) => <li key={c} className="flex gap-2"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />{c}</li>)}</ul>
        <Link to="/sources" className="mt-3 inline-flex items-center gap-1 text-sm text-primary">Sources and what was checked <ArrowRight className="h-3 w-3" /></Link>
      </Card>
    </div>
  );
}
