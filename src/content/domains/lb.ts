import type { CaseFile, CaseStep, Domain, Fact, Flashcard, Question, Source, Topic } from '../types';

// Lupus in depth: the kidney, clotting antibodies, children and newborns.
const S = (id: string, label: string, year: number, url: string, note?: string): Source => ({ id: `lb-${id}`, label, year, url, ...(note ? { note } : {}) });
const F = (title: string, body: string, src: string[], extra: Pick<Fact, 'varies' | 'updated'> = {}): Fact => ({ title, body, src: src.map((s) => `lb-${s}`), ...extra });
const Q = (topic: string, n: number, stem: string, choices: string[], answer: number, why: string, src: string[]): Question => ({ id: `${topic}-${n}`, topic, stem, choices, answer, why, src: src.map((s) => `lb-${s}`) });
const C = (topic: string, cards: [string, string][]): Flashcard[] => cards.map(([front, back], i) => ({ id: `fc-${topic}-${i + 1}`, topic, front, back }));
type D = [string, string, ('high' | 'low')?];
/** A case step. The first letter of a choice marks it: "+" correct, "-" not. */
const step = (prompt: string, rows: D[], choices: [string, string][]): CaseStep => ({
  prompt, ...(rows.length ? { data: rows.map(([label, value, flag]) => ({ label, value, ...(flag ? { flag } : {}) })) } : {}),
  choices: choices.map(([t, feedback]) => ({ text: t.slice(1), feedback, ...(t[0] === '+' ? { correct: true } : {}) })),
});
const K = (topic: string, n: number, title: string, setting: string, steps: CaseStep[], takeaway: string, src: string[]): CaseFile => ({ id: `case-${topic}-${n}`, topic, title, setting, steps, takeaway, src: src.map((s) => `lb-${s}`) });

