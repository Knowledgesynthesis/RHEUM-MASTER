import type { CaseFile, CaseStep, Domain, Fact, Flashcard, Question, Source, Topic } from '../types';

// Tests and pictures: inflammation markers, autoantibodies, imaging of joints.
const S = (id: string, label: string, year: number, url: string, note?: string): Source => ({ id: `lt-${id}`, label, year, url, ...(note ? { note } : {}) });
const F = (title: string, body: string, src: string[], extra: Pick<Fact, 'varies' | 'updated'> = {}): Fact => ({ title, body, src: src.map((s) => `lt-${s}`), ...extra });
const Q = (topic: string, n: number, stem: string, choices: string[], answer: number, why: string, src: string[]): Question => ({ id: `${topic}-${n}`, topic, stem, choices, answer, why, src: src.map((s) => `lt-${s}`) });
const C = (topic: string, cards: [string, string][]): Flashcard[] => cards.map(([front, back], i) => ({ id: `fc-${topic}-${i + 1}`, topic, front, back }));
type D = [string, string, ('high' | 'low')?];
/** A case step. The first letter of a choice marks it: "+" correct, "-" not. */
const step = (prompt: string, rows: D[], choices: [string, string][]): CaseStep => ({
  prompt, ...(rows.length ? { data: rows.map(([label, value, flag]) => ({ label, value, ...(flag ? { flag } : {}) })) } : {}),
  choices: choices.map(([t, feedback]) => ({ text: t.slice(1), feedback, ...(t[0] === '+' ? { correct: true } : {}) })),
});
const K = (topic: string, n: number, title: string, setting: string, steps: CaseStep[], takeaway: string, src: string[]): CaseFile => ({ id: `case-${topic}-${n}`, topic, title, setting, steps, takeaway, src: src.map((s) => `lt-${s}`) });

