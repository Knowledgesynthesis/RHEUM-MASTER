import type { CaseFile, CaseStep, Domain, Fact, Flashcard, Question, Source, Topic } from '../types';

// Sarcoid and IgG4 disease, diseases that copy arthritis, and the emergencies of rheumatology.
const S = (id: string, label: string, year: number, url: string, note?: string): Source => ({ id: `rr-${id}`, label, year, url, ...(note ? { note } : {}) });
const F = (title: string, body: string, src: string[], extra: Pick<Fact, 'varies' | 'updated'> = {}): Fact => ({ title, body, src: src.map((s) => `rr-${s}`), ...extra });
const Q = (topic: string, n: number, stem: string, choices: string[], answer: number, why: string, src: string[]): Question => ({ id: `${topic}-${n}`, topic, stem, choices, answer, why, src: src.map((s) => `rr-${s}`) });
const C = (topic: string, cards: [string, string][]): Flashcard[] => cards.map(([front, back], i) => ({ id: `fc-${topic}-${i + 1}`, topic, front, back }));
type D = [string, string, ('high' | 'low')?];
/** A case step. The first letter of a choice marks it: "+" correct, "-" not. */
const step = (prompt: string, rows: D[], choices: [string, string][]): CaseStep => ({
  prompt, ...(rows.length ? { data: rows.map(([label, value, flag]) => ({ label, value, ...(flag ? { flag } : {}) })) } : {}),
  choices: choices.map(([t, feedback]) => ({ text: t.slice(1), feedback, ...(t[0] === '+' ? { correct: true } : {}) })),
});
const K = (topic: string, n: number, title: string, setting: string, steps: CaseStep[], takeaway: string, src: string[]): CaseFile => ({ id: `case-${topic}-${n}`, topic, title, setting, steps, takeaway, src: src.map((s) => `rr-${s}`) });

