import type { CaseFile, CaseStep, Domain, Fact, Flashcard, Question, Source, Topic } from '../types';

// Small and medium vessel vasculitis: GPA and MPA, EGPA, polyarteritis nodosa and DADA2, Behcet and cryoglobulins.
const S = (id: string, label: string, year: number, url: string, note?: string): Source => ({ id: `vb-${id}`, label, year, url, ...(note ? { note } : {}) });
const F = (title: string, body: string, src: string[], extra: Pick<Fact, 'varies' | 'updated'> = {}): Fact => ({ title, body, src: src.map((s) => `vb-${s}`), ...extra });
const Q = (topic: string, n: number, stem: string, choices: string[], answer: number, why: string, src: string[]): Question => ({ id: `${topic}-${n}`, topic, stem, choices, answer, why, src: src.map((s) => `vb-${s}`) });
const C = (topic: string, cards: [string, string][]): Flashcard[] => cards.map(([front, back], i) => ({ id: `fc-${topic}-${i + 1}`, topic, front, back }));
type D = [string, string, ('high' | 'low')?];
/** A case step. The first letter of a choice marks it: "+" correct, "-" not. */
const step = (prompt: string, rows: D[], choices: [string, string][]): CaseStep => ({
  prompt, ...(rows.length ? { data: rows.map(([label, value, flag]) => ({ label, value, ...(flag ? { flag } : {}) })) } : {}),
  choices: choices.map(([t, feedback]) => ({ text: t.slice(1), feedback, ...(t[0] === '+' ? { correct: true } : {}) })),
});
const K = (topic: string, n: number, title: string, setting: string, steps: CaseStep[], takeaway: string, src: string[]): CaseFile => ({ id: `case-${topic}-${n}`, topic, title, setting, steps, takeaway, src: src.map((s) => `vb-${s}`) });