const sources: Source[] = [
  S('half', 'Vigushin DM, Pepys MB, Hawkins PN. Metabolic and scintigraphic studies of radioiodinated human C-reactive protein. J Clin Invest 1993', 1993, 'https://pubmed.ncbi.nlm.nih.gov/8473487/', 'abstract only'),
  S('crpkid', 'McWilliam S, Riordan A. How to use: C-reactive protein. Arch Dis Child Educ Pract Ed 2010', 2010, 'https://ep.bmj.com/content/95/2/55.full'),
  S('esrcrp', 'Harrison M. Erythrocyte sedimentation rate and C-reactive protein. Aust Prescr 2015', 2015, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4653962', 'review'),
  S('afp', 'Rheumatologic tests: a primer for family physicians. Am Fam Physician 2018', 2018, 'https://www.aafp.org/pubs/afp/issues/2018/0801/p164.html', 'review; also the source of the age formula (Miller 1983, not opened)'),
  S('esr99', 'Brigden ML. Clinical utility of the erythrocyte sedimentation rate. Am Fam Physician 1999', 1999, 'https://www.aafp.org/afp/1999/1001/p1443.html', 'review'),
  S('esrkid', 'Erythrocyte sedimentation rate. StatPearls', 2023, 'https://www.ncbi.nlm.nih.gov/books/NBK557485', 'review'),
  S('disc', 'Feldman M and others. C-reactive protein and erythrocyte sedimentation rate discordance: frequency and causes in adults. Transl Res 2013', 2013, 'https://www.orthobullets.com/evidence/22921838', 'abstract only'),
  S('esr100', 'Daniels LM and others. Extremely elevated erythrocyte sedimentation rates: associations with diagnoses. Mayo Clin Proc 2017', 2017, 'https://www.pubmed.gov/29101933/', 'abstract only'),
  S('cardia', 'Ishii S and others. Gender, obesity and repeated elevation of C-reactive protein: data from the CARDIA cohort. PLoS One 2012', 2012, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3340402'),
  S('mas', 'Macrophage activation syndrome, with the 2016 classification criteria. MSD Manual Professional', 2025, 'https://www.msdmanuals.com/professional/pediatrics/rheumatologic-disorders-in-children/macrophage-activation-syndrome', 'summary of the 2016 criteria'),
  S('ferresr', 'Eloseily EM and others. Ferritin to erythrocyte sedimentation rate ratio for macrophage activation syndrome. ACR Open Rheumatol 2019', 2019, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6857981'),
  S('hlh', 'Allen CE and others. Highly elevated ferritin levels and the diagnosis of hemophagocytic lymphohistiocytosis. Pediatr Blood Cancer 2008', 2008, 'https://researchexperts.utmb.edu/en/publications/highly-elevated-ferritin-levels-and-the-diagnosis-of-hemophagocyt/', 'abstract only; 10 cases'),
  S('ferr', 'Fauter M and others. Extreme hyperferritinemia: causes and prognosis. J Clin Med 2022', 2022, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9505036'),
  S('anemia', 'Weiss G, Ganz T, Goodnough LT. Anemia of inflammation. Blood 2019', 2019, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6536698/'),
  S('toci', 'The effect of tocilizumab on inflammatory markers in patients hospitalized with serious infections. Life 2021', 2021, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8003879/', '9 patients and 28 published cases'),
  S('lupcrp', 'ESR to CRP ratio in distinguishing lupus flare from infection: 53 hospital stays', 2018, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5938146'),
  S('hip', 'Septic arthritis of the hip in children: predictors in 96 hips. J Child Orthop 2022', 2022, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9254023'),
  S('tan', 'Tan EM and others. Range of antinuclear antibodies in “healthy” individuals. Arthritis Rheum 1997', 1997, 'https://scilit.com/publications/4f8b8c2ba262d4bfe9f018adb04b4555', 'abstract only'),
  S('leuchten', 'Leuchten N and others. Performance of antinuclear antibodies for classifying systemic lupus erythematosus: meta-regression. Arthritis Care Res 2018', 2018, 'https://ohsu.elsevierpure.com/en/publications/performance-of-antinuclear-antibodies-for-classifying-systemic-lu/', 'abstract only'),
  S('nhanes', 'Dinse GE and others. Increasing prevalence of antinuclear antibodies in the United States. Arthritis Rheumatol 2020', 2020, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7255943/table/T2'),
  S('icap', 'Damoiseaux J and others. Clinical relevance of HEp-2 indirect immunofluorescent patterns: the ICAP perspective. Ann Rheum Dis 2019', 2019, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6585284'),
  S('cwacr', 'Choosing Wisely, American College of Rheumatology: autoantibody panels. Collected by Am Fam Physician', 2013, 'https://aafp.org/pubs/afp/collections/choosing-wisely/151.html'),
  S('cwaap', 'Choosing Wisely, American Academy of Pediatrics Section on Rheumatology: five things to question', 2019, 'https://downloads.aap.org/AAP/PDF/Choosing%20Wisely/CWRheumatology.pdf'),
  S('mcghee', 'McGhee JL and others. Clinical utility of antinuclear antibody tests in children. BMC Pediatr 2004', 2004, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC476739'),
  S('malleson', 'Malleson PN and others. The antinuclear antibody test in children: when to use it and what to do with a positive titer. Pediatr Rheumatol 2010', 2010, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2987328', 'review'),
  S('dsdna', 'Zigon P and others. Comparison of methods for anti-dsDNA antibodies in 889 sera. Croat Med J 2011', 2011, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3243317/'),
  S('crit19', 'Aringer M and others. 2019 EULAR/ACR classification criteria for systemic lupus erythematosus. Arthritis Rheumatol 2019', 2019, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6827566/'),
  S('new393', 'Autoantibodies in 393 people with newly diagnosed lupus. Clin Rheumatol 2023', 2023, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10267001'),
  S('dils', 'Drug-induced lupus erythematosus. StatPearls', 2024, 'https://www.ncbi.nlm.nih.gov/books/NBK441889/', 'review'),
  S('ro52', 'Autoantibodies against Ro52 and Ro60 in suspected autoimmune disease. J Transl Med 2012', 2012, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3508887/', 'meeting report, one center'),
  S('chb', 'Anti-Ro antibodies and congenital heart block: risk and timing (review, PMC6099126)', 2018, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6099126', 'review'),
  S('ssc', 'Volkmann ER, Andreasson K, Smith V. Systemic sclerosis. Lancet 2023', 2023, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9892343/table/T1', 'review; antibody table read'),
  S('anca', 'Bossuyt X and others. Revised 2017 international consensus on testing of ANCAs. Nat Rev Rheumatol 2017', 2017, 'https://dx.doi.org/10.1038/nrrheum.2017.140', 'read in the university copy'),
  S('ccp', 'Nishimura K and others. Meta-analysis: diagnostic accuracy of anti-CCP antibody and rheumatoid factor. Ann Intern Med 2007', 2007, 'https://doi.org/10.7326/0003-4819-146-11-200706050-00008', 'abstract only'),
  S('rf', 'Ingegnoli F, Castelli R, Gualtierotti R. Rheumatoid factors: clinical applications. Dis Markers 2013', 2013, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3845430', 'review'),
  S('compl', 'Ekdahl KN and others. Interpretation of serological complement biomarkers in disease. Front Immunol 2018', 2018, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6207586', 'review'),
  S('c4rev', 'Complement as a biomarker in systemic lupus erythematosus. Curr Rheumatol Rep 2021', 2021, 'https://link.springer.com/article/10.1007/s11926-021-00984-1', 'review'),
  S('cryo', 'Cryoglobulins: detection, types and causes. Mediterr J Hematol Infect Dis 2017', 2017, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5224812', 'review'),
  S('cryorange', 'Trace cryoglobulins in 237 patients, with complement limits. Sci Rep 2022', 2022, 'https://link.springer.com/10.1038/s41598-022-18427-x'),
  S('psgn', 'Postinfectious glomerulonephritis. MSD Manual Professional', 2025, 'https://www.msdmanuals.com/professional/nephrology/glomerular-disorders/postinfectious-glomerulonephritis-pign', 'summary'),
  S('szk', 'Szkudlarek M and others. Ultrasonography of finger joints in rheumatoid arthritis: comparison with MRI, radiography and examination. Arthritis Res Ther 2006', 2006, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC1526591/'),
  S('eular13', 'Colebatch AN and others. EULAR recommendations for imaging of the joints in rheumatoid arthritis. Ann Rheum Dis 2013', 2013, 'https://eprints.soton.ac.uk/351938/', 'abstract only'),
  S('handfilm', 'Ezzati F, Pezeshk P. Radiographic findings of inflammatory arthritis and mimics in the hands. Diagnostics 2022', 2022, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9498090/', 'review'),
  S('mrihealthy', 'MRI findings in the hands and feet of symptom-free people (review, PMC4613156)', 2015, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4613156', 'review'),
  S('sij', 'de Winter J and others. MRI of the sacroiliac joints in healthy individuals, runners and women with postpartum back pain. Arthritis Rheumatol 2018', 2018, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6032910'),
  S('athletes', 'Weber U and others. Bone marrow edema in sacroiliac joints of young athletes. ACR meeting abstract', 2016, 'https://acrabstracts.org/abstract/bone-marrow-edema-in-sacroiliac-joints-of-young-athletes-is-common-and-shows-most-frequently-in-the-posterior-lower-ilium/', 'meeting abstract'),
  S('ogdie', 'Ogdie A and others. Imaging modalities for the classification of gout: systematic review and meta-analysis. Ann Rheum Dis 2015', 2015, 'https://ard.bmj.com/content/74/10/1868.full', 'abstract read'),
  S('jia', 'Jia E and others. Dual-energy computed tomography has limited diagnostic sensitivity for short-term gout. Clin Rheumatol 2018', 2018, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5835052/'),
  S('crystal', 'Mandl P and others. 2023 EULAR recommendations on imaging in crystal-induced arthropathies. Ann Rheum Dis 2024', 2024, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11103298/'),
  S('dopp', 'D’Agostino MA and others. Scoring ultrasound synovitis in rheumatoid arthritis: EULAR-OMERACT taskforce, part 1. RMD Open 2017', 2017, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5597799/'),
  S('pedus', 'Roth J and others. Sonographic definitions for synovitis in children (OMERACT). Arthritis Care Res 2017', 2017, 'https://iris.uniroma1.it/retrieve/e3835315-b26b-15e8-e053-a505fe0a3de9/Roth_Preliminary%20definitions_2016.pdf'),
  S('omeract', 'OMERACT ultrasound definitions of joint findings, collected at Radiopaedia', 2005, 'https://radiopaedia.org/articles/abnormal-ultrasound-findings-in-rheumatological-diseases-definitions?lang=us', 'summary of the 2005 definitions'),
  S('pres', 'Colebatch-Bourn AN and others. EULAR-PReS points to consider for imaging in juvenile idiopathic arthritis. Ann Rheum Dis 2015', 2015, 'https://iris.unige.it/retrieve/e268c4c8-b246-a6b7-e053-3a05fe0adea1/2015_EULAR-PReS%20points%20to%20conside.pdf'),
  S('dish', 'Definitions of syndesmophytes, osteophytes and DISH on films: systematic review. Rheumatol Adv Pract 2024', 2024, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11142627'),
  S('dose', 'Radiation dose from X-ray and CT exams. RadiologyInfo.org (ACR and RSNA)', 2025, 'https://www.radiologyinfo.org/en/info/safety-xray'),
  S('dosemsd', 'Typical radiation doses. MSD Manual Professional', 2025, 'https://msdmanuals.com/professional/multimedia/table/typical-radiation-doses'),
  S('hipus', 'Point-of-care ultrasound for hip effusion in the pediatric emergency department. CJEM 2024', 2024, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11628435/'),
  S('acr26', 'American College of Rheumatology, SAA and SPARTAN. 2026 axial spondyloarthritis guidelines, adults and juvenile: summary', 2026, 'https://assets.contentstack.io/v3/assets/bltee37abb6b278ab2c/blt424f1e71604af245/axspa-guideline-summary-2026.pdf', 'summary; full paper in review in December 2026'),
  S('eular26', 'New classification criteria and recommendations in spondyloarthritis (EULAR 2026 news report)', 2026, 'https://www.medicalindependent.ie/clinical-news/new-classification-criteria-and-recommendations-in-spa/', 'news summary'),
  S('ankfx', 'Ankylotic spine fractures. AO Surgery Reference', 2024, 'https://surgeryreference.aofoundation.org/spine/trauma/subaxial-cervical/further-reading/ankylotic-spine'),
];

/* ───────────── inflammation-tests ───────────── */
const T1 = 'inflammation-tests';
const topic1: Topic = {
  id: T1, name: 'ESR, CRP, ferritin and the blood count', short: 'Inflammation', pillar: 'start', hue: 12, icon: 'FlaskConical',
  oneLiner: 'CRP says what the liver is doing today. ESR says what the plasma has looked like for weeks. Read them together.',
  bigIdeas: [
    'CRP is one protein with a fixed half-life of 19 hours. Only the rate at which the liver makes it changes the level.',
    'ESR is a bench test, not a substance. Red cells fall faster when fibrinogen or IgG glue them into stacks, and when there are fewer of them.',
    'When the two disagree, ask three things: how old is the illness, what do the red cells look like, and what is the IgG?',
    'Neither test finds the diagnosis. Joints swell with a normal CRP, and a high CRP does not name a cause.',
    'A sick child with a FALLING ESR and platelets and a climbing ferritin is getting worse, not better.',
  ],
  tools: ['esr-crp-race', 'esr-tube', 'mismatch', 'ferritin-ladder'],
  facts: [
    F('The words', '- Acute phase response: the liver, told by interleukin 6 (IL-6), makes more of some proteins (CRP, fibrinogen, ferritin, complement) and less of others (albumin, transferrin).\n- CRP: C-reactive protein, measured directly in blood.\n- ESR: erythrocyte sedimentation rate, the millimeters that red cells fall in a tall tube in 1 hour.\n- Fibrinogen: the clotting protein that glues red cells into stacks.\n- Rouleaux: those stacks. They fall faster than single cells.\n- Ferritin: the iron store protein; also rises with inflammation, liver injury and cell death.\n- Hepcidin: the liver hormone that locks iron inside cells.\n- MAS: macrophage activation syndrome, a runaway immune response with fever, low counts and very high ferritin.', ['esrcrp', 'esrkid', 'anemia', 'mas']),
    F('CRP is fast', 'It rises 4 to 6 hours after a trigger and peaks at 36 to 50 hours. It clears with a half-life of 19 hours at every level, sick or well, so the level is set only by how much the liver makes. When the trigger stops, a CRP of 10 mg/dL (100 mg/L) needs about 63 hours to reach 1. If it does not fall over 48 hours, something still drives it.', ['half', 'crpkid']),
    F('ESR is slow', 'It lags at the start, so a normal ESR on day 1 proves nothing. It falls only when the extra proteins clear, which can take weeks, and months when IgG is raised. Sample older than 2 hours: cells lose their shape and the result drops.', ['esrcrp', 'esrkid']),
    F('How high is normal?', '- Quick rule for the upper limit of ESR in adults: men, age divided by 2. Women, age plus 10, divided by 2. A woman of 70: 40 mm/h.\n- Children: 10 mm/h or lower.\n- CRP: many labs flag above 1 mg/dL (10 mg/L). Check the unit: 1 mg/dL is 10 mg/L, and labs use both.\nThe rule is a rough screen. Your lab’s range wins.', ['afp', 'esrkid', 'cardia'], { varies: true }),
    F('What moves the ESR without any inflammation', '- Up: age, female sex, pregnancy, anemia, large red cells, kidney failure, high IgG (myeloma, Sjögren disease), a tilted tube.\n- Down: polycythemia, sickle cells, spherocytes, small red cells, low fibrinogen, low IgG, a clotted sample.\n- Obesity: reviews disagree (one lists no effect, one lists a rise).\nSo a normal ESR in a person with sickle cell disease does not exclude bone infection. Use CRP there.', ['esr99', 'esrcrp'], { varies: true }),
    F('CRP and body weight', 'Fat tissue makes IL-6. In a US cohort, women with a BMI over 30 were 15 of 100 people studied but gave 70 of 100 repeated CRP values over 1 mg/dL. A steady 1 to 2 mg/dL in a person with obesity and quiet joints may be only that. Repeat it before you escalate a drug.', ['cardia']),
    F('When ESR and CRP disagree', 'In 1,731 hospital adults tested with both, 12 of 100 clearly disagreed, half each way.\n- High CRP, low ESR: early or bloodstream infection, heart attack, vein clots.\n- High ESR, low CRP: connective tissue disease, stroke, high IgG, anemia, an illness that is ending.\nIn lupus the CRP often stays low in a flare unless there is serositis or arthritis. In 53 hospital stays it averaged 11.2 mg/dL in infection and 5.4 in flare: see [[lupus-flares]].', ['disc', 'esrcrp', 'lupcrp']),
    F('An ESR of 100 or more', 'Among 4,807 Mayo Clinic patients the linked diagnoses were infection in 40 of 100, autoimmune disease in 38 and cancer in 36 (some had more than one). Fewer than 2 of 100 have no cause you can find. Over age 50 with a new headache, think of [[giant-cell-arteritis]] the same day. Add serum protein electrophoresis: myeloma is the classic silent cause.', ['esr100', 'esr99']),
    F('Ferritin, step by step', '- Under 30 ng/mL (µg/L): iron deficiency, whatever the CRP.\n- 30 to 100 with inflammation: iron deficiency and inflammation together are likely.\n- Over 100 with low transferrin saturation: anemia of inflammation.\n- Over 684 in a febrile child with systemic JIA: check for MAS today.\n- Over 5,000 in 495 hospital adults: infection 38 of 100, HLH 18, acute hepatitis 14, transfused iron 13, cancer 6, rheumatic disease only 2.\n- Over 10,000 in a child: 90% sensitive and 96% specific for HLH in one hospital, from only 10 cases.', ['anemia', 'mas', 'ferr', 'hlh']),
    F('The dangerous pattern: MAS', 'In a febrile child with known or suspected systemic JIA, the 2016 criteria ask for ferritin over 684 ng/mL plus two of: platelets 181,000 or less, AST over 48 U/L, triglycerides over 156 mg/dL, fibrinogen 360 mg/dL or less. These “normal” platelets and fibrinogen are the trap: in active disease both should be high. ESR falls because fibrinogen is used up. A ferritin to ESR ratio of about 21.5 separated MAS from a plain flare (82% sensitive, 78% specific). This is an emergency: [[still-disease]], [[rheum-emergencies]].', ['mas', 'ferresr']),
    F('The blood count in inflammation', '- Hemoglobin: IL-6 raises hepcidin, iron is locked away, and a mild to moderate normal-sized anemia follows. Between 20 and 85 of 100 people with it also lack iron, so look for bleeding.\n- Platelets and neutrophils: usually up. Low counts in a flaring child or adult point to lupus, MAS, a drug effect or marrow disease.\n- Night pain, low counts and an ESR far out of line with quiet joints in a child: ask for a smear and think of leukemia before you call it JIA. See [[limping-child]].', ['anemia', 'mas']),
    F('Drugs that silence the markers', 'IL-6 blockers (tocilizumab, sarilumab) shut down CRP at the liver. In 9 people admitted with serious infection on tocilizumab, 4 had a normal CRP. In 15 of 28 published cases it was normal or barely raised. JAK inhibitors also lower it. On these drugs treat the person, culture early, and do not wait for a number. See [[biologics-jak]].', ['toci']),
    F('Children', 'Use CRP for the hot joint and the limp: in 96 hips that were tapped, CRP over 2 mg/dL (20 mg/L) was the strongest predictor of infection (adjusted odds ratio 21.6), beside fever over 38.5 C (101.3 F), refusal to bear weight, ESR 40 or more and white cells over 12,000. One early CRP cannot exclude serious infection: repeat it. Many children with JIA in only a few joints have normal ESR and CRP, so normal blood never rules out JIA.', ['hip', 'crpkid']),
  ],
  traps: [
    'Reading a normal ESR on day 1 as “no infection”. Six hours is too early for CRP and days too early for ESR.',
    'Mixing up mg/L and mg/dL. A CRP of 12 can be trivial or serious; the unit decides.',
    'Calling a falling ESR good news in a child with systemic JIA who looks worse.',
    'Chasing an ESR of 45 in a well woman of 80 (her upper limit by the rule is 45).',
    'Trusting a normal CRP on tocilizumab.',
    'Giving iron, or withholding it, on the ferritin alone while the CRP is high.',
  ],
};
const q1: Question[] = [
  Q(T1, 1, 'A 6-year-old has had fever and a painful hip for 8 hours and will not walk. ESR is 9 mm/h and CRP 4.1 mg/dL (41 mg/L). What do the two results say together?', ['The ESR rules out an infection of the hip joint', 'The illness is young: ESR has not had time to rise', 'The CRP is a false positive from the fever', 'The child must have sickle cell disease', 'Both tests should be repeated in 2 weeks'], 1, 'CRP moves within 4 to 6 hours, ESR takes days, so a raised CRP beside a normal ESR is the usual picture early in infection. A CRP over 2 mg/dL is the strongest blood predictor of a septic hip. A normal ESR excludes nothing at 8 hours, and two weeks is far too long to wait for a hot hip.', ['crpkid', 'hip', 'esrcrp']),
  Q(T1, 2, 'A 78-year-old woman, well, has an ESR of 42 mm/h on a screening panel. CRP 0.3 mg/dL, hemoglobin 13.1 g/dL. What is the best reading?', ['Early giant cell arteritis: start prednisone', 'Hidden cancer until proven otherwise', 'Within the limit for her age', 'Lab error from a tilted tube', 'Rheumatoid arthritis before the joints swell'], 2, 'The quick rule for women is age plus 10, divided by 2: 44 mm/h at 78, so 42 is not raised. With a normal CRP and no symptoms nothing needs doing. Giant cell arteritis needs symptoms, and neither cancer nor rheumatoid arthritis can be read from this number.', ['afp']),
  Q(T1, 3, 'CRP is 160 mg/L when an abscess is drained. No bacteria remain and the liver returns to normal at once. About what CRP do you expect 38 hours later?', ['140 mg/L', '80 mg/L', '10 mg/L', '40 mg/L'], 3, 'The half-life is 19 hours at any level. Thirty-eight hours is two half-lives: 160, 80, 40. In real life the fall is a little slower because synthesis fades over hours. A value still near 140 would mean that the source is not controlled.', ['half']),
  Q(T1, 4, 'A 9-year-old with systemic JIA has 5 days of unremitting fever and looks ill. Last week: ESR 96, platelets 610,000, ferritin 480. Today: ESR 28, platelets 190,000, ferritin 5,200, AST 140, fibrinogen 210. What is happening?', ['The flare is ending', 'Iron overload', 'Macrophage activation syndrome', 'Viral hepatitis with recovery of the arthritis', 'Lab error: ESR cannot fall that fast'], 2, 'Ferritin is over 684, AST over 48 and fibrinogen 360 or less, so the 2016 criteria are met even though platelets are still “normal”. ESR drops because fibrinogen is being used up. An ending flare brings a child who feels better and a falling ferritin. Hepatitis alone would not explain the lost fibrinogen and platelets here, and waiting for proof is dangerous.', ['mas', 'ferresr']),
  Q(T1, 5, 'A 34-year-old with sickle cell disease has shin pain and fever. ESR is 6 mm/h. Which statement is right?', ['A low ESR here says nothing about infection', 'The ESR excludes osteomyelitis', 'ESR is falsely high in sickle cell disease', 'The ESR should be corrected for the hematocrit and then used'], 0, 'Sickled cells cannot stack into rouleaux, so they fall slowly whatever the plasma holds. The low value is an artifact of cell shape. Anemia alone would push the ESR up, but shape wins in sickle cell disease. CRP, imaging and cultures do the work.', ['esr99', 'esrkid']),
  Q(T1, 6, 'A 58-year-old on tocilizumab for rheumatoid arthritis has 2 days of cough, a temperature of 37.9 C and new confusion. CRP is under 0.1 mg/dL. What should the normal CRP change?', ['Send home with fluids: serious infection has been excluded', 'Nothing: examine, image and culture as if it were unknown', 'Double the tocilizumab', 'Order a high-sensitivity CRP to settle it'], 1, 'IL-6 blockade stops the liver from making CRP. In reported serious infections on the drug, about half had a normal or barely raised value. A high-sensitivity assay measures the same silenced protein more finely and does not help. Hold the drug while you look for infection.', ['toci']),
  Q(T1, 7, 'A 45-year-old man with rheumatoid arthritis has hemoglobin 10.4 g/dL, MCV 84, ferritin 62 ng/mL, transferrin saturation 9% and CRP 4 mg/dL. Which explanation fits best?', ['Pure anemia of inflammation: no work-up needed', 'Iron overload driven by years of active disease', 'Thalassemia', 'Inflammation plus iron deficiency'], 3, 'Inflammation should push ferritin over 100. A value of 62 with a CRP of 4 suggests that the stores are empty as well. In a man, and more so on NSAIDs, that means looking for a bleeding gut. Pure anemia of inflammation has the same low saturation but a higher ferritin. Thalassemia gives small cells and normal iron.', ['anemia']),
];
const f1: Flashcard[] = C(T1, [
  ['CRP half-life', '19 hours, the same at every level'],
  ['CRP: first rise and peak', 'Rises at 4 to 6 hours, peaks at 36 to 50 hours'],
  ['Upper limit of ESR by age', 'Men: age ÷ 2. Women: (age + 10) ÷ 2. Children: 10 mm/h'],
  ['Rouleaux', 'Red cells stacked like coins by fibrinogen or IgG; they fall faster'],
  ['Four things that lower ESR', 'Polycythemia, sickled or small cells, low fibrinogen, clotted or old sample'],
  ['1 mg/dL of CRP in mg/L', '10 mg/L'],
  ['MAS criteria in systemic JIA', 'Fever, ferritin over 684, plus 2 of: platelets ≤181,000, AST over 48, triglycerides over 156, fibrinogen ≤360'],
  ['Why ESR falls in MAS', 'Fibrinogen is used up and the liver stops making it'],
  ['Ferritin under 30 ng/mL', 'Iron deficiency, even with inflammation'],
  ['Tocilizumab and CRP', 'IL-6 blockade silences CRP; infection can hide behind a normal value'],
]);
const k1: CaseFile[] = [
  K(T1, 1, 'The number that got better', 'Imani, 7, dark brown skin, systemic JIA for 4 months, seen in a children’s emergency room', [
    step('Her mother says the rash and joint pain are easing, but the fever no longer comes down between spikes and Imani sleeps all day. What do you want first?', [['Temperature', '40.1 C (104.2 F)', 'high'], ['Heart rate', '152', 'high'], ['Spleen', '4 cm below the ribs', 'high']], [
      ['-ESR and CRP alone, to see whether the flare is settling, then a phone call on Monday', 'ESR alone will mislead you here. It may well be lower.'],
      ['+Blood count, ferritin, AST, triglycerides, fibrinogen, ESR today', 'Right. A change from spiking to constant fever in systemic JIA is a warning sign for MAS.'],
      ['-A viral swab and home with ibuprofen', 'A constant fever, a big spleen and drowsiness are not a simple virus until MAS and sepsis are excluded.'],
    ]),
    step('Results are back. The night doctor writes: “Markers improving.” What do you say?', [['ESR', '22 (last week 104)', 'low'], ['Platelets', '176,000 (last week 640,000)', 'low'], ['Ferritin', '8,900 ng/mL', 'high'], ['AST', '212 U/L', 'high'], ['Fibrinogen', '180 mg/dL', 'low'], ['CRP', '14 mg/dL', 'high']], [
      ['-Agree: ESR and platelets are back to normal and the joints hurt less', 'Both were high because of the disease. A sudden drop to normal is consumption, not healing.'],
      ['-Iron overload from transfusions', 'She has never been transfused. Ferritin here comes from activated macrophages.'],
      ['+This meets the criteria for MAS', 'Ferritin over 684 plus platelets, AST and fibrinogen past their limits. Fever completes it.'],
    ]),
    step('What next?', [], [
      ['+Call rheumatology, hematology and intensive care now; culture', 'Right. MAS and sepsis look alike and can come together. Treatment is decided by the team within hours.'],
      ['-Repeat the tests in 48 hours', 'Counts and clotting can collapse within a day.'],
      ['-A bone marrow first, then call the team with a firm answer in hand', 'Marrow may help later. It must not delay treatment.'],
    ]),
    step('She recovers over 3 weeks. At follow-up her mother asks which number she should watch at home visits. What do you teach?', [['Ferritin', '95 ng/mL'], ['ESR', '14 mm/h', 'high'], ['Platelets', '330,000']], [
      ['-The ESR once a week: as long as it is low, the disease is asleep and fever can wait', 'That is the belief that nearly delayed her care.'],
      ['+No single number: constant fever or drowsiness means a visit that day', 'Right. The pattern matters, and it begins with the child, not the lab.'],
      ['-The CRP at home once a week', 'CRP alone would not have shown MAS; it was high last week too.'],
    ]),
  ], 'In systemic JIA, falling ESR and platelets with rising ferritin means MAS until proved otherwise.', ['mas', 'ferresr']),
  K(T1, 2, 'Two tests that will not agree', 'Walter, 71, light skin, retired bus driver, tired for 3 months', [
    step('A panel ordered for fatigue shows this. His joints are quiet, he has no headache and no jaw pain. What stands out?', [['ESR', '108 mm/h', 'high'], ['CRP', '0.4 mg/dL'], ['Hemoglobin', '9.8 g/dL', 'low'], ['Creatinine', '1.7 mg/dL', 'high']], [
      ['-Early infection', 'Early infection does the reverse: high CRP, normal ESR.'],
      ['+Something in the plasma or red cells, not in the liver', 'Right. A normal CRP means that no strong IL-6 signal reaches the liver. Think of IgG, anemia and kidney disease.'],
      ['-Giant cell arteritis: start prednisone 60 mg and book a biopsy of the temple', 'He has no symptoms of it, and CRP is normal. Steroids now would blur the real answer.'],
    ]),
    step('Which test comes next?', [['Total protein', '10.2 g/dL', 'high'], ['Albumin', '3.1 g/dL', 'low'], ['Calcium', '10.9 mg/dL', 'high']], [
      ['-ANA and an ENA panel', 'Nothing in his story points there, and a weak positive would distract.'],
      ['-Repeat ESR and hemoglobin in 3 months, since he has no pain and no fever', 'Anemia, kidney injury and calcium are already moving.'],
      ['+Serum protein electrophoresis with immunofixation and serum free light chains', 'Right. The gap between total protein and albumin is 7.1 g/dL: far too much globulin.'],
    ]),
    step('There is a monoclonal IgG band of 5.2 g/dL. How did it raise the ESR?', [], [
      ['-By irritating the liver so that it releases more CRP and more fibrinogen into plasma', 'CRP was normal throughout.'],
      ['+It makes red cells stack and fall faster; anemia adds to it', 'Right. IgG and fibrinogen both build rouleaux.'],
      ['-By raising the blood volume', 'That does not speed the fall of red cells.'],
    ]),
    step('Hematology treats him for myeloma. A year later ESR is 24 and he has a new hot knee with CRP 16 mg/dL. What does the CRP tell you?', [['ESR', '24 mm/h'], ['CRP', '16 mg/dL', 'high'], ['Temperature', '38.4 C', 'high']], [
      ['-Myeloma is back', 'Myeloma raised his ESR, not his CRP.'],
      ['-Nothing: his markers never made sense, so go by the joint alone', 'They made perfect sense: each test answers a different question.'],
      ['+A true acute phase response: tap the knee now', 'Right. Treated myeloma lowers IgG and defenses. A hot joint with fever is infected until the fluid says no.'],
    ]),
  ], 'High ESR with a normal CRP points to protein, red cells or kidney. Ask for electrophoresis.', ['esrcrp', 'esr99', 'disc']),
];

/* ───────────── autoantibodies ───────────── */
const T2 = 'autoantibodies';
const topic2: Topic = {
  id: T2, name: 'ANA, ENA, ANCA, RF, CCP: what a positive means', short: 'Antibodies', pillar: 'start', hue: 262, icon: 'Microscope',
  oneLiner: 'An antibody test answers a question that the bedside has already asked. Without the question it mostly makes noise.',
  bigIdeas: [
    'About 1 in 7 healthy adults has an ANA at 1:80. About 1 in 30 still has one at 1:320.',
    'A negative ANA on HEp-2 cells is the strong result: it makes lupus unlikely.',
    'Titer, pattern and the dividing cell tell you which specific antibody to ask for next, and whether to ask at all.',
    'A specific antibody (Sm, dsDNA, PR3, MPO, CCP) is worth far more than any screening test.',
    'Positive once is enough. Repeating the ANA tracks nothing. dsDNA and complement can track lupus.',
  ],
  tools: ['hep2-lab', 'ana-odds', 'antibody-atlas', 'complement-map'],
  facts: [
    F('The words', '- Autoantibody: an antibody against the body’s own molecules.\n- ANA: antinuclear antibodies, any that bind the nucleus.\n- HEp-2: the human cell line on the slide. Immunofluorescence (IIF): patient serum plus a glowing marker, read under a microscope.\n- Titer: the last dilution that still glows. 1:320 is stronger than 1:80.\n- Pattern: where it glows. ICAP numbers them AC-1, AC-2 and so on.\n- Plate: the packed chromosomes of a dividing cell.\n- ENA: a panel of nuclear targets (Sm, RNP, Ro, La, often Scl-70 and Jo-1).\n- ANCA: antibodies against neutrophil granules, chiefly PR3 and MPO.\n- RF and anti-CCP: see [[ra-diagnosis]].\n- Pretest probability: how likely the disease was before the test.', ['icap', 'afp']),
    F('Healthy people have ANA', 'Healthy adults aged 20 to 60: 32 of 100 are positive at 1:40, 13 at 1:80, 5 at 1:160 and 3 at 1:320. In the US population in 2011 to 2012 it was 16 of 100: 20 of women, 11 of men, 21 past age 50, and 13 of adolescents, up from 5 around 1990. Thyroid disease, viral infection, liver disease and age add more.', ['tan', 'nhanes', 'afp']),
    F('What the ANA does for lupus', 'Sensitivity and specificity from a pooled analysis:\n- 1:40: 98 and 67%\n- 1:80: 98 and 75%\n- 1:160: 96 and 86%\n- 1:320: 86 and 97%\nIf 1 of 100 tested people has lupus, an ANA of 1:80 makes it about 4 of 100. If 30 of 100 do, it makes it 62. Same test, different question. 1:80 is the entry ticket to the 2019 criteria, not a diagnosis: [[lupus-diagnosis]].', ['leuchten']),
    F('When to order it, and when not', '- Order: signs that fit lupus, systemic sclerosis, Sjögren disease, myositis or mixed connective tissue disease. Also in proven JIA, to set the eye check schedule ([[jia-uveitis]]).\n- Do not order: tiredness, diffuse pain, back pain, osteoarthritis, “to be complete”.\n- Do not order an ENA or a panel before the ANA is positive and the signs fit.\n- Do not repeat a positive ANA: it moves without meaning.\n- Exception: strong signs of Sjögren disease or myositis with a negative ANA. Ro60 and Jo-1 can be missed on HEp-2, so ask for them by name.', ['cwacr', 'afp', 'icap']),
    F('Read the pattern', '- Homogeneous, plate bright (AC-1): dsDNA, nucleosomes. Lupus, autoimmune hepatitis, JIA.\n- Dense fine speckled, plate bright (AC-2): DFS70. Common in healthy people. It points away from disease only when DFS70 is confirmed and no other antibody is found.\n- Fine speckled, plate dark (AC-4): Ro, La, Mi-2, TIF1-gamma.\n- Coarse speckled, plate dark (AC-5): Sm, RNP, RNA polymerase III.\n- Centromere (AC-3): 40 to 80 dots that line up in the plate. Limited systemic sclerosis.\n- Nucleolar (AC-8 to 10): systemic sclerosis.\n- Nuclear dots (AC-6): Sp100 (biliary cholangitis) or NXP-2 (dermatomyositis).\n- Rim (AC-11, 12): with dots, gp210 and biliary cholangitis.\n- Cytoplasmic speckled (AC-20): Jo-1.', ['icap']),
    F('Lupus antibodies', 'In 393 newly diagnosed people: dsDNA 49 of 100, Ro60 43, RNP 18, Sm 16, La 15, ribosomal P 10.\n- Sm: rare but close to proof (specificity about 99%).\n- dsDNA: specificity 95% with a good assay. A rise can precede kidney flares.\n- Histone: in more than 95 of 100 with lupus from hydralazine or procainamide, but also in ordinary lupus, so it does not prove the drug.', ['new393', 'afp', 'dils']),
    F('One name, several dsDNA tests', 'In one laboratory, 156 sera (sensitivity and specificity for lupus):\n- Farr radioassay 33 and 100%\n- Two Crithidia slides: 47 and 100%, but 82 and 44% for the other brand\n- Two ELISAs: 62 and 91%, 54 and 93%\nLupus criteria accept only an assay that is at least 90% specific. An unexpected ELISA positive deserves a Crithidia check. Follow a patient with the same assay each time.', ['dsdna', 'crit19'], { varies: true }),
    F('Ro, La and Ro52', 'The “SS-A” line may be Ro60, Ro52 or both; ask the lab to split them.\n- Ro60 and La: Sjögren disease, lupus, sun-sensitive rash.\n- Ro52 alone: found across lupus, Sjögren disease, systemic sclerosis, myositis with lung disease and autoimmune liver disease.\n- Pregnancy: about 2 of 100 babies of mothers with anti-Ro get heart block, about 18 of 100 after an affected child. Tell every person who can become pregnant: [[pregnancy-surgery]], [[lupus-children]].', ['ro52', 'chb', 'icap']),
    F('Systemic sclerosis and myositis antibodies', '- Centromere: limited skin, pulmonary arterial hypertension.\n- Scl-70 (topoisomerase 1): diffuse skin, lung fibrosis. About 43 of 100 have it. Multiplex bead kits give false positives: confirm by another method.\n- RNA polymerase III: diffuse skin, renal crisis, cancer.\n- U3-RNP: pulmonary hypertension and muscle. U1-RNP: mixed connective tissue disease.\n- Jo-1 and other synthetases: myositis, lung disease, arthritis, cracked “mechanic’s hands”.\nSee [[systemic-sclerosis]] and [[myositis]].', ['ssc', 'afp', 'icap']),
    F('ANCA: ask for PR3 and MPO', 'Since the 2017 consensus, a good PR3 and MPO immunoassay comes first. The old c and p slide is a second look.\n- Granulomatosis with polyangiitis: PR3 in 77 to 81 of 100, MPO in 9 to 12.\n- Microscopic polyangiitis: MPO in 71 to 88.\n- 9 to 16 of 100 with active disease are negative: biopsy still decides.\n- Level matters. On one assay a borderline value has a likelihood ratio near 1, a high one near 65.\nOrder it for kidney, lung, nerve, destructive nose or eye signs, not for plain sinusitis: [[anca-vasculitis]].', ['anca'], { updated: 'Changed 2017' }),
    F('ANCA without vasculitis', 'Endocarditis (about 1 in 5), tuberculosis, hepatitis C, ulcerative colitis (50 to 67 of 100 by the slide, not PR3 or MPO as a rule), autoimmune liver disease. Drugs: hydralazine, propylthiouracil, minocycline and cocaine cut with levamisole. Ask about every pill and every drug used. Culture blood before you suppress anyone.', ['anca']),
    F('Rheumatoid factor and anti-CCP', 'For rheumatoid arthritis RF is 69% sensitive and 85% specific, anti-CCP 67 and 95%. RF is common elsewhere: healthy people 5 of 100 at age 50 and 10 to 25 at age 70, hepatitis C 40 to 76, endocarditis 40, Sjögren disease 60 or more, mixed cryoglobulins type II all. In children RF does not diagnose JIA: only about 5 of 100 have it, though a positive one names a subtype.', ['ccp', 'rf'], { varies: true }),
    F('Complement: three proteins, four pictures', 'Lower limits differ by lab; one uses C3 80 and C4 15 mg/dL.\n- C3 and C4 low: immune complexes use up the classical path. Lupus.\n- C4 low, C3 near normal: cryoglobulins, or C1-inhibitor deficiency (swelling without hives).\n- C3 low, C4 normal: alternative path. After streptococcus (back to normal in 6 to 8 weeks in 80 of 100) or C3 glomerulopathy.\n- CH50 near zero with normal C3 and C4: a component is missing from birth (C2, C5 to C9), or the tube was left warm.\nInflammation raises both, so “normal” can hide use. In kidney flares C3 was 70% and C4 49% sensitive.', ['compl', 'c4rev', 'cryorange', 'psgn']),
    F('Tests ruined by the tube', '- Cryoglobulins: draw 10 mL into a warm tube, keep at 37 C (98.6 F) until clotted and spun, then 7 days at 4 C. A cold trip to the lab gives a false negative. Suspect them with purpura, low C4 and a high RF.\n- Complement function: keep cold, never freeze at -20 C.\n- HLA-B27: a gene, not an antibody. One test for life: [[axspa-diagnosis]].', ['cryo', 'compl']),
    F('Children', 'Joint or limb pain alone is no reason for an ANA. Of 110 children sent to one clinic for a positive ANA, 80 had no chronic inflammatory disease (median titer 1:160). Ten children in the study had lupus: median 1:1,080 and none under 1:360. So 1:180 or less practically excluded it. In a well child with a normal examination, count and urine, a titer under 1:640 can be left alone. Tell the family clearly that it is not a disease, and do not book yearly repeats.', ['mcghee', 'malleson', 'cwaap']),
  ],
  traps: [
    'Ordering “an autoimmune panel” for tiredness, then having to explain three weak positives.',
    'Repeating a positive ANA every year.',
    'Letting a negative ANA close the case when the muscles are weak or the mouth is dry: ask for Jo-1 or Ro.',
    'Treating the c or p pattern on a slide as proof of vasculitis without PR3 or MPO.',
    'Forgetting endocarditis: it can bring RF, ANCA, low complement and nephritis together.',
    'Sending cryoglobulins in an ordinary cold tube.',
  ],
};
const q2: Question[] = [
  Q(T2, 1, 'A 13-year-old girl has had knee pain after sport for 2 months. Examination is normal. An ANA ordered elsewhere is 1:160 speckled; blood count and urine are normal. What do you do?', ['Order dsDNA, ENA, C3 and C4 to be certain that it is not lupus', 'Repeat the ANA in 3 months', 'Explain that this is common in healthy children and stop testing', 'Start hydroxychloroquine', 'Refer for annual lupus checks'], 2, 'About 13 of 100 US adolescents have an ANA. In children sent for a positive ANA who had no disease the median titer was exactly 1:160, while lupus ran at 1:360 or more. With a normal examination, count and urine there is no question left for a panel to answer. Repeating it or yearly checks only keep the worry alive.', ['nhanes', 'mcghee', 'malleson']),
  Q(T2, 2, 'On the slide the resting nuclei are full of uneven dense dots, and the plate of the dividing cell glows brightly with the same dots. Titer 1:640. The patient is well. Which antibody explains this best?', ['Anti-DFS70', 'Anti-Sm', 'Anti-Ro60', 'Anti-centromere'], 0, 'A bright plate narrows it to homogeneous or dense fine speckled, and the uneven dots make it the second (AC-2). It is often found at high titer in healthy people. Sm and Ro leave the plate dark. Centromere gives separate, countable dots that line up. Confirm DFS70 alone before you rely on it.', ['icap']),
  Q(T2, 3, 'A clinic tests 1,000 tired adults, of whom 2 have lupus. The ANA is read at 1:80 (sensitivity 98%, specificity 75%). About how many of the positives have no lupus?', ['25', '75', '120', '750', '250'], 4, 'Of 998 people without lupus, 25 of 100 test positive at 1:80: about 250. Two true positives sit among them, so fewer than 1 in 100 positives has lupus. The figure of 750 is the number who correctly test negative. The cure is not a better test but a better reason to test.', ['leuchten']),
  Q(T2, 4, 'A 62-year-old man has 6 weeks of fever, a new murmur, purpura, blood in the urine, RF 180, low C3 and a positive PR3-ANCA at a low level. What must be done before any steroid?', ['A CT of the chest and sinuses to look for granulomas', 'Repeat the ANCA by immunofluorescence', 'Three sets of blood cultures and an echocardiogram', 'Skin biopsy, then rituximab the same day'], 2, 'Endocarditis can produce RF, ANCA, low complement and glomerulonephritis at once. ANCA vasculitis itself rarely lowers C3. Suppressing an infected valve can kill. A second ANCA method or a CT adds little while the murmur is unexplained.', ['anca', 'rf']),
  Q(T2, 5, 'A 48-year-old woman with cold blue fingers and puffy hands has a positive Scl-70 on a multiplex bead panel. ANA by immunofluorescence is negative and the nailfold is normal. What is the best next step?', ['Diagnose diffuse systemic sclerosis', 'Confirm Scl-70 by a second method', 'Start mycophenolate', 'Ignore it: Scl-70 is never useful'], 1, 'Bead kits give many false positives for Scl-70. A true antibody should give a glowing HEp-2 slide. A second method (immunodiffusion is the reference) settles it. When real it matters a great deal, because it goes with diffuse skin disease and lung fibrosis.', ['ssc', 'icap']),
  Q(T2, 6, 'A 9-year-old has puffy eyes and cola-colored urine 2 weeks after a sore throat. C3 is 28 mg/dL and C4 24 mg/dL. Eleven weeks later C3 is still 30. Which statement is right?', ['A low C3 beyond 8 weeks after streptococcus is unexpected: think of C3 glomerulopathy', 'This is typical lupus: the C4 will fall later and prove it', 'C4 should have been low in the first place', 'The low C3 now needs no follow-up'], 0, 'After streptococcal nephritis C3 falls while C4 stays normal, and in 80 of 100 it is back within 6 to 8 weeks. A low C3 that lasts past 12 weeks points to C3 glomerulopathy and usually a kidney biopsy. Lupus would lower C4 too. A normal C4 fits the alternative pathway.', ['compl', 'psgn']),
  Q(T2, 7, 'A 55-year-old with proximal weakness, cracked fingertips, cough and arthritis has a negative ANA. The lab notes “speckled glow in the cytoplasm”. Which test should you ask for?', ['Repeat the ANA at 1:40 in another laboratory', 'Anti-histone', 'Anti-CCP', 'Anti-Jo-1 with the other synthetases'], 3, 'Jo-1 sits in the cytoplasm, so labs may report the ANA as negative. Weakness, cracked fingertips, lung disease and arthritis form the antisynthetase syndrome. Histone belongs to lupus from drugs. Anti-CCP would not explain the muscle or the cytoplasm.', ['icap']),
];
const f2: Flashcard[] = C(T2, [
  ['Titer', 'The last dilution of serum that still glows'],
  ['Healthy adults with ANA at 1:80 and at 1:320', '13 and 3 of 100'],
  ['Which HEp-2 patterns have a bright plate?', 'Homogeneous and dense fine speckled (centromere: dots in the plate)'],
  ['Dense fine speckled (DFS70)', 'Often in healthy people; reassuring only when confirmed and alone'],
  ['The most specific lupus antibody', 'Anti-Sm: about 99% specific, found in about 16 to 40 of 100'],
  ['First-line ANCA test since 2017', 'PR3 and MPO immunoassays'],
  ['C3 low, C4 normal', 'Alternative path: after streptococcus or C3 glomerulopathy'],
  ['C4 low, C3 near normal', 'Cryoglobulins or C1-inhibitor deficiency'],
  ['How to send cryoglobulins', 'Warm tube, 37 C until clotted and spun, then 7 days at 4 C'],
  ['RNA polymerase III', 'Systemic sclerosis with diffuse skin, renal crisis and cancer'],
]);
const k2: CaseFile[] = [
  K(T2, 1, 'The ANA nobody needed', 'Sofia, 11, olive skin, soccer player, with both parents', [
    step('Leg pain on some evenings for 4 months, gone by morning. An urgent care clinic sent an ANA: “positive 1:80”. Her father has read about lupus all night. What do you do first?', [['Growth', 'steady'], ['Fever, rash, mouth sores', 'none'], ['ANA', '1:80 fine speckled', 'high']], [
      ['-Order dsDNA, Sm, Ro, La, C3 and C4 for certainty', 'Each extra test adds a chance of another weak positive. There is no sign to explain yet.'],
      ['+Take the history and examine all joints, skin and muscle', 'Right. The bedside sets the odds; the test only moves them.'],
      ['-Repeat the ANA at another laboratory first', 'A second titer changes nothing, whichever way it goes.'],
    ]),
    step('Examination is fully normal: no swelling, full strength, no rash. Which tests, if any, are reasonable?', [['Joints', 'normal'], ['Strength', 'normal'], ['Blood pressure', '102/64']], [
      ['+None, or a blood count and urine once', 'Right. A normal count and urine make lupus very unlikely in a well child, and they answer the father’s fear.'],
      ['-MRI of both legs, to rule out a tumor', 'Evening pain that moves and is gone by morning, with a normal examination, needs no MRI.'],
      ['-Anti-CCP and rheumatoid factor', 'There is no arthritis, so neither can mean anything.'],
    ]),
    step('Count and urine are normal. Her father asks: “So how likely is lupus?” What is the honest answer?', [], [
      ['-“We cannot say. We must watch the ANA every year, and she should stay out of the sun and off the team until then.”', 'Yearly repeats keep a healthy child a patient.'],
      ['-“The test was a lab mistake.”', 'It was not. The antibody is real and harmless.'],
      ['+“Very unlikely. 1 in 8 healthy teenagers has it. Return for rash, swelling or dark urine.”', 'Right. A number, a meaning, and clear reasons to return.'],
    ]),
    step('Three years later she has hand pain with swelling of four knuckles, a face rash after the beach, and mouth sores. What now?', [['White cells', '2,900', 'low'], ['Urine protein to creatinine', '0.7 mg/mg', 'high']], [
      ['-Remind the family that the ANA was a false alarm three years ago, and treat the rash as sunburn', 'The question has changed completely. Now the odds are high.'],
      ['+ANA, dsDNA, Sm, Ro, C3, C4, and a kidney visit this week', 'Right. Same person, new signs, and this time each test can decide something.'],
      ['-ANA alone, then wait for the result', 'Protein in the urine cannot wait for step-by-step testing.'],
    ]),
  ], 'The same ANA is noise in a well child and a key in one with rash, swelling and protein in the urine.', ['nhanes', 'malleson', 'mcghee', 'cwaap']),
  K(T2, 2, 'Purple legs, numb feet', 'Denise, 59, brown skin, home health aide', [
    step('Purple raised spots on both shins come in crops, worse after standing. Her feet burn. What do you want to know from the first blood tests?', [['Creatinine', '1.3 mg/dL', 'high'], ['Urine', 'red cells and protein', 'high'], ['Platelets', '210,000']], [
      ['+PR3, MPO, C3, C4, RF, hepatitis tests, cultures, cryoglobulins', 'Right. Small vessel vasculitis with nerve and kidney signs: each of these separates a cause.'],
      ['-ANA only', 'Lupus is one cause among several. You would miss the others.'],
      ['-Platelets and a clotting screen again in a week, since purpura means bleeding', 'Platelets are normal, and the spots are raised: this is vessel, not platelet.'],
    ]),
    step('What do these results suggest?', [['C3', '92 mg/dL'], ['C4', '3 mg/dL', 'low'], ['RF', '420 IU/mL', 'high'], ['PR3, MPO', 'negative']], [
      ['-Rheumatoid vasculitis', 'She has no joint disease. RF this high without arthritis has other causes.'],
      ['-C3 glomerulopathy', 'That lowers C3 and spares C4: the reverse of this.'],
      ['+Mixed cryoglobulins', 'Right. Very low C4 with near-normal C3 and a high RF is their signature.'],
    ]),
    step('The lab reports: cryoglobulins negative. The tube was sent by courier with ice packs. What do you do?', [], [
      ['-Accept it: the test is specific, so stop looking for cryoglobulins', 'On ice the proteins fell out with the clot before the test began.'],
      ['+Redraw 10 mL into a warm tube and keep it at 37 C until clotted and spun', 'Right. Handling is the most common reason for a false negative.'],
      ['-Send complement again instead', 'C4 is already clear. The missing piece is the cryoglobulin itself.'],
    ]),
    step('Now positive: type II, monoclonal IgM with RF activity. Hepatitis C RNA is positive. What is the treatment that matters most?', [['Cryocrit', '3%', 'high'], ['Hepatitis C RNA', '2.1 million IU/mL', 'high']], [
      ['-Methotrexate', 'It does nothing for the source and may harm an infected liver.'],
      ['-Compression socks and time, because crops of purpura fade by themselves', 'Nerve and kidney are involved. The virus will go on feeding the clone.'],
      ['+Cure the virus first; add immune treatment if the nerve or the kidney gets worse', 'Right. Remove the antigen and most of the disease fades. See the page on Behçet disease and cryoglobulins.'],
    ]),
    step('A year after cure the skin is clear. C4 is still 9 mg/dL. What does that mean?', [['C4', '9 mg/dL', 'low'], ['Hepatitis C RNA', 'not detected'], ['Urine', 'normal']], [
      ['-The virus is back: repeat the full antiviral course without waiting', 'RNA is the test for that, and it is negative.'],
      ['+The clone may linger: follow symptoms, urine, count', 'Right. Antibody and low C4 can outlast the virus. Watch for new purpura, nerve signs and lymphoma.'],
      ['-Restart antiviral drugs', 'There is no virus to treat.'],
    ]),
  ], 'Very low C4 with a high RF means cryoglobulins until a properly warm sample says otherwise.', ['cryo', 'compl', 'anca']),
];

/* ───────────── joint-images ───────────── */
const T3 = 'joint-images';
const topic3: Topic = {
  id: T3, name: 'Pictures of joints', short: 'Imaging', pillar: 'start', hue: 228, icon: 'Bone',
  oneLiner: 'Each picture sees one layer: film sees bone, ultrasound sees lining and fluid, MRI sees marrow, dual-energy CT sees urate.',
  bigIdeas: [
    'Choose the picture by the question: damage, inflammation, crystals, infection or fracture.',
    'Read every film in the same order: alignment, bone, cartilage, soft tissue. Then name the joints. Then name the disease.',
    'Where the bite sits tells you who made it: edge (rheumatoid), center (erosive osteoarthritis), beside the joint with a lip (gout).',
    'Loss of bone alone, new bone alone, or both together splits the arthritides into three families.',
    'A normal film in the first months excludes nothing. It is a baseline.',
    'Healthy people have edema, small erosions and Doppler spots too. The picture answers only the question you asked.',
  ],
  tools: ['film-reader', 'erosion-lab', 'pick-image', 'doppler-knee'],
  facts: [
    F('The words', '- Erosion: a break in the bone surface. On ultrasound it must show in two directions.\n- Marginal: at the bare edge of the joint. Central: in the middle of the joint surface.\n- Osteophyte or spur: new bone at the joint edge from wear.\n- Syndesmophyte: thin upright bone from the rim of a disc.\n- Chondrocalcinosis: a calcium line inside cartilage.\n- Periostitis: fluffy new bone along the shaft.\n- Bone marrow edema: water signal in marrow on MRI (STIR or fat-suppressed T2).\n- Power Doppler: ultrasound that colors slow blood flow.\n- DECT: dual-energy CT, two X-ray energies that paint urate a color.\n- mSv: millisievert, the unit of radiation dose. Background is about 3 a year.', ['omeract', 'handfilm', 'dish', 'dose']),
    F('Read a hand film: A B C S', '1. Alignment: drift, slip, swan neck.\n2. Bone: thin near the joints? Eroded, and where? New bone?\n3. Cartilage: is the space lost evenly (inflammation) or on one side (wear)? A calcium line?\n4. Soft tissue: swelling, lumps, calcium.\nThen the map: knuckles and wrist, middle joints, or end joints. Even on both sides, or not.', ['handfilm']),
    F('Six hands to know', '- Rheumatoid: knuckles, middle joints, wrist; end joints spared. Thin bone, even space loss, marginal erosions, no new bone.\n- Psoriatic: end and middle joints, uneven. Erosion plus fluffy new bone, “mouse ears”, later pencil in cup. Bone density kept.\n- Erosive osteoarthritis: end and middle joints, knuckles spared. Central collapse with side spurs: gull wing.\n- Gout: punched-out bite beside the joint, overhanging lip, dense lump. Space kept until late.\n- CPPD: knuckles 1 to 3, hook spurs, calcium line in the wrist triangle.\n- Systemic sclerosis: finger tips dissolve; calcium in the pulp in 10 to 30 of 100.', ['handfilm']),
    F('Deformity without erosion', 'In lupus the fingers can drift and bend like rheumatoid hands, yet the bone is whole and the deformity straightens when the hand is laid flat on the plate. So a film of the pressed-down hand can look normal. Ask for a view with the hand unsupported.', ['handfilm']),
    F('What film misses', 'Against MRI in the knuckles and middle joints of 40 people with rheumatoid arthritis and 20 without:\n- Erosions: film found 42 of 100, ultrasound 59, both with 98 to 99% specificity.\n- Synovitis: hands-on examination 40 of 100, ultrasound 70, with specificity 85 and 78%.\nFilm stays the baseline for damage because it is cheap, whole-hand and comparable year to year. See [[ra-damage]].', ['szk', 'eular13']),
    F('Ultrasound: lining, fluid, flow', '- Effusion: dark, moves away when you press, no Doppler.\n- Thick synovium: gray, does not move away, may show Doppler.\n- Doppler grade 0: none. 1: up to 3 single spots, or 2 merged ones. 2: more, up to half of the lining. 3: over half.\n- It also shows erosions, tendon sheaths, the urate “double contour” and guides the needle.\nIt cannot see into bone. Doppler vanishes with heavy probe pressure, so use a lot of gel.', ['dopp', 'omeract', 'pedus']),
    F('MRI: the only view of marrow', 'It shows synovitis, erosions before film, marrow edema, tendon and cartilage. In rheumatoid arthritis edema often comes before erosion. Use it for the jaw joint, spine, sacroiliac joints, hip, and suspected bone infection or dead bone. Contrast helps to tell lining from fluid, but the sacroiliac joints do not need it.', ['eular13', 'pres', 'acr26']),
    F('Edema in healthy people', '- Sacroiliac MRI called positive by the usual rule: 11 of 47 healthy adults, 3 of 24 runners, 4 of 7 women with pain after childbirth, against 43 of 47 with axial spondyloarthritis.\n- Any edema at all: 15 of 20 hobby runners and 20 of 22 ice hockey professionals, most often at the back of the lower ilium.\n- Deep edema was seen in none of the healthy and none of the runners.\n- Hand MRI: small erosions in 33 to 52 of 100 people with no symptoms.\nTell the radiologist the story, and ask for the depth. See [[axspa-diagnosis]].', ['sij', 'athletes', 'mrihealthy']),
    F('Gout: ultrasound or dual-energy CT', 'Pooled, in people with gout for 7 years or more: DECT 87% sensitive and 84% specific; ultrasound double contour 83 and 76%. In a first attack DECT found only 36 of 100, and 62 of 100 in the first 2 years, because little urate has settled yet. So in early disease use ultrasound and the needle. A typical picture can replace the needle when infection is not in question. See [[gout-attack]].', ['ogdie', 'jia', 'crystal'], { updated: 'EULAR 2023' }),
    F('Spine: which bony bridge?', '- Syndesmophyte (axial spondyloarthritis): thin, vertical, from the disc rim, 45 degrees or less from the front of the vertebra.\n- Osteophyte (wear): horizontal, over 45 degrees, with a narrow disc.\n- DISH: thick flowing bone in front of 3 or 4 vertebrae, more on the right of the chest spine, discs kept.\nThe 45 degree rule is expert opinion and has not been tested on plain films. See [[axspa-spine]].', ['dish'], { varies: true }),
    F('First picture by question', '- New swollen hands: films of hands and feet, plus ultrasound when the examination is unsure.\n- Back pain that wakes, adult: the ACR 2026 starts with a pelvis film, then MRI; EULAR 2026 starts with MRI. Child: MRI first.\n- Suspected giant cell arteritis: ultrasound of the temporal and armpit arteries: [[giant-cell-arteritis]].\n- Child who will not walk: ultrasound of the hip.\n- Suspected bone infection: MRI.\n- Neck pain after a small fall in a fused spine: CT, whatever the film shows.\n- Neck pain with calcium around the dens: CT.', ['acr26', 'eular26', 'eular13', 'crystal', 'hipus', 'ankfx'], { varies: true, updated: 'Updated 2026' }),
    F('Radiation in plain numbers', 'Adult doses in mSv: hand or foot film under 0.001 (hours of background), chest film 0.1, lumbar spine film 1.4, bone scan 6.3, abdomen and pelvis CT 7.7, spine CT 8.8, whole-body PET/CT 22.7 (over 7 years). Ultrasound and MRI: none. Hand and foot DECT exposes only the limb, far from marrow and organs. In children use the least dose that answers the question, and prefer ultrasound and MRI.', ['dose', 'dosemsd']),
    F('Children', '- Growth plates and round, half-formed bones look like erosions. Compare the other side.\n- Normal growing cartilage has vessels: Doppler counts only inside thickened lining, and Doppler alone never proves synovitis.\n- The jaw joint is quiet until it is damaged: MRI found 2.5 times as much inflammation there as examination.\n- MRI under about 6 years often needs sedation. Weigh that.\n- Hip: ultrasound by trained emergency doctors found 90 of 100 effusions with 91% specificity. It cannot tell pus from clear fluid. See [[limping-child]] and [[jia-types]].', ['pedus', 'pres', 'hipus']),
  ],
  traps: [
    'Calling a normal hand film at week 8 “no rheumatoid arthritis”.',
    'Calling marrow edema in a runner’s sacroiliac joint spondyloarthritis without looking at depth, erosion and the story.',
    'Ruling out gout on a negative DECT in a first attack.',
    'Reading young wrist bones as erosions.',
    'Pressing hard with the probe and reporting “no flow”.',
    'Ordering a CT of the spine where an MRI without radiation answers the question in a child.',
  ],
};
const q3: Question[] = [
  Q(T3, 1, 'A hand film shows end and middle finger joints with a bite in the middle of the joint surface and spurs at both sides. Knuckles are clean and bone density is normal. What is the diagnosis?', ['Rheumatoid arthritis', 'Erosive osteoarthritis', 'Gout', 'Psoriatic arthritis'], 1, 'Central collapse with side spurs is the gull wing of erosive osteoarthritis, which spares the knuckles. Rheumatoid erosions sit at the margin, at the knuckles, with thin bone and no spurs. Gout bites beside the joint with a lip. Psoriatic disease begins at the margin with fluffy new bone.', ['handfilm']),
  Q(T3, 2, 'A 41-year-old man has his first ever attack of a hot big toe, day 3. Dual-energy CT shows no urate. What does this tell you?', ['Gout is excluded, so stop looking for it', 'It must be infection', 'CPPD is proved', 'Very little: in first attacks it finds only about a third'], 3, 'DECT needs a crystal load that takes years to build. In first attacks its sensitivity was 36%, against 93% after 2 years of disease. Ultrasound can show a thin coat of urate earlier, and the needle settles both gout and infection. A negative DECT proves neither CPPD nor infection.', ['jia', 'crystal']),
  Q(T3, 3, 'A 27-year-old marathon runner has 3 weeks of buttock pain after longer training. MRI shows a small patch of edema at the back of the lower ilium, no erosion, no deep signal. HLA-B27 is negative. What is the best reading?', ['Load-related edema, common in athletes', 'Axial spondyloarthritis: start an NSAID course and a TNF blocker', 'Sacral infection', 'Erosive sacroiliitis in early disease', 'A tumor until biopsy'], 0, 'Most hobby runners and nearly all professional hockey players in one study had some edema, and that corner was the usual place. Deep edema was not seen in runners. Three weeks of load-related pain with negative B27 does not fit spondyloarthritis. Infection would spread beyond the joint and bring fever or a high CRP.', ['athletes', 'sij']),
  Q(T3, 4, 'You scan a swollen knee. Dark material in the pouch above the kneecap slides away as you press, and shows no Doppler. What is it?', ['Thickened synovium', 'A tophus', 'Fluid', 'Quadriceps tendon tear'], 2, 'Fluid moves and has no vessels. Thick synovium is gray, stays where it is and may light up on Doppler. A tophus is bright and lumpy. A torn tendon shows a gap in the fibers, not a pool that slides away. Now you know there is something to tap.', ['omeract', 'pedus']),
  Q(T3, 5, 'A 5-year-old has a swollen wrist. The film report says “irregular carpal outlines, possible erosions”. What is the best next step?', ['Treat as erosive JIA at once', 'CT of both wrists', 'Compare the other side; ultrasound', 'Bone scan', 'Repeat the film every month'], 2, 'Carpal bones at 5 are half cartilage, and their edges look ragged in healthy children. The other side and a bone age atlas show what is normal. Ultrasound tells you whether the lining is thick. CT and bone scan add radiation and do not see synovium.', ['pres', 'pedus']),
  Q(T3, 6, 'A 63-year-old man with a fused spine from axial spondyloarthritis slips on a wet floor and has new neck pain. Plain films look unchanged. What now?', ['Soft collar, simple pain relief and a review in clinic in 2 weeks', 'Collar as he is, and CT of the whole spine today', 'Physical therapy', 'MRI next month', 'Reassure him: the films are clear'], 1, 'A fused spine breaks like a long bone after a small fall, and films miss it easily. CT finds the break, and a second one elsewhere in about 1 in 10. MRI is added if there is any nerve sign. Therapy or reassurance could cost him the use of his legs.', ['ankfx']),
  Q(T3, 7, 'Which finding on a hand film best separates psoriatic from rheumatoid arthritis?', ['Marginal erosions', 'Soft tissue swelling', 'Loss of joint space', 'Fluffy new bone beside the erosions'], 3, 'Both diseases erode the margin, narrow the space and swell. Only psoriatic arthritis builds bone while it destroys it. The rheumatoid joint loses bone and makes none. End joint disease and an uneven pattern add weight.', ['handfilm']),
];
const f3: Flashcard[] = C(T3, [
  ['Order for reading a joint film', 'Alignment, bone, cartilage, soft tissue, then the map of joints'],
  ['Marginal erosion', 'Bite at the bare edge of the joint: rheumatoid, early psoriatic'],
  ['Gull wing', 'Central collapse with side spurs: erosive osteoarthritis'],
  ['Overhanging edge', 'Lip of bone over a punched-out bite beside the joint: gout'],
  ['Pencil in cup', 'One bone whittled to a point in a hollowed partner: psoriatic arthritis'],
  ['Syndesmophyte or osteophyte?', 'Syndesmophyte: thin, vertical, from the disc rim. Osteophyte: horizontal spur with a narrow disc'],
  ['Fluid or synovium on ultrasound?', 'Fluid slides away and has no Doppler. Synovium stays and may light up'],
  ['Power Doppler grade 2', 'More than grade 1, up to half of the lining colored'],
  ['DECT in a first gout attack', 'Finds about 36 of 100; 93 after 2 years'],
  ['Dose of a hand film and a spine CT', 'Under 0.001 mSv and about 8.8 mSv; background is 3 a year'],
]);
const k3: CaseFile[] = [
  K(T3, 1, 'Erosions that were not', 'Mateo, 4, light brown skin, swollen left knee and right wrist for 9 weeks', [
    step('He limps each morning and is well by lunch. Which picture first?', [['Knee', 'warm, does not fully straighten'], ['Wrist', 'puffy, bends less'], ['CRP', '0.6 mg/dL']], [
      ['-CT of knee and wrist', 'Dose without an answer: CT does not show the lining.'],
      ['-Whole-body bone scan, to find every other joint that is silently inflamed', 'It lights up at every growth plate at this age.'],
      ['+Ultrasound of both joints, with one film each', 'Right. Ultrasound sees the lining with no dose and no sedation. The film rules out bone disease and starts the record.'],
    ]),
    step('The film report reads: “Erosions of the carpal bones.” What do you do with that?', [['Carpal bones seen', '3 of 8'], ['Edges', 'ragged']], [
      ['+Compare with the other wrist and with an atlas of healthy bones at the age of 4 years', 'Right. Ragged edges are how young carpal bones look. The other side was the same.'],
      ['-Record erosive disease and start a biologic', 'This label would follow him for life, and it is wrong.'],
      ['-Order an MRI of the wrist under anesthesia tonight to count the erosions', 'There is no urgent question that MRI would answer.'],
    ]),
    step('Ultrasound of the knee. Which finding proves active arthritis?', [['Pouch above the kneecap', '7 mm dark layer that slides away'], ['Beneath it', 'gray fronds that stay'], ['Doppler', 'spots in the fronds and in the growing cartilage']], [
      ['-The Doppler spots in the growing cartilage of the kneecap and femur', 'Normal: young cartilage carries vessels.'],
      ['+Thick, fixed lining with Doppler inside it', 'Right. Doppler counts only within thickened lining.'],
      ['-The dark layer alone', 'Fluid says irritated, not why. A knock can do that.'],
    ]),
    step('He has JIA in two joints and gets steroid injections. Two years later the knee is quiet, but his mother says he chews on one side and his chin looks shifted. What picture?', [['Mouth opening', 'veers to the left'], ['Jaw pain', 'none']], [
      ['-None: he has no pain', 'The jaw joint is often silent while it is being damaged.'],
      ['-A dental panoramic film, because it is quick and shows the joint', 'It shows late bone loss, not inflammation.'],
      ['+MRI of both jaw joints with contrast', 'Right. MRI finds far more jaw inflammation than examination, and growth of the face depends on it.'],
    ]),
  ], 'In small children, know the normal first. Ragged carpal bones and vessels in cartilage are growth, not disease.', ['pres', 'pedus']),
  K(T3, 2, 'Four hands on one day', 'Dr. Adeyemi, 29, resident, reading films with you in clinic', [
    step('Film 1: knuckles 2 to 5 and both wrists narrow evenly, bites at the edge, gray bone near the joints, end joints clean. She says rheumatoid. Which feature should make her stop, if it were there?', [], [
      ['-Swelling of the soft tissue around the knuckles', 'Expected in any active arthritis.'],
      ['+Fluffy new bone beside the bites', 'Right. New bone points to psoriatic arthritis. Look at nails, scalp and navel.'],
      ['-Ulnar drift', 'It fits rheumatoid arthritis.'],
    ]),
    step('Film 2: a 66-year-old mechanic. Knuckles 2 and 3 are narrow on both sides with hooks of bone, and there is a white line in the wrist triangle. What do you add to the report?', [['Ferritin', 'never tested']], [
      ['-“Osteoarthritis of the hands from 40 years of manual work. No further action needed.”', 'Ordinary wear spares the knuckles. Their wear needs a reason.'],
      ['-“Seronegative rheumatoid arthritis.”', 'No erosions, no thin bone, and spurs are present.'],
      ['+“CPPD pattern. Check iron studies, calcium, magnesium.”', 'Right. Knuckles 2 and 3 with hooks are also the hand of hemochromatosis.'],
    ]),
    step('Film 3: fingers drift like rheumatoid hands, yet every bone edge is whole. The woman is 33, with a sun rash. What is this?', [], [
      ['+Lupus deformity from loose ligaments', 'Right. It straightens on the plate and does not erode. Look for protein in the urine today.'],
      ['-Early rheumatoid arthritis, before erosions appear', 'Drift this strong in rheumatoid disease comes with erosions.'],
      ['-Old fractures', 'There are no healed breaks.'],
    ]),
    step('Film 4: a 58-year-old man, 12 years of attacks, a bite beside the first toe joint with a lip, space kept. She wants a DECT to prove gout. What do you say?', [['Uric acid', '9.4 mg/dL', 'high'], ['Lump on the elbow', 'chalky, draining']], [
      ['-Yes: nothing counts without DECT', 'A crystal in the drained chalk is the reference test and costs nothing.'],
      ['+Look at the chalk under polarized light instead', 'Right. DECT would very likely be positive after 12 years, but it would not change the plan.'],
      ['-Yes: a positive scan will rule out infection in the draining lump', 'DECT cannot do that.'],
    ]),
    step('A year on, she asks which of the four people needs repeated films.', [], [
      ['-All four, every 3 months, so that no new erosion can be missed', 'Bone changes slowly. Dose is tiny, but time and money are not.'],
      ['-None: films are outdated', 'Films of hands and feet still show whether rheumatoid treatment holds.'],
      ['+The rheumatoid patient yearly; others for a new question', 'Right. A film is repeated when its answer could change treatment.'],
    ]),
  ], 'Same hand, four diseases: the site of the bite, the new bone and the map of joints decide.', ['handfilm', 'eular13', 'ogdie']),
];

export const DOMAIN: Domain = {
  sources,
  topics: [topic1, topic2, topic3],
  questions: [...q1, ...q2, ...q3],
  flashcards: [...f1, ...f2, ...f3],
  cases: [...k1, ...k2, ...k3],
  notConfirmed: [
    'The age formula for ESR (Miller 1983) was read in a 2018 review; the original page is a scan that could not be read.',
    'Ferritin over 10,000 ng/mL for HLH in children (90% sensitive, 96% specific) rests on 10 cases in one hospital, read in the abstract.',
    'The 2016 criteria for macrophage activation syndrome were read in the MSD Manual, not in the original paper.',
    'The ESR curves and tube in the tools are teaching models: directions are sourced, the exact millimeters are not measured data.',
    'Prevalence of ANA in healthy people by titer (Tan 1997) and its accuracy by titer for lupus (Leuchten 2018) were read in the abstracts.',
    'The accuracy of anti-dsDNA by method comes from one laboratory; brands differ widely.',
    'That JAK inhibitors lower CRP, and that JIA in a few joints often runs with normal ESR and CRP, is general teaching here without its own checked source.',
    'Dual-energy CT sensitivity by duration of gout comes from one center; its subgroup counts do not add up to the paper’s total.',
    'The loss of Doppler signal under heavy probe pressure, sedation needs for MRI by age, and marrow edema coming before erosion are general teaching here, not checked at a primary source.',
    'The EULAR 2013 imaging recommendations for rheumatoid arthritis were read in the abstract; the EULAR 2026 axial recommendation in a news report.',
  ],
};
