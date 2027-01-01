import type { CaseFile, CaseStep, Domain, Fact, Flashcard, Question, Source, Topic } from '../types';

// Rheumatoid arthritis: what it is and how to call it, activity scores and targets, damage.
const S = (id: string, label: string, year: number, url: string, note?: string): Source => ({ id: `ra-${id}`, label, year, url, ...(note ? { note } : {}) });
const F = (title: string, body: string, src: string[], extra: Pick<Fact, 'varies' | 'updated'> = {}): Fact => ({ title, body, src: src.map((s) => `ra-${s}`), ...extra });
const Q = (topic: string, n: number, stem: string, choices: string[], answer: number, why: string, src: string[]): Question => ({ id: `${topic}-${n}`, topic, stem, choices, answer, why, src: src.map((s) => `ra-${s}`) });
const C = (topic: string, cards: [string, string][]): Flashcard[] => cards.map(([front, back], i) => ({ id: `fc-${topic}-${i + 1}`, topic, front, back }));
type D = [string, string, ('high' | 'low')?];
/** A case step. The first letter of a choice marks it: "+" correct, "-" not. */
const step = (prompt: string, rows: D[], choices: [string, string][]): CaseStep => ({
  prompt, ...(rows.length ? { data: rows.map(([label, value, flag]) => ({ label, value, ...(flag ? { flag } : {}) })) } : {}),
  choices: choices.map(([t, feedback]) => ({ text: t.slice(1), feedback, ...(t[0] === '+' ? { correct: true } : {}) })),
});
const K = (topic: string, n: number, title: string, setting: string, steps: CaseStep[], takeaway: string, src: string[]): CaseFile => ({ id: `case-${topic}-${n}`, topic, title, setting, steps, takeaway, src: src.map((s) => `ra-${s}`) });

