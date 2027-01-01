import type { CaseFile, CaseStep, Domain, Fact, Flashcard, Question, Source, Topic } from '../types';

// Axial spondyloarthritis: finding it, watching the spine, treating it.
const S = (id: string, label: string, year: number, url: string, note?: string): Source => ({ id: `sa-${id}`, label, year, url, ...(note ? { note } : {}) });
const F = (title: string, body: string, src: string[], extra: Pick<Fact, 'varies' | 'updated'> = {}): Fact => ({ title, body, src: src.map((s) => `sa-${s}`), ...extra });
const Q = (topic: string, n: number, stem: string, choices: string[], answer: number, why: string, src: string[]): Question => ({ id: `${topic}-${n}`, topic, stem, choices, answer, why, src: src.map((s) => `sa-${s}`) });
const C = (topic: string, cards: [string, string][]): Flashcard[] => cards.map(([front, back], i) => ({ id: `fc-${topic}-${i + 1}`, topic, front, back }));
type D = [string, string, ('high' | 'low')?];
/** A case step. The first letter of a choice marks it: "+" correct, "-" not. */
const step = (prompt: string, rows: D[], choices: [string, string][]): CaseStep => ({
  prompt, ...(rows.length ? { data: rows.map(([label, value, flag]) => ({ label, value, ...(flag ? { flag } : {}) })) } : {}),
  choices: choices.map(([t, feedback]) => ({ text: t.slice(1), feedback, ...(t[0] === '+' ? { correct: true } : {}) })),
});
const K = (topic: string, n: number, title: string, setting: string, steps: CaseStep[], takeaway: string, src: string[]): CaseFile => ({ id: `case-${topic}-${n}`, topic, title, setting, steps, takeaway, src: src.map((s) => `sa-${s}`) });