const ABS = 'abstract only';
const sources: Source[] = [
  S('chcc', 'Jennette JC and others. 2012 revised International Chapel Hill Consensus Conference nomenclature of vasculitides. Arthritis Rheum 2013', 2013, 'https://doi.org/10.1002/art.37715', 'names and definitions read in a reprinted table'),
  S('gpa22', 'Robson JC and others. 2022 ACR/EULAR classification criteria for granulomatosis with polyangiitis. Ann Rheum Dis 2022', 2022, 'https://doi.org/10.1136/annrheumdis-2021-221795', ABS),
  S('mpa22', 'Suppiah R and others. 2022 ACR/EULAR classification criteria for microscopic polyangiitis. Ann Rheum Dis 2022', 2022, 'https://doi.org/10.1136/annrheumdis-2021-221796', ABS),
  S('egpa22', 'Grayson PC and others. 2022 ACR/EULAR classification criteria for eosinophilic granulomatosis with polyangiitis. Ann Rheum Dis 2022', 2022, 'https://doi.org/10.1136/annrheumdis-2021-221794', ABS),
  S('acr', '2021 American College of Rheumatology and Vasculitis Foundation guideline for ANCA-associated vasculitis', 2021, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12327957/'),
  S('eular', 'Hellmich B and others. EULAR recommendations for ANCA-associated vasculitis: 2022 update. Ann Rheum Dis 2024', 2024, 'https://doi.org/10.1136/ard-2022-223764', ABS),
  S('kdigo', 'KDIGO 2024 clinical practice guideline for ANCA-associated vasculitis', 2024, 'https://kdigo.org/wp-content/uploads/2024/05/KDIGO-2024-ANCA-Vasculitis-Guideline.pdf'),
  S('anca17', 'Bossuyt X and others. Revised 2017 international consensus on ANCA testing. Nat Rev Rheumatol 2017', 2017, 'https://doi.org/10.1038/nrrheum.2017.140', ABS),
  S('ancameta', 'Guchelaar NAD and others. The value of ANCA testing for the diagnosis of ANCA-associated vasculitis: meta-analysis. Autoimmun Rev 2021', 2021, 'https://pubmed.ncbi.nlm.nih.gov/33197574/', ABS),
  S('endo', 'Van Gool and others. ANCA in infective endocarditis: systematic review. Clin Rheumatol 2022', 2022, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9485185/'),
  S('druganca', 'Drug-induced ANCA-associated vasculitis: review. Chin Med J 2019', 2019, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6940077/'),
  S('trojan', 'Pendergraft WF, Niles JL. Trojan horses: drug culprits associated with ANCA vasculitis. Curr Opin Rheumatol 2014', 2014, 'https://pubmed.ncbi.nlm.nih.gov/24276086/', ABS),
  S('rave', 'Stone JH and others. Rituximab versus cyclophosphamide for ANCA-associated vasculitis (RAVE). N Engl J Med 2010', 2010, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3137658/', ABS),
  S('rave18', 'Specks U and others. Efficacy of remission-induction regimens for ANCA-associated vasculitis (RAVE at 18 months). N Engl J Med 2013', 2013, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5953195/', ABS),
  S('pexivas', 'Walsh M and others. Plasma exchange and glucocorticoids in severe ANCA-associated vasculitis (PEXIVAS). N Engl J Med 2020', 2020, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7325726/'),
  S('pextab', 'Review with the standard and reduced glucocorticoid schedules of PEXIVAS, table 3', 2023, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10758519/table/t3', 'table only; the reduced schedule matches KDIGO 2024'),
  S('pexprot', 'PEXIVAS trial protocol and statistical plan (NCT00987389). ClinicalTrials.gov', 2016, 'https://cdn.clinicaltrials.gov/large-docs/89/NCT00987389/Prot_SAP_000.pdf'),
  S('lovas', 'Furuta S and others. Reduced-dose or high-dose glucocorticoids added to rituximab (LoVAS). JAMA 2021', 2021, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8170547/', ABS),
  S('mainrit', 'Guillevin L and others. Rituximab versus azathioprine for maintenance (MAINRITSAN). N Engl J Med 2014', 2014, 'https://doi.org/10.1056/NEJMoa1404231', ABS),
  S('ritaz', 'Smith RM and others. Rituximab versus azathioprine for relapsing ANCA-associated vasculitis (RITAZAREM). Ann Rheum Dis 2023', 2023, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10313987/', ABS),
  S('fda-avac', 'FDA. CDER proposes to withdraw approval of Tavneos (avacopan). Page current December 14, 2026', 2026, 'https://www.fda.gov/drugs/drug-alerts-and-statements/cder-proposes-withdraw-approval-tavneos'),
  S('amgen', 'Amgen. Tavneos information for prescribers, updated July 24, 2026', 2026, 'https://www.amgen.com/tavneos-prescribers', 'manufacturer page'),
  S('advocate', 'Avacopan for the treatment of ANCA-associated vasculitis (ADVOCATE). N Engl J Med 2021. Retracted June 29, 2026', 2021, 'https://pubmed.ncbi.nlm.nih.gov/33596356/', 'retracted; cited only to show its status'),
  S('ritux', 'Rituxan (rituximab) prescribing information. DailyMed', 2026, 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=b172773b-3905-4a1c-ad95-bab4b6126563'),
  S('peprs', 'Rituximab pediatric drug development in GPA and MPA (PePRS trial data). Clin Transl Sci 2022', 2022, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9468568/'),
  S('printo', 'Ozen S and others. EULAR/PRINTO/PRES criteria for childhood vasculitis: Ankara 2008. Ann Rheum Dis 2010', 2010, 'https://pubmed.ncbi.nlm.nih.gov/20413568/', ABS),
  S('aagn', 'Ren Y, Zhao Y. Diagnosis and latest treatment strategies of ANCA-associated glomerulonephritis. Biomed Rep 2025', 2025, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11904763/'),
  S('ndt', 'ANCA-associated vasculitis: treatment standard. Nephrol Dial Transplant 2024', 2024, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11210069/'),
  S('egparev', 'Eosinophilic granulomatosis with polyangiitis: advances in pathogenesis, diagnosis and treatment. Front Med 2023', 2023, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10193253/'),
  S('egpa383', 'Comarmond C and others. EGPA: characteristics and long-term follow-up of 383 patients. Arthritis Rheum 2013', 2013, 'https://pubmed.ncbi.nlm.nih.gov/23044708/', ABS),
  S('egpaguide', 'Emmi G and others. Evidence-based guideline for the diagnosis and management of EGPA. Nat Rev Rheumatol 2023', 2023, 'https://doi.org/10.1038/s41584-023-00958-w', ABS),
  S('ffs09', 'Guillevin L and others. The Five-Factor Score revisited. Medicine (Baltimore) 2011', 2011, 'https://pubmed.ncbi.nlm.nih.gov/21200183/', ABS),
  S('mirra', 'Wechsler ME and others. Mepolizumab or placebo for EGPA (MIRRA). N Engl J Med 2017', 2017, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5548295/', ABS),
  S('mandara', 'Wechsler ME and others. Benralizumab versus mepolizumab for EGPA (MANDARA). N Engl J Med 2024', 2024, 'https://doi.org/10.1056/NEJMoa2311155', ABS),
  S('reovas', 'Rituximab versus conventional therapy for remission induction in EGPA (REOVAS). Ann Intern Med 2025', 2025, 'https://doi.org/10.7326/ANNALS-24-03947', ABS),
  S('nucala', 'Nucala (mepolizumab) prescribing information, FDA', 2025, 'https://www.accessdata.fda.gov/drugsatfda_docs/label/2025/761122s022lbl.pdf'),
  S('fasenra', 'Fasenra (benralizumab) prescribing information, FDA', 2026, 'https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/761070s023lbl.pdf'),
  S('hes', 'HES and EGPA: two sides of the same coin. Mayo Clin Proc 2023', 2023, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10348452/'),
  S('egpakids', 'Zwerina J and others. Churg-Strauss syndrome in childhood: systematic review. Semin Arthritis Rheum 2009', 2009, 'https://pubmed.ncbi.nlm.nih.gov/18639318/', ABS),
  S('acrpan', '2021 American College of Rheumatology and Vasculitis Foundation guideline for polyarteritis nodosa', 2021, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12326507/'),
  S('pan348', 'Pagnoux C and others. Clinical features and outcomes in 348 patients with polyarteritis nodosa. Arthritis Rheum 2010', 2010, 'https://pubmed.ncbi.nlm.nih.gov/20112401/', ABS),
  S('hbvpan', 'Guillevin L and others. Hepatitis B virus-associated polyarteritis nodosa: 115 patients. Medicine (Baltimore) 2005', 2005, 'https://pubmed.ncbi.nlm.nih.gov/16148731/', ABS),
  S('mypan', 'Brogan PA and others. Mycophenolate mofetil versus cyclophosphamide in childhood polyarteritis nodosa (MYPAN). Arthritis Rheumatol 2021', 2021, 'https://discovery.ucl.ac.uk/id/eprint/10125340', ABS),
  S('medkids', 'Medium-size-vessel vasculitis in children. Pediatr Nephrol 2010', 2010, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2908435/'),
  S('dada23', 'Evaluation and management of deficiency of adenosine deaminase 2: international consensus statement. JAMA Netw Open 2023', 2023, 'https://discovery.ucl.ac.uk/id/eprint/10171299/'),
  S('dadatnf', 'Ombrello AK and others. Treatment strategies for deficiency of adenosine deaminase 2. N Engl J Med 2019', 2019, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7372950/'),
  S('dada14', 'Zhou Q and others. Early-onset stroke and vasculopathy associated with mutations in ADA2. N Engl J Med 2014', 2014, 'https://doi.org/10.1056/NEJMoa1307361', ABS),
  S('pandada', 'Polyarteritis nodosa and DADA2: shared genealogy, generations apart. Clin Immunol 2020', 2020, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7387119/'),
  S('fmd', 'Fibromuscular dysplasia: what the angiogram shows. J Am Heart Assoc review', 2014, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4338712/'),
  S('icbd', 'International Criteria for Behcet Disease (ICBD): study of 27 countries. J Eur Acad Dermatol Venereol 2014', 2014, 'https://doi.org/10.1111/jdv.12107', ABS),
  S('eular25', 'EULAR recommendations for the management of Behcet syndrome: 2025 update. Ann Rheum Dis 2026', 2026, 'https://doi.org/10.1016/j.ard.2026.02.009', ABS),
  S('rnow', 'RheumNow. The 12 recommendations of the EULAR 2025 update on Behcet syndrome', 2026, 'https://rheumnow.com/news/eular-2025-update-behcets-syndrome', 'news summary of the guideline'),
  S('vascbs', 'Emerging advances in vascular Behcet syndrome. Curr Opin Rheumatol 2026', 2026, 'https://pubmed.ncbi.nlm.nih.gov/42937038/', ABS),
  S('eular18', 'The 2018 EULAR recommendations for Behcet syndrome, reviewed by Lisitsyna TA and others. 2019', 2019, 'https://core.ac.uk/download/441010184.pdf', 'review in Russian of the 2018 recommendations'),
  S('bdrev', 'Behcet disease. Orphanet J Rare Dis 2012', 2012, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3472229/'),
  S('bdpai', 'Hamuryudan V and others. Pulmonary artery involvement in Behcet syndrome: effects of anti-TNF treatment. Semin Arthritis Rheum 2015', 2015, 'https://pubmed.ncbi.nlm.nih.gov/26190564/', ABS),
  S('aprem', 'Hatemi G and others. Trial of apremilast for oral ulcers in Behcet syndrome. N Engl J Med 2019', 2019, 'https://doi.org/10.1056/NEJMoa1816594', ABS),
  S('otezla', 'Otezla (apremilast) prescribing information, September 2026. DailyMed', 2026, 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=f6b1f516-4972-4d82-bced-113e47b41cc5'),
  S('colch', 'Yurdakul S and others. A double-blind trial of colchicine in Behcet syndrome. Arthritis Rheum 2001', 2001, 'https://pubmed.ncbi.nlm.nih.gov/11710724/', ABS),
  S('pedbd', 'Validation of the pediatric Behcet disease classification criteria. Rheumatology 2024', 2024, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11636558/'),
  S('iran', 'Shahram F and others. Paediatric Behcet disease in Iran: 204 cases. Clin Exp Rheumatol 2018', 2018, 'https://pubmed.ncbi.nlm.nih.gov/29998839/', ABS),
  S('ha20', 'Clinical phenotypes in haploinsufficiency of A20 (HA20). Front Immunol 2020', 2020, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7546856/'),
  S('cryotest', 'Cryoglobulin test and cryoglobulinemia hepatitis C virus related. Mediterr J Hematol Infect Dis 2017', 2017, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5224812/'),
  S('cryorev', 'The wide spectrum of cryoglobulinemic vasculitis and therapeutic advancements. Clin Exp Med 2022', 2022, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8960698/'),
  S('cryodaa', 'Persistence of cryoglobulinemic vasculitis after hepatitis C cure. J Clin Med 2022', 2022, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8878349/'),
  S('cryoc4', 'Mixed cryoglobulinemia. Orphanet J Rare Dis 2008', 2008, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2569912/'),
  S('urtv', 'Urticarial vasculitis. Int J Womens Dermatol 2021', 2021, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8243153/'),
  S('lcv', 'Leukocytoclastic vasculitis: an early skin biopsy makes a difference. Cureus 2020', 2020, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7263727/', 'case report with a short review'),
];

const topics: Topic[] = [];
const questions: Question[] = [];
const flashcards: Flashcard[] = [];
const cases: CaseFile[] = [];
const add = (t: Topic, q: Question[], c: Flashcard[], k: CaseFile[]) => { topics.push(t); questions.push(...q); flashcards.push(...c); cases.push(...k); };

/* ───────── 1. GPA and MPA ───────── */
{
  const t = 'anca-vasculitis';
  add({
    id: t, name: 'GPA and MPA', short: 'GPA, MPA', pillar: 'vessel', hue: 352, icon: 'Wind',
    oneLiner: 'Two small vessel diseases that can take a kidney in weeks: read the ANCA, find the bleeding, start treatment the same day.',
    bigIdeas: [
      'ANCA is an antibody against neutrophil enzymes. PR3 points to GPA, MPO to MPA, and the target predicts relapse better than the name.',
      'Urine with blood and red cell casts plus a rising creatinine is an emergency. Do not wait for the biopsy to treat.',
      'Rituximab or cyclophosphamide with steroids brings remission. The steroid part can be halved early.',
      'Remission is the middle of the story. PR3 disease comes back, and rituximab every 6 months keeps it away best.',
      'A positive ANCA with a murmur is endocarditis until blood cultures say otherwise.',
      'Children get the same disease with more nose collapse, airway narrowing and kidney damage.',
    ],
    tools: ['anca-lab', 'aav-points', 'crescent-race', 'steroid-arms', 'relapse-watch'],
    facts: [
      F('The words', '- ANCA: anti-neutrophil cytoplasmic antibody.\n- PR3 and MPO: proteinase 3 and myeloperoxidase, the two enzymes it targets.\n- GPA (granulomatosis with polyangiitis): necrotizing granulomas of the nose, sinuses and lungs plus small vessel vasculitis.\n- MPA (microscopic polyangiitis): the same vasculitis without granulomas.\n- Pauci-immune: almost no antibody or complement on kidney immunofluorescence.\n- Crescent: cells filling the space around the glomerular tuft.\n- Pulmonary capillaritis: inflamed lung capillaries that bleed into the air spaces.\nMechanism: ANCA binds PR3 or MPO on primed neutrophils, they fire inside small vessels, and the wall dies. Torn glomeruli leak fibrin and crescents form.', ['chcc', 'gpa22', 'mpa22', 'druganca']),
      F('Which organs', '- Nose and sinuses: crusts, blood, septal hole, saddle nose (GPA).\n- Airway: subglottic stenosis, heard as stridor or a new hoarse voice (GPA).\n- Ear: conductive or nerve hearing loss.\n- Lung: nodules and cavities in GPA, fibrosis in MPA, bleeding in both.\n- Kidney: about 90 in 100 with MPA and 70 in 100 with GPA.\n- Nerve, skin and eye: foot drop, purpura, scleritis, a mass behind the eye.', ['aagn', 'gpa22', 'mpa22', 'egparev']),
      F('Reading the ANCA', '- Test PR3 and MPO by immunoassay first. The fluorescence pattern (c-ANCA, p-ANCA) is no longer required.\n- PR3 immunoassay: sensitivity 80 to 87%, specificity 97 to 98%.\n- MPO immunoassay: sensitivity about 58%, specificity about 96%.\n- PR3 is found in 80 to 95% of GPA, MPO in 70 to 80% of MPA.\n- A negative test never rules out disease in one organ, and a positive one needs a matching illness.', ['anca17', 'ancameta', 'egparev']),
      F('Positive for another reason', '- Infective endocarditis: ANCA in 18 to 43%, mostly PR3, with low complement in about 68%. Take blood cultures before steroids.\n- Drugs: propylthiouracil (about 90% of the thyroid drug cases), hydralazine, minocycline, cocaine cut with levamisole. Clues: both PR3 and MPO, a very high MPO titer, antihistone antibodies.\n- Anti-GBM disease can travel with ANCA: send both tests in any lung and kidney bleed.', ['endo', 'druganca', 'trojan', 'kdigo']),
      F('Classification points, 2022', 'Only after a small or medium vessel vasculitis is diagnosed and mimics are excluded.\n- GPA, 5 or more: PR3 +5, nose +3, cartilage +2, lung nodules or cavity +2, granuloma +2, hearing +1, sinus imaging +1, pauci-immune nephritis +1, MPO -1, eosinophils 1,000/uL or more -4. Sensitivity 93%, specificity 94%.\n- MPA, 5 or more: MPO +6, nephritis +3, lung fibrosis +3, nose -3, PR3 -1, eosinophils -4. Sensitivity 91%, specificity 94%.', ['gpa22', 'mpa22'], { updated: 'Updated 2022' }),
      F('Organ-threatening disease: induction', '- Rituximab 375 mg/m2 once a week for 4 weeks, or 1,000 mg on days 1 and 15.\n- Or cyclophosphamide IV 15 mg/kg at weeks 0, 2, 4, 7, 10 and 13: 12.5 mg/kg from age 60, 10 mg/kg from 70, and 2.5 mg/kg less if GFR is under 30. The PEXIVAS protocol caps a pulse at 1.2 g.\n- US guidance prefers rituximab. In RAVE 64 of 100 were in remission off prednisone at 6 months, against 53 of 100 on cyclophosphamide; after a relapse 67 against 42. By 18 months 39 against 33 were still in remission.\n- Rapidly failing kidneys: some centers still prefer or add cyclophosphamide.', ['acr', 'kdigo', 'pexprot', 'rave', 'rave18', 'eular'], { varies: true }),
      F('Steroids: halve them in week 2', 'Methylprednisolone IV for 1 to 3 days (1 to 3 g in total), then prednisone by weight. At 50 to 75 kg: 60 mg in week 1, 30 mg in week 2, 25 mg in weeks 3 and 4, down to 5 mg by week 15.\n- PEXIVAS: death or kidney failure 27.9% on the reduced schedule, 25.5% on the standard one. Serious infection in the first year 27.2% against 33.0%.\n- LoVAS: starting at 0.5 mg/kg did as well as 1 mg/kg in people without severe kidney disease or lung bleeding.', ['pexivas', 'kdigo', 'pextab', 'lovas']),
      F('Plasma exchange: for a few', 'It did not lower death or kidney failure in PEXIVAS (28.4% against 31.0%; hazard ratio 0.86, 0.65 to 1.13), and it adds infections. Consider it for:\n- creatinine above 3.4 mg/dL (300 umol/L), dialysis, or a fast rise\n- lung bleeding with low oxygen\n- anti-GBM antibodies as well: add it.\nThe usual course is 7 exchanges in 14 days. US guidance advises against routine use; KDIGO is a little more open.', ['pexivas', 'kdigo', 'acr'], { varies: true }),
      F('Avacopan: status in December 2026', 'An oral blocker of the C5a receptor, approved in 2021 to go with rituximab or cyclophosphamide.\n- Its key trial, ADVOCATE, was retracted on June 29, 2026.\n- The FDA drug center proposed on April 27, 2026 to withdraw approval: effect not shown, and serious liver injury including vanishing bile ducts, some fatal.\n- It is still sold while the company asks for a hearing. The FDA asks clinicians to discuss other treatments. Older guidelines that list it predate all this.', ['fda-avac', 'advocate', 'amgen'], { updated: 'Pending, December 2026' }),
      F('Keeping remission', '- Rituximab 500 mg twice, two weeks apart, then 500 mg every 6 months. MAINRITSAN: major relapse by month 28 in 5 of 100 against 29 of 100 on azathioprine.\n- After a relapse, 1,000 mg every 4 months beat azathioprine (hazard ratio 0.41).\n- Azathioprine 1.5 to 2 mg/kg a day or methotrexate if rituximab does not fit.\n- Dose by the calendar, not by ANCA titer or B cells.\n- KDIGO: 18 months to 4 years. Relapse is likelier with PR3, GPA, nose disease, a past relapse, or steroids stopped.', ['mainrit', 'ritaz', 'acr', 'kdigo']),
      F('Protect the patient', '- Hepatitis B tests before rituximab (boxed warning).\n- Pneumocystis prevention during treatment and for at least 6 months after rituximab.\n- IgG at the start and every 6 months. Replace it when IgG is under 300 mg/dL (3 g/L) with repeated severe infections.\n- Vaccines before rituximab where time allows. Bone, blood pressure and glucose while on steroids. Details in [[before-you-suppress]] and [[biologics-jak]].', ['ritux', 'kdigo', 'acr']),
      F('Outlook', 'Untreated, 80 of 100 died within a year. Now 80 to 90 of 100 reach remission, 5-year mortality is 10 to 20%, and more than 20% of those with kidney disease need dialysis or a transplant by 5 years. Infection and heart disease now kill more often than the vasculitis. A creatinine that is high on day 1 is the strongest warning.', ['ndt', 'aagn']),
      F('Children and teens', '- Child GPA by the PRINTO rules: 3 of 6 (granuloma, upper airway, larynx or trachea, lung, ANCA, kidney).\n- More nose deformity, subglottic stenosis and kidney disease than adults.\n- Rituximab is labeled from age 2: methylprednisolone 30 mg/kg (maximum 1 g) daily for 3 days, then 375 mg/m2 weekly for 4 weeks. Follow-up 250 mg/m2 twice, two weeks apart, then every 6 months.\n- KDIGO prefers rituximab in the young to spare fertility.\n- Low IgG lasts longer in some children: keep measuring.', ['printo', 'peprs', 'ritux', 'kdigo']),
    ],
    traps: [
      'Calling months of bloody crusts "sinusitis" and never dipping the urine.',
      'Starting steroids for a positive PR3 without blood cultures in a person with fever and a murmur.',
      'Waiting for the kidney biopsy before the first methylprednisolone dose while creatinine climbs.',
      'Reading hemoptysis as required for lung bleeding. A falling hemoglobin with new infiltrates is enough to look.',
      'Treating a rising ANCA titer alone.',
      'Following a 2024 guideline line on avacopan without checking the 2026 status.',
    ],
  }, [
    Q(t, 1, 'A 58-year-old man has had 3 months of bloody nasal crusts, hearing loss on the left and tiredness. Creatinine rose from 1.1 to 2.6 mg/dL in 3 weeks. Urine: blood 3+, red cell casts. PR3 is strongly positive and blood cultures are negative. What should happen today?', ['Repeat creatinine and ANCA in 2 weeks', 'Methylprednisolone IV now, with rituximab to follow', 'Oral prednisone alone until the biopsy is read', 'Seven plasma exchanges, then decide on drugs'], 1, 'This is rapidly progressive glomerulonephritis in GPA: each day costs glomeruli, so steroids start now and rituximab or cyclophosphamide follows. Prednisone alone does not hold organ-threatening disease, and plasma exchange is an extra for creatinine above 3.4 mg/dL, dialysis or hypoxemic lung bleeding, never a replacement for drugs.', ['acr', 'kdigo']),
    Q(t, 2, 'Which finding in a person with a positive PR3 test should most make you stop and look for a different diagnosis before giving steroids?', ['Nasal septal perforation', 'Lung nodules with cavities', 'Low C3 and a new murmur', 'Red cell casts in urine'], 2, 'Infective endocarditis carries ANCA in roughly a quarter of cases, mostly PR3, and low complement in about two thirds. ANCA vasculitis usually leaves complement normal. The other three findings all fit GPA, though cavities also need infection excluded.', ['endo']),
    Q(t, 3, 'In PEXIVAS, what did cutting the steroid dose by about half from week 2 change?', ['Fewer serious infections, similar death or kidney failure', 'More deaths, fewer infections', 'More relapses and more dialysis, with the same number of infections', 'Nothing at all in either direction'], 0, 'Death or kidney failure was 27.9% against 25.5%, within the agreed margin, while serious infection hit 27.2% against 33.0% of people in the first year. That is why guidelines now advise the reduced schedule. Relapse and dialysis did not differ in a way that favors high doses.', ['pexivas']),
    Q(t, 4, 'A 9-year-old girl has saddle nose deformity, stridor with exercise, PR3 antibodies and microscopic hematuria. Her family asks which first treatment spares fertility and has a pediatric label. Which one?', ['Mycophenolate mofetil', 'Daily oral cyclophosphamide for 6 months, then azathioprine', 'Avacopan', 'Rituximab 375 mg/m2 weekly for 4 weeks'], 3, 'Rituximab is labeled for GPA and MPA from 2 years of age and does not harm the ovary the way cyclophosphamide can. Avacopan has no child label and its approval is under review. Mycophenolate relapses more in PR3 disease.', ['ritux', 'kdigo', 'fda-avac']),
    Q(t, 5, 'A 66-year-old woman reached remission of PR3 vasculitis on cyclophosphamide. Which plan gave the fewest major relapses in the trial of people like her?', ['Azathioprine until month 22', 'Rituximab 500 mg at set times to month 18', 'No drug, with a monthly ANCA titer to time the next course', 'Prednisone 10 mg a day alone'], 1, 'In MAINRITSAN major relapse by month 28 was 5% with rituximab and 29% with azathioprine. ANCA titers do not say well when to treat, so the guideline prefers scheduled doses. Steroid alone was not a trial arm and brings its own harm.', ['mainrit', 'acr']),
    Q(t, 6, 'A 47-year-old woman takes propylthiouracil for Graves disease. She has arthralgia, purpura and hematuria. MPO is very high and PR3 is also positive. What is the first step?', ['Double the drug: the thyroid is driving it', 'Add methotrexate and keep the drug', 'Give rituximab and keep the drug', 'Stop propylthiouracil and test the kidney'], 3, 'Propylthiouracil causes about nine in ten thyroid drug cases of ANCA vasculitis, and double positivity is a clue to a drug. Stopping it is the treatment, with immunosuppression added if organs are at risk. Any plan that keeps the drug keeps the cause.', ['druganca', 'trojan']),
    Q(t, 7, 'Before the first rituximab infusion for MPA, which test carries a boxed warning if it is skipped?', ['Hepatitis B surface antigen and core antibody', 'Echocardiogram', 'Thiopurine enzyme level (TPMT) and gene test', 'Eye examination'], 0, 'Rituximab can reactivate hepatitis B, with liver failure and death, so the label asks for testing in everyone. The thiopurine enzyme matters for azathioprine, eye checks for hydroxychloroquine, and an echocardiogram for EGPA or suspected endocarditis.', ['ritux']),
  ], C(t, [
    ['ANCA', 'Anti-neutrophil cytoplasmic antibody. Main targets: PR3 (c-ANCA pattern) and MPO (p-ANCA pattern).'],
    ['GPA against MPA in one line', 'GPA: granulomas, nose, sinuses, PR3. MPA: no granulomas, kidney and lung fibrosis, MPO.'],
    ['Pauci-immune glomerulonephritis', 'Crescents with almost no immunoglobulin or complement on staining. Think ANCA.'],
    ['Rituximab induction, two schedules', '375 mg/m2 weekly x 4, or 1,000 mg on days 1 and 15.'],
    ['Rituximab follow-up dose, adult and child', 'Adult 500 mg, child 250 mg/m2: two doses 2 weeks apart, then every 6 months.'],
    ['When is plasma exchange considered in ANCA vasculitis?', 'Creatinine above 3.4 mg/dL, dialysis, fast rise, hypoxemic lung bleeding, or anti-GBM overlap.'],
    ['PEXIVAS steroid lesson', 'Halve the dose in week 2: same death or kidney failure, fewer serious infections.'],
    ['Drugs that cause ANCA vasculitis', 'Propylthiouracil, hydralazine, minocycline, cocaine with levamisole.'],
    ['Saddle nose plus stridor in a child', 'GPA with cartilage loss and subglottic stenosis until shown otherwise.'],
    ['GPA 2022 criteria: the two heaviest items', 'PR3 or c-ANCA +5 and eosinophils 1,000/uL or more -4. Cut-off 5.'],
  ]), [
    K(t, 1, 'The nose that would not heal', 'Pediatric clinic, then the ward. Marisol, 13, lives with her grandmother in Lake Worth and plays clarinet.', [
      step('Marisol has had bloody nasal crusts for 10 weeks and three antibiotic courses. Her bridge looks flatter than on her school photo. She gets noisy breathing on stairs. What do you add to the examination now?', [['Temperature', '37.6 C'], ['Blood pressure', '134/86 mmHg', 'high'], ['Oxygen saturation', '98%'], ['Voice', 'hoarse for 1 month']], [
        ['+Urine dipstick and creatinine today', 'Right. High blood pressure in a teen with nasal destruction: the silent organ is the kidney.'],
        ['-A fourth antibiotic, review in 2 weeks', 'Ten weeks of bloody crusts with a changing nose is not bacterial sinusitis any more.'],
        ['-Allergy testing', 'Allergy does not collapse cartilage or raise blood pressure.'],
        ['-Sleep study', 'The noise comes on stairs while awake. It is an airway narrowing.'],
      ]),
      step('Tests come back. Which reading fits best?', [['Urine', 'blood 3+, protein 2+', 'high'], ['Creatinine', '1.4 mg/dL', 'high'], ['PR3', '148 U/mL (under 3)', 'high'], ['MPO', 'negative'], ['C3 and C4', 'normal'], ['Blood cultures', 'no growth']], [
        ['-Lupus nephritis', 'Complement is normal and nasal destruction is not lupus.'],
        ['-Post-infectious nephritis after a strep throat', 'C3 would usually be low, and PR3 this high with cartilage loss points elsewhere.'],
        ['+GPA with active nephritis', 'Right. She meets the child rules: upper airway, larynx, ANCA and kidney make 4 of 6.'],
        ['-IgA vasculitis', 'No purpura and no belly pain, and it does not eat cartilage.'],
      ]),
      step('She weighs 45 kg, body surface 1.4 m2. Biopsy: crescents in 6 of 18 glomeruli, no immune deposits. What is the plan?', [], [
        ['-Prednisone alone until relapse', 'Organ-threatening disease needs a second drug from the start.'],
        ['-Methotrexate 15 mg weekly', 'That is for disease that threatens no organ. Kidney disease does.'],
        ['-Dilate the airway first, and hold all drugs until it has healed', 'Inflamed subglottic tissue is treated with immunosuppression first; dilation is for fixed scar or danger.'],
        ['+IV steroid x 3 days, rituximab 525 mg weekly x 4', 'Right. 375 mg/m2 x 1.4 m2 = 525 mg. The label asks for 30 mg/kg of methylprednisolone, maximum 1 g, on 3 days first.'],
      ]),
      step('Six months later she is well on prednisone 5 mg. IgG is 420 mg/dL (low for age). No infections. What now?', [['Creatinine', '0.8 mg/dL'], ['Urine', 'trace protein'], ['IgG', '420 mg/dL', 'low']], [
        ['-Stop rituximab for good', 'PR3 disease with an airway and a kidney relapses. A low IgG without infections is a reason to watch.'],
        ['+Rituximab on schedule, IgG again in 3 to 6 months', 'Right. Keep the schedule, keep Pneumocystis prevention going, and track IgG and infections.'],
        ['-Start monthly IgG infusions today for life', 'Replacement is for repeated severe infections, above all under 300 mg/dL.'],
        ['-Repeat PR3 every week and dose only when it rises', 'Titers do not time doses well. The calendar does.'],
      ]),
      step('At 16 she wants a new nose for graduation. When?', [], [
        ['+After a long quiet period, with a surgeon who knows GPA', 'Right. The guideline supports reconstruction in sustained remission if she wants it.'],
        ['-Now, while on treatment', 'Grafts in active or barely quiet disease may be lost.'],
        ['-Never: surgery on the nose or airway is unsafe in anyone with GPA', 'Reconstruction works for many once the disease has been quiet.'],
      ]),
    ], 'Bloody crusts, a sinking bridge and noisy breathing are one disease. Dip the urine the first time you think of it.', ['printo', 'ritux', 'acr', 'peprs']),
    K(t, 2, 'Six days of coughing blood', 'Emergency department in West Palm Beach. Mr. Desrosiers, 71, retired bus driver, hydralazine for 3 years.', [
      step('He is short of breath and pale. The chest film shows patchy shadows in both lungs. Hemoglobin was 12.9 last month. What does the drop suggest?', [['Oxygen saturation', '86% on room air', 'low'], ['Hemoglobin', '7.8 g/dL', 'low'], ['Creatinine', '4.6 mg/dL', 'high'], ['Urine', 'red cell casts', 'high'], ['Temperature', '37.2 C']], [
        ['-Community pneumonia', 'It does not drop hemoglobin by 5 g or make red cell casts.'],
        ['-Heart failure from anemia', 'It explains neither the casts nor the speed.'],
        ['-Iron deficiency anemia with a bad bronchitis', 'Too fast, and the kidney is in it.'],
        ['+Alveolar bleeding from capillaritis', 'Right. New infiltrates, a hemoglobin fall and nephritis: a pulmonary renal syndrome.'],
      ]),
      step('Which blood tests must be sent before the first infusion?', [], [
        ['-ANA alone', 'Lupus is possible, but one test cannot cover this picture.'],
        ['-Rheumatoid factor and uric acid', 'Neither changes today.'],
        ['+PR3, MPO, anti-GBM, cultures, hepatitis B', 'Right, with C3, C4 and hepatitis C in the same draw. Anti-GBM changes the plan the same day, cultures guard against endocarditis, hepatitis B matters for rituximab.'],
        ['-None yet: wait until the kidney biopsy has been read', 'Blood takes a minute. Waiting costs glomeruli.'],
      ]),
      step('MPO is above 800 units, PR3 weakly positive, antihistone antibodies positive, anti-GBM negative. He needs high-flow oxygen. Best plan?', [], [
        ['-Stop hydralazine and watch', 'Stopping is needed, but this much organ damage also needs treatment.'],
        ['+Stop hydralazine, pulse steroid plus a second drug', 'Right: cyclophosphamide or rituximab. With creatinine above 3.4 and hypoxemic bleeding, discuss plasma exchange too.'],
        ['-Continue hydralazine and start prednisone 60 mg a day', 'The likely cause stays on board.'],
        ['-Antibiotics for 5 days, then reassess', 'Cover infection if you must, but do not delay the rest.'],
      ]),
      step('The team picks IV cyclophosphamide. He is 71, 80 kg, GFR 12. What dose per pulse?', [], [
        ['+600 mg (7.5 mg/kg)', 'Right. 10 mg/kg at 70, minus 2.5 mg/kg for GFR under 30, is 7.5 mg/kg.'],
        ['-1,200 mg (15 mg/kg)', 'That is the dose for someone under 60 with a working kidney.'],
        ['-800 mg (10 mg/kg)', 'Right for age, but the kidney cut is missing.'],
      ]),
      step('Two years on he has GFR 31, no blood in the urine and no treatment for 6 months. MPO is again weakly positive. What do you do?', [['Urine', 'no blood'], ['Creatinine', '2.1 mg/dL, stable'], ['MPO', '9 U/mL (under 5)', 'high']], [
        ['-Restart cyclophosphamide', 'There is no active disease to treat.'],
        ['-Plasma exchange every week until MPO is negative again', 'It treats a number.'],
        ['+Watch urine and creatinine, no hydralazine for life', 'Right. An antibody alone is not a relapse. In drug-induced disease the cause is the main thing to avoid.'],
      ]),
    ], 'A fall in hemoglobin with new lung shadows and casts is bleeding lungs and dying glomeruli. Take the drug history first, treat the same day, and dose by age and kidney.', ['kdigo', 'druganca', 'pexivas', 'trojan']),
  ]);
}

/* ───────── 2. EGPA ───────── */
{
  const t = 'egpa';
  add({
    id: t, name: 'EGPA: asthma, eosinophils, vessels', short: 'EGPA', pillar: 'vessel', hue: 100, icon: 'Wind',
    oneLiner: 'Late asthma that never settles, polyps, then eosinophils in the blood, nerve and heart.',
    bigIdeas: [
      'The story takes years: nose and asthma, then eosinophils, then vessels. Catch it before the third act.',
      'An eosinophil count of 1,000/uL or more in a person with asthma deserves a question, not a shrug.',
      'ANCA is positive in only about a third, almost always MPO. A negative test does not end the search.',
      'The heart kills. Every patient gets an ECG, troponin and echocardiogram, with or without symptoms.',
      'Look for worms before steroids: Strongyloides can kill a treated patient.',
      'Severe disease gets cyclophosphamide or rituximab. The rest gets steroids and an IL-5 blocker.',
    ],
    tools: ['eos-journey', 'eos-causes', 'ffs-plan'],
    facts: [
      F('The words', '- EGPA: eosinophilic granulomatosis with polyangiitis, once called Churg-Strauss syndrome: asthma, eosinophils and small vessel vasculitis with granulomas.\n- Eosinophilia: above 500/uL. Hypereosinophilia: 1,500/uL or more.\n- HES (hypereosinophilic syndrome): lasting hypereosinophilia with organ damage and no other cause.\n- Mononeuritis multiplex: one named nerve after another fails.\n- IL-5: the signal that makes and keeps eosinophils; mepolizumab binds it, benralizumab binds its receptor.\nTwo engines: eosinophils poison heart, lung and gut; ANCA drives neutrophils against vessels in nerve and kidney. Most people have some of both.', ['chcc', 'hes', 'fasenra', 'egparev']),
      F('Three acts', '- Act 1: chronic rhinosinusitis, polyps and asthma that starts in adult life, on average 9 years before the vasculitis.\n- Act 2: high blood eosinophils, shifting lung shadows, gut or heart infiltration.\n- Act 3: vasculitis: nerve, purpura, kidney.\nThe acts overlap, and some people skip one.', ['egparev', 'egpa383']),
      F('How often each organ', 'In 383 people (mean age 50): asthma 91%, nerve 51%, ear, nose and throat 48%, skin 40%, lung shadows 39%, heart muscle disease 16%.', ['egpa383']),
      F('ANCA splits the disease', 'Positive in 31% of that cohort, mostly MPO.\n- Positive: more nerve, nose and kidney disease; relapse 35% against 23%.\n- Negative: more heart disease; death 12.5% against 5.6%.', ['egpa383', 'egparev']),
      F('Classification points, 2022', 'Needs 6 or more, after vasculitis is diagnosed and mimics are excluded.\n- eosinophils 1,000/uL or more at any time +5\n- obstructive airway disease +3\n- nasal polyps +3\n- eosinophils in tissue outside vessels +2\n- mononeuritis multiplex or motor neuropathy +1\n- PR3 or c-ANCA -3\n- blood in the urine -1\nSensitivity 85%, specificity 99%.', ['egpa22'], { updated: 'Updated 2022' }),
      F('What else raises eosinophils this much', '- Worms: Strongyloides and Toxocara serology, by travel and birthplace.\n- Drugs, with rash, fever and liver enzymes (DRESS).\n- Allergic bronchopulmonary aspergillosis: asthma, very high IgE, Aspergillus antibodies, central bronchiectasis.\n- HES: no asthma, no ANCA. The PDGFRA gene fusion form answers to imatinib.\n- Leukemia and lymphoma.', ['egparev', 'hes']),
      F('First visit bundle', 'Eosinophil count off steroids if possible, ANCA, creatinine and urine, IgE, parasite serology, ECG, troponin, BNP and an echocardiogram for everyone, heart MRI if any is abnormal, chest CT, and a biopsy of the easiest affected tissue. The echocardiogram is advised even without heart symptoms.', ['acr', 'egparev', 'egpaguide']),
      F('Five-Factor Score', '- 1996 version, 1 point each: urine protein over 1 g a day, creatinine over 1.58 mg/dL, gut, heart muscle, brain. 5-year death: 12% at 0, 26% at 1, 46% at 2 or more.\n- 2009 version, 1 point each: age over 65, heart, gut, creatinine 1.7 mg/dL (150 umol/L) or more, and NO nose or ear disease. 5-year death: 9%, 21%, 40%.\n- Nerve disease, lung bleeding and eye disease are severe too, though no version counts them.', ['egparev', 'acr', 'ffs09']),
      F('Severe disease: first months', 'Heart, brain, gut, kidney, lung bleeding or a fulminant neuropathy: high-dose steroid (often IV pulses) plus cyclophosphamide or rituximab. US guidance leans to cyclophosphamide when the heart is involved. REOVAS (105 people): remission at day 180 in 63.5% on rituximab and 60.4% on usual treatment, so rituximab was not better.', ['acr', 'reovas'], { updated: 'Updated 2025' }),
      F('Not severe', 'Steroid plus mepolizumab first, ahead of methotrexate or azathioprine.\n- Mepolizumab 300 mg under the skin every 4 weeks. MIRRA: remission at weeks 36 and 48 in 32% against 3% on placebo, and half the relapses.\n- Benralizumab 30 mg every 4 weeks: 59% against 56% on mepolizumab. 41% came off steroids, against 26%.\n- Both labels for EGPA are for adults only. Neither replaces a rescue drug, and steroids come down slowly.', ['acr', 'mirra', 'mandara', 'nucala', 'fasenra'], { updated: 'Updated 2024' }),
      F('The montelukast question', 'Leukotriene blockers were blamed because EGPA surfaced after they were started. The likelier story: they let people cut steroids, and the hidden disease showed. US guidance lets a patient who benefits stay on one.', ['acr', 'egparev']),
      F('Children', 'Rare. In 33 reported children the mean age was 12, all had asthma and eosinophilia, only 25% had ANCA, heart and lung disease dominated, nerve disease was less common, and 18% died. A teen with asthma, eosinophils above 1,500/uL and an abnormal ECG goes to hospital.', ['egpakids']),
      F('After remission', 'Asthma and sinus disease often go on when the vasculitis is quiet, and most people still need inhalers and some need a low steroid dose. Follow symptoms, eosinophils, urine, creatinine and the heart. Eosinophils near zero on an IL-5 blocker no longer tell you about relapse.', ['egpa383', 'mandara']),
    ],
    traps: [
      'Raising the inhaler dose for the fourth time without a blood count.',
      'Ruling out EGPA because ANCA is negative.',
      'Drawing the eosinophil count after two days of prednisone and calling it normal.',
      'Skipping the echocardiogram in a person with no chest pain.',
      'Giving high-dose steroids to someone from a Strongyloides area without testing or treating.',
      'Using an IL-5 blocker alone for heart, brain or gut disease.',
    ],
  }, [
    Q(t, 1, 'A 49-year-old woman has asthma since 41, nasal polyps and a new right foot drop with left ulnar numbness. Eosinophils 6,200/uL, MPO negative. What is the best next step?', ['Exclude EGPA: MPO is negative', 'Echocardiogram and troponin today, and start treatment', 'Lumbar spine MRI and physiotherapy', 'A higher inhaled steroid dose and review'], 1, 'Two named nerves in a person with adult asthma and this count is mononeuritis multiplex from EGPA, and only about a third have ANCA. The heart must be checked at once because it decides survival. A disc cannot explain an arm and a leg.', ['egpa383', 'acr']),
    Q(t, 2, 'Which pattern goes with ANCA-negative EGPA?', ['More kidney disease', 'More relapses', 'More neuropathy and more sinus disease', 'More heart disease, more deaths'], 3, 'In the French cohort ANCA-negative patients had more cardiac disease and 12.5% died, against 5.6% with ANCA. Kidney, nerve and relapse all went with a positive test.', ['egpa383']),
    Q(t, 3, 'A 36-year-old farm worker from Guatemala has asthma, eosinophils of 3,900/uL and purpura. You plan prednisone 60 mg. What must not be skipped?', ['Serology for Strongyloides', 'Skin prick tests for pollens', 'A trial of montelukast', 'Bone density scan before the first dose'], 0, 'Strongyloides can live silently for decades and spread through the body once steroids start. Serology comes first, and if steroids cannot wait, treat for the worm at the same time. Bone density matters over months, not tonight.', ['egparev', 'hes']),
    Q(t, 4, 'Score this patient on the 2022 EGPA criteria: eosinophils 2,100/uL, asthma, no polyps, MPO positive, blood in the urine, no neuropathy, no biopsy.', ['5: below the cut-off', '9: above the cut-off', '7: above the cut-off', '3: below the cut-off'], 2, 'Eosinophils +5, airway disease +3, hematuria -1 gives 7, and 6 is the cut-off. MPO has no points in the EGPA set; only PR3 counts, and it subtracts 3.', ['egpa22']),
    Q(t, 5, 'A 60-year-old man with relapsing EGPA (asthma, sinus disease, arthralgia) cannot get below prednisone 12 mg. No organ is threatened. Which addition has the best trial evidence?', ['Cyclophosphamide pulses', 'Plasma exchange', 'Mepolizumab 300 mg every 4 weeks', 'Omalizumab at the dose used for asthma'], 2, 'MIRRA tested exactly this group: remission 32% against 3%, with relapses halved. Cyclophosphamide is for organ-threatening disease, and plasma exchange has no routine place. The dose for asthma alone is 100 mg, a third of the EGPA dose.', ['mirra', 'acr']),
    Q(t, 6, 'What did REOVAS show in 2025?', ['Rituximab cured more people than cyclophosphamide', 'Rituximab was not superior to usual induction', 'Mepolizumab beat rituximab', 'Steroids alone were harmful'], 1, 'Remission at day 180 was 63.5% against 60.4%, relative risk 1.05 (0.78 to 1.42). It was built to show superiority, so it also does not prove that the two are equal in severe disease. Mepolizumab was not tested.', ['reovas']),
    Q(t, 7, 'A 15-year-old boy with 4 years of asthma has chest pain, eosinophils 7,800/uL, troponin 20 times normal and a normal coronary CT. ANCA is negative. Which statement is right?', ['EGPA does not occur in children', 'A negative ANCA makes EGPA very unlikely', 'Mepolizumab is approved for EGPA at his age', 'In children, heart and lung disease lead and ANCA is often negative'], 3, 'In 33 reported children heart and lung disease dominated, 25% had ANCA and 18% died, so this is an emergency. Both IL-5 drugs are labeled for EGPA in adults only, though both are labeled from 12 years for hypereosinophilic syndrome.', ['egpakids', 'nucala', 'fasenra']),
  ], C(t, [
    ['EGPA', 'Eosinophilic granulomatosis with polyangiitis: asthma, eosinophils, granulomas and small vessel vasculitis.'],
    ['Eosinophilia and hypereosinophilia: the cut-offs', 'Above 500/uL; 1,500/uL or more.'],
    ['EGPA 2022: the four positive items worth 2 or more', 'Eosinophils 1,000/uL +5, airway obstruction +3, polyps +3, eosinophils in tissue +2. Cut-off 6.'],
    ['How many people with EGPA have ANCA?', 'About 3 in 10, almost all MPO.'],
    ['Main cause of early death in EGPA', 'Heart muscle disease.'],
    ['Five-Factor Score 1996', 'Protein over 1 g/day, creatinine over 1.58 mg/dL, gut, heart, brain.'],
    ['Mepolizumab dose: EGPA against asthma', 'EGPA 300 mg every 4 weeks; asthma 100 mg.'],
    ['Benralizumab dose in EGPA', '30 mg under the skin every 4 weeks. Adults.'],
    ['Mononeuritis multiplex', 'Damage to two or more named nerves in different places, step by step.'],
    ['Test before high-dose steroids in eosinophilia', 'Strongyloides serology.'],
  ]), [
    K(t, 1, 'Asthma that began at forty', 'Family medicine, then hospital. Denise, 46, school cook, no smoking history.', [
      step('Third prednisone burst this year for asthma that began at 40. She has polyps and lost her sense of smell. What do you order before the next burst?', [['Peak flow', '62% of predicted', 'low'], ['Oxygen saturation', '95%'], ['Last blood count', '4 years ago']], [
        ['-Nothing yet: raise the inhaler step and check the technique', 'Adult-onset asthma with polyps and repeated bursts needs a look at the blood.'],
        ['-Pollen allergy panel', 'It will not find what drives late asthma with polyps.'],
        ['-Chest CT for cancer', 'Imaging may follow, but the cheap test comes first.'],
        ['+Blood count with differential before the drug', 'Right. Steroids clear eosinophils from blood within hours. Test first.'],
      ]),
      step('Eosinophils 2,900/uL. She feels fine between bursts. What do you ask for?', [['Eosinophils', '2,900/uL', 'high'], ['Creatinine', '0.8 mg/dL'], ['Urine', 'clear']], [
        ['-A repeat count in one year', 'At this level organs can be hit silently.'],
        ['+ANCA, parasite serology and heart tests', 'Right: ANCA, IgE, Strongyloides, troponin, ECG and an echocardiogram. Search for the cause and for silent damage together.'],
        ['-Bone marrow biopsy before any other test', 'It comes when the first round does not explain the count.'],
      ]),
      step('She misses the visits. Five months later: purple spots on both shins, a wrist drop, and burning in one foot. What is the nerve pattern called?', [['Eosinophils', '9,400/uL', 'high'], ['MPO', '86 U/mL (under 5)', 'high'], ['Troponin', 'normal']], [
        ['+Mononeuritis multiplex', 'Right. Single named nerves in different limbs. A vessel in each nerve has closed.'],
        ['-Symmetric polyneuropathy', 'That starts in both feet and climbs evenly.'],
        ['-Carpal tunnel syndrome', 'It does not drop a wrist or burn a foot.'],
        ['-Radiculopathy', 'An arm and a leg nerve with purpura do not come from the spine.'],
      ]),
      step('Heart tests are normal. Two motor nerves are failing. What treatment tier?', [], [
        ['+Pulse steroid plus cyclophosphamide or rituximab', 'Right. The score misses the nerve. A dropped wrist may stay dropped.'],
        ['-Mepolizumab 300 mg with prednisone 20 mg a day', 'IL-5 blockers were not tested in organ-threatening disease.'],
        ['-Prednisone alone, 60 mg a day with a slow taper', 'Motor nerve loss is severe, although the Five-Factor Score is 0.'],
      ]),
      step('A year later: wrist strength 4 of 5, prednisone 7.5 mg, asthma flares each time you go lower. No vasculitis. What next?', [], [
        ['-Another 6 pulses of cyclophosphamide', 'Toxic, and the vessels are quiet.'],
        ['-Accept 7.5 mg of prednisone for life', 'Possible, but there is a proven way to go lower.'],
        ['+Add mepolizumab 300 mg every 4 weeks', 'Right. Steroid-dependent disease without organ threat is where it was tested.'],
        ['-Stop prednisone today', 'She would risk adrenal crisis and a flare.'],
      ]),
    ], 'Late asthma plus polyps: count the eosinophils before the steroid. A named nerve that fails is severe disease whatever the score says.', ['egpa383', 'acr', 'mirra', 'egparev']),
    K(t, 2, 'Chest pain at gym class', 'Pediatric emergency department. Tariq, 14, asthma since 9, moved from Lahore 3 years ago.', [
      step('Chest pain and breathlessness for 4 days. He looks gray. What comes first?', [['Heart rate', '128/min', 'high'], ['Blood pressure', '92/58 mmHg', 'low'], ['ECG', 'ST depression in V3 to V6', 'high'], ['Peak flow', '78% of predicted']], [
        ['-Albuterol, a spacer lesson and discharge today', 'His peak flow does not explain gray skin and that ECG.'],
        ['+Monitor, troponin, echocardiogram, blood count', 'Right. This is a heart problem in a boy with asthma.'],
        ['-Treatment for reflux and a follow-up visit', 'Anchoring on a harmless cause here can kill.'],
      ]),
      step('What unites these results?', [['Troponin', '2,300 ng/L', 'high'], ['Ejection fraction', '38%', 'low'], ['Eosinophils', '11,200/uL', 'high'], ['ANCA', 'negative'], ['Chest film', 'patchy shadows, both lungs']], [
        ['+Eosinophilic myocarditis, likely EGPA', 'Right. In children the heart and lungs lead and ANCA is usually negative.'],
        ['-Viral myocarditis', 'It does not bring 11,200 eosinophils and asthma.'],
        ['-Kawasaki disease', 'Wrong age and wrong cells.'],
        ['-Asthma that happens to have a high count', 'Asthma alone rarely passes 1,500 and does not lower the ejection fraction.'],
      ]),
      step('He needs steroids today. Strongyloides serology takes 4 days. What do you do?', [], [
        ['-Wait 4 days for the result', 'His heart will not wait.'],
        ['-Give steroids and look at the serology next week', 'Steroids can turn silent Strongyloides into a deadly spread.'],
        ['+Treat for the worm and start steroid today', 'Right, with the serology sent first. Empirical treatment covers the risk at little cost.'],
      ]),
      step('Day 3: ejection fraction 45%, eosinophils 300/uL. Biopsy of the heart: eosinophils, no parasite. What joins the steroid?', [], [
        ['-Montelukast', 'It treats asthma symptoms, not a failing heart.'],
        ['-Nothing more: he is better already', 'Heart disease in EGPA is the strongest predictor of death.'],
        ['-Methotrexate alone', 'Too weak for organ-threatening disease.'],
        ['+Cyclophosphamide or rituximab', 'Right. Heart disease is severe by definition. Protect fertility before cyclophosphamide where time allows.'],
      ]),
      step('Two years later he is 16 and well on azathioprine. His mother asks about mepolizumab. What is true today?', [], [
        ['-It is approved for EGPA from age 6', 'Age 6 is the asthma label.'],
        ['+For EGPA it is off label before 18', 'Right. Decide with a specialist center, and say plainly that it is off label.'],
        ['-It is known to be unsafe in all teenagers', 'It is labeled from 12 for hypereosinophilic syndrome and from 6 for asthma.'],
      ]),
    ], 'In a young person with asthma, a sick heart and many eosinophils belong together. Cover Strongyloides and start steroids the same day.', ['egpakids', 'nucala', 'egparev', 'hes']),
  ]);
}

/* ───────── 3. PAN and DADA2 ───────── */
{
  const t = 'polyarteritis';
  add({
    id: t, name: 'Polyarteritis nodosa and DADA2', short: 'PAN, DADA2', pillar: 'vessel', hue: 300, icon: 'GitBranch',
    oneLiner: 'Beaded medium arteries that starve nerve, gut and kidney, and the gene that copies them in children.',
    bigIdeas: [
      'PAN hits medium arteries only. Red cell casts or lung bleeding mean a different disease.',
      'ANCA is negative. The proof is a deep biopsy or an angiogram with beads.',
      'Test every patient for hepatitis B: that type gets antivirals and two weeks of steroid, not months of cyclophosphamide.',
      'For many it is a disease that comes once. Plan to stop treatment at 18 months.',
      'A child with "PAN" and a stroke has DADA2 until the enzyme says no.',
      'In DADA2 a TNF blocker prevents strokes and aspirin can cause a bleed.',
    ],
    tools: ['bead-angiogram', 'nerve-map', 'pan-plan'],
    facts: [
      F('The words', '- PAN: necrotizing inflammation of medium or small arteries, without glomerulonephritis and without ANCA.\n- Microaneurysm: a small bulge where the wall has died.\n- Livedo racemosa: broken, fixed purple rings on the skin that do not fade with warming.\n- Skin-limited (cutaneous) PAN: nodules, livedo and ulcers with no organ disease.\n- DADA2: deficiency of adenosine deaminase 2, a recessive gene disease of vessels, blood and immunity.', ['chcc', 'medkids', 'dada23']),
      F('Why beads, and what is spared', 'The wall dies in segments, often at branch points. Dead stretches balloon, healing stretches scar and narrow, and clot closes others. The organ downstream infarcts. Glomeruli and lung capillaries are too small to be hit. Red cell casts, coughing blood or a positive PR3 or MPO should turn you to [[anca-vasculitis]].', ['chcc', 'acrpan', 'hbvpan']),
      F('How it shows', '348 French patients, mean age 51:\n- fever, weight loss, fatigue 93%\n- nerve disease 79%, mostly mononeuritis multiplex\n- skin 50%\n- belly pain 36%, worst after eating\n- high blood pressure 35%\n- kidney artery microaneurysms in 66% of those imaged\nTesticular pain is a classic clue, more so with hepatitis B.', ['pan348']),
      F('Getting proof', '- Skin: a deep biopsy that reaches the medium vessels, not a superficial punch.\n- Nerve disease: nerve plus muscle, not nerve alone.\n- Belly, kidney or high pressure: CT, MR or catheter angiography. Catheter films see the smallest aneurysms.\n- Avoid a blind kidney biopsy when aneurysms are possible: it can bleed.\n- Always: hepatitis B and C, HIV, ANCA, cryoglobulins, blood cultures.', ['acrpan']),
      F('Beads that are not PAN', '- Fibromuscular dysplasia: over 90% women in the US registry, beads wider than the normal artery in the middle and far part of the MAIN renal or carotid artery, normal CRP.\n- PAN: small sacs on the small branches INSIDE the organ, with narrowing and dead wedges, high CRP.\n- Segmental arterial mediolysis and infected emboli can copy both.', ['fmd', 'acrpan']),
      F('Systemic PAN, organ at risk', 'Pulse methylprednisolone, then high-dose prednisone, plus cyclophosphamide for 3 to 6 months, then azathioprine or methotrexate. US guidance prefers this to rituximab. Plasma exchange is not routine. Severe means kidney, nerve, gut, heart, brain or limb at risk.', ['acrpan']),
      F('Not severe, and when to stop', '- Steroid plus azathioprine or methotrexate, rather than steroid alone.\n- In sustained remission stop the immunosuppressant after 18 months.\n- Relapse: 28% in PAN without hepatitis B, 11% with it.\n- Serial nerve examinations beat repeat nerve tests.', ['acrpan', 'pan348']),
      F('Hepatitis B PAN', 'The virus makes the immune complexes, usually within months of infection. Plan: prednisone for about 2 weeks, then an antiviral, with plasma exchange to clear complexes. In 115 patients seroconversion followed in 49% on this plan and 15% on steroids with or without cyclophosphamide. Nobody relapsed after seroconversion. Vaccination has made this type rare.', ['hbvpan', 'acrpan']),
      F('DADA2: who to test', '- PAN in a child, in a family, or with a stroke\n- lacunar stroke or brain bleed in a child or young adult without a cause\n- inflammatory livedo racemosa (about 70% of DADA2, 20% of adult PAN)\n- low IgM or unexplained low blood counts beside inflammation\n- brothers and sisters of a patient\nADA2 enzyme activity near zero, or two disease variants, makes the diagnosis. Normal activity rules it out.', ['dada23', 'pandada']),
      F('DADA2: treatment', 'A TNF blocker, for life in inflammatory disease. In 15 patients there were 55 strokes in 2,077 patient-months before and none in 733 after.\n- Avoid aspirin, clopidogrel and anticoagulants: brain bleeds are part of the disease.\n- Stem cell transplant for marrow failure.\n- Screen for tuberculosis first, and see the patient every 3 to 6 months.', ['dadatnf', 'dada23', 'acrpan'], { updated: 'Consensus 2023' }),
      F('Children', '- PRINTO rule: biopsy or angiogram proof plus 1 of 5: skin, muscle pain, high blood pressure, neuropathy, kidney.\n- More skin, less nerve disease than adults.\n- MYPAN, 11 children: remission at 6 months in 4 of 6 on mycophenolate and 4 of 5 on cyclophosphamide, no relapse in 18 months. Too small to settle it, enough to consider it.', ['printo', 'pandada', 'mypan']),
      F('Skin-limited PAN', 'Tender nodules and livedo on the legs, sometimes calf pain and a local neuropathy. In children it often follows strep: treat the strep, and some centers give penicillin prevention because up to 25% relapse with a new infection. NSAIDs or a short steroid course first. It rarely turns systemic. Test ADA2 when livedo is wide or starts early.', ['medkids', 'dada23'], { varies: true }),
      F('Outlook', 'Five-year relapse-free survival was 59% without and 67% with hepatitis B; 25% of the French cohort died over about 6 years. Age over 65, high blood pressure and gut disease that needs a surgeon predict death. The Five-Factor Score in [[egpa]] applies here too.', ['pan348']),
    ],
    traps: [
      'Giving everyone with PAN cyclophosphamide before the hepatitis B result.',
      'Taking a superficial punch from a leg nodule and calling the biopsy negative.',
      'Calling red cell casts "PAN of the kidney".',
      'Aspirin after a stroke in a child with livedo, before ADA2 is tested.',
      'Missing the belly: pain after meals plus weight loss is ischemia.',
      'Treating for life a disease that often comes once.',
    ],
  }, [
    Q(t, 1, 'A 52-year-old man has 10 kg weight loss, pain after meals, a foot drop and blood pressure 178/104. Urine: no blood, no casts. ANCA negative. Which test is most likely to prove the diagnosis?', ['Kidney needle biopsy on the ward', 'Temporal artery ultrasound', 'Mesenteric and renal angiography', 'Bone marrow examination'], 2, 'Gut pain after meals, neuropathy and new high pressure with bland urine fit PAN, and the angiogram can show microaneurysms. A blind kidney biopsy may hit an aneurysm and would show no glomerulonephritis. Temporal arteries answer a different question.', ['acrpan', 'pan348']),
    Q(t, 2, 'Biopsy-proven PAN. Hepatitis B surface antigen positive, viral load 40 million IU/mL. Best plan?', ['Antiviral, 2 weeks of steroid, plasma exchange', 'Cyclophosphamide for 6 months, then azathioprine for 18', 'Rituximab weekly for 4 weeks', 'Prednisone 60 mg tapered over a year'], 0, 'The virus feeds the immune complexes, so treating it ends the disease: no relapse was seen after seroconversion. Long steroids, cyclophosphamide and rituximab all help the virus multiply, and rituximab carries a boxed warning for it.', ['hbvpan', 'ritux']),
    Q(t, 3, 'A 5-year-old has had two small deep strokes, fevers and purple net-like skin since infancy. Which drug should be avoided while you wait for the enzyme test?', ['Etanercept', 'Prednisolone', 'Acetaminophen', 'Aspirin'], 3, 'This is DADA2 until shown otherwise. The consensus advises against antiplatelet and anticoagulant drugs because brain hemorrhage is part of the disease. A TNF blocker is the treatment that stops strokes.', ['dada23', 'dadatnf']),
    Q(t, 4, 'Which finding argues most strongly AGAINST polyarteritis nodosa?', ['Testicular pain', 'Red cell casts in the urine with bleeding into the lung', 'Livedo with leg nodules', 'High blood pressure with a kidney infarct'], 1, 'Casts come from glomeruli and lung bleeding from capillaries. PAN by definition spares both, so think ANCA vasculitis, anti-GBM disease or lupus. The other three are typical results of medium artery disease.', ['chcc', 'hbvpan']),
    Q(t, 5, 'A 41-year-old woman with severe PAN without hepatitis B has been in remission for 18 months on azathioprine and no steroid. She asks what comes next.', ['Azathioprine for life', 'Switch to rituximab every 6 months', 'Stop azathioprine and keep watching', 'A year of cyclophosphamide to seal it'], 2, 'PAN often runs once, and the US guideline suggests stopping at 18 months of sustained remission. That is unlike PR3 vasculitis, where maintenance is longer. More cyclophosphamide only adds harm.', ['acrpan', 'pan348']),
    Q(t, 6, 'An angiogram of a 44-year-old woman with high blood pressure and a normal CRP shows a row of beads wider than the artery itself in the middle of the main right renal artery. The small branches are clean. What is it?', ['Polyarteritis nodosa', 'Takayasu arteritis', 'Atherosclerosis of the renal artery', 'Fibromuscular dysplasia'], 3, 'Beads wider than the normal lumen in the mid and far main renal artery of a woman with no inflammation are fibromuscular dysplasia. PAN puts small sacs on branches inside the kidney with a high CRP. Atherosclerosis sits at the origin.', ['fmd']),
    Q(t, 7, 'An 8-year-old has tender leg nodules, livedo and a raised antistreptolysin titer. Blood pressure, urine, creatinine and belly are normal. Deep biopsy: necrotizing arteritis of a medium vessel. First plan?', ['Penicillin for the strep, plus an NSAID or a short steroid course', 'Cyclophosphamide IV pulses with high-dose prednisone', 'Plasma exchange for 2 weeks', 'Lifelong infliximab'], 0, 'This is skin-limited PAN linked to strep. It usually settles with treatment of the strep and mild drugs, and rarely turns systemic. The strong drugs are for organs at risk, and infliximab for life is for proven DADA2, which is worth testing if livedo is wide or starts early.', ['medkids', 'dada23']),
  ], C(t, [
    ['PAN in one sentence', 'Necrotizing arteritis of medium arteries, no glomerulonephritis, no ANCA.'],
    ['Which two places does PAN spare?', 'Glomeruli and lung capillaries.'],
    ['Best biopsy when PAN causes a neuropathy', 'Nerve together with muscle.'],
    ['Hepatitis B PAN: the plan', 'About 2 weeks of steroid, an antiviral, plasma exchange.'],
    ['When to stop maintenance in PAN', 'After 18 months of sustained remission.'],
    ['DADA2', 'Recessive loss of adenosine deaminase 2: early lacunar strokes, livedo, PAN-like vasculitis, low IgM, marrow failure.'],
    ['Treatment of choice in inflammatory DADA2', 'A TNF blocker.'],
    ['Drugs to avoid in DADA2', 'Aspirin, other antiplatelets and anticoagulants: risk of brain bleeding.'],
    ['Livedo racemosa', 'Broken, fixed purple rings that stay when the skin is warm. Always look for a cause.'],
    ['FMD against PAN on an angiogram', 'FMD: main artery, beads wider than normal, no inflammation. PAN: small sacs on organ branches, high CRP.'],
  ]), [
    K(t, 1, 'The boy with the marbled legs', 'Community hospital, then children\'s hospital. Eitan, 6, kindergartner, parents are second cousins.', [
      step('He wakes with a drooping face and a weak right hand. He has had a purple net on his legs since he was a baby, and fevers no one explained. MRI shows a small new infarct deep in the brain and an old one. What is the unifying idea?', [['CRP', '64 mg/L', 'high'], ['Blood pressure', '122/80 mmHg', 'high'], ['Hemoglobin', '9.8 g/dL', 'low'], ['Echocardiogram', 'normal']], [
        ['+An inherited vessel inflammation: test ADA2', 'Right. Early lacunar strokes, livedo and fevers are the DADA2 picture. Related parents raise the odds.'],
        ['-Harmless birthmarks and a stroke by chance', 'Fever, CRP and an old infarct say the vessels are inflamed.'],
        ['-Sickle cell disease', 'Worth a quick test, but it does not explain lifelong livedo.'],
      ]),
      step('A colleague wants to start aspirin tonight, as after most childhood strokes. Your answer?', [], [
        ['-Yes, a low daily dose', 'Reasonable for many arterial strokes, but not here.'],
        ['-Yes, with heparin as well', 'Two ways to bleed.'],
        ['+Hold it until ADA2 is back', 'Right. Brain hemorrhage is part of DADA2, and the consensus says avoid antithrombotics.'],
        ['-Give clot-dissolving treatment', 'He is outside any window and the risk of bleeding is high.'],
      ]),
      step('ADA2 activity is near zero, with two copies of the same variant. What starts, after a tuberculosis test?', [['ADA2 activity', 'under 1% of normal', 'low'], ['IgM', '18 mg/dL', 'low'], ['Neutrophils', '2,100/uL']], [
        ['-Cyclophosphamide pulses', 'It does not prevent strokes here.'],
        ['-Plasma infusions every week', 'The enzyme is gone from the blood within hours.'],
        ['-Prednisone alone, tapered over a year', 'Steroids did not hold strokes and stunt growth.'],
        ['+Etanercept or another TNF blocker', 'Right. 55 strokes before, none after, in 15 treated patients.'],
      ]),
      step('He has a sister of 2 who seems well. What do you advise?', [], [
        ['-Test her if she gets ill', 'Her first sign could be a stroke.'],
        ['+Test her ADA2 now', 'Right. Each full sibling has a 1 in 4 chance, and treatment before the first stroke can be discussed.'],
        ['-No test: the parents are healthy', 'Healthy carrier parents are exactly how a recessive disease appears.'],
      ]),
      step('At 9 he is well on treatment, reads at grade level and swims. His family asks when the injections stop.', [['Strokes since start', '0'], ['CRP', '1 mg/L'], ['Hemoglobin', '12.6 g/dL']], [
        ['+They go on for life', 'Right, unless he ever needs a stem cell transplant. It replaces the source of the enzyme and is kept for marrow failure or disease that does not respond.'],
        ['-After 2 quiet years with a normal CRP', 'The gene has not changed. Strokes can return.'],
        ['-At puberty', 'Growth does not replace the enzyme.'],
      ]),
    ], 'Livedo plus fevers plus a small deep stroke in a child is one gene. Hold aspirin, test ADA2, start a TNF blocker, test the siblings.', ['dada23', 'dadatnf', 'dada14', 'pandada']),
    K(t, 2, 'Pain after every meal', 'Emergency department, Fort Lauderdale. Mr. Pham, 57, fishing boat owner.', [
      step('Seven weeks of cramps half an hour after eating, 11 kg lost, and testicular pain. Two days ago his left foot began to slap. What pattern is this?', [['Blood pressure', '182/108 mmHg', 'high'], ['CRP', '118 mg/L', 'high'], ['Creatinine', '1.5 mg/dL', 'high'], ['Urine', 'protein trace, no blood']], [
        ['+Medium arteries in four organs', 'Right. Four organs starve and the urine is bland: think PAN.'],
        ['-Peptic ulcer with a trapped nerve', 'Two diagnoses, and neither gives this blood pressure.'],
        ['-Glomerulonephritis with uremia and a nerve palsy', 'No blood and no casts.'],
      ]),
      step('CT angiography shows several 2 to 4 mm sacs in the branches of the superior mesenteric and both renal arteries. Which result decides the treatment?', [], [
        ['-ANA titer', 'It will not change the plan here.'],
        ['-Rheumatoid factor and anti-CCP antibody', 'Often positive for other reasons.'],
        ['+Hepatitis B surface antigen', 'Right. It splits PAN into two diseases with two treatments.'],
        ['-Vitamin B12', 'Not with this angiogram.'],
      ]),
      step('Surface antigen positive, viral load 9 million IU/mL, ALT 140. What do you start?', [['HBsAg', 'positive', 'high'], ['HBV DNA', '9 million IU/mL', 'high'], ['ALT', '140 U/L', 'high']], [
        ['-Cyclophosphamide and prednisone for 6 months', 'It would feed the virus, and deaths were not fewer in the old series.'],
        ['+Antiviral, 2 weeks of steroid, plasma exchange', 'Right. The older trials used lamivudine and earlier drugs; today entecavir or tenofovir takes that place.'],
        ['-Rituximab', 'It can set off fulminant hepatitis B.'],
        ['-Prednisone for a year', 'It calms the vessels and feeds the virus.'],
      ]),
      step('Day 5: sudden severe belly pain, rigid abdomen. What do you do?', [['Lactate', '5.1 mmol/L', 'high'], ['Heart rate', '132/min', 'high']], [
        ['+Surgeon and CT at once', 'Right. Gut disease that needs a surgeon is one of the strongest predictors of death.'],
        ['-Stronger pain relief and wait', 'A rigid abdomen in gut vasculitis is a perforation until shown otherwise.'],
        ['-Raise the prednisone', 'It may hide the signs and slow healing.'],
      ]),
      step('A year later he has lost e antigen and gained its antibody, the virus is undetectable, and he eats well. His foot is 4 of 5. How long do you follow him for relapse?', [], [
        ['-Monthly angiograms for life', 'Radiation and contrast without a reason.'],
        ['-Azathioprine for 18 months to prevent a relapse', 'He does not need it.'],
        ['+Clinical visits with the liver team', 'Right. No relapse was seen after seroconversion. Keep the antiviral plan and liver cancer screening going with hepatology.'],
      ]),
    ], 'Pain after meals, a slapping foot and bland urine: image the arteries. Then let hepatitis B choose the drug.', ['hbvpan', 'pan348', 'acrpan', 'ritux']),
  ]);
}

/* ───────── 4. Behcet, cryoglobulins and other small vessels ───────── */
{
  const t = 'behcet-cryo';
  add({
    id: t, name: 'Behcet, cryoglobulins and other small vessels', short: 'Behcet, cryo', pillar: 'vessel', hue: 262, icon: 'Eye',
    oneLiner: 'Ulcers that come back, clots in inflamed veins, and a blood sample that only tells the truth when it stays warm.',
    bigIdeas: [
      'Behcet is a diagnosis of patterns: mouth ulcers that return plus genital ulcers, eye, skin, vessel or brain.',
      'A clot in Behcet comes from an inflamed wall. Treat the inflammation first.',
      'Never give an anticoagulant in Behcet before you have looked for a pulmonary artery aneurysm.',
      'A cryoglobulin test is won or lost at the bedside: the tube must stay at 37 C until it has clotted and been spun.',
      'Purpura, weakness, joint pain and a very low C4: find hepatitis C and cure it.',
      'Palpable purpura is a sign, not a diagnosis. Biopsy it young and look for organs.',
    ],
    tools: ['icbd-points', 'ulcer-sorter', 'cryo-tube', 'purpura-age'],
    facts: [
      F('The words', '- Behcet syndrome: a vasculitis of arteries and veins of any size, with recurring ulcers and eye inflammation.\n- Pathergy: a pinprick that turns into a 2 mm papule or pustule at 24 to 48 hours.\n- Hypopyon: a layer of pus in front of the iris.\n- Cryoglobulin: an antibody that falls out of serum below 37 C and dissolves again on warming.\n- Leukocytoclastic vasculitis: small skin vessels full of broken neutrophils; what a biopsy of palpable purpura shows.\n- Cogan syndrome: inflamed cornea with sudden hearing and balance loss, sometimes with aortitis.', ['chcc', 'bdrev', 'cryotest', 'lcv']),
      F('Behcet: who gets it', 'Common along the old Silk Road: 80 to 370 per 100,000 in Turkey, 10 in Japan, under 1 in northern England. HLA-B51 raises the risk but explains less than 20% of the inherited part and is not a test for the disease. Onset is usually in the twenties and thirties. Young men have the worst eye and vessel disease.', ['bdrev', 'bdpai']),
      F('ICBD points', '- eye 2, mouth ulcers 2, genital ulcers 2\n- skin 1, brain 1, vessels 1, positive pathergy 1\nFour or more classifies as Behcet: sensitivity 95%, specificity 91%. The older rule asks for mouth ulcers 3 times in a year plus 2 more signs. Points sort patients for studies. They do not exclude Crohn disease, herpes or lupus for you.', ['icbd', 'bdrev']),
      F('Eye', 'Anterior uveitis hurts and reddens. Posterior uveitis and retinal vasculitis steal sight without pain. Older series: blindness in 25 to 30% at 5 years; far less with modern drugs. Any eye symptom means an ophthalmologist the same day. Sight at risk: infliximab with another immunosuppressant, never steroid alone.', ['bdrev', 'rnow']),
      F('Vessels: inflamed clots', 'Venous thrombosis comes in about 30%: legs, vena cava, liver veins, brain sinuses. The clot sticks to an inflamed wall. Treat with steroid and an immunosuppressant, preferably infliximab or adalimumab.\n- The 2025 update allows an anticoagulant in addition, only if bleeding risk is low and pulmonary artery aneurysms are ruled out.\n- The 2018 version kept it for clots that did not respond.\nClotting causes are in [[antiphospholipid]].', ['bdrev', 'rnow', 'vascbs', 'eular18'], { varies: true, updated: 'Updated 2025' }),
      F('Lung artery, brain, gut', '- Pulmonary artery aneurysm: a young man with Behcet who coughs blood needs CT angiography before anything that thins blood. High-dose steroid with infliximab; cyclophosphamide is the alternative. If it bleeds, embolization is preferred to open surgery.\n- Brain stem attacks (fever, headache, weakness): high-dose steroid plus infliximab. Avoid ciclosporin, which is linked to brain disease.\n- Gut ulcers near the ileocecal valve look like Crohn disease and can perforate. Endoscopy guides 5-ASA or azathioprine, then a TNF blocker.', ['rnow', 'bdpai', 'eular18']),
      F('Mouth, skin and joints: the ladder', '- Topical steroid for each ulcer.\n- Colchicine first: 1 to 2 mg a day in the trial. Fewer genital ulcers and erythema nodosum in women, less arthritis in both sexes. Keep every tablet locked away from children, and lower the dose in kidney disease: an excess can kill.\n- Apremilast 30 mg twice a day after a 5-day climb (30 mg once a day if creatinine clearance is under 30). It cut the ulcer burden by about 40%; diarrhea in 41% against 20%. Adults only.\n- Then a TNF blocker.', ['rnow', 'eular25', 'colch', 'aprem', 'otezla']),
      F('Behcet in children', 'About 3% of patients in Iran began before 16, mean onset 10.5 years: mouth ulcers 92%, eye 66%, genital ulcers 42%. Signs collect over years, so criteria miss many: ICBD sensitivity 79%, the pediatric set 58%. Rule out:\n- PFAPA ([[periodic-fevers]]): clockwork fevers, tonsils, small mouth ulcers, well between.\n- Haploinsufficiency of A20: onset around 6 years, mouth ulcers 70%, fever 42%, gut ulcers 40%, often a parent with ulcers; eye disease only 7%.\n- Crohn disease and lupus.', ['iran', 'pedbd', 'ha20']),
      F('Cryoglobulins: three types', '- Type I: one monoclonal antibody. Myeloma, Waldenstrom, lymphoma. Sludge: dead fingertips, ulcers, thick blood.\n- Type II: a monoclonal IgM that sticks to normal IgG (rheumatoid factor).\n- Type III: only polyclonal antibodies.\nII and III are called mixed. Hepatitis C causes about 80 to 90%; the rest is Sjogren disease, lupus, hepatitis B, lymphoma or no cause found.\nThe picture of mixed disease: leg purpura, weakness and joint pain, then burning feet and a membranoproliferative kidney. C4 is very low with a near-normal C3, and rheumatoid factor is high. Cryoglobulins are found in 40 to 60% of chronic hepatitis C, but only about 1 in 10 of those are ill from them.', ['cryotest', 'cryorev', 'cryoc4', 'cryodaa']),
      F('Collect it warm', '- Warm tubes with no anticoagulant and no gel; carry them at 37 C.\n- Let it clot at 37 C for at least 30 minutes, then spin warm.\n- Keep the serum at 4 C for 7 days: a cloud or flakes form.\n- Prove it: the cloud dissolves at 37 C.\nCooled on the way, the cryoglobulin leaves with the clot and the test reads falsely negative. A very low C4 with a negative test means: repeat it properly.', ['cryotest']),
      F('Cryoglobulins: treatment', '- Hepatitis C: antivirals for 8 to 12 weeks clear the virus in over 95%. Often that is enough.\n- Kidney disease, bad neuropathy or ulcers: add rituximab 375 mg/m2 weekly for 4 weeks and a short steroid course.\n- Life at risk: pulse steroid with or without plasma exchange (warm the lines).\n- Type I: treat the clone.\nSome keep symptoms after the cure, so follow them.', ['cryorev', 'cryodaa']),
      F('Wheals that stay', 'Urticarial vasculitis: wheals that burn, last over 24 hours and leave a stain. Ordinary hives go within a day without a trace. With low complement, anti-C1q is found in about half, and in all with the full syndrome. Look for lupus, and check lungs: smokers with it can get early COPD. Hives in one place can be marked with a pen to time them.', ['urtv']),
      F('Palpable purpura: the plan', '- Biopsy a spot 24 to 48 hours old, plus a second fresh one for immunofluorescence (IgA). Old spots lose the proof.\n- Half are idiopathic. Drugs and infections started 1 to 3 weeks earlier are the usual triggers.\n- Up to half have some organ involved: urine, creatinine, blood pressure, belly, nerves.\n- Children with purpura on the legs: [[iga-vasculitis]] first.\n- Fever and a sick patient: meningococcus and endocarditis before any rheumatology.', ['lcv']),
    ],
    traps: [
      'Heparin for a leg clot in a young man with mouth and genital ulcers, with no chest imaging.',
      'A negative cryoglobulin from a tube that sat on the desk.',
      'Calling recurrent mouth ulcers alone Behcet. Most are simple aphthae.',
      'Long steroids for purpura without a hepatitis C test.',
      'Biopsy of a brown week-old spot.',
      'Colchicine within reach of a toddler.',
    ],
  }, [
    Q(t, 1, 'A 27-year-old man with recurring mouth and genital ulcers has a swollen left leg with a femoral vein clot. He has coughed a teaspoon of blood twice this week. What comes first?', ['CT angiography of the chest before any blood thinner', 'Heparin and a compression stocking', 'Warfarin for 3 months', 'A clot-dissolving drug'], 0, 'Hemoptysis in Behcet can be a pulmonary artery aneurysm, and blood thinners can turn it fatal. Look first. The clot itself needs steroid and an immunosuppressant such as infliximab; the 2025 update allows an anticoagulant only once aneurysms are excluded and bleeding risk is low.', ['rnow', 'vascbs']),
    Q(t, 2, 'A 34-year-old woman has mouth ulcers 5 times a year, erythema nodosum and a positive pathergy test. No eye, genital, brain or vessel disease. What is her ICBD score?', ['3 points', '6 points', '5 points: well above the cut-off', '4 points'], 3, 'Mouth ulcers 2, skin 1, pathergy 1 = 4, which reaches the cut-off. She still needs an eye examination and a thought for Crohn disease, since criteria sort patients and do not exclude mimics.', ['icbd']),
    Q(t, 3, 'Purpura on the legs, burning feet, C4 of 2 mg/dL and rheumatoid factor 640 IU/mL. The cryoglobulin test is negative; the tube came by courier in winter. What next?', ['Rule out cryoglobulinemia and test for lupus', 'Start methotrexate for rheumatoid arthritis', 'Repeat it with a warm tube and test for hepatitis C', 'Repeat the test on the same stored tube'], 2, 'Such a low C4 with a high rheumatoid factor is a cryoglobulin signature. In a cold tube the protein drops into the clot and is thrown away, so the stored sample cannot be rescued. Rheumatoid arthritis does not lower C4.', ['cryotest', 'cryoc4']),
    Q(t, 4, 'Hepatitis C with mixed cryoglobulins: leg purpura and joint pain, normal kidney and nerves. Best first treatment?', ['Rituximab weekly for 4 weeks', 'Direct-acting antivirals for 8 to 12 weeks', 'Prednisone 1 mg/kg a day for 3 months, then a taper', 'Plasma exchange twice a week'], 1, 'Curing the virus removes the drive, and in mild disease that is often all that is needed. Rituximab, steroid and plasma exchange are for kidney disease, severe neuropathy, ulcers or danger to life, alongside the antiviral.', ['cryorev', 'cryodaa']),
    Q(t, 5, 'A 7-year-old girl has had mouth ulcers since age 3, fevers, genital ulcers and bloody stools. Her mother has mouth ulcers too. HLA-B51 is negative and her eyes are normal. Which test is most useful?', ['Repeat HLA-B51', 'Allergy testing for foods and preservatives', 'TNFAIP3 gene (A20)', 'Pathergy test alone'], 2, 'Early onset, a parent with ulcers, fever and gut ulcers point to haploinsufficiency of A20, a dominant disease that imitates Behcet; eye disease is uncommon in it. HLA-B51 neither makes nor excludes Behcet, and pathergy does not separate the two well enough.', ['ha20', 'pedbd']),
    Q(t, 6, 'A 40-year-old woman has wheals that burn, last 2 to 3 days and leave brown marks. C3 and C4 are low. Which step fits best?', ['Biopsy, anti-C1q, lupus tests', 'Cetirizine up to four times the dose', 'Epinephrine auto-injector', 'Patch testing'], 0, 'Wheals past 24 hours that leave a stain are urticarial vasculitis, and low complement raises the odds of lupus and of lung or kidney disease. Antihistamines help the itch at best. Nothing here suggests anaphylaxis or contact allergy.', ['urtv']),
    Q(t, 7, 'Which statement on apremilast in Behcet syndrome is right in December 2026?', ['It treats sight-threatening uveitis', 'It is labeled from 6 years of age for Behcet ulcers', 'It has replaced colchicine as the first drug', 'It is labeled for mouth ulcers in adults only'], 3, 'The label covers mouth ulcers of Behcet in adults and says safety and effect are not established in children with them; the age of 6 applies to psoriasis and psoriatic arthritis. The trial excluded active major organ disease, and the EULAR 2025 update keeps colchicine first.', ['otezla', 'aprem', 'rnow']),
  ], C(t, [
    ['Behcet syndrome', 'Vasculitis of arteries and veins of any size with recurrent mouth and genital ulcers and uveitis.'],
    ['ICBD: which three items give 2 points?', 'Eye, mouth ulcers, genital ulcers. Skin, brain, vessel and pathergy give 1. Cut-off 4.'],
    ['Pathergy', 'A papule or pustule 24 to 48 hours after a sterile needle prick.'],
    ['Before any anticoagulant in Behcet', 'Exclude a pulmonary artery aneurysm.'],
    ['Drug to avoid in Behcet with brain disease', 'Ciclosporin.'],
    ['Cryoglobulin', 'Antibody that precipitates below 37 C and dissolves on warming.'],
    ['Cryoglobulin types I, II, III', 'I: monoclonal. II: monoclonal IgM against polyclonal IgG. III: polyclonal only.'],
    ['The laboratory signature of mixed cryoglobulinemia', 'Very low C4, near-normal C3, high rheumatoid factor.'],
    ['Handling a cryoglobulin sample', 'Keep at 37 C until clotted and spun; then serum at 4 C for 7 days.'],
    ['Urticarial vasculitis against hives', 'Lasts over 24 hours, burns, leaves a mark. Hives vanish within a day.'],
  ]), [
    K(t, 1, 'Red eye, blurred board', 'Pediatric eye clinic and rheumatology. Leyla, 12, seventh grade, family from Gaziantep.', [
      step('The school nurse sends her for blurred vision and a red eye. There is a white layer at the bottom of the iris. She has had mouth ulcers "always". What do you ask next?', [['Vision, right eye', '20/80', 'low'], ['Vision, left eye', '20/20'], ['Temperature', '36.9 C']], [
        ['+Genital ulcers, skin, joints, clots', 'Right, and headaches and family history. A hypopyon with recurring mouth ulcers opens the Behcet questions. Ask in private and kindly.'],
        ['-How she cleans and stores her contact lenses', 'Useful, but it does not link the mouth and the eye.'],
        ['-Whether she has trouble reading the board', 'A hypopyon is not a refraction problem.'],
      ]),
      step('She had two painful genital ulcers last year that left scars and has acne-like spots on her legs. Both eyes show retinal vasculitis. ICBD score?', [['HLA-B51', 'positive'], ['Pathergy', 'negative'], ['Chest film', 'normal']], [
        ['-4 points, just at the cut-off', 'You forgot one group: count eye, mouth, genital and skin.'],
        ['+7 points', 'Right. Eye 2, mouth 2, genital 2, skin 1. HLA-B51 has no points, and a negative pathergy test does not subtract.'],
        ['-5 points', 'Eye, mouth and genital ulcers count 2 each.'],
      ]),
      step('The retina is at risk. Which plan?', [], [
        ['+Steroid with infliximab', 'Right, usually with azathioprine or methotrexate. After tuberculosis and hepatitis B tests, today. A TNF antibody works in days.'],
        ['-Steroid eye drops and a review in 4 weeks', 'Drops do not reach the retina.'],
        ['-Prednisone alone for 3 months', 'Sight-threatening disease should not have steroid alone.'],
        ['-Etanercept', 'For uveitis the antibodies (infliximab, adalimumab) are used, not etanercept.'],
      ]),
      step('Eight months later the eyes are quiet. She gets a severe headache, double vision and swollen optic discs. What do you look for?', [['Blood pressure', '112/70 mmHg'], ['CRP', '22 mg/L', 'high']], [
        ['+Venous sinus thrombosis', 'Right: MRI with venography. The typical vascular brain problem of young people with Behcet.'],
        ['-Migraine: start a triptan and a headache diary', 'Swollen discs rule out a simple migraine.'],
        ['-A new pair of glasses', 'Double vision with swollen discs is pressure in the skull.'],
      ]),
      step('A sinus clot is confirmed. The ward plans heparin. What is needed first?', [], [
        ['-Nothing: heparin is right for every sinus clot', 'In Behcet the lungs come first.'],
        ['-Stop infliximab', 'She needs more control of inflammation, not less.'],
        ['+CT angiography of the chest', 'Right. Steroid and the TNF antibody treat the wall. Heparin can join once aneurysm is excluded and bleeding risk is low.'],
      ]),
    ], 'Ulcers plus a painful blurred eye is an emergency for sight. In every clot, treat the vessel wall and look at the lungs before the blood thinner.', ['icbd', 'rnow', 'pedbd', 'vascbs']),
    K(t, 2, 'Spots after the night shift', 'Primary care, Belle Glade. Ms. Whitfield, 62, warehouse packer in a cold store.', [
      step('Crops of raised purple spots on both shins after long standing shifts, tired legs, sore knees and burning soles for a year. Which test would link them?', [['Blood pressure', '148/92 mmHg', 'high'], ['Platelets', '210,000/uL'], ['Urine', 'blood 2+, protein 2+', 'high']], [
        ['-Vitamin C level and a dental examination', 'Scurvy bleeds around hairs and gums and spares the urine.'],
        ['+C4, hepatitis C, cryoglobulins', 'Right, with C3, rheumatoid factor and hepatitis B. Purpura, weakness and joint pain with nerve and kidney signs is the mixed cryoglobulin picture.'],
        ['-Uric acid', 'Gout does not make purpura.'],
      ]),
      step('How do you send the cryoglobulin tube?', [], [
        ['+Plain warm tube, kept at 37 C until spun', 'Right. The cold comes later, in the laboratory, for 7 days.'],
        ['-On ice, at once', 'Ice makes the protein fall into the clot, and the test reads negative.'],
        ['-Purple-top tube, at room temperature, by courier', 'Anticoagulant and cooling both spoil it.'],
      ]),
      step('Read the results.', [['C4', '3 mg/dL', 'low'], ['C3', '88 mg/dL'], ['Rheumatoid factor', '512 IU/mL', 'high'], ['Hepatitis C RNA', '2.1 million IU/mL', 'high'], ['Cryoglobulin', 'monoclonal IgM with polyclonal IgG', 'high'], ['Creatinine', '1.9 mg/dL', 'high']], [
        ['-Type I', 'That is one monoclonal antibody on its own.'],
        ['-Type III', 'That has no monoclonal part.'],
        ['+Type II', 'Right. A monoclonal IgM with rheumatoid factor activity bound to normal IgG, driven by hepatitis C.'],
        ['-Rheumatoid arthritis', 'The factor is high because the cryoglobulin IS a rheumatoid factor.'],
      ]),
      step('Kidney biopsy: membranoproliferative glomerulonephritis. Treatment?', [], [
        ['-Antivirals alone', 'Right for skin and joints. A failing kidney needs more.'],
        ['-Methotrexate', 'It harms the liver and does not fit GFR.'],
        ['-Cyclophosphamide by mouth for one full year', 'It is kept for refractory disease.'],
        ['+Antivirals, rituximab, brief steroid', 'Right. Cure the drive and remove the B cells that make the protein. Check hepatitis B first.'],
      ]),
      step('One year after cure: virus negative, creatinine 1.3, no spots, soles still burn. C4 is 9 mg/dL. She asks if she is done.', [['Hepatitis C RNA', 'not detected'], ['C4', '9 mg/dL', 'low']], [
        ['-Yes: discharge', 'Cryoglobulins and a B cell clone can outlast the virus.'],
        ['+Not quite: keep yearly checks', 'Right: urine, C4, blood count and nodes. Nerve pain heals slowly, some relapse after the cure, and lymphoma risk needs a watchful eye.'],
        ['-No: repeat rituximab every 6 months', 'There is no active vasculitis.'],
      ]),
    ], 'Purpura plus very low C4 plus a high rheumatoid factor: think cryoglobulins, keep the tube warm, find hepatitis C and cure it.', ['cryotest', 'cryorev', 'cryoc4', 'cryodaa']),
  ]);
}

export const DOMAIN: Domain = {
  sources, topics, questions, flashcards, cases,
  notConfirmed: [
    'The 2022 ACR/EULAR criteria for GPA, MPA and EGPA, the 2022 EULAR recommendations for ANCA vasculitis and the 2023 EGPA guideline were read as abstracts; their points, cut-offs and accuracy come from those abstracts.',
    'The EULAR 2025 recommendations for Behcet syndrome were read as an abstract, and their wording through a news summary.',
    'Avacopan: the FDA had proposed to withdraw approval, with no final decision found by December 2026. Check the FDA page before use.',
    'The standard-dose steroid schedule of PEXIVAS was read in a review table, not in the trial supplement.',
    'The angiogram, crescent and relapse drawings are teaching models; only the numbers with a source are measured.',
  ],
};
