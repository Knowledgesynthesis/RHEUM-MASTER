import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ACT, ACTIONS, DISEASES, DX, type Action } from '@/clinic/data';
import { best, gain, marksFor, odds, patient, steps, type Patient, type Who } from '@/clinic/engine';
import { Card } from '@/components/ui/Card';
import { Segmented, Toggle, Verdict } from '@/components/ui/Controls';
import { JointKey, JointMap } from '@/components/joint/JointMap';
import { HandFilm, type HandState } from '@/components/joint/HandFilm';
import { CrystalField } from '@/components/joint/CrystalField';
import { Hep2, type AnaPattern } from '@/components/joint/Hep2';
import { useProgress } from '@/store/progress';
import { cn } from '@/lib/utils';

const GROUP: { id: Action['group']; name: string; hue: number }[] = [
  { id: 'ask', name: 'Ask', hue: 204 }, { id: 'look', name: 'Examine', hue: 142 }, { id: 'needle', name: 'Needle', hue: 5 }, { id: 'lab', name: 'Blood and urine', hue: 262 }, { id: 'picture', name: 'Pictures', hue: 28 },
];
const PAR = 12;
const FILM: Record<string, HandState> = {
  erode: { mcp2: { erosion: 0.8, narrow: 0.6 }, mcp3: { erosion: 0.6, narrow: 0.5 }, mcp5: { erosion: 0.5 }, wrist: { erosion: 0.6, narrow: 0.5 }, pip3: { erosion: 0.4 } },
  spur: { dip2: { spur: 0.9, narrow: 0.8 }, dip3: { spur: 0.8, narrow: 0.8, bend: 8 }, dip5: { spur: 0.6, narrow: 0.6 }, pip3: { spur: 0.7, narrow: 0.6 } },
  psa: { dip2: { erosion: 0.7, fluff: 0.9 }, dip3: { erosion: 0.5, fluff: 0.8 }, pip4: { fused: true } },
  calc: { wrist: { calc: 1 }, mcp2: { calc: 0.5, narrow: 0.3 } },
};
const ANA_OF: Record<string, AnaPattern> = { sle: 'homogeneous', ssc: 'centromere', sjo: 'fine', myo: 'cytoplasmic' };
const pc = (p: number) => (p >= 0.995 ? 'over 99%' : p < 0.005 ? 'under 1%' : `${Math.round(p * 100)}%`);

function Bars({ list, truth }: { list: { id: string; p: number }[]; truth?: string }) {
  return (
    <ul className="space-y-1.5" aria-label="Odds of each disease">
      {list.map((o) => (
        <li key={o.id} className="text-sm">
          <span className="flex justify-between gap-2"><span className={cn('min-w-0', o.id === truth && 'font-semibold')}>{DX[o.id].name}</span><span className="tabular-nums">{pc(o.p)}</span></span>
          <span className="block h-2 rounded-full bg-muted"><span className="block h-2 rounded-full" style={{ width: `${Math.max(1, o.p * 100)}%`, background: o.id === truth ? 'hsl(150 60% 42%)' : 'hsl(var(--primary))' }} /></span>
        </li>
      ))}
    </ul>
  );
}

/** What a result looks like, where there is something to see. */
function Picture({ id, p }: { id: string; p: Patient }) {
  const out = ACT[id].out[p.answers[id]].id;
  if (id === 'joints') return <div><JointMap marks={marksFor(out, p.seed, p.dx)} entheses={out === 'legs'} title="What your hands found" className="max-w-[320px]" /><JointKey stiff={out === 'girdle'} /></div>;
  if (id === 'fluid' && out !== 'none') return <CrystalField kind={out === 'msu' ? 'msu' : out === 'cpp' ? 'cpp' : 'none'} seed={p.seed} n={8} cells={out === 'cool' ? 1 : out === 'pus' ? 26 : 12} title="Joint fluid under polarized light" className="max-w-[200px]" />;
  if (id === 'film' && FILM[out]) return <HandFilm state={FILM[out]} thin={out === 'erode' ? 0.7 : 0} title="Hand film" className="max-w-[190px]" />;
  if (id === 'ana' && out === 'high') return <Hep2 pattern={ANA_OF[p.dx] ?? 'fine'} seed={p.seed} title="ANA under the microscope" className="max-w-[180px]" />;
  return null;
}

interface Turn { id: string; before: number; after: number; bits: number; better?: { name: string; bits: number } }

