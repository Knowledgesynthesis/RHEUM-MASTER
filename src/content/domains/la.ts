import type { CaseFile, CaseStep, Domain, Fact, Flashcard, Question, Source, Topic } from '../types';

// Lupus: diagnosis, organs, flares, treatment.
const S = (id: string, label: string, year: number, url: string, note?: string): Source => ({ id: `la-${id}`, label, year, url, ...(note ? { note } : {}) });
const F = (title: string, body: string, src: string[], extra: Pick<Fact, 'varies' | 'updated'> = {}): Fact => ({ title, body, src: src.map((s) => `la-${s}`), ...extra });
const Q = (topic: string, n: number, stem: string, choices: string[], answer: number, why: string, src: string[]): Question => ({ id: `${topic}-${n}`, topic, stem, choices, answer, why, src: src.map((s) => `la-${s}`) });
const C = (topic: string, cards: [string, string][]): Flashcard[] => cards.map(([front, back], i) => ({ id: `fc-${topic}-${i + 1}`, topic, front, back }));
type D = [string, string, ('high' | 'low')?];
/** A case step. The first letter of a choice marks it: "+" correct, "-" not. */
const step = (prompt: string, rows: D[], choices: [string, string][]): CaseStep => ({
  prompt, ...(rows.length ? { data: rows.map(([label, value, flag]) => ({ label, value, ...(flag ? { flag } : {}) })) } : {}),
  choices: choices.map(([t, feedback]) => ({ text: t.slice(1), feedback, ...(t[0] === '+' ? { correct: true } : {}) })),
});
const K = (topic: string, n: number, title: string, setting: string, steps: CaseStep[], takeaway: string, src: string[]): CaseFile => ({ id: `case-${topic}-${n}`, topic, title, setting, steps, takeaway, src: src.map((s) => `la-${s}`) });

