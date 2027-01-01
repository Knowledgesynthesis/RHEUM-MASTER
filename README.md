# Rheum Master

Rheumatology for children and adults, for residents, students, nurses, and internal medicine, pediatric, family and emergency physicians. Criteria, thresholds, doses and trial results were checked in December 2026 and January 2027 against the guideline, label or paper they come from, and every fact on the site links to its source.

Live: https://rheum-master.vercel.app

## What is in it

66 topics in 10 groups, 255 interactive tools, 460 board-style questions, 132 branching cases, 655 flashcards, over 1,000 sources, and a clinic of generated patients.

- **Reading a painful joint**: patterns, the hands-on exam, joint fluid, the hot joint, blood tests, antibodies, pictures.
- **The five great groups**: rheumatoid arthritis, spondyloarthritis, lupus and clotting antibodies, vasculitis, gout and other crystals.
- **Children, rarer disease, wear and drugs**: juvenile arthritis, limp, periodic fevers, rheumatic fever, connective tissue disease, sarcoid and mimics, osteoarthritis, fibromyalgia, bone loss, drug safety, pregnancy, surgery, emergencies.

**The clinic** (`/clinic`): endless patients with one of 29 diseases and no name on the chart. Ask, examine, test, name the disease, choose the first step. The end shows how each answer moved the odds and which question would have told you more.

Joint maps, hand films, crystals under polarized light, antibody slides, artery maps and all curves are generated in the browser.

## Running it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type check, content check, then build
```

`npm run check` runs the content check on its own: every fact, question and case carries a known source, no answer index is out of range, every tool is placed on a topic, every formula reproduces its hand-worked value, and in the clinic a careful player names at least 85 in 100 patients. The build fails if any of that is wrong.

## How the content is organized

```
src/content/domains/*.ts     facts, questions, flashcards, cases and sources, by subject
src/components/tools/*.tsx   the interactive tools, keyed by the ids topics refer to
src/components/joint/*.tsx   joint map, hand film, crystals, antibody slide, arteries
src/components/care/*.tsx    trend charts, timeline, crowd, growth charts
src/lib/clinical/*.ts        the pure functions behind the tools, each with self-tests
src/clinic/*.ts              the clinic: what each disease tends to show, and the odds engine
scripts/check-content.ts     the check run before every build
```

Progress is kept in the browser only. The site works offline after the first visit.

## What is not here

Items that could not be confirmed in full primary text are listed on the Sources page, with what the site leaves out and why.