function Visit({ p, who, onNext }: { p: Patient; who: Who; onNext: () => void }) {
  const saw = useProgress((s) => s.sawPatient);
  const [turns, setTurns] = useState<Turn[]>([]); const [show, setShow] = useState(false); const [hint, setHint] = useState(false);
  const [naming, setNaming] = useState(false); const [guess, setGuess] = useState<string | null>(null); const [step, setStep] = useState<string | null>(null);
  const known = useMemo(() => Object.fromEntries(turns.map((t) => [t.id, p.answers[t.id]])), [turns, p]);
  const now = useMemo(() => odds(p.age, p.female, known), [known, p]);
  const d = DX[p.dx]; const opts = useMemo(() => steps(p), [p]); const cost = turns.reduce((s, t) => s + ACT[t.id].cost, 0);
  const pool = DISEASES.filter((x) => (p.age >= 18 ? x.adult : x.child)).sort((x, y) => x.name.localeCompare(y.name));
  const ask = (a: Action) => {
    if (known[a.id] !== undefined || guess) return; const b = best(now, known, 1)[0]; const mine = gain(now, a); const next = odds(p.age, p.female, { ...known, [a.id]: p.answers[a.id] }); const at = (l: { id: string; p: number }[]) => l.find((x) => x.id === p.dx)?.p ?? 0;
    setTurns([...turns, { id: a.id, before: at(now), after: at(next), bits: mine, better: b && b.a.id !== a.id && b.bits > mine + 0.25 ? { name: b.a.name, bits: b.bits } : undefined }]); setHint(false);
  };
  const name = (id: string) => { if (guess) return; setGuess(id); saw(p.dx, id === p.dx); };
  const top = best(now, known, 1)[0]; const last = turns[turns.length - 1];
  const years = p.age < 2 ? `${Math.round(p.age * 12)} months old` : `${p.age} years old`;
  return (
    <div className="grid gap-4 lg:grid-cols-[1.1fr_1fr]">
      <div className="min-w-0 space-y-4">
        <Card className="p-4">
          <div className="text-sm text-muted-foreground">{p.sex[0].toUpperCase() + p.sex.slice(1)}, {years}</div>
          <p className="mt-1 text-lg font-medium">“{p.say}”</p>
          {last && !guess && <div className="mt-3 rounded-xl bg-muted/60 p-3" aria-live="polite"><div className="text-xs text-muted-foreground">{ACT[last.id].name}</div><p className="text-sm">{p.lines[last.id]}</p><div className="mt-2"><Picture id={last.id} p={p} /></div></div>}
          {turns.length > 1 && !guess && <ul className="mt-3 space-y-1 text-sm">{turns.slice(0, -1).reverse().map((t) => <li key={t.id}><span className="text-muted-foreground">{ACT[t.id].name}</span> {p.lines[t.id]}</li>)}</ul>}
          {!turns.length && <p className="mt-3 text-sm text-muted-foreground">Ask, examine, then test. A question costs 1, a needle or an MRI 4. Most of these people can be named with {PAR} points or fewer.</p>}
        </Card>
        {!guess && (
          <Card className="space-y-3 p-4">
            <Toggle label="Show the odds as I go" on={show} onChange={setShow} hint="Worked out from age, sex and every answer so far" />
            {show && <Bars list={now.slice(0, 6)} />}
            {hint && top && <Verdict tone="info" title={`Try: ${top.a.name}`}>Of everything left it splits the possibilities best for its cost.</Verdict>}
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => setHint(true)} className="rounded-xl border px-3 py-2 text-sm font-medium hover:bg-muted">What would help most?</button>
              <button type="button" onClick={() => setNaming(!naming)} className="rounded-xl bg-primary px-3 py-2 text-sm font-medium text-primary-foreground">{naming ? 'Keep looking' : 'I can name it'}</button>
            </div>
            {naming && <div className="flex flex-wrap gap-1.5" role="group" aria-label="Name the disease">{pool.map((x) => <button key={x.id} type="button" onClick={() => name(x.id)} className="rounded-lg border px-2 py-1 text-left text-sm hover:bg-muted">{x.name}</button>)}</div>}
          </Card>
        )}
        {guess && !step && (
          <Card className="space-y-3 p-4">
            <Verdict tone={guess === p.dx ? 'ok' : 'warn'} title={guess === p.dx ? `Right: ${d.name}` : `It is ${d.name}, not ${DX[guess].name}`}>{d.why}</Verdict>
            <h2 className="font-semibold">What comes first?</h2>
            <div className="grid gap-2">{opts.map((o) => <button key={o.id} type="button" onClick={() => setStep(o.id)} className="rounded-xl border px-3 py-2 text-left text-sm hover:bg-muted">{o.step}</button>)}</div>
          </Card>
        )}
        {guess && step && (
          <Card className="space-y-4 p-4">
            <Verdict tone={step === p.dx ? 'ok' : 'stop'} title={step === p.dx ? 'The right first step' : 'The first step is another one'}>{step !== p.dx && <span className="block">That is for {DX[step].name}. Here: {d.step}.</span>}{d.urgent === 'now' ? 'This cannot wait: act within the hour.' : d.urgent === 'today' ? 'Act today.' : d.urgent === 'soon' ? 'Within days.' : 'This can be planned in the clinic.'} Read on: <Link to={`/learn/${d.topic}`} className="font-medium underline">{d.name}</Link>.</Verdict>
            <div><h2 className="mb-2 font-semibold">How your answers moved the odds of {d.name}</h2>
              {turns.length ? <ol className="space-y-2 text-sm">{turns.map((t, i) => <li key={t.id} className="rounded-xl bg-muted/60 p-2.5"><div className="flex flex-wrap justify-between gap-x-3"><span className="font-medium">{i + 1}. {ACT[t.id].name}</span><span className="tabular-nums">{pc(t.before)} to {pc(t.after)}</span></div><div className="text-muted-foreground">{p.lines[t.id]}</div>{t.better && <div className="mt-1 text-xs text-muted-foreground">At this point “{t.better.name}” would have told you more.</div>}</li>)}</ol> : <p className="text-sm text-muted-foreground">You named it without a question. Before any answer its odds were {pc(now.find((o) => o.id === p.dx)?.p ?? 0)}.</p>}
            </div>
            <div><h2 className="mb-2 font-semibold">Where the evidence stood at the end</h2><Bars list={now.slice(0, 5)} truth={p.dx} /></div>
            <p className="text-sm">{cost <= PAR ? `You spent ${cost} points.` : `You spent ${cost} points. ${PAR} usually do.`} {(now[0].p < 0.6) && 'The evidence had not settled yet: one or two more questions would have been worth it.'}</p>
            <button type="button" onClick={onNext} className="rounded-xl bg-primary px-4 py-2 font-medium text-primary-foreground">Next patient</button>
          </Card>
        )}
      </div>
      {!guess && (
        <Card className="h-fit min-w-0 space-y-4 p-4">
          <div className="flex items-baseline justify-between gap-3 text-sm"><span className="font-semibold">Points spent</span><span className={cn('text-lg font-bold tabular-nums', cost > PAR && 'text-amber-600 dark:text-amber-400')}>{cost}</span></div>
          {GROUP.map((g) => (
            <section key={g.id}>
              <h2 className="mb-1.5 text-sm font-semibold" style={{ color: `hsl(${g.hue} 60% 45%)` }}>{g.name}</h2>
              <div className="flex flex-wrap gap-1.5">
                {ACTIONS.filter((a) => a.group === g.id).map((a) => { const done = known[a.id] !== undefined; return <button key={a.id} type="button" disabled={done} onClick={() => ask(a)} className={cn('rounded-lg border px-2 py-1.5 text-left text-sm', done ? 'opacity-45' : 'hover:bg-muted')}>{a.name}<span className="ml-1.5 text-xs text-muted-foreground">{a.cost}</span></button>; })}
              </div>
            </section>
          ))}
        </Card>
      )}
      {guess && <Card className="h-fit min-w-0 space-y-3 p-4"><h2 className="font-semibold">What you did not see</h2><ul className="space-y-1.5 text-sm">{ACTIONS.filter((a) => known[a.id] === undefined && p.answers[a.id] !== a.base.indexOf(Math.max(...a.base))).map((a) => <li key={a.id}><span className="text-muted-foreground">{a.name}</span> {p.lines[a.id]}</li>)}</ul>{known.joints === undefined && <Picture id="joints" p={p} />}<p className="text-xs text-muted-foreground">{who === 'child' ? 'Children only.' : who === 'adult' ? 'Adults only.' : 'All ages.'} Patient {p.seed}.</p></Card>}
    </div>
  );
}