const sources: Source[] = [
  S('crit10', 'Aletaha D and others. 2010 rheumatoid arthritis classification criteria (ACR/EULAR). Arthritis Rheum 2010', 2010, 'https://doi.org/10.1002/art.27584', 'publisher page not opened; read as a copy of the paper on a university site'),
  S('crit87', 'Arnett FC and others. The 1987 revised criteria for the classification of rheumatoid arthritis. Arthritis Rheum 1988', 1988, 'https://doi.org/10.1002/art.1780310302', 'abstract only'),
  S('perf', 'Radner H and others. Performance of the 2010 ACR/EULAR criteria: systematic review. Ann Rheum Dis 2014', 2014, 'https://doi.org/10.1136/annrheumdis-2013-203284', 'abstract only'),
  S('ccp', 'Nishimura K and others. Meta-analysis: diagnostic accuracy of anti-CCP antibody and rheumatoid factor. Ann Intern Med 2007', 2007, 'https://doi.org/10.7326/0003-4819-146-11-200706050-00008', 'abstract only'),
  S('life', 'Crowson CS and others. The lifetime risk of adult-onset rheumatoid arthritis. Arthritis Rheum 2011', 2011, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3078757'),
  S('twin', 'van der Woude D and others. Heritability of ACPA-positive and ACPA-negative rheumatoid arthritis. Arthritis Rheum 2009', 2009, 'https://doi.org/10.1002/art.24385', 'abstract only'),
  S('smoke', 'Di Giuseppe D and others. Cigarette smoking and risk of rheumatoid arthritis: a dose-response meta-analysis. Arthritis Res Ther 2014', 2014, 'https://doi.org/10.1186/ar4498'),
  S('smokegene', 'Klareskog L and others. Smoking, HLA-DR shared epitope and immunity to citrullinated proteins. Arthritis Rheum 2006', 2006, 'https://doi.org/10.1002/art.21575', 'abstract only'),
  S('donors', 'Nielen MM and others. Specific autoantibodies precede the symptoms of rheumatoid arthritis. Arthritis Rheum 2004', 2004, 'https://doi.org/10.1002/art.20018', 'abstract only'),
  S('csa', 'van Steenbergen HW and others. EULAR definition of arthralgia suspicious for progression to rheumatoid arthritis. Ann Rheum Dis 2017', 2017, 'https://doi.org/10.1136/annrheumdis-2016-209846', 'abstract only'),
  S('strat', 'van Steenbergen HW and others. EULAR/ACR risk stratification criteria for rheumatoid arthritis in the arthralgia stage. Ann Rheum Dis 2025', 2025, 'https://doi.org/10.1016/j.ard.2025.01.021', 'abstract only; a correction appeared in 2026'),
  S('treat2', 'Krijbolder DI and others. Methotrexate in arthralgia at risk of rheumatoid arthritis (TREAT EARLIER). Lancet 2022', 2022, 'https://doi.org/10.1016/S0140-6736(22)01193-X', 'abstract only'),
  S('treat5', 'van Mulligen E and others. TREAT EARLIER: 5-year data. Lancet Rheumatol 2026', 2026, 'https://doi.org/10.1016/S2665-9913(26)00109-8', 'abstract only'),
  S('apippra', 'Cope AP and others. Abatacept in individuals at high risk of rheumatoid arthritis (APIPPRA). Lancet 2024', 2024, 'https://doi.org/10.1016/S0140-6736(23)02649-1', 'abstract only'),
  S('alto', 'Cope AP and others. Long-term outcomes of abatacept in individuals at risk (ALTO). Lancet Rheumatol 2026', 2026, 'https://doi.org/10.1016/S2665-9913(25)00371-6', 'abstract only'),
  S('ariaa', 'Rech J and others. Abatacept in individuals at high risk of rheumatoid arthritis (ARIAA). Lancet 2024', 2024, 'https://doi.org/10.1016/S0140-6736(23)02650-8', 'abstract only'),
  S('palin', 'Koskinen E and others. Palindromic rheumatism: long-term outcomes of 60 patients. J Rheumatol 2009', 2009, 'https://www.jrheum.org/content/jrheum/36/9/1873.full.pdf'),
  S('palin2', 'Ellingwood L and others. Palindromic rheumatism frequently precedes early rheumatoid arthritis. ACR Open Rheumatol 2019', 2019, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6917323'),
  S('late', 'Elderly-onset rheumatoid arthritis: characteristics and treatment options. Medicina 2023', 2023, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10608066/', 'review'),
  S('delay', 'van der Linden MP and others. Long-term impact of delay in assessment of patients with early arthritis. Arthritis Rheum 2010', 2010, 'https://doi.org/10.1002/art.27692', 'abstract only'),
  S('seroneg', 'Nordberg LB and others. Patients with seronegative RA have more inflammatory activity in an early cohort. Ann Rheum Dis 2017', 2017, 'https://doi.org/10.1136/annrheumdis-2015-208873', 'abstract only'),
  S('jia', 'Polyarticular juvenile idiopathic arthritis: epidemiology and management approaches (review, PMC4216020)', 2014, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4216020', 'review'),
  S('chik', 'Amaral JK and others. Chronic chikungunya arthritis and rheumatoid arthritis: what they have in common. Am J Med 2020', 2020, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7385732', 'review'),
  S('parvo', 'Servey JT and others. Clinical presentations of parvovirus B19 infection. Am Fam Physician 2007', 2007, 'https://www.aafp.org/pubs/afp/issues/2007/0201/p373.html', 'review'),
  S('iron', 'Wimalawansa SM, AlSamkari R. Hemochromatosis presenting as isolated knuckle osteoarthritis. Hand 2011', 2011, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3153628', 'case report with review'),
  S('poly', 'Polyarticular joint pain in adults: evaluation and differential diagnosis. Am Fam Physician 2023', 2023, 'https://www.aafp.org/pubs/afp/issues/2023/0100/polyarticular-joint-pain.html', 'review'),
  S('eular26', 'Smolen JS and others. EULAR recommendations for the management of rheumatoid arthritis: 2025 update. Ann Rheum Dis 2026', 2026, 'https://doi.org/10.1016/j.ard.2026.01.023', 'abstract only'),
  S('jama', 'Aletaha D, Smolen JS. Diagnosis and management of rheumatoid arthritis: a review. JAMA 2018', 2018, 'https://doi.org/10.1001/jama.2018.13103', 'abstract only'),
  S('meas', 'Johnson TM, Michaud K, England BR. Measures of rheumatoid arthritis disease activity. Arthritis Care Res 2020', 2020, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12444881'),
  S('acr19', 'England BR and others. 2019 update of the ACR recommended rheumatoid arthritis disease activity measures', 2019, 'https://www.feinberg.northwestern.edu/sites/firstdailylife/docs/acr_2019_recommended_ra_disease_activity_measures.pdf'),
  S('crpform', 'Trial analysis plan NCT05279417: DAS28-CRP and CDAI formulas and bands. ClinicalTrials.gov', 2022, 'https://cdn.clinicaltrials.gov/large-docs/17/NCT05279417/SAP_001.pdf', 'trial document that prints the formula'),
  S('sdai', 'Smolen JS and others. A simplified disease activity index for rheumatoid arthritis. Rheumatology 2003', 2003, 'https://doi.org/10.1093/rheumatology/keg072', 'abstract only'),
  S('cdai', 'Aletaha D and others. Acute phase reactants add little to composite indices: the CDAI. Arthritis Res Ther 2005', 2005, 'https://doi.org/10.1186/ar1740'),
  S('das28', 'Prevoo ML and others. Modified disease activity scores that include 28-joint counts. Arthritis Rheum 1995', 1995, 'https://doi.org/10.1002/art.1780380107', 'abstract only'),
  S('dascrp', 'Fleischmann R and others. How much do DAS28 ESR and CRP underestimate activity compared with SDAI? Ann Rheum Dis 2015', 2015, 'https://doi.org/10.1136/annrheumdis-2013-204920', 'abstract only'),
  S('rem22', 'Studenic P and others. ACR/EULAR remission criteria for rheumatoid arthritis: 2022 revision. Ann Rheum Dis 2023', 2023, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9811102'),
  S('t2t', 'Smolen JS and others. Treating rheumatoid arthritis to target: 2014 update. Ann Rheum Dis 2016', 2016, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4717393'),
  S('ticora', 'Grigor C and others. Tight control for rheumatoid arthritis (TICORA). Lancet 2004', 2004, 'https://doi.org/10.1016/S0140-6736(04)16676-2', 'abstract only'),
  S('best1', 'Goekoop-Ruiterman YP and others. Four treatment strategies in early rheumatoid arthritis (BeSt). Arthritis Rheum 2005', 2005, 'https://doi.org/10.1002/art.21405', 'abstract only'),
  S('best10', 'Ten years of treat-to-target therapy: the BeSt study. ACR meeting abstract', 2014, 'https://acrabstracts.org/abstract/10-years-of-treat-to-target-therapy-in-rheumatoid-arthritis-patients-the-best-study-clinical-and-radiological-outcomes/', 'meeting abstract, completers only'),
  S('arctic', 'Haavardsholm EA and others. Ultrasound in management of rheumatoid arthritis (ARCTIC). BMJ 2016', 2016, 'https://doi.org/10.1136/bmj.i4205'),
  S('taser', 'Dale J and others. Targeting ultrasound remission in early rheumatoid arthritis (TaSER). Ann Rheum Dis 2016', 2016, 'https://doi.org/10.1136/annrheumdis-2015-208941', 'abstract only'),
  S('il6', 'Schoels M and others. Remission cut-points for DAS28 under IL-6 pathway inhibition. Arthritis Res Ther 2017', 2017, 'https://link.springer.com/article/10.1186/s13075-017-1346-5'),
  S('fibro', 'Duffield SJ and others. Concomitant fibromyalgia in chronic inflammatory arthritis: meta-analysis. Rheumatology 2018', 2018, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6055651'),
  S('feet', 'van der Leeden M and others. Forefoot disease activity in patients in remission. Arthritis Res Ther 2010', 2010, 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC2875628/'),
  S('feet2', 'Kapral T and others. Remission by composite scores: are ankles and feet important? Arthritis Res Ther 2007', 2007, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2206375'),
  S('eros', 'Machold KP and others. Very recent onset rheumatoid arthritis: radiographic progression over the first years. Rheumatology 2007', 2007, 'https://doi.org/10.1093/rheumatology/kel237', 'abstract only'),
  S('svdh', 'van der Heijde D. How to read radiographs according to the Sharp/van der Heijde method. J Rheumatol 2000', 2000, 'https://pubmed.ncbi.nlm.nih.gov/10648051/', 'abstract only'),
  S('svdh2', 'Trial analysis plan NCT02149121: modified Sharp score ranges and SDAI. ClinicalTrials.gov', 2015, 'https://cdn.clinicaltrials.gov/large-docs/21/NCT02149121/SAP_001.pdf', 'trial document that states the ranges'),
  S('film', 'van der Heijde D. Structural damage in rheumatoid arthritis as visualized through radiographs. Arthritis Res 2002', 2002, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3238218'),
  S('hand', 'Reconstructive surgery of the rheumatoid hand and wrist: deformities and tendons (review, PMC3040243)', 2011, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3040243', 'review'),
  S('hand10', 'Hand deformities in rheumatoid arthritis over ten years: cluster study (PMC7913439)', 2021, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7913439'),
  S('boden', 'Boden SD and others. Rheumatoid arthritis of the cervical spine: predictors of paralysis and recovery. J Bone Joint Surg Am 1993', 1993, 'https://doi.org/10.2106/00004623-199309000-00004', 'abstract only'),
  S('neck', 'Cervical spine involvement in rheumatoid arthritis: review. Rheumatol Int 2022', 2022, 'https://link.springer.com/article/10.1007/s00296-022-05239-5', 'review'),
  S('necktime', 'Zhang T, Pope J. Cervical spine involvement in rheumatoid arthritis over time: meta-analysis. Arthritis Res Ther 2015', 2015, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4449959'),
  S('neckor', 'Cervical spine radiographs in patients with rheumatoid arthritis undergoing anesthesia. J Clin Rheumatol 2012', 2012, 'https://doi.org/10.1097/RHU.0b013e318247bb0d', 'abstract only'),
  S('haq', 'Critical difference of the Health Assessment Questionnaire in rheumatoid arthritis (PMC6902502)', 2019, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6902502'),
  S('work', 'Allaire S and others. Contemporary prevalence and incidence of work disability associated with rheumatoid arthritis in the US', 2008, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3641514'),
  S('sarah', 'Lamb SE and others. Exercises to improve function of the rheumatoid hand (SARAH). Lancet 2015', 2015, 'https://doi.org/10.1016/S0140-6736(14)60998-3', 'abstract only'),
  S('cvd', 'Avina-Zubieta JA and others. Risk of incident cardiovascular events in rheumatoid arthritis: meta-analysis. Ann Rheum Dis 2012', 2012, 'https://doi.org/10.1136/annrheumdis-2011-200726', 'abstract only'),
  S('death', 'Zhang Y and others. Improved survival in rheumatoid arthritis: population-based cohort. Ann Rheum Dis 2017', 2017, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5182185'),
];

/* ───────────── 1. ra-diagnosis ───────────── */
const dx: Topic = {
  id: 'ra-diagnosis', name: 'What rheumatoid arthritis is and how to call it', short: 'Diagnosis', pillar: 'ra', hue: 352, icon: 'Hand',
  oneLiner: 'Swollen small joints on both sides for six weeks, and nothing that explains them better.',
  bigIdeas: [
    'Rheumatoid arthritis is an immune attack on the joint lining. The swollen lining eats cartilage and bone.',
    'The disease starts years before the first swollen joint. Half of patients have antibodies in stored blood taken years earlier.',
    'You need one truly swollen joint to begin. Pain without swelling is a risk stage, not the disease.',
    'The 2010 points sort patients for studies. They help you think, but the diagnosis is yours, after you ask what else it could be.',
    'Seronegative means both antibodies are negative. It does not mean mild.',
    'Twelve weeks matter. People seen later have more joint damage and less chance of life without drugs.',
  ],
  tools: ['ra-points', 'before-the-joint', 'pannus-time', 'ra-or-mimic'],
  facts: [
    F('The words', '- Synovium: the thin lining that makes joint fluid. Synovitis: that lining inflamed. You feel it as soft, boggy swelling.\n- Pannus: synovium grown thick, creeping over cartilage and into bone.\n- RF (rheumatoid factor): an antibody against the tail of IgG.\n- ACPA: antibodies against proteins in which arginine was turned into citrulline. The usual test is anti-CCP.\n- Shared epitope: a short stretch common to several HLA-DR genes that raise the risk.\n- MCP, PIP, DIP: knuckle, middle and end finger joints. MTP: the ball of the foot.\n- ULN: upper limit of normal of your lab.', ['crit10', 'smokegene']),
    F('Who gets it', 'Over a lifetime 3.6 of 100 US women and 1.7 of 100 men (Minnesota data). Twin studies put the inherited share at about 66%. The shared epitope explains 18% of that share in ACPA-positive disease and only 2.4% in ACPA-negative disease: two diseases with one name, at least in their genes.', ['life', 'twin']),
    F('Smoke and genes', 'Smoking for 1 to 10 pack-years raises the risk by 26%. Past 20 pack-years it is about double and rises no further. In people with two shared epitope copies who had smoked, risk was 21 times that of nonsmokers without the gene. Smoke turns lung proteins into citrullinated ones, and the gene presents them to T cells. Quitting is the one cause a patient can change.', ['smoke', 'smokegene']),
    F('From lining to erosion', 'T cells and B cells gather in the lining. TNF and interleukin 6 drive swelling, fever and the liver’s CRP. Fibroblasts of the lining turn invasive and form pannus. Osteoclasts dig bone where the lining touches it bare: at the joint margin, where no cartilage covers it. That is why the first bite on a film sits at the edge.', ['jama']),
    F('Years before the joints', 'In stored samples from 79 Dutch blood donors who later got the disease, 49% had RF or anti-CCP before any symptom, a median of 4.5 years ahead (up to 13.8). Among control samples 1.1% had RF and 0.6% anti-CCP. A positive test in a well person means higher risk, not disease. Do not treat it.', ['donors']),
    F('Pain before swelling', 'Clinically suspect arthralgia: joint pain that a rheumatologist thinks will become arthritis. The clues:\n- under 1 year, knuckles painful\n- morning stiffness 60 minutes or more, worst early in the morning\n- a parent, brother, sister or child with the disease\n- cannot make a full fist, knuckles hurt when squeezed\nThe 2025 EULAR/ACR risk score uses six items: stiffness, swelling the patient reports, fist, CRP, RF, ACPA. Its accuracy (area under the curve) is 0.80, and 0.87 with MRI. Ultrasound added nothing.', ['csa', 'strat'], { updated: 'New 2025' }),
    F('Can it be stopped early?', '- Methotrexate for a year after one steroid injection (TREAT EARLIER, 236 people): arthritis at 2 years 19 vs 18 of 100. Less pain and better function, but not prevention.\n- At 5 years, in the ACPA-negative people at raised risk: 3 of 35 vs 10 of 31 had rheumatoid arthritis. In the ACPA-positive: 18 of 31 vs 15 of 23, no clear difference.\n- Abatacept for a year (APIPPRA, 213 people): 6 vs 29 of 100 at 1 year, 25 vs 37 at 2 years. The curves then drew closer: a delay, not a cure. Six months of it (ARIAA, 98 people): 35 vs 57 at 18 months.\nNo drug is approved for this stage.', ['treat2', 'treat5', 'apippra', 'alto', 'ariaa'], { updated: 'Updated 2026', varies: true }),
    F('The usual start', 'Weeks to months of pain and stiffness in MCP, PIP, wrist and MTP joints, the same groups on both sides. Morning stiffness lasts an hour or more. The end finger joints and lower back stay free. Squeeze across the knuckles and the balls of the feet: tenderness there is the quickest screen. Any newly swollen joint for more than a few weeks goes to rheumatology now, not after the blood tests.', ['poly', 'crit87', 'delay']),
    F('Other ways in', '- Palindromic: one joint flares for hours to days, then clears fully. Of 60 patients followed for decades, 40 developed rheumatoid arthritis, nearly all within 10 years. Of people with new disease, 42 in 100 recall such episodes.\n- After 60: about a third of cases. Men nearly as often as women, sudden start, shoulders, weight loss. About a quarter look like [[polymyalgia]].\n- Children: rheumatoid factor in a child with 5 or more joints has its own name, RF-positive polyarticular juvenile arthritis: 3 of 100 children with juvenile arthritis, mostly girls of 10 to 13. It behaves like the adult disease ([[jia-types]]).', ['palin', 'palin2', 'late', 'jia']),
    F('The 2010 points', 'Entry: at least one swollen joint, and no better explanation. Then add; 6 of 10 is definite.\n- Joints (tender or swollen both count): one large 0, 2 to 10 large 1, 1 to 3 small 2, 4 to 10 small 3, more than 10 with a small one 5\n- Antibodies: both negative 0; either up to 3 times ULN 2; either above that 3\n- CRP or ESR raised: 1\n- Six weeks or longer: 1\nSmall: MCP, PIP, thumb IP, wrist, MTP 2 to 5. Not counted: DIP, thumb base, big toe base. Typical erosions with a fitting story count as the disease without points.', ['crit10']),
    F('How good are the points?', 'Pooled sensitivity 82%, specificity 61%. The 1987 list (4 of 7: morning stiffness, 3 areas, hands, symmetry, nodules, RF, film changes) was more specific but asked for signs of late disease. The new points catch more people early and catch more who do not have it. A score under 6 can rise later: count again at the next visit.', ['perf', 'crit87', 'crit10']),
    F('The antibody tests', 'Anti-CCP: sensitivity 67%, specificity 95%, so a positive likelihood ratio near 13. RF: 69% and 85%, ratio near 4.6. RF is also positive in hepatitis C, Sjögren disease and older healthy people ([[autoantibodies]]). One of the two positive is seropositive. About one patient in three has a normal result: the joints decide. Seronegative disease is not milder at the start: in a Norwegian early cohort these patients had 17 swollen joints against 8, partly because the points ask more joints of them.', ['ccp', 'crit10', 'seroneg']),
    F('What else it could be', '- Parvovirus: same joints, RF may be positive, gone in about 3 weeks. IgM proves it.\n- Chikungunya: travel and fever; over 40% still ache after 3 months.\n- Psoriatic: end joints, whole swollen digits, nails, scalp ([[psoriatic-arthritis]]).\n- Lupus: joints hurt but films stay clean, plus rash, blood or urine changes ([[lupus-diagnosis]]).\n- [[cppd]] and hemochromatosis: second and third knuckles, hook-shaped spurs, chalk lines.\n- Osteoarthritis: hard bony end joints, short stiffness.\nBaseline: CBC, creatinine, liver tests, CRP, ESR, RF, anti-CCP, hepatitis B and C, films of hands and feet.', ['parvo', 'chik', 'poly', 'iron']),
  ],
  traps: [
    'Calling RF-negative, anti-CCP-positive disease seronegative. One positive antibody makes it seropositive.',
    'Counting end finger joints, thumb bases or big toe bases toward the points.',
    'Scoring points in a person with pain but no swollen joint. The entry rule fails first.',
    'Labeling three weeks of parvovirus arthritis as rheumatoid because the rheumatoid factor is positive.',
    'Waiting for antibody results before the referral. Damage starts in the first months.',
    'Treating a positive anti-CCP in a person with no symptoms.',
  ],
};
const dxQ: Question[] = [
  Q('ra-diagnosis', 1, 'A 44-year-old woman has had swollen MCP 2 and 3 and both wrists for 9 weeks (6 small joints). Anti-CCP is 5 times the upper limit, RF negative, CRP 24 mg/L. How many 2010 points?', ['6', '7', '8', '9'], 2, 'Four to 10 small joints give 3, a high antibody 3, a raised CRP 1 and more than 6 weeks 1: total 8. The negative RF takes nothing away, because the higher of the two antibodies counts. A total of 7 would fit if the antibody were only up to 3 times normal.', ['crit10']),
  Q('ra-diagnosis', 2, 'The same patient asks what "seronegative" means. Which result would make her disease seronegative?', ['A negative rheumatoid factor alone', 'A negative ANA', 'Both RF and anti-CCP negative', 'A normal CRP and ESR'], 2, 'Seronegative needs both antibodies to be negative. A lone negative RF with a positive anti-CCP is seropositive disease with a higher risk of erosions. ANA and CRP answer other questions.', ['crit10', 'ccp']),
  Q('ra-diagnosis', 3, 'A 33-year-old teacher has 16 days of symmetric pain and swelling of PIP and MCP joints. Two children in her class had red cheeks and a rash. RF is weakly positive, CRP normal. What is the best next step?', ['Parvovirus IgM, review in weeks', 'Methotrexate with folic acid from today', 'Films every month', 'HLA-DR typing', 'Prednisone 60 mg'], 0, 'Parvovirus copies the joint pattern and can turn the RF positive, yet most clear in about three weeks. Her duration is also under six weeks. Methotrexate would treat a disease she probably does not have, and HLA typing does not separate the two.', ['parvo']),
  Q('ra-diagnosis', 4, 'A 29-year-old man whose mother has rheumatoid arthritis had an anti-CCP test at a health fair: strongly positive. He feels well and no joint is tender or swollen. What do you tell him?', ['He has early disease and needs treatment', 'The test must be a false positive, since no joint is swollen', 'Raised risk: do not smoke, return if joints swell', 'He should have an MRI of both hands every 3 months'], 2, 'Antibodies can appear years before the disease, so the result is a risk marker. No swelling means no diagnosis and no approved drug. Smoking is the risk he can change. Calling the test false would remove the safety net he needs.', ['donors', 'smoke']),
  Q('ra-diagnosis', 5, 'A 58-year-old man has pain in the second and third knuckles of both hands. Films show hook-shaped spurs on the metacarpal heads and a chalk line in the wrist cartilage. RF and anti-CCP are negative. Which test helps most?', ['Anti-Sm and anti-DNA antibodies', 'Repeat RF and anti-CCP in 3 months', 'Parvovirus IgM', 'Transferrin saturation, ferritin'], 3, 'Second and third knuckles with hooks and chondrocalcinosis point to hemochromatosis, and iron tests find it. Rheumatoid arthritis bites the bone margin; it does not build hooks. Repeating RF delays the diagnosis of a treatable liver and heart risk.', ['iron']),
  Q('ra-diagnosis', 6, 'A 12-year-old girl has 7 swollen joints for 4 months. RF is positive twice, 3 months apart, and anti-CCP is positive. How should this be named?', ['Oligoarticular juvenile arthritis', 'RF-positive polyarticular juvenile arthritis', 'Systemic juvenile arthritis (Still disease)', 'Adult rheumatoid arthritis with onset in childhood'], 1, 'Five or more joints in the first 6 months with two positive RF tests 3 months apart define RF-positive polyarticular juvenile arthritis. It behaves like the adult disease and needs early strong treatment. The 2010 adult points were not built for children, and oligoarticular means 4 joints or fewer.', ['jia']),
  Q('ra-diagnosis', 7, 'A 71-year-old man woke two weeks ago with painful, stiff shoulders and swollen wrists and knuckles. ESR 78, anti-CCP high. He was given the label polymyalgia rheumatica. Which finding argues most for rheumatoid arthritis?', ['His age and the sudden start', 'Swollen knuckles and anti-CCP', 'The ESR of 78 mm/h', 'The stiff and painful shoulders'], 1, 'After 60 the disease often starts suddenly and in the shoulders, so it copies polymyalgia. Small-joint swelling with anti-CCP separates them. Age, ESR and shoulder pain fit both.', ['late']),
];
const dxCards = C('ra-diagnosis', [
  ['Pannus', 'Overgrown inflamed joint lining that creeps over cartilage and digs into bone at the joint margin'],
  ['ACPA (anti-CCP)', 'Antibodies to citrullinated proteins. Sensitivity 67%, specificity 95% for rheumatoid arthritis'],
  ['Seronegative rheumatoid arthritis', 'RF and anti-CCP both negative. Not milder at the start: more swollen joints in an early cohort'],
  ['2010 criteria: the entry rule', 'At least one joint with definite swelling, and no better explanation. Then 6 of 10 points'],
  ['2010 criteria: joints that never count', 'End finger joints (DIP), thumb base (first CMC), big toe base (first MTP)'],
  ['2010 joint points', 'One large 0; 2 to 10 large 1; 1 to 3 small 2; 4 to 10 small 3; over 10 with a small one 5'],
  ['High-positive antibody', 'More than 3 times the upper limit of normal: 3 points. Lower positives: 2'],
  ['Palindromic rheumatism', 'Attacks in one joint for hours to days with full recovery; about two thirds became rheumatoid arthritis'],
  ['Why 12 weeks?', 'Seen later: 1.3 times the joint destruction over 6 years and a lower chance of drug-free remission'],
  ['RF-positive polyarticular juvenile arthritis', '5 or more joints in 6 months, RF positive twice 3 months apart; mostly girls of 10 to 13'],
]);
const dxCases: CaseFile[] = [
  K('ra-diagnosis', 1, 'The baker who cannot close her fist', 'Family medicine clinic, Lake Worth. A 41-year-old baker, two school-age children, no insurance until last month.', [
    step('Her hands have been stiff until 10 in the morning for 8 weeks. She drops trays. Which part of the examination comes first?', [['Morning stiffness', '2 to 3 hours', 'high'], ['Smoking', '14 pack-years', 'high'], ['Temperature', '98.4 °F (36.9 °C)']], [
      ['-Reflexes, strength and feeling in both arms', 'Weakness from nerves is possible, but two hours of morning stiffness points to the joints.'],
      ['+Feel hands and feet for boggy swelling', 'Right. One truly swollen joint opens the whole diagnosis. Squeeze the knuckles and the balls of the feet as well.'],
      ['-Straight leg raise', 'Nothing in the story points to the back.'],
      ['-Tender points over the whole body', 'Pain all over without swelling is a later question.'],
    ]),
    step('Swollen and tender: MCP 2 and 3 on both sides, both wrists, right MTP 3. Which tests now?', [['Swollen joints', '7', 'high'], ['DIP joints', 'normal'], ['Skin and nails', 'normal']], [
      ['-ANA panel', 'Without rash, ulcers or blood changes a broad panel mostly gives false alarms.'],
      ['-MRI of both hands and wrists with contrast, then an ANA panel with every subset', 'Swelling is already plain to the hand. MRI adds cost, not the diagnosis.'],
      ['+RF, anti-CCP, CRP, ESR, CBC, liver, kidney, hepatitis B and C, films', 'Right. They score the disease, look for mimics and give the baseline for methotrexate and for later films.'],
      ['-Uric acid only', 'Seven symmetric small joints is not how a first gout attack looks.'],
    ]),
    step('Results are back. How many 2010 points does she have?', [['Anti-CCP', '148 U/mL (normal under 20)', 'high'], ['RF', '22 IU/mL (normal under 14)', 'high'], ['CRP', '19 mg/L', 'high'], ['Films', 'no erosion']], [
      ['-5: she needs another visit', 'The high anti-CCP alone gives 3, and the small joints another 3.'],
      ['-10 of 10', 'Ten would need more than 10 joints.'],
      ['-6: the RF is only slightly raised', 'Take the higher antibody. Anti-CCP is over 7 times normal, so it earns 3.'],
      ['+8 of 10', 'Right: 7 small joints 3, high antibody 3, CRP 1, duration 1.'],
    ]),
    step('The first rheumatology slot is in 11 weeks. What do you do?', [], [
      ['-Wait for the slot: 11 weeks is still inside the 12-week window', 'She has already used 8. Late assessment goes with more damage.'],
      ['+Call the rheumatologist today', 'Right. Name the swollen joints and the anti-CCP. Ask what to start meanwhile: methotrexate needs her labs, and a plan for pregnancy.'],
      ['-Give ibuprofen until then and nothing else', 'It eases pain and leaves the lining free to dig.'],
      ['-Repeat all antibodies first', 'The numbers will not change the plan.'],
    ]),
    step('Two years later she is in remission on methotrexate. She has started to smoke again. What do you say?', [['Swollen joints', '0'], ['Films', 'no erosion']], [
      ['-Nothing: the joints are fine', 'Smoking was part of the cause and her heart risk is raised by the disease.'],
      ['-The disease will return at once and the drugs will stop working for good', 'That is not known, and a threat does not help her stop.'],
      ['+It feeds the disease and heart risk; offer help now', 'Right. Offer nicotine replacement or varenicline and a quit line, today.'],
      ['-Switch to cigars', 'It is the same smoke.'],
    ]),
  ], 'Hands first, blood second, phone third. Eight weeks of swelling with a high anti-CCP is an urgent call.', ['crit10', 'delay', 'smoke', 'cvd']),
  K('ra-diagnosis', 2, 'Eleven years old, too stiff for the piano', 'Pediatric clinic, Wellington. An 11-year-old girl with her grandmother.', [
    step('For 5 months she has been slow in the morning and has given up the piano. The school wrote "growing pains". What does not fit growing pains?', [['Height', 'fell from the 50th to the 35th percentile', 'low'], ['Morning stiffness', '90 minutes', 'high']], [
      ['-She is a girl', 'Growing pains occur in girls and boys.'],
      ['+Pain and stiffness in the morning', 'Right. Growing pains come at night, in both legs, and are gone by morning.'],
      ['-Both sides of the body are affected', 'Growing pains also affect both sides.'],
      ['-Her age', 'Growing pains can reach this age.'],
    ]),
    step('You find 9 swollen joints: both wrists, MCP 2 and 3 on both sides, PIP 3 on both sides, left ankle. She has no rash and no fever. What do you order?', [['Hemoglobin', '10.4 g/dL', 'low'], ['ESR', '52 mm/h', 'high']], [
      ['-Nothing: refer and wait', 'Referral is right, but simple tests now speed it and look for leukemia and infection.'],
      ['-Throat culture only', 'Months of fixed swelling is not rheumatic fever, which moves from joint to joint.'],
      ['-Bone marrow today, before any other test, because of the anemia', 'Save it for low counts, night pain or bone tenderness.'],
      ['+CBC with smear, CRP, RF, anti-CCP, ANA', 'Right. The smear guards against leukemia, RF and anti-CCP name the type, and ANA sets the eye screening plan.'],
    ]),
    step('RF is positive and again positive 3 months later. Anti-CCP is high. The films show one small erosion. What does this type mean?', [['RF', '96 IU/mL, twice', 'high'], ['Anti-CCP', 'over 200 U/mL', 'high']], [
      ['+It acts like adult rheumatoid arthritis and needs strong early treatment', 'Right. In older series few such children reached lasting remission without drugs: 6 of 100 at 10 years.'],
      ['-It is mild and fades in puberty', 'This is the type least likely to fade.'],
      ['-The RF is a chance finding and the erosion is an old injury from piano or sport', 'Two positive tests with a high anti-CCP are not chance.'],
      ['-She needs no more eye checks', 'Eye risk is lower in this type but the schedule still applies.'],
    ]),
    step('Her grandmother asks whether the girl should stop sports and stay home on bad days.', [], [
      ['-Yes, joints need rest until the tests are normal', 'Rest weakens muscle and thins bone.'],
      ['-Only contact sports, which are forbidden for life in this disease', 'No joint disease of this kind calls for a lifelong ban in advance.'],
      ['+No: school and movement stay, with a plan for bad mornings', 'Right. A school letter for a late start, a keyboard and a second set of books keeps her in class.'],
      ['-She should decide alone', 'At 11 she takes part, and adults keep the plan running.'],
    ]),
    step('Four years later she is well on methotrexate and adalimumab. What must not be missed now that she is 15?', [['Swollen joints', '0'], ['Height', 'back on the 48th percentile']], [
      ['-A second RF to see whether it has gone', 'RF does not guide treatment once the type is known.'],
      ['+Talks on contraception and alcohol; adult care plan', 'Right. Time alone with her is part of each visit from now on.'],
      ['-A yearly MRI of all joints', 'Examination and symptoms lead; imaging answers questions.'],
      ['-Stopping all drugs at 16, once she has been well for a year in a row', 'This type flares often when drugs stop. Any reduction is slow and joint by joint.'],
    ]),
  ], 'Morning stiffness is never growing pains. Two positive RF tests and 5 joints name a child’s form of the adult disease.', ['jia', 'crit10']),
];

/* ───────────── 2. ra-activity ───────────── */
const act: Topic = {
  id: 'ra-activity', name: 'Counting activity and treating to a target', short: 'Activity', pillar: 'ra', hue: 20, icon: 'Gauge',
  oneLiner: 'Count 28 joints, add two global scores, write the number down, and change treatment until it is low.',
  bigIdeas: [
    'What you count, you treat. Clinics that measure and adjust every month reach remission far more often.',
    'The CDAI needs no blood test: four numbers added in your head, before the patient leaves.',
    'Look at the parts, not only the sum. Swollen joints and CRP mean inflammation. Tender joints and global scores also rise with pain from other causes.',
    'Three months to improve, six months to reach the target. Otherwise change.',
    'Every score has a blind spot: feet, drugs that switch off CRP, fibromyalgia.',
    'Remission now allows a patient global of 2 out of 10, because a perfect 1 failed too many well people.',
  ],
  tools: ['das-bench', 'count-drill', 'target-year', 'score-trap'],
  facts: [
    F('The words', '- TJC28 and SJC28: tender and swollen counts over 28 joints: shoulders, elbows, wrists, MCP 1 to 5, thumb IP, PIP 2 to 5, knees.\n- Patient global (PtGA): the patient’s own rating of the disease, 0 to 10 or 0 to 100.\n- Assessor global: yours, 0 to 10.\n- Composite score: several measures in one number.\n- Treat to target: agree on a number, measure often, change treatment until you are there.\n- Remission: no meaningful inflammation left. Low disease activity: next best.', ['meas', 't2t']),
    F('CDAI: the one for the exam room', 'Tender 28 + swollen 28 + patient global (0 to 10) + assessor global (0 to 10). Range 0 to 76.\n- Remission 2.8 or less\n- Low over 2.8 to 10\n- Moderate over 10 to 22\n- High over 22\nExample: 4 tender, 3 swollen, globals 4 and 3 make 14, moderate. It tracks DAS28 closely (r about 0.9) with no lab wait.', ['cdai', 'acr19']),
    F('SDAI: add the CRP', 'CDAI plus CRP in mg/dL. Range 0 to 86; bands 3.3, 11 and 26. Mind the unit: many labs report mg/L, and 20 mg/L is 2 mg/dL. The wrong unit turns a moderate score into a high one.', ['sdai', 'acr19', 'svdh2']),
    F('DAS28: the one in the trials', 'With ESR: 0.56 × √tender + 0.28 × √swollen + 0.70 × ln(ESR) + 0.014 × patient global (0 to 100).\nWith CRP in mg/L: the same joint and global terms + 0.36 × ln(CRP + 1) + 0.96.\nBands: under 2.6 remission, under 3.2 low, up to 5.1 moderate, over 5.1 high.', ['meas', 'crpform', 'acr19', 'das28']),
    F('What the formula hides', 'Roots and logs squeeze the top. The first tender joint adds 0.56, the tenth only 0.09. A tender joint weighs twice as much as a swollen one. ESR going from 10 to 20 adds 0.49, as much as going from 40 to 80. The acute-phase part explains 15% of the spread of DAS28 and 5% of SDAI.', ['meas', 'cdai']),
    F('ESR and CRP versions are not twins', 'The CRP version reads lower. The cut that matches ESR remission (2.6) is about 2.4, and for low activity (3.2) about 2.9. Neither matches SDAI remission. Use one version for one patient and write which.', ['dascrp']),
    F('Remission, 2022 version', 'Either all four: tender 1 or less, swollen 1 or less, CRP 1 mg/dL or less, patient global 2 or less of 10 (Boolean 2.0). Or an index: SDAI 3.3 or less, CDAI 2.8 or less. The old limit for the patient global was 1. The change raised remission from 14.8 to 20.6 of 100 in early disease and still predicted stable films and good function. DAS28 under 2.6 is not in the definition: too many swollen joints can hide under it.', ['rem22', 't2t'], { updated: 'Updated 2022' }),
    F('The rhythm', '- High or moderate activity: see the patient every month, at the latest every 3 months.\n- Adjust drugs at least every 3 months until the target is reached.\n- By 3 months aim for the score to be halved; by 6 months for the target.\n- Stable at target: every 6 months.\nThe 2025 EULAR update keeps this: add a biologic when methotrexate is not enough after 3 to 6 months. The drugs are on [[ra-treatment]].', ['t2t', 'jama', 'eular26'], { updated: 'Updated 2026' }),
    F('Proof: TICORA', 'In 111 patients in Glasgow, monthly visits with a fixed rule (score high: step up) were compared with usual care for 18 months. Remission (44-joint DAS under 1.6): 65 vs 16 of 100. Mean fall in DAS 3.5 vs 1.9. Same drugs were open to both groups. The rule made the difference, at no higher cost.', ['ticora']),
    F('Ten years of target: BeSt', 'In 508 patients drugs were changed every 3 months whenever the 44-joint DAS was over 2.4. Among the 314 still in the study at 10 years, 53% were in remission and 15% needed no drug. Median film damage grew by only 1.5 to 3.0 points in the whole decade.', ['best1', 'best10']),
    F('Does ultrasound help steer?', 'It shows more inflammation than your fingers, but steering by it did not help. ARCTIC (238 people): good outcome in 22 vs 19 of 100. TaSER (111 people): more drugs, no less erosion. Use ultrasound when your hands are in doubt, not at each visit.', ['arctic', 'taser']),
    F('Blind spots', '- Feet: 28 joints leave out ankles and toes. In one cohort 40% of people in DAS28 remission had a painful or swollen MTP joint; in another only 2.4% had swelling there. Take the socks off.\n- IL-6 blockers (tocilizumab, sarilumab) switch off CRP and ESR. With DAS28-ESR under 2.2, only 30% met CDAI remission, and up to 13 joints were still swollen. Use CDAI.\n- Fibromyalgia: in 21% of patients. It lifts DAS28 by 1.24, through tender joints and the global, with a normal ESR ([[fibromyalgia]]).', ['feet', 'feet2', 'il6', 'fibro'], { varies: true }),
    F('Scores without joints, and children', 'RAPID3 adds three patient answers, each 0 to 10: function, pain, global. Over 12 is high, 3 or less near remission. It fits the waiting room or a video visit, but cannot tell swelling from pain. Under 16, use the juvenile score (JADAS) and look at every joint: jaw, neck, ankles and toes ([[jia-treatment]]).', ['acr19', 'meas', 'jia']),
  ],
  traps: [
    'Putting CRP in mg/L into the SDAI.',
    'Calling DAS28 remission in a person on tocilizumab without looking at the joints.',
    'Stepping up a biologic for 14 tender and no swollen joints.',
    'Examining 28 joints and leaving the shoes on.',
    'Switching between DAS28-ESR and DAS28-CRP and reading the difference as change.',
    'Accepting "a bit better" at three visits in a row without a number.',
  ],
};
const actQ: Question[] = [
  Q('ra-activity', 1, 'A 52-year-old man has 6 tender and 4 swollen joints of 28, patient global 5 and your global 4 (0 to 10). What is his CDAI and band?', ['10, low', '19, moderate', '19, high activity', '24, high'], 1, '6 + 4 + 5 + 4 = 19. Moderate runs from over 10 to 22. High begins above 22, so 19 is not there yet; low ends at 10.', ['cdai', 'acr19']),
  Q('ra-activity', 2, 'TJC28 is 5, SJC28 is 5, both globals are 4, and the lab reports CRP 20 mg/L. What is the SDAI?', ['38', '18', '28', '20'], 3, 'SDAI takes CRP in mg/dL, and 20 mg/L is 2 mg/dL: 5 + 5 + 4 + 4 + 2 = 20, moderate. The answer 38 comes from the wrong unit and would push treatment for no reason. The answer 18 is the CDAI.', ['sdai', 'svdh2']),
  Q('ra-activity', 3, 'A woman on tocilizumab has DAS28-ESR 2.3 (ESR 2). You find 5 swollen joints. What do you conclude?', ['She is in remission and can taper', 'The laboratory made an error with the ESR', 'The drug hides the ESR; use CDAI', 'She has fibromyalgia'], 2, 'Blocking interleukin 6 stops the liver making acute-phase proteins, so ESR and CRP fall whatever the joints do. CDAI ignores both. Five swollen joints are active disease. Fibromyalgia gives tender, not swollen, joints.', ['il6']),
  Q('ra-activity', 4, 'A 47-year-old woman on methotrexate and adalimumab has 16 tender, 0 swollen joints, patient global 8, CRP 2 mg/L, poor sleep and pain all over. DAS28 is 4.4. Best next step?', ['Switch to a biologic of another class', 'Look for fibromyalgia', 'Prednisone 20 mg', 'Double the methotrexate'], 1, 'All of the score comes from tenderness and the global; nothing shows inflammation. Fibromyalgia is present in about 1 of 5 patients and adds about 1.2 points. More immune suppression brings infection risk and no relief.', ['fibro']),
  Q('ra-activity', 5, 'Three months after starting methotrexate at full dose, the CDAI has gone from 34 to 30. What does treat to target ask for?', ['Wait until month 12', 'Repeat RF', 'Change treatment now', 'Stop: the drug has failed all patients like this'], 2, 'At 3 months the score should be about half; 34 to 30 is almost no change. Drugs are adjusted at least every 3 months until the target. Waiting a year lets erosions form, and RF does not follow activity.', ['t2t', 'jama']),
  Q('ra-activity', 6, 'A patient has 1 tender joint, 0 swollen, CRP 0.4 mg/dL and a patient global of 1.8 out of 10. Which statement is right?', ['Remission by the 2022 Boolean rule', 'Not in remission: a global over 1 excludes it', 'Remission only if DAS28 is under 2.6', 'Cannot be judged without ultrasound'], 0, 'The 2022 revision allows a patient global of 2. All four items are met. The limit of 1 was the 2011 rule. DAS28 is not part of the definition, and steering by ultrasound did not improve outcomes.', ['rem22', 'arctic']),
  Q('ra-activity', 7, 'In TICORA, what did the group with 65% remission get that the other group (16%) did not?', ['Biologic drugs from the first month on', 'Monthly scores and a rule to step up', 'Hospital admission for each flare', 'A higher first dose of methotrexate'], 1, 'Both groups could have the same conventional drugs. The difference was monthly measurement with a rule that forced a change while the score was high. Biologics were not the tested step.', ['ticora']),
];
const actCards = C('ra-activity', [
  ['The 28 joints', 'Shoulders, elbows, wrists, MCP 1 to 5, thumb IP, PIP 2 to 5, knees. No ankles, feet, hips or DIP'],
  ['CDAI bands', 'Remission 2.8 or less; low to 10; moderate to 22; high above 22'],
  ['SDAI bands', '3.3, 11, 26. CRP in mg/dL'],
  ['DAS28 bands', 'Under 2.6 remission; under 3.2 low; to 5.1 moderate; over 5.1 high'],
  ['Boolean 2.0', 'Tender, swollen and CRP (mg/dL) each 1 or less, patient global 2 or less of 10'],
  ['Treat to target: the two dates', 'Halved by 3 months, at target by 6 months'],
  ['Visit rhythm', 'Every 1 to 3 months while active; every 6 months when stable at target'],
  ['Score to use on an IL-6 blocker', 'CDAI: it holds no CRP or ESR'],
  ['Fibromyalgia and DAS28', 'Adds about 1.24 points by tender joints and patient global; ESR no different'],
  ['TICORA', 'Tight control vs routine care: remission 65% vs 16% at 18 months'],
]);
const actCases: CaseFile[] = [
  K('ra-activity', 1, 'Six visits with a number', 'Rheumatology clinic, Belle Glade. A 56-year-old farm worker with new disease, both antibodies high.', [
    step('First visit. Which number do you write down today, while he is in the room?', [['Tender / swollen (28)', '14 / 11', 'high'], ['Patient global', '7 of 10', 'high'], ['Your global', '7 of 10', 'high'], ['CRP and ESR', 'back tomorrow']], [
      ['-None until the blood is back', 'You would lose the visit. One index needs no blood.'],
      ['+CDAI 39', 'Right: 14 + 11 + 7 + 7. High activity, target agreed: 10 or less, then 2.8.'],
      ['-DAS28 5.1', 'It needs the ESR or CRP.'],
      ['-RF level', 'RF does not measure activity.'],
    ]),
    step('He takes methotrexate and a short prednisone course. Month 1: CDAI 27. Month 3: 21. What now?', [['Methotrexate', '20 mg a week by mouth'], ['Prednisone', 'stopped 2 weeks ago'], ['Swollen joints', '6', 'high']], [
      ['+Step up now: 6 joints are still swollen', 'Right. From 39 he should be near 19 or lower and falling. Options are higher or injected methotrexate, or an added drug.'],
      ['-Celebrate: 21 is moderate', 'Moderate is not the target, and the fall is slowing.'],
      ['-Return in 6 months', 'That rhythm is for people at target.'],
      ['-Go back to prednisone, 20 mg a day for the rest of the year', 'Long steroid courses trade joints for bone, sugar and infection.'],
    ]),
    step('Month 5, on 25 mg by injection. He says he is fine. CDAI 13: 3 tender, 4 swollen, his global 2, yours 4. What tells you he is not done?', [['ESR', '31 mm/h', 'high']], [
      ['-His global of 2', 'He has adapted. People often rate themselves better than their joints.'],
      ['-The three tender joints on their own', 'Tenderness alone could be wear.'],
      ['-The injection', 'It is a route, not a measure.'],
      ['+Swollen joints and the ESR', 'Right. Objective signs lead. Discuss adding a biologic at this visit.'],
    ]),
    step('He starts a TNF blocker. Month 9: 0 swollen, 1 tender, global 1, yours 0, CRP 0.3 mg/dL. Name the state.', [], [
      ['-Low disease activity, since one joint is tender', 'CDAI 2 is under 2.8.'],
      ['+Remission by CDAI and by the Boolean rule', 'Right. CDAI is 2, and all four Boolean items are met.'],
      ['-Cure', 'Stopping all drugs now would bring a flare in many.'],
      ['-Cannot tell without MRI', 'The definition needs no imaging.'],
    ]),
    step('Three years on he is still in remission and wants to stop everything. What fits the evidence?', [['CDAI', '1 to 2 for 30 months']], [
      ['-Stop both drugs today', 'Stopping often leads to a flare.'],
      ['-Never touch the drugs', 'Reducing is reasonable in lasting remission.'],
      ['+Reduce step by step and keep measuring', 'Right. The 2025 EULAR update allows tapering in sustained remission and warns against stopping.'],
      ['-Swap both drugs for hydroxychloroquine and see him again in a year', 'That is a stop with another name.'],
    ]),
  ], 'The number, the date and the next step belong in every note. Four swollen joints outrank "I am fine".', ['cdai', 't2t', 'eular26', 'rem22']),
  K('ra-activity', 2, 'The girl whose score was perfect', 'Young adult clinic, Palm Beach County. A 17-year-old with RF-positive juvenile arthritis since age 12, first visit to adult care.', [
    step('The nurse has entered DAS28-CRP 1.9, remission. She walks in with untied shoes. What do you do first?', [['28-joint count', '0 tender, 0 swollen'], ['CRP', '3 mg/L'], ['Pain on walking', '6 of 10', 'high']], [
      ['-Book the next visit in a year', 'Pain of 6 on walking does not fit remission.'],
      ['-Refer to a foot surgeon for the pain on walking', 'You have not yet looked.'],
      ['+Shoes and socks off: examine the feet', 'Right. The 28 joints stop at the knee.'],
      ['-Repeat the CRP', 'One or two swollen toe joints rarely move it.'],
    ]),
    step('Left ankle and MTP 2 and 3 on both sides are swollen and warm. She also opens her mouth only two fingers wide. How do you record activity?', [['Swollen outside the 28', '5', 'high'], ['Mouth opening', 'reduced', 'low']], [
      ['+A full joint count and the juvenile score', 'Right. The score made for her disease and all joints, written in the note.'],
      ['-DAS28 as before, so that the numbers can be compared over the years', 'A constant blind spot is still a blind spot.'],
      ['-Only pain scores', 'Pain alone cannot show swelling.'],
      ['-No score: she is under 18', 'Children have their own validated scores.'],
    ]),
    step('She takes methotrexate 15 mg once a week. She says quietly that she forgets about every second dose. Best answer?', [], [
      ['-"Then this is your fault"', 'Blame ends honest answers.'],
      ['+"Thank you for telling me. What gets in the way?"', 'Right. Nausea, shifts, privacy and refills each have a different fix.'],
      ['-"Your mother must give it"', 'At 17 she needs skills, with help she chooses.'],
      ['-"We go straight to a new drug that you take less often"', 'First find out what the present one does when taken.'],
    ]),
    step('It is nausea the day after. You switch to injections with folic acid and see her monthly. At month 3 the ankle is calm and both MTP 2 are still swollen. Next?', [['Swollen joints (all)', '2', 'high'], ['Missed doses', '0 of 12']], [
      ['-Accept it: two toes do not matter while the ankle and all other joints are calm', 'Toes are where erosions often start, and she has the high-risk type.'],
      ['-Stop methotrexate', 'It is working in most joints.'],
      ['+Step up: add a biologic or inject the joints, and film the feet', 'Right. Not at target after 3 months of taken doses means a change.'],
      ['-Wait for 18', 'Joints do not wait for birthdays.'],
    ]),
    step('One year later all joints are quiet. She moves to Tampa for college. What protects her most?', [], [
      ['-A letter to any new doctor that says "remission, DAS28 1.9"', 'It repeats the first mistake.'],
      ['-A year’s supply of drugs', 'She needs monitoring too.'],
      ['-Asking her to find someone when she flares', 'Months are lost that way.'],
      ['+A date at a named clinic and a full summary', 'Right. The transfer fails least when the first visit is booked before she leaves.'],
    ]),
  ], 'A score that skips the feet can be perfect and wrong. Take the socks off.', ['feet', 'jia', 't2t']),
];

/* ───────────── 3. ra-damage ───────────── */
const dmg: Topic = {
  id: 'ra-damage', name: 'Damage: films, deformity, function', short: 'Damage', pillar: 'ra', hue: 38, icon: 'Bone',
  oneLiner: 'Swelling can be undone, erosions cannot. Most appear in the first two years.',
  bigIdeas: [
    'Inflammation times years gives damage. Control the first and the second stops.',
    'On film: soft swelling and thin bone beside the joint first, bites at the margin next, lost space after that.',
    'Hands and feet belong together. The little toe joint can erode while the hands look clean.',
    'Deformity is a lost balance: one tendon or ligament gives way and its opponent wins.',
    'The neck is the joint nobody examines. Electric shocks on bending it are an emergency.',
    'Function loss early is inflammation and can return. Function loss late is damage and stays.',
  ],
  tools: ['film-years', 'sharp-count', 'deformity-lab', 'neck-check'],
  facts: [
    F('The words', '- Erosion: a bite in the bone edge.\n- Joint space: on film the gap between bones, which is cartilage. Narrowing means cartilage is gone.\n- Subluxation: bones partly out of line. Luxation: fully out.\n- Ankylosis: bones grown together.\n- Tenosynovitis: inflamed tendon sheath.\n- Atlas and axis: neck bones C1 and C2. The dens is the peg of C2 around which C1 turns.\n- Myelopathy: injury of the spinal cord by pressure.\n- HAQ: questionnaire on daily function, 0 (no limit) to 3 (cannot do).', ['film', 'boden', 'haq']),
    F('How early', 'Of 55 patients in Vienna seen within weeks of onset, 64 of 100 had erosions by 3 years. Three quarters of those showed in year one and 97% by the end of year two. That is why films are taken at the start and why speed counts.', ['eros']),
    F('The order on film', '1. Swollen soft tissue and grey, thin bone beside the joint.\n2. Small erosions at the margin: MCP 2 and 3, the tip of the ulna, MTP 5.\n3. Even narrowing of the whole space, unlike osteoarthritis, where it is uneven with spurs.\n4. Slipping, drift, fusion of the wrist.\nNarrowing is not an early sign. Take hands and feet at diagnosis; repeat about yearly in the first years, or when a change would alter treatment.', ['crit87', 'film', 'eros'], { varies: true }),
    F('Who erodes', '- RF or anti-CCP: the strongest predictors at the first visit.\n- High activity added up over time: CRP, swollen joints, no lasting response.\n- An erosion already there.\n- Assessment after 12 weeks: 1.3 times the damage rate over 6 years.\nSwollen joints and CRP drive it; pain alone does not.', ['eros', 'delay']),
    F('Counting damage: the Sharp score', 'Trials use the Sharp score as modified by van der Heijde. Each area of hands and feet gets 0 to 5 for erosion and 0 to 4 for space loss. Hands can reach 160 + 120, feet 120 + 48, together 448. A change under about 9 points may be reading error. In BeSt the median rise in year one was 2.0 to 2.5 with slow step-up and 0.5 to 1.0 with strong starts.', ['svdh', 'svdh2', 'film', 'best1']),
    F('Swan neck and buttonhole', '- Swan neck: middle joint bent backward, end joint bent forward. The palm-side plate of the PIP gives way.\n- Boutonniere (buttonhole): middle joint bent, end joint stretched backward. The central slip tears, the side bands slide toward the palm, and the bone head pokes through.\nIn 8 to 16 of 100 one of the two is fixed after two years. In long disease 14 had swan neck and 36 boutonniere (older data). While you can still straighten the finger by hand, a ring splint and therapy help.', ['hand']),
    F('Drift, thumb, foot', '- Ulnar drift: the knuckles loosen, the extensor tendons slip toward the little finger and pull that way.\n- Z thumb: MCP bent, end joint stretched back. The commonest thumb pattern.\n- Foot: MTP heads sink into the sole ("walking on pebbles"), toes claw, the big toe drifts outward. A wide shoe with a soft insert does more than any pill for that pain.', ['hand', 'hand10']),
    F('Tendons', 'Swelling on the back of the wrist that moves with the fingers is tenosynovitis. It affects extensors more often than flexors. If a patient suddenly cannot lift the little finger, the tendon has snapped over the rough end of the ulna; the ring finger is next. Send to a hand surgeon within days. Flexor tendons snap too, usually the superficial one at the PIP.', ['hand']),
    F('The neck: numbers', 'The lining behind the dens loosens the ligament that holds it. When the head bends, C1 slides forward.\n- Front gap (C1 arch to dens): under 3 mm in adults. Over 5 mm: unstable.\n- Back gap (dens to rear arch), the room for the cord: under 14 mm goes with paralysis.\nIn 73 patients the back gap predicted paralysis and the front gap did not. Below 10 mm none with paralysis from this slip recovered after surgery.', ['neck', 'boden']),
    F('The neck: how often, and what to look for', 'Forward slip was found in 36 of 100 before 1980 and 24 in the 2000s. Upward migration 11, slips below C2 13, cord damage 5. Ask for pain at the back of the head, electric shocks down the back on bending, clumsy hands, unsteady legs, bladder change. Any nerve sign: collar, no manipulation, MRI and spine surgeon the same day ([[rheum-emergencies]]).', ['necktime', 'neck']),
    F('The neck before anesthesia', 'Tell the anesthesiologist about the disease every time. Lateral films with the neck bent and stretched show the slip; one neutral film can miss it. No agreed rule says who needs them. Sensible reasons: neck pain or nerve signs, long erosive disease, years of steroids, known slip. In one US hospital 18 of 92 patients with films had an abnormal neck, and only 7 had complete films.', ['neckor', 'neck'], { varies: true }),
    F('Function, work, hand therapy', 'HAQ covers eight parts of daily life. A mean change of 0.22 matters in trials; for one person look for about 0.7. US data: 23 of 100 had stopped work early after 1 to 3 years and 35 after 10; 39 of 100 of them went back later. Tailored hand exercise for a year (SARAH, 490 people) added 4.3 points of hand function over usual care, at low cost. Ask about jars, keys, buttons and the job at each visit.', ['haq', 'work', 'sarah']),
    F('Heart, lifespan, surgery', 'Heart attack and stroke risk is 1.5 times the average (1.68 for heart attack), so check blood pressure, lipids and smoking ([[ra-beyond-joints]]). Death rates fell: for people diagnosed 2007 to 2014, 17.0 vs 12.9 per 1,000 a year, a hazard ratio of 1.29, down from 1.56. Surgery replaces joints, fuses wrists and repairs tendons. Drugs around the operation: [[pregnancy-surgery]]. In children, damage also slows or bends growth, above all at the jaw, wrist and knee ([[jia-types]]).', ['cvd', 'death']),
  ],
  traps: [
    'Taking a clean hand film as proof of no damage without a film of the feet.',
    'Reading narrowing as the first sign. Look for the margin bite.',
    'Putting a tendon rupture down to weakness or a trapped nerve.',
    'Ordering one neutral neck film. The slip shows on bending.',
    'Blaming hand numbness and a stumbling walk on old joints. It can be the cord.',
    'Stepping up drugs for pain from a joint that is destroyed but no longer inflamed.',
  ],
};
const dmgQ: Question[] = [
  Q('ra-damage', 1, 'A 38-year-old woman has had rheumatoid arthritis for 5 months. Where is the first erosion most likely to show?', ['Center of the DIP joints of both hands', 'Hip socket', 'Margin of MTP 5 or MCP 2', 'Shaft of the metacarpals'], 2, 'Bone is bare of cartilage at the joint margin, so the lining bites there first. The fifth MTP and the second and third knuckles are favorite places. DIP joints are spared, and central collapse of a DIP suggests erosive osteoarthritis.', ['eros', 'film']),
  Q('ra-damage', 2, 'A finger is bent at the PIP and stretched backward at the DIP. Which structure failed?', ['The central extensor slip', 'The palm-side plate of the PIP', 'The end tendon at the DIP', 'The A1 pulley'], 0, 'This is a boutonniere: the central slip gives way, the side bands slide toward the palm and bend the PIP while stretching the DIP. Failure of the palm plate gives swan neck, and loss of the end tendon gives a mallet finger.', ['hand']),
  Q('ra-damage', 3, 'A 66-year-old man with 22 years of disease has electric shocks down his back on bending the neck and has begun to drop cups. Films in flexion: front gap 9 mm, back gap 12 mm. What next?', ['Physiotherapy with neck stretching', 'MRI and spine surgeon today', 'Higher methotrexate dose', 'Films again in 6 months'], 1, 'A back gap under 14 mm with cord signs means the cord is being squeezed. Recovery depends on the space left, so waiting costs function. Stretching or manipulation can cause paralysis, and drugs cannot undo a loose ligament.', ['boden', 'neck']),
  Q('ra-damage', 4, 'Which measurement at C1 to C2 followed paralysis best in the 20-year series of 73 patients?', ['The front gap', 'The angle of the neck', 'The height of C3', 'The back gap'], 3, 'The posterior gap is the room left for the cord, and it correlated with paralysis; the front gap did not. A large front gap still proves the slip, but two people with the same front gap can have very different room behind.', ['boden']),
  Q('ra-damage', 5, 'A woman with quiet joints cannot lift her right little finger since yesterday. The wrist has had a soft lump on its back for months. What happened?', ['Ulnar nerve palsy at the elbow', 'A stroke', 'Extensor tendon rupture', 'A flare of the MCP joint'], 2, 'A sheath swollen for months frays over the rough ulna until the tendon snaps, and the ring finger tends to follow. Bending the wrist does not lift the finger passively, which separates it from nerve palsy. She needs a hand surgeon within days.', ['hand']),
  Q('ra-damage', 6, 'A patient’s total Sharp score rose from 21 to 24 in one year. He has had no swollen joint. What is the fair reading?', ['Fast progression: change treatment now', 'It may be reading error', 'His disease is cured', 'The score cannot rise in remission'], 1, 'In a large trial the smallest change beyond reading error was 8.6 points. Three points in a quiet patient need a second look, not a new drug. Slow rise in remission is possible, so "cannot" is wrong.', ['film']),
  Q('ra-damage', 7, 'Two patients have a HAQ of 1.6. A has had 4 months of active disease, B 19 years with fused wrists and no swelling. Who can expect the score to fall with stronger drugs?', ['Patient A', 'Patient B', 'Both equally', 'Neither'], 0, 'Early in the disease, function is lost to swelling and pain, and treatment brings it back. Fused wrists do not reopen, so B needs therapy, tools and perhaps surgery. The same number has two causes.', ['haq', 'best1']),
];
const dmgCards = C('ra-damage', [
  ['Erosion', 'A bite in the bone at the joint margin, where no cartilage covers it'],
  ['When do erosions appear?', 'In 64% within 3 years; three quarters of those in the first year'],
  ['Order on film', 'Soft swelling and thin bone, then margin erosions, then even narrowing, then slipping or fusion'],
  ['Swan neck', 'PIP stretched back, DIP bent. The palm-side plate gave way'],
  ['Boutonniere', 'PIP bent, DIP stretched back. The central slip tore'],
  ['Front gap C1 to dens in adults', 'Under 3 mm normal; over 5 mm unstable'],
  ['Back gap (room for the cord)', 'Under 14 mm: danger of paralysis. Under 10 mm: no recovery after surgery in the classic series'],
  ['Sharp/van der Heijde score', 'Erosion 0 to 5 and narrowing 0 to 4 per area, hands and feet, maximum 448'],
  ['HAQ', 'Eight parts of daily life, 0 to 3. A mean change of 0.22 counts in trials'],
  ['Heart attack risk in rheumatoid arthritis', 'About 1.7 times average; all cardiovascular events about 1.5 times'],
]);
const dmgCases: CaseFile[] = [
  K('ra-damage', 1, 'A knee, an anesthetic and a neck', 'Preoperative clinic, West Palm Beach. A 69-year-old retired bus driver, 24 years of seropositive disease, knee replacement in 2 weeks.', [
    step('She has fused wrists and took prednisone for 11 years. Which question can change the anesthetic?', [['Swollen joints', '1'], ['Knee film', 'bone on bone']], [
      ['-"How long are your hands and knees stiff in the morning before you can move well?"', 'Useful for activity, not for the airway.'],
      ['+"Do you get electric shocks or numb hands when you bend your neck?"', 'Right. Long erosive disease with steroids is the setting for a loose C1.'],
      ['-"Did your mother have it too?"', 'It changes nothing now.'],
      ['-"Which knee hurts more?"', 'The surgeon knows.'],
    ]),
    step('She has had pain at the back of the head for a year, worse on looking down. Which imaging?', [['Reflexes', 'brisk in both legs', 'high'], ['Grip', 'weak, blamed on her wrists', 'low']], [
      ['-One film from the side, neck straight', 'The slip can disappear when the neck is straight.'],
      ['-Ultrasound of the neck', 'It shows neither dens nor cord.'],
      ['-No imaging: a spinal anesthetic instead of a tube solves the problem', 'The cord is at risk whatever the anesthetic, and a spinal can fail.'],
      ['+Side films bent and stretched, and an MRI', 'Right. Films show the movement; MRI shows the cord.'],
    ]),
    step('In flexion the front gap is 8 mm and the back gap 12 mm. MRI: pannus behind the dens and a dented cord. What about the knee?', [['Front gap', '8 mm', 'high'], ['Back gap', '12 mm', 'low']], [
      ['+Postpone it; neck surgeon first', 'Right. Under 14 mm with cord signs, the neck leads.'],
      ['-Go ahead with a soft collar', 'A collar did not stop paralysis from getting worse in the classic series.'],
      ['-Go ahead and tell no one', 'This is how people wake up paralyzed.'],
      ['-Cancel surgery for life', 'The knee can be done after the neck is stable.'],
    ]),
    step('C1 and C2 are fused. Four months later the knee is replaced. What do you expect from the hands?', [['Reflexes', 'normal'], ['Back gap', '16 mm']], [
      ['-Full strength in a week', 'Cord recovery takes months and may be partial.'],
      ['-Nothing at all: nerve damage never improves', 'With 10 mm or more of space all improved by at least one grade in the old series.'],
      ['+Some recovery; the wrists stay fused', 'Right. The cord had room to recover; bone does not reopen.'],
      ['-Worse from now on', 'She was decompressed in time.'],
    ]),
    step('Two years later she says: "I looked after my joints. What did I overlook?"', [['Blood pressure', '156/88 mmHg', 'high'], ['LDL', '148 mg/dL (3.8 mmol/L)', 'high']], [
      ['-Her fingernails', 'Kind, and not the point.'],
      ['+Her heart and vessels', 'Right. Blood pressure, lipids and movement now belong to arthritis care.'],
      ['-Her RF level', 'It does not need following.'],
      ['-A yearly MRI of the neck', 'Films when symptoms change are enough after fusion; the surgeon sets the plan.'],
    ]),
  ], 'Ask the neck before the anesthetic. The room behind the dens decides, not the gap in front.', ['boden', 'neck', 'neckor', 'cvd']),
  K('ra-damage', 2, 'Fourteen, and one finger bends the wrong way', 'Pediatric rheumatology, telehealth visit from Okeechobee, then clinic. A 14-year-old boy who plays trombone.', [
    step('He has RF-positive juvenile arthritis for 2 years. On camera the right middle finger is stretched back at the middle joint and bent at the tip. Name it.', [['Swollen joints last visit', '3', 'high']], [
      ['-Boutonniere', 'That is the reverse: bent in the middle, stretched at the tip.'],
      ['-Mallet finger', 'Only the tip would droop.'],
      ['+Swan neck', 'Right. The palm-side plate of the PIP has given way.'],
      ['-Trigger finger', 'It catches in bending and then snaps straight.'],
    ]),
    step('In clinic you can bend the finger down with your hand, but he needs a trick to start it himself. Why does that matter?', [['Passive bend at PIP', 'full'], ['Active start', 'snaps']], [
      ['+It is still correctable: splint and therapy can work', 'Right. A ring splint blocks the backward bend and lets him close the hand.'],
      ['-It is fixed: only surgery helps', 'Fixed means your hand cannot correct it either.'],
      ['-It is a nerve injury', 'The movement is there once the joint is set.'],
      ['-It needs a cast for 3 months, then a slow return to use', 'A cast stiffens the joints you want to move.'],
    ]),
    step('Films show thin bone at the knuckles and two small erosions at MCP 2. His last films were 2 years ago and clean. What do they say?', [['New erosions', '2', 'high'], ['Growth plates', 'open']], [
      ['-Normal for a growing hand', 'Growth plates are smooth lines, not bites at the margin.'],
      ['-An old injury from holding the trombone for hours every day', 'Two bites at a swollen joint are the disease.'],
      ['-Too late for any drug', 'Two small bites are a reason to act.'],
      ['+Treatment has not been enough', 'Right. Erosions mark a poor outlook in juvenile disease, and new ones say the target was missed.'],
    ]),
    step('Methotrexate goes to injections and a TNF blocker is added. He wants to know if he can keep playing.', [], [
      ['-No: rest the hand for a year', 'He would lose strength and the band.'],
      ['+Yes, with the ring splint and breaks', 'Right. The trombone slide needs shoulder and elbow more than finger tips, and joy keeps him moving.'],
      ['-Yes, and he should take no notice of swelling after he plays', 'Swelling after playing is worth reporting.'],
      ['-Only wind instruments without keys', 'He has chosen his instrument.'],
    ]),
    step('Three years later, films are unchanged and the finger is straight in the splint and mild without it. What do you teach him at 17?', [['Swollen joints', '0'], ['New erosions in 3 years', '0']], [
      ['-The erosions will heal completely if he waits and avoids heavy work', 'Small ones may fill in a little. Do not promise it.'],
      ['-He no longer has the disease', 'Quiet on treatment is not gone.'],
      ['+No swelling, no new damage: keep the drugs', 'Right. He can explain his own disease to the adult clinic now.'],
      ['-He should avoid all sports', 'Strong muscles protect joints.'],
    ]),
  ], 'A deformity you can still correct by hand is a reason to act this week.', ['hand', 'jia', 'eros']),
];

const notConfirmed = [
  'The 2010 criteria points were read on a copy of the paper whose "less than" signs were lost; the limits (over 10 joints, up to and over 3 times the upper limit, 6 weeks) were confirmed from a reprint table checked for a sister site.',
  'The full text of the 2025 EULAR rheumatoid arthritis update (published 2026) was not open; statements come from its abstract.',
  'The areas counted by the Sharp/van der Heijde score come from a paper read only in abstract; the maximum scores were confirmed in a trial document.',
  'The little finger losing its extensor tendon first, over the end of the ulna, is classic teaching; the open review confirmed only that extensor sheaths are inflamed more often than flexor sheaths.',
  'The favored first erosion sites (MCP 2 and 3, ulna tip, MTP 5) are standard teaching and were not found with numbers in an open primary paper.',
  'Prevention trials (TREAT EARLIER, APIPPRA, ARIAA, ALTO) were read as abstracts.',
  'The 18-month length of TICORA is known from the trial but was not stated in the part of the abstract that was read.',
  'The name JADAS and its use in children appear here only as a pointer; its parts are checked in the juvenile chapter.',
  'The film and time courses drawn by the tools are teaching models scaled to the BeSt, TICORA and Vienna results, not measured curves.',
];

export const DOMAIN: Domain = {
  sources,
  topics: [dx, act, dmg],
  questions: [...dxQ, ...actQ, ...dmgQ],
  flashcards: [...dxCards, ...actCards, ...dmgCards],
  cases: [...dxCases, ...actCases, ...dmgCases],
  notConfirmed,
};