const sources: Source[] = [
  S('crit', 'Aringer M and others. 2019 EULAR/ACR classification criteria for systemic lupus erythematosus. Arthritis Rheumatol 2019', 2019, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6827566/'),
  S('msd', 'MSD Manual Professional. EULAR/ACR criteria for the classification of systemic lupus erythematosus (table)', 2024, 'https://www.msdmanuals.com/professional/multimedia/table/eularacr-criteria-for-the-classification-of-systemic-lupus-erythematosusa', 'reproduces the rule on one clinical criterion'),
  S('slicc', 'Petri M and others. Derivation and validation of the SLICC classification criteria for systemic lupus erythematosus. Arthritis Rheum 2012', 2012, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3409311'),
  S('tan', 'Tan EM and others. Range of antinuclear antibodies in "healthy" individuals. Arthritis Rheum 1997', 1997, 'https://doi.org/10.1002/art.1780400909', 'abstract only'),
  S('leuchten', 'Leuchten N and others. Performance of antinuclear antibodies for classifying systemic lupus erythematosus: meta-regression. Arthritis Care Res 2018', 2018, 'https://doi.org/10.1002/acr.23292', 'abstract only'),
  S('arbuckle', 'Arbuckle MR and others. Development of autoantibodies before the clinical onset of systemic lupus erythematosus. N Engl J Med 2003', 2003, 'https://doi.org/10.1056/NEJMoa021933', 'abstract only'),
  S('izmirly', 'Izmirly PM and others. Prevalence of systemic lupus erythematosus in the United States: meta-analysis of the CDC registries. Arthritis Rheumatol 2021', 2021, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8169527'),
  S('dil', 'Drug-induced lupus erythematosus. StatPearls, NCBI Bookshelf', 2025, 'https://www.ncbi.nlm.nih.gov/books/NBK441889/', 'open textbook chapter'),
  S('ifn', 'Type I interferon in the pathogenesis of systemic lupus erythematosus: review', 2021, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8054829'),
  S('cle', 'Pathogenesis of cutaneous lupus erythematosus: review', 2022, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9196867'),
  S('skin', 'Cutaneous lupus erythematosus: review', 2023, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10152495'),
  S('greek', 'Cohort of 555 people with systemic lupus erythematosus in Greece: manifestations at diagnosis and at last visit (table 1). Lupus 2020', 2020, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7168806/table/table1-0961203320908932', 'table only'),
  S('georgia', 'Georgia Lupus Registry: clinical manifestations by race (table 2). Arthritis Rheumatol 2014', 2014, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4198147/table/T2', 'table only'),
  S('euro', 'Cervera R and others. Morbidity and mortality in systemic lupus erythematosus during a 10-year period: 1,000 patients. Medicine (Baltimore) 2003', 2003, 'https://read.qxmd.com/read/14530779/morbidity-and-mortality-in-systemic-lupus-erythematosus-during-a-10-year-period-a-comparison-of-early-and-late-manifestations-in-a-cohort-of-1-000-patients', 'abstract only'),
  S('mmwr', 'CDC. Racial disparities in mortality associated with systemic lupus erythematosus, Fulton and DeKalb Counties, Georgia, 2002 to 2016. MMWR 2019', 2019, 'https://www.cdc.gov/mmwr/volumes/68/wr/mm6818a4.htm'),
  S('hanly', 'Hanly JG and others. Neuropsychiatric events in systemic lupus erythematosus: an international inception cohort. Ann Rheum Dis 2020', 2020, 'https://ard.bmj.com/content/79/3/356.full.pdf', 'abstract only'),
  S('lung', 'Pulmonary involvement in systemic lupus erythematosus: review', 2022, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9698564/'),
  S('dah', 'Zamora MR and others. Diffuse alveolar hemorrhage and systemic lupus erythematosus. Medicine (Baltimore) 1997', 1997, 'https://pubmed.ncbi.nlm.nih.gov/9193454/', 'abstract only'),
  S('libman', 'Libman-Sacks endocarditis: case and review of echocardiography studies', 2018, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6176972', 'review; quotes the Moyssakis and Roldan studies'),
  S('cvd', 'Cardiovascular disease in US hospital patients with and without systemic lupus erythematosus, 2008 to 2014', 2019, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6711365'),
  S('avn', 'Screening for asymptomatic osteonecrosis of the hip in systemic lupus erythematosus: meta-analysis of MRI studies. Diagnostics 2024', 2024, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10855524/'),
  S('jac1', 'Musculoskeletal imaging in systemic lupus erythematosus: review', 2022, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9456621/'),
  S('jac2', 'Joint involvement and Jaccoud arthropathy in systemic lupus erythematosus: review', 2023, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10562134'),
  S('gut', 'Janssens P and others. Lupus enteritis: from clinical findings to therapeutic management. Orphanet J Rare Dis 2013', 2013, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3651279'),
  S('gcpsy', 'Steroid-induced psychiatric symptoms: case series review', 2021, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7953074/', 'quotes the Boston Collaborative Drug Surveillance figures'),
  S('acr25', 'American College of Rheumatology. 2025 guideline for the treatment of systemic lupus erythematosus', 2025, 'https://assets.contentstack.io/v3/assets/bltee37abb6b278ab2c/bltdf97323a3723de0f/lupus-guideline-sle-2025.pdf'),
  S('eular23', 'Fanouriakis A and others. EULAR recommendations for the management of systemic lupus erythematosus: 2023 update. Ann Rheum Dis 2024', 2024, 'https://doi.org/10.1136/ard-2023-224762', 'read in the Leiden University repository; the treatment figure itself was not readable'),
  S('sledai', 'SLEDAI-2K data collection sheet (University of Toronto Lupus Clinic)', 2002, 'https://www.s2k-ri-50.com/downloads/sledai2k.pdf'),
  S('sfi', 'SELENA-SLEDAI sheet with flare index (Austrian Society of Rheumatology)', 2005, 'https://rheumatologie.at/storage/app/media/pdf/sledai.pdf'),
  S('doris', 'van Vollenhoven RF and others. 2021 DORIS definition of remission in systemic lupus erythematosus. Lupus Sci Med 2021', 2021, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8614136'),
  S('lldas', 'Definitions of DORIS remission and lupus low disease activity state (table 3)', 2024, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10875561/table/T3', 'table only'),
  S('sacq', 'Steiman AJ and others. Prolonged serologically active clinically quiescent lupus: frequency and outcome. J Rheumatol 2010', 2010, 'https://doi.org/10.3899/jrheum.100007', 'abstract only'),
  S('sacq2', 'Steiman AJ and others. Outcomes with and without a prolonged serologically active clinically quiescent period. Arthritis Care Res 2012', 2012, 'https://doi.org/10.1002/acr.21568', 'abstract only'),
  S('crp', 'ESR to CRP ratio in distinguishing lupus flare from infection: 53 hospital stays', 2018, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5938146'),
  S('pct', 'CRP, ESR to CRP ratio and procalcitonin in infection and lupus activity. BMC Rheumatol 2024', 2024, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11323654', '40 patients; its CRP cut-off is reported in two ways'),
  S('hcqstop', 'Canadian Hydroxychloroquine Study Group. A randomized study of the effect of withdrawing hydroxychloroquine in systemic lupus erythematosus. N Engl J Med 1991', 1991, 'https://pubmed.ncbi.nlm.nih.gov/1984192/', 'abstract only'),
  S('melles', 'Melles RB, Marmor MF. The risk of toxic retinopathy in patients on long-term hydroxychloroquine therapy. JAMA Ophthalmol 2014', 2014, 'https://doi.org/10.1001/jamaophthalmol.2014.3459', 'abstract only'),
  S('aao', 'Retina Today. An update on hydroxychloroquine retinopathy screening (American Academy of Ophthalmology revision, 2025)', 2026, 'https://retinatoday.com/articles/2026-oct/an-update-on-hydroxychloroquine-retinopathy-screening', 'professional summary of the revised statement'),
  S('hcqlevel', 'Garg S and others. Defining optimally safe and effective blood levels of hydroxychloroquine in lupus. Arthritis Rheumatol 2025', 2025, 'https://pubmed.ncbi.nlm.nih.gov/41367131/', 'read in the University College London repository'),
  S('hcqlabel', 'Hydroxychloroquine tablets, prescribing information. DailyMed', 2025, 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=84b00366-96ef-41e1-bac6-5d24acdb9e1d'),
  S('corticolup', 'Mathian A and others. Withdrawal of low-dose prednisone in lupus patients with a clinically quiescent disease (CORTICOLUP). Ann Rheum Dis 2020', 2020, 'https://ard.bmj.com/content/79/3/339.full'),
  S('thamer', 'Thamer M and others. Prednisone, lupus activity, and permanent organ damage. J Rheumatol 2009', 2009, 'https://www.jrheum.org/content/early/2009/02/04/jrheum.080828.full.pdf'),
  S('benlysta', 'Benlysta (belimumab) prescribing information, FDA', 2026, 'https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/125370s090lbl.pdf'),
  S('saphnelo', 'Saphnelo (anifrolumab-fnia) prescribing information, FDA', 2026, 'https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/761123s012lbl.pdf'),
  S('tulip2', 'Morand EF and others. Trial of anifrolumab in active systemic lupus erythematosus (TULIP-2). N Engl J Med 2020', 2020, 'https://doi.org/10.1056/NEJMoa1912196', 'abstract and FDA label'),
  S('tulipsc', 'Manzi S and others. Subcutaneous anifrolumab in systemic lupus erythematosus (TULIP-SC). Arthritis Rheumatol 2026', 2026, 'https://doi.org/10.1002/art.70041', 'abstract only'),
  S('allegory', 'HCPLive. Obinutuzumab receives FDA approval for systemic lupus erythematosus (ALLEGORY results)', 2026, 'https://www.hcplive.com/view/obinutuzumab-receives-fda-approval-for-systemic-lupus-erythematosus', 'news summary; the trial paper was not open'),
  S('poetyk', 'AJMC. Deucravacitinib meets primary end point in 1 of 2 phase 3 lupus trials', 2026, 'https://www.ajmc.com/view/deucravacitinib-meets-primary-end-point-in-1-of-2-phase-3-lupus-trials', 'news summary; no response rates released'),
  S('phoenycs', 'Epocrates. CD40L inhibitor improves lupus disease control in phase 3 trial (PHOENYCS GO, EULAR 2026)', 2026, 'https://www.epocrates.com/online/article/eular-2026-cd40l-inhibitor-improves-lupus-disease-control-in-phase-3-trial', 'news summary of the Lancet paper'),
  S('cart', 'Müller F and others. CD19 CAR T-cell therapy in autoimmune disease: a case series with follow-up. N Engl J Med 2024', 2024, 'https://doi.org/10.1056/NEJMoa2308917', 'abstract only'),
  S('nudt', 'CPIC guideline for thiopurines and TPMT and NUDT15 genotypes, 2018 update (dosing table)', 2019, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6576267/table/T3', 'table only'),
];

/* ───────────── 1. lupus-diagnosis ───────────── */
const diagnosis: Topic = {
  id: 'lupus-diagnosis', name: 'What lupus is and how to call it', short: 'Diagnosis', pillar: 'lupus', hue: 325, icon: 'Sun',
  oneLiner: 'An immune attack on the cell nucleus. The antibody opens the door; the organs make the diagnosis.',
  bigIdeas: [
    'Lupus is a loop: dying cells spill DNA and RNA, antibodies bind them, and interferon calls for more antibodies.',
    'A positive ANA is common in healthy people. A negative ANA makes lupus unlikely.',
    'Look for two or more organs that tell one story: joints, skin, blood, linings, kidneys.',
    'Test the urine on day one. Nephritis does not hurt.',
    'Classification points are for studies. They help you think, but treatment does not wait for 10 points.',
    'Before you call it lupus, exclude infection, drugs and cancer.',
  ],
  tools: ['lupus-points', 'interferon-loop', 'lupus-or-not', 'drug-lupus'],
  facts: [
    F('The words', '- Systemic lupus erythematosus (SLE): a lasting disease in which antibodies against parts of the cell nucleus inflame many organs.\n- Autoantibody: an antibody against the body’s own tissue.\n- ANA: antinuclear antibodies, seen on HEp-2 cells ([[autoantibodies]]). The titer is the last dilution that still glows.\n- Anti-dsDNA and anti-Sm: antibodies against DNA and a protein on RNA. Specific for lupus.\n- Immune complex: antibody stuck to its target.\n- Complement (C3, C4): blood proteins that complexes use up.\n- Interferon, type I: the alarm signal cells use against viruses.\n- Serositis: inflamed lining of lung, heart or belly.', ['crit', 'ifn']),
    F('How it starts', 'UV light, infection and smoke damage cells. Dead cells are cleared too slowly, so DNA and RNA lie loose. Antibodies bind them, plasmacytoid dendritic cells swallow the complexes, their sensors TLR7 and TLR9 fire and they pour out interferon. Interferon wakes B cells, which make more antibody. Interferon in blood stays high in about half of people with lupus.', ['ifn', 'cle']),
    F('Years of silence', 'In 130 US service members, 88 of 100 had a lupus antibody before the diagnosis, on average 3.3 years and up to 9.4 years before. ANA, Ro and antiphospholipid antibodies came first, then dsDNA, and anti-Sm about a year before the diagnosis.', ['arbuckle']),
    F('Who gets it', 'About 73 per 100,000 people in the United States; roughly 204,000 in 2018. Nine women for one man. Per 100,000 women: Black 231, Hispanic 121, white 85, Asian 84. A single Indian Health Service registry found 271. Children have more kidney disease: [[lupus-children]].', ['izmirly']),
    F('First signs', 'At diagnosis, in 555 patients: arthritis 73%, acute rash 65%, sun sensitivity 51%, Raynaud 33%, fever 25%, low white cells 24%, hair loss 22%, mouth ulcers 18%, nephritis 10%. Tiredness is common and proves nothing.', ['greek']),
    F('First tests', '- ANA by immunofluorescence.\n- Blood count with lymphocytes, creatinine, liver tests, ESR and CRP.\n- Urine dipstick, sediment and protein-creatinine ratio.\n- If the ANA is positive and the story fits: dsDNA, Sm, RNP, Ro, La, C3, C4, antiphospholipid antibodies, Coombs test.\nDo not send an ANA for tiredness or back pain alone.', ['crit', 'leuchten']),
    F('ANA: how good', '- At 1:40: 32% of healthy adults positive; sensitivity 98%, specificity 67%.\n- At 1:80: 13%; 98% and 75%.\n- At 1:160: 5%; 96% and 86%.\n- At 1:320: 3%; 86% and 97%.\nLow titers exclude well and confirm badly.', ['tan', 'leuchten']),
    F('Specific antibodies', 'In the SLICC study: dsDNA sensitivity 57%, specificity 96%; anti-Sm 26% and 99%; low complement 59% and 93%. So a positive anti-Sm nearly settles it, and a negative one means little. Do the sums: anti-Sm has a positive likelihood ratio of about 20.', ['slicc']),
    F('The 2019 points', 'Entry: ANA 1:80 or more at any time. Then add the top item of each box.\n- Fever 2. Blood: white cells 3, platelets 4, hemolysis 4.\n- Brain: delirium 2, psychosis 3, seizure 5.\n- Skin: hair loss 2, mouth ulcers 2, subacute or discoid 4, acute 6.\n- Linings: effusion 5, pericarditis 6. Joints 6.\n- Kidney: protein 4, class II or V 8, class III or IV 10.\n- Antiphospholipid antibodies 2. One of C3, C4 low 3, both 4. dsDNA or Sm 6.\nTen points with at least one clinical item classify. The items need not come together in time.', ['crit', 'msd']),
    F('How well the points work', 'Sensitivity 96%, specificity 93% in 1,270 people. The 1997 list: 83 and 93. SLICC 2012 (4 of 17 items, at least one clinical and one immunologic, or nephritis on biopsy with ANA or dsDNA): 97 and 84. The authors note that children were not in the study groups. An item counts only when lupus is its best explanation.', ['crit', 'slicc']),
    F('ANA-negative lupus', 'About 2 in 100 people with lupus have an ANA under 1:80. The 2019 rule cannot count them; SLICC can. If the ANA is negative and the case is strong, repeat it on HEp-2 cells, ask for Ro, and look again for another disease.', ['leuchten', 'crit', 'slicc']),
    F('Drug-induced lupus', 'Up to 1 in 10 new lupus cases. Procainamide: up to 20 of 100 on long treatment. Hydralazine: 5 to 10, more above 200 mg a day. Also minocycline, isoniazid, TNF blockers (under 1). Median start 6 months. Joints, fever and pleura; kidneys and brain seldom. Histone antibodies in over 95% with the classic drugs. TNF blockers bring dsDNA instead. It clears in weeks to months after stopping.', ['dil']),
    F('What looks like lupus', '- Parvovirus, Epstein-Barr virus, HIV, syphilis, hepatitis C, endocarditis: test before you treat.\n- Lymphoma and leukemia: night pain, falling counts, big nodes.\n- Rosacea: bumps, and it crosses the folds beside the nose; the butterfly rash spares them.\n- Other connective tissue disease or an overlap: [[systemic-sclerosis]], [[myositis]], [[sjogren]], [[ra-diagnosis]].\nSome people have an ANA and one feature for years: undifferentiated disease. Follow them with urine and blood counts.', ['crit', 'skin'], { varies: true }),
  ],
  traps: [
    'Sending an ANA for tiredness. One healthy adult in eight is positive at 1:80.',
    'Repeating a positive ANA. It does not track disease; urine, blood count, dsDNA and complement do.',
    'Adding hair loss, ulcers and rash together. One box, one item.',
    'Waiting for 10 points while the urine shows protein.',
    'Taking "I feel fine" as proof that the kidneys are fine.',
    'Forgetting the drug list, and the acne tablets of a teenager.',
  ],
};

const qDx: Question[] = [
  Q('lupus-diagnosis', 1, 'A 28-year-old has muscle aches and poor sleep. Examination, blood count and urine are normal. An ANA sent with a panel is positive at 1:80, dense fine speckled. What is the best next step?', ['Start hydroxychloroquine and see how it goes', 'Explain the result and stop testing for lupus', 'Repeat the ANA every three months for two years', 'Order anti-Sm, Ro, La, C3 and C4 now'], 1, 'About 13 of 100 healthy adults have an ANA at 1:80, and nothing else here points to lupus. Repeating the ANA or sending the full panel only makes false alarms, because the chance of lupus before the test is so low. Treating a blood test with hydroxychloroquine exposes a well person to risk.', ['tan', 'leuchten']),
  Q('lupus-diagnosis', 2, 'A 16-year-old has a cheek rash, mouth ulcers, hair loss, two swollen knees and an ANA of 1:640. Complement and other antibodies are pending. How many points count under the 2019 criteria?', ['16', '10', '12', '14'], 2, 'Acute rash gives 6 and joints give 6, together 12. Ulcers and hair loss sit in the same box as the rash, so only the highest item (6) counts; adding all of them gives the tempting but wrong 16. Twelve points with a clinical item and a positive ANA already classify.', ['crit']),
  Q('lupus-diagnosis', 3, 'A 66-year-old takes hydralazine 300 mg a day. After nine months come fever, wrist pain and pleurisy. ANA 1:640. Creatinine and urine are normal. Which antibody result fits best?', ['Anti-histone positive, dsDNA negative', 'Anti-Sm positive, histone negative', 'Anti-dsDNA positive with low C3 and C4', 'Anti-centromere positive, histone negative'], 0, 'Classic drug-induced lupus has histone antibodies in more than 95 of 100 and almost never dsDNA. Anti-Sm and dsDNA with low complement point to lupus itself, which would also threaten the kidney. Centromere antibodies belong to limited systemic sclerosis. The risk with hydralazine rises above 200 mg a day.', ['dil']),
  Q('lupus-diagnosis', 4, 'Which single result raises the chance of lupus most?', ['ANA at 1:160', 'Low C3', 'Anti-Ro antibody', 'Anti-Sm antibody'], 3, 'Anti-Sm is found in only about a quarter of people with lupus but in about 1 of 100 without it, a positive likelihood ratio near 20. An ANA at 1:160 has a ratio of about 7, low complement about 8. Anti-Ro also occurs in Sjögren disease and in healthy people, so it separates poorly.', ['slicc', 'leuchten']),
  Q('lupus-diagnosis', 5, 'A 10-year-old had a fever and bright red cheeks two weeks ago. Now the fingers are sore and swollen, white cells are 3,600 per mm³, C4 is slightly low and the ANA is 1:80. What comes first?', ['Prednisone 1 mg/kg a day', 'Kidney biopsy', 'Parvovirus IgM and a recheck in weeks', 'Hydroxychloroquine for life'], 2, 'Parvovirus B19 can copy lupus for weeks, with joints, low counts, low complement and a weak ANA. An item counts for lupus only when lupus is the best explanation. Steroids or lifelong treatment would be wrong before the virus is excluded, and a normal urine gives no reason for a biopsy.', ['crit']),
  Q('lupus-diagnosis', 6, 'A 31-year-old feels well. A clinic found an ANA of 1:320, dsDNA raised and both C3 and C4 low. Examination, blood count and urine are normal. What is true?', ['Classified as lupus: 10 points', 'Not classified, but follow with urine', 'The results are a laboratory error', 'Start prednisone to stop the disease early'], 1, 'dsDNA gives 6 and two low complements give 4, but at least one clinical item is needed. Antibodies can come years before disease (3.3 years on average in one study), so this person needs urine, blood count and a list of warning signs. Prednisone for a blood result has no support, and calling it an error loses the person to follow-up.', ['crit', 'arbuckle']),
  Q('lupus-diagnosis', 7, 'Which skin finding argues against the butterfly rash of lupus?', ['It appeared after a day in the sun', 'It lies over both cheeks and the bridge', 'It fills the folds beside the nose', 'It lasts for several days'], 2, 'The acute lupus rash typically spares the nasolabial folds; seborrheic dermatitis and dermatomyositis often fill them. Sun exposure, both cheeks and days of duration are all typical for lupus. Rosacea adds bumps and flushing and also crosses the bridge.', ['skin', 'crit']),
];

const fcDx = C('lupus-diagnosis', [
  ['Systemic lupus erythematosus', 'A lasting autoimmune disease: antibodies against the cell nucleus form complexes that inflame skin, joints, kidneys, blood, linings and brain.'],
  ['Entry rule of the 2019 criteria', 'ANA 1:80 or more on HEp-2 cells, at least once in life.'],
  ['Points to classify', '10 or more, with at least one clinical item. Only the top item of each box counts.'],
  ['Items worth 6 points', 'Acute skin rash, joints, acute pericarditis, dsDNA or Sm.'],
  ['One finding that classifies alone', 'Class III or IV nephritis on biopsy (10 points) with a positive ANA.'],
  ['ANA in healthy adults', '32% at 1:40, 13% at 1:80, 5% at 1:160, 3% at 1:320.'],
  ['Anti-Sm in lupus', 'Sensitivity 26%, specificity 99%.'],
  ['Anti-dsDNA in lupus', 'Sensitivity 57%, specificity 96%. It may rise with kidney disease.'],
  ['Antibody of classic drug-induced lupus', 'Anti-histone, over 95%. With TNF blockers: dsDNA.'],
  ['Lead time of lupus antibodies', 'Mean 3.3 years before the diagnosis, up to 9.4 years.'],
]);

const kDx: CaseFile[] = [
  K('lupus-diagnosis', 1, 'Tired, sore and sunburned', 'Pediatric clinic, Florida, September', [
    step('Zoe is 15, Black, and lives with a grandmother who works nights. For six weeks the knees and fingers ache in the morning, and a rash came after band camp outdoors. What do you ask and look at first?', [['Temperature', '37.9 °C (100.2 °F)'], ['Weight', '3 kg lower than in May', 'low'], ['Blood pressure', '128/84 mmHg', 'high']], [
      ['+Rash and nose folds, palate, joints, chest pain, urine and ankles', 'You search for several organs with one story. The palate shows a painless ulcer, and three finger joints and both knees are swollen.'],
      ['-School timetable, sleep and diet, then a second visit in three months if it is still there', 'Sleep matters, but weight loss, swollen joints and a raised blood pressure cannot wait.'],
      ['-Only the skin, and treat it as sunburn', 'Sunburn fades in days. This rash is six weeks old and spares the folds beside the nose.'],
    ]),
    step('Which tests go out today?', [['Rash', 'both cheeks, nose folds spared'], ['Joints', '2 knees and 3 fingers swollen']], [
      ['-ANA alone, the rest when it is back', 'The ANA takes days and answers little by itself. The urine takes two minutes.'],
      ['-A panel of 20 antibodies, a hand film and a bone scan, with blood count next time', 'Antibodies without a blood count and urine miss the organ in danger.'],
      ['+Blood count, creatinine, urine with sediment, ANA, C3, C4, dsDNA', 'Organs first, then the antibodies that change the plan.'],
    ]),
    step('Results.', [['White cells', '2,900 per mm³', 'low'], ['Platelets', '142,000 per mm³', 'low'], ['Urine protein-creatinine ratio', '1.6 g/g', 'high'], ['Urine sediment', 'red cells and casts', 'high'], ['C3 / C4', '48 / 5 mg/dL', 'low'], ['ANA', '1:640', 'high'], ['dsDNA', 'strongly positive', 'high']], [
      ['+Lupus, probably with nephritis: specialists this week', 'Rash 6, joints 6, white cells 3, protein 4, both complements 4, dsDNA 6: 29 points. More important, casts and protein need a biopsy within days.'],
      ['-Not lupus, since platelets are over 100,000', 'One missing item changes nothing. Many people with lupus never have low platelets.'],
      ['-Lupus of skin and joints only: a routine clinic visit in two months', 'You would leave an active kidney untreated. Red-cell casts are the alarm.'],
    ]),
    step('While the biopsy is arranged, what do you start and explain?', [['Weight', '52 kg'], ['Eye history', 'none']], [
      ['-Ibuprofen three times a day until the biopsy', 'NSAIDs can harm an inflamed kidney.'],
      ['+Hydroxychloroquine up to 260 mg a day, sun protection, a family talk', '5 mg/kg of real weight is 260 mg. With 200 mg tablets: 9 a week, so two on two days and one on the other five. Explain it to Zoe and to the grandmother, with a phone number that works at night.'],
      ['-Nothing at all, because every treatment has to wait until the biopsy is read', 'Hydroxychloroquine and sun protection do not blur the biopsy. If the kidney worsens, steroids do not wait either.'],
    ]),
    step('One year later: the biopsy showed class IV nephritis, treated. Zoe is well and asks if the ANA should be repeated to see if lupus is gone.', [['Urine ratio', '0.2 g/g'], ['C3', '92 mg/dL'], ['Prednisone', '4 mg a day']], [
      ['-Yes, every six months, and stop treatment when it is negative', 'The ANA stays positive and does not follow the disease.'],
      ['-No tests are needed any more', 'Urine, blood count, C3, C4 and dsDNA at every visit catch the next flare early.'],
      ['+No: urine, blood count, complement and dsDNA tell more', 'Correct. Next goals: vaccines, a transition plan to adult care, and prednisone toward zero.'],
    ]),
  ], 'A teenager with joints and a rash needs a urine test on day one. The points came later; the casts set the pace.', ['crit', 'acr25', 'hcqlabel']),
  K('lupus-diagnosis', 2, 'The heart pill and the wrists', 'Family practice, rural county', [
    step('Mr. Ortiz, 68, a retired mechanic, has had sore wrists, low fever and pain on breathing in for five weeks. What do you ask?', [['Temperature', '37.8 °C (100.0 °F)'], ['Both wrists', 'swollen'], ['Medicines', 'hydralazine 75 mg 3 times a day for 10 months, carvedilol']], [
      ['-Only about travel and ticks', 'Worth a question, but the medicine list holds a stronger clue.'],
      ['+The start date of every drug, then rash, urine, nerves and chest', 'Hydralazine 225 mg a day for 10 months. Above 200 mg a day the risk of drug-induced lupus rises.'],
      ['-Nothing more: treat it as gout', 'Both wrists with fever and pleurisy do not look like gout.'],
    ]),
    step('Tests are back.', [['ANA', '1:640 homogeneous', 'high'], ['Anti-histone', 'positive', 'high'], ['Anti-dsDNA', 'negative'], ['Creatinine', '1.0 mg/dL'], ['Urine', 'no protein, no blood'], ['Chest film', 'small effusions']], [
      ['+Drug-induced lupus', 'Right drug, right time, histone antibodies without dsDNA, kidneys spared.'],
      ['-Systemic lupus: start mycophenolate', 'dsDNA is negative and the kidney is quiet. The drug explains it all.'],
      ['-Tuberculosis: start four drugs', 'Exclude infection when fever and effusions meet, but nothing else points there, and treatment without proof would add a further lupus drug, isoniazid.'],
    ]),
    step('What now?', [], [
      ['-Go on with hydralazine, since his pressure is good, and add prednisone 60 mg a day', 'As long as the drug goes on, so does the disease.'],
      ['-Stop all heart drugs at once', 'Stopping carvedilol suddenly is dangerous, and it is not the cause.'],
      ['+Replace hydralazine with cardiology, naproxen for a short time', 'His kidneys are normal, so a short NSAID course is an option if his heart allows; colchicine is the alternative.'],
    ]),
    step('Four months later he feels well. The ANA is still 1:320.', [['Wrists', 'normal'], ['Urine', 'normal']], [
      ['-Treat him with prednisone again until the ANA has turned negative', 'The ANA can stay for years. It is not the disease.'],
      ['+Note the drug as a cause, no treatment, come back if signs return', 'Symptoms clear in weeks to months. If they return without the drug, think again of lupus.'],
      ['-Restart hydralazine at a lower dose', 'There are other drugs. Do not test fate.'],
    ]),
  ], 'New lupus after 60 is drug-induced until you have read the medicine list. Stop the drug, check the kidneys, and let the ANA be.', ['dil']),
];

/* ───────────── 2. lupus-organs ───────────── */
const organs: Topic = {
  id: 'lupus-organs', name: 'Organ by organ', short: 'Organs', pillar: 'lupus', hue: 300, icon: 'Users',
  oneLiner: 'What lupus does in each organ, how often, which test shows it, and how fast you must move.',
  bigIdeas: [
    'Joints and skin are the common face. Kidney, brain, lung, heart and gut are the dangerous one.',
    'Most organ trouble appears in the first five years.',
    'Only about one in three brain events in people with lupus is caused by lupus.',
    'For every organ ask three things: lupus, infection, or treatment?',
    'Arteries age early. A 25-year-old with chest pain can have a heart attack.',
    'Outcome depends on care and money as much as on biology.',
  ],
  tools: ['organ-clock', 'organ-hunt', 'brain-or-else'],
  facts: [
    F('The words', '- Acute, subacute, chronic (discoid) skin lupus: three patterns, from fading without a mark to scarring.\n- Jaccoud arthropathy: crooked fingers from loose ligaments, straightened by hand.\n- Rhupus: lupus with bone erosions as in rheumatoid arthritis.\n- Neuropsychiatric lupus: nerve or mind symptoms caused by lupus.\n- Attribution: deciding whether lupus is the cause.\n- Shrinking lung: small lungs with clear tissue, from a weak diaphragm.\n- Libman-Sacks lesions: clean growths on heart valves.\n- Osteonecrosis: bone that died from lack of blood.', ['skin', 'jac1', 'lung', 'libman']),
    F('How often, over the years', 'In 555 people, at diagnosis and ever: arthritis 73 and 85%, acute rash 65 and 71, hair loss 22 and 32, low white cells 24 and 35, serositis 12 and 19, nephritis 10 and 21, brain 12 and 18, low platelets 12 and 16, hemolysis 3 and 3. The kidney share doubles, which is why urine is tested at every visit.', ['greek']),
    F('Skin', '- Acute: butterfly rash or a wide sun-exposed rash; heals without scars; seen in 30 to 50% of people with lupus.\n- Subacute: rings or scaly patches on shoulders, arms, chest; about 70% have anti-Ro; ask about new drugs.\n- Chronic: discoid plaques on face, scalp and ears that scar and take hair and color.\nAny skin lupus without other organs: about 5 in 100 become systemic in 5 years, 10 in 10 years. On dark skin look for violet or brown color, not red. Derm Master shows the types.', ['skin']),
    F('Joints and bone', 'Small joints of both hands, often more pain than swelling, usually without erosions. Jaccoud deformity in perhaps 15%, up to 35% in older reports; it can become fixed. Groin pain after steroids means an MRI: silent hip osteonecrosis was found in 14 of 100 hips, 18 of 100 on steroids. One hot joint is infection until fluid says otherwise ([[hot-joint]]).', ['jac1', 'jac2', 'avn'], { varies: true }),
    F('Linings: pleura and pericardium', 'Pleuritic pain at some time in 45 to 60%. Fluid is usually on both sides. Treat clots and pneumonia as rivals each time. The ACR starts with an NSAID, colchicine or both, and turns to steroids early if that fails. No NSAID with nephritis.', ['lung', 'acr25']),
    F('Lungs: the dangerous rare', '- Pneumonitis (1 to 12%): fever, cough, low oxygen. Start antibiotics, then steroids once infection is excluded.\n- Bleeding into the lungs (0.5 to 6%): falling hemoglobin and new shadows. Coughed blood was there on arrival in only 8 of 19 episodes. About half died in older series.\n- Shrinking lung (under 1%).\n- Pulmonary hypertension (2 to 5%): breathless with clear lungs; ask for an echo.\nPulmonologic Master and Pulmonary Critical Master cover the care.', ['lung', 'dah']),
    F('Heart and vessels', 'Vascular disease is more common at every age, and the gap is widest in the young: in US hospital data the unadjusted odds for women of 20 to 29 were 12 times those of others; overall adjusted odds 1.46. Libman-Sacks lesions: 11% on surface echo, 43% on transesophageal echo, mostly mitral; they can send clots to the brain. Myocarditis: chest pain, high troponin, weak pump; hospital the same day.', ['cvd', 'libman', 'acr25']),
    F('Blood', '- Low lymphocytes and white cells: common, rarely treated alone, not even under 1,000 white cells if nothing else is active.\n- Low platelets: treat at about 20,000 to 30,000 or with bleeding. Check antiphospholipid antibodies ([[antiphospholipid]]).\n- Autoimmune hemolysis: high reticulocytes, LDH and bilirubin, low haptoglobin, positive Coombs test.\n- Broken red cells on the smear with low platelets: call hematology at once (Coagulation Master).', ['acr25', 'eular23']),
    F('Brain: how often is it lupus?', 'In 1,827 people followed from the start, 52% had at least one nerve or mind event, but only 592 of 1,910 events (31%) were caused by lupus. Points for lupus: other organs active, complement falling, no better cause, near the time of diagnosis. Points against: a new drug, high steroid dose, infection, long-known migraine or low mood.', ['hanly']),
    F('Brain: what to do', 'Seizure, psychosis, confusion, weak legs: exclude infection first. Blood and urine cultures, glucose and salts, MRI, spinal fluid, antiphospholipid antibodies. Two mechanisms, two treatments: inflammation needs steroids with cyclophosphamide, mycophenolate or anti-CD20; clots need anticoagulation. Weak legs with a numb band is myelitis: MRI today, send aquaporin-4 antibodies.\nSteroid or lupus? In a hospital study, psychiatric effects hit 4.6 of 100 people over 40 mg of prednisone a day and 18.4 over 80 mg. Most start within two weeks. Sleeplessness, fast speech and high mood soon after a high dose speak for the steroid. Fog alone is no reason for more immunosuppression.', ['acr25', 'eular23', 'gcpsy']),
    F('Gut', 'Lupus enteritis: belly pain (97%), vomiting (42%), low complement (88%), CRP often low. CT shows a swollen wall in 95% and a target sign in 71%. Steroids work fast; about 7% have dead or perforated bowel and it returns in about 1 in 4. Pancreatitis, drug effects and infection are the rivals. Steroids can hide a rigid belly.', ['gut']),
    F('Kidney', 'No pain, no fever: only protein, blood, pressure and creatinine tell. A protein-creatinine ratio over 0.5 g/g is the biopsy line. In the Georgia registry 41% of Black and 19% of white patients had kidney disease, and 15% against 5% reached kidney failure. Classes and treatment: [[lupus-nephritis]].', ['georgia']),
    F('How it ends, and for whom', 'Ten-year survival in Europe: 92%, or 88% with kidney disease at the start. Causes of death: active lupus, clots and infection, about a quarter each. In Atlanta, Black patients died at a mean of 52 years, white patients at 64. Earlier and harder disease, late diagnosis, insurance, travel and access to drugs feed the gap. Ask what stands between the person and the next visit.', ['euro', 'mmwr']),
  ],
  traps: [
    'Calling every headache or low mood brain lupus. Two of three events have another cause.',
    'Waiting for coughed blood before you think of bleeding in the lungs.',
    'A normal surface echo does not exclude Libman-Sacks lesions.',
    'A soft belly on prednisone is not a safe belly.',
    'A normal hip film does not exclude dead bone.',
    'Looking for "red" skin on a dark-skinned person. Look for violet, brown, warmth and scale.',
  ],
};

const qOrg: Question[] = [
  Q('lupus-organs', 1, 'A 24-year-old with lupus is breathless since yesterday. No fever, no coughed blood. Hemoglobin fell from 10.9 to 7.6 g/dL in three days; the film shows hazy shadows on both sides. What is most likely?', ['Diffuse bleeding into the lungs', 'Shrinking lung syndrome', 'Pleurisy with effusions on both sides', 'Iron deficiency anemia'], 0, 'New shadows with a fast fall in hemoglobin mean alveolar bleeding, even without coughed blood, which was present on arrival in only 8 of 19 episodes. Shrinking lung develops over months with clear tissue. Pleurisy hurts and does not drop hemoglobin. Iron deficiency never falls this fast and leaves the film clean.', ['dah', 'lung']),
  Q('lupus-organs', 2, 'A 19-year-old started prednisone 80 mg a day eight days ago for low platelets. Now there is no sleep, racing speech and grand plans. No fever, normal spinal fluid and MRI, complement unchanged. What fits best?', ['Lupus psychosis: add cyclophosphamide this week', 'Bacterial meningitis: start antibiotics', 'Steroid effect: lower the dose with the team', 'Stroke from antiphospholipid antibodies'], 2, 'High dose, onset in the second week, and quiet lupus tests, spinal fluid and MRI all point to the steroid; over 80 mg a day about 18 of 100 people had psychiatric effects. Lupus psychosis usually comes with other active organs. Meningitis would show fever and cells, and a stroke gives sudden loss of a function, not racing speech.', ['gcpsy', 'hanly']),
  Q('lupus-organs', 3, 'In a large cohort followed from diagnosis, what share of nerve and mind events was caused by lupus itself?', ['About 5%', 'About 90%', 'About 60%', 'About 30%'], 3, 'In 1,827 people, 592 of 1,910 events (31%) were attributed to lupus. More than half of all patients had an event, so the common mistake is to blame lupus for headache, low mood or poor sleep. The rest came from drugs, infection, other illness or chance.', ['hanly']),
  Q('lupus-organs', 4, 'A 33-year-old with lupus and antiphospholipid antibodies had a brief loss of speech. Surface echo and blood cultures are normal. Which test finds the likely source?', ['Carotid massage', 'Transesophageal echo', 'Exercise test', 'Hand film'], 1, 'Libman-Sacks lesions were seen in about 43% on transesophageal echo but only 11% on surface echo, so a normal surface study does not settle it. They sit mostly on the mitral valve and can send clots to the brain. An exercise test looks for narrowed coronaries and carotid massage has no role.', ['libman']),
  Q('lupus-organs', 5, 'A 35-year-old took prednisone 60 mg last year. She has groin pain on walking for six weeks. Lupus is quiet. The hip film is normal. What next?', ['Reassure: a normal film excludes bone disease', 'Raise prednisone for hip arthritis', 'Repeat the film in 12 months', 'MRI of both hips'], 3, 'Osteonecrosis is silent on films early on; MRI found it in 14 of 100 hips even without symptoms, and 18 of 100 on steroids. Both hips are imaged because it is often on both sides. More prednisone adds to the cause, and a year of waiting risks collapse of the head.', ['avn']),
  Q('lupus-organs', 6, 'A 27-year-old with lupus on prednisone 10 mg has two days of belly pain and vomiting. White cells 2,600, C3 low, CRP 1.8 mg/dL, belly mildly tender. What is the best next step?', ['Antacid and a visit next week', 'CT of the belly with contrast today', 'Colonoscopy in one month', 'Stool culture and wait for it'], 1, 'Lupus enteritis brings pain in 97% and low complement in 88%, while CRP stays low, and CT shows a swollen wall in 95%. About 7% have dead or perforated bowel. Prednisone hides a rigid belly, so a mild examination does not make waiting safe.', ['gut']),
  Q('lupus-organs', 7, 'A 41-year-old with lupus has fingers drifting toward the little finger. They straighten when the hand is pressed flat. The film shows no erosions. What is the cause?', ['Loose ligaments and capsules', 'Erosive rheumatoid arthritis', 'Ulnar nerve palsy', 'Urate deposits'], 0, 'This is Jaccoud arthropathy: the deformity can be undone by hand because soft tissue is lax and bone is whole. Rheumatoid disease erodes bone and becomes fixed. Nerve palsy brings weakness and numbness in its own field, and urate leaves lumps and punched-out bone.', ['jac1', 'jac2']),
];

const fcOrg = C('lupus-organs', [
  ['Jaccoud arthropathy', 'Crooked fingers from lax ligaments that can be straightened by hand; usually no erosions.'],
  ['Shrinking lung', 'Breathless, clear but small lungs, high diaphragm. Under 1 in 100 people with lupus.'],
  ['Libman-Sacks lesions', 'Clean growths on valves, mostly mitral. 11% on surface echo, 43% on transesophageal echo.'],
  ['Clue to bleeding in the lungs', 'Falling hemoglobin with new shadows on both sides; coughed blood is often missing.'],
  ['Share of brain events caused by lupus', '31% (592 of 1,910 events).'],
  ['Nephritis at diagnosis and ever', '10% and 21% in a cohort of 555; 41% of Black patients in Georgia.'],
  ['CT signs of lupus enteritis', 'Swollen bowel wall, target sign, fluid.'],
  ['Test for groin pain after steroids', 'MRI of both hips.'],
  ['Skin type that scars', 'Chronic (discoid) lupus.'],
  ['Weak legs and a numb band', 'Myelitis: MRI of the whole cord today and aquaporin-4 antibodies.'],
]);

const kOrg: CaseFile[] = [
  K('lupus-organs', 1, 'The voices', 'Children’s hospital, emergency room', [
    step('Mateo is 14 with lupus since last year. For three days he hears voices and does not recognize his cousin. His mother, a hotel cleaner, says he takes hydroxychloroquine and prednisone 5 mg. What first?', [['Temperature', '37.6 °C (99.7 °F)'], ['Heart rate', '104 a minute', 'high'], ['Blood pressure', '118/76 mmHg']], [
      ['-A psychiatric bed, a sleeping pill and a talk with the family tomorrow', 'New psychosis with lupus is a medical emergency until the brain has been examined.'],
      ['+Safety, glucose, salts, drug screen, cultures, then scan', 'You keep him safe with a parent beside him and look for the quick killers first.'],
      ['-Steroid pulse before any test', 'If this is an infection, you make it worse. Tests take an hour.'],
    ]),
    step('He also has fresh mouth ulcers. Results come in.', [['White cells', '2,300 per mm³', 'low'], ['CRP', '0.6 mg/dL'], ['C3 / C4', '41 / 4 mg/dL', 'low'], ['Urine', 'protein 2+', 'high'], ['MRI', 'few small bright spots']], [
      ['+Spinal tap with cultures and virus tests', 'The scan allows it. Infection must be excluded before strong drugs.'],
      ['-No spinal tap: complement is low, so it is lupus', 'Low complement raises the chance but does not exclude meningitis or herpes.'],
      ['-Wait for the dsDNA result', 'It will be raised and will not change today’s step.'],
    ]),
    step('Spinal fluid: 14 white cells, normal glucose, no germs, herpes test negative. Antiphospholipid antibodies negative.', [], [
      ['-Steroid psychosis', 'He takes 5 mg a day. That dose does not do this.'],
      ['-Bipolar disorder', 'Four organs are active at once. One disease explains all.'],
      ['+Lupus psychosis', 'Active organs, falling complement, mild cells, no germs, no other cause.'],
    ]),
    step('What treatment do the kidney, rheumatology and psychiatry teams agree on?', [], [
      ['-Antipsychotic alone', 'It calms the symptom while the inflammation goes on.'],
      ['+Pulse steroid, cyclophosphamide or anti-CD20, antipsychotic', 'The ACR 2025 plan. Discuss fertility protection before cyclophosphamide with him and his mother, with an interpreter if they want one.'],
      ['-Belimumab alone', 'It has not been tested in severe active brain lupus and is too slow.'],
    ]),
    step('Four months later he is back at school but slow in tests. Examination and blood are quiet.', [['Prednisone', '7.5 mg a day'], ['SLEDAI-2K', '2']], [
      ['+Memory testing, sleep and mood check, a school plan', 'Trouble thinking without activity needs support, not more immunosuppression.'],
      ['-Another six months of cyclophosphamide, to be on the safe side', 'The ACR advises against extra immunosuppression for thinking trouble alone.'],
      ['-Tell him to try harder', 'His brain was ill. He needs time, extra test minutes and a named teacher.'],
    ]),
  ], 'Brain lupus is a diagnosis of company: other organs active, complement low, infection excluded. Treat inflammation, then help the mind recover.', ['acr25', 'hanly', 'gcpsy']),
  K('lupus-organs', 2, 'Breathless in room 9', 'Emergency room, Saturday night', [
    step('Ms. Tran, 31, a nail artist with lupus nephritis, is breathless since yesterday. No chest pain. What do you order first?', [['Oxygen saturation', '87% on air', 'low'], ['Temperature', '37.9 °C (100.2 °F)'], ['Heart rate', '122 a minute', 'high'], ['Hemoglobin last week', '10.8 g/dL']], [
      ['-A walk test and a talk about stress', 'A saturation of 87% is not anxiety.'],
      ['+Oxygen, film, blood count, type and screen, creatinine, cultures', 'Air first, then the count that will give the clue.'],
      ['-Something for anxiety now, and full lung function tests on Monday', 'She may not be here on Monday.'],
    ]),
    step('Results.', [['Hemoglobin', '7.4 g/dL', 'low'], ['Film', 'shadows on both sides'], ['Coughed blood', 'none'], ['Creatinine', '1.9 mg/dL', 'high'], ['Platelets', '98,000 per mm³', 'low']], [
      ['+Bleeding into the lungs until excluded', 'Hemoglobin lost 3.4 g/dL within a week. In one series 14 of 15 such patients had nephritis too.'],
      ['-Heart failure from too much salt', 'It does not lower hemoglobin like this. An echo will help, but do not stop here.'],
      ['-Pneumonia only: home with antibiotic tablets and a call', 'Pneumonia is a rival and is treated too, but this patient belongs in intensive care.'],
    ]),
    step('She moves to intensive care. Which test proves it and looks for germs?', [], [
      ['-Sputum culture alone', 'It cannot show bleeding.'],
      ['-Lung biopsy as the first test', 'Too risky now, and seldom needed.'],
      ['+Bronchoscopy with washings', 'Washings that stay bloody or grow bloodier prove it; cultures come from the same fluid.'],
    ]),
    step('Bleeding is proven. What is started?', [], [
      ['+Methylprednisolone pulses, antibiotics until cultures are clean, strong second drug', 'Infection was found in about half of such episodes. The second drug is chosen by the team; evidence is thin, so say so to the family.'],
      ['-Hydroxychloroquine, and wait', 'Right for life, far too slow for tonight.'],
      ['-Blood thinner for a possible clot', 'Bleeding lungs need the opposite unless a clot is proven.'],
    ]),
    step('Three weeks later she goes home. What protects her most?', [['Prednisone', '40 mg a day'], ['Creatinine', '1.2 mg/dL']], [
      ['-A visit in six months', 'The next weeks carry the highest risk of relapse and infection.'],
      ['+A visit in a week, a written taper, infection prevention, paid leave papers', 'She works for tips and has no sick pay. A letter this week may decide whether she can take the drugs.'],
      ['-Stopping prednisone now', 'Stopping suddenly after weeks risks adrenal crisis and relapse.'],
    ]),
  ], 'New shadows and a falling hemoglobin are lung bleeding, with or without coughed blood.', ['dah', 'lung', 'acr25']),
];

/* ───────────── 3. lupus-flares ───────────── */
const flares: Topic = {
  id: 'lupus-flares', name: 'Flare, infection, or neither', short: 'Flares', pillar: 'lupus', hue: 5, icon: 'TrendingUp',
  oneLiner: 'Read the person first, then urine, blood count, complement and dsDNA. Treat a flare, not a number.',
  bigIdeas: [
    'A flare is a new or worse organ, not a new laboratory value.',
    'Fever in lupus is infection until you have looked.',
    'CRP stays low in most flares. It rises with infection and with inflamed linings.',
    'Urine is part of every visit, whatever the person came for.',
    'The aim is remission, or low activity, on 5 mg of prednisone or less.',
    'Missed doses, sun, infection and stopped drugs are the usual reasons for a flare. Ask without blame.',
  ],
  tools: ['lupus-year', 'flare-or-infection', 'sledai-map', 'lldas-check'],
  facts: [
    F('The words', '- Flare: a measurable rise in activity that needs a decision.\n- Activity: inflammation now, which can be undone. Damage: scars that stay.\n- SLEDAI-2K: activity score of 24 items over the last 30 days.\n- SLICC damage index: counts lasting harm in each organ.\n- DORIS remission and LLDAS (low disease activity state): the two targets.\n- Serologically active, clinically quiet: blood tests active, person well.\n- PGA: the doctor’s overall mark from 0 to 3.', ['sledai', 'doris', 'lldas', 'sacq']),
    F('The score', '- 8 points each: seizure, psychosis, confusion, eye, cranial nerve, lupus headache, stroke, vasculitis.\n- 4 each: arthritis (more than 2 joints), myositis, and casts, blood, protein or white cells in the urine.\n- 2 each: rash, hair loss, ulcers, pleurisy, pericarditis, low complement, raised dsDNA.\n- 1 each: fever over 38 °C, platelets under 100,000, white cells under 3,000.\nThe top is 105. Hemolysis, lung bleeding and myelitis are not in the list, so a dangerous flare can score low.', ['sledai']),
    F('What the score means', 'EULAR: 6 or less mild, 7 to 12 moderate, over 12 severe. Platelets follow their own bands: 50,000 to 100,000 mild, 20,000 to 50,000 moderate, under 20,000 severe. In the flare index a rise of more than 3 points is a mild or moderate flare and more than 12 a severe one; so is a new major organ, a hospital stay or prednisone over 0.5 mg/kg.', ['eular23', 'sfi']),
    F('Every visit', '- Story: joints, skin, chest, breath, mood, fever, pregnancy plans, missed doses.\n- Weight, blood pressure, ankles.\n- Urine dipstick and protein-creatinine ratio.\n- Blood count, creatinine, C3, C4, dsDNA.\n- A written activity mark.\nThe ACR asks for regular checks and at every change in state or drugs, and a damage check at least once a year. Every 3 months is usual; closer after a change.', ['acr25'], { varies: true }),
    F('C3, C4 and dsDNA', 'Compare each result with the person’s own quiet level. A fall in complement with a rise in dsDNA often comes before nephritis, so repeat urine and blood in about 4 weeks. It is not a reason for steroids alone. C4 can stay low for life in people born with few C4 genes.', ['sacq', 'acr25']),
    F('Active blood, quiet body', 'In Toronto, 56 of 924 people (6%) had raised dsDNA or low complement for two years without symptoms and without steroids. Of these, 59% had a flare, after a median of 3 years, and swings in the numbers did not predict it. After ten years they had less damage than matched patients (1.3 against 2.3 points). Watch closely; do not treat.', ['sacq', 'sacq2']),
    F('CRP and ESR', 'In 53 hospital stays the mean CRP was 11.2 mg/dL with infection and 5.4 with a flare. The exception: with inflamed linings a flare reached 8.7, without them 3.6. ESR divided by CRP (mm/h over mg/dL) of 2 or less pointed to infection, 15 or more to a flare. Small study: it leans, it does not decide.', ['crp']),
    F('Procalcitonin', 'Over 0.9 ng/mL: sensitivity 85%, specificity 86% for infection, from only 40 patients. Useful when high. A low value does not make a sick person on prednisone safe to send home.', ['pct']),
    F('Fever in lupus', 'Examine, culture blood and urine, film the chest. A focus, shaking chills, high white cells and high CRP speak for infection. Falling white cells, falling complement and several organs speak for a flare. Both can happen together. If the person looks ill, give antibiotics first and add steroid cover for those on long-term steroids: [[rheum-emergencies]].', ['crp', 'euro']),
    F('The targets', '- DORIS remission: clinical score 0, doctor’s mark under 0.5, prednisone 5 mg or less, stable drugs. Blood tests for complement and dsDNA do not count.\n- LLDAS: SLEDAI-2K 4 or less with no major organ, nothing new, mark 1 or less, prednisone 7.5 mg or less, stable drugs.\nPeople in remission had 40% less new damage in one Latin American cohort (hazard ratio 0.60).', ['doris', 'lldas']),
    F('What sets off a flare', '- Missed or stopped hydroxychloroquine: 2.5 times the flares in a trial.\n- Prednisone stopped at 5 mg: 27 of 100 against 7 of 100 in a year.\n- UV light, infection, smoking.\n- Pregnancy started while the disease is active: [[pregnancy-surgery]].\nAsk "what makes it hard to take the tablets?" Cost, night shifts and nausea are common answers.', ['hcqstop', 'corticolup', 'cle']),
    F('Infection and damage', 'Over ten years an infection was recorded in 36% of 1,000 people, and infection caused a quarter of deaths. Vaccines and tests before strong drugs: [[before-you-suppress]]. Damage grows with prednisone: average doses over 6 to 12 mg a day carried 2.5 times the damage of no prednisone, though a stricter model that corrects for sicker people could not prove it (1.5, 0.6 to 3.9).', ['euro', 'thamer']),
  ],
  traps: [
    'Raising prednisone because dsDNA went up in a person who is well.',
    'Skipping the urine because the visit was about a rash.',
    'Trusting a low CRP to exclude infection in someone who looks ill.',
    'Counting pyuria for lupus before the urine culture is back.',
    'Reading "SLEDAI 4" as harmless: 4 points can be new protein in the urine.',
    'Writing "did not take the drugs" and not asking why.',
  ],
};

const qFl: Question[] = [
  Q('lupus-flares', 1, 'A 29-year-old with lupus, off prednisone for two years, feels well. Examination and urine are normal. dsDNA doubled and C3 fell from 95 to 74 mg/dL. What do you do?', ['Prednisone 20 mg a day for a month', 'Start mycophenolate today', 'Repeat blood and urine in about 4 weeks', 'Nothing until next year'], 2, 'Active blood tests with a quiet body call for a closer look, not treatment. In the Toronto cohort swings in dsDNA and complement did not predict a flare, and untreated people gathered less damage. Prednisone or mycophenolate treats a number. Waiting a year ignores that nephritis starts silently.', ['sacq', 'sacq2']),
  Q('lupus-flares', 2, 'Which set of results speaks most strongly for infection in a febrile person with lupus?', ['CRP 18 mg/dL, ESR 34, white cells 14,200', 'CRP 1.2 mg/dL, ESR 88, white cells 2,400', 'CRP 0.8 mg/dL, C3 low, dsDNA rising', 'CRP 2.0 mg/dL, ESR 70, platelets 82,000'], 0, 'A high CRP with little ESR beside it (ratio about 2) and rising white cells point to infection. The other three show low CRP with tall ESR, falling cells or falling complement, the pattern of a flare. Even then, cultures are taken, because the evidence comes from a study of only 53 hospital stays.', ['crp']),
  Q('lupus-flares', 3, 'A person has five swollen joints, a new rash, low C3 and white cells of 3,400 per mm³. What is the SLEDAI-2K?', ['6', '9', '14', '8'], 3, 'Arthritis in more than two joints is 4, rash 2, low complement 2: total 8, a moderate score. White cells of 3,400 do not count, since SLEDAI-2K needs fewer than 3,000; that trap gives 9. The 2019 classification rule uses a different cut of 4,000.', ['sledai', 'crit']),
  Q('lupus-flares', 4, 'Which person is in DORIS remission?', ['Clinical score 0, dsDNA raised, mark 0.3, prednisone 4 mg', 'Clinical score 0, normal dsDNA, mark 0.2, prednisone 7.5 mg', 'One swollen wrist, normal dsDNA, mark 0.4, no prednisone', 'Clinical score 2, low C3, mark 0.9, prednisone 5 mg'], 0, 'Remission ignores dsDNA and complement. It needs a clinical score of 0, a doctor’s mark under 0.5 and prednisone of 5 mg or less. The second person takes too much prednisone (that fits low disease activity). The others still have clinical activity.', ['doris', 'lldas']),
  Q('lupus-flares', 5, 'A 17-year-old with lupus comes for a school form and feels fine. The nurse asks whether a urine test is needed. What do you answer?', ['No, only when ankles swell', 'Only if dsDNA is raised', 'Yes, at every visit', 'Once a year is enough'], 2, 'Nephritis starts without symptoms, and the share of people with it doubles after the diagnosis. Swollen ankles come late. dsDNA may be normal in some kidney flares, so it cannot decide who gives urine. Once a year leaves up to 12 months of silent damage.', ['greek', 'acr25']),
  Q('lupus-flares', 6, 'A 45-year-old with lupus has sharp chest pain on both sides, small effusions, new mouth ulcers and C3 below the usual level. CRP is 8 mg/dL, procalcitonin low, cultures and CT clean. What explains the CRP?', ['It proves a hidden bacterial infection', 'Serositis raises CRP in lupus', 'A laboratory error is likely', 'Hydroxychloroquine raises CRP'], 1, 'CRP stays low in most flares, but inflamed linings are the exception: mean 8.7 mg/dL against 3.6 without. Clean cultures, clean CT and low procalcitonin make infection unlikely, though it was right to look. Hydroxychloroquine does not raise CRP.', ['crp']),
  Q('lupus-flares', 7, 'Prednisone 5 mg was stopped in people whose lupus had been quiet for a year. What happened over the next 12 months compared with staying on 5 mg?', ['Flares were equal', 'Fewer flares, 7 against 27 in 100', 'No flares in either group', 'More flares, 27 against 7 in 100'], 3, 'In CORTICOLUP 17 of 63 people who stopped had a flare against 4 of 61 who stayed on 5 mg. That does not forbid stopping: damage was similar, 73 of 100 did well, and guidelines still aim for zero. It argues for a slow taper, hydroxychloroquine on board and early review.', ['corticolup', 'acr25']),
];

const fcFl = C('lupus-flares', [
  ['Flare', 'A measurable rise in lupus activity in one or more organs that needs a decision.'],
  ['Activity and damage', 'Activity is inflammation and can be undone. Damage is scar and stays.'],
  ['SLEDAI-2K window', 'The visit and the 30 days before.'],
  ['SLEDAI-2K items worth 4', 'Arthritis, myositis, urine casts, blood, protein, white cells.'],
  ['DORIS remission', 'Clinical score 0, doctor’s mark under 0.5, prednisone 5 mg or less, stable drugs.'],
  ['LLDAS', 'SLEDAI-2K 4 or less, no major organ, nothing new, mark 1 or less, prednisone 7.5 mg or less.'],
  ['CRP in a lupus flare', 'Usually low. High with infection or serositis.'],
  ['Active blood, quiet body', 'Watch closely, repeat in about 4 weeks, no steroid.'],
  ['ESR to CRP ratio', '2 or less points to infection, 15 or more to a flare (small study).'],
  ['Protein-creatinine ratio that starts a kidney work-up', 'Over 0.5 g/g.'],
]);

const kFl: CaseFile[] = [
  K('lupus-flares', 1, 'Thirteen and shivering', 'Emergency room, county hospital', [
    step('Amara is 13 with lupus. She has had fever and chills since last night. She takes mycophenolate and prednisone 15 mg a day. Her father drives a truck and brought her in after a night shift. First step?', [['Temperature', '39.4 °C (102.9 °F)', 'high'], ['Heart rate', '138 a minute', 'high'], ['Blood pressure', '92/50 mmHg', 'low'], ['Breathing', '28 a minute', 'high']], [
      ['-Treat as a flare with a steroid pulse', 'Low pressure and chills on two immunosuppressants: infection first.'],
      ['+Cultures, fluid, antibiotics within the hour, hydrocortisone cover', 'She may have sepsis. After weeks of prednisone her adrenal glands may not answer, so she needs stress doses.'],
      ['-Wait for CRP, procalcitonin and complement before giving any drug at all', 'Numbers must not delay treatment in a child who looks this ill.'],
    ]),
    step('She is steadier. Results.', [['CRP', '21 mg/dL', 'high'], ['ESR', '38 mm/h', 'high'], ['White cells', '16,800 per mm³', 'high'], ['C3', '88 mg/dL, her usual'], ['Urine', 'white cells and nitrite', 'high']], [
      ['+Kidney infection with sepsis', 'CRP high, ESR low beside it (ratio under 2), white cells up, complement steady, a focus in the urine.'],
      ['-Lupus nephritis flare', 'White cells in urine count for lupus only when infection is excluded. Complement is at her usual level.'],
      ['-Both, so raise prednisone to 60 mg', 'Nothing yet shows a flare.'],
    ]),
    step('What happens to her lupus drugs?', [], [
      ['-Stop everything, hydroxychloroquine too', 'Hydroxychloroquine does not weaken defense. Stopping it invites a flare.'],
      ['-Go on with all drugs unchanged, because a flare would be worse than this', 'Mycophenolate during sepsis is a needless risk.'],
      ['+Pause mycophenolate, keep hydroxychloroquine and steroid cover', 'Restart mycophenolate when the infection is under control, agreed with her rheumatologist.'],
    ]),
    step('Day 10: she is well, home, mycophenolate restarted. What do you repeat in four weeks?', [], [
      ['-ANA', 'It never tells about activity.'],
      ['+Urine ratio, blood count, C3, C4, dsDNA', 'A short pause can wake lupus. The kidney shows it first.'],
      ['-Nothing if she feels well and has no fever', 'Nephritis starts silently.'],
    ]),
  ], 'Chills, low pressure and a high CRP: treat infection now, cover the steroid, keep hydroxychloroquine, and check the kidney a month later.', ['crp', 'acr25', 'sledai']),
  K('lupus-flares', 2, 'The perfect blood test', 'Rheumatology clinic, second-year visit', [
    step('Mr. Ellis, 38, a high-school coach, feels well on hydroxychloroquine and prednisone 5 mg. What is part of today’s visit?', [['Last score', 'SLEDAI-2K 2 (dsDNA)'], ['Blood pressure', '122/78 mmHg']], [
      ['+Story, joints, skin, pressure, urine, blood count, C3, C4, dsDNA', 'Ten minutes that catch the silent organ.'],
      ['-Only dsDNA, since that is his marker', 'dsDNA alone misses kidneys, blood and skin.'],
      ['-No tests: he feels well', 'Feeling well is good news for the joints, no news from the kidney.'],
    ]),
    step('Results.', [['dsDNA', 'twice his usual', 'high'], ['C3', '70 mg/dL (usually 92)', 'low'], ['Urine ratio', '0.11 g/g'], ['Blood count', 'normal'], ['Examination', 'normal']], [
      ['-Prednisone 30 mg a day for a month, to stop the flare that is coming', 'He has no flare. You would add damage to a well man.'],
      ['-Ignore it and see him in a year', 'The change deserves a second look much sooner.'],
      ['+Repeat blood and urine in 4 weeks, ask about missed tablets', 'He admits he ran out of hydroxychloroquine for three weeks: the refill needed a new insurance form.'],
    ]),
    step('Four weeks later, tablets back on.', [['dsDNA', 'three times his usual', 'high'], ['C3', '61 mg/dL', 'low'], ['Urine', '80 mg/dL protein, 100 mg/dL creatinine', 'high'], ['Sediment', '15 red cells a field', 'high']], [
      ['+Ratio 0.8 g/g: plan a kidney biopsy now', '80 divided by 100 is 0.8 g/g, over 0.5, with red cells. He still feels perfect.'],
      ['-Ratio 0.08: normal', 'Check the sum: both are in mg/dL, so 80/100 is 0.8.'],
      ['-Wait three more months to see whether it is a trend', 'The trend is here. Kidney units do not grow back.'],
    ]),
    step('Biopsy: class III. A year after treatment he has a clinical score of 0, dsDNA still raised, doctor’s mark 0.2, prednisone 5 mg. Where is he?', [], [
      ['-Not in remission, because dsDNA is raised', 'The definition ignores serology on purpose.'],
      ['+In DORIS remission', 'Clinical score 0, mark under 0.5, prednisone 5 mg or less. Keep hydroxychloroquine and the immunosuppressant: 3 to 5 years for nephritis.'],
      ['-In low disease activity only', 'He meets every part of the stricter target.'],
    ]),
  ], 'A changing blood test earns a second look in weeks, not a steroid. The second look found the kidney.', ['sacq', 'doris', 'acr25', 'eular23']),
];

/* ───────────── 4. lupus-treatment ───────────── */
const treatment: Topic = {
  id: 'lupus-treatment', name: 'Treating lupus and getting off steroids', short: 'Treatment', pillar: 'lupus', hue: 280, icon: 'Pill',
  oneLiner: 'Hydroxychloroquine for everyone, prednisone for as short as possible, and a steroid-sparing drug early.',
  bigIdeas: [
    'Hydroxychloroquine is the base for nearly everyone, for life, at up to 5 mg/kg of real weight.',
    'Prednisone is a bridge. Reach 5 mg a day or less within 6 months, then aim for zero.',
    'If the taper fails, the answer is another drug, not more prednisone.',
    'Match the drug to the organ: skin, joints, blood, brain and kidney have different first choices.',
    'Three antibodies are approved in the United States for lupus outside the kidney: belimumab, anifrolumab and, since December 2026, obinutuzumab.',
    'Sun protection, vaccines, bones, blood pressure and birth control are treatment too.',
  ],
  tools: ['hcq-dose', 'steroid-off', 'lupus-ladder', 'sri-crowd'],
  facts: [
    F('The words', '- Antimalarial: hydroxychloroquine and its relatives; they calm the sensors for DNA and RNA.\n- Pulse: a very high steroid dose into a vein for 1 to 3 days.\n- Steroid-sparing drug: one that lets prednisone fall.\n- Conventional immunosuppressants: methotrexate, azathioprine, mycophenolate, cyclophosphamide.\n- Biologic: an antibody made in cells: belimumab (blocks BLyS), anifrolumab (blocks the interferon receptor), rituximab and obinutuzumab (remove B cells).\n- SRI-4 and BICLA: trial measures of response. SRI-4 needs 4 points off the score and nothing new.', ['acr25', 'eular23', 'tulip2']),
    F('Hydroxychloroquine: why', 'In 47 people with quiet lupus, 16 of 22 who were switched to placebo had a flare within 24 weeks, against 9 of 25 who stayed on it (relative risk 2.5, 1.1 to 5.6). The ACR and EULAR want it for everyone without a contraindication, also in remission and in pregnancy.', ['hcqstop', 'acr25', 'eular23']),
    F('Hydroxychloroquine: how much', 'Up to 5 mg/kg a day of real weight, maximum 400 mg. Tablets are not split: average the week, for example 60 kg: 200 and 400 mg on alternating days. The ACR allows 5 to 6.5 mg/kg for short courses. EULAR warns that doses under 5 had more flares in one cohort, so do not underdose out of fear. Watch with QT drugs, low glucose and G6PD deficiency.', ['acr25', 'eular23', 'hcqlabel'], { varies: true }),
    F('Hydroxychloroquine and the eye', 'At 4 to 5 mg/kg: under 2 in 100 have retinal harm in the first 10 years, almost 20 after 20 years. Over 5 mg/kg multiplies the odds by 5.7, tamoxifen by 4.6, kidney disease by 2.1. Exam at baseline, then retinal scan (OCT) and wide-field autofluorescence each year, from year 5 at the latest; from year 1 with kidney disease, tamoxifen or a start after 45. The harm does not undo itself.', ['melles', 'aao', 'acr25'], { updated: 'Updated 2025' }),
    F('Blood levels', 'Whole blood between 750 and 1,150 ng/mL gave the best balance in 1,842 people. Under 750 the odds of active lupus were 1.3 times higher; at 1,150 or more those of harm were 2.1 times higher, mostly in kidney disease. A very low level shows missed tablets: open a kind talk, not a lecture.', ['hcqlevel', 'acr25'], { updated: 'Updated 2025' }),
    F('Prednisone', '- Organ or life at risk: methylprednisolone 250 to 1,000 mg a day for 1 to 3 days (EULAR from 125 mg), then a lower oral dose than in the past.\n- Goal: 5 mg a day or less within 6 months, best zero.\n- Quiet for a year on 5 mg: stopping gave 27 flares per 100 in a year against 7 on 5 mg, so go slowly.\n- Stepping down: steroid first, then immunosuppressants after 3 to 5 quiet years; hydroxychloroquine stays.\n- Children: the same rules, with even more reason to spare steroid, since growth, bone and school are at stake ([[lupus-children]]).\nTaper steps, bone, adrenal: [[steroids]], [[steroid-bones]].', ['acr25', 'eular23', 'corticolup'], { varies: true }),
    F('Tablets', '- Methotrexate: joints and skin; 20 to 25 mg once a week, children 15 mg/m² ([[methotrexate]]).\n- Azathioprine: 2 to 3 mg/kg a day; the choice when a pregnancy is planned. Test TPMT, and NUDT15 where possible; people who lack either enzyme need another drug. Allopurinol raises it to a dangerous level.\n- Mycophenolate mofetil: 2 to 3 g a day in two doses, children 300 to 600 mg/m² twice a day. Harms the fetus: pregnancy test and reliable birth control.\nBlood count and liver tests: every 2 weeks for 8 weeks with azathioprine, monthly for 3 months with methotrexate.', ['acr25', 'nudt']),
    F('Belimumab', 'Catches BLyS. From age 5. Vein: 10 mg/kg every 2 weeks three times, then every 4 weeks. Skin: 200 mg a week; children 15 to under 40 kg every 2 weeks. Response at a year 58 against 44 of 100 and 43 against 34 in the vein trials, 61 against 48 under the skin. In a trial of Black patients 49 against 42 was not proven. Slow: judge at 6 months. Ask about low mood and suicidal thoughts directly; 988 is the US line.', ['benlysta']),
    F('Anifrolumab', 'Blocks the interferon receptor. Adults. 300 mg into a vein every 4 weeks or, since April 2026, 120 mg under the skin every week. TULIP-2: 48 against 32 of 100 responded. Strong on skin and on lowering prednisone. Shingles in 6.1 against 1.3 of 100: give the recombinant zoster vaccine first. Not for severe brain lupus.', ['saphnelo', 'tulip2', 'tulipsc', 'acr25'], { updated: 'Updated 2026' }),
    F('Anti-CD20', 'Obinutuzumab: FDA approval for adults with moderate to severe lupus announced on December 4, 2026. ALLEGORY, 303 adults: SRI-4 in 77 against 54 of 100 at a year; flare hazard 0.58 (0.40 to 0.82). 1,000 mg at day 1 and weeks 2, 24 and 26. Test hepatitis B first. Rituximab (1 g on days 1 and 15) is off label, for low platelets, hemolysis and stubborn disease.', ['allegory', 'acr25'], { updated: 'Updated 2026' }),
    F('By organ', '- Skin: creams, then methotrexate, mycophenolate, anifrolumab or belimumab.\n- Joints: methotrexate, azathioprine or mycophenolate, biologic early.\n- Linings: NSAID, colchicine or both, then steroid.\n- Low platelets or hemolysis with symptoms: steroid with IVIG, anti-CD20 or both.\n- Myelitis: pulse and IV cyclophosphamide.\n- Psychosis: antipsychotic, steroid and a strong immunosuppressant.\n- Kidney: [[lupus-nephritis]].', ['acr25', 'eular23']),
    F('Protection for all', '- Sun: SPF 50 or more mineral, 70 or more chemical, hats, shade; check vitamin D.\n- Vaccines before strong drugs: influenza, pneumococcal, zoster, COVID-19, HPV, hepatitis B; no live vaccine on strong drugs ([[before-you-suppress]]).\n- Bone plan once prednisone passes 2.5 mg a day for 3 months.\n- Blood pressure, lipids, no smoking, movement.\n- Birth control and pregnancy plans: [[pregnancy-surgery]].\n- NSAIDs short, and never with nephritis.', ['acr25', 'eular23']),
    F('What is coming', '- CAR T cells against CD19: 8 of 8 people with severe lupus reached remission without drugs in the first series (15 patients in all, median follow-up 15 months). Only in trials so far.\n- Deucravacitinib tablets: one of two phase 3 trials succeeded in November 2026.\n- Dapirolizumab pegol: 50 against 35 of 100 responded; a second trial runs.\nNone of the three is approved for lupus.', ['cart', 'poetyk', 'phoenycs'], { updated: 'Updated 2026' }),
  ],
  traps: [
    'Treating with prednisone alone because it works so fast.',
    'Dosing hydroxychloroquine by ideal weight, or giving everyone 400 mg.',
    'Stopping hydroxychloroquine during infection, surgery or pregnancy.',
    'Mycophenolate or methotrexate without a talk about birth control.',
    'Azathioprine without a TPMT test, or together with allopurinol.',
    'Judging belimumab after 6 weeks.',
  ],
};

const qTx: Question[] = [
  Q('lupus-treatment', 1, 'A man of 60 kg with normal kidneys starts hydroxychloroquine for life. Tablets hold 200 mg and are not split. Which plan fits the limit best?', ['400 mg every day', '200 mg every day', '400 mg every second day', '200 mg and 400 mg in turn'], 3, 'The limit is 60 × 5 = 300 mg a day. Turning between 200 and 400 mg gives exactly that mean. A daily 400 mg is 6.7 mg/kg and multiplies the odds of retinal harm; 200 mg a day or 400 mg every second day is only 3.3 mg/kg, and low doses go with more flares.', ['acr25', 'melles', 'eular23']),
  Q('lupus-treatment', 2, 'A 26-year-old has five swollen joints on hydroxychloroquine and has needed prednisone 12.5 mg for seven months. A pregnancy is planned next year. What is the best change?', ['Prednisone 20 mg until the joints settle', 'Add azathioprine after a TPMT test', 'Add mycophenolate 3 g a day', 'Stop hydroxychloroquine and add methotrexate'], 1, 'Prednisone above 5 mg after 6 months means a steroid-sparing drug is missing, and azathioprine is the one that fits a planned pregnancy. Mycophenolate and methotrexate harm the fetus. More prednisone deepens the problem, and hydroxychloroquine should never be the drug to go.', ['acr25']),
  Q('lupus-treatment', 3, 'Before the first dose of anifrolumab, which vaccine matters most?', ['Recombinant zoster vaccine', 'Live yellow fever vaccine', 'Oral typhoid vaccine', 'Live nasal influenza vaccine'], 0, 'Shingles occurred in 6.1% on anifrolumab and 1.3% on placebo, and the ACR suggests at least one dose of the recombinant zoster vaccine before the start in adults. The other three are live vaccines, which are avoided during treatment. Routine inactivated vaccines are updated at the same visit.', ['saphnelo', 'acr25']),
  Q('lupus-treatment', 4, 'A 52-year-old with an eGFR of 42 has taken hydroxychloroquine at 5 mg/kg for two years. When are the retinal scans due?', ['First scan after 5 years', 'Only if reading becomes hard', 'Every year from now', 'After 10 years, as harm is rare before'], 2, 'Kidney disease doubles the odds of retinal harm and raises blood levels, so the grace period of 5 years does not apply. The same holds with tamoxifen or a start after age 45. Waiting for symptoms is wrong because the harm cannot be undone.', ['aao', 'melles', 'hcqlevel']),
  Q('lupus-treatment', 5, 'In TULIP-2, 47.8% responded on anifrolumab and 31.5% on placebo at one year. How many people must be treated for one extra response?', ['About 2', 'About 6 to 7', 'About 16', 'About 48'], 1, 'The difference is 16.3 points, and 100 divided by 16.3 is about 6. Sixteen is the difference itself, not the number needed to treat. The figure of 48 ignores that a third responded on standard care alone, which is why trials need a placebo group.', ['tulip2']),
  Q('lupus-treatment', 6, 'A 15-year-old weighing 34 kg has active lupus despite hydroxychloroquine and azathioprine. The family lives two hours from an infusion center. Which belimumab plan is on the label?', ['It is not approved under 18 years', '10 mg/kg under the skin every week', '200 mg under the skin every 2 weeks', '400 mg under the skin every 4 weeks'], 2, 'Belimumab is approved from age 5. Children of 15 to under 40 kg use 200 mg every 2 weeks at home with the autoinjector; from 40 kg it is weekly. The dose of 10 mg/kg is the infusion dose. Home treatment saves this family a four-hour drive.', ['benlysta']),
  Q('lupus-treatment', 7, 'A 40-year-old has platelets of 12,000 per mm³, nosebleeds and bruises from active lupus. What treatment does the ACR 2025 guideline favor?', ['Hydroxychloroquine and a check in 3 months', 'Steroid with IVIG, anti-CD20 or both', 'Removal of the spleen first', 'Methotrexate alone'], 1, 'Symptomatic low platelets need fast action: steroid with IVIG and/or anti-CD20 treatment. Hydroxychloroquine stays but acts over months. Splenectomy is a late option, after TPO drugs, and those are avoided with antiphospholipid antibodies. Methotrexate is slow and can lower platelets itself.', ['acr25', 'eular23']),
];

const fcTx = C('lupus-treatment', [
  ['Hydroxychloroquine dose', 'Up to 5 mg/kg a day of real weight, maximum 400 mg.'],
  ['Eye checks on hydroxychloroquine', 'Baseline, then yearly from year 5 at the latest; from year 1 with kidney disease, tamoxifen or a start after 45.'],
  ['Prednisone goal in lupus', '5 mg a day or less within 6 months, then zero if possible.'],
  ['Pulse steroid', 'Methylprednisolone 250 to 1,000 mg a day into a vein for 1 to 3 days.'],
  ['Belimumab', 'Antibody against BLyS, the survival signal of B cells. Approved from age 5.'],
  ['Anifrolumab', 'Antibody against the type I interferon receptor. Watch for shingles.'],
  ['Obinutuzumab', 'Anti-CD20 antibody; FDA approval for lupus announced in December 2026. Test hepatitis B first.'],
  ['Drug for joints when pregnancy is planned', 'Azathioprine, after a TPMT test.'],
  ['Order of stepping down', 'Steroid first, immunosuppressant after 3 to 5 quiet years, hydroxychloroquine stays.'],
  ['SRI-4', 'Trial response: 4 points off the score, no new organ flare, no worse doctor’s mark.'],
]);

const kTx: CaseFile[] = [
  K('lupus-treatment', 1, 'Eleven months on prednisone', 'Rheumatology clinic, first visit after a move', [
    step('Ms. Baker, 34, a school bus driver, has lupus of joints and skin. She takes hydroxychloroquine 200 mg and prednisone 15 mg a day; each time she goes under 10 mg the joints swell. What do you conclude?', [['Weight', '82 kg'], ['Swollen joints', '4', 'high'], ['Urine', 'normal'], ['Blood pressure', '142/90 mmHg', 'high']], [
      ['-She needs prednisone 20 mg to be free of swelling, whatever it costs', 'Eleven months over 5 mg is already the problem.'],
      ['+The base is too low and a steroid-sparing drug is missing', '5 mg/kg would allow 400 mg; she takes half. And the failed taper calls for another drug.'],
      ['-Lupus cannot be controlled in her', 'Two simple steps have not been tried.'],
    ]),
    step('She asks about the plan. She has two children, has had her tubes tied, and has a shaky insurance plan.', [['TPMT', 'normal'], ['eGFR', '96'], ['Hepatitis B', 'negative']], [
      ['+Hydroxychloroquine 400 mg, methotrexate 20 mg weekly with folic acid, taper on paper', 'Both are cheap generics. Low threshold for belimumab or anifrolumab if this fails in 3 to 6 months.'],
      ['-Cyclophosphamide for six months', 'Kept for organs in danger. Joints and skin are not that.'],
      ['-Rituximab as the first step', 'Off label and not needed here.'],
    ]),
    step('What else goes on the list today?', [['Vaccines', 'last influenza shot 3 years ago'], ['Bone density', 'never done']], [
      ['-Nothing: one step at a time', 'Some steps must come before the strong drugs work.'],
      ['+Eye baseline, vaccines, bone plan, blood pressure, sun protection', 'She drives in full sun: long sleeves, window film, SPF 50 or more. Eleven months of prednisone also call for a bone check.'],
      ['-A yearly ANA', 'It tells nothing.'],
    ]),
    step('Six months later: prednisone 5 mg, one swollen joint, new widespread rash after the summer.', [['Skin', 'about 20% of the surface', 'high'], ['Methotrexate', '25 mg weekly']], [
      ['-Prednisone 40 mg a day for the next three months', 'You would lose all you gained.'],
      ['+Zoster vaccine now, then anifrolumab', 'Strong on skin and on steroid sparing. The weekly pen can be used at home between bus shifts.'],
      ['-Lenalidomide', 'The last resort in the ACR plan for skin lupus.'],
    ]),
    step('A year later: clear skin, no swollen joint, prednisone 5 mg for 12 months. She wants to stop it.', [], [
      ['-Stop tomorrow', 'Quiet people who stopped at 5 mg had 27 flares per 100 in a year, against 7 who stayed. Her adrenal glands also need time.'],
      ['-Never stop: 5 mg a day is harmless and she should take it for life', 'Zero is the goal of both guidelines, and 73 of 100 managed it in the trial.'],
      ['+Lower slowly over months, other drugs unchanged, early visits', 'With a strong base she has better odds than the trial had. Agree on what to do at the first swollen joint.'],
    ]),
  ], 'A failed taper is a request for another drug. Fill up hydroxychloroquine, add a steroid-sparing drug, then lower slowly.', ['acr25', 'eular23', 'corticolup', 'saphnelo']),
  K('lupus-treatment', 2, 'The tablets in the drawer', 'Pediatric lupus clinic', [
    step('Leila, 16, has had lupus nephritis for two years. Her urine protein is back. She takes, on paper, hydroxychloroquine 200 mg, mycophenolate 2 g and prednisone 5 mg. How do you start?', [['Weight', '50 kg'], ['Urine ratio', '1.2 g/g', 'high'], ['Hydroxychloroquine level', 'under 50 ng/mL', 'low']], [
      ['-Tell her parents that she lies', 'You would lose her trust and learn nothing.'],
      ['+Time alone with her: "Many people miss tablets. What gets in the way?"', 'She says mycophenolate makes her sick at school, and prednisone made her face round, so all of it went into a drawer.'],
      ['-Add cyclophosphamide at once', 'The drugs did not fail. They were never in her blood.'],
    ]),
    step('What do you offer?', [], [
      ['+Enteric-coated tablets, evening doses, weekly pill box, a taper promise in writing', 'You remove the causes one at a time, and she chooses the reminder herself.'],
      ['-A stern warning about dialysis', 'Fear works for a week.'],
      ['-All tablets under the eye of the school nurse each morning, whether she likes it or not', 'It may help some; for her it would be shame in front of friends. Ask before you decide.'],
    ]),
    step('She also says she has a boyfriend. What must be covered today?', [], [
      ['-Nothing: that is for her family doctor', 'Mycophenolate harms a fetus. It is your drug and your talk.'],
      ['+Pregnancy test, reliable birth control, antiphospholipid antibodies first', 'Florida law and clinic rules on consent matter; so does her privacy. Antiphospholipid antibodies rule out estrogen.'],
      ['-Stop mycophenolate and give nothing', 'The kidney needs treatment now.'],
    ]),
    step('Three months later the level is 900 ng/mL and urine 0.4 g/g. What do you say about the future?', [['Prednisone', '4 mg a day']], [
      ['-"You can stop hydroxychloroquine once you are well."', 'It is the one drug that stays, in remission and in pregnancy.'],
      ['-"Come back in a year."', 'After a relapse the kidney needs a look every month or two.'],
      ['+"Prednisone goes next. Here is the plan for moving to adult care."', 'She sees that her effort buys something. A handover with a named adult doctor avoids the gap in which many teenagers relapse.'],
    ]),
  ], 'Before you call it drug failure, measure the drug and ask what makes it hard. Then change the plan, not the person.', ['acr25', 'hcqlevel', 'eular23']),
];

const topics: Topic[] = [diagnosis, organs, flares, treatment];
const questions: Question[] = [...qDx, ...qOrg, ...qFl, ...qTx];
const flashcards: Flashcard[] = [...fcDx, ...fcOrg, ...fcFl, ...fcTx];
const cases: CaseFile[] = [...kDx, ...kOrg, ...kFl, ...kTx];

export const DOMAIN: Domain = {
  sources, topics, questions, flashcards, cases,
  notConfirmed: [
    'EULAR 2023: the treatment figure is an image and could not be read; the severity bands come from its footnotes, and drug doses are taken from the ACR 2025 table and FDA labels.',
    'Obinutuzumab in lupus outside the kidney (ALLEGORY and the December 2026 approval): news summaries only; neither the paper nor the new label was open.',
    'Dapirolizumab pegol (PHOENYCS GO) and deucravacitinib (POETYK SLE-1 and SLE-2): news summaries only.',
    'Hydroxychloroquine eye checks: the 2025 American Academy of Ophthalmology revision was read in a professional summary.',
    'Figures for mimics (parvovirus and others) are standard teaching; no frequency is given because none was checked.',
    'The 4-week repeat after a change in complement or dsDNA, the 3-month visit rhythm and the 6-month mark for belimumab are common practice; the guidelines read here give no fixed interval.',
    'Estrogen and antiphospholipid antibodies, enteric-coated mycophenolate for nausea, and stress-dose steroid cover: standard practice, owned and sourced by the pages on antiphospholipid syndrome, pregnancy and steroids.',
  ],
};