export default function Clinic() {
  const [who, setWho] = useState<Who>('any'); const [seed, setSeed] = useState(() => 1 + Math.floor((typeof performance !== 'undefined' ? performance.now() : 7) * 1000) % 90000);
  const log = useProgress((s) => s.clinic) ?? {}; const seen = Object.values(log).reduce((s, x) => s + x[0], 0), right = Object.values(log).reduce((s, x) => s + x[1], 0), kinds = Object.values(log).filter((x) => x[1] > 0).length;
  const p = useMemo(() => patient(seed, who), [seed, who]);
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">The clinic</h1>
        <p className="mt-1 max-w-3xl text-muted-foreground">Endless patients with no name on the chart: {DISEASES.length} diseases, children and adults. Every answer moves the odds, and the end shows which question did the work. The patients are generated. The chances behind them are teaching values rounded from the sources on each topic page, not measured rates.</p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <div className="w-full max-w-xs"><Segmented value={who} options={[{ v: 'any', l: 'All ages' }, { v: 'adult', l: 'Adults' }, { v: 'child', l: 'Children' }]} onChange={setWho} /></div>
        <span className="text-sm text-muted-foreground">{seen ? `${right} of ${seen} named right, ${kinds} of ${DISEASES.length} diseases found` : 'No patients seen yet'}</span>
        <button type="button" onClick={() => setSeed((s) => (s * 7919 + 13) % 99991)} className="rounded-lg border px-2.5 py-1.5 text-sm hover:bg-muted">Skip</button>
      </div>
      <Visit key={`${who}-${seed}`} p={p} who={who} onNext={() => setSeed((s) => (s * 7919 + 13) % 99991)} />
    </div>
  );
}