const sources: Source[] = [
  S('lof', 'Grunewald J, Eklund A. Löfgren syndrome: HLA strongly influences the disease course. Am J Respir Crit Care Med 2009', 2009, 'https://doi.org/10.1164/rccm.200807-1082OC', 'abstract only'),
  S('sarcrev', 'Sarcoidosis from first symptoms to diagnosis, with a section on children (review, PMC6963233)', 2019, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6963233', 'review'),
  S('sarcjoint', 'Joint involvement in sarcoidosis: 39 patients, acute and chronic (PMC7758528)', 2020, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7758528'),
  S('ats', 'Crouser ED and others. Diagnosis and detection of sarcoidosis: American Thoracic Society guideline. Am J Respir Crit Care Med 2020', 2020, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7159433'),
  S('ace', 'Ungprasert P and others. Diagnostic utility of serum angiotensin-converting enzyme in sarcoidosis: a population-based study. Lung 2016', 2016, 'https://doi.org/10.1007/s00408-015-9826-3', 'abstract only'),
  S('organs', 'Organ involvement in sarcoidosis outside the lung (review, PMC5106225)', 2016, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5106225', 'review'),
  S('jama22', 'Belperio JA and others. Diagnosis and treatment of pulmonary sarcoidosis: a review. JAMA 2022', 2022, 'https://doi.org/10.1001/jama.2022.1570', 'abstract only'),
  S('predmeth', 'Kahlmann V and others. First-line treatment of pulmonary sarcoidosis with prednisone or methotrexate (PREDMETH). N Engl J Med 2025', 2025, 'https://doi.org/10.1056/NEJMoa2501443', 'abstract only'),
  S('ers', 'Baughman RP and others. ERS clinical practice guidelines on treatment of sarcoidosis. Eur Respir J 2021', 2021, 'https://lirias.kuleuven.be/retrieve/624683'),
  S('csaha', 'Diagnosis and management of cardiac sarcoidosis: AHA scientific statement 2024, key points by the American College of Cardiology', 2024, 'https://www.acc.org/latest-in-cardiology/ten-points-to-remember/2024/04/22/13/10/diagnosis-and-management-of-cs', 'summary by the ACC'),
  S('kidsarc', 'Childhood-onset sarcoidosis followed into adult life: 52 patients. J Clin Med 2020', 2020, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7408766'),
  S('blau', 'Rosé CD and others. Blau syndrome: cross-sectional data from a multicentre study. Rheumatology 2015', 2015, 'https://doi.org/10.1093/rheumatology/keu437', 'abstract only'),
  S('blau2', 'Blau syndrome in 11 children from India (PMC9521334)', 2022, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9521334'),
  S('en', 'Erythema nodosum in children: causes and course (review, PMC9025345)', 2022, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9025345', 'review'),
  S('ig4crit', 'Wallace ZS and others. The 2019 ACR/EULAR classification criteria for IgG4-related disease', 2019, 'https://assets.contentstack.io/v3/assets/bltee37abb6b278ab2c/bltfeda178976f1ad2a/classification-criteria-igg4-related-disease-complete-article-2019.pdf'),
  S('ig4rev', 'IgG4-related disease: diagnosis, serum IgG4 and treatment (review, PMC11003820)', 2024, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11003820/', 'review'),
  S('ig4rx', 'Glucocorticoid treatment and relapse in IgG4-related disease (review, PMC8869566)', 2022, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8869566/', 'review'),
  S('mitigate', 'Stone JH and others. Inebilizumab for treatment of IgG4-related disease (MITIGATE). N Engl J Med 2025', 2025, 'https://doi.org/10.1056/NEJMoa2409712', 'abstract only'),
  S('uplizna', 'Inebilizumab (Uplizna) for IgG4-related disease: FDA approval and safety information, April 2025', 2025, 'https://www.amgen.com/newsroom/press-releases/2025/04/uplizna-inebilizumabcdon-is-now-the-first-and-only-fdaapproved-treatment-for-igg4related-disease', 'company statement with the label warnings'),
  S('obex', 'Obexelimab in IgG4-related disease (INDIGO) and FDA filing: company report, August 2026', 2026, 'https://finviz.com/news/381661/zenas-biopharma-reports-second-quarter-2026-financial-results-and-provides-corporate-update', 'company report'),
  S('iron', 'Kane SF and others. Hereditary hemochromatosis: rapid evidence review. Am Fam Physician 2021', 2021, 'https://www.aafp.org/pubs/afp/issues/2021/0900/p263.html', 'review'),
  S('hook', 'Wimalawansa SM, AlSamkari R. Hemochromatosis presenting as isolated knuckle osteoarthritis. Hand 2011', 2011, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3153628', 'case report with review'),
  S('cheiro', 'Limited joint mobility of the hand in type 1 diabetes: 237 adults (PMC10657982)', 2023, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10657982'),
  S('charcot', 'IWGDF guideline on active Charcot neuro-osteoarthropathy in diabetes, 2023', 2023, 'https://iwgdfguidelines.org/wp-content/uploads/2023/07/IWGDF-2023-08-Charcot-Guideline.pdf'),
  S('pth', 'Skeletal findings in hyperparathyroidism (review, PMC7054819)', 2020, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7054819', 'review'),
  S('acro', 'Joint disease in acromegaly (review, PMC3296170)', 2012, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3296170', 'review'),
  S('thyroid', 'Cakir M and others. Musculoskeletal manifestations in patients with thyroid disease: 137 patients. Clin Endocrinol 2003', 2003, 'https://pubmed.ncbi.nlm.nih.gov/12864792', 'abstract only'),
  S('hoa', 'Yap FY and others. Hypertrophic osteoarthropathy: clinical and imaging features. RadioGraphics 2017', 2017, 'https://pubs.rsna.org/doi/full/10.1148/rg.2017160052'),
  S('hoa2', 'Hypertrophic osteoarthropathy. Cleveland Clinic Journal of Medicine 2017', 2017, 'https://www.ccjm.org/content/84/4/270.full.pdf', 'review'),
  S('rs3', 'RS3PE: systematic review of 331 cases. Clin Exp Rheumatol 2016', 2016, 'https://www.clinexprheumatol.org/abstract.asp?a=9559', 'abstract only'),
  S('ici', 'Inflammatory arthritis from immune checkpoint inhibitors: grades and doses (review, PMC9148583)', 2022, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9148583', 'review'),
  S('ici2', 'Rheumatic side effects of immune checkpoint inhibitors: course and grading (review, PMC7212600)', 2020, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7212600', 'review'),
  S('asco', 'Schneider BJ and others. Management of immune-related adverse events: ASCO guideline update. J Clin Oncol 2021', 2021, 'https://doi.org/10.1200/JCO.21.01440', 'abstract only'),
  S('vims', 'FDA approves vimseltinib for symptomatic tenosynovial giant cell tumor, February 2025', 2025, 'https://www.fda.gov/drugs/resources-information-approved-drugs/fda-approves-vimseltinib-symptomatic-tenosynovial-giant-cell-tumor'),
  S('pimi', 'FDA approval of pimicotinib for tenosynovial giant cell tumor, November 2026 (OncLive)', 2026, 'https://www.onclive.com/view/fda-approves-pimicotinib-for-symptomatic-tgct', 'news report; the label was not opened'),
  S('rp', 'Relapsing polychondritis: review. Adv Rheumatol 2024', 2024, 'https://link.springer.com/10.1186/s42358-024-00365-z', 'review'),
  S('rpmsd', 'Relapsing polychondritis. MSD Manual Professional', 2025, 'https://www.msdmanuals.com/professional/musculoskeletal-and-connective-tissue-disorders/autoimmune-rheumatic-disorders/relapsing-polychondritis', 'review'),
  S('rpcrit', 'The McAdam, Damiani and Levine, and Michet criteria for relapsing polychondritis (table, PMC10682709)', 2023, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10682709/table/T3', 'secondary source'),
  S('rpkids', 'Wang and others. Pediatric-onset relapsing polychondritis with airway involvement: 8 children. Front Pediatr 2025', 2025, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12118498/'),
  S('vexas', 'VEXAS syndrome: systematic review. Rheumatology 2025', 2025, 'https://eprints.whiterose.ac.uk/id/eprint/229136/1/keaf293.pdf'),
  S('vexas2', 'VEXAS syndrome: features and treatment (review). Front Immunol 2025', 2025, 'https://www.frontiersin.org/articles/10.3389/fimmu.2025.1644404/full', 'review'),
  S('leuk', 'Jones OY and others. Predictive factors distinguishing childhood leukemia from juvenile rheumatoid arthritis. Pediatrics 2006', 2006, 'https://doi.org/10.1542/peds.2005-1515', 'abstract only'),
  S('scurvy', 'Scurvy in children with restricted diets: two cases and review (PMC7383933)', 2020, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7383933', 'case reports'),
  S('mrh', 'Multicentric reticulohistiocytosis: 52 cases from the literature (PMC4766148)', 2016, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4766148', 'case report with review'),
  S('alamy', 'Fautrel B and others. Amyloid arthropathy in the course of multiple myeloma. J Rheumatol 2002', 2002, 'https://www.jrheum.org/content/jrheum/29/7/1473.full.pdf'),
  S('attr', 'Musculoskeletal signs of transthyretin amyloidosis. BMC Musculoskelet Disord 2023', 2023, 'https://link.springer.com/10.1186/s12891-023-06853-5', 'review'),
  S('sickle', 'Bone and joint disease in sickle cell disease (review, PMC3065899)', 2011, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3065899', 'review'),
  S('wfh', 'World Federation of Hemophilia guideline: treatment of specific hemorrhages (2026 edition of the chapter)', 2026, 'https://guidelines.wfh.org/wp-content/uploads/2026/08/Chapter-Treatment-of-Specific-Hemorrhages.pdf'),
  S('gcaacr', 'Maz M and others. 2021 ACR and Vasculitis Foundation guideline for giant cell arteritis and Takayasu arteritis', 2021, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12344528/'),
  S('gcaeular', 'Mukhtyar CB and others. 2025 EULAR recommendations for polymyalgia rheumatica and primary large vessel vasculitis. Ann Rheum Dis 2026', 2026, 'https://doi.org/10.1016/j.ard.2026.06.009'),
  S('gcasight', 'Hemmig AK and others. Permanent vision loss in giant cell arteritis: 282 patients. RMD Open 2023', 2023, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9843209'),
  S('scler', 'Scleritis and episcleritis in 600 patients: complications and disease links. American Academy of Ophthalmology summary', 2012, 'https://www.aao.org/editors-choice/scleritis-associated-more-often-with-ocular-compli', 'summary'),
  S('sclerra', 'Foster CS and others. Mortality in rheumatoid arthritis with necrotizing scleritis or peripheral ulcerative keratitis. Ophthalmology 1984', 1984, 'https://doi.org/10.1016/s0161-6420(84)34160-4', 'abstract only; not randomized'),
  S('sclerwiki', 'Scleritis. EyeWiki, American Academy of Ophthalmology', 2025, 'https://eyewiki.aao.org/Scleritis', 'review'),
  S('septic', 'Margaretten ME and others. Does this adult patient have septic arthritis? JAMA 2007', 2007, 'https://doi.org/10.1001/jama.297.13.1478', 'abstract only'),
  S('dah', 'Diffuse alveolar hemorrhage: diagnosis and treatment (review, PMC3651925)', 2013, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3651925', 'review'),
  S('dahmsd', 'Diffuse alveolar hemorrhage. MSD Manual Professional', 2025, 'https://www.msdmanuals.com/professional/pulmonary-disorders/diffuse-alveolar-hemorrhage-and-pulmonary-renal-syndrome/diffuse-alveolar-hemorrhage', 'review'),
  S('dahsle', 'Zamora MR and others. Diffuse alveolar hemorrhage and systemic lupus erythematosus. Medicine (Baltimore) 1997', 1997, 'https://pubmed.ncbi.nlm.nih.gov/9193454/', 'abstract only'),
  S('kdigo', 'KDIGO 2024 clinical practice guideline for ANCA-associated vasculitis', 2024, 'https://kdigo.org/wp-content/uploads/2024/05/KDIGO-2024-ANCA-Vasculitis-Guideline.pdf'),
  S('src', 'Scleroderma renal crisis (review). J Rheumatol 2014', 2014, 'https://www.jrheum.org/content/jrheum/41/6/1040.full.pdf', 'review'),
  S('myel', 'Acute myelitis in lupus: 5 patients of 233. Spinal Cord Ser Cases 2016', 2016, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5129439', 'small case series'),
  S('boden', 'Boden SD and others. Rheumatoid arthritis of the cervical spine: predictors of paralysis and recovery. J Bone Joint Surg Am 1993', 1993, 'https://doi.org/10.2106/00004623-199309000-00004', 'abstract only'),
  S('neck', 'Cervical spine involvement in rheumatoid arthritis: review. Rheumatol Int 2022', 2022, 'https://link.springer.com/article/10.1007/s00296-022-05239-5', 'review'),
  S('hlh', 'EULAR/ACR points to consider for hemophagocytic lymphohistiocytosis and macrophage activation syndrome, 2022', 2022, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11040593'),
  S('mas16', 'Ravelli A and others. 2016 classification criteria for macrophage activation syndrome complicating systemic JIA', 2016, 'https://doi.org/10.1002/art.39332'),
  S('mas362', 'Minoia F and others. Macrophage activation syndrome in systemic JIA: 362 patients. Arthritis Rheumatol 2014', 2014, 'https://doi.org/10.1002/art.38802', 'abstract only'),
  S('caps', 'Rodríguez-Pintó I and others. Triple therapy and mortality of catastrophic antiphospholipid syndrome. Rheumatology 2018', 2018, 'https://doi.org/10.1093/rheumatology/key082', 'abstract only'),
  S('capsrev', 'Jacobs L and others. Diagnosis and management of catastrophic antiphospholipid syndrome. Antibodies 2024', 2024, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10967298', 'review'),
  S('fvc', 'Lawn ND and others. Anticipating mechanical ventilation in Guillain-Barré syndrome: 114 patients. Arch Neurol 2001', 2001, 'https://doi.org/10.1001/archneur.58.6.893', 'abstract only; limits borrowed from Guillain-Barré syndrome'),
  S('swallow', 'Labeit B and others. Dysphagia in idiopathic inflammatory myopathy: systematic review. J Clin Med 2020', 2020, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7408750'),
  S('toci', 'Tocilizumab (Actemra) prescribing information, 2025', 2025, 'https://www.accessdata.fda.gov/drugsatfda_docs/label/2025/125276s147lbl.pdf'),
  S('pjp', 'Review behind the 2022 EULAR recommendations on screening and prophylaxis of opportunistic infections. RMD Open 2022', 2022, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9639159'),
  S('crisis', 'Treatment of adrenal crisis in adults and children: table of doses (PMC4880116)', 2016, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4880116/table/T3'),
  S('gcai', 'European Society of Endocrinology and Endocrine Society guideline: glucocorticoid-induced adrenal insufficiency, 2024', 2024, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11180513'),
  S('fnkid', 'Febrile neutropenia care guideline for children. CHOC, 2024', 2024, 'https://choc.org/wp-content/uploads/careguidelines/Oncology_Febrile_Neutropenia_Guideline_2024.pdf', 'hospital guideline'),
  S('fnadult', 'Neutropenic fever needs a fast response. American College of Physicians, 2025', 2025, 'https://immattersacp.org/archives/2025/09/neutropenic-fever-needs-a-fast-response.htm', 'summary of ASCO/IDSA advice'),
  S('kd', 'Kawasaki disease: position statement. Canadian Paediatric Society, 2026', 2026, 'https://cps.ca/en/documents/position/kawasaki-disease'),
  S('repro', 'Sammaritano LR and others. 2020 ACR guideline for the management of reproductive health in rheumatic diseases', 2020, 'https://deepblue.lib.umich.edu/bitstream/handle/2027.42/154675/art41191.pdf?sequence=1'),
];

// 1. sarcoid and IgG4
const sar: Topic = {
  id: 'sarcoid-joints', name: 'Sarcoid and IgG4 disease', short: 'Sarcoid, IgG4', pillar: 'tissue', hue: 100, icon: 'Layers',
  oneLiner: 'Two diseases that build lumps in many organs. One builds granulomas, the other scars full of IgG4 cells.',
  bigIdeas: [
    'Both ankles hot, red shin lumps and large nodes at both lung roots: Löfgren syndrome. No biopsy, and about 9 of 10 clear within 2 years.',
    'Ask every person with sarcoid about eyes, heart and calcium. These three do harm in silence.',
    'The ACE blood test misses more than half of cases. A tissue sample with other causes excluded makes the diagnosis.',
    'A child under 5 with boggy joints, a fine rash and uveitis has Blau syndrome until the NOD2 test says otherwise.',
    'IgG4 disease swells glands, pancreas, orbits and the tissue around the aorta. A high IgG4 alone proves little.',
    'IgG4 disease melts with steroid and returns when it stops. Inebilizumab cut flares from 60 to 10 of 100 in a year.',
  ],
  tools: ['granuloma-map', 'lofgren-course', 'igg4-weigh'],
  facts: [
    F('The words', '- Granuloma: a tight ball of macrophages around something the body cannot clear. Noncaseating: no dead center.\n- Sarcoidosis: such granulomas in two or more organs with no infection or other cause.\n- Löfgren syndrome: the sudden form with ankles, nodes and erythema nodosum.\n- Heerfordt syndrome: uveitis, swollen parotids, facial nerve palsy, fever.\n- Lupus pernio: firm violet plaques on nose and cheeks.\n- Blau syndrome: a NOD2 gene disease with granulomas in skin, joints and eyes of young children.\n- IgG4-related disease: swelling and scar with many IgG4 plasma cells.\n- Storiform fibrosis: scar fibers that swirl like a cartwheel. Obliterative phlebitis: inflammation that closes veins.', ['ats', 'blau', 'ig4crit']),
    F('How a granuloma harms', 'T cells and macrophages wall off a trigger that is still unknown. The ball presses on tissue, heals, or leaves scar. Its macrophages also make active vitamin D (calcitriol) outside the kidney’s control, so the gut and bone release calcium. Urine calcium is high in about 50 of 100 people, blood calcium in about 10.', ['organs', 'jama22']),
    F('Löfgren syndrome', 'Fever, both ankles swollen and hot, tender red lumps on the shins (erythema nodosum) and enlarged nodes at both lung roots, over days. The ankle swelling sits around the joint as much as in it. In 39 patients with joint disease the ankles were involved in 89% of the acute and 65% of the chronic cases. Joints settle in 6 to 10 weeks, the disease itself in about 90 of 100 within 2 years. Rest and an NSAID are usually enough.', ['sarcrev', 'sarcjoint']),
    F('Who does not clear', 'In Sweden 275 people with Löfgren syndrome were followed for 2 years. With the gene type HLA-DRB1*03 almost all were clear. Without it 49 of 100 still had disease. In that second group, 80 of 100 of those given oral steroid at the start had not cleared; the sicker people were given the drug, so this does not prove harm. Plan a visit and film at 3 to 6 months, and again until clear.', ['lof']),
    F('Chronic joints and bone', 'Joints are involved in 6 to 35 of 100 people with sarcoid. The chronic form takes ankles, knees, wrists or small finger joints, often with skin or lung disease, and can last for years. Bone lesions are found in 3 to 13 of 100 and often cause no pain. In the fingers the film shows a lacy pattern or round cysts inside the phalanx, mostly with lupus pernio, while the joint space stays. A swollen finger with a lacy bone is not [[psoriatic-arthritis]].', ['sarcjoint', 'organs']),
    F('Eye, heart, nerve', '- Eye: a slit-lamp examination finds disease in about 26 of 100, some without symptoms. Every new patient gets one.\n- Heart: 13 to 25 of 100 have granulomas there at autopsy in the US, more in Japan. Warning signs: fainting, block on the ECG before age 60, fast rhythm from the ventricle, weak pump. An ECG for all; MRI of the heart when something is off (sensitivity 95%, specificity 85%).\n- Nerve: facial palsy, headache with low pituitary function, weak legs.\nFainting or a new heart block needs the hospital today.', ['ats', 'organs', 'csaha']),
    F('Calcium and vitamin D', 'Check calcium in everyone at the start. Before giving vitamin D, measure both forms: 25-OH and 1,25-(OH)2. In active sarcoid the first is often low and the second high, and a supplement can push calcium up further. Thirst, constipation, kidney stones and a rising creatinine are the clues.', ['ats', 'organs']),
    F('Tests, and when not to biopsy', '- Serum ACE: sensitivity 41%, specificity 90% in a US county. In people tested, a raised value meant sarcoid in only 1 of 4. Do not use it to rule in or out.\n- At the start: calcium, creatinine, alkaline phosphatase, CBC, ECG, eye examination, chest film.\n- Biopsy the easiest lesion: skin, a lip or surface node, then nodes through the airway. Erythema nodosum itself shows no granuloma.\n- Skip node sampling in Löfgren syndrome, lupus pernio and Heerfordt syndrome. Otherwise stain and culture for tuberculosis and fungi, and think of lymphoma.', ['ace', 'ats'], { varies: true }),
    F('Treatment', '- Löfgren: NSAID and rest. A short low dose of prednisone only if the joints do not settle.\n- Lung or other organ at risk: prednisone 20 to 40 mg a day for 2 to 6 weeks, then down over 6 to 18 months.\n- Methotrexate 10 to 15 mg once a week is now a true first choice for lung disease: in PREDMETH (138 people) lung capacity rose 6.1 points against 6.8 with prednisone at 24 weeks, within the margin, with other side effects (nausea, liver, tiredness against weight, sleep, mood).\n- Skin and calcium: hydroxychloroquine 200 to 400 mg a day.\n- Still active: infliximab 3 to 5 mg/kg at weeks 0 and 2, then every 4 to 6 weeks, or adalimumab. Test for tuberculosis first ([[before-you-suppress]]).\nTNF inhibitors can also cause a sarcoid-like disease.', ['jama22', 'predmeth', 'ers'], { updated: 'Updated 2025', varies: true }),
    F('Older children and teens', 'In older children and teens sarcoid looks like the adult disease: nodes, lung, eyes, tiredness and weight loss. In 52 French patients with a mean age of 12 at diagnosis, 94 of 100 needed steroid, 69 relapsed, mostly while the dose came down, and about half still took treatment as adults. Plan the move to adult care early. Check eyes, calcium, height and school days at each visit. Shin lumps alone in a child mostly follow strep: sarcoid explains only 2.5 to 4 of 100.', ['kidsarc', 'sarcrev', 'en']),
    F('Blau syndrome, the early form', 'One changed copy of NOD2, inherited or new. It begins at a median of 12 months (4 months to 4 years). First a fine tan, bumpy rash, then boggy swelling of wrists, ankles and finger joints with surprisingly good movement, then uveitis. In 31 patients 30 had arthritis and 25 eye disease, with moderate to severe loss of sight in 33%. Fingers can bend and stay bent (camptodactyly). No lung nodes. It is often taken for [[jia-types]]. Treat with steroid, methotrexate and a TNF inhibitor; the evidence is case series.', ['blau', 'blau2']),
    F('IgG4 disease: the organs and the test', 'Think of it with painless swelling of both tear glands and both salivary glands, a sausage-shaped pancreas with jaundice, bulging eyes, a cuff of tissue around the lower aorta that blocks the ureters, or Riedel thyroid. Joint swelling is not part of it. Serum IgG4 over 135 mg/dL predicted the disease in only 34 of 100 people in one health system, over 5 times the limit in 73. The tissue decides: dense plasma cells, storiform scar, closed veins. At diagnosis 58 of 100 already have organ damage.\nThe 2019 points: an entry organ, no exclusion (fever, ANCA, Ro or La, high eosinophils, no answer to steroid), then 20 points or more. Specificity 98 to 99%, sensitivity 82 to 86%.', ['ig4crit', 'ig4rev']),
    F('IgG4 disease: treatment', '- Start: prednisone about 0.6 mg/kg a day (30 to 40 mg) for 2 to 4 weeks, then down over 2 to 3 months. An answer within weeks is the rule; none means rethink, above all cancer.\n- Most flare within 3 years of stopping, nearly 30 of 100 even on a low dose.\n- Inebilizumab (empties CD19 B cells), 300 mg by vein on days 1 and 15, then every 6 months: 7 of 68 flared in a year against 40 of 67 on placebo (hazard ratio 0.13, 0.06 to 0.28). FDA-approved for adults in April 2025. Screen for hepatitis B and tuberculosis, and measure IgG.\n- Obexelimab: flare-free at week 52 in 73 against 45 of 100 (company report). FDA decision due 2027-05-27.\nRituximab is used off label.', ['ig4rx', 'ig4rev', 'mitigate', 'uplizna', 'obex'], { updated: 'Updated 2026' }),
  ],
  traps: [
    'Ordering a node biopsy in a classic Löfgren syndrome.',
    'Ruling sarcoid out with a normal ACE.',
    'Giving vitamin D for a low 25-OH level in active sarcoid without checking calcium and the active form.',
    'Calling boggy joints in a 2-year-old with a tan rash juvenile arthritis and skipping the eye examination.',
    'Diagnosing IgG4 disease from the blood level alone while a pancreatic cancer grows.',
    'Hearing "I fainted" in a person with sarcoid and not doing an ECG the same hour.',
  ],
};
const sarQ: Question[] = [
  Q('sarcoid-joints', 1, 'A 31-year-old nurse has had fever, hot swollen ankles and tender red lumps on both shins for 9 days. The chest film shows large nodes at both lung roots. She has no cough, weight loss or swollen neck nodes. Best next step?', ['Lymph node biopsy through the airway this week', 'NSAID, rest, ECG, calcium, eye check', 'Prednisone 60 mg a day', 'Serum ACE, and biopsy only if it is high', 'Infliximab'], 1, 'The four parts make Löfgren syndrome, and the US guideline suggests not sampling the nodes. About 9 of 10 clear within 2 years with simple care, while eye, heart and calcium still need their baseline look. ACE misses more than half of cases and cannot decide on a biopsy.', ['ats', 'sarcrev', 'ace']),
  Q('sarcoid-joints', 2, 'A 48-year-old man with lung sarcoid fainted twice this week. He feels well now. ECG: second-degree heart block, rate 46. What now?', ['Send him to a hospital with monitoring today', 'Stop his methotrexate and see him in clinic', 'Book an echocardiogram for next month', 'Raise the hydroxychloroquine'], 0, 'Fainting plus block before age 60 in a person with sarcoid is heart sarcoid until shown otherwise, and the next pause can kill. He needs a monitor, a cardiologist, heart MRI or PET and early steroid. A planned echo can be normal and would lose a month.', ['csaha', 'ers']),
  Q('sarcoid-joints', 3, 'A 20-month-old girl has painless, boggy swelling of both wrists and ankles and a fine tan bumpy rash since her first birthday. Her father lost most of his sight to "childhood uveitis". Which test names the disease?', ['ANA titer', 'Serum ACE and chest CT', 'HLA-B27', 'NOD2 gene test'], 3, 'Boggy joints, rash and family eye disease point to Blau syndrome, caused by one changed copy of NOD2. ANA belongs to juvenile arthritis with uveitis, which starts without this rash. Lung nodes are absent in Blau, so a CT brings radiation and no answer. She also needs a slit-lamp examination now.', ['blau', 'blau2']),
  Q('sarcoid-joints', 4, 'A 64-year-old man has painless jaundice, a diffusely swollen pancreas and both submandibular glands enlarged. Serum IgG4 is 310 mg/dL (limit 135). What should come before steroid?', ['Nothing: the IgG4 is proof', 'Tissue, and a search for cancer', 'A TNF inhibitor trial', 'Repeat IgG4 in 3 months'], 1, 'A raised IgG4 occurs in many diseases, pancreatic cancer among them, and here it is only 2 to 3 times the limit. Tissue with dense IgG4 cells and storiform scar settles it. Steroid first can shrink the swelling and hide both diagnoses for months.', ['ig4rev', 'ig4crit']),
  Q('sarcoid-joints', 5, 'A woman with active sarcoid has a 25-OH vitamin D of 14 ng/mL (low), calcium 10.4 mg/dL and a kidney stone. Her new clinic wants to give 50,000 units of vitamin D weekly. What do you advise?', ['Measure 1,25-(OH)2 vitamin D first', 'Give it with calcium tablets to protect her bones', 'Give it: the level is low', 'Stop all sunlight for life'], 0, 'Granulomas turn 25-OH vitamin D into the active form, so the store looks low while the active form is high. A large dose can then drive calcium up and harm the kidney. The guideline asks for both forms before replacement. Calcium tablets add to the same risk.', ['ats', 'organs']),
  Q('sarcoid-joints', 6, 'In PREDMETH, people who started methotrexate for lung sarcoid gained 6.1 points of lung capacity at 24 weeks; those on prednisone gained 6.8. The margin for "not worse" was 5 points. What does this show?', ['Prednisone is clearly better', 'Methotrexate works faster in the first weeks', 'Methotrexate prevents relapse', 'Methotrexate was not worse at 24 weeks'], 3, 'The difference and its confidence interval (-4.3 to 1.9) stayed inside the margin of 5 points, so methotrexate was noninferior at 24 weeks. The result is a comparison at one time point, so it says nothing about the speed of the first weeks or about relapse after stopping.', ['predmeth']),
  Q('sarcoid-joints', 7, 'A 58-year-old man treated for IgG4 disease of the glands and kidney is well on prednisone 5 mg. Each try to stop brought a flare. Which drug has a placebo-controlled trial and FDA approval for him?', ['Inebilizumab', 'Mepolizumab, which lowers eosinophils', 'Anifrolumab', 'Secukinumab for a year'], 0, 'In MITIGATE, inebilizumab cut flares within a year from 60 to 10 of 100, and the FDA approved it in April 2025. It empties B cells, so hepatitis B, tuberculosis and IgG are checked first. Mepolizumab, anifrolumab and secukinumab treat other diseases.', ['mitigate', 'uplizna']),
];
const sarCards = C('sarcoid-joints', [
  ['Löfgren syndrome: the four parts', 'Fever, both ankles, erythema nodosum, enlarged nodes at both lung roots'],
  ['Share of Löfgren syndrome that clears within 2 years', 'About 90 of 100; almost all with HLA-DRB1*03, about half without it'],
  ['Three sarcoid pictures that need no node sampling', 'Löfgren syndrome, lupus pernio, Heerfordt syndrome'],
  ['Serum ACE in sarcoid', 'Sensitivity 41%, specificity 90%: neither rules in nor out'],
  ['Why calcium rises in sarcoid', 'Granuloma macrophages make active vitamin D outside kidney control'],
  ['Baseline for every new sarcoid patient', 'Eye examination, ECG, calcium, creatinine, alkaline phosphatase, CBC, chest film'],
  ['Blau syndrome', 'NOD2 gene; rash, boggy joints, uveitis; starts about age 1; no lung nodes'],
  ['Storiform fibrosis', 'Scar fibers that swirl like a cartwheel: the mark of IgG4 disease'],
  ['IgG4 classification cut-off (2019)', '20 points, after an entry organ and no exclusion'],
  ['Inebilizumab in IgG4 disease', 'Empties B cells; flares in a year 10 vs 60 of 100; 300 mg days 1 and 15, then every 6 months'],
]);
const sarCases: CaseFile[] = [
  K('sarcoid-joints', 1, 'Two hot ankles before the wedding', 'Urgent care, Wellington. A 29-year-old hotel manager from a Swedish and Puerto Rican family, wedding in 7 weeks.', [
    step('Both ankles have been swollen and hot for 6 days, with low fever. She took ibuprofen once. Which finding do you look for next?', [['Temperature', '100.9 °F (38.3 °C)', 'high'], ['Ankles', 'swollen, warm, both sides', 'high'], ['CRP', '64 mg/L', 'high']], [
      ['-A swollen big toe joint', 'Gout at 29 in a woman, in both ankles at once, would be very unusual.'],
      ['+Tender lumps on the shins', 'Right. Erythema nodosum with both ankles points straight at the chest film.'],
      ['-Nail pits and a scaly scalp behind the ears', 'Psoriatic arthritis seldom starts with fever and two matching ankles.'],
      ['-Weak ankle reflexes', 'The joints are hot. Nerves are not the question.'],
    ]),
    step('Her shins show seven tender red lumps. What do you order now?', [['Strep throat culture', 'negative'], ['Pregnancy test', 'negative']], [
      ['-Skin biopsy of a lump', 'Erythema nodosum shows inflamed fat walls, not granuloma, whatever the cause.'],
      ['-MRI of both ankles with contrast and a bone scan', 'The swelling lies around the joints and will not name the cause.'],
      ['+A chest film', 'Right. It is the test that turns ankles plus lumps into a diagnosis.'],
    ]),
    step('The film shows round nodes at both lung roots and clear lungs. She reads about lymphoma and asks for a biopsy.', [['Weight', 'stable'], ['Neck and groin nodes', 'none'], ['LDH', 'normal']], [
      ['+Explain why no sample is needed', 'Right. Equal nodes on both sides with ankles, fever and lumps are Löfgren syndrome. The guideline suggests not sampling. Say what would change your mind: weight loss, one-sided or growing nodes, other organs.'],
      ['-Arrange a biopsy through the airway within the week to be safe', 'It carries risk and cost, and rarely changes anything here.'],
      ['-Measure ACE and decide from it', 'ACE misses more than half of cases and is raised in others. It decides nothing.'],
    ]),
    step('Which baseline belongs to this diagnosis?', [], [
      ['-Anti-CCP, RF and a full ANA panel with all subsets', 'These look for other diseases that the picture has already answered.'],
      ['+ECG, calcium, creatinine, CBC, eye check', 'Right. Heart, calcium and eye can be silent.'],
      ['-Bone density scan', 'Not now. She needs it only if steroid is planned for months.'],
    ]),
    step('All are normal. Naproxen has helped a little. She wants steroid so she can walk down the aisle.', [['Weeks to the wedding', '6']], [
      ['-Prednisone 60 mg for 3 months', 'This is a dose for an organ at risk. It brings weight, mood and sleep trouble for a disease that is already leaving.'],
      ['-Infliximab', 'Kept for disease that stays active despite steroid and methotrexate.'],
      ['+NSAID on schedule, rest, review in 2 weeks', 'Right. The joints settle in 6 to 10 weeks on their own. A short low dose is the backup if she cannot walk.'],
    ]),
    step('She danced. At 6 months the nodes are smaller. At 2 years the film is clear. What do you tell her?', [], [
      ['+Cleared; return only for new signs', 'Right. Nine of 10 people end here. New breath, eye or heart signs reopen the question.'],
      ['-She needs a yearly chest CT for life', 'Radiation without benefit once the disease has cleared.'],
      ['-She should take low-dose prednisone for good', 'There is nothing left to treat.'],
    ]),
  ], 'Two ankles, shin lumps, fever: get the chest film. The full picture needs no biopsy, little treatment, and one look at eye, heart and calcium.', ['ats', 'sarcrev', 'lof', 'sarcjoint', 'ace']),
  K('sarcoid-joints', 2, 'The toddler with soft swollen wrists', 'Pediatric clinic, Belle Glade. A 3-year-old boy, Medicaid, raised by his mother and an aunt.', [
    step('He has had "fat wrists" for a year, without complaint. He runs and climbs. A tan, sandpaper rash on trunk and arms was called eczema at 14 months. What do you notice as odd for eczema and for juvenile arthritis?', [['Wrists, ankles, PIP joints', 'boggy, large, nearly painless', 'high'], ['Movement', 'almost full'], ['CRP', '9 mg/L']], [
      ['-The normal growth', 'Growth fits many diseases and separates nothing.'],
      ['+Rash first, then boggy joints with good movement', 'Right. This order and the soft, bag-like swelling are the mark of Blau syndrome.'],
      ['-Absence of fever at every visit in the past year', 'Most juvenile arthritis has no fever either.'],
      ['-Age under 4 years', 'Oligoarticular juvenile arthritis peaks at this age too.'],
    ]),
    step('Which examination cannot wait?', [['Parents report', 'eyes never red']], [
      ['+Slit lamp within days', 'Right. In one cohort 25 of 31 had eye disease, and a third lost much sight. A white eye proves nothing at this age.'],
      ['-Chest CT for nodes', 'Lung nodes do not belong to this early form.'],
      ['-Bone marrow sample', 'No fever, night pain or low counts point to leukemia.'],
    ]),
    step('The slit lamp shows cells in both eyes and small white spots at the back. What confirms the cause?', [['Uveitis', 'both eyes, front and back', 'high'], ['ANA', 'negative']], [
      ['-A second ANA in 6 weeks', 'Negative or positive, it would not explain the rash and the back of the eye.'],
      ['-Serum ACE', 'Normal in many, and high by nature in healthy children.'],
      ['-HLA-B27 with a film of the sacroiliac joints', 'This belongs to older children with back or heel pain.'],
      ['+NOD2 test, skin biopsy for granulomas', 'Right. A granuloma in skin is easy to reach, and the gene test names the disease for the whole family.'],
    ]),
    step('NOD2 shows a known change. His mother asks whether he will outgrow it.', [], [
      ['-Most children are free of disease by school age', 'That is not what cohorts show. The joints and eyes stay active for decades in many.'],
      ['+Long-lasting; eyes decide the plan', 'Right. Steroid first, then methotrexate and a TNF inhibitor early for the eyes. Say that the evidence is case series.'],
      ['-No drug works, so watch and wait', 'Untreated uveitis here ends in lost sight.'],
    ]),
    step('At 6 he is on adalimumab and methotrexate. Two fingers cannot straighten fully; he sees 20/30 and 20/40. What belongs to each visit?', [['Hand films', 'no erosions'], ['Fingers 4 and 5', 'bent 20 degrees', 'high']], [
      ['-Films of all joints every 3 months', 'Films stay free of erosions in most. They would add radiation, not a plan.'],
      ['-Stop the drugs to see whether he still needs them', 'A flare in the eye can cost lines of sight that do not return.'],
      ['+Eye review, hand therapy, growth, school plan', 'Right. Camptodactyly needs splints and therapy; sight and school need a team. Offer testing and advice to relatives.'],
    ]),
  ], 'A rash in the first year, boggy painless joints, then uveitis: test NOD2 and send the child to the slit lamp before the eyes turn red.', ['blau', 'blau2']),
];

// 2. rare mimics
const mim: Topic = {
  id: 'rare-mimics', name: 'Joints that mirror another disease', short: 'Mimics', pillar: 'tissue', hue: 60, icon: 'ScanSearch',
  oneLiner: 'Iron, hormones, blood, cancer and cancer drugs can all speak through a joint. Learn the one clue that gives each away.',
  bigIdeas: [
    'Arthritis that does not fit its label deserves one more question: what else is this body telling you?',
    'Second and third knuckles with hooks: measure transferrin saturation. One cheap test saves liver and heart.',
    'A child with bone pain at night and low or low-normal counts has leukemia until a marrow says no. Steroid before the marrow can hide it.',
    'New clubbing with painful shins or wrists: film the chest.',
    'A red ear that spares the lobe is cartilage disease. Ask about voice and breath the same day.',
    'Arthritis on a checkpoint inhibitor is common and treatable. It seldom has to end the cancer treatment.',
  ],
  tools: ['mirror-hand', 'mimic-quiz', 'ici-arthritis', 'ear-nose-airway'],
  facts: [
    F('The words', '- Mimic: a disease elsewhere that looks like a joint disease.\n- Cheiroarthropathy: the stiff, waxy hand of long diabetes.\n- Charcot foot: bones and joints that break down in a foot without feeling.\n- Hypertrophic osteoarthropathy (HOA): clubbing, new bone along the shafts, swollen joints.\n- RS3PE: sudden symmetric synovitis of the hands with pitting edema on their backs, RF negative.\n- Chondritis: inflamed cartilage of ear, nose, airway.\n- VEXAS: an acquired UBA1 change in blood stem cells that causes inflammation.\n- Tenosynovial giant cell tumor (TGCT, once PVNS): a growth of joint or tendon lining.\n- Checkpoint inhibitor: a cancer drug that takes the brake off T cells.\n- Target joint: one joint with 3 or more bleeds in 6 months.', ['cheiro', 'charcot', 'hoa', 'rs3', 'rp', 'vexas', 'vims', 'wfh']),
    F('When to look behind the joint', 'Stop and think again when:\n- RF and anti-CCP are negative and the pattern is odd for age or sex\n- new bone runs along shafts instead of around joints\n- pain wakes at night and the joint looks calm\n- blood counts are off in any direction\n- weight falls, fingers club or the voice changes\n- a new drug began weeks to months earlier\n- the usual drug does nothing\nThen ask for CBC with smear, calcium, TSH, ferritin with transferrin saturation, glucose and a chest film. Six cheap tests cover most of this page.', ['iron', 'leuk', 'hoa', 'ici']),
    F('Iron: hemochromatosis', 'HFE gene changes affect about 1 in 200 to 400 people of Northern European descent. Iron settles in liver, heart, pancreas and joints. Knuckles 2 and 3 hurt and the film shows hook-shaped spurs, space loss and often a chalk line ([[cppd]]). Test transferrin saturation first: over 45% goes on to ferritin (high over 300 ng/mL in men, 200 in women) and the HFE test. Remove about 500 mL of blood a week until ferritin is 50 to 150, then 3 to 4 times a year. Liver and heart risk falls. The joints usually do not improve. Test brothers, sisters and adult children.', ['iron', 'hook']),
    F('Thyroid, parathyroid, growth hormone', '- Underactive thyroid: in 137 patients carpal tunnel in 30%, a bent palm cord in 22%, stiff hand in 9%. Aching muscles with a high CK can look like [[myositis]]. Overactive: frozen shoulder in up to 17%. One TSH answers both.\n- Parathyroid: bone is eaten along the thumb side of the middle phalanges of fingers 2 and 3 and at the tips. The joint space looks wide. Calcium high, PTH not low.\n- Acromegaly: joints hurt in about 70%, carpal tunnel in 30 to 50%. Cartilage first grows (wide space), then fails, with very large spurs. Ask about ring and shoe size. Test IGF-1.', ['thyroid', 'pth', 'acro']),
    F('Diabetes: the hand and the foot', '- Hand: in 237 adults with type 1 diabetes 34% had limited joint movement, and 31% could not press the palms flat together (prayer sign). Little pain (4%), no swelling. It is sugar-stiffened collagen, and it warns of eye and kidney damage. Teens can have it.\n- Foot: a warm, red, swollen foot without feeling is an active Charcot foot until imaging says no. CRP and ESR do not decide. A normal film needs an MRI. Put on a knee-high device that cannot be taken off the same day, while tests run. Do not give a bisphosphonate, calcitonin, PTH or steroid for it. Broken skin with probing to bone points to infection.', ['cheiro', 'charcot']),
    F('Sickle cell and hemophilia', '- Hand-foot syndrome: fingers and toes swell and hurt in a baby or toddler with sickle cell disease; it ends by about age 5 and is often the first sign. Later, bone infarct is far more common than infection, but fever needs cultures and an antibiotic within an hour; Salmonella and Staph. aureus lead. Dead bone at the hip affects about 40% by the mid 50s.\n- Hemophilia: the child feels tingling or tightness before swelling shows. Give clotting factor at once, before any film (peak 40 to 60 IU/dL where supply allows), then rest, ice and early movement. Do not tap as a routine. A boy with a first swollen joint and easy bruising needs clotting tests before a needle.', ['sickle', 'wfh']),
    F('Leukemia in a child with joint pain', 'In 71 children with leukemia and 206 with juvenile arthritis seen for joint pain, 75% of those with leukemia had no blasts in the first blood count. Three clues separated them: white cells under 4,000, platelets 150,000 to 250,000 (low-normal when inflammation should raise them) and pain at night. All three together: sensitivity 100%, specificity 85%. Add bone pain out of proportion to swelling, a raised LDH, pallor and weight loss. Ask oncology about a marrow before the first dose of steroid.', ['leuk']),
    F('Cancer in the background', '- HOA: clubbing, aching shins and wrists worse when they hang down, layered new bone along the shafts. It showed on films in 4.5% of people with lung cancer in one series. Other causes: lung infection, cyanotic heart disease, liver and bowel disease. About 3% of cases are inherited (HPGD, SLCO2A1) and begin in childhood. Treating the cause is the cure; an NSAID or zoledronic acid helps pain.\n- RS3PE: in 331 cases the mean age was 71, 63% men, 16% had a cancer, 5.5% erosions. A mean of 16 mg prednisone worked fast. A cancer made relapse about four times as likely: a flare on treatment needs a new search.', ['hoa', 'hoa2', 'rs3']),
    F('Checkpoint inhibitor arthritis', 'Joint inflammation follows PD-1, PD-L1 or CTLA-4 blockers in about 4 of 100 (range 1 to 7), a median of 2.8 months after the start. RF and anti-CCP are usually negative. About half still have it 6 months after the last dose.\n- Grade 1, mild: NSAID. Keep the cancer drug.\n- Grade 2, limits daily tasks: prednisone 10 to 20 mg a day; a hold is an option.\n- Grade 3, limits self-care or damages joints: hold, prednisone 0.5 to 1 mg/kg a day, rheumatology now. No better after 2 weeks: a DMARD or biologic.\n- Grade 4, life at risk: stop for good.\nStart again at grade 1 or less and prednisone 10 mg or less. Ask about breath, chest pain and weak muscles each time.', ['ici', 'ici2', 'asco'], { varies: true }),
    F('Relapsing polychondritis', 'Ear cartilage turns red, hot and swollen; the lobe, which has no cartilage, stays normal. It is the first sign in 20 of 100 and comes in 90 in time. Nose 70 (bridge sinks), joints 70 to 80 (no erosions), eye 65, airway 50. Airway disease causes about a third of deaths. McAdam: 3 of 6 (both ears, nose, airway, eye, inner ear, seronegative arthritis). Fewer count with a biopsy or an answer to steroid. Test breathing flow, CT in expiration, heart echo for the aortic root. Prednisone 40 to 60 mg for organ disease; colchicine 0.6 mg twice daily or dapsone 50 to 100 mg for mild ear or nose disease. In children it is rare and hits the airway: all 8 in a Shanghai airway series needed a tracheostomy.', ['rp', 'rpcrit', 'rpmsd', 'rpkids']),
    F('VEXAS', 'A man over 50 (98.6% are men, onset about 66) with fevers, ear or nose chondritis, painful skin lumps, lung shadows, arthritis and an anemia with large red cells. About 1 in 4,000 men over 50 carry it. Of people labeled relapsing polychondritis about 8 to 14% truly have VEXAS. Cause: a UBA1 change in blood stem cells, found by a gene test of blood, not inherited. Steroid works but fails below about 10 mg. Azacitidine gave a complete response in 25% and a partial one in 39% at 12 months; stem cell transplant is the only cure. TNF inhibitors seldom work.', ['vexas', 'vexas2', 'rp']),
    F('Tenosynovial giant cell tumor', 'One knee swells again and again for months or years. The fluid is brown or bloody, CRP normal, films often normal. MRI shows dark, iron-stained folds. It is driven by CSF1, does not spread, but wears the joint down. Surgery removes the local form; the diffuse form returns. Tablets that block the CSF1 receptor, for adults whom surgery would harm:\n- vimseltinib 30 mg twice a week, at least 72 hours apart: tumor response 40 against 0 of 100 at week 25\n- pimicotinib 50 mg once a day: 76 of 100 responded (approved 2026-11-10)\n- pexidartinib: liver injury, restricted program.\nA teenager with one chronic swollen knee and bloody fluid needs an MRI, not a third drainage.', ['vims', 'pimi'], { updated: 'Updated 2026' }),
    F('Amyloid, scurvy, coral beads', '- AL amyloid: large firm shoulders ("shoulder pads") with carpal tunnel on both sides. In 11 patients with myeloma the joints came first in all. Test serum and urine light chains. Transthyretin amyloid: carpal tunnel 1 to 12 years before the heart fails, torn biceps tendon, narrow spinal canal.\n- Scurvy: a child who eats only a few pale foods, often with autism, refuses to walk. Swollen gums, corkscrew hairs, anemia, raised CRP. Films show a dense line with a clear band at the growth plate. Vitamin C 200 to 500 mg a day brought relief within days to weeks in two reported children.\n- Multicentric reticulohistiocytosis: red-brown beads along the nail folds and destructive end-joint arthritis. Of 52 cases 21% had a cancer, 9% a telescoped hand.', ['alamy', 'attr', 'scurvy', 'mrh']),
  ],
  traps: [
    'Calling knuckles 2 and 3 osteoarthritis in a 45-year-old and never measuring iron.',
    'Starting prednisone in a child with bone pain and platelets of 170,000.',
    'Treating a warm Charcot foot as cellulitis and letting the person walk on it.',
    'Waiting for the film before giving factor to a boy with hemophilia and a tight knee.',
    'Stopping a working cancer drug for a mild, grade 1 arthritis.',
    'Giving antibiotics three times for a red ear without noticing that the lobe is spared.',
  ],
};
const mimQ: Question[] = [
  Q('rare-mimics', 1, 'A 46-year-old man of Irish descent has pain and bony swelling of the second and third knuckles of both hands. Films: hooked spurs, narrow spaces. RF negative. Which first test?', ['Serum ferritin alone', 'Transferrin saturation', 'Anti-CCP repeated twice', 'Liver biopsy', 'MRI of the hands'], 1, 'Hemochromatosis picks knuckles 2 and 3 and builds hooks. Transferrin saturation over 45% is the first step because ferritin also rises with inflammation, alcohol and fat in the liver. Biopsy comes late, if at all, now that the HFE test and MRI can measure iron.', ['iron', 'hook']),
  Q('rare-mimics', 2, 'A 6-year-old girl has knee and leg pain that wakes her for 5 weeks. The knee is slightly swollen. White cells 3,600, platelets 190,000, hemoglobin 9.8, ESR 70. The family asks for the steroid that helped a cousin. Best answer?', ['Prednisone for 2 weeks, then recheck', 'Naproxen and review in a month', 'No steroid; call oncology about a marrow', 'Inject the knee under sedation', 'ANA and RF before anything'], 2, 'Night pain, white cells under 4,000 and low-normal platelets with a high ESR are the three clues for leukemia, and 75% of such children show no blasts in the blood. Steroid could shrink the leukemia for weeks and blur the marrow and the later treatment. Naproxen loses a month.', ['leuk']),
  Q('rare-mimics', 3, 'A 61-year-old woman on pembrolizumab for melanoma has had 4 swollen joints for 3 weeks. She cannot dress or open doors without help. RF and anti-CCP are negative. Which plan fits?', ['Ibuprofen; continue pembrolizumab', 'Stop pembrolizumab for good today', 'Antibiotics until cultures are back', 'Hold, prednisone 0.5 to 1 mg/kg, rheumatology', 'Prednisone 5 mg and review in 3 months'], 3, 'She cannot care for herself: grade 3. The cancer drug is held and prednisone 0.5 to 1 mg/kg started, with a second drug if 2 weeks bring no change. Stopping for good is for grade 4. Ibuprofen alone is for grade 1. The arthritis often outlasts the cancer drug, so follow-up is part of the plan.', ['ici', 'asco']),
  Q('rare-mimics', 4, 'A 9-year-old boy has had a red, painful right ear three times. Antibiotics did nothing. The lobe is normal. Today his voice is hoarse and he makes a noise when he breathes in. What is most urgent?', ['Airway assessment today', 'Ear swab', 'Allergy testing for earrings and soap', 'A longer course of antibiotics', 'Hearing test next month'], 0, 'A red ear that spares the lobe is chondritis, and hoarseness with noisy breathing means the larynx or trachea is involved. Children with airway polychondritis often need a tracheostomy, so he goes to a children’s hospital with an airway team now. A swab treats an infection he does not have.', ['rp', 'rpkids']),
  Q('rare-mimics', 5, 'A 70-year-old man has fevers, a swollen nose bridge, painful red skin lumps, lung shadows and MCV 108 with hemoglobin 9. Prednisone helps only above 15 mg. Which test names the disease?', ['ANCA', 'Vitamin B12 level', 'UBA1 gene test on blood', 'HLA-B27', 'Nasal cartilage biopsy'], 2, 'An older man with chondritis, neutrophil skin lumps, lungs and large red cells fits VEXAS, proven by a UBA1 change in blood cells. ANCA vasculitis can damage the nose but does not enlarge red cells. B12 explains the MCV, not the rest. A biopsy would show chondritis and miss the cause.', ['vexas', 'vexas2']),
  Q('rare-mimics', 6, 'A 57-year-old woman with long type 2 diabetes has a red, warm, swollen left foot for 2 weeks. No wound, little pain, no fever. She cannot feel a monofilament. The film is normal, CRP 9 mg/L. What now?', ['Ten days of cephalexin', 'Knee-high fixed device today, MRI', 'Colchicine for gout', 'Zoledronic acid infusion', 'Return in 4 weeks for another film'], 1, 'A warm foot without feeling is an active Charcot foot until imaging says otherwise, and each step breaks more bone. Protection starts the same day; the MRI follows. CRP does not separate the causes. Without a wound, infection is unlikely. Bone drugs are advised against.', ['charcot']),
  Q('rare-mimics', 7, 'A 5-year-old boy with autism eats only crackers, plain pasta and milk. He has refused to walk for 10 days. Gums are purple, CRP is raised and the film shows a dense white line with a clear band at the ends of the femurs. What helps?', ['A hip ultrasound and then a needle', 'Methotrexate', 'IV antibiotics for 6 weeks', 'Child protection report for bone damage', 'Vitamin C by mouth, diet support'], 4, 'Few foods, purple gums and the white line at the growth plate are scurvy. Vitamin C brings fast relief, and a feeding team keeps it from returning. The raised CRP and refusal to walk lead many children to taps, antibiotics or marrow samples first. Nothing here suggests injury by others.', ['scurvy']),
];
const mimCards = C('rare-mimics', [
  ['Hemochromatosis: knuckles and first test', 'MCP 2 and 3 with hooks; transferrin saturation over 45%'],
  ['Prayer sign', 'Palms cannot be pressed flat together: stiff collagen in long diabetes'],
  ['Active Charcot foot: first treatment', 'Knee-high device that cannot be taken off, the same day'],
  ['Three blood and pain clues to leukemia in a child with joint pain', 'White cells under 4,000, platelets 150,000 to 250,000, night pain'],
  ['Hypertrophic osteoarthropathy', 'Clubbing, new bone along shafts, joint fluid: film the chest'],
  ['RS3PE', 'Sudden hand synovitis with pitting edema, RF negative, mean age 71; cancer in 16 of 100'],
  ['Checkpoint inhibitor arthritis, grade 3', 'Hold the drug, prednisone 0.5 to 1 mg/kg a day, rheumatology now'],
  ['Why the ear lobe is spared in polychondritis', 'It has no cartilage'],
  ['VEXAS', 'UBA1 change in blood stem cells; older man, chondritis, skin, lung, large red cells'],
  ['Brown or bloody fluid in one knee, again and again', 'Tenosynovial giant cell tumor: MRI'],
]);
const mimCases: CaseFile[] = [
  K('rare-mimics', 1, 'The mechanic’s handshake', 'Family medicine, Loxahatchee. A 47-year-old auto mechanic, divorced, two adult sons.', [
    step('He avoids shaking hands: it hurts "right here", and he points to two knuckles. He was told it is wear from work. What do you check by hand?', [['Knuckles 2 and 3, both hands', 'bony, tender', 'high'], ['Morning stiffness', '15 minutes'], ['End finger joints', 'normal']], [
      ['-Whether the end joints are knobby too', 'They are normal, and that is the point: wear starts there and at the thumb base.'],
      ['+Which knuckles exactly, and the skin color', 'Right. Knuckles 2 and 3 in both hands is a signature. His skin is tanned in places that see no sun.'],
      ['-Reflexes', 'No numbness or weakness is reported.'],
    ]),
    step('The film shows hooks on metacarpal heads 2 and 3 and a chalk line in the wrist. What do you order?', [['ALT', '78 U/L', 'high'], ['Glucose, fasting', '131 mg/dL', 'high']], [
      ['-Anti-CCP, RF and ANA, repeated twice over the next 6 months', 'The bone builds hooks; it is not eaten. Six months of iron would go by.'],
      ['-Uric acid and a low-purine diet', 'Gout makes punched-out holes, not hooks.'],
      ['+Transferrin saturation and ferritin', 'Right. Joints, liver and sugar in one man ask for iron.'],
      ['-Liver biopsy', 'Too early. Blood and a gene test come first.'],
    ]),
    step('Transferrin saturation 82%, ferritin 1,900 ng/mL. What proves the cause?', [['Transferrin saturation', '82%', 'high'], ['Ferritin', '1,900 ng/mL', 'high']], [
      ['+HFE gene test', 'Right: two copies of C282Y. With ferritin this high he also needs a check for liver scarring and a heart echo.'],
      ['-Bone marrow iron stain', 'It measures iron but names no cause.'],
      ['-Repeat ferritin after a month without alcohol', 'A saturation of 82% is not explained by alcohol alone.'],
    ]),
    step('How do you treat the iron?', [['Hemoglobin', '15.2 g/dL']], [
      ['-Iron-binding tablets for life', 'Kept for people who cannot give blood.'],
      ['-A diet without red meat and no other step', 'Diet cannot remove many grams of iron.'],
      ['+About 500 mL of blood a week to ferritin 50 to 150', 'Right. Later 3 to 4 times a year. No raw shellfish while iron is high, and little alcohol.'],
    ]),
    step('A year later ferritin is 90, ALT and sugar are better. The knuckles still hurt. He feels cheated. What do you say?', [['Ferritin', '90 ng/mL']], [
      ['-More bleeding will fix the joints', 'Ferritin is at goal. Going lower makes him anemic, not pain-free.'],
      ['+Liver and heart are safer; joints seldom heal', 'Right, and say so before treatment begins. Offer exercises, a pain plan and hand therapy.'],
      ['-The diagnosis must be wrong', 'The gene, iron and film agree. Joint damage simply stays.'],
    ]),
    step('What about his sons, 21 and 24, both well?', [], [
      ['-Test them if their hands begin to hurt', 'By then iron may have harmed liver and heart.'],
      ['-No testing: carriers never fall ill', 'They may carry two copies. Only a test tells.'],
      ['+Offer both iron tests and the HFE test', 'Right. First-degree relatives are tested as adults, while treatment prevents damage.'],
    ]),
  ], 'Two knuckles, hooks and a raised ALT: measure transferrin saturation. Treatment protects liver and heart, seldom the joints, and the family needs the test.', ['iron', 'hook']),
  K('rare-mimics', 2, 'Growing pains that kept a family awake', 'Emergency department, Royal Palm Beach, 9 PM. A 5-year-old boy; the family arrived from Honduras two years ago.', [
    step('He has cried with leg pain at night for a month. By day he limps. Two visits ended with "growing pains". Which detail breaks that label?', [['Temperature', '100.2 °F (37.9 °C)'], ['Left knee', 'slightly swollen', 'high'], ['Right hip', 'painful to turn', 'high']], [
      ['-Pain in the legs rather than the arms', 'Growing pains are in the legs too.'],
      ['+Limp by day and a swollen joint', 'Right. Growing pains leave a child normal by day and never swell a joint.'],
      ['-That he is 5 years old and wakes at night', 'This is the usual age and hour for growing pains.'],
    ]),
    step('Blood is back. Which number worries you most beside the anemia?', [['White cells', '3,800', 'low'], ['Platelets', '168,000'], ['Hemoglobin', '8.9 g/dL', 'low'], ['ESR', '82 mm/h', 'high'], ['Blasts', 'none seen']], [
      ['-The absence of blasts is reassuring', 'In one study 75 of 100 children with leukemia and joint pain had none in the first count.'],
      ['-The ESR, which proves arthritis', 'It rises in both.'],
      ['+Platelets "normal" with an ESR of 82', 'Right. Real inflammation drives platelets up. Low-normal here means the marrow is failing.'],
    ]),
    step('The evening doctor suggests prednisolone "to get him through the weekend". Your answer?', [['LDH', '1,240 U/L', 'high']], [
      ['+No steroid; oncology and smear tonight', 'Right. White cells under 4,000, low-normal platelets and night pain together had 100% sensitivity for leukemia.'],
      ['-One dose only is harmless', 'Even a short course can clear blasts for a time and change the risk group.'],
      ['-Ibuprofen and a rheumatology visit in 6 weeks', 'Six weeks of failing marrow risks bleeding and infection.'],
    ]),
    step('The marrow shows acute lymphoblastic leukemia. The mother asks whether the earlier doctors harmed him.', [], [
      ['-Say that leukemia is always easy to see and was clearly missed', 'Not true and not kind. It is easy to miss early.'],
      ['-Avoid the question', 'She will carry it for years.'],
      ['+Explain plainly, name the clues, offer an interpreter', 'Right. Most children with this leukemia are cured today; say what happens next, in Spanish, with time for questions.'],
    ]),
    step('Two years later treatment is done. He limps again, pain in the groin. What is likely?', [['Hip movement', 'inward turn limited', 'low'], ['Blood count', 'normal']], [
      ['-Juvenile arthritis as a second disease', 'Possible, but not the first thought after months of steroid.'],
      ['+Dead bone at the hip; MRI', 'Right. High-dose steroid in leukemia treatment harms the hip head. A relapse is the other thing to exclude with the same MRI and count.'],
      ['-Growing pains', 'A lost range of movement rules them out.'],
    ]),
  ], 'Night pain, day limp, white cells under 4,000 and platelets that should be high but are not: no steroid, and a marrow before the label of arthritis.', ['leuk']),
];

// 3. emergencies
const emg: Topic = {
  id: 'rheum-emergencies', name: 'Tonight: the rheumatology emergencies', short: 'Emergencies', pillar: 'drugs', hue: 0, icon: 'Zap',
  oneLiner: 'Few rheumatic problems cannot wait until morning. Know them by organ, know the hour, know the first call.',
  bigIdeas: [
    'Sort by organ and hour: sight, breath, cord, kidney, heart, clotting, infection. Joints alone seldom belong to tonight, except one hot joint.',
    'A normal temperature or CRP does not clear a person on steroid, tocilizumab or a JAK inhibitor.',
    'Treat threatened sight before the biopsy and a suspected adrenal crisis before the blood result.',
    'In myositis the oxygen reading is the last to fall. Measure vital capacity and listen to the swallow.',
    'Ferritin up while platelets, fibrinogen and ESR come down: macrophage activation until shown otherwise.',
    'One good call names the organ, the speed, the drugs and the last steroid dose.',
  ],
  tools: ['rheum-triage', 'first-hour', 'hemoptysis-anemia', 'fever-suppressed'],
  facts: [
    F('The words', '- Diffuse alveolar hemorrhage: blood from small vessels fills the air sacs in many lung areas.\n- Scleroderma renal crisis: sudden kidney failure, usually with a steep rise in blood pressure, in systemic sclerosis.\n- Rapidly progressive glomerulonephritis: kidney function falls over days to weeks with crescents on biopsy.\n- Macrophage activation syndrome (MAS): runaway inflammation that eats blood cells; the rheumatic form of HLH.\n- Catastrophic antiphospholipid syndrome: clots in small vessels of 3 or more organs in under a week.\n- Myelopathy: damage of the spinal cord.\n- Vital capacity: the largest breath out after the largest breath in.\n- Adrenal crisis: collapse for want of cortisol.', ['dah', 'src', 'hlh', 'capsrev', 'fvc', 'crisis']),
    F('Organ and hour', '- Minutes: collapse, stridor, heavy lung bleeding, seizure, adrenal crisis, shock.\n- Within the hour: sudden loss of sight, fever with neutrophils under 500, new weak legs with urine retention, one hot joint with fever, board-hard belly.\n- Today: double vision after 50 with headache, deep eye pain, creatinine up with blood in urine, new high blood pressure in systemic sclerosis, choking in myositis, MAS, an infant with fever for 7 days.\n- This week: new swollen joints, new purpura without other signs, GCA already on steroid.\nWhen two hours fit, choose the earlier one.', ['gcaeular', 'fnadult', 'myel', 'hlh', 'kd']),
    F('Sight', '- Giant cell arteritis: of 282 patients 17 of 100 lost sight for good, and about 30 of 100 had brief warnings first. Prednisone 40 to 60 mg at once; with threatened or lost sight methylprednisolone 500 to 1,000 mg by vein for 3 days or more. Biopsy or ultrasound follows within days ([[giant-cell-arteritis]]).\n- Scleritis: boring pain that wakes the person, violet eye, tender globe. White or see-through patches mean necrosis: 80 of 100 have a linked disease and 90 of 100 eye complications. Eye doctor today. In rheumatoid arthritis it signals vasculitis: in an old trial 9 of 17 died within 10 years without strong immune treatment, 1 of 17 with it.', ['gcasight', 'gcaacr', 'gcaeular', 'scler', 'sclerra', 'sclerwiki'], { varies: true }),
    F('Lung bleeding', 'Falling hemoglobin, new shadows on both sides and breathlessness. Up to a third cough no blood. DLCO rises in the first 48 hours because free hemoglobin takes up the gas; few people are well enough to blow. Proof: lavage that gets bloodier with each sample. Causes: ANCA vasculitis first, then lupus, anti-GBM disease, antiphospholipid syndrome, and mitral stenosis, blood thinners, infection.\nSend at once: CBC, type and screen, creatinine, urine with microscopy, clotting, ANCA, anti-GBM, ANA, C3 and C4, cultures. Methylprednisolone 500 to 1,000 mg a day, then rituximab or cyclophosphamide. Plasma exchange for anti-GBM disease; in ANCA disease it is considered when oxygen is low. In lupus about half died in older series.', ['dah', 'dahmsd', 'dahsle', 'kdigo']),
    F('Kidney: crescents or crisis', '- Crescents (ANCA, lupus, anti-GBM): blood and protein in urine, red cell casts, creatinine doubling in days to weeks. Nephrology today, biopsy within days, steroid should not wait for it ([[anca-vasculitis]], [[lupus-nephritis]]).\n- Scleroderma renal crisis: 4 to 6 of 100 people with systemic sclerosis, mostly early diffuse skin disease and RNA polymerase III antibody. Blood pressure is over 150/90 in 90 of 100 and normal in 10. Headache, blurred sight, rising creatinine, little in the urine, sometimes broken red cells and low platelets. Prednisone 15 mg or more raises the risk about fourfold. An ACE inhibitor is started at once in hospital: 1-year survival was 76% with it and 15% without.', ['kdigo', 'src']),
    F('Neck and cord', '- Slipped neck in long rheumatoid arthritis: pain at the back of the head, tingling hands, clumsy fingers, electric shocks on bending. On bending films a front gap over 5 mm is unstable; a back space of 14 mm or less threatens the cord, and under 10 mm recovery was nil after paralysis. Keep the neck still, MRI, spine surgeon. Warn the anesthetist before any operation.\n- Lupus myelitis: weak legs, a sensory level and a bladder that will not empty within 6 to 72 hours. MRI of the whole spine and spinal fluid now, infection treated in parallel, methylprednisolone 1 g a day, aquaporin-4 and antiphospholipid antibodies. In a small series none of five recovered fully.', ['boden', 'neck', 'myel']),
    F('Infection in the suppressed', '- One hot joint: needle before antibiotic, unless the person is in shock. Fever is missing in about 4 of 10 ([[hot-joint]]).\n- Fever with low neutrophils: 101 °F (38.3 °C) once or 100.4 °F (38.0 °C) for an hour with neutrophils under 500 or falling: antibiotic within 60 minutes.\n- On tocilizumab or sarilumab fever and CRP can stay low. On steroid pain and fever shrink. Go by pulse, breathing, blood pressure, mental state.\n- Dry cough and low oxygen on walking after weeks of steroid: think Pneumocystis. Prophylaxis is considered from prednisone 15 to 30 mg a day for more than 2 to 4 weeks.\nHold biologic, JAK inhibitor and methotrexate during serious infection. Never stop steroid at once.', ['septic', 'fnkid', 'fnadult', 'toci', 'pjp'], { varies: true }),
    F('Macrophage activation', 'Mostly in [[still-disease]], also lupus and Kawasaki disease. Fever that no longer spikes but stays, a sick child, large liver, bruises, confusion. Ferritin climbs into the thousands; platelets, white cells, hemoglobin, fibrinogen fall; AST and triglycerides rise; ESR drops because fibrinogen is used up. Rule in Still disease: fever, ferritin over 684 ng/mL and 2 of platelets 181 or less, AST over 48, triglycerides over 156, fibrinogen 360 or less. Repeat daily. Look for infection (EBV) and lymphoma.\nTreat on suspicion: methylprednisolone 10 to 30 mg/kg a day (maximum 1 g) for 1 to 3 days or prednisone 1 to 2 mg/kg a day, with anakinra 5 to 10 mg/kg a day or IVIG. In 362 patients 8% died and a third needed intensive care.', ['hlh', 'mas16', 'mas362']),
    F('Catastrophic clotting', 'Kidney, lung, brain, heart and skin fail within days. An infection, surgery or a stopped blood thinner set it off in about 60 of 100. Tests: platelets, smear for broken cells, creatinine, troponin, lupus anticoagulant before heparin if it costs no time. Heparin, high-dose steroid and plasma exchange or IVIG together, plus treatment of the trigger. In 471 episodes 29 of 100 died with all three, 41 with other mixes, 75 with none. Do not let low platelets alone stop the heparin talk: ask hematology ([[antiphospholipid]]).', ['caps', 'capsrev']),
    F('Myositis: swallow and breath', 'Trouble swallowing comes in 36 of 100 and can be silent. Choking, a wet voice, a weak cough or a neck that cannot lift from the pillow need a bed tonight. Nothing by mouth until a swallow test.\nMeasure vital capacity sitting and lying, every 4 to 6 hours while it changes. Limits borrowed from Guillain-Barré syndrome: under 20 mL/kg, inspiratory pressure weaker than 30 cm H2O, expiratory under 40, or a fall of more than 30%. Any one of them: intensive care team now. Oxygen saturation and even the blood gas look fine until late. Fast lung scarring with anti-MDA5 antibody is the other way breath fails ([[myositis]]).', ['swallow', 'fvc']),
    F('Adrenal crisis', 'Who: more than about 4 to 6 mg prednisone a day for 3 to 4 weeks or longer, now or recently, also after many joint injections. What: vomiting, belly pain, dizziness, low blood pressure, low sodium, low sugar, sleepiness, often with an infection.\nDo not wait for a cortisol result.\n- Adult: hydrocortisone 100 mg by vein or muscle at once, then 200 mg over 24 hours; 1 L of saline in the first hour.\n- Child: 50 to 100 mg/m2 at once (about 25 mg for an infant, 50 mg at school age, 100 mg for a teen), then the same over 24 hours; saline 20 mL/kg, repeat if needed. Check sugar.\nPrevent it: a steroid card, more steroid on sick days, an injection when tablets will not stay down.', ['gcai', 'crisis']),
    F('The belly', '- Perforation: on tocilizumab about 0.26 per 100 people a year, mostly from diverticulitis, and mostly with an NSAID, steroid or methotrexate as well. JAK inhibitors carry the same warning. Pain may be mild and CRP flat. CT the same day for new belly pain.\n- Ischemia: pain far beyond the findings, bloody stool: [[polyarteritis]], lupus vasculitis of the gut, antiphospholipid clots. CT with contrast in the artery phase and a surgeon.\n- IgA vasculitis in children: cramping with currant-jelly stool means intussusception until an ultrasound says no ([[iga-vasculitis]]).', ['toci']),
    F('Newborn and infant', '- Neonatal lupus: a slow, regular fetal or newborn pulse in a mother with anti-Ro antibody, often a mother who feels well. About 2 of 100 first pregnancies with the antibody, 13 to 18 of 100 after an affected child. ECG now, children’s heart center today. Complete block does not reverse. Hydroxychloroquine in pregnancy is advised to lower the risk.\n- Kawasaki disease in an infant: fever for 7 days without a cause needs CRP and ESR, even with no rash. CRP of 3 mg/dL or more or ESR of 40 or more: more blood tests and an echo ([[kawasaki]]).\n- A baby who will not move an arm or leg: septic joint or bone until imaged.', ['repro', 'kd']),
  ],
  traps: [
    'Waiting for the temporal artery biopsy before the first steroid dose.',
    'Ruling out lung bleeding because nobody coughed blood.',
    'Calling a falling ESR good news in a feverish child with Still disease.',
    'Trusting 97% oxygen in a person with myositis who cannot lift the head.',
    'Trusting a normal CRP in a person on tocilizumab with belly pain.',
    'Stopping prednisone in a septic patient "because it suppresses".',
  ],
};
const emgQ: Question[] = [
  Q('rheum-emergencies', 1, 'A 74-year-old woman has had a new headache for 3 weeks and pain in the jaw when chewing. This morning the right eye went dark for 10 minutes. It is Friday, 6 PM; the biopsy list runs on Tuesday. What now?', ['Aspirin and an eye visit on Monday', 'Steroid tonight, biopsy on Tuesday', 'MRI of the head, then decide about steroid', 'Biopsy first, then steroid'], 1, 'A passing loss of sight in giant cell arteritis can become permanent within hours to days. Steroid starts tonight, by vein where possible because sight is threatened. The artery keeps its changes for days to weeks, so the biopsy on Tuesday still helps. Waiting risks both eyes.', ['gcaacr', 'gcaeular', 'gcasight']),
  Q('rheum-emergencies', 2, 'A 16-year-old girl with lupus is breathless for a day. No blood in the sputum. Hemoglobin fell from 10.8 to 7.4 g/dL in two days; the film shows shadows on both sides; urine has red cell casts. What explains it all?', ['Pneumonia with iron deficiency', 'Diffuse alveolar hemorrhage', 'Shrinking lung', 'Hemolysis from a new drug'], 1, 'Falling hemoglobin with new shadows on both sides is lung bleeding, and up to a third of people cough no blood. Casts point to the same small-vessel disease in the kidney. Hemolysis would not fill the lungs. Pneumonia is treated in parallel until cultures are back, but does not drop hemoglobin by 3 grams.', ['dah', 'dahsle']),
  Q('rheum-emergencies', 3, 'A 9-year-old boy with Still disease has had constant fever for 4 days. ESR fell from 96 to 14, platelets from 520,000 to 160,000, ferritin 11,400 ng/mL, AST 210. He looks ill. Which reading is right?', ['The falling ESR shows recovery', 'A virus; stop all drugs and watch', 'Macrophage activation; treat today', 'Side effect of an NSAID'], 2, 'Ferritin soars while platelets and fibrinogen are used up; the ESR falls with the fibrinogen. He meets the 2016 rule (ferritin over 684, platelets under 181,000, AST over 48). High-dose steroid with anakinra starts on suspicion, with a search for infection. Calling the ESR good news is the classic fatal error.', ['mas16', 'hlh']),
  Q('rheum-emergencies', 4, 'A 52-year-old woman with early diffuse systemic sclerosis takes prednisone 20 mg for her joints. She has headache and blurred sight. Blood pressure 178/104 (last month 118/70), creatinine 2.3 mg/dL. What must start in hospital today?', ['High-dose methylprednisolone', 'Plasma exchange and cyclophosphamide, as for ANCA disease', 'A beta blocker and a visit in 2 weeks', 'An ACE inhibitor'], 3, 'This is scleroderma renal crisis. An ACE inhibitor at once changed 1-year survival from 15% to 76%. Steroid is a trigger, not a treatment: 15 mg or more raises the risk about fourfold. Plasma exchange is for other kidney diseases. Waiting 2 weeks means dialysis.', ['src']),
  Q('rheum-emergencies', 5, 'A 45-year-old man with dermatomyositis, 70 kg, chokes on water and cannot lift his head. Oxygen saturation is 97%. Vital capacity is 1.2 L (17 mL/kg), last week 2.3 L. What is the right place for him tonight?', ['Home with a soft diet', 'A general ward with oxygen checks every 8 hours', 'Intensive care, nothing by mouth', 'Clinic tomorrow for a muscle biopsy'], 2, 'He is under 20 mL/kg and has lost almost half of his breath in a week; weak swallow and neck add danger. Oxygen stays normal until the muscles give out, so an oxygen check is false comfort. Nothing by mouth until the swallow is tested, because food can slip into the lungs without a cough.', ['fvc', 'swallow']),
  Q('rheum-emergencies', 6, 'A 5-month-old girl has had fever of 102 °F for 8 days. No rash, eyes slightly red for a day. Urine is clean, blood culture negative. CRP 9 mg/dL, platelets 610,000, albumin 2.8 g/dL. What is the next step?', ['Echocardiogram and Kawasaki treatment plan today', 'A third oral antibiotic', 'Discharge with fever medicine', 'A lumbar puncture and discharge if clear', 'ANA and ferritin in 2 weeks'], 0, 'An infant with unexplained fever for 7 days or more needs the Kawasaki work-up even when signs are missing. Her CRP, platelets and albumin count toward the incomplete form. Infants have the highest risk of coronary aneurysm, and treatment works best within 10 days. More antibiotics lose those days.', ['kd']),
  Q('rheum-emergencies', 7, 'A 58-year-old man has taken prednisone 10 mg for 2 years. After two days of vomiting he is drowsy, blood pressure 82/50, sodium 126, glucose 58. What comes first?', ['Cortisol level, then wait for the result', 'Two tablets of prednisone with water', 'Hydrocortisone 100 mg IV, saline, sugar', 'Broad antibiotics and nothing else'], 2, 'His adrenals cannot answer stress after years of prednisone, and the tablets came back up. Hydrocortisone 100 mg and fast saline treat the crisis now; the glucose needs correcting too. A cortisol sample may be drawn but must not delay the dose. Antibiotics may be needed, but alone they leave the cause.', ['crisis', 'gcai']),
];
const emgCards = C('rheum-emergencies', [
  ['GCA with threatened sight', 'Methylprednisolone 500 to 1,000 mg IV for 3 days or more, today; biopsy later'],
  ['Lung bleeding without coughed blood', 'Up to a third. Falling hemoglobin plus new shadows on both sides'],
  ['Lavage in alveolar hemorrhage', 'Each sample is bloodier than the one before'],
  ['Scleroderma renal crisis: first drug', 'ACE inhibitor, at once, in hospital'],
  ['Blood pressure in renal crisis', 'Over 150/90 in 90 of 100; normal in 10'],
  ['Four limits for breathing muscles', 'Vital capacity under 20 mL/kg, inspiratory under 30, expiratory under 40 cm H2O, or a 30% fall'],
  ['MAS: what rises, what falls', 'Ferritin, AST, triglycerides rise; platelets, fibrinogen, ESR fall'],
  ['Adrenal crisis, adult and child', 'Adult hydrocortisone 100 mg; child 50 to 100 mg/m2; fast saline; do not wait for tests'],
  ['Catastrophic antiphospholipid syndrome: three treatments together', 'Heparin, high-dose steroid, plasma exchange or IVIG'],
  ['Fever with neutrophils under 500', 'Antibiotic within 60 minutes'],
]);
const emgCases: CaseFile[] = [
  K('rheum-emergencies', 1, 'The fever that stopped spiking', 'Emergency department, West Palm Beach, 2 AM. A 7-year-old girl with Still disease for 3 months; her father works nights and her grandmother brought her.', [
    step('Her daily fever spikes have turned into constant fever for 3 days. She is sleepy and has new bruises. What worries you most?', [['Temperature', '103.3 °F (39.6 °C)', 'high'], ['Pulse', '148', 'high'], ['Liver edge', '4 cm below the ribs', 'high']], [
      ['-That her joints are less swollen than last month', 'Quiet joints do not comfort here. The storm has moved to blood and liver.'],
      ['+Constant fever, bruises and a large liver', 'Right. This trio in Still disease is macrophage activation until blood tests say no.'],
      ['-The late hour', 'She came at the right time.'],
    ]),
    step('First blood tests are back. Her ESR was 102 two weeks ago.', [['ESR', '18 mm/h'], ['Platelets', '142,000', 'low'], ['Hemoglobin', '8.1 g/dL', 'low'], ['AST', '310 U/L', 'high'], ['CRP', '11 mg/dL', 'high']], [
      ['+Add ferritin, fibrinogen, triglycerides, clotting', 'Right. The ESR fell because fibrinogen is being used up. These tests show the storm.'],
      ['-The ESR is nearly normal: send her home with ibuprofen', 'The most dangerous reading of this table.'],
      ['-Wait for a bone marrow before any other test or step', 'Marrow shows blood-eating cells in only about 60 of 100, and it costs hours.'],
    ]),
    step('Ferritin is 18,600 ng/mL, fibrinogen 120 mg/dL, triglycerides 340 mg/dL. Cultures are drawn. What do you start?', [['Ferritin', '18,600 ng/mL', 'high'], ['Fibrinogen', '120 mg/dL', 'low'], ['Triglycerides', '340 mg/dL', 'high']], [
      ['-Antibiotics alone until cultures return in 48 hours', 'They belong in the plan, but two days without immune treatment can kill.'],
      ['-Methotrexate by mouth', 'It acts in weeks.'],
      ['+Methylprednisolone, anakinra, antibiotic cover', 'Right. Up to 30 mg/kg of methylprednisolone (maximum 1 g) a day for 1 to 3 days, with anakinra. Cover infection in parallel.'],
      ['-A blood transfusion and a repeat count next week', 'The cells would be eaten too.'],
    ]),
    step('Who else should hear about her tonight?', [], [
      ['-Nobody until the morning round', 'A third of such children need intensive care.'],
      ['+Intensive care, rheumatology, hematology', 'Right. Ask for EBV, a smear for blasts, and check clotting and mental state every few hours.'],
      ['-Only the orthopedic team', 'The joints are not the problem.'],
    ]),
    step('Day 3: fever gone, ferritin 6,100, platelets 168,000. Day 10: ferritin 420. What keeps her safe over the next year?', [['Ferritin', '420 ng/mL', 'high'], ['Platelets', '310,000']], [
      ['-Stop all drugs, since the episode is over', 'The disease behind it is still there, and the storm can return.'],
      ['-Keep high-dose steroid for a year to be sure', 'This trades one danger for poor growth, weak bones and infection.'],
      ['+Interleukin-1 blocker, steroid down, a fever plan', 'Right. The family gets a written plan: constant fever, bruises or sleepiness means blood tests the same day, ferritin and platelets included.'],
    ]),
  ], 'In Still disease a falling ESR and platelets with a rising ferritin are an alarm. Steroid and anakinra start on suspicion, the same night.', ['hlh', 'mas16', 'mas362']),
  K('rheum-emergencies', 2, 'Only a little belly ache', 'Urgent care, Lantana, Saturday. A 66-year-old retired postal worker with rheumatoid arthritis, lives alone.', [
    step('He has had a dull ache in the left lower belly for 2 days. "Nothing much." He takes tocilizumab weekly, prednisone 7.5 mg and naproxen. What do you think of first?', [['Temperature', '98.8 °F (37.1 °C)'], ['Pulse', '108', 'high'], ['Blood pressure', '104/62', 'low'], ['CRP', '0.3 mg/dL']], [
      ['-A muscle strain, because fever and CRP are normal', 'His drugs switch off both signals. They cannot clear him.'],
      ['+Diverticulitis, possibly perforated', 'Right. Tocilizumab, steroid and an NSAID are the three that come together in most reported cases. The pulse tells the truth.'],
      ['-A flare of rheumatoid arthritis in the gut wall', 'Rheumatoid arthritis does not do this.'],
      ['-Constipation from naproxen', 'An easy label that would send him home with a hole in the bowel.'],
    ]),
    step('The belly is soft with mild tenderness on the left. Which test, and when?', [['White cells', '9,800'], ['Lactate', '2.9 mmol/L', 'high']], [
      ['-Colonoscopy next week', 'Blowing gas into an inflamed bowel can complete the tear.'],
      ['-Repeat CRP tomorrow', 'It will be normal again, and say nothing.'],
      ['+CT of the belly now', 'Right. Steroid softens the belly wall reflex too. Only the picture decides.'],
    ]),
    step('CT: inflamed sigmoid with free air and a small abscess. His pressure is now 88/50 despite a liter of saline.', [['Blood pressure', '88/50', 'low'], ['Sodium', '129', 'low'], ['Last prednisone', 'yesterday morning']], [
      ['+Hydrocortisone 100 mg, antibiotic, surgeon', 'Right. He has sepsis and adrenals that sleep after years of prednisone. He needs all three within the hour.'],
      ['-Stop all steroid because of the infection', 'Without cortisol he may not survive the operation.'],
      ['-Wait for a cortisol level before giving anything', 'The result takes hours. Treatment does no harm.'],
    ]),
    step('He recovers after surgery. What happens with his drugs while the wound heals?', [], [
      ['-Restart tocilizumab on day 2 to prevent a flare', 'It slows defense and hides a new infection.'],
      ['+Hold tocilizumab, keep a covering steroid dose', 'Right. Steroid goes back to his usual dose by steps. Methotrexate and biologics wait until infection and wound are settled.'],
      ['-Stop prednisone for good on the day of discharge', 'Another crisis would follow.'],
    ]),
    step('Six weeks later his joints flare. What now?', [['Colostomy', 'healed'], ['Swollen joints', '9', 'high']], [
      ['-Tocilizumab again with naproxen for the pain', 'The same three risks once more.'],
      ['-No treatment for arthritis ever again', 'Active disease brings its own harm, and there are other ways.'],
      ['+Another drug class, no NSAID, steroid down', 'Right. Interleukin-6 blockers and JAK inhibitors carry the perforation warning. Choose another group with rheumatology, and give him a steroid card.'],
    ]),
  ], 'On tocilizumab and steroid, a mild belly ache with a fast pulse is a CT today. And anyone long on prednisone who collapses gets hydrocortisone first.', ['toci', 'crisis', 'gcai']),
];

const notConfirmed: string[] = [
  'The Löfgren cohort, the ACE study, PREDMETH, MITIGATE and the Blau cohort were read as abstracts.',
  'Treatment steps for Blau syndrome (methotrexate, then a TNF inhibitor) rest on case series; no dose was confirmed here, so none is given.',
  'Results of obexelimab come from a company report. The FDA decision is due on 2027-05-27.',
  'Joint steps for IgG4 disease follow reviews; no society treatment guideline was opened.',
  'The ASCO guideline on checkpoint inhibitor side effects was read as an abstract; doses by grade come from a review that quotes it.',
  'Pimicotinib was read in a news report on the approval, not in the label. The pexidartinib restriction is stated from general knowledge.',
  'Ruxolitinib is used in VEXAS, but its response figures could not be traced to one trial, so none are shown.',
  'The cure rate of childhood leukemia and steroid damage to the hip after its treatment are stated from general knowledge in one case.',
  'The thyroid study was read as an abstract; its overactive group is subclinical disease.',
  'The breathing limits (20 mL/kg, 30 and 40 cm H2O, a 30% fall) come from Guillain-Barré syndrome. No study has set them for myositis.',
  'Survival figures for scleroderma renal crisis, lupus lung bleeding and necrotizing scleritis come from old or small series.',
  'The time classes in the triage tool (now, today, this week) are our teaching scheme built from the cited sources, not a validated score.',
  'The fever rule for people on immune drugs with normal neutrophils has no single guideline; the cut-offs cited are for low neutrophils.',
  'In the fever tool, how much each drug hides fever is a model (only tocilizumab carries a label statement), and the 72-hour limit for shingles treatment and the germ lists are general knowledge.',
];

export const DOMAIN: Domain = {
  sources,
  topics: [sar, mim, emg],
  questions: [...sarQ, ...mimQ, ...emgQ],
  flashcards: [...sarCards, ...mimCards, ...emgCards],
  cases: [...sarCases, ...mimCases, ...emgCases],
  notConfirmed,
};