const ACR24 = 'https://assets.contentstack.io/v3/assets/bltee37abb6b278ab2c/bltdeb3e67a69a4528a/lupus-guideline-lupus-nephritis-2024.pdf';
const sources: Source[] = [
  S('acr24', '2024 American College of Rheumatology guideline for the screening, treatment and management of lupus nephritis', 2024, ACR24),
  S('eular25', 'Fanouriakis A and others. EULAR recommendations for systemic lupus erythematosus with kidney involvement: 2025 update. Ann Rheum Dis 2026', 2026, 'https://scholarlypublications.universiteitleiden.nl/access/item%3A4298939/view'),
  S('kdigo', 'KDIGO 2024 clinical practice guideline for the management of lupus nephritis', 2024, 'https://kdigo.org/wp-content/uploads/2024/01/KDIGO_2024_Lupus_Nephritis_Guideline.pdf'),
  S('bliss', 'Furie R and others. Two-year trial of belimumab in lupus nephritis (BLISS-LN). N Engl J Med 2020', 2020, 'https://doi.org/10.1056/NEJMoa2001180', 'abstract only'),
  S('aurora', 'Rovin BH and others. Voclosporin versus placebo for lupus nephritis (AURORA 1). Lancet 2021', 2021, 'https://doi.org/10.1016/S0140-6736(21)00578-X', 'abstract only'),
  S('regency', 'Efficacy and safety of obinutuzumab in active lupus nephritis (REGENCY). N Engl J Med 2025', 2025, 'https://doi.org/10.1056/NEJMoa2410965', 'abstract only'),
  S('obilabel', 'Gazyva (obinutuzumab) prescribing information, 2026. FDA', 2026, 'https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/125486s042lbl.pdf'),
  S('obisle', 'Obinutuzumab receives FDA approval for systemic lupus erythematosus. HCPLive, December 4, 2026', 2026, 'https://www.hcplive.com/view/obinutuzumab-receives-fda-approval-for-systemic-lupus-erythematosus', 'news report'),
  S('voclabel', 'Lupkynis (voclosporin) prescribing information, 2026. FDA', 2026, 'https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/213716Orig1s011lbl.pdf'),
  S('bellabel', 'Benlysta (belimumab) prescribing information, 2026. FDA', 2026, 'https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/125370s090lbl.pdf'),
  S('elnt', 'Houssiau FA and others. Low-dose versus high-dose intravenous cyclophosphamide (Euro-Lupus Nephritis Trial). Arthritis Rheum 2002', 2002, 'https://doi.org/10.1002/art.10461', 'abstract only'),
  S('alms', 'Appel GB and others. Mycophenolate mofetil versus cyclophosphamide for induction of lupus nephritis (ALMS). J Am Soc Nephrol 2009', 2009, 'https://doi.org/10.1681/ASN.2008101028', 'abstract only'),
  S('almsm', 'Dooley MA and others. Mycophenolate versus azathioprine as maintenance therapy for lupus nephritis. N Engl J Med 2011', 2011, 'https://doi.org/10.1056/NEJMoa1014460', 'abstract only'),
  S('win', 'Weaning of maintenance immunosuppressive therapy in lupus nephritis (WIN-Lupus). Ann Rheum Dis 2022', 2022, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9484365'),
  S('padua', 'Gasparotto M and others. Lupus nephritis: clinical presentations and outcomes in the 21st century. Rheumatology 2020', 2020, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7751166', 'review'),
  S('isn18', 'Bajema IM and others. Revision of the ISN/RPS classification for lupus nephritis. Kidney Int 2018', 2018, 'https://doi.org/10.1016/j.kint.2017.11.023', 'abstract only; class table read in a 2020 review'),
  S('esrd', 'Tektonidou MG and others. Risk of end-stage renal disease in patients with lupus nephritis, 1971 to 2015. Arthritis Rheumatol 2016', 2016, 'https://doi.org/10.1002/art.39594', 'abstract only'),
  S('uprot', 'Proteinuria in children: evaluation and differential diagnosis. Am Fam Physician 2017', 2017, 'https://www.aafp.org/pubs/afp/issues/2017/0215/p248.html', 'review'),
  S('mmfpreg', 'Mycophenolate REMS: questions and answers. FDA', 2021, 'https://www.fda.gov/drugs/drugsafety/postmarketdrugsafetyinformationforpatientsandproviders/ucm318880.htm'),
  S('repro', 'Sammaritano LR and others. 2020 ACR guideline for the management of reproductive health in rheumatic diseases. Arthritis Rheumatol 2020', 2020, 'https://deepblue.lib.umich.edu/bitstream/handle/2027.42/154675/art41191.pdf?sequence=1'),
  S('share', 'Groot N and others. European recommendations for childhood lupus nephritis: the SHARE initiative. Ann Rheum Dis 2017', 2017, 'https://assets.nvk.nl/p/491522/None/SHARE%20guideline%20lupus%20nefritis.pdf'),
  S('carra', 'Mina R and others. Consensus treatment plans for induction therapy of newly diagnosed proliferative lupus nephritis in juvenile lupus. Arthritis Care Res 2012', 2012, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3457803'),
  S('silent', 'New insights on childhood lupus nephritis. Int J Nephrol Renovasc Dis 2025', 2025, 'https://www.dovepress.com/new-insights-on-childhood-lupus-nephritis-peer-reviewed-fulltext-article-IJNRD', 'review'),
  S('aps23', 'Barbhaiya M and others. 2023 ACR/EULAR antiphospholipid syndrome classification criteria. Ann Rheum Dis 2023', 2023, 'https://iris.unibs.it/bitstream/11379/602786/2/2023_Barbhaiya%20M_APS%20criteria_ARD.pdf'),
  S('eular19', 'Tektonidou MG and others. EULAR recommendations for the management of the antiphospholipid syndrome in adults. Ann Rheum Dis 2019', 2019, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11034817'),
  S('lab', 'Devreese KMJ, Zuily S, Meroni PL. Role of antiphospholipid antibodies in the diagnosis of antiphospholipid syndrome. J Transl Autoimmun 2021', 2021, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8592860', 'review by an author of the ISTH guidance'),
  S('aha', 'Platton S and others. Diagnosis and laboratory monitoring of acquired hemophilia A. Hematology ASH Educ Program 2023', 2023, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10727114', 'review'),
  S('mix', 'Matsuda M and others. Performance characteristics of 5 numerical indexes in mixing test interpretation. Res Pract Thromb Haemost 2023', 2023, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9986643'),
  S('pengo11', 'Pengo V and others. First thromboembolic event in asymptomatic carriers of high-risk antiphospholipid antibody profile. Blood 2011', 2011, 'https://doi.org/10.1182/blood-2011-03-340232', 'abstract only'),
  S('pengo10', 'Pengo V and others. Clinical course of high-risk patients diagnosed with antiphospholipid syndrome. J Thromb Haemost 2010', 2010, 'https://doi.org/10.1111/j.1538-7836.2009.03674.x', 'abstract only'),
  S('asa15', 'Arnaud L and others. Patient-level analysis of five cohorts: aspirin for primary prevention of thrombosis with antiphospholipid antibodies. Autoimmun Rev 2015', 2015, 'https://doi.org/10.1016/j.autrev.2014.10.019', 'abstract only'),
  S('asa14', 'Arnaud L and others. Aspirin for the primary prevention of thrombosis in patients with antiphospholipid antibodies: meta-analysis. Autoimmun Rev 2014', 2014, 'https://doi.org/10.1016/j.autrev.2013.10.014', 'abstract only'),
  S('traps', 'Pengo V and others. Rivaroxaban vs warfarin in high-risk patients with antiphospholipid syndrome (TRAPS). Blood 2018', 2018, 'https://doi.org/10.1182/blood-2018-04-848333', 'abstract only'),
  S('doac', 'Khairani CD and others. Direct oral anticoagulants vs vitamin K antagonists in antiphospholipid syndromes: meta-analysis. J Am Coll Cardiol 2023', 2023, 'https://doi.org/10.1016/j.jacc.2022.10.008', 'abstract only'),
  S('doaclab', 'Xarelto (rivaroxaban) prescribing information, 2026. FDA', 2026, 'https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/022406s045lbl.pdf'),
  S('inr03', 'Crowther MA and others. Two intensities of warfarin for the prevention of recurrent thrombosis in antiphospholipid antibody syndrome. N Engl J Med 2003', 2003, 'https://doi.org/10.1056/NEJMoa035241', 'abstract only'),
  S('caps', 'Rodríguez-Pintó I and others. Triple therapy and mortality of catastrophic antiphospholipid syndrome. Rheumatology 2018', 2018, 'https://doi.org/10.1093/rheumatology/key082', 'abstract only'),
  S('capsrev', 'Jacobs L and others. Diagnosis and management of catastrophic antiphospholipid syndrome. Antibodies 2024', 2024, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10967298', 'review'),
  S('impact', 'Branch DW and others. Certolizumab pegol to prevent adverse pregnancy outcomes in antiphospholipid syndrome (IMPACT). Ann Rheum Dis 2025', 2025, 'https://doi.org/10.1016/j.ard.2025.02.012', 'abstract only'),
  S('pedaps', 'Avcin T and others. Pediatric antiphospholipid syndrome: 121 patients in an international registry. Pediatrics 2008', 2008, 'https://doi.org/10.1542/peds.2008-1209', 'abstract only'),
  S('pedaps2', 'Torres-Jimenez AR and others. Primary antiphospholipid syndrome in pediatrics: beyond thrombosis. Pediatr Rheumatol 2022', 2022, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8842521'),
  S('kidla', 'Kallanagowdar C and others. Prevalence and resolution of lupus anticoagulant in children. Ochsner J 2016', 2016, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4896663', 'abstract only'),
  S('shareaps', 'Groot N and others. European recommendations for paediatric antiphospholipid syndrome: the SHARE initiative. Ann Rheum Dis 2017', 2017, 'https://discovery.ucl.ac.uk/10049138/1/Groot_European_evidence-based_recommendations_paediatric_antiphospholipid.pdf'),
  S('oni', 'Oni L and others. Kidney outcomes for children with lupus nephritis. Pediatr Nephrol 2020', 2020, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8084759', 'review'),
  S('meta', 'Differences between childhood-onset and adult-onset systemic lupus erythematosus: systematic review and meta-analysis', 2017, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5604682'),
  S('sharesle', 'Groot N and others. European recommendations for childhood-onset systemic lupus erythematosus: the SHARE initiative. Ann Rheum Dis 2017', 2017, 'https://discovery.ucl.ac.uk/id/eprint/10049136/1/Groot_European_evidence-based_recommendations_lupus_erythematosus.pdf'),
  S('csle', 'Rodriguez-Smith J, Brunner HI. Update on the treatment and outcome of systemic lupus erythematosus in children. Curr Opin Rheumatol 2019', 2019, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12450296', 'review'),
  S('mono', 'Alperin JM and others. Monogenic lupus: a developing paradigm of disease. Front Immunol 2018', 2018, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6232876', 'review'),
  S('rash', 'Neiman AR and others. Cutaneous manifestations of neonatal lupus without heart block: a national registry. J Pediatr 2000', 2000, 'https://doi.org/10.1067/mpd.2000.109108', 'abstract only'),
  S('lee', 'Lee LA. Neonatal lupus: clinical features and management. Paediatr Drugs 2004', 2004, 'https://doi.org/10.2165/00148581-200406020-00001', 'abstract only'),
  S('nlstat', 'Neonatal lupus erythematosus. StatPearls', 2025, 'https://www.statpearls.com/point-of-care/25669', 'review'),
  S('patch', 'Izmirly P and others. Hydroxychloroquine to prevent recurrent congenital heart block (PATCH). J Am Coll Cardiol 2020', 2020, 'https://doi.org/10.1016/j.jacc.2020.05.045', 'abstract only'),
  S('bloq', 'Buyon JP and others. High titer autoantibodies and fetal home monitoring in anti-SSA/Ro pregnancies (STOP BLOQ). Arthritis Rheumatol 2024', 2024, 'https://doi.org/10.1002/art.42733', 'abstract only'),
  S('cardiacnl', 'Izmirly PM and others. Mortality and morbidity in a registry of anti-SSA/Ro-associated cardiac neonatal lupus. Circulation 2011', 2011, 'https://doi.org/10.1161/CIRCULATIONAHA.111.033894', 'abstract only'),
  S('window', 'Makadia and others. When congenital heart block is diagnosed in anti-Ro pregnancies. AJP Rep 2023', 2023, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10166639', 'review'),
  S('roqa', 'Anti-Ro in pregnancy: screening, prevention and treatment of congenital heart block (review with expert interview, PMC6099126)', 2018, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6099126', 'review'),
];

const tLN: Topic = {
  id: 'lupus-nephritis', name: 'The kidney in lupus', short: 'Nephritis', pillar: 'lupus', hue: 200, icon: 'Droplets',
  oneLiner: 'Immune complexes lodge in the filter. No pain warns you: a cup of urine does, and a biopsy names the class.',
  bigIdeas: [
    'Test urine for protein every 6 to 12 months, and with every flare. Kidney lupus is silent until late.',
    'Over 0.5 g of protein per gram of creatinine, or an unexplained fall in kidney function: ask for a biopsy.',
    'Where the deposits sit decides the picture. Inside the capillary wall: inflammation. Outside it: leak.',
    'Classes III and IV start with three drugs in 2026: steroid, mycophenolate and one partner.',
    'Check the road: protein down 25% at 3 months, 50% at 6 months, under 0.7 g/g by 12 months.',
    'After a full response, treat for years. Stopping early brings the disease back in some.',
  ],
  tools: ['spot-urine', 'glomerulus-class', 'ln-regimen', 'upcr-road'],
  facts: [
    F('The words', '- Lupus nephritis: kidney inflammation from immune complexes of lupus.\n- Glomerulus: one of the filters, a tuft of capillaries.\n- Mesangium: the stalk between the capillaries.\n- Subendothelial: deposits on the blood side of the wall. Subepithelial: on the urine side.\n- Podocyte: the cell with feet that closes the wall on the urine side.\n- Crescent: cells filling the space around the tuft.\n- Wire loop: a capillary wall thick with deposits.\n- UPCR: urine protein divided by urine creatinine, in g/g; close to grams of protein a day in an adult.\n- MPAA: mycophenolate drugs. CNI: calcineurin inhibitors (tacrolimus, voclosporin).', ['padua', 'acr24']),
    F('How it happens', 'Antibodies against nuclear material meet their target in the filter. Complexes under the inner lining touch the blood: complement and white cells arrive, capillaries clog, function falls. Complexes on the urine side are hidden from white cells: podocytes lose their feet and protein leaks, often without inflammation. Both can happen at once.', ['padua']),
    F('Who gets it', 'About 40% of adults with lupus, mostly within 5 years of diagnosis. In children 50 to 82%. The class at biopsy: IV in about half, III in a quarter, V in a fifth.', ['padua', 'oni']),
    F('Find it early', 'UPCR every 6 to 12 months in quiet lupus, and at once when lupus flares elsewhere. With known nephritis: every 3 months until complete response, then every 3 to 6. At each visit also creatinine, pressure, urine sediment, C3, C4 and dsDNA. Red cell casts mean the filter bleeds. White cells need a culture first.', ['acr24']),
    F('Measure it right', 'UPCR = protein (mg/dL) divided by creatinine (mg/dL), from one cup. First-morning urine takes away the effect of standing. Normal: 0.2 or less; 0.5 or less from 6 to 24 months of age; over 2 is nephrotic in children. A teenager with protein by day and none in the morning has postural protein, not nephritis.', ['uprot', 'share']),
    F('When to biopsy', '- UPCR over 0.5 g/g.\n- Creatinine rising without another cause.\n- EULAR adds blood from the filter, and reads 0.5 as a guide, not a wall.\n- Again: a flare after remission, or 6 months of good treatment with protein still there or rising.\nIf no biopsy is possible, the ACR treats nephrotic protein (3.5 g/g or more) as class V; SHARE treats a child with nephrotic protein, high pressure or poor function as class III or IV.\nIn children seen for cell abnormalities with little protein, three of four had class III or IV.', ['acr24', 'eular25', 'silent', 'share'], { varies: true }),
    F('Six classes', '- I: normal under the light microscope, deposits only on fluorescence.\n- II: more cells in the stalk. Up to half later turn into III or IV.\n- III: under 50% of glomeruli inflamed or scarred.\n- IV: 50% or more.\n- V: deposits on the urine side, thick wall, protein. Can come with III or IV.\n- VI: 90% or more scarred. No drug brings them back.\nA biopsy needs about 10 glomeruli.', ['padua']),
    F('Active or scarred?', 'Since 2018 every biopsy gets two scores. Activity 0 to 24: six items, with necrosis and cell crescents counted double. It can heal. Chronicity 0 to 12: scarred glomeruli, fibrous crescents, lost tubules, fibrosis. It stays. High activity asks for speed; high chronicity warns against more drugs and against a CNI.', ['isn18', 'padua', 'acr24'], { updated: 'Since 2018' }),
    F('First treatment, class III and IV', '- Methylprednisolone 250 to 1,000 mg a day IV for 1 to 3 days.\n- Prednisone 0.5 mg/kg a day or less, at most 40 mg, down to 5 mg or less by month 6.\n- Mycophenolate mofetil 2 to 3 g a day.\n- Plus one partner: belimumab, a CNI, or obinutuzumab (EULAR).\n- Or cyclophosphamide 500 mg every 2 weeks, 6 doses, with belimumab.\nPure class V with 1 g/g or more: steroid, mycophenolate and a CNI.\nTwo drugs alone remain an accepted choice in Europe and at KDIGO.', ['acr24', 'eular25', 'kdigo'], { varies: true, updated: 'Updated 2026' }),
    F('Which partner?', '- Protein 3 g/g or more: a CNI works fastest on the leak.\n- Joints, skin or blood active too: belimumab.\n- eGFR 45 or less, pressure over 165/105, much scar: not a CNI.\nVoclosporin 23.7 mg twice a day, adults only; eGFR every 2 weeks in month one, then every 4 weeks through year one; no benefit at 24 weeks: stop.\nBelimumab from age 5.\nObinutuzumab 1,000 mg at weeks 0, 2, 24 and 26, then every 6 months; adults; test for hepatitis B first. Since December 4, 2026 it is also approved for moderate to severe lupus in adults.', ['acr24', 'voclabel', 'bellabel', 'obilabel', 'obisle'], { updated: 'Updated December 2026' }),
    F('What the partner adds', 'Complete kidney response, out of 100 adults, partner against placebo, all on standard treatment:\n- Belimumab: 30 against 20 at 2 years; kidney event or death HR 0.51 (0.34 to 0.77).\n- Voclosporin: 41 against 23 at 1 year.\n- Obinutuzumab: 46 against 33 at 76 weeks, with more serious infections.\nEach trial counted response its own way, so do not rank them. Mycophenolate and cyclophosphamide were equal: 56 and 53 of 100 responded at 24 weeks. Low-dose cyclophosphamide (3 g in all) did as well as the high dose in 90 Europeans.', ['bliss', 'aurora', 'regency', 'alms', 'elnt']),
    F('For every kidney', 'Hydroxychloroquine about 5 mg/kg a day, at most 400 mg; ask about less when eGFR is low ([[lupus-treatment]]). An ACE inhibitor or ARB for any raised protein (not in pregnancy). Salt under 2 g of sodium a day. No NSAIDs. A SGLT2 inhibitor in stable adults with lasting protein. Vaccines before rituximab or obinutuzumab. Bones: [[steroid-bones]].', ['acr24', 'eular25']),
    F('How long?', 'Three years or more after response (EULAR); 3 to 5 after complete response (ACR). Mycophenolate holds better than azathioprine: treatment failed in 16 against 32 of 100 over 3 years. When people quiet for 2 to 3 years stopped, 27 of 100 had a kidney relapse within 2 years, against 12 who went on. Hydroxychloroquine continues.', ['eular25', 'acr24', 'almsm', 'win']),
    F('Pregnancy and mycophenolate', 'About 1 in 5 babies exposed in the womb has a malformation. Pregnancy test before the first dose and 8 to 10 days later. An IUD alone, or two other methods. Stop more than 6 weeks before trying, and change to azathioprine or tacrolimus. Plan after 6 quiet months ([[pregnancy-surgery]]). Say this to teenagers too, in private.', ['mmfpreg', 'repro', 'acr24']),
    F('Children', 'Mycophenolate 600 mg/m² twice a day, at most 1,500 mg twice a day (the European ceiling is 2 g a day at first, 3 g if the response is poor). Methylprednisolone 30 mg/kg, at most 1,000 mg, up to 3 doses. Oral prednisone from 0.6 to 1 mg/kg a day in the newest advice; older plans used up to 2 mg/kg, at most 60 mg. Voclosporin and obinutuzumab are not approved for lupus under 18.', ['carra', 'share', 'eular25', 'voclabel', 'obilabel'], { varies: true }),
    F('Where it ends', 'In 86 people with class IV, kidneys still worked at 10 years in 94% after complete remission, 43% after partial and 19% after none. In a larger review 44 of 100 adults with class IV reached kidney failure at 15 years in the 2000s. A transplant beats dialysis and need not wait for perfect blood tests. Dialysis care: Uroflow Master.', ['padua', 'esrd', 'acr24']),
  ],
  traps: [
    'Waiting for swelling, pain or a high creatinine. A cup of urine shows nephritis months earlier.',
    'Reading low complement or high dsDNA as the class. Only tissue names it.',
    'Calling every new protein a flare. Scar leaks too: a second biopsy tells them apart.',
    'Leaving prednisone at 20 mg because the numbers look good. The dose itself does the damage.',
    'Mycophenolate without a talk about contraception, in a 15-year-old as well.',
    'Stopping the drugs at month 12 because the urine is clean.',
  ],
};
const qLN: Question[] = [
  Q('lupus-nephritis', 1, 'A 27-year-old bus driver with lupus feels well. First-morning urine: protein 96 mg/dL, creatinine 120 mg/dL, 15 red cells per field with casts. A repeat is the same. Creatinine 0.8 mg/dL. What next?', ['Repeat the urine in 6 months', 'Prednisone 20 mg a day and see', 'Kidney biopsy', 'Kidney ultrasound alone'], 2, '96 divided by 120 is 0.8 g/g, over the biopsy line of 0.5, and casts mean the filter bleeds. A normal creatinine does not exclude class IV. Blind prednisone hides the class, and an ultrasound cannot show inflammation.', ['acr24', 'uprot']),
  Q('lupus-nephritis', 2, 'A biopsy shows inflammation in 14 of 22 glomeruli, wire loops, and bright staining for IgG, IgA, IgM, C3 and C1q. Which class?', ['Class II', 'Class III', 'Class IV', 'Class V', 'Class VI'], 2, '14 of 22 is 64%, and 50% or more makes it diffuse: class IV. Class III is under 50%. Class V needs deposits on the urine side, and VI needs 90% scarred glomeruli.', ['padua']),
  Q('lupus-nephritis', 3, 'Class IV nephritis in a 34-year-old: UPCR 4.2 g/g, eGFR 88, pressure 128/80, no joint or skin activity. After the steroid pulse, which plan fits the American guideline best?', ['Mycophenolate with a calcineurin inhibitor', 'High-dose monthly cyclophosphamide for six months', 'Azathioprine with prednisone', 'Prednisone 1 mg/kg a day alone for 3 months'], 0, 'With 3 g/g or more and a good eGFR, the panel prefers the calcineurin inhibitor as partner. Monthly high-dose cyclophosphamide brings more harm for no clear gain. Azathioprine is for keeping a response, and steroid alone is not treatment for class IV.', ['acr24', 'aurora']),
  Q('lupus-nephritis', 4, 'Three months into mycophenolate, belimumab and falling prednisone, UPCR went from 3.0 to 2.1 g/g. Creatinine is stable and pills are taken. What do you do?', ['Change to cyclophosphamide now', 'Add prednisone 40 mg a day', 'Ask for a repeat kidney biopsy this week', 'Go on and check again in 3 months'], 3, 'The fall is 30%, better than the 25% asked for at 3 months. The next mark is 50% at 6 months. Changing now would throw away a working plan, and a repeat biopsy is for failure after 6 months or a sudden loss of function.', ['eular25', 'acr24']),
  Q('lupus-nephritis', 5, 'A 16-year-old starts mycophenolate for class III nephritis. Which step is needed on the first day?', ['An eye examination before the first tablet', 'A pregnancy test and a private talk about contraception', 'A blood level of mycophenolate two hours after the tablet', 'A bone density scan'], 1, 'About one in five exposed babies has a malformation, so test before the first dose and 8 to 10 days later, and talk alone with the patient. The eye examination belongs to hydroxychloroquine. A level and a bone scan can wait.', ['mmfpreg', 'repro']),
  Q('lupus-nephritis', 6, 'A 41-year-old had class IV nephritis and has been in complete response for 14 months on mycophenolate 2 g. He asks to stop. What do you tell him?', ['Stop now: one clean year is enough', 'Change to prednisone 10 mg alone', 'At 3 years or more, slowly', 'Never: the drug is for life'], 2, 'Both guidelines ask for at least 3 years after the response. In a trial of people quiet for 2 to 3 years, 27 of 100 relapsed in the kidney after stopping against 12 who went on. Prednisone alone does more harm, and for life is not needed for most.', ['eular25', 'win']),
  Q('lupus-nephritis', 7, 'A 15-year-old boy without symptoms has 1+ protein at a sports check. Afternoon UPCR 0.6, first-morning UPCR 0.1. ANA negative, normal pressure and creatinine. What is it?', ['Postural protein, harmless', 'Class V (membranous) lupus nephritis', 'Class II lupus nephritis', 'Early kidney failure'], 0, 'Protein that appears only after hours of standing and is gone in the morning is postural, common in teenagers and harmless. Nephritis leaks at night too. Class II or V would show in the first-morning cup.', ['uprot', 'share']),
];
const cLN = C('lupus-nephritis', [
  ['UPCR: how to work it out', 'Urine protein (mg/dL) divided by urine creatinine (mg/dL). About equal to grams a day in adults.'],
  ['Biopsy line in lupus', 'UPCR over 0.5 g/g, or an unexplained fall in kidney function.'],
  ['Class III against class IV', 'Under 50% of glomeruli involved: III. 50% or more: IV.'],
  ['Class V', 'Deposits on the urine side of the wall (subepithelial). Thick wall, protein leak.'],
  ['Activity and chronicity index', 'Activity 0 to 24 (can heal). Chronicity 0 to 12 (scar).'],
  ['Response goals at 3, 6 and 12 months', 'Protein down 25%, down 50%, then under 0.7 g/g (EULAR). ACR complete response: under 0.5.'],
  ['Prednisone in nephritis', '0.5 mg/kg or less, at most 40 mg, to 5 mg or less by month 6.'],
  ['When not to use a calcineurin inhibitor', 'eGFR 45 or less, pressure over 165/105, much scar.'],
  ['Mycophenolate in a child', '600 mg/m² twice a day, at most 1,500 mg twice a day.'],
  ['Wire loop', 'A capillary wall thick with subendothelial deposits: a sign of active class III or IV.'],
]);
const kLN: CaseFile[] = [
  K('lupus-nephritis', 1, 'Foam in the toilet', 'Children’s clinic, then four years', [
    step('Aaliyah is 13 and has had lupus for eight months, with sore hands and a rash. She feels fine. Her grandmother mentions foam in the toilet. What do you ask for?', [['Blood pressure', '124/80 mmHg', 'high'], ['Weight', '46 kg (101 lb)'], ['Dipstick', 'protein 2+, blood 1+', 'high']], [
      ['+First-morning protein-creatinine ratio with sediment', 'It takes away the effect of standing and gives a number to follow.'],
      ['-Nothing: foam is normal', 'Foam alone may be harmless. Foam with 2+ protein in lupus is not.'],
      ['-A 24-hour urine collection at school and at home before anything else is done', 'It is hard for a schoolchild, often incomplete, and delays you.'],
    ]),
    step('Results. What now?', [['UPCR, first morning', '1.9 g/g', 'high'], ['Sediment', 'red cell casts', 'high'], ['Creatinine', '0.9 mg/dL (80 µmol/L)', 'high'], ['C3', '48 mg/dL', 'low'], ['Albumin', '2.9 g/dL', 'low']], [
      ['+Kidney biopsy this week', 'Casts, protein and a creatinine high for 13 years: the class decides the treatment.'],
      ['-Raise hydroxychloroquine and repeat in 3 months', 'Three months of active nephritis cost filters.'],
      ['-Treat as class V without tissue, since protein is the main finding here', 'Casts and low C3 point to III or IV. Tissue is safe to get here.'],
    ]),
    step('Class IV: 13 of 20 glomeruli, activity 11 of 24, chronicity 1 of 12. Body surface 1.4 m². Which start?', [], [
      ['-Prednisone 60 mg a day for 3 months, then add a second drug if needed', 'Too much steroid, too little treatment, and puberty is the wrong time for it.'],
      ['-Voclosporin with mycophenolate', 'Voclosporin is not approved for children, and labels matter to insurers too.'],
      ['+Pulses, low prednisone, mycophenolate 840 mg twice a day', '600 mg/m² times 1.4 is 840 mg, under the ceiling. Belimumab is approved from age 5 and can join.'],
    ]),
    step('Six months later UPCR is 1.7. She whispers that the tablets make her sick, so she skips the morning ones. What first?', [['Creatinine', '0.7 mg/dL'], ['UPCR', '1.7 g/g', 'high'], ['Prednisone', '7.5 mg']], [
      ['-Cyclophosphamide next week, as mycophenolate has clearly failed', 'You would treat a tablet problem with an infusion.'],
      ['+Thank her and make the tablets easier to take', 'Missed doses are the most common reason for a poor response. Enteric-coated mycophenolate or smaller doses can help.'],
      ['-Tell her grandmother off', 'Blame ends the honesty that just told you the cause.'],
    ]),
    step('At 12 months UPCR is 0.4. Now, at 4 years, it is 0.1. She is 17 and wants to stop everything.', [['UPCR', '0.1 g/g'], ['Prednisone', '0 mg'], ['C3', '96 mg/dL']], [
      ['-Stop all drugs today, since the kidney has been quiet for three years now', 'Hydroxychloroquine protects against flares and stays.'],
      ['+Taper mycophenolate slowly, keep hydroxychloroquine, urine every 3 months', 'Three years after the response the guidelines allow a slow taper: a plan with checks, not a cliff.'],
      ['-Go on at full dose for life', 'Most people quiet for years can taper with checks.'],
    ]),
  ], 'The cup finds it, the needle names it, and the talk about missed tablets saves it.', ['uprot', 'acr24', 'eular25', 'carra', 'bellabel', 'voclabel', 'win']),
  K('lupus-nephritis', 2, 'The protein that stays', 'Kidney clinic', [
    step('Mr. Delgado, 52, a roofer without insurance until last spring, has class IV + V nephritis, treated for 9 months with mycophenolate 3 g and tacrolimus. What does the course say?', [['UPCR at start', '5.1 g/g', 'high'], ['UPCR now', '2.4 g/g', 'high'], ['eGFR', '71, was 78'], ['Pressure', '138/86 mmHg', 'high']], [
      ['-Complete response', 'That needs under 0.5 g/g.'],
      ['-Failure of treatment: change all drugs now', 'Not yet. Half of the leak is gone and function holds.'],
      ['+Partial response: down 53%', 'Over 50% down and under 3 g/g. People with nephrotic protein at the start may need more time.'],
    ]),
    step('What can you add that does not suppress immunity?', [['Potassium', '4.3 mmol/L'], ['Sodium in the diet', 'about 5 g a day', 'high']], [
      ['+ACE inhibitor or ARB, less salt, then a SGLT2 inhibitor', 'They lower pressure in the filter and the leak. EULAR places the SGLT2 inhibitor in stable people with lasting protein.'],
      ['-An NSAID for his knees, so that he can keep working on roofs', 'It cuts blood flow to the filter, worse with tacrolimus.'],
      ['-High-protein shakes', 'They do not replace what leaks and load the filter.'],
    ]),
    step('At 18 months UPCR is 1.9 and eGFR 58. dsDNA and C3 are normal. What answers the question?', [['Sediment', 'no casts'], ['Tacrolimus trough', '5.2 ng/mL']], [
      ['-Another steroid pulse', 'You would be guessing, and quiet blood tests argue against it.'],
      ['-Stop all drugs, as the blood is quiet', 'Tissue can be active with quiet blood.'],
      ['+Second biopsy', 'Six months or more of good treatment with lasting protein: active, scar, or tacrolimus harm look the same in urine.'],
    ]),
    step('Activity 1 of 24, chronicity 7 of 12, some signs of tacrolimus harm. What is the plan?', [], [
      ['+Taper tacrolimus off, keep mycophenolate, protect the kidney', 'Scar leaks. More suppression adds infection without repair. A CNI is a poor friend of a scarred kidney.'],
      ['-Cyclophosphamide every 2 weeks, with a new course of prednisone', 'There is little left to calm.'],
      ['-Double the mycophenolate', 'Same mistake, slower.'],
    ]),
    step('Six years on eGFR is 17. He has not flared for four years. dsDNA is still slightly raised. What do you offer?', [['eGFR', '17 mL/min', 'low'], ['dsDNA', 'slightly high', 'high']], [
      ['-Dialysis first, transplant after five quiet years', 'Time on dialysis worsens the result.'],
      ['-No transplant while dsDNA is raised', 'The ACR does not ask for full quiet in the blood when no other major organ is active.'],
      ['+Referral for transplant before dialysis', 'Preemptive transplant is favored as eGFR nears 15, a living donor included.'],
    ]),
  ], 'Protein has two causes, fire and scar. A second biopsy tells you whether to add drugs or take them away.', ['eular25', 'acr24', 'padua']),
];

const tAPS: Topic = {
  id: 'antiphospholipid', name: 'Clotting antibodies', short: 'APS', pillar: 'lupus', hue: 250, icon: 'GitBranch',
  oneLiner: 'The aPTT is long, yet the blood clots. Which antibodies stay, and how many, sets the danger.',
  bigIdeas: [
    'Antiphospholipid syndrome: a clot or a pregnancy harmed, plus antibodies that stay for 12 weeks or more.',
    'Three tests, always together: lupus anticoagulant, anticardiolipin, anti-beta-2 glycoprotein I.',
    'Lupus anticoagulant is the strongest single test. All three positive is the most dangerous profile.',
    'In the tube the antibody uses up phospholipid and slows the clot. In the body it switches on platelets, vessel walls and complement.',
    'After a clot: warfarin with an INR of 2 to 3. No rivaroxaban or its relatives for triple positive or arterial disease.',
    'A child with a long aPTT before tonsil surgery often has a passing antibody after a cold, without disease.',
  ],
  tools: ['mixing-bench', 'aps-points', 'clot-odds', 'inr-choice'],
  facts: [
    F('The words', '- aPL: antiphospholipid antibodies, a family with three tests.\n- Lupus anticoagulant (LA): an antibody found by its effect, a clotting time that stays long.\n- aCL: anticardiolipin. Anti-β2GPI: against beta-2 glycoprotein I, the protein they really hold on to.\n- APS: antiphospholipid syndrome. Primary: alone. Secondary: with lupus or another disease.\n- Triple positive: all three tests.\n- Carrier: antibodies, never a clot.\n- Livedo racemosa: broken, uneven violet net on the skin that stays when warm.\n- Catastrophic APS: many organs clot within days.', ['lab', 'aps23', 'eular19']),
    F('Why a long aPTT and yet a clot', 'The aPTT needs phospholipid to run on. Antibody covers it, so the tube clots late: a laboratory effect. In the body cells offer plenty of phospholipid. There the antibodies turn on vessel walls, platelets, white cells and complement, and a second push (surgery, infection, estrogen, smoking) starts the clot. A long aPTT here does not protect and does not mean bleeding.', ['lab', 'aps23']),
    F('Finding lupus anticoagulant', 'Three steps in two systems (dilute Russell viper venom time and a sensitive aPTT).\n- Screen: the time is long.\n- Mix 1:1 with normal plasma: it stays long, so nothing is simply missing.\n- Confirm: add phospholipid and it shortens.\nOne system positive in all three steps is enough.', ['lab']),
    F('Reading the mix', 'Corrects: a factor is missing. Stays long: an inhibitor. A factor VIII inhibitor can correct at once and turn long again after 2 hours of warming: in one published case 33 seconds, then 75. That person bleeds. Laboratories use up to six ways to define "corrected", so ask yours. More on bleeding: Coagulation Master.', ['aha', 'mix'], { varies: true }),
    F('When the test lies', 'Heparin, warfarin and direct anticoagulants can all give a false lupus anticoagulant: tell the laboratory what the person takes, or draw before the first dose. A high CRP can lengthen the aPTT too. aCL and anti-β2GPI stay readable on blood thinners. Any positive test must be repeated after 12 weeks or more.', ['lab']),
    F('Whom to test', 'Unprovoked clot under 50, clot in an unusual vein, stroke or other arterial clot in the young, small-vessel clots, fetal loss after 10 weeks, repeated early losses, severe preeclampsia before 34 weeks, every person with lupus, an unexplained long aPTT. Do not screen people without a reason.', ['lab']),
    F('The 2023 points', 'Entry: a clinical event and a positive test within 3 years of each other. Then 3 points on each side.\n- Vein clot 3, or 1 with a strong outside cause.\n- Arterial clot 4, or 2 with many vessel risks.\n- Small vessels 5 proven, 2 suspected.\n- Pregnancy: severe preeclampsia or failing placenta before 34 weeks 3, both 4, fetal loss alone 1.\n- Valve vegetation 4, thickening 2. Platelets 20 to 130: 2.\n- LA lasting 5, once 1. IgG moderate 4, high 5, both high 7. IgM alone 1.\nSpecificity 99%, sensitivity 84%.', ['aps23'], { updated: 'New in 2023' }),
    F('Points are not the diagnosis', 'The points make pure groups for studies. One person in six whom experts call APS falls short, for example with IgM alone or with early losses alone. Treat the person: a stroke at 34 with lasting lupus anticoagulant and IgM still needs an anticoagulant plan.', ['aps23']),
    F('How dangerous is my profile?', '- High risk (EULAR): lupus anticoagulant, or two or three tests, or a lasting high titer.\n- Low risk: aCL or anti-β2GPI alone at low to medium titer, above all if it passes.\nCarriers with three positive tests: 5.3 of 100 a year have a first clot, 37 of 100 in 10 years; men more than women (HR 4.4). After a first event, 44 of 100 with triple positivity clot again in 10 years.', ['eular19', 'pengo11', 'pengo10']),
    F('Aspirin for carriers', 'Aspirin 75 to 100 mg a day for a high-risk profile, and for high-risk lupus. Evidence: pooled data of 497 people gave HR 0.43 (0.25 to 0.75), but prospective studies alone showed no clear effect (OR 0.91, 0.52 to 1.59). So stop smoking, treat pressure, avoid estrogen, and prevent clots around surgery: these steps are certain.', ['eular19', 'asa15', 'asa14']),
    F('After a vein clot', 'Warfarin, INR 2 to 3. Unprovoked: no end date. Provoked: as for others, longer with a high-risk profile. A trial of INR 3.1 to 4 against 2 to 3 found no gain: 6 of 56 against 2 of 58 clotted again. Clot despite a true INR of 2 to 3: check tablets and tests, then add aspirin, aim for 3 to 4, or change to low-molecular-weight heparin. Clots in the lung: Cardio Master.', ['eular19', 'inr03']),
    F('After an arterial clot', 'Warfarin at INR 2 to 3 or 3 to 4, or 2 to 3 with aspirin: experts differ, bleeding risk decides. Not aspirin alone for definite APS.', ['eular19'], { varies: true }),
    F('Why not a direct anticoagulant', 'TRAPS, 120 people with three positive tests: clots in 7 of 59 on rivaroxaban (4 strokes, 3 heart attacks) and in 0 of 61 on warfarin. Four trials pooled: arterial clots five times as likely (OR 5.4), vein clots no different. The labels of all four drugs advise against use in triple-positive APS. EULAR allows one only when warfarin truly cannot work, and never after an arterial clot.', ['traps', 'doac', 'doaclab', 'eular19']),
    F('Pregnancy', '- Obstetric APS: aspirin 81 to 100 mg plus prophylactic heparin, then heparin 6 to 12 weeks after birth.\n- Earlier clot: aspirin plus full-dose heparin; change from warfarin before week 6.\n- Carrier: aspirin before week 16.\n- Hydroxychloroquine is added in primary APS (ACR).\n- New: certolizumab in weeks 8 to 28 in 45 women with lupus anticoagulant: bad outcome in 20% where 40% was expected; no control group.\nContraception: IUD or progestin-only pill, no estrogen.', ['repro', 'eular19', 'impact'], { updated: 'Trial 2025' }),
    F('More than clots', 'Livedo racemosa, thick valves with small sterile growths (stroke!), platelets of 20 to 130 thousand, protein in urine from clots in the filter, hemolysis, chorea, bleeding into the adrenals. Low platelets do not protect: the plan for clots stays, and very low counts need a hematologist.', ['aps23', 'pedaps2']),
    F('Catastrophic APS', 'About 1% of APS. Three or more organs are hit within a week by clots in small vessels, proven on tissue in one. A trigger is found in about 60%: infection first, then pregnancy, surgery, cancer or stopped warfarin. The smear may show broken red cells. Call intensive care, hematology and rheumatology within the hour. Heparin, high-dose steroid, and plasma exchange or immune globulin together, and treat the trigger. Deaths: 29 of 100 with all three, 41 with some, 75 with none.', ['capsrev', 'caps', 'eular19']),
    F('Children', 'Among 121 children: mean age 10.7, almost as many boys as girls, veins 60%, arteries 32%, half with another autoimmune disease. In 32 with primary APS, 69% had low platelets and 62% livedo. Clots with lasting antibodies: long anticoagulation. Lupus with aPL: hydroxychloroquine, and consider aspirin. Of 112 children sent for a long PTT or bleeding, 21% had lupus anticoagulant, and it left with the PTT in 90%.', ['pedaps', 'pedaps2', 'shareaps', 'kidla']),
  ],
  traps: [
    'Stopping heparin or delaying warfarin because "the aPTT is long, so the blood is thin".',
    'Diagnosing APS from one test during a viral illness. Repeat after 12 weeks.',
    'Testing lupus anticoagulant on rivaroxaban or heparin and believing it.',
    'Changing a triple-positive person from warfarin to a direct anticoagulant because it is easier.',
    'Prescribing a pill with estrogen without asking about antibodies in lupus.',
    'Following heparin by the aPTT in lupus anticoagulant. Use an anti-Xa level.',
  ],
};
const qAPS: Question[] = [
  Q('antiphospholipid', 1, 'A 7-year-old boy has an aPTT of 52 seconds before tonsil surgery. No bleeding in him or the family; he had a cold two weeks ago. After mixing with normal plasma: 49. With extra phospholipid: 34. What is it?', ['Hemophilia A', 'Factor XII deficiency', 'Lupus anticoagulant after a virus', 'A factor VIII inhibitor'], 2, 'The mix does not correct, so nothing is missing, and phospholipid shortens the time: lupus anticoagulant. It often passes after an infection and does not cause bleeding. Hemophilia and factor XII deficiency correct in the mix, and a factor VIII inhibitor ignores phospholipid.', ['lab', 'kidla']),
  Q('antiphospholipid', 2, 'A 38-year-old with a stroke has lupus anticoagulant, anticardiolipin and anti-beta-2 glycoprotein I, all still positive at 14 weeks. She asks for a tablet without blood tests. What do you advise?', ['Rivaroxaban 20 mg once a day with food', 'Warfarin with INR checks', 'Aspirin 81 mg alone', 'Apixaban with aspirin'], 1, 'Triple positive with an arterial event is where direct anticoagulants fail: 7 of 59 on rivaroxaban clotted in TRAPS and none of 61 on warfarin. Apixaban carries the same label warning. Aspirin alone is weaker than EULAR advises for definite APS.', ['traps', 'eular19', 'doaclab']),
  Q('antiphospholipid', 3, 'A 45-year-old man was found by chance to have three positive antiphospholipid tests, twice, 5 months apart. He never had a clot. He smokes. What is the best plan?', ['Warfarin, INR 2 to 3', 'No action until a clot occurs', 'Rivaroxaban 10 mg a day', 'Aspirin 81 mg and help to stop smoking'], 3, 'His risk of a first clot is about 5 in 100 a year, more as a man. EULAR advises aspirin 75 to 100 mg and control of other risks. Warfarin is for people who had a clot, and doing nothing leaves the smoking in place.', ['pengo11', 'eular19']),
  Q('antiphospholipid', 4, 'Which sample time gives a lupus anticoagulant test that you can trust most?', ['Six weeks after an unprovoked clot, on rivaroxaban', 'Day 2 of pneumonia, CRP 21 mg/dL', 'Before heparin in the emergency room, repeated at 12 weeks', 'On a heparin drip, aPTT 80 seconds'], 2, 'Anticoagulants and high CRP both make false positives. A sample before treatment, confirmed after 12 weeks, avoids both. The enzyme tests for aCL and anti-beta-2 glycoprotein I can be sent at any time.', ['lab']),
  Q('antiphospholipid', 5, 'A woman lost a healthy-looking fetus at 19 weeks. She has lasting lupus anticoagulant and never had a clot. She is 6 weeks pregnant again. What do you start?', ['Low-dose aspirin and prophylactic heparin', 'Warfarin, INR 2 to 3', 'Prednisone 40 mg a day', 'Full-dose heparin now, warfarin after the birth'], 0, 'This is obstetric APS: aspirin with prophylactic heparin, and heparin for 6 to 12 weeks after birth. Warfarin harms the fetus in early pregnancy. Full dose is for women who had a clot, and high-dose prednisone brings harm without benefit.', ['repro', 'eular19']),
  Q('antiphospholipid', 6, 'A 29-year-old with APS stopped warfarin for a tooth extraction. Five days later: confusion, creatinine 3.1 mg/dL, breathlessness, dusky toes, platelets 48,000, broken red cells on the smear. What treatment has the best survival in the registry?', ['Heparin alone', 'Steroid alone', 'Platelet transfusion, antibiotics and two days of waiting', 'Heparin, steroid and plasma exchange or immune globulin'], 3, 'Three organs in under a week with small-vessel clots: catastrophic APS. Deaths were 29 of 100 with the triple treatment, 41 with some of it and 75 with none. Low platelets come from clotting here, so they are not a reason to hold heparin without expert advice.', ['caps', 'eular19']),
  Q('antiphospholipid', 7, 'How many points does a deep vein clot 3 weeks after major hip surgery bring in the 2023 criteria, and is that enough on the clinical side?', ['3 points, enough', '1 point, not enough', '4 points, enough', '0 points, it never counts'], 1, 'Surgery with more than 30 minutes of anesthesia within 3 months is a major outside cause, so the clot counts 1 instead of 3. The clinical side needs 3. She can still have APS in the eyes of her doctors: the points are for studies.', ['aps23']),
];
const cAPS = C('antiphospholipid', [
  ['The three antiphospholipid tests', 'Lupus anticoagulant (a clotting test), anticardiolipin and anti-beta-2 glycoprotein I (enzyme tests, IgG and IgM).'],
  ['Persistent means', 'Positive twice, at least 12 weeks apart.'],
  ['Mix corrects', 'A factor is missing.'],
  ['Mix stays long, phospholipid shortens', 'Lupus anticoagulant.'],
  ['Mix corrects at once, long after 2 hours', 'Think of a factor VIII inhibitor: bleeding, not clotting.'],
  ['High-risk profile (EULAR)', 'Lupus anticoagulant, two or three positive tests, or lasting high titer.'],
  ['INR after a vein clot in APS', '2 to 3.'],
  ['TRAPS in one line', 'Triple positive: clots in 7 of 59 on rivaroxaban, 0 of 61 on warfarin.'],
  ['Obstetric APS treatment', 'Low-dose aspirin plus prophylactic heparin, heparin on for 6 to 12 weeks after birth.'],
  ['Catastrophic APS', 'Three or more organs in under a week, small-vessel clots, lasting aPL. Heparin, steroid, plasma exchange or immune globulin.'],
]);
const kAPS: CaseFile[] = [
  K('antiphospholipid', 1, 'The long number before surgery', 'Surgery check-in, then rheumatology', [
    step('Kenji is 9 and waits for a hernia repair. His aPTT is 58 seconds. The surgeon wants to cancel and give plasma. What do you ask first?', [['aPTT', '58 s (26 to 36)', 'high'], ['PT', '12.1 s'], ['Platelets', '104,000', 'low']], [
      ['+Has he or anyone in the family bled? Recent infections?', 'The story separates hemophilia from an antibody. He never bled, his circumcision was dry, no cold recently.'],
      ['-Nothing: give plasma now and go on with the operation as planned', 'Plasma does not correct an antibody and he may not need it.'],
      ['-Vitamin K', 'The PT is normal, so vitamin K factors are fine.'],
    ]),
    step('Which test sorts it?', [], [
      ['-Bleeding time', 'Old and unreliable.'],
      ['+Mixing study, then phospholipid', 'Mix 55 seconds, with phospholipid 37: lupus anticoagulant.'],
      ['-Genetic test for hemophilia A and B', 'The mix comes first and takes an hour.'],
    ]),
    step('Platelets stay at 98,000. You see a violet, broken net on both thighs. What next?', [['Factor VIII, IX, XI', 'normal'], ['Urine', 'normal']], [
      ['-Tell the family that it is always harmless in children', 'Often, but low platelets and livedo racemosa ask for more.'],
      ['-Aspirin 325 mg a day', 'Not before you know that the antibodies stay, and not at that dose.'],
      ['+aCL, anti-β2GPI, ANA, complement; all again after 12 weeks', 'Low platelets and livedo are the common non-clot signs in children with primary APS.'],
    ]),
    step('Fourteen weeks later all three tests are positive, ANA 1:80, no lupus signs. What do you tell the parents, a line cook and a night nurse?', [['aCL IgG', '96 units', 'high'], ['Anti-β2GPI IgG', '88 units', 'high'], ['LA', 'positive', 'high']], [
      ['-He has lupus and needs hydroxychloroquine and prednisone', 'No. He carries antibodies. Up to one child in five with primary APS moves on to lupus within years, so look yearly.'],
      ['+High risk, but no clot yet: he needs a safety plan', 'Write down rules for surgery, long illness, stroke signs and smoking. Low-dose aspirin is discussed with the specialist; the evidence comes from adults.'],
      ['-Warfarin from today', 'Not for a carrier: bleeding risk in a playing child without proven gain.'],
    ]),
    step('At 13, after flu and a week in bed, his left calf swells. The clot is confirmed. What is the long plan?', [['Weight', '48 kg']], [
      ['+Heparin first, then warfarin at INR 2 to 3 without an end date', 'Lasting high-risk antibodies with a clot: long anticoagulation in children too.'],
      ['-Three months of rivaroxaban, because he can take it without blood tests', 'Triple positive: the label itself says no.'],
      ['-Aspirin alone', 'Too little after a vein clot.'],
    ]),
  ], 'In a child a long aPTT is usually a passing antibody. Low platelets, livedo or a second positive test change the story.', ['kidla', 'pedaps2', 'lab', 'shareaps', 'doaclab']),
  K('antiphospholipid', 2, 'Words that would not come', 'Emergency room, then years', [
    step('Farida, 34, a pharmacist, could not speak for 40 minutes. MRI shows two small strokes in different areas. She has migraine and two early miscarriages. What do you add to the stroke work-up?', [['Blood pressure', '118/74 mmHg'], ['LDL', '92 mg/dL'], ['Platelets', '96,000', 'low'], ['aPTT', '47 s', 'high']], [
      ['-Nothing: migraine explains it', 'Two fresh strokes are not migraine.'],
      ['+All three aPL tests before heparin', 'Add an echo through the esophagus. A long aPTT and low platelets in a young stroke spell aPL. It looks for valve growths.'],
      ['-A thrombophilia panel with protein C only', 'It explains vein clots, seldom arterial ones.'],
    ]),
    step('A 7 mm sterile growth sits on the mitral valve. LA is positive, aCL IgG 110, anti-β2GPI IgG 95. Three blood cultures are negative. What do you count today?', [], [
      ['+Enough clinical points, antibodies to confirm at 12 weeks', 'Arterial event without vessel risks 4, vegetation 4, platelets 2. The laboratory side counts fully once it persists.'],
      ['-No APS: both miscarriages came before week 10 and count for little', 'They bring little, but stroke and valve do not need them.'],
      ['-APS proven for good', 'One test date is not enough. Treat now, repeat later.'],
    ]),
    step('Which drug on discharge?', [], [
      ['-Apixaban, since she knows the drug from work and dislikes tests', 'Arterial event and three positive tests: the group in which these drugs failed.'],
      ['+Warfarin, INR 2 to 3 with aspirin, or 3 to 4 alone', 'EULAR leaves both open. With low platelets most choose the lower INR and watch bleeding.'],
      ['-Aspirin and clopidogrel for 21 days', 'The usual plan for a small stroke, too little for APS.'],
    ]),
    step('Three years later she wants a child. The antibodies stayed. What changes?', [['INR', '2.6']], [
      ['-Go on with warfarin through the whole pregnancy, as it has worked', 'It harms the fetus, above all in weeks 6 to 12.'],
      ['-Prophylactic heparin alone', 'After a stroke she needs the full dose, with aspirin.'],
      ['+Aspirin and full-dose heparin as soon as the test is positive', 'Change before week 6, hydroxychloroquine added, and a high-risk clinic from the start.'],
    ]),
    step('A healthy girl is born at 36 weeks. Which contraception do you offer?', [], [
      ['-Combined pill', 'Estrogen adds clots.'],
      ['-None while she is nursing the baby', 'Nursing is not reliable, and a pregnancy on warfarin would be dangerous.'],
      ['+Hormone or copper IUD', 'The ACR recommends an IUD or the progestin-only pill.'],
    ]),
  ], 'A young stroke with a long aPTT and low platelets is APS until three tests say no.', ['aps23', 'eular19', 'traps', 'repro']),
];

const tKid: Topic = {
  id: 'lupus-children', name: 'Lupus in children and newborns', short: 'Children', pillar: 'lupus', hue: 45, icon: 'Baby',
  oneLiner: 'Childhood lupus is the same disease with more kidney and more years to protect. Newborn lupus is borrowed, except for the heart.',
  bigIdeas: [
    'One person in five or six with lupus fell ill before 18. Kidney and brain are hit more often than in adults.',
    'The child will live with the damage for 60 years or more: least steroid, no missed urine, bones, eyes and height watched.',
    'Every child gets hydroxychloroquine, 5 mg per kilogram of real weight.',
    'Lupus under 5 years: test complement and think of a single gene.',
    'Neonatal lupus comes from the mother’s anti-Ro. Rash, liver and blood heal in months.',
    'Heart block does not heal. It strikes 2 of 100 exposed babies, mostly between weeks 18 and 24.',
  ],
  tools: ['child-vs-adult-sle', 'csle-dose', 'ro-fetus', 'newborn-rash'],
  facts: [
    F('The words', '- Childhood-onset lupus (cSLE): lupus that starts before 18.\n- Monogenic lupus: caused by one gene.\n- Neonatal lupus: harm to a baby from the mother’s antibodies. It is not lupus in the baby.\n- Anti-Ro (SSA) and anti-La (SSB): antibodies that cross the placenta.\n- Congenital heart block: the signal from atria to ventricles is slowed (first degree), partly lost (second) or cut (third, complete).\n- Endocardial fibroelastosis: scar lining the fetal heart.\n- Hydrops: fluid in two or more fetal spaces, a sign of a failing heart.', ['oni', 'mono', 'cardiacnl', 'roqa']),
    F('How common', 'About 15 to 20% of all lupus starts in childhood: 0.3 to 2 new cases per 100,000 children a year. Boys get it too: in one cohort of 273 children 92% were girls. A tired teenager with fever, joint pain and a rash that spares the folds beside the nose deserves an ANA, a blood count and a urine.', ['oni']),
    F('How it differs from adults', 'In 10,261 people, more often in children: seizures (adult risk 0.57 of the child’s), brain in all 0.60, kidney 0.65, hemolysis 0.69, fever 0.78, butterfly rash 0.84, low platelets 0.85. More often in adults: Raynaud 1.29, pleurisy 1.45. Joints: no difference. Criteria and the 2019 points are the same ([[lupus-diagnosis]]).', ['meta']),
    F('Harm counted', 'After 4.5 years 28% of British children had lasting damage. In another cohort at about 8 years: cataract 12%, dead bone 10%, growth failure 16%. Deaths compared with peers: 18 times, against 3 times in adults with lupus, because healthy children almost never die. Most of this damage traces back to steroids and to nephritis.', ['oni']),
    F('Growth and puberty', 'Plot height, weight and pubertal stage at every visit. Lupus and steroids both slow growth; children before and in puberty lose most. Slow growth or late periods: call pediatric endocrinology. The goal of 5 mg of prednisone or less by month 6 is a growth plan as much as a kidney plan. Bones: [[steroid-bones]].', ['sharesle', 'acr24']),
    F('Hydroxychloroquine', 'Every child, unless there is a reason against it. 5 mg/kg of real weight a day, at most 400 mg. Adult-size tablets are 200 mg, so average it over the week (200 mg on some days, 400 mg on others). Eye check at the start and every year. In children with obesity 5 mg/kg of real weight may still give a low blood level.', ['sharesle', 'csle', 'silent'], { varies: true }),
    F('Other drugs', '- Mycophenolate 600 mg/m² twice a day, at most 1,500 mg twice a day.\n- Belimumab from 5 years: IV 10 mg/kg every 2 weeks three times, then every 4 weeks; or under the skin 200 mg every week from 40 kg, every 2 weeks from 15 to under 40 kg.\n- Pulse: methylprednisolone 30 mg/kg, at most 1,000 mg, up to 3 doses.\nIn 93 children belimumab gave a response in 53 against 44 of 100 and severe flares in 17 against 35. The trial was too small to prove it.\nMethotrexate: [[methotrexate]].', ['carra', 'bellabel', 'share']),
    F('School, tablets, transition', 'Adherence falls when the day holds more than three medicines, so cut tablets, tie them to tooth brushing and ask "how many did you miss this week?" without blame. School needs a letter: sun cover, bathroom and water breaks, joints on bad days, fever means a call. Start the handover to adult care early, in steps: Chronic Care Master.', ['oni', 'acr24']),
    F('Lupus under five', 'Think of a single gene when lupus starts before 5, when parents are related or siblings are ill. Lack of C1q: about 90% get lupus. C4: over 75%. C1r or C1s: over half. C2: about 10%. Others clear DNA badly (DNASE1L3) or keep the interferon alarm on (TREX1: chilblains, stiff limbs, calcium in the brain). First test: CH50 and AH50. Normal complement does not exclude a gene.', ['mono', 'sharesle']),
    F('How the antibody reaches the baby', 'The placenta starts to carry IgG in the second trimester and carries more each week. Anti-Ro passes too. After birth nothing new arrives and the antibody is gone at around 6 months; the skin, liver and blood heal with it. The AV node, once scarred, does not. About half the mothers had no symptom before.', ['window', 'lee', 'roqa']),
    F('The rash', 'In 57 babies: seen at a mean of 6 weeks, gone after 17 weeks on average, on the face in all of them, often around the eyes, then scalp and trunk. Rings with a raised edge and a clearer center, often after sun. No scar in most; a quarter kept small vessels or color change. Hat, shade, no strong cream needed. On dark skin look for rings that are darker or lighter, with a fine edge.', ['rash', 'nlstat']),
    F('Liver and blood', 'Each in about 10% (up to 25% in other series): raised liver enzymes or bilirubin, low platelets, neutrophils or red cells. Usually mild and gone within 6 months. Every baby with the rash needs an ECG, a blood count and liver tests.', ['lee', 'nlstat']),
    F('Heart block: how often, when', '2 of 100 babies of mothers with anti-Ro; 13 to 18 of 100 when an earlier child was affected. Most appear between weeks 18 and 24, few after 26. In STOP BLOQ only mothers with high titers had an affected baby: 3.8% of 261, none with low titers, and 27% with the highest titers and an affected child before.', ['repro', 'window', 'bloq']),
    F('Prevention and watching', '- Hydroxychloroquine in pregnancy for all mothers with anti-Ro. After an affected child it cut recurrence to 7.4% (4 of 54) from 18%: 400 mg a day from before week 10.\n- Fetal echo from week 16 to 18 through week 26: weekly after an affected child, less often otherwise.\n- Home heart listening three times a day finds a change within 12 hours in studies; not yet routine.\nExperts differ on how often to scan.', ['repro', 'patch', 'bloq'], { varies: true, updated: 'STOP BLOQ 2024' }),
    F('When block is found', 'First or second degree: the ACR suggests dexamethasone 4 mg a day by mouth, with weak evidence and side effects for mother and child. Complete block without other inflammation: no dexamethasone. Birth in a center with a pediatric heart team. In 325 children with cardiac neonatal lupus 17.5% died, mostly with hydrops or scarred, weak hearts; 70% needed a pacemaker; block alone 7.8% died.', ['repro', 'cardiacnl'], { varies: true }),
    F('Afterwards', 'Of 20 later births to mothers of a baby with the rash, 7 children were healthy, 7 had rash, 2 block and 4 both. So the next pregnancy is watched too. Look at the mother: ANA, Ro, dryness, joints. Some affected children develop an autoimmune disease later, so ask at checkups. Vaccines go on as usual.', ['rash', 'lee']),
  ],
  traps: [
    'Treating the ring on a baby’s face as ringworm without asking about anti-Ro in the mother.',
    'Missing the ECG because "it is only skin".',
    'Telling a mother with anti-Ro that her baby will have lupus. 98 of 100 have a normal heart, and the rest is borrowed.',
    'Prednisone 60 mg for months in a growing child.',
    'Dosing hydroxychloroquine by the adult tablet: 400 mg is too much under 80 kg.',
    'Asking a teenager about missed tablets and contraception with a parent in the room.',
  ],
};
const qKid: Question[] = [
  Q('lupus-children', 1, 'A 6-week-old girl has ring-shaped scaly plaques around both eyes and on the scalp after a day at the beach. She feeds well. Her mother has had dry eyes for years. Which test is needed today?', ['Skin scraping for fungus alone', 'ECG', 'Skin biopsy', 'Chest film'], 1, 'Rings around the eyes after sun with a mother who may have Sjögren disease: neonatal lupus until shown otherwise. The skin heals by itself; heart block can kill and an ECG finds it in minutes. Add a blood count, liver tests and anti-Ro in mother and child. A scraping is reasonable but not enough.', ['nlstat', 'rash']),
  Q('lupus-children', 2, 'A woman with anti-Ro had a first baby with complete heart block. She is 5 weeks pregnant. Which plan has evidence?', ['Dexamethasone from week 6', 'Nothing until the scan at 20 weeks', 'Plasma exchange every month', 'Hydroxychloroquine 400 mg a day from now on'], 3, 'In PATCH, 400 mg a day from before week 10 brought recurrence to 4 of 54 against 18% before. Weekly echoes follow from week 16 to 18. Preventive dexamethasone harms growth without proven gain, and waiting misses the window.', ['patch', 'repro']),
  Q('lupus-children', 3, 'A 3-year-old boy of parents who are cousins has fever, a butterfly rash, protein in the urine and an infection of the blood with pneumococcus last year. CH50 is unmeasurable. What is most likely?', ['A C1q deficiency', 'Neonatal lupus that stayed', 'Juvenile dermatomyositis', 'Drug-induced lupus'], 0, 'Lupus under 5, related parents, serious infection and no classical complement activity point to an early complement defect; about 90% of people without C1q develop lupus. Neonatal lupus ends within the first year. No drug or muscle weakness is mentioned.', ['mono', 'sharesle']),
  Q('lupus-children', 4, 'A 12-year-old weighs 40 kg. What is the right hydroxychloroquine plan with 200 mg tablets?', ['400 mg every day', '200 mg every other day', '200 mg every day', '300 mg twice a day'], 2, '5 mg/kg is 200 mg a day: one tablet. 400 mg would be 10 mg/kg and threatens the eyes over years. Every other day gives half the dose and more flares.', ['csle', 'sharesle']),
  Q('lupus-children', 5, 'Compared with adults, which problem is more frequent in children with lupus?', ['Raynaud phenomenon', 'Pleurisy', 'Seizures', 'Joint pain'], 2, 'Adults have only 0.57 times the seizure risk of children; kidney disease, hemolysis and fever are also more frequent in children. Raynaud and pleurisy lead in adults, and joints are equal.', ['meta']),
  Q('lupus-children', 6, 'At 21 weeks a fetus of a mother with anti-Ro has a heart rate of 56 with atria beating at 140. No fluid, good pump. What do you tell her?', ['Complete block: it stays, and most need a pacemaker', 'High-dose steroids will bring the rhythm back', 'It goes away when her antibodies leave the baby', 'The pregnancy has to end now, whatever the rest of the scan shows'], 0, 'Atria and ventricles beat apart: complete block, which has not been reversed. About 70% need a pacemaker, and block alone has the best outlook (7.8% died). The ACR advises against dexamethasone here. Rash and blood changes pass with the antibody, the node does not.', ['cardiacnl', 'repro', 'lee']),
  Q('lupus-children', 7, 'A 14-year-old with quiet lupus grew 1.5 cm in the past year. He is in early puberty and takes prednisone 12.5 mg a day. What is the first step?', ['Growth hormone', 'A bone age and wait a year', 'More calcium', 'Add or raise a second drug to bring prednisone to 5 mg or less'], 3, 'Steroid dose is the part you can change, and puberty is the time he cannot get back. A steroid-sparing drug opens the way to 5 mg or less. Endocrinology helps too, but growth hormone does little while steroids stay high. Calcium is good for bone, not for height.', ['sharesle', 'acr24']),
];
const cKid = C('lupus-children', [
  ['Share of lupus that starts in childhood', '15 to 20%.'],
  ['Kidney disease: children against adults', '50 to 82% against 20 to 40%.'],
  ['Hydroxychloroquine dose in children', '5 mg/kg of real weight a day, at most 400 mg. Eyes every year.'],
  ['Belimumab in children', 'From 5 years. IV 10 mg/kg; under the skin 200 mg weekly from 40 kg, every 2 weeks from 15 to under 40 kg.'],
  ['Lupus before age 5', 'Test CH50 and AH50, think of one gene. C1q deficiency: about 90% get lupus.'],
  ['Neonatal lupus', 'Harm from the mother’s anti-Ro or anti-La: skin, liver, blood (heal) and heart block (stays).'],
  ['Risk of heart block with anti-Ro', '2 of 100; 13 to 18 of 100 after an affected child.'],
  ['Window for heart block', 'Mostly weeks 18 to 24. Echo from 16 to 18 through 26.'],
  ['PATCH', 'Hydroxychloroquine 400 mg from before week 10: recurrence 7.4% instead of 18%.'],
  ['When does the newborn rash go?', 'After about 17 weeks on average, by 6 to 12 months in nearly all.'],
]);
const kKid: CaseFile[] = [
  K('lupus-children', 1, 'The ring around the eyes', 'Family clinic, week 5 to year 4', [
    step('Baby Thandiwe is 5 weeks old, with dark brown skin. After an afternoon in the sun she has ring-shaped marks with a fine raised edge around both eyes. An antifungal cream did nothing in 10 days. What question helps most?', [['Heart rate', '142 a minute'], ['Weight gain', '30 g a day']], [
      ['-Is there a cat at home?', 'Ringworm at 5 weeks is rare, and cream should have helped.'],
      ['-Which soap, oil and washing powder have you used since birth?', 'Contact rash does not form rings around both eyes.'],
      ['+Is the mother well? Dry eyes, joints, rashes?', 'Her mother, Nomsa, a cook of 31, says: "My eyes burn every evening."'],
    ]),
    step('What do you do today?', [], [
      ['+ECG, blood count, liver tests, anti-Ro and La in both', 'The heart first, then the parts that heal.'],
      ['-Strong steroid cream twice a day around the eyes and come back in a month', 'Risky near the eye and it does not look at the heart.'],
      ['-Admit for intravenous steroids', 'Skin alone needs no such treatment.'],
    ]),
    step('What do you tell the family?', [['ECG', 'normal, PR 100 ms'], ['Platelets', '118,000', 'low'], ['ALT', '96 U/L', 'high'], ['Anti-Ro, mother', 'high', 'high']], [
      ['-She has lupus for life and will need tablets from now on', 'No. The antibodies are her mother’s.'],
      ['+It fades in months. Shade, and blood again', 'Antibody is gone at around 6 months. The numbers follow.'],
      ['-Stop nursing', 'The antibody came through the placenta. Nursing can go on.'],
    ]),
    step('At 7 months the face has cleared, with a few fine vessels. Platelets and ALT are normal. Who needs care now?', [], [
      ['-Nobody', 'Look at the person who carried the antibodies.'],
      ['-Thandiwe needs yearly lupus blood tests', 'Asking at checkups is enough.'],
      ['+Nomsa: a visit for Sjögren disease or lupus', 'About half of mothers had no diagnosis before the baby, and some fall ill later.'],
    ]),
    step('Four years later Nomsa is 7 weeks pregnant. What is the plan?', [['Anti-Ro', 'high', 'high'], ['Hydroxychloroquine', 'taking 300 mg']], [
      ['-Usual care, because the first baby had a normal heart rhythm at birth', 'After a baby with a rash, 6 of 20 later births had heart block.'],
      ['-Dexamethasone from week 12', 'Not as prevention.'],
      ['+Hydroxychloroquine through pregnancy, echo from week 16', 'A rash in one child raises the risk for the next heart.'],
    ]),
  ], 'Rings around a baby’s eyes: ECG for the child, a name for the mother, and a plan for the next pregnancy.', ['rash', 'nlstat', 'lee', 'patch', 'repro', 'window']),
  K('lupus-children', 2, 'The boy who stopped growing', 'Pediatric rheumatology, ages 11 to 18', [
    step('Rafael is 11, lives with his father, a farm worker, and has had fever, mouth ulcers, chest pain and a rash for six weeks. What confirms the suspicion and sets the pace?', [['White cells', '2,900 per mm³', 'low'], ['Hemoglobin', '8.9 g/dL', 'low'], ['Coombs', 'positive', 'high'], ['C3', '39 mg/dL', 'low']], [
      ['+ANA, dsDNA, and a urine protein ratio today', 'ANA 1:640, dsDNA high, UPCR 0.15. Boys get lupus too, and the kidney is checked first.'],
      ['-ANA alone, then see him again in a month with the result', 'He has active blood and low complement. Do not wait.'],
      ['-Bone marrow before anything', 'Useful if the smear is odd or cells keep falling. Not first here.'],
    ]),
    step('He weighs 35 kg. Which start?', [['UPCR', '0.15 g/g'], ['Echo', 'thin rim of fluid']], [
      ['+Short steroid course, hydroxychloroquine 200 mg most days, a second drug early', '5 mg/kg is 175 mg: 200 mg on 6 days a week. The second drug lets prednisone fall fast.'],
      ['-Prednisone 60 mg a day until all blood tests are normal', 'Low C3 may lag for months. His bones and height pay.'],
      ['-Hydroxychloroquine 400 mg a day alone', '11 mg/kg is too much and too slow for hemolysis.'],
    ]),
    step('At 13 he is on prednisone 15 mg because each step down brought fever. His height went from the 40th to the 10th percentile. What now?', [['Height', '10th percentile', 'low'], ['Weight', '42 kg'], ['Eye pressure', 'normal']], [
      ['-Accept it: disease control comes first', 'Growth lost in puberty does not return.'],
      ['-Growth hormone, with prednisone unchanged', 'It works poorly against steroids.'],
      ['+Ask about missed doses, then add belimumab', 'Approved from age 5. At 42 kg: 200 mg a week under the skin, or 10 mg/kg IV.'],
    ]),
    step('His father says: "He takes everything." Rafael looks at the floor. What do you do?', [], [
      ['-Order a drug level without telling him or his father about it', 'You learn a number and lose his trust.'],
      ['+Talk with him alone, ask how many he missed this week', '"The noon ones. Kids ask at school." You move everything to morning and evening.'],
      ['-Remind both how serious lupus is', 'He knows. Fear does not swallow tablets.'],
    ]),
    step('At 18: prednisone off for 2 years, height 25th percentile, UPCR 0.1. What protects him in the next two years?', [], [
      ['-A letter to an adult clinic, with the date left open for him to choose', 'The gap between clinics is where lupus comes back.'],
      ['-Stopping hydroxychloroquine as he is well', 'It is the reason he is well.'],
      ['+A named adult doctor and a shared first visit', 'Add his own refills and urine every 3 months. A planned handover in steps, as the ACR asks.'],
    ]),
  ], 'Count centimeters like complement. The drug that spares steroid is the one that lets a child grow.', ['sharesle', 'csle', 'bellabel', 'oni', 'acr24']),
];

const notConfirmed: string[] = [
  'Lupus nephritis: the results of BLISS-LN, AURORA 1, REGENCY, Euro-Lupus and ALMS come from abstracts; the trial papers were not open in full.',
  'Lupus nephritis: the 2018 class revision was read as an abstract and through a 2020 review that prints the classes and both indexes.',
  'Lupus nephritis: the levels at which a urine strip turns 1+ to 4+ (30, 100, 300 and 1,000 mg/dL) are the usual printed values and differ by maker.',
  'Lupus nephritis: the course of the simulated patients is a teaching model set to the EULAR marks, not to one trial.',
  'Antiphospholipid syndrome: the ISTH laboratory guidance of 2020 was read through a 2021 review by one of its authors.',
  'Antiphospholipid syndrome: no yearly clot rate for low-risk profiles was confirmed, so the tool shows none.',
  'Antiphospholipid syndrome: following heparin by an anti-Xa level when lupus anticoagulant lengthens the aPTT is standard laboratory advice, but no opened source states it.',
  'Antiphospholipid syndrome: the clotting times in the bench are model values; each laboratory has its own limits.',
  'Antiphospholipid syndrome: HYPATIA, the trial of hydroxychloroquine in pregnancy with antiphospholipid antibodies, had no published result where we searched (December 2026).',
  'Children: the FDA label for hydroxychloroquine in childhood lupus was not opened; 5 mg/kg of real weight comes from a pediatric review and the EULAR and SHARE texts.',
  'Children: PATCH, STOP BLOQ, the cardiac neonatal lupus registry and the skin registry were read as abstracts.',
  'Children: the curve for antibody crossing the placenta and the exact week-by-week share of heart block are drawings fitted to the published window, not measured data.',
];

export const DOMAIN: Domain = { sources, topics: [tLN, tAPS, tKid], questions: [...qLN, ...qAPS, ...qKid], flashcards: [...cLN, ...cAPS, ...cKid], cases: [...kLN, ...kAPS, ...kKid], notConfirmed };