const sources: Source[] = [
  S('acr26', 'American College of Rheumatology, SAA and SPARTAN. 2026 axial spondyloarthritis guidelines, adults and juvenile: summary', 2026, 'https://assets.contentstack.io/v3/assets/bltee37abb6b278ab2c/blt424f1e71604af245/axspa-guideline-summary-2026.pdf', 'summary; the full paper was still in review in December 2026'),
  S('acrnews', 'American College of Rheumatology. New guidelines advance treatment of axial spondyloarthritis in adults and youth', 2026, 'https://rheumatology.org/press-releases/new-guidelines-advance-treatment-of-axial-spondyloarthritis-in-adults-and-youth/', 'press release'),
  S('asas22', 'Ramiro S and others. ASAS-EULAR recommendations for the management of axial spondyloarthritis: 2022 update. Ann Rheum Dis 2023', 2023, 'https://ard.bmj.com/content/82/1/19'),
  S('eularimg', 'Medical Independent. New classification criteria and recommendations in spondyloarthritis (EULAR 2026)', 2026, 'https://www.medicalindependent.ie/clinical-news/new-classification-criteria-and-recommendations-in-spa/', 'news summary of the EULAR 2026 imaging recommendations'),
  S('ibp', 'Sieper J and others. New criteria for inflammatory back pain: a real patient exercise by ASAS experts. Ann Rheum Dis 2009', 2009, 'https://doi.org/10.1136/ard.2008.101501', 'abstract only'),
  S('lr04', 'Rudwaleit M and others. How to diagnose axial spondyloarthritis early. Ann Rheum Dis 2004', 2004, 'https://doi.org/10.1136/ard.2003.011247', 'abstract and worked examples'),
  S('lr06', 'Rudwaleit M, Feldtkeller E, Sieper J. Easy assessment of axial spondyloarthritis at the bedside. Ann Rheum Dis 2006', 2006, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC1798277'),
  S('b27us', 'Reveille JD and others. The prevalence of HLA-B27 in the US: NHANES 2009. Arthritis Rheum 2012', 2012, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4038331'),
  S('prev', 'Reveille JD, Witter JP, Weisman MH. Prevalence of axial spondylarthritis in the United States. Arthritis Care Res 2012', 2012, 'https://doi.org/10.1002/acr.21621', 'abstract only'),
  S('delay', 'Zhao SS and others. Diagnostic delay in axial spondyloarthritis: systematic review and meta-analysis. Rheumatology 2021', 2021, 'https://doi.org/10.1093/rheumatology/keaa807', 'abstract only'),
  S('sex', 'Rusman T and others. Gender differences in axial spondyloarthritis: women are not so lucky. Curr Rheumatol Rep 2018', 2018, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5949138'),
  S('asas09', 'Rudwaleit M and others. ASAS classification criteria for axial spondyloarthritis (part II). Ann Rheum Dis 2009', 2009, 'https://doi.org/10.1136/ard.2009.108233', 'abstract only'),
  S('crit25', 'ASAS and SPARTAN. Revised classification criteria for axial spondyloarthritis. ACR Convergence 2025 abstract', 2025, 'https://acrabstracts.org/abstract/the-assessments-in-spondyloarthritis-international-society-asas-and-spondyloarthritis-research-and-treatment-network-spartan-revised-classification-criteria-for-axial-spondyloarthritis-developmen/', 'meeting abstract'),
  S('crit25pts', 'Medicom conference report, ACR 2025: revised axial spondyloarthritis criteria with point weights', 2025, 'https://conferences.medicom-publishers.com/specialisation/rheumatology/acr-2025/a-joint-asas-spartan-initiative-proposes-revised-diagnostic-criteria-for-axial-spondyloarthritis-2/', 'congress report'),
  S('mny', 'Modified New York criteria for ankylosing spondylitis (table)', 2012, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3403902/table/T1', 'table only'),
  S('grades', 'Radiographic grades of sacroiliitis, 0 to 4 (table)', 2018, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6132717/table/Tab1', 'table only'),
  S('mrifp', 'de Winter J and others. MRI of the sacroiliac joints in healthy individuals, runners and women with postpartum back pain. Arthritis Rheumatol 2018', 2018, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6032910'),
  S('mricut', 'Maksymowych WP and others. Data-driven definitions for active and structural MRI lesions in the sacroiliac joint. Rheumatology 2021', 2021, 'https://doi.org/10.1093/rheumatology/keab099', 'abstract only'),
  S('desir', 'Molto A and others. Sacroiliac radiographic progression over 10 years (DESIR). Ann Rheum Dis 2024', 2024, 'https://doi.org/10.1136/ard-2023-225184', 'abstract only'),
  S('joas', "O'Shea FD and others. Juvenile-onset versus adult-onset ankylosing spondylitis. Ann Rheum Dis 2009", 2009, 'https://doi.org/10.1136/ard.2008.092304', 'abstract only'),
  S('cocas', 'Huang SX and others. Adult-onset and juvenile-onset non-radiographic axial spondyloarthritis (COCAS cohort). 2023', 2023, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10537580'),
  S('eam', 'Stolwijk C and others. Prevalence of extra-articular manifestations in ankylosing spondylitis: meta-analysis. Ann Rheum Dis 2015', 2015, 'https://doi.org/10.1136/annrheumdis-2013-203582', 'abstract only'),
  S('merck', 'Merck Manual Professional. Ankylosing spondylitis', 2026, 'https://www.merckmanuals.com/professional/musculoskeletal-and-connective-tissue-disorders/joint-disorders/ankylosing-spondylitis?media=full', 'secondary source'),
  S('lbp', 'ACR Appropriateness Criteria: low back pain, 2021 update. J Am Coll Radiol 2021', 2021, 'https://pubmed.ncbi.nlm.nih.gov/34794594/', 'abstract only'),
  S('progress', 'Poddubnyy D and others. Baseline damage, acute-phase reactants and smoking predict spinal progression. Arthritis Rheum 2012', 2012, 'https://doi.org/10.1002/art.33465', 'abstract only'),
  S('haroon', 'Haroon N and others. The impact of TNF inhibitors on radiographic progression in ankylosing spondylitis. Arthritis Rheum 2013', 2013, 'https://doi.org/10.1002/art.38070', 'abstract only'),
  S('surpass', 'Baraliakos X and others. Secukinumab versus adalimumab biosimilar on radiographic progression (SURPASS). Arthritis Rheumatol 2024', 2024, 'https://doi.org/10.1002/art.42852', 'abstract only'),
  S('bony', 'Gazel U and others. Disease-specific definitions of new bone formation on spine radiographs: systematic review. Rheumatol Adv Pract 2024', 2024, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11142627'),
  S('basmi', 'BASMI-10 scoring tables (Conseil scientifique, Luxembourg)', 2012, 'https://conseil-scientifique.public.lu/content/dam/conseil_scientifique/publications/immunomodulateurs/basmi-10-e-2.pdf'),
  S('mobility', 'Chilton-Mitchell L and others. Normative values for the BASMI in a UK population. Rheumatology 2013', 2013, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3798717'),
  S('asdas', 'Wiąk-Walerowicz K and others. Comparison of ASDAS and BASDAI in axial spondyloarthritis. Reumatologia 2024', 2024, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10979369'),
  S('sap', 'Tofacitinib in ankylosing spondylitis, statistical analysis plan (NCT03502616): ASDAS response definitions', 2020, 'https://cdn.clinicaltrials.gov/large-docs/16/NCT03502616/SAP_001.pdf'),
  S('fracture', 'Westerveld LA and others. Spinal fractures in patients with ankylosing spinal disorders: systematic review. Eur Spine J 2009', 2009, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2899332'),
  S('ao', 'AO Surgery Reference. Fractures of the ankylosed spine', 2024, 'https://surgeryreference.aofoundation.org/spine/trauma/subaxial-cervical/further-reading/ankylotic-spine'),
  S('boast', 'British Orthopaedic Association. BOAST: assessment of the spine in the trauma patient', 2025, 'https://www.boa.ac.uk/resource/boast-assessment-of-the-spine-in-the-trauma-patient.html'),
  S('heartlung', 'Momeni M and others. Cardiopulmonary manifestations of ankylosing spondylitis. Int J Rheumatol 2011', 2011, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3087354'),
  S('exercise', 'Regnaux JP and others. Exercise programmes for ankylosing spondylitis. Cochrane Database Syst Rev 2019', 2019, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6774752'),
  S('enradas', 'Sieper J and others. Continuous versus on-demand diclofenac over 2 years (ENRADAS). Ann Rheum Dis 2016', 2016, 'https://doi.org/10.1136/annrheumdis-2015-207897', 'abstract only'),
  S('cnt', 'CNT Collaboration. Vascular and upper gastrointestinal effects of NSAIDs: individual participant meta-analyses. Lancet 2013', 2013, 'https://doi.org/10.1016/S0140-6736(13)60900-9', 'abstract only'),
  S('celebrex', 'Celebrex (celecoxib) label. DailyMed', 2026, 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=2aea0f50-b823-42ba-ab13-b40168bd55a2'),
  S('naprosyn', 'Naprosyn, EC-Naprosyn and Anaprox DS (naproxen) label, FDA', 2021, 'https://www.accessdata.fda.gov/drugsatfda_docs/label/2021/017581s115,018164s065,020067s064lbl.pdf'),
  S('coastv', 'van der Heijde D and others. Ixekizumab in ankylosing spondylitis (COAST-V). Lancet 2018', 2018, 'https://doi.org/10.1016/S0140-6736(18)31946-9', 'abstract only'),
  S('coastx', 'Deodhar A and others. Ixekizumab in non-radiographic axial spondyloarthritis (COAST-X). Lancet 2020', 2020, 'https://doi.org/10.1016/S0140-6736(19)32971-X', 'abstract only'),
  S('measure', 'Baeten D and others. Secukinumab in ankylosing spondylitis (MEASURE 1 and 2). N Engl J Med 2015', 2015, 'https://doi.org/10.1056/NEJMoa1505066', 'abstract only'),
  S('cosentyx', 'Cosentyx (secukinumab) label, FDA 2026', 2026, 'https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/125504s099lbl.pdf'),
  S('taltz', 'Taltz (ixekizumab) label, FDA 2020', 2020, 'https://www.accessdata.fda.gov/drugsatfda_docs/label/2020/125521s019lbl.pdf'),
  S('bimzelx', 'Bimzelx (bimekizumab) label, FDA 2024: BE MOBILE 1 and 2 results', 2024, 'https://www.accessdata.fda.gov/drugsatfda_docs/label/2024/761151s005s006s007lbl.pdf'),
  S('axis1', 'van der Heijde D and others. Upadacitinib in ankylosing spondylitis (SELECT-AXIS 1). Lancet 2019', 2019, 'https://doi.org/10.1016/S0140-6736(19)32534-6', 'abstract only'),
  S('axis2', 'Deodhar A and others. Upadacitinib in non-radiographic axial spondyloarthritis (SELECT-AXIS 2). Lancet 2022', 2022, 'https://doi.org/10.1016/S0140-6736(22)01212-0', 'abstract only'),
  S('tofa', 'Deodhar A and others. Tofacitinib for ankylosing spondylitis: phase III trial. Ann Rheum Dis 2021', 2021, 'https://doi.org/10.1136/annrheumdis-2020-219601', 'abstract only'),
  S('rinvoq', 'Rinvoq (upadacitinib) label, FDA November 2026', 2026, 'https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/211675s037lbl.pdf'),
  S('xeljanz', 'Xeljanz (tofacitinib) label, FDA September 2026', 2026, 'https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/203214s042lbl.pdf'),
  S('uvereg', 'Lindström U and others. Anterior uveitis with secukinumab or TNF inhibitors in Sweden. Ann Rheum Dis 2021', 2021, 'https://www.healio.com/news/rheumatology/20210709/monoclonal-tnf-inhibitors-outperform-secukinumab-etanercept-for-preventing-uveitis-in-spa', 'numbers read in a news report of the paper'),
  S('uvebim', 'Brown MA and others. Low uveitis rates with bimekizumab: pooled phase 2b/3 results. Ann Rheum Dis 2024', 2024, 'https://doi.org/10.1136/ard-2024-225933', 'abstract only'),
  S('optimise', 'Landewé RB and others. Certolizumab dose reduction or withdrawal in remission (C-OPTIMISE). Ann Rheum Dis 2020', 2020, 'https://doi.org/10.1136/annrheumdis-2019-216839', 'abstract only'),
];

/* ───────────── 1. axspa-diagnosis ───────────── */
const dx: Topic = {
  id: 'axspa-diagnosis', name: 'Back pain that is better with movement', short: 'Diagnosis', pillar: 'spine', hue: 28, icon: 'Activity',
  oneLiner: 'Young, slow start, worse at night, better with exercise: that story starts the search, and two or three more clues finish it.',
  bigIdeas: [
    'About 5 in 100 people with chronic low back pain have axial spondyloarthritis. No single clue settles it; clues multiply.',
    'HLA-B27 is a good test in the right person and a poor screen: most carriers never get the disease.',
    'A normal film does not rule it out. MRI shows the inflammation years earlier, but healthy people can have edema too.',
    'Women get this disease about as often as men and wait longer for the name.',
    'In children it starts in the hips, knees and heels. The back speaks later.',
  ],
  tools: ['back-night', 'back-pain-odds', 'b27-truth', 'si-grader'],
  facts: [
    F('The words', '- Axial spondyloarthritis (axSpA): inflammation of the sacroiliac joints and spine.\n- Sacroiliac (SI) joint: where the sacrum meets the pelvis, under the dimples of the low back.\n- Radiographic axSpA: definite damage of the SI joints on a plain film. The older name is ankylosing spondylitis (AS).\n- Non-radiographic axSpA: the same illness without definite film damage.\n- Enthesitis: inflammation where a tendon or ligament joins bone, such as the back of the heel.\n- Dactylitis: a whole finger or toe swollen like a sausage.\n- HLA-B27: a common inherited tissue type linked with the disease.', ['asas09', 'mny', 'merck']),
    F('Inflammatory back pain: 4 of 5', 'Ask these five about back pain that has lasted 3 months:\n- it began before age 40\n- it crept in slowly\n- exercise helps\n- rest does not help\n- it hurts at night (and eases on getting up)\nFour of five gave 77% sensitivity and 92% specificity among the experts’ own patients, and 80% and 72% in 648 others. So about 1 in 4 people without the disease also fit.', ['ibp']),
    F('Start at 5% and multiply', 'Turn 5% into odds (0.053), multiply by the likelihood ratio (LR) of each clue, and turn back.\n- LR 9.0: HLA-B27, MRI sacroiliitis\n- 7.3 uveitis, 6.4 family history, 5.1 clear relief with an NSAID\n- 4.5 dactylitis, 4.0 joint swelling, 4.0 bowel disease\n- 3.4 heel pain, 3.1 inflammatory back pain, 2.5 psoriasis, 2.5 raised CRP\nInflammatory back pain alone gives 14%; with HLA-B27, 59%; add uveitis, 91%. The clues are treated as independent, which flatters the result a little.', ['lr06', 'lr04']),
    F('What a negative clue does', 'Three negatives count: HLA-B27 (LR 0.11), MRI (0.11) and no relief from a full-dose NSAID (0.27). Absent uveitis, psoriasis, bowel disease or swollen joints mean little early on, since they may come years later. A normal CRP (0.63) barely moves the odds.', ['lr06']),
    F('HLA-B27, read correctly', 'In people of European descent the test is about 90% sensitive and 90% specific. That is good. The low number is the predictive value: 6.1% of US adults carry the gene and about 1% have spondyloarthritis, so most carriers are well.\n- Carriers: 7.5% of White, 4.6% of Mexican American and about 1.1% of Black adults (the last figure is unstable).\n- In psoriasis or bowel disease only about half of patients carry it (LR 5.0).\nA first-degree relative who carries the gene has a risk near 20%.', ['lr06', 'b27us', 'prev', 'merck']),
    F('Sacroiliac films: grades 0 to 4', '- 0 normal\n- 1 suspicious, margins blurred\n- 2 small erosions or sclerosis, joint width kept\n- 3 clear disease: erosions, sclerosis, a wider or narrower joint, or partial fusion\n- 4 complete fusion\nRadiographic disease needs grade 2 on both sides, or grade 3 or 4 on one side, plus a clinical criterion (back pain that improves with exercise, a stiff lumbar spine or reduced chest expansion).', ['mny', 'grades']),
    F('Which picture first', '- US adults: a pelvis film from the front, then MRI of the SI joints without contrast if the film does not settle it.\n- US children: SI joint MRI without contrast first.\n- Europe since 2026: MRI first at every age, with low-dose CT if MRI is impossible.\n- Lumbar spine MRI misses the point: order the SI joints, read by someone who knows this disease. No repeat films on a calendar.', ['acr26', 'acrnews', 'eularimg'], { varies: true, updated: 'Updated 2026' }),
    F('MRI edema in people who are well', 'Using the older ASAS rule for a positive scan, this many were "positive":\n- 43 of 47 with axSpA (92%)\n- 11 of 47 healthy people (23%)\n- 3 of 24 runners (13%)\n- 4 of 7 women with back pain after childbirth (57%)\nDeep edema, more than 1 cm from the joint, was seen in 89% with disease and in none of the healthy people or runners. Edema in 4 or more joint quadrants, or in the same place on 3 slices in a row, and erosions make the scan convincing.', ['mrifp', 'mricut']),
    F('Classification criteria are for studies', '- 2009: back pain for 3 months that began before 45, plus sacroiliitis on imaging and 1 feature, or HLA-B27 and 2 features (sensitivity 83%, specificity 84%).\n- Revised by ASAS and SPARTAN: MRI 8 points (or film 7), HLA-B27 4, inflammatory back pain 3, and 1 each for CRP, uveitis, bowel disease, psoriasis, heel enthesitis and arthritis. Cut 11: sensitivity 80%, specificity 90%.\nThey sort people for trials. The diagnosis stays yours, and other causes come first.', ['asas09', 'crit25', 'crit25pts'], { updated: 'Revised 2025 to 2026' }),
    F('Who gets it, and how long they wait', 'Spondyloarthritis affects about 0.9 to 1.4% of US adults, with no clear difference between the sexes. The mean wait from first pain to diagnosis is 6.7 years. Women waited 8.8 years against 6.5 for men in one pooled analysis: they have less film damage, more enthesitis, and fewer doctors who think of it.', ['prev', 'delay', 'sex']),
    F('Beyond the back', 'Among people with ankylosing spondylitis about 26% have had uveitis, 9% psoriasis and 7% inflammatory bowel disease. Ask every patient about a painful red eye, skin plaques, and long-lasting diarrhea or blood. Active eye, skin and gut disease changes the drug you choose. More in [[gut-eye-joint]] and [[psoriatic-arthritis]].', ['eam', 'acr26']),
    F('Children: hip and heel first', 'When it begins by age 16, 26% have only limb joint disease at first, against 5% of adults. Hips are involved about twice as often (24% against 13%), and fewer have back symptoms at the start (38% against 59%). In a child think of a stiff hip, a swollen knee and sore heels, more so with a family history. The childhood label is often enthesitis-related arthritis: see [[jia-types]].', ['joas', 'cocas']),
    F('When it is something else', 'Look for another cause when the pain comes with:\n- new weakness, numb saddle area, or bladder or bowel trouble: cauda equina, same-day MRI\n- cancer in the past, or weight loss\n- fever, injected drug use or a recent blood infection\n- a fall, older age or steroids: fracture\nPlain back pain without these needs no picture in the first 6 weeks. Degenerate discs, hip disease and postpartum strain are the usual mimics.', ['lbp']),
  ],
  traps: [
    'Calling HLA-B27 a "nonspecific" test. Its specificity is about 90%; what is low is the chance that a random carrier is ill.',
    'Ruling out the disease because the film, the CRP or both are normal.',
    'Ordering a lumbar MRI for a sacroiliac question.',
    'Reading a little edema in a runner or a new mother as sacroiliitis.',
    'Not asking a woman with "fibromyalgia" whether exercise helps and nights are bad.',
    'Waiting for back pain in a teenager with hip pain, sore heels and a father with ankylosing spondylitis.',
  ],
};
const dxQ: Question[] = [
  Q('axspa-diagnosis', 1, 'A 27-year-old man has had low back pain for 14 months. It wakes him at 4 a.m., eases once he walks around, and crept in slowly. A weekend on the couch makes it worse. He has no other illness. If 5% of people with chronic back pain have axial spondyloarthritis, about how likely is it in him before any test?', ['About 1%', 'About 14%', 'About 45%', 'About 60%', 'About 90%'], 1, 'Inflammatory back pain has a likelihood ratio of 3.1, which lifts 5% to about 14%. A value near 60% needs HLA-B27 as well, and 90% needs a third strong clue such as uveitis. The story opens the work-up; it does not close it.', ['lr04', 'lr06']),
  Q('axspa-diagnosis', 2, 'A healthy 40-year-old woman has a positive HLA-B27 from a commercial test panel. She has no back pain, eye trouble or joint swelling. Which statement is right?', ['She has early spondyloarthritis and needs an SI joint MRI', 'The test has low specificity and should never be ordered', 'About half of carriers develop ankylosing spondylitis by age 50', 'Most carriers stay well; no imaging is needed without symptoms', 'She should start an NSAID to protect her spine from new bone'], 3, 'About 6% of US adults carry HLA-B27 and about 1% have spondyloarthritis, so most carriers never become ill. The specificity is about 90%, which is good; the predictive value is low because the disease is uncommon. Neither imaging nor an NSAID helps someone without symptoms.', ['b27us', 'prev', 'lr06']),
  Q('axspa-diagnosis', 3, 'A 31-year-old woman has 2 years of inflammatory back pain, two episodes of anterior uveitis and a positive HLA-B27. A pelvis film is normal. Under current US guidance, what is the best next picture?', ['MRI of the SI joints without contrast', 'MRI of the lumbar spine with contrast', 'A repeat pelvis film after 12 months', 'A PET scan of the spine and pelvis', 'A bone scan with technetium'], 0, 'When the film is normal and suspicion stays high, US guidance turns to SI joint MRI, and gadolinium is not needed. Lumbar MRI looks in the wrong place, and waiting a year for film change adds delay. PET and bone scans are not advised over MRI.', ['acr26']),
  Q('axspa-diagnosis', 4, 'A 29-year-old recreational runner has ache in the buttock after long runs, relieved by rest. HLA-B27 is negative. SI joint MRI shows one small area of shallow marrow edema on one side, no erosion. What is the best reading?', ['Definite sacroiliitis; begin a biologic drug', 'Early infection of the joint; aspirate it now', 'Probably mechanical; such edema is seen in healthy people', 'Osteoid osteoma; request a thin-slice CT scan today'], 2, 'By the older ASAS rule about 23% of healthy people and 13% of runners had a positive scan. Deep edema and erosions point to disease and are missing here, and the story is mechanical. Treating the picture would commit the runner to years of an unneeded drug.', ['mrifp', 'mricut']),
  Q('axspa-diagnosis', 5, 'A 12-year-old boy limps in the morning. He has a stiff right hip, a swollen left knee and pain at the back of both heels. His father has ankylosing spondylitis. He has no back pain. Which plan fits best?', ['Wait until back pain appears before looking further', 'Lumbar spine films every six months until age 18', 'Reassure the family: growing pains fit this picture', 'Order rheumatoid factor and treat if it is positive', 'Suspect enthesitis-related arthritis; image hip and SI joints'], 4, 'Disease that begins in childhood often shows itself in the hip, knee and heels: 26% have only limb joint disease at first. Growing pains do not cause swelling or morning limp, and rheumatoid factor does not help here. Scheduled spine films add radiation without an answer, and MRI is the first test for the SI joints in children.', ['joas', 'cocas', 'acr26']),
  Q('axspa-diagnosis', 6, 'A pelvis film in a 34-year-old man shows small erosions and sclerosis of both SI joints with normal joint width. He has back pain that improves with exercise. How are the grade and the diagnosis named?', ['Grade 1 on both sides: suspicious only', 'Grade 2 on both sides: radiographic disease', 'Grade 3 on both sides: radiographic disease', 'Grade 4 on both sides: complete ankylosis', 'Grade 2 on both sides: non-radiographic disease'], 1, 'Small erosions or sclerosis with a normal width is grade 2, and grade 2 on both sides plus a clinical criterion meets the modified New York rule. Grade 3 needs a change in width, more advanced change or partial fusion. Non-radiographic means that the film rule is not met.', ['mny', 'grades']),
  Q('axspa-diagnosis', 7, 'A 58-year-old woman treated for breast cancer 6 years ago has 5 weeks of steady back pain, worse lying down, not eased by movement. She has lost 5 kg. What comes first?', ['HLA-B27 and a pelvis film', 'A six-week exercise program', 'Spine MRI for metastasis', 'A two-week trial of naproxen', 'Routine rheumatology referral'], 2, 'Past cancer, weight loss and pain that movement does not ease are red flags, so she needs prompt spine imaging. Inflammatory back pain usually starts before 40 and eases with movement. An NSAID or exercise trial would only delay the answer.', ['lbp', 'ibp']),
];
const dxC = C('axspa-diagnosis', [
  ['Axial spondyloarthritis', 'Inflammation of the sacroiliac joints and spine; radiographic (ankylosing spondylitis) or non-radiographic by plain film.'],
  ['Five questions for inflammatory back pain', 'Onset under 40, slow start, better with exercise, no better with rest, night pain. Four of five count.'],
  ['LR of HLA-B27, positive and negative', '9.0 and 0.11 (90% sensitive, 90% specific in European populations).'],
  ['HLA-B27 carriers in the US', '6.1% of adults aged 20 to 69; 7.5% of White adults.'],
  ['5% chance, inflammatory back pain, HLA-B27: new chance?', 'About 59%.'],
  ['Radiographic sacroiliitis by the modified New York rule', 'Grade 2 or more on both sides, or grade 3 to 4 on one side.'],
  ['Grade 2 against grade 3', 'Grade 2: small erosions or sclerosis, width normal. Grade 3: clear disease, width changed or partly fused.'],
  ['Healthy people with a "positive" SI joint MRI by the older rule', 'About 23%; deep edema in none.'],
  ['Mean delay to diagnosis', '6.7 years; longer in women.'],
  ['First SI joint picture in a US child', 'MRI without contrast.'],
]);
const dxK: CaseFile[] = [
  K('axspa-diagnosis', 1, 'Eight years of "just stress"', 'Family medicine clinic, Florida', [
    step('Maria, 33, a line cook, has had low back and buttock pain since age 25. It switches sides, wakes her at 3 a.m. and loosens after an hour on her feet. Two clinics told her it was stress. What do you ask next?', [['Pain at night', 'yes'], ['Better with rest', 'no']], [
      ['-How heavy the pots are that she lifts at work each day', 'Lifting matters in mechanical pain, but her pain eases with work. Look for the clues that multiply.'],
      ['+Red eyes, psoriasis, bowel trouble, heel pain, and family', 'Right. Each of these has a likelihood ratio between 2.5 and 7.3 and costs nothing.'],
      ['-Only whether she feels depressed, since tests were normal', 'Mood deserves a question, but the story is inflammatory and has not been worked up.'],
    ]),
    step('She had a painful red eye two years ago that needed steroid drops. Her uncle has ankylosing spondylitis. Naproxen 500 mg twice daily helped within 2 days. Which clue adds the most?', [['Uveitis', 'LR 7.3'], ['Family history', 'LR 6.4'], ['NSAID relief', 'LR 5.1']], [
      ['+Uveitis, though all three are strong and multiply together', 'Right. With inflammatory back pain the odds pass 90% before any blood test, if the clues are independent.'],
      ['-Family history, because an inflamed eye has nothing to do with the spine', 'Family history is strong, but uveitis is stronger and part of the same disease.'],
      ['-NSAID relief, because it works in no other back pain', 'Good relief raises the odds, but 15% of people with other back pain report it too.'],
    ]),
    step('CRP is 0.3 mg/dL (3 mg/L). The pelvis film shows blurred margins, grade 1 on both sides. A colleague says this rules it out. Your answer?', [['CRP', '0.3 mg/dL'], ['Film', 'grade 1 both sides']], [
      ['-Agree, and refer her for a pain program instead', 'Half of patients have a normal CRP, and films lag years behind the disease.'],
      ['-Repeat the film every six months until it changes', 'Few ever cross to definite film change: about 6% in 10 years. Waiting costs her years.'],
      ['+Order an SI joint MRI without contrast', 'Right. This is the step US guidance takes after a film that does not settle it.'],
    ]),
    step('MRI: deep edema in 5 of 8 quadrants and three erosions. What do you tell her?', [['Edema', '5 quadrants', 'high'], ['Erosions', '3', 'high']], [
      ['+Non-radiographic axSpA: real, treatable, and named today', 'Right. The film rule is not met, the scan is convincing, and the pain can be just as bad as in radiographic disease.'],
      ['-An early form that will surely fuse her whole spine', 'Few progress so far. Fusion is neither certain nor the usual course.'],
      ['-A scan like this is normal in women of her age', 'Shallow edema can be. Deep edema with erosions is not.'],
    ]),
  ], 'A normal CRP and film do not close the case. Count the clues, scan the sacroiliac joints, and give the illness its name.', ['lr06', 'desir', 'acr26', 'mricut', 'sex']),
  K('axspa-diagnosis', 2, 'The soccer player with sore heels', 'Pediatric clinic', [
    step('Jamal, 11, has had heel pain for 5 months and now a stiff left hip in the morning. He was told he has growing pains. Which finding argues most against that?', [['Morning limp', '45 minutes'], ['Fever', 'none']], [
      ['-Pain in both legs in the evening after soccer', 'Evening leg pain in both legs is what growing pains look like.'],
      ['+Morning stiffness with loss of hip rotation', 'Right. Growing pains leave the exam normal and mornings free.'],
      ['-His age, since growing pains stop at 5 years', 'Growing pains occur in school-age children. Age does not settle it.'],
    ]),
    step('He has tender Achilles insertions, a small knee effusion and limited inward rotation of the left hip. His mother has HLA-B27 uveitis. Which tests help now?', [['CRP', '2.4 mg/dL (24 mg/L)', 'high'], ['White cells', '7.8 x10^9/L']], [
      ['-Rheumatoid factor and plain films of the whole spine', 'Neither fits this picture, and the film adds radiation without an answer.'],
      ['-A bone scan of the whole skeleton', 'Guidance prefers MRI, which shows more and uses no radiation.'],
      ['+HLA-B27, hip ultrasound, SI joint MRI', 'Right. The gene supports the pattern, ultrasound finds hip fluid, and MRI finds silent sacroiliitis.'],
    ]),
    step('HLA-B27 is positive. MRI shows edema at the left SI joint, although he denies back pain. What do you conclude?', [], [
      ['+Enthesitis-related arthritis with silent sacroiliitis', 'Right. In children the SI joints can be inflamed before they hurt.'],
      ['-A chance finding of no meaning, since he has no back pain at all', 'With enthesitis, arthritis, the gene and family history it is no chance finding.'],
      ['-Septic arthritis of the SI joint needing drainage', 'Five months, no fever and several sites make infection very unlikely.'],
    ]),
    step('He has no eye symptoms. His mother asks about his eyes. What do you advise?', [], [
      ['-No eye care at all unless one of his eyes turns red and painful', 'Symptoms matter, but screening is also advised in children, even those with HLA-B27.'],
      ['+Eye screening now, and same-day care for a red painful eye', 'Right. HLA-B27 uveitis is usually red and painful, and 2026 guidance still supports screening children.'],
      ['-Steroid eye drops every day to prevent uveitis', 'Drops treat uveitis; daily use without it risks cataract and glaucoma.'],
    ]),
    step('Four years later, at 15, he has low back stiffness on waking for the first time. How do you read it?', [['Chest expansion', '5 cm'], ['Modified Schober', '+5 cm']], [
      ['-A new and unrelated disease of the spine', 'It is the same illness reaching the spine, as it often does in the teens.'],
      ['-Proof that the first diagnosis was wrong', 'The course fits it: limbs first, back later.'],
      ['+The same disease reaching the spine', 'Right. Recheck activity and imaging, and plan the move to adult care early.'],
    ]),
  ], 'In children, look for hips, knees and heels. Scan the sacroiliac joints even when the back is silent.', ['joas', 'cocas', 'acr26']),
];

/* ───────────── 2. axspa-spine ───────────── */
const sp: Topic = {
  id: 'axspa-spine', name: 'The spine that fuses: measuring and imaging', short: 'The spine', pillar: 'spine', hue: 42, icon: 'Layers',
  oneLiner: 'Inflammation at the corners, then new bone across the discs. Measure the movement, score the activity, and treat a fused spine as breakable.',
  bigIdeas: [
    'The disease does two opposite things to one spine: it thins the bone inside and builds bone across the gaps.',
    'Bridges you can already see, a high CRP and smoking are what predict more bridges.',
    'Most people change little in 2 years. A few change fast. Find those few.',
    'ASDAS joins four answers and the CRP. Know its three cut-offs: 1.3, 2.1 and 3.5.',
    'New pain in a fused spine after any fall is a fracture until CT of the whole spine says otherwise.',
  ],
  tools: ['spine-years', 'bony-bridge', 'schober-tape', 'asdas-bench', 'fused-fall'],
  facts: [
    F('The words', '- Shiny corner: a white, inflamed corner of a vertebra on a side film.\n- Squaring: the hollow front of a vertebra fills in and looks flat.\n- Syndesmophyte: a thin, upright bridge of bone from corner to corner.\n- Osteophyte: a thick spur that points outward, from a worn disc.\n- DISH (diffuse idiopathic skeletal hyperostosis): flowing bone down the front of the spine with healthy discs.\n- Bamboo spine: bridges at every level.\n- Kyphosis: a forward curve.\n- mSASSS: a film score that adds up damage at the front corners of the neck and lumbar vertebrae.', ['merck', 'bony', 'surpass']),
    F('How bone gets built', 'Inflammation starts where ligament fibers enter the vertebral corner. As it settles, repair overshoots and new bone grows along the ligament. The first film signs sit in the upper lumbar spine: squaring, a shiny corner, one or two syndesmophytes. A full bamboo spine takes about 10 years or more, in some people only, and the bone inside grows thin.', ['merck']),
    F('Four bony bridges', '- Syndesmophyte (axSpA): thin, rises steeply, 45 degrees or less from the front of the vertebra.\n- Osteophyte (worn disc): thick, points outward at more than 45 degrees, next to a narrow disc.\n- DISH: flowing bone over at least 4 vertebrae in a row, often on the right side of the chest, discs kept, SI joints not eroded or fused.\n- Psoriatic: bulky, starts away from the corner, skips levels, often one side only.\nThe 45 degree rule is expert opinion, and one person can have two of these. See [[psoriatic-arthritis]].', ['bony']),
    F('Who progresses', 'In 210 people with early disease, 14% got clearly worse on spine films in 2 years: 20% with radiographic and 7% with non-radiographic disease. The odds rose with:\n- a syndesmophyte already there: 6.3 times\n- raised CRP over time: 3.8 times\n- smoking: 2.8 times\nHLA-B27, sex, age and symptom scores did not predict it.', ['progress']),
    F('Can treatment slow it?', '- In a cohort of 334 people, TNF inhibitors went with half the odds of progression (0.52, 95% CI 0.30 to 0.88). A delay of more than 10 years went with 2.4 times the odds.\n- SURPASS compared secukinumab with adalimumab in 859 people at high risk. After 2 years about 66 in 100 had no progression in every group.\n- Daily NSAIDs did not slow new bone (ENRADAS).\nNo placebo trial has run long enough to prove protection.', ['haroon', 'surpass', 'enradas']),
    F('The modified Schober test', 'Stand the patient straight. Mark the midline at the level of the dimples, then 10 cm above and 5 cm below. Ask for a full forward bend with straight knees and measure again. The gain over 15 cm is the result.\nHealthy medians are 6.5 cm under age 30 and 6 cm after. A gain under about 5 cm is low for a young adult. Hips can fake a good bend: touching the floor proves nothing about the spine.', ['basmi', 'mobility']),
    F('BASMI: five movements, 0 to 10', 'Bath Ankylosing Spondylitis Metrology Index: the mean of five scores from 0 (free) to 10 (fixed).\n- ear (tragus) to wall\n- modified Schober\n- side bending\n- neck rotation\n- distance between the ankles with legs apart (hips)\nHealthy people do not score 0: the median is 0.9 at age 25 and 2.1 at 65. Follow the trend in one person, measured the same way.', ['basmi', 'mobility']),
    F('BASDAI: symptoms only', 'Bath Ankylosing Spondylitis Disease Activity Index: six answers from 0 to 10 on tiredness, back pain, joint pain, tender places, and how bad and how long morning stiffness is. Average the last two, add the first four, divide by 5. A score of 4 or more counts as high. It has no blood test, so pain from fibromyalgia raises it as well: see [[fibromyalgia]].', ['asdas']),
    F('ASDAS: symptoms plus CRP', 'Axial Spondyloarthritis Disease Activity Score = 0.12 x back pain + 0.06 x length of morning stiffness + 0.11 x patient global + 0.07 x joint pain or swelling + 0.58 x ln(CRP in mg/L + 1).\n- under 1.3 inactive\n- 1.3 to under 2.1 low (once called moderate)\n- 2.1 to 3.5 high\n- above 3.5 very high\nA fall of 1.1 is an important gain, 2.0 a major one. Enter 2 mg/L for any CRP below 2. US labs report mg/dL: multiply by 10 first.', ['asdas', 'sap']),
    F('A fused spine breaks like a stick', 'In 345 people with ankylosing spondylitis and a spinal fracture:\n- 66% had a low-energy injury, such as a fall from standing or sitting\n- 81% broke the neck\n- 67% had a nerve deficit on arrival; 14% got worse later\n- 17% were diagnosed more than a day late\n- 18% died within 3 months\nThe break runs through all three columns and is unstable even when nothing has shifted.', ['fracture', 'ao']),
    F('The first hour after a fall', '- Keep the usual posture. If the chin sits forward, support it there; never force the neck straight or flat.\n- CT, even with little pain and a normal plain film. Once one fracture is found, image the whole spine: about 10% have a second.\n- MRI at once for any nerve deficit that CT does not explain: about 10% have an epidural hematoma.\n- Call the spine surgeon early, and warn the anesthesiologist about the stiff neck.', ['boast', 'ao', 'acr26']),
    F('Bone density and falls', 'Screen with DXA. If bridges or fusion are present, measure hip and spine together, because the new bone makes a lumbar reading look falsely good. Repeat every 2 to 5 years, not yearly. Ask every patient about falls and lighting, shoes, vision and alcohol. Osteoporosis drugs work beside the arthritis drug: [[steroid-bones]].', ['acr26'], { updated: 'Updated 2026' }),
    F('Heart, lung, nerves', '- Aorta: the root and valve can thicken and leak, and conduction can slow. Listen for a diastolic murmur; ask about fainting.\n- Lung: scarring at the top of the lungs, found in 1.3 to 30% depending on the method. It can look like tuberculosis.\n- Cauda equina: numb saddle, bladder or bowel trouble in long-standing disease. Same-day MRI.\n- Ribs: fused joints make each breath smaller, one more reason not to smoke.', ['heartlung', 'merck']),
  ],
  traps: [
    'Calling every bony bridge a syndesmophyte. Look at the angle, the disc and the SI joints.',
    'Using the BASDAI alone to escalate drugs in someone with widespread pain and a normal CRP.',
    'Typing a CRP in mg/dL into the ASDAS formula: 1.8 mg/dL is 18 mg/L.',
    'Laying a stooped patient flat on a board after a fall.',
    'Trusting a normal plain film, or a CT of the neck alone, after a fall with a fused spine.',
    'Being reassured by a lumbar bone density raised by syndesmophytes.',
  ],
};
const spQ: Question[] = [
  Q('axspa-spine', 1, 'A 62-year-old man with obesity and type 2 diabetes has a stiff mid-back. A chest film shows flowing bone along the right side of six thoracic vertebrae in a row. Disc heights and SI joints are normal. What is this?', ['Ankylosing spondylitis', 'Psoriatic spondylitis', 'Lumbar disc osteophytes', 'DISH', 'Healed disc infection'], 3, 'Flowing bone over at least four vertebrae in a row with normal discs and SI joints is DISH, and the right side of the chest is its usual place. Ankylosing spondylitis would show SI joint damage, and osteophytes sit beside narrow discs. Psoriatic bone is bulky and skips levels.', ['bony']),
  Q('axspa-spine', 2, 'A 36-year-old answers: back pain 6, stiffness duration 5, global 6, joint pain 3. CRP is 1.8 mg/dL. What is the ASDAS and its band?', ['3.6, very high', '2.5, high', '1.9, low', '1.2, inactive', '4.9, very high'], 0, 'CRP is 18 mg/L. The sum is 0.72 + 0.30 + 0.66 + 0.21 + 0.58 x ln(19) = 3.6, above the 3.5 cut. Leaving the CRP as 1.8 gives about 2.5 and puts the patient in the wrong band. That unit slip is the commonest error with this score.', ['asdas']),
  Q('axspa-spine', 3, 'Which patient with axial spondyloarthritis is most likely to form new syndesmophytes in the next two years?', ['HLA-B27 positive woman, BASDAI 7, normal CRP, normal films', 'Man with fibromyalgia, BASDAI 8, normal CRP, normal films', 'Smoker with two syndesmophytes and CRP 22 mg/L', 'Man aged 24, non-radiographic disease, CRP 3 mg/L', 'Woman with uveitis, inactive back, CRP 2 mg/L'], 2, 'Existing syndesmophytes (odds 6.3), a raised CRP (3.8) and smoking (2.8) each predicted progression in the German inception cohort. HLA-B27, sex and the BASDAI did not. High symptom scores with a normal CRP and normal films point to pain, not to new bone.', ['progress']),
  Q('axspa-spine', 4, 'A 70-year-old man with a bamboo spine slides off a chair. He has new neck pain and a normal neurologic exam. His chin has pointed forward for years. How should he be moved?', ['Flat on a rigid board with a standard collar', 'Neck supported in his usual forward posture', 'Neck gently extended until his gaze is level', 'Sitting up without support, since the exam is normal', 'Walking to the X-ray room to save time'], 1, 'The fused spine may have an unstable break through all three columns, so it is held in the posture he had before. Forcing the neck back to straight or flat can open the fracture and injure the cord. A normal first exam does not protect him: about 14% get worse later.', ['boast', 'fracture', 'ao']),
  Q('axspa-spine', 5, 'The same man has a normal plain film of the neck. What is the right next test?', ['No further test if he can turn his head', 'Flexion and extension films of the neck', 'A repeat plain film after ten days', 'Bone density scan of the hip and spine', 'CT, then image the rest of the spine if it shows a break'], 4, 'Breaks in a fused spine are thin and easily missed on plain film, so new pain calls for CT. About 10% have a second break at another level, so the rest of the spine is imaged once one is found. Flexion and extension views can displace an unstable fracture.', ['ao', 'fracture']),
  Q('axspa-spine', 6, 'A 28-year-old is marked 10 cm above and 5 cm below the dimples line. On full bending the marks are 17.5 cm apart. His fingertips reach the floor. How do you read it?', ['Normal: he can touch the floor', 'Normal: anything over 15 cm is full movement', 'Reduced: the gain is 2.5 cm; his hips do the bending', 'Reduced: the gain should be at least 10 cm at his age', 'Not valid: the marks must start at the top of the sacrum'], 2, 'The modified Schober is the gain over 15 cm: 2.5 cm, against a healthy median of 6.5 cm at his age. Flexible hips and hamstrings can bring the fingers to the floor with a stiff lumbar spine. A gain of 10 cm is beyond the healthy range.', ['basmi', 'mobility']),
  Q('axspa-spine', 7, 'A 55-year-old man with syndesmophytes at every lumbar level has a lumbar spine T-score of +1.8 and a hip T-score of -2.7. He has lost 4 cm of height. What do you conclude?', ['The hip has osteoporosis; the spine value is falsely high', 'The spine is protected by its new bone', 'The hip value is wrong and should be ignored', 'Bone turnover markers will settle the question'], 0, 'New bone across the lumbar spine adds density to the scan but not strength, so hip and spine are read together and the hip counts here. The spine in this disease is stiff and thin, and it breaks easily. US guidance advises against routine turnover markers.', ['acr26', 'merck']),
];
const spC = C('axspa-spine', [
  ['Syndesmophyte', 'A thin, upright bony bridge between vertebral corners, 45 degrees or less from the front edge.'],
  ['Osteophyte', 'A thick, outward spur (over 45 degrees) beside a narrow, worn disc.'],
  ['DISH in one line', 'Flowing bone over 4 or more vertebrae in a row, discs kept, SI joints spared, often right thoracic.'],
  ['Three predictors of new spinal bone', 'A syndesmophyte already present, raised CRP, smoking.'],
  ['ASDAS cut-offs', '1.3 (inactive below), 2.1 (high from here), 3.5 (very high above).'],
  ['ASDAS change that counts', '1.1 important, 2.0 major.'],
  ['Modified Schober: marks and healthy median', '10 cm above and 5 cm below the dimples line; gain about 6.5 cm under age 30, 6 cm later.'],
  ['The five parts of the BASMI', 'Tragus to wall, Schober, side bending, neck rotation, ankle to ankle distance.'],
  ['Fall and a fused spine: position and scan', 'Usual posture, never forced straight; CT, then the whole spine if a break is found; MRI for any deficit.'],
  ['Share of fused-spine fractures from low-energy injury', 'About two thirds.'],
]);
const spK: CaseFile[] = [
  K('axspa-spine', 1, 'Off the edge of the bed', 'Community emergency department', [
    step('Walter, 71, retired roofer, slid off his bed at 5 a.m. He has had ankylosing spondylitis for 40 years. The triage note says "chronic back pain, minor fall". His chin rests near his chest, as always. First move?', [['Blood pressure', '142/80 mmHg'], ['Moves all limbs', 'yes']], [
      ['-Seat him in the waiting room with acetaminophen', 'A minor fall is how two thirds of these fractures happen. He could lose cord function in the chair.'],
      ['+Treat as an unstable fracture; support the neck where it sits', 'Right. Padding and blocks hold his usual curve while you arrange the scan.'],
      ['-Fit a standard rigid collar and tape him flat to a long board', 'That pulls a fused, curved neck straight and can open the break.'],
    ]),
    step('He points to new pain at the base of the neck. A neck film from triage is "unremarkable, limited by the shoulders". What next?', [['Neck pain', '7 of 10', 'high']], [
      ['-Accept the film and send him home with a neck pain leaflet', 'Plain films miss thin breaks in a fused, osteoporotic spine.'],
      ['-Flexion and extension films to look for movement', 'Moving an unstable spine to prove that it is unstable is how cords are lost.'],
      ['+CT now, ready to image the full length of the spine', 'Right. New pain means CT; about one in ten has a second fracture elsewhere.'],
    ]),
    step('CT shows a thin break through C6 to C7, front to back, hardly shifted. While you phone the spine center, his hands grow weak.', [['Grip', '3 of 5 both sides', 'low'], ['Bladder scan', '600 mL', 'high']], [
      ['+Emergency MRI and surgical review for cord compression', 'Right. New deficit means shift or an epidural hematoma, seen in about one in ten.'],
      ['-Watch for an hour, since CT showed little shift', 'Little shift does not mean stable. Every hour of compression costs function.'],
      ['-Call it a stroke and send him for a CT of the head and no more', 'Both hands and the bladder point to the cord, not the brain.'],
    ]),
    step('Surgeons plan a long fixation from behind. What must the anesthesiologist hear from you?', [], [
      ['-That his heart must be fine, since he has never had any chest pain', 'Useful to ask, but the airway is the danger that you can see.'],
      ['+That his neck is rigid and broken; the airway needs a plan', 'Right. A fused neck cannot be tilted, and a broken one must not be. The team plans the airway.'],
      ['-Nothing special beyond his drug allergies', 'A stiff, broken neck changes the whole start of the operation.'],
    ]),
    step('Six months later he walks with a stick. How do you lower the chance of the next fracture?', [['Hip T-score', '-2.9', 'low']], [
      ['-Tell him to stay in bed and avoid walking', 'Inactivity costs balance, muscle and bone.'],
      ['-Repeat spine films every three months from now on', 'Scheduled films find nothing that you can act on.'],
      ['+Treat the bone, review falls at home, keep him moving', 'Right. A bone drug, night lights, a rail and balance exercise all aim at the next fall.'],
    ]),
  ], 'Small fall, fused spine, new pain: keep the posture, get the CT, look for a second break, and treat the bone afterward.', ['fracture', 'ao', 'boast', 'acr26']),
  K('axspa-spine', 2, 'The CRP that did not match', 'Young adult rheumatology clinic', [
    step('Priya, 19, was diagnosed with enthesitis-related arthritis at 13. Her back now has marrow edema on MRI. Answers: back pain 7, stiffness duration 6, global 7, joint pain 4. CRP 2.4 mg/dL. Her ASDAS?', [['CRP', '2.4 mg/dL (24 mg/L)', 'high']], [
      ['-About 3.0: the CRP goes in as 2.4', 'The formula wants mg/L. Multiply by 10 first.'],
      ['+About 4.1: very high activity', 'Right. 0.84 + 0.36 + 0.77 + 0.28 + 0.58 x ln(25) = 4.1.'],
      ['-About 7: the mean of her answers', 'That is closer to a BASDAI. The ASDAS weighs each answer and adds the CRP.'],
    ]),
    step('She smokes 5 cigarettes a day. A film shows one syndesmophyte at L1. How do you explain her risk?', [['Syndesmophytes', '1', 'high']], [
      ['+Three signs of faster change: a bridge, a high CRP, smoking', 'Right. Two of the three can change, starting today.'],
      ['-Low risk, because she is a woman and only 19', 'Age and sex did not predict progression in the inception cohort; these three did.'],
      ['-Certain fusion of the spine within five years, whatever she does', 'Even with these signs most people do not progress in 2 years.'],
    ]),
    step('She starts a TNF antibody. At 12 weeks: ASDAS 1.7. How do you judge the change?', [['ASDAS before', '4.1', 'high'], ['ASDAS now', '1.7']], [
      ['-No real response, as she is not at zero', 'Nobody scores 0. The formula has a floor near 0.6, even with no symptoms.'],
      ['-An important gain, but not a major one', 'The fall is 2.4, past the 2.0 mark.'],
      ['+A major gain; low activity, close to inactive', 'Right. The fall is 2.4, and 1.7 lies in the low band.'],
    ]),
    step('A year later her BASDAI is 6.2 but the CRP is 1 mg/L and MRI is quiet. She sleeps badly and hurts all over. Best next step?', [['BASDAI', '6.2', 'high'], ['CRP', '1 mg/L'], ['MRI', 'no edema']], [
      ['-Switch the biologic for failure', 'Nothing here is inflamed. A new drug would fail as well.'],
      ['+Look for fibromyalgia, poor sleep and low mood', 'Right. Symptoms without inflammation need another plan, and the drug that works should stay.'],
      ['-Add a daily steroid tablet', 'Steroid tablets do little for the axial disease and harm bone.'],
    ]),
    step('She asks for a spine film each year "to be safe". Your answer?', [], [
      ['-Yes, each year until she is 30', 'It adds radiation and rarely changes care.'],
      ['-Yes, but only of the neck, since that is the part that matters most', 'Guidance advises against films on a calendar at any level.'],
      ['+No fixed schedule: movement tests each visit, films for a reason', 'Right. Schober, neck rotation and tragus to wall cost nothing and show a trend.'],
    ]),
  ], 'Convert the CRP, know the bands, and check whether the pain is still inflamed before you change the drug.', ['asdas', 'progress', 'sap', 'acr26']),
];

/* ───────────── 3. axspa-treatment ───────────── */
const rx: Topic = {
  id: 'axspa-treatment', name: 'Exercise, NSAIDs, and the next step', short: 'Treatment', pillar: 'spine', hue: 60, icon: 'Target',
  oneLiner: 'Move every day, give an NSAID a fair trial, then choose a TNF or IL-17 blocker by what else the patient has.',
  bigIdeas: [
    'Exercise and an NSAID are treatment, not a waiting room. Each works on its own, and they work best together.',
    'Two NSAIDs, each at full dose, over about 4 weeks: then you know.',
    'TNF and IL-17 blockers come first among the stronger drugs. JAK inhibitors come after a TNF blocker in the US.',
    'The eye and the bowel ask for a TNF antibody. The skin asks for an IL-17 blocker.',
    'When all is quiet, stretch the interval. Do not stop: 4 in 5 flare within a year.',
  ],
  tools: ['axspa-path', 'nsaid-year', 'which-biologic', 'asas40'],
  facts: [
    F('The words', '- NSAID: a nonsteroidal anti-inflammatory drug, such as naproxen.\n- Biologic: an injected antibody or similar protein that blocks one signal.\n- TNF blockers: antibodies such as adalimumab, infliximab, golimumab and certolizumab, and etanercept, which is a receptor and not an antibody.\n- IL-17 blockers: secukinumab, ixekizumab, and bimekizumab (blocks 17A and 17F).\n- JAK inhibitors: tablets that block signals inside the cell: tofacitinib, upadacitinib.\n- ASAS40: at least 40% and 2 points better in 3 of 4 areas (patient global, back pain, function, stiffness), with the fourth no worse.\n- Taper: a lower dose or a longer interval.', ['coastx', 'asas22', 'uvebim']),
    F('Exercise: small to moderate, and real', 'In 14 trials with 1,579 adults, against no exercise (0 to 10 scales):\n- function better by 1.3\n- pain better by 2.1 (low certainty)\n- disease activity better by 0.9\nAgainst usual care the gains were 0.4 to 0.7. Supervised, active programs come first, then home exercise: back extension, hips, chest, plus aerobic work, water, yoga or tai chi. No spinal manipulation: a fused or thin spine can break.', ['exercise', 'acr26']),
    F('NSAIDs: a fair trial', 'Adults with ankylosing spondylitis, label doses:\n- naproxen 250 to 500 mg twice daily; up to 1,500 mg a day for up to 6 months if tolerated\n- celecoxib 200 mg a day; 400 mg a day if there is no effect after 6 weeks\nIf the first fails, change to another. Never give two together. Europe calls the trial complete after two NSAIDs at full dose over about 4 weeks in all. With bowel disease, US guidance favors certain NSAIDs (COX-2 selective ones in children) and avoids daily use.', ['naprosyn', 'celebrex', 'asas22', 'acr26']),
    F('Every day, or when it hurts?', 'Active disease: every day. Inactive disease: on demand, and with a biologic on board usually none. The reason is symptoms, not bone: in ENRADAS the 2-year film score rose 1.28 points with daily diclofenac and 0.79 with diclofenac on demand (p = 0.39).', ['acr26', 'enradas'], { updated: 'Updated 2026' }),
    F('What a year of NSAID costs', 'For every 1,000 people given a coxib or diclofenac for a year, 3 more have a major vascular event, and 1 of those is fatal. High-dose naproxen did not raise vascular events (ratio 0.93).\n- Upper gut bleeds, holes and blocks: coxib 1.8 times, diclofenac 1.9, ibuprofen 4.0, naproxen 4.2\n- Heart failure: about twice as many with any of them\nCheck blood pressure and creatinine. Avoid naproxen when creatinine clearance is under 30 mL/min, and any NSAID from 30 weeks of pregnancy.', ['cnt', 'naprosyn']),
    F('When to step up', 'Europe (2022): ASDAS 2.1 or more after two NSAIDs, with a raised CRP, MRI inflammation or film damage, and a rheumatologist who agrees. US (2026): active disease despite an NSAID; and in people at high risk (syndesmophytes, high CRP) a biologic can come first. The US panel advises treating by symptoms and measured activity and does not back strict treat-to-target; Europe sets a target.', ['asas22', 'acr26'], { varies: true, updated: 'Updated 2026' }),
    F('Order of the stronger drugs', '- First: a TNF blocker or an IL-17 blocker, rated equal.\n- Then: a JAK inhibitor. US labels require failure of, or intolerance to, a TNF blocker, and carry a boxed warning for serious infection, death, cancer, heart attack and stroke, and clots. Europe adds caution over age 65, and over 50 with heart risk factors.\n- Not for the spine: IL-23 blockers, tocilizumab, rituximab, abatacept.\nScreen for tuberculosis and hepatitis B and update vaccines before the first dose: [[before-you-suppress]], [[biologics-jak]].', ['acr26', 'rinvoq', 'xeljanz', 'asas22'], { updated: 'Updated 2026' }),
    F('Let eye, bowel and skin choose', '- Repeated uveitis: a TNF antibody. Swedish rates per 100 patient-years: infliximab 2.9, adalimumab 4.0, secukinumab 6.8, etanercept 7.5. Bimekizumab looks low as well (1.8 against 15.4 on placebo) but has no head-to-head trial.\n- Crohn disease or ulcerative colitis: a TNF antibody. Avoid IL-17 blockers in active disease, and etanercept does not treat the bowel.\n- Marked psoriasis: an IL-17 blocker.', ['uvereg', 'uvebim', 'asas22', 'acr26', 'bimzelx']),
    F('How many respond: ASAS40 out of 100', 'Drug against placebo at 14 to 16 weeks:\n- ixekizumab every 4 weeks 48 against 18; adalimumab 36 in the same trial\n- bimekizumab 45 against 23 (radiographic), 48 against 21 (non-radiographic)\n- secukinumab 150 mg 36 against 11\n- upadacitinib 52 against 26 (radiographic), 45 against 23 (non-radiographic)\n- tofacitinib 41 against 13\nDifferent trials, different patients: compare each drug with its own placebo. The gain is about 16 to 30 more responders per 100.', ['coastv', 'coastx', 'bimzelx', 'cosentyx', 'measure', 'axis1', 'axis2', 'tofa']),
    F('Adult doses', '- Adalimumab 40 mg under the skin every 2 weeks\n- Secukinumab 150 mg at weeks 0 to 4, then every 4 weeks; 300 mg if AS stays active\n- Ixekizumab 160 mg once, then 80 mg every 4 weeks (AS); 80 mg every 4 weeks from the start (non-radiographic)\n- Bimekizumab 160 mg every 4 weeks\n- Upadacitinib 15 mg once daily\n- Tofacitinib 5 mg twice daily (AS only)\nWatch for thrush with IL-17 blockers, and check liver tests before and during bimekizumab.', ['coastv', 'cosentyx', 'taltz', 'bimzelx', 'rinvoq', 'xeljanz']),
    F('What does not work', '- Steroid tablets for the spine: advised against. A steroid injection into an SI joint or a swollen knee can help.\n- Methotrexate, sulfasalazine, leflunomide or hydroxychloroquine for the back. Sulfasalazine has a place in limb joint disease.\n- Opioids in place of a biologic, or for widespread pain.\n- A drug change for pain that is not inflamed.', ['acr26', 'asas22']),
    F('Judge at 12 weeks, then taper but do not stop', 'Continue if the ASDAS has fallen by 1.1 or more. If not, ask first whether this is inflammation, whether doses were missed, or whether it is fibromyalgia, a fracture or disc disease. Then change class rather than drug.\nC-OPTIMISE, people in remission for months, free of flare 48 weeks later:\n- full certolizumab dose 84 in 100\n- half the dose 79 in 100\n- stopped 20 in 100', ['asas22', 'acr26', 'optimise']),
    F('Children and teens', '- NSAID first, one at a time. Celecoxib from age 2: 50 mg twice daily at 10 to 25 kg, 100 mg twice daily above. Naproxen about 10 mg/kg a day in 2 doses.\n- Then a TNF or IL-17 blocker; JAK inhibitors are a conditional option.\n- Secukinumab label: enthesitis-related arthritis from age 4 and, new, ankylosing spondylitis from age 12: 75 mg from 15 to under 50 kg, 150 mg from 50 kg, at weeks 0 to 4, then every 4 weeks.\n- No long steroid courses, no manipulation. Eye checks even without symptoms: [[jia-uveitis]]. More in [[jia-treatment]].', ['acr26', 'celebrex', 'naprosyn', 'cosentyx'], { updated: 'Updated 2026' }),
  ],
  traps: [
    'Stopping an NSAID after 5 days at half dose and calling it a failure.',
    'Adding ibuprofen on top of naproxen for a bad week.',
    'Starting methotrexate or prednisone for back pain.',
    'Giving an IL-17 blocker to someone with active Crohn disease, or etanercept to someone with repeated uveitis.',
    'Stopping the biologic because the patient feels well.',
    'Switching drugs three times without asking whether the pain is still inflamed.',
  ],
};
const rxQ: Question[] = [
  Q('axspa-treatment', 1, 'A 30-year-old with radiographic axial spondyloarthritis has ASDAS 3.0. Naproxen 500 mg twice daily for 3 weeks helped little. Kidneys and stomach are fine. What is the best next step?', ['Add ibuprofen 600 mg three times daily', 'Start methotrexate 15 mg weekly', 'Switch to celecoxib at full dose', 'Prednisone 20 mg daily for a month', 'Start an IL-23 blocker'], 2, 'After one NSAID fails, a different one at full dose is the next fair trial, and he keeps exercising. Two NSAIDs together add harm without gain. Methotrexate and prednisone do little for the spine, and IL-23 blockers failed there.', ['acr26', 'asas22']),
  Q('axspa-treatment', 2, 'A 38-year-old woman has active axial disease after two NSAIDs. She has had four attacks of anterior uveitis in 3 years. Which drug fits best?', ['Etanercept', 'Adalimumab', 'Secukinumab', 'Apremilast', 'Tofacitinib'], 1, 'Guidelines prefer a TNF antibody when uveitis keeps coming back. In Sweden uveitis occurred at 4.0 per 100 patient-years with adalimumab against 6.8 with secukinumab and 7.5 with etanercept. Tofacitinib needs a failed TNF blocker first under the US label, and apremilast does not treat the spine.', ['uvereg', 'acr26', 'xeljanz']),
  Q('axspa-treatment', 3, 'A man has been in remission (ASDAS 0.9) on a TNF blocker for a year. He wants to stop. What do the trial data support?', ['Lengthen the interval; stopping leads to flare in most', 'Stop now; about 80% stay well without the drug', 'Stop now, and restart only if an MRI shows edema', 'Full dose for life; a lower dose fails as often as none', 'Swap to methotrexate to hold the remission'], 0, 'In C-OPTIMISE 79% stayed free of flare on half the certolizumab dose, 84% on the full dose and 20% after stopping. So a taper is reasonable and an abrupt stop is not. Methotrexate has no role in holding spinal remission, and scans are not used to confirm quiet disease.', ['optimise', 'acr26']),
  Q('axspa-treatment', 4, 'A 45-year-old asks whether daily diclofenac will stop his spine from fusing. Which answer matches the evidence?', ['Yes: daily use halves new bone over two years', 'Yes, but only if he is HLA-B27 positive', 'No NSAID helps this disease in any way', 'No: take it for pain and stiffness, not to protect bone', 'Yes, if the dose is 150 mg or more each day'], 3, 'ENRADAS compared daily with on-demand diclofenac for 2 years: the film score rose 1.28 against 0.79 points, with no benefit from daily use. NSAIDs do relieve symptoms, which is reason enough in active disease. The daily dose in that trial was 150 mg.', ['enradas', 'acr26']),
  Q('axspa-treatment', 5, 'A 26-year-old with axial spondyloarthritis has 6 weeks of bloody diarrhea. Fecal calprotectin is high and colonoscopy shows Crohn disease. ASDAS is 3.4. Which treatment is best for both?', ['Secukinumab', 'Ixekizumab', 'Etanercept', 'Daily naproxen', 'Infliximab'], 4, 'A TNF antibody such as infliximab treats the spine and the bowel. IL-17 blockers can set off or worsen bowel disease and are avoided when it is active. Etanercept does not treat Crohn disease, and daily NSAIDs are discouraged in bowel disease.', ['asas22', 'acr26', 'bimzelx']),
  Q('axspa-treatment', 6, 'A 14-year-old boy, 46 kg, has ankylosing spondylitis with active sacroiliitis despite two NSAIDs. The family and team choose secukinumab. Which regimen matches the 2026 US label?', ['300 mg monthly from the first dose', '75 mg at weeks 0 to 4, then every 4 weeks', '150 mg at weeks 0 to 4, then every 4 weeks', '75 mg once, then every 12 weeks', 'No labeled dose exists under 18 years'], 1, 'The 2026 label covers ankylosing spondylitis from age 12: 75 mg under 50 kg and 150 mg from 50 kg, at weeks 0 to 4 and then every 4 weeks. The 300 mg step is for adults whose disease stays active. At 46 kg he is in the lower band; check his weight again as he grows.', ['cosentyx']),
  Q('axspa-treatment', 7, 'A 50-year-old woman has tried a TNF blocker and an IL-17 blocker without relief. BASDAI is 7, CRP 2 mg/L, SI joint MRI is quiet, and she has widespread tenderness and poor sleep. What next?', ['A third biologic at double dose', 'Two biologics together for six months', 'Upadacitinib, since two classes have failed', 'Look for causes other than inflammation', 'Long-term prednisone, 10 mg daily'], 3, 'After two classes fail, the first job is to ask why. A normal CRP and a quiet MRI with widespread pain point to fibromyalgia or another cause that no immune drug will fix. A JAK inhibitor or a double biologic would add risk without a target.', ['acr26', 'asas22']),
];
const rxC = C('axspa-treatment', [
  ['A fair NSAID trial in axSpA', 'Two different NSAIDs, each at full dose, over about 4 weeks in all; never two together.'],
  ['First stronger drug', 'A TNF blocker or an IL-17 blocker, rated equal by US guidance in 2026.'],
  ['JAK inhibitors under US labels', 'After a TNF blocker has failed or was not tolerated; boxed warning.'],
  ['Repeated uveitis: choose', 'A TNF antibody (adalimumab, infliximab), not etanercept.'],
  ['Active Crohn disease or ulcerative colitis: avoid', 'IL-17 blockers; use a TNF antibody.'],
  ['ASAS40', 'At least 40% and 2 points better in 3 of 4 areas, the fourth no worse.'],
  ['When is response judged, and how?', 'At 12 weeks: ASDAS down by 1.1 or more.'],
  ['C-OPTIMISE, free of flare at 48 weeks', 'Full dose 84%, half dose 79%, stopped 20%.'],
  ['Celecoxib dose in ankylosing spondylitis', '200 mg a day; 400 mg a day if no effect after 6 weeks.'],
  ['Drugs with no role in the spine', 'Methotrexate and other conventional drugs, long steroid courses, IL-23 blockers.'],
]);
const rxK: CaseFile[] = [
  K('axspa-treatment', 1, 'A truck driver runs out of naproxen', 'Rheumatology clinic', [
    step('Luis, 35, drives long-haul. He has radiographic axSpA, ASDAS 3.3. He took naproxen 220 mg "now and then". No ulcer, normal kidneys, blood pressure 128/78 mmHg. First plan?', [['ASDAS', '3.3', 'high'], ['Creatinine', '0.9 mg/dL']], [
      ['-Start adalimumab today, as an NSAID has failed', 'It has not been tried. An occasional 220 mg is far below the labeled 250 to 500 mg twice daily.'],
      ['+Naproxen 500 mg twice daily, with supervised exercise', 'Right. A full daily dose while the disease is active, a program, and stretch stops every two hours on the road.'],
      ['-Two weeks of bed rest with a lumbar corset for support', 'Rest makes this back worse.'],
    ]),
    step('Three weeks later he is a little better: ASDAS 2.9. No side effects. Now?', [['ASDAS', '2.9', 'high']], [
      ['+Change to celecoxib 200 mg a day', 'Right. A second NSAID completes a fair trial.'],
      ['-Add ibuprofen 600 mg to the naproxen', 'Two NSAIDs together are strongly advised against: more harm, no more relief.'],
      ['-Add weekly methotrexate', 'It does not help the spine.'],
    ]),
    step('After a second fair trial ASDAS is still 2.8. CRP 14 mg/L. He asks about eyes and gut: no uveitis, no bowel trouble. He has plaque psoriasis on his scalp and trunk. Which class first?', [['CRP', '14 mg/L', 'high'], ['TB blood test', 'negative']], [
      ['-A JAK inhibitor, because he prefers tablets', 'The US label asks for a failed TNF blocker first, and the boxed warning applies.'],
      ['-An IL-23 blocker, because it clears skin', 'It clears skin but fails in the spine.'],
      ['+An IL-17 blocker, for spine and skin', 'Right. Equal to a TNF blocker for the spine and stronger on psoriasis.'],
    ]),
    step('At 12 weeks on ixekizumab: ASDAS 1.5, skin clear, white patches in his mouth.', [['ASDAS', '1.5'], ['Mouth', 'thrush', 'high']], [
      ['-Stop the drug for good: this is a serious infection', 'Oral thrush is common with IL-17 blockers and easy to treat.'],
      ['+Treat the thrush, continue the drug', 'Right. The fall of 1.3 passes the 1.1 mark.'],
      ['-Double the dose to push the score below 1.0', 'He has responded. More drug adds risk.'],
    ]),
    step('Two years on he is in remission and wants to stop, as he feels cured. What do you offer?', [['ASDAS', '0.9']], [
      ['-Stop the drug; the disease has burned out by now', 'After stopping, about 4 in 5 flared within a year in the certolizumab trial.'],
      ['-Never change anything', 'A careful step down is reasonable, and US guidance supports it.'],
      ['+A longer interval, with a plan for flare', 'Right. The best data are for TNF blockers; tell him so, and see him in 3 months.'],
    ]),
  ], 'Full dose, second NSAID, then a class chosen by the skin, eye and bowel. Judge at 12 weeks. Taper, do not stop.', ['acr26', 'naprosyn', 'asas22', 'optimise', 'taltz']),
  K('axspa-treatment', 2, 'Moving to adult care', 'Pediatric rheumatology, last visits', [
    step('Noah, 16, 58 kg, was treated for enthesitis-related arthritis at 11. Now he has back pain at night, and MRI shows active sacroiliitis on both sides. He takes naproxen twice daily and swims. What next?', [['CRP', '19 mg/L', 'high'], ['Juvenile pain score', '6 of 10', 'high']], [
      ['-Prednisone 30 mg a day until his exams', 'Steroid tablets are advised against for the spine, and they cost a teenager bone and height.'],
      ['-Wait for damage on a plain film before treating', 'Film damage is what you hope to prevent.'],
      ['+A TNF or IL-17 blocker, chosen with him', 'Right. Both have a strong recommendation in youth.'],
    ]),
    step('His mother has Crohn disease. He has had loose stools for 2 months and lost 3 kg. What comes before the choice?', [['Weight change', '-3 kg', 'low']], [
      ['+Fecal calprotectin and a gastroenterology visit', 'Right. Bowel disease would steer you to a TNF antibody and away from IL-17 blockers.'],
      ['-Nothing: start secukinumab, as it is labeled at his age', 'If this is Crohn disease, an IL-17 blocker can make it worse.'],
      ['-Stop swimming until the stools settle', 'Swimming is part of the treatment.'],
    ]),
    step('Calprotectin is high; ileal Crohn disease is confirmed. The team chooses adalimumab. What else changes?', [['Calprotectin', '780 mcg/g', 'high']], [
      ['-Naproxen goes up to cover the wait for the antibody', 'NSAIDs can stir up bowel disease.'],
      ['+Daily naproxen stops once the antibody works', 'Right. A biologic alone is preferred when it controls the disease.'],
      ['-Methotrexate is added for the spine', 'It does not help the spine. The bowel team may have its own reason to add it.'],
    ]),
    step('At 18 he feels well on adalimumab and moves for college. What most threatens his spine this year?', [['ASDAS', '1.1']], [
      ['-Playing pickup basketball twice a week', 'Movement is on his side.'],
      ['-Studying at a desk for some hours', 'Breaks help, but this is not the main risk.'],
      ['+Missed injections during the hand-over', 'Right. Give him a named clinic, a refill plan and his own copy of the record before he leaves.'],
    ]),
    step('He misses 4 months of doses and flares: ASDAS 3.2. No infection. What do you do?', [['ASDAS', '3.2', 'high']], [
      ['+Restart adalimumab, and fix what blocked the refills', 'Right. Guidance supports the same drug after a break.'],
      ['-Call it a failure and move to a JAK inhibitor', 'The drug did not fail; the supply did.'],
      ['-Give two biologics to catch up', 'Double therapy is for rare cases after several failures.'],
    ]),
  ], 'In youth the bowel and the calendar decide as much as the spine: test the gut first, and plan the hand-over.', ['acr26', 'asas22', 'cosentyx', 'optimise']),
];

const topics = [dx, sp, rx];
const questions = [...dxQ, ...spQ, ...rxQ];
const flashcards = [...dxC, ...spC, ...rxC];
const cases = [...dxK, ...spK, ...rxK];
const notConfirmed = [
  'The 2026 US axial spondyloarthritis guideline (adults and juvenile) was open only as a summary; the full paper with its reasons was still in review.',
  'The point weights of the revised ASAS-SPARTAN classification criteria come from a congress report; the published paper was not found. One report lists peripheral arthritis as an item and the society abstract does not.',
  'Most trial results on these pages (COAST, MEASURE, SELECT-AXIS, tofacitinib, C-OPTIMISE, SURPASS, ENRADAS) were read in the PubMed abstract, not the full paper.',
  'The EULAR 2026 advice to use MRI as the first picture was read in a news summary.',
  'The Swedish uveitis rates were read in a news report of the paper.',
  'How inflammation turns into new bone is described in outline from the Merck Manual and is still debated; the order of steps was not checked in laboratory papers.',
  'The BASDAI arithmetic (mean of the last two answers, added to the first four, divided by five) is the standard formula; the open source we read prints it unclearly.',
  'The low mark of about 5 cm for the modified Schober test in a young adult is a working limit drawn from healthy medians and quartiles, not a published cut-off.',
  'The 50 and 100 mg celecoxib doses for children come from the label for juvenile arthritis in general, not from a trial in childhood spine disease.',
  'The ixekizumab doses come from the 2020 label; later label versions were not opened.',
];

export const DOMAIN: Domain = { sources, topics, questions, flashcards, cases, notConfirmed };
