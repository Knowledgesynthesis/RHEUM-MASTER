import type { CaseFile, CaseStep, Domain, Fact, Flashcard, Question, Source, Topic } from '../types';

// Juvenile idiopathic arthritis (types, treatment, eyes) and Still disease in children and adults.
const S = (id: string, label: string, year: number, url: string, note?: string): Source => ({ id: `ja-${id}`, label, year, url, ...(note ? { note } : {}) });
const F = (title: string, body: string, src: string[], extra: Pick<Fact, 'varies' | 'updated'> = {}): Fact => ({ title, body, src: src.map((s) => `ja-${s}`), ...extra });
const Q = (topic: string, n: number, stem: string, choices: string[], answer: number, why: string, src: string[]): Question => ({ id: `${topic}-${n}`, topic, stem, choices, answer, why, src: src.map((s) => `ja-${s}`) });
const C = (topic: string, cards: [string, string][]): Flashcard[] => cards.map(([front, back], i) => ({ id: `fc-${topic}-${i + 1}`, topic, front, back }));
type D = [string, string, ('high' | 'low')?];
/** A case step. The first letter of a choice marks it: "+" correct, "-" not. */
const step = (prompt: string, rows: D[], choices: [string, string][]): CaseStep => ({
  prompt, ...(rows.length ? { data: rows.map(([label, value, flag]) => ({ label, value, ...(flag ? { flag } : {}) })) } : {}),
  choices: choices.map(([t, feedback]) => ({ text: t.slice(1), feedback, ...(t[0] === '+' ? { correct: true } : {}) })),
});
const K = (topic: string, n: number, title: string, setting: string, steps: CaseStep[], takeaway: string, src: string[]): CaseFile => ({ id: `case-${topic}-${n}`, topic, title, setting, steps, takeaway, src: src.map((s) => `ja-${s}`) });

const LBL = (n: string) => `https://api.fda.gov/drug/label.json?search=openfda.brand_name:%22${n}%22&limit=1`;
const sources: Source[] = [
  S('ilar', 'Petty RE and others. ILAR classification of juvenile idiopathic arthritis: second revision, Edmonton 2001. J Rheumatol 2004', 2004, 'https://pubmed.ncbi.nlm.nih.gov/14760812/', 'read through reviews that reproduce the criteria'),
  S('sur', 'Sur LM and others. Different chronic disorders that fall within the term juvenile idiopathic arthritis. Life 2021', 2021, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8146979', 'review; also the source for the PRINTO proposal'),
  S('excl', 'ILAR types with the exclusions that apply to each (table, PMC3667533)', 2013, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3667533/table/T1', 'review table'),
  S('mac', 'Macaubas C and others. Oligoarticular and polyarticular JIA: epidemiology and pathogenesis. Nat Rev Rheumatol 2009', 2009, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4159935', 'review'),
  S('nig', 'Nigrovic PA and others. Biological classification of childhood arthritis. Nat Rev Rheumatol 2021', 2021, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10355214', 'review'),
  S('reacch', 'Guzman J and others. The outcomes of juvenile idiopathic arthritis with contemporary treatments (ReACCh-Out). Ann Rheum Dis 2015', 2015, 'https://doi.org/10.1136/annrheumdis-2014-205372', 'abstract only'),
  S('leuk', 'Jones OY and others. Predictive factors distinguishing childhood leukemia from juvenile rheumatoid arthritis. Pediatrics 2006', 2006, 'https://doi.org/10.1542/peds.2005-1515', 'abstract only'),
  S('leg', 'Simon S and others. Leg-length discrepancies in monoarticular and pauciarticular juvenile rheumatoid arthritis. J Bone Joint Surg Am 1981', 1981, 'https://pubmed.ncbi.nlm.nih.gov/7462277/', 'abstract only'),
  S('leg2', 'Aeppli TRJ and others. Inflammation-induced leg length discrepancy in children. Front Med 2025', 2025, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12129924', 'review'),
  S('leg3', 'Sherry DD and others. Prevention of leg length discrepancy by intra-articular steroids. Arthritis Rheum 1999', 1999, 'https://pubmed.ncbi.nlm.nih.gov/10555028/', 'abstract only; 30 children, not randomized'),
  S('tmj', 'Ringold S, Cron RQ. The temporomandibular joint in juvenile idiopathic arthritis: frequently used and frequently arthritic. Pediatr Rheumatol 2009', 2009, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2694194', 'review'),
  S('acr26', 'American College of Rheumatology. 2026 guideline for juvenile idiopathic arthritis: summary of recommendations', 2026, 'https://assets.contentstack.io/v3/assets/bltee37abb6b278ab2c/blt4e307b8933591fa5/jia-guidelines-summary-2026.pdf', 'the society summary; the four full papers were not opened'),
  S('acr26n', '2026 ACR JIA guidelines: early biologics and a reversal on methotrexate. Rheum Live 2026', 2026, 'https://www.rheum-live.com/view/2026-acr-jia-guidelines-early-biologics-reversal-methotrexate', 'news report with an author interview'),
  S('jadas', 'Trincianti C and others. ACR 2021 Juvenile Arthritis Disease Activity Score cutoffs. Arthritis Rheumatol 2021', 2021, 'https://doi.org/10.1002/art.41879', 'abstract only'),
  S('jform', 'Consolaro A and others. Clinical outcome measures in juvenile idiopathic arthritis. Pediatr Rheumatol 2016', 2016, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4836071', 'review with the formula'),
  S('mtx', 'Xatmep (methotrexate oral solution) US label', 2026, LBL('xatmep'), 'openFDA copy of the label'),
  S('etn', 'Enbrel (etanercept) US label', 2026, LBL('enbrel'), 'openFDA copy of the label'),
  S('ada', 'Humira (adalimumab) US label', 2026, LBL('humira'), 'openFDA copy of the label'),
  S('toc', 'Actemra (tocilizumab) US label', 2026, LBL('actemra'), 'openFDA copy of the label'),
  S('aba', 'Orencia (abatacept) US label', 2026, LBL('orencia'), 'openFDA copy of the label'),
  S('sec', 'Cosentyx (secukinumab) US label', 2026, LBL('cosentyx'), 'openFDA copy of the label'),
  S('upa', 'Rinvoq and Rinvoq LQ (upadacitinib) US label, November 2026', 2026, 'https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/211675s037lbl.pdf'),
  S('kan', 'Kansas Medicaid: juvenile idiopathic arthritis agents, dosing limits (tofacitinib, golimumab IV)', 2026, 'https://www.kdhe.ks.gov/DocumentCenter/View/60023', 'copies the label limits; the labels themselves were not opened'),
  S('stop', 'Kimura Y and others. Optimizing the start time of biologics in polyarticular JIA (STOP-JIA). Arthritis Rheumatol 2021', 2021, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8518909'),
  S('stop3', 'Ringold S and others. Three-year outcomes of the CARRA polyarticular JIA treatment plans study. Arthritis Rheumatol 2025', 2025, 'https://doi.org/10.1002/art.43216', 'abstract only'),
  S('best', 'Hissink Muller P and others. Treat to target (drug-free) inactive disease in JIA (BeSt for Kids), 24 months. Ann Rheum Dis 2019', 2019, 'https://doi.org/10.1136/annrheumdis-2018-213902', 'abstract only'),
  S('off', 'Lovell DJ and others. Disease flare after discontinuation of anti-TNF therapy in polyarticular JIA. Arthritis Rheumatol 2018', 2018, 'https://doi.org/10.1002/art.40509', 'abstract only'),
  S('back', 'Disease recapture rates after medication discontinuation and flare in juvenile idiopathic arthritis (CARRA registry)', 2022, 'https://pure.psu.edu/en/publications/disease-recapture-rates-after-medication-discontinuation-and-flar/', 'abstract only'),
  S('inj', 'Rubin S and others. Triamcinolone acetonide and hexacetonide for joint injection in JIA. Pediatr Rheumatol 2022', 2022, 'https://link.springer.com/10.1186/s12969-022-00666-x', 'retrospective, 102 children'),
  S('hexa', 'Medexus letter on imported Hexatrione 2% during the shortage of triamcinolone hexacetonide, posted by the FDA, September 2026', 2026, 'https://www.fda.gov/media/194828/download'),
  S('uv19', 'Angeles-Han ST and others. 2019 ACR/Arthritis Foundation guideline for JIA-associated uveitis. Arthritis Care Res 2019', 2019, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6777949'),
  S('syc', 'Ramanan AV and others. Adalimumab plus methotrexate for uveitis in JIA (SYCAMORE). N Engl J Med 2017', 2017, 'https://doi.org/10.1056/NEJMoa1614160', 'abstract only'),
  S('adj', 'Stopping adalimumab in JIA-associated uveitis (ADJUST): randomized, placebo-controlled trial. Lancet 2025', 2025, 'https://discovery.ucl.ac.uk/id/eprint/10204324/1/ADJUST.pdf'),
  S('uvrev', 'Mastrangelo G and others. Outcome measures in JIA-associated uveitis: a systematic review. Pediatr Rheumatol 2019', 2019, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6625008', 'review'),
  S('uvcoh', 'Li L and others. Characteristics and prognosis of JIA-associated uveitis: a single-center study. Clin Ophthalmol 2025', 2025, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12372805', 'one Chinese center, 72 children'),
  S('sun', 'Liu X and others. Instrument-based tests for measuring anterior chamber cells in uveitis (table of the SUN grades). Ocul Immunol Inflamm 2019', 2019, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7497279', 'review that prints the SUN cell grades'),
  S('uvout', 'Solebo AL and others. Outcome measures in childhood uveitis research. Orphanet J Rare Dis 2019', 2019, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6555041', 'review'),
  S('still', 'EULAR/PReS recommendations for the diagnosis and management of Still disease. Ann Rheum Dis 2024', 2024, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11672000'),
  S('ana1', 'Ter Haar NM and others. Recombinant IL-1 receptor antagonist as first-line monotherapy in systemic JIA: five-year follow-up. Arthritis Rheumatol 2019', 2019, 'https://doi.org/10.1002/art.40865', 'abstract only, with an open commentary (PMC6594873)'),
  S('kin', 'Kineret (anakinra) product information, UK', 2026, 'https://www.medicines.org.uk/emc/medicine/23104/spc'),
  S('ila', 'Ilaris (canakinumab) US label', 2026, LBL('ilaris'), 'openFDA copy of the label'),
  S('mas16', 'Ravelli A and others. 2016 classification criteria for macrophage activation syndrome complicating systemic JIA. Arthritis Rheumatol 2016', 2016, 'https://doi.org/10.1002/art.39332'),
  S('mas362', 'Minoia F and others. Macrophage activation syndrome in systemic JIA: a multinational study of 362 patients. Arthritis Rheumatol 2014', 2014, 'https://doi.org/10.1002/art.38802', 'abstract only'),
  S('hlh', 'EULAR/ACR points to consider at the early stages of diagnosis and management of suspected HLH/MAS (2022)', 2023, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11040593'),
  S('ema', 'Gamifant (emapalumab-lzsg) US label', 2025, 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=a865e0ef-8685-4f69-8838-648c4f3bab47'),
  S('lung', 'Saper VE and others. Emergent high fatality lung disease in systemic juvenile arthritis. Ann Rheum Dis 2019', 2019, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7065839'),
  S('aosd', 'Siddiqui M and others. Adult-onset Still disease: current challenges and future prospects. Open Access Rheumatol 2016', 2016, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5098765', 'review'),
];

/* ───────────── 1. The types ───────────── */
const typT: Topic = {
  id: 'jia-types', name: 'Juvenile idiopathic arthritis: the types', short: 'JIA types', pillar: 'child', hue: 262, icon: 'Baby',
  oneLiner: 'Arthritis before 16 that lasts 6 weeks and has no other cause. Count the joints over 6 months, read a few labs and the family history, and one of seven names fits.',
  bigIdeas: [
    'Juvenile idiopathic arthritis is what is left after infection, leukemia, bleeding and injury are out. It has no test of its own.',
    'The name is set by the first 6 months: 4 joints or fewer, 5 or more, or daily fever.',
    'Young children limp, crawl again or refuse stairs in the morning. Many never say that it hurts.',
    'ANA does not make the diagnosis. It tells you how often the eyes need a slit lamp.',
    'A single swollen knee makes the leg grow longer before age 9 and can stop its growth after age 9.',
    'Most children reach inactive disease within 2 years. RF-positive polyarthritis is the exception and needs strong treatment from the start.',
  ],
  tools: ['jia-sorter', 'not-jia', 'jia-spread', 'leg-length'],
  facts: [
    F('Definition and words', '- Juvenile idiopathic arthritis (JIA): arthritis that starts before the 16th birthday, lasts at least 6 weeks and has no other known cause.\n- Arthritis: swelling in a joint, or limited movement with pain on movement or tenderness.\n- Oligoarthritis: 1 to 4 joints in the first 6 months. Polyarthritis: 5 or more.\n- Enthesitis: inflammation where a tendon or ligament joins bone. Dactylitis: a whole swollen finger or toe.\n- RF: rheumatoid factor. ANA: antinuclear antibody. B27: the tissue type HLA-B27.', ['ilar', 'sur']),
    F('What goes on in the joint', 'The lining (synovium) thickens and makes fluid and enzymes, as in adult arthritis. The difference is the growth plate next door: inflammation and extra blood flow speed it up or close it early, so the bone ends up too long, too short or crooked. In systemic disease the innate immune system leads (IL-1, IL-6, IL-18) and antibodies play no part: see [[still-disease]].', ['leg2', 'still']),
    F('The seven names', '- Oligoarthritis: 1 to 4 joints. Persistent if it stays there, extended if more than 4 are involved after month 6.\n- Polyarthritis, RF negative: 5 or more joints.\n- Polyarthritis, RF positive: 5 or more joints and RF positive twice, 3 months apart.\n- Systemic: arthritis with daily fever plus the salmon rash, large nodes, large liver or spleen, or fluid around heart or lung.\n- Psoriatic: arthritis and psoriasis, or arthritis and two of dactylitis, nail pits, psoriasis in a parent or sibling.\n- Enthesitis-related: arthritis and enthesitis, or one of them and two of sacroiliac pain, B27, boy over 6, red-eye uveitis, family history.\n- Undifferentiated: fits none, or fits two.', ['ilar', 'sur']),
    F('The exclusions that move a child', '- a: psoriasis in the child or a first-degree relative\n- b: arthritis in a B27-positive boy after his 6th birthday\n- c: ankylosing spondylitis, enthesitis-related arthritis, sacroiliitis with bowel disease or red-eye uveitis in a first-degree relative\n- d: RF positive twice, 3 months apart\n- e: systemic arthritis\nOligoarthritis and RF-negative polyarthritis allow none of the five. So a toddler with one swollen knee whose father has psoriasis is undifferentiated on paper. Treat the joint, not the label.', ['excl', 'ilar']),
    F('Who gets what', '- Oligoarthritis: 30 to 60% of JIA. Peak age 2 to 4, 3 girls to 1 boy, ANA in 75 to 85%.\n- RF-negative polyarthritis: 10 to 30%. Two peaks, 1 to 4 and 6 to 12 years, 3 girls to 1 boy.\n- RF-positive polyarthritis: 5 to 10%. Late childhood and teens, 6 girls to 1 boy.\n- Systemic: 10 to 15% in European series, boys as often as girls.\n- Enthesitis-related: about 5 to 10%, mostly older boys.\nShares differ by country.', ['mac', 'sur', 'nig'], { varies: true }),
    F('Persistent or extended', 'About half of children with oligoarthritis stay at 4 joints or fewer. The other half spread after month 6, and then need the same drugs as polyarthritis. An early ankle or wrist makes spread more likely. The first 6 months set the name, so count joints at every visit and write the number down.', ['mac']),
    F('A new proposal', 'An international group (PRINTO) proposed four clearer groups: systemic, RF-positive, enthesitis or spondylitis-related, and early-onset ANA-positive (onset at 6 or younger, ANA at least 1:160 twice). It drops the joint count, because a toddler with ANA and 3 joints and one with 7 behave alike. It is provisional: clinics, labels and guidelines still use the seven names.', ['sur', 'nig'], { varies: true }),
    F('How it looks in a small child', '- A limp or a stiff walk after sleep that is gone by lunch\n- Wants to be carried again, avoids stairs, sits instead of squats\n- A joint that is swollen, warm and bent, but not red\n- Little or no complaint of pain\nExamine every joint, the child in shorts. Watch the child walk, squat and open the mouth. Compare knee bend, thigh girth and leg length. Raging pain, a red joint or a refusal to move it is not JIA until infection is out ([[hot-joint]]).', ['ilar', 'mac']),
    F('What tests can and cannot do', 'CBC, ESR and CRP can all be normal in oligoarthritis. RF is positive in few children and is only worth asking for with 5 or more joints. ANA at 1:320 or lower is common in early-onset disease and also in healthy children. Order it to plan eye checks, not to find arthritis ([[jia-uveitis]]). Film the joint once to exclude other causes; early films are normal. MRI with contrast finds jaw and sacroiliac disease.', ['nig', 'mac']),
    F('Leukemia in disguise', 'In 277 children sent to rheumatology, 71 had acute lymphoblastic leukemia, and 3 out of 4 of those had no blasts in the blood. Three clues counted: white cells under 4 ×10⁹/L, platelets low or low-normal (150 to 250), and pain at night. All three together: sensitivity 100%, specificity 85%. ANA, rash and true arthritis did not help. A child with high CRP should have high platelets. If they are not high, look at the smear and ask for a marrow before any steroid.', ['leuk']),
    F('Bone growth next to the joint', 'Onset before 9 years: the affected leg grew longer in every child of one long series, never by more than 3 cm, mostly within 3 to 4 years. In 12 of 36 followed to full growth it shrank enough to need no surgery; 15 of 36 needed a growth-plate procedure. Onset after 9: the plate can close early and the leg ends up short. Under 2 cm needs a shoe lift at most. The best prevention is a quiet joint: children injected early had less difference.', ['leg', 'leg2', 'leg3']),
    F('The silent jaw', 'With contrast MRI, up to 75% of newly diagnosed children had an inflamed jaw joint, and about 8 in 10 of them had no symptom. Look for a chin that moves to one side on opening, a small chin, and a mouth that opens less than 40 mm in a school-age child or teen. Ask at every visit: chewing, yawning, headache by the ear.', ['tmj']),
    F('What happens to them', 'Canadian children diagnosed 2005 to 2010 (1,104): inactive disease within 2 years in over 70% of every type except RF-positive (48%). Remission (a year off all drugs) within 5 years: 46 to 57% for most types, 14% for RF-negative and none of the RF-positive polyarthritis group. Plan early for the move to adult care: Chronic Care Master covers growing up with a condition.', ['reacch']),
  ],
  traps: [
    'Ruling out JIA because the CRP, ESR, RF or ANA is normal.',
    'Calling a painless swollen knee an injury after a fall no one saw. After 6 weeks it is JIA until proven otherwise.',
    'Reading a normal platelet count as reassuring in a child who is ill with a high CRP.',
    'Giving steroid before leukemia is out. It can hide the diagnosis.',
    'Naming a type at week 3. The first 6 months decide.',
    'Forgetting to open the mouth: the jaw is often inflamed and rarely complains.',
  ],
};
const typQ: Question[] = [
  Q('jia-types', 1, 'A 3-year-old girl has walked stiffly each morning for 9 weeks. Her left knee is swollen, warm and bends less. She does not complain of pain. CRP and CBC are normal, ANA 1:160, RF negative. What is the most likely diagnosis?', ['Septic arthritis of the knee', 'Oligoarticular JIA', 'Growing pains', 'RF-negative polyarthritis'], 1, 'One joint, onset at 3, morning stiffness, more than 6 weeks and no other cause fit oligoarthritis. Normal blood tests do not argue against it. Infection does not simmer for 9 weeks in a child who walks. Growing pains never swell a joint, and polyarthritis needs 5 joints.', ['mac', 'ilar']),
  Q('jia-types', 2, 'A 7-year-old boy has knee and shin pain that wakes him at night for 5 weeks. The right knee is slightly swollen. White cells 3.6, hemoglobin 10.1 g/dL, platelets 168 ×10⁹/L, CRP 64 mg/L. No blasts are reported. What next?', ['Naproxen and a visit in 6 weeks', 'Prednisolone for 5 days, then repeat the counts', 'ANA, RF and HLA-B27', 'Smear review and urgent oncology call'], 3, 'Low white cells, low-normal platelets and night pain together had 100% sensitivity for leukemia in a case-control study, and 75% of those children had no blasts in the blood. With a CRP of 64 the platelets should be high. Steroid could hide the leukemia, and ANA does not separate the two.', ['leuk']),
  Q('jia-types', 3, 'A boy of 9 has a swollen ankle and a painful heel where the Achilles tendon joins the bone, for 3 months. His mother has ankylosing spondylitis. Which type is this?', ['Enthesitis-related arthritis', 'Oligoarthritis, persistent', 'Psoriatic arthritis', 'Undifferentiated arthritis'], 0, 'Arthritis together with enthesitis is enough for enthesitis-related arthritis. The family history fits and at the same time excludes oligoarthritis. Psoriatic arthritis would need psoriasis or two of dactylitis, nail pits and psoriasis in a first-degree relative.', ['ilar', 'excl']),
  Q('jia-types', 4, 'A 2-year-old had 2 swollen joints in the first 6 months. At month 14 she has 7. RF is negative. How is she classified now?', ['Persistent oligoarthritis', 'RF-negative polyarthritis', 'Extended oligoarthritis', 'Undifferentiated arthritis'], 2, 'The first 6 months fix the group: 1 to 4 joints is oligoarthritis. More than 4 joints after that makes it extended. It is not called polyarthritis, although it is treated the same way.', ['mac', 'sur']),
  Q('jia-types', 5, 'A 4-year-old has had arthritis of the right knee for 2 years. What do you expect when you measure the legs?', ['The right leg is shorter because it is used less', 'No difference before puberty', 'Both legs are short for age', 'The right leg is longer'], 3, 'Before age 9 inflammation speeds up the growth plates around the knee, and the leg grows longer, by up to about 3 cm. Shortening is the pattern of onset after 9, when the plate can close early.', ['leg', 'leg2']),
  Q('jia-types', 6, 'A 13-year-old girl has 11 swollen joints including both wrists and the finger knuckles. RF is positive today and was positive 4 months ago. What should her parents hear about the course?', ['It nearly always burns out within 2 years', 'It needs early strong drugs and rarely goes into drug-free remission within 5 years', 'It is a mild form because she is a teenager, so an NSAID will probably be enough for years', 'It will turn into lupus when she is an adult'], 1, 'RF twice, 3 months apart, with 5 or more joints is RF-positive polyarthritis. In the Canadian cohort 48% reached inactive disease within 2 years and none reached drug-free remission within 5. That is a reason for early strong treatment, not for despair: inactive disease on treatment is a realistic goal.', ['reacch', 'ilar']),
  Q('jia-types', 7, 'What does a positive ANA change in a 3-year-old with a swollen knee?', ['It confirms JIA', 'It means that lupus is likely', 'It sets how often the eyes are checked', 'It means that methotrexate is needed now, before the joint is damaged'], 2, 'ANA with onset before 7 puts her in the group screened every 3 months. ANA is common in healthy children as well, so it neither confirms JIA nor suggests lupus without other signs. Treatment follows the joints and the eyes.', ['uv19', 'nig']),
];
const typC = C('jia-types', [
  ['Juvenile idiopathic arthritis', 'Arthritis that starts before 16, lasts at least 6 weeks and has no other known cause'],
  ['Oligoarthritis: persistent and extended', '1 to 4 joints in the first 6 months. Persistent: never more than 4. Extended: more than 4 after month 6'],
  ['RF-positive polyarthritis', '5 or more joints in the first 6 months and RF positive twice, 3 months apart'],
  ['Psoriatic JIA without a rash', 'Arthritis and two of: dactylitis, nail pits, psoriasis in a first-degree relative'],
  ['Enthesitis', 'Inflammation where tendon or ligament joins bone: heel, kneecap, top of the shin'],
  ['Undifferentiated JIA', 'Fits no group, or fits two'],
  ['Three clues to leukemia in a child with joint pain', 'White cells under 4, platelets 150 to 250 or lower, pain at night. All three: 100% sensitive, 85% specific'],
  ['Knee arthritis before 9 and after 9', 'Before: longer leg (up to about 3 cm). After: early closure of the plate, shorter leg'],
  ['Which JIA type has the lowest chance of drug-free remission?', 'RF-positive polyarthritis: 0% within 5 years in the Canadian cohort; RF-negative 14%'],
  ['ANA in JIA', 'Not diagnostic. With young age and short duration it sets the 3-monthly eye checks'],
]);
const typK: CaseFile[] = [
  K('jia-types', 1, 'The girl who wants to be carried again', 'Pediatric clinic, Wellington. Amira, 2 years 8 months, lives with her mother and grandmother.', [
    step('For two months Amira asks to be carried to breakfast. By noon she runs. Her grandmother blames a fall. What do you do first?', [['Temperature', '98.2 °F (36.8 °C)'], ['Weight', '50th percentile, steady']], [
      ['-Reassure: children regress after a fall', 'Stiffness after sleep for two months is not a behavior or a bruise.'],
      ['+Examine every joint and watch her walk', 'Right. Morning stiffness in a toddler shows as a limp or a wish to be carried.'],
      ['-Order ANA, RF and B27 and call with the results', 'No blood test finds or excludes JIA. The hands on the joint do.'],
      ['-Send for a hip film only', 'A film of one joint skips the examination that will find the swollen one.'],
    ]),
    step('The left knee is swollen, warm and bent by 15 degrees. The right ankle is full. No rash, no nodes. Which tests matter now?', [['Swollen joints', '2', 'high'], ['Night pain', 'none'], ['Bruises', 'none']], [
      ['-None: the diagnosis is clear', 'Leukemia and infection still need to be excluded.'],
      ['-Joint aspiration of both joints today', 'She is well, walks and has two joints for 2 months. Aspirate a hot joint with fever.'],
      ['-Full autoantibody panel with every subset, and HLA typing', 'Extra antibodies mostly bring false alarms.'],
      ['+CBC with smear, CRP, ESR, ANA, a film of the knee', 'Right. The counts look for leukemia, the film for another cause, and ANA plans the eye checks.'],
    ]),
    step('Everything is normal except ANA 1:320. Her mother asks whether normal tests mean that nothing is wrong. What do you say?', [['CRP', '2 mg/L'], ['Platelets', '340 ×10⁹/L'], ['ANA', '1:320', 'high']], [
      ['+It is JIA: two joints, 2 months, nothing else explains it', 'Right. Oligoarthritis often has normal blood tests.'],
      ['-The ANA shows early lupus', 'A two-year-old with two swollen joints and no other sign does not have lupus.'],
      ['-Come back if the CRP rises', 'It may never rise, while the knee contracts and the leg overgrows.'],
      ['-We need to wait until 6 months have passed before we can say anything', 'Six months sets the subtype. Six weeks is enough for the diagnosis.'],
    ]),
    step('Which referral cannot wait for the first rheumatology visit?', [['Age at onset', '2 y 6 mo'], ['ANA', 'positive', 'high']], [
      ['-Orthopedics, to straighten the bent knee under anesthesia', 'The bend goes when the inflammation goes.'],
      ['-Genetics', 'JIA is not a single-gene disease.'],
      ['+Slit lamp exam by an eye doctor', 'Right. The eye can be inflamed without redness or pain, and she is in the highest risk group.'],
      ['-None', 'About half of the uveitis shows within 3 months of the arthritis.'],
    ]),
    step('Four years later both joints are quiet after injections. Her trousers fit badly: the left leg is 1.4 cm longer. What now?', [['Left leg', '+1.4 cm', 'high'], ['Active joints', '0']], [
      ['-Shorten the left femur now', 'Many differences shrink by themselves, and 1.4 cm needs no surgery.'],
      ['+Shoe lift if she needs it, measure every 6 months', 'Right. Under 2 cm needs a lift at most. Growth can even it out.'],
      ['-Stop all sport until the legs match', 'Sport protects muscle and bone.'],
      ['-Ignore it: once a leg has overgrown, nothing changes the difference', 'It should be measured, because some children need a growth-plate procedure at the right age.'],
    ]),
  ], 'In a toddler, morning stiffness is a wish to be carried. Normal labs do not exclude JIA, and the eyes need a slit lamp within weeks.', ['ilar', 'mac', 'leg', 'uv19', 'uvrev']),
  K('jia-types', 2, 'Six joints and a quiet blood count', 'Emergency department, Belle Glade. Mateo, 8, comes with his father, who picks vegetables and has lost two days of work.', [
    step('Mateo has had joint pain for 4 weeks, worst at 2 in the morning. He has a referral letter for JIA. What do you ask next?', [['Temperature', '100.9 °F (38.3 °C)', 'high'], ['Weight', 'down 2.5 kg', 'high']], [
      ['+How bad the nights are, sweats, bruises', 'Right. JIA is a morning disease. Pain that wakes a child is a warning.'],
      ['-Family history of psoriasis', 'Useful for the subtype, later.'],
      ['-Whether he sat on a cold floor or got wet in the rain', 'It does not cause arthritis.'],
      ['-Which sport he plays', 'It does not explain fever and weight loss.'],
    ]),
    step('He has six tender joints, two of them swollen, and pain when you press the shin bone between the joints. What is the most important test?', [['Swollen joints', '2', 'high'], ['Shin', 'bone tenderness', 'high'], ['Spleen', '2 cm below the ribs', 'high']], [
      ['-RF and anti-CCP', 'They separate types of JIA, which is not the question.'],
      ['-Ferritin', 'High in Still disease and in leukemia alike.'],
      ['+CBC with a smear read by a person', 'Right. Bone pain and a large spleen point to the marrow.'],
      ['-MRI of the sacroiliac joints with contrast', 'It would cost days.'],
    ]),
    step('The machine count is back and no blasts are flagged. How do you read it?', [['White cells', '3.4 ×10⁹/L', 'low'], ['Platelets', '172 ×10⁹/L'], ['Hemoglobin', '9.6 g/dL', 'low'], ['CRP', '88 mg/L', 'high']], [
      ['-The platelets are normal, so leukemia is unlikely', 'With a CRP of 88 they should be over 400. Low-normal is a clue here.'],
      ['-No blasts, so leukemia is excluded', 'Three of four children with leukemia sent to rheumatology had none.'],
      ['-Typical for systemic JIA', 'That has high white cells and high platelets.'],
      ['+Suspicious: call oncology for a marrow today', 'Right. Low white cells, low-normal platelets and night pain: all three clues.'],
    ]),
    step('The father asks for the steroid that helped his cousin. The marrow is planned for tomorrow. What do you say?', [], [
      ['-Give one dose tonight so that he and his father can sleep', 'Even a short course can hide the leukemia and change its treatment.'],
      ['+Not before the marrow; other pain relief now', 'Right. Explain why, and give good pain relief tonight.'],
      ['-Start naproxen and send him home', 'His platelets may be failing, and he needs a bed.'],
      ['-Start methotrexate', 'It is a leukemia drug as well, and it would blur the marrow.'],
    ]),
    step('Leukemia is confirmed. Five years later he is cured and plays soccer. What should the referral letter have said?', [], [
      ['-JIA, please see within 3 months', 'That label cost him days.'],
      ['+Joint and bone pain at night, low counts, please exclude leukemia', 'Right. Describe the mismatch. The finding is worth more than the label.'],
      ['-Growing pains', 'Growing pains come without fever, swelling or low counts.'],
      ['-Post-viral arthritis', 'Four weeks of night pain and a large spleen do not fit.'],
    ]),
  ], 'High CRP with low white cells and platelets that are not high is a mismatch. Look at the marrow before any steroid.', ['leuk']),
];

/* ───────────── 2. Treatment ───────────── */
const trtT: Topic = {
  id: 'jia-treatment', name: 'Treating juvenile arthritis', short: 'JIA treatment', pillar: 'child', hue: 228, icon: 'Target',
  oneLiner: 'The goal is no active joint at all. Inject the few joints, give a disease-modifying drug for the many, look at the score every 3 months and change something when it is not at zero.',
  bigIdeas: [
    'The target is inactive disease: no swollen joint, a normal blood test, a well child. Not "better".',
    'Type and risk decide the start: injection for a few joints, methotrexate or a biologic for many, IL-1 or IL-6 blockers for systemic disease.',
    'The 2026 ACR guideline changed three habits: oral methotrexate is preferred to the injection, a biologic no longer has to wait for methotrexate to fail, and a routine steroid bridge is advised against.',
    'Any start works when the plan is changed every 3 months until the joints are quiet.',
    'After stopping a TNF blocker about 4 in 10 children flare within 8 months. Most get control back when the drug is restarted.',
    'Growth, the jaw, the eyes, school and mood belong to every visit.',
  ],
  tools: ['child-regimen', 'jadas-bench', 'jia-year', 'jia-dose', 'stop-and-see'],
  facts: [
    F('Words used here', '- DMARD: a disease-modifying drug. csDMARD: the conventional ones (methotrexate, leflunomide, sulfasalazine, hydroxychloroquine). Biologic: an antibody or receptor given by injection. JAK inhibitor: a targeted tablet or solution.\n- Inactive disease: no active joint, no fever, rash or uveitis, normal ESR or CRP, and the doctor rates the activity as nil.\n- Clinical remission: inactive disease that lasts, on or off drugs.\n- Treat to target: set the goal, measure it, change treatment until it is reached.', ['acr26', 'reacch', 'jadas']),
    F('Oligoarthritis, step by step', '- First: a scheduled NSAID and a steroid injection into the joint.\n- Not enough: a csDMARD, methotrexate before the others.\n- Still active, or not tolerated: a biologic, a TNF blocker first.\n- Oral steroid as an add-on: advised against.\nHigh-risk joints (hip, ankle, wrist, jaw, sacroiliac), erosions, high markers or symmetric disease are reasons to move faster.', ['acr26'], { updated: 'Updated 2026' }),
    F('Five joints or more', 'A DMARD from the start is a strong recommendation: methotrexate, a biologic, or both. The biologic no longer has to wait until methotrexate fails. TNF blockers come first, with methotrexate beside them. NSAID and joint injections help as add-ons. After one TNF blocker fails, raise its dose, change to a second one or change the mechanism (IL-6 blocker, abatacept, IL-17 blocker, JAK inhibitor): no order is preferred.', ['acr26', 'acr26n'], { updated: 'Updated 2026' }),
    F('Heels, toes, spine and jaw', '- Enthesitis: DMARD first line, methotrexate before sulfasalazine, TNF blocker as the first biologic.\n- Dactylitis: the same, with injection of joint or tendon sheath.\n- Jaw: DMARD first line; an injection is an add-on.\n- Sacroiliac disease counts as a risk feature in 2026. The older 2019 advice (NSAID, then a TNF blocker, no methotrexate alone) is where most centers still start: see [[axspa-treatment]].', ['acr26'], { updated: 'Updated 2026', varies: true }),
    F('The injection', 'Triamcinolone hexacetonide is the preferred drug: it dissolves slowly. Knee 1 mg/kg (max 40 mg), ankle or elbow 0.5 mg/kg (max 20 mg) in a published series. Relapse by 3 months: 9 of 100 joints with hexacetonide, 20 of 100 with acetonide. Skin thinning or pale spots at the needle site in about 1 of 100. The US product is in shortage: an imported 40 mg per 2 mL ampoule (Hexatrione) is available through one distributor, per a letter of September 2026. Small children need sedation; several joints can be done at once.', ['acr26', 'inj', 'hexa'], { updated: 'Updated 2026' }),
    F('Methotrexate', '- Label start: 10 mg/m² by mouth ONCE A WEEK. Many centers use 10 to 15 mg/m². Above 20 mg/m² marrow toxicity rises.\n- Response begins in 3 to 6 weeks and is judged at about 3 months.\n- Folic or folinic acid with it: strong recommendation.\n- CBC, liver and kidney tests before, at 1 to 2 months, then every 3 to 4 months. Hold when ALT is over 3 times normal.\n- Daily dosing by mistake has killed. Write the weekday on the bottle.\n- It harms an unborn child: talk about contraception with every teen who could become pregnant ([[methotrexate]]).', ['mtx', 'acr26'], { updated: 'Updated 2026', varies: true }),
    F('Tablet or needle?', 'In 2019 the ACR preferred methotrexate under the skin. In 2026 it prefers the oral form, for joints and eyes alike, because children dread the needle and the proof of a better effect is thin. Both calls are conditional. If the oral drug is vomited, or does not work, the injection is still an option before giving up on methotrexate.', ['acr26', 'acr26n'], { updated: 'Updated 2026', varies: true }),
    F('Biologics and JAK inhibitors by age and weight', '- Etanercept, from 2 years: 0.8 mg/kg weekly, max 50 mg.\n- Adalimumab, from 2: 10 mg (10 to under 15 kg), 20 mg (15 to under 30), 40 mg (30 and up) every 2 weeks.\n- Tocilizumab IV, from 2: 10 mg/kg under 30 kg, 8 mg/kg from 30 kg, every 4 weeks.\n- Abatacept, from 2: 50, 87.5 or 125 mg weekly (steps at 25 and 50 kg).\n- Secukinumab: enthesitis-related from 4, psoriatic from 2: 75 mg, or 150 mg from 50 kg. Not a choice with bowel disease.\n- Tofacitinib and upadacitinib, from 2, only after a TNF blocker.\nOne biologic at a time, never with a JAK inhibitor.', ['etn', 'ada', 'toc', 'aba', 'sec', 'upa', 'kan']),
    F('The score: JADAS10', 'Add four parts, each 0 to 10: the doctor\'s rating, the parent\'s rating of well-being, active joints (count stops at 10), and ESR turned into points: (ESR - 20) / 10. Range 0 to 40. The clinical form (cJADAS10) leaves the ESR out: 0 to 30.\n- cJADAS10 with few joints: inactive up to 1.1, minimal to 4, moderate to 12, high above.\n- cJADAS10 with many joints: 2.5, 5, 16.\n- JADAS10: 1.4, 4, 13 with few joints and 2.7, 6, 17 with many.\nThese 2021 cuts replace older ones. A score of 3 can be "minimal", yet one knee is still swollen: look at the parts.', ['jform', 'jadas'], { updated: 'Updated 2021' }),
    F('Start strong or step up?', '- STOP-JIA, 400 children, chosen plans, not randomized: at 12 months inactive disease off steroid in 37 of 100 on methotrexate plus biologic, 32 on step-up, 24 on biologic alone (no clear difference). By cJADAS, 59 vs 43 for early combination.\n- At 3 years: more had had lasting remission on drugs with early combination (60 vs 41 of 100).\n- BeSt for Kids, 94 children, randomized, drugs changed every 3 months: 71, 70 and 72 of 100 inactive at 2 years whatever the start; 39 of 100 off all drugs.\nEarly combination works faster. The steady change toward the target does most of the work.', ['stop', 'stop3', 'best'], { updated: 'Updated 2025' }),
    F('Safety checks', '- NSAID: CBC, liver, kidney every 6 to 12 months.\n- TNF blocker: CBC and liver yearly. IL-6 blocker: at 1 to 2 months, then every 3 to 4; lipids every 6 months. Abatacept: none by routine.\n- Before a biologic: tuberculosis test, hepatitis B, vaccines up to date ([[before-you-suppress]]).\n- Fever on a biologic: same-day review. IL-6 blockers hide the CRP.\n- Long steroid: height and blood pressure twice a year; eyes, bones, sugar and lipids yearly.', ['acr26', 'still'], { updated: 'Updated 2026' }),
    F('When to stop', 'Taper, do not stop at once. On two drugs, the conventional one goes first. Image joints that are hard to feel before you start (hip, jaw, sacroiliac). No agreed time: many wait a year or more of inactive disease. After stopping a TNF blocker, 39 of 106 children (37%) flared within 8 months. Restart the last drug that worked: 55 of 100 were inactive again at 6 months, 67 at 12.', ['acr26', 'off', 'back'], { updated: 'Updated 2026', varies: true }),
    F('Beyond drugs', 'Physical activity is encouraged whatever the drug, and so are physical and occupational therapy. No diet or supplement treats JIA; a normal healthy diet does the rest. Ask about mood and worry at visits and refer early. School: a second set of books, extra time to write, a pass to stand up. From about 12, see the teen alone for part of the visit and start a written plan for adult care.', ['acr26'], { updated: 'Updated 2026' }),
  ],
  traps: [
    'Accepting "much better" at 6 months with one swollen ankle. The target is zero.',
    'Writing methotrexate "2.5 mg tablets, take 4" without the word weekly and the weekday.',
    'Adding a month of prednisone to every new start. The 2026 guideline advises against it.',
    'Waiting for methotrexate to fail in a child with hip, wrist or jaw disease.',
    'Keeping a milligram dose for years while the child doubles in weight.',
    'Treating a flare after stopping with joint injections only, when the last drug worked well.',
  ],
};
const trtQ: Question[] = [
  Q('jia-treatment', 1, 'A 4-year-old has had one swollen knee for 3 months. Oligoarthritis is diagnosed. What is the recommended first treatment?', ['Methotrexate 15 mg/m² weekly', 'Triamcinolone hexacetonide into the knee, with an NSAID', 'Prednisolone 1 mg/kg for 4 weeks, then a slow taper over 3 months', 'Etanercept 0.8 mg/kg weekly'], 1, 'For a few joints, injection (strong) and a scheduled NSAID (conditional) come first in the 2026 guideline. Methotrexate and then a biologic follow if this is not enough. Oral steroid is advised against as an add-on.', ['acr26']),
  Q('jia-treatment', 2, 'A 10-year-old girl has 14 active joints, both hips included, and positive anti-CCP. Her insurer asks for 3 months of naproxen first. What supports your appeal?', ['An NSAID trial is needed in every type of JIA', 'Biologics are not approved under 12', 'Only two failed csDMARDs allow a biologic', 'A DMARD, including a biologic, is first-line here'], 3, 'In polyarthritis a DMARD from the start is a strong recommendation, and the 2026 text dropped the need to fail methotrexate first. Hip disease, anti-CCP and symmetry are named risk features. Several TNF blockers are approved from age 2.', ['acr26', 'acr26n', 'ada']),
  Q('jia-treatment', 3, 'A child weighs 16 kg and is 102 cm tall (body surface 0.67 m²). What is the label starting dose of oral methotrexate?', ['About 7 mg once a week', 'About 7 mg once a day', 'About 16 mg once a week', 'About 2 mg three times a week'], 0, '10 mg/m² × 0.67 m² is 6.7 mg, once a week. Daily dosing by mistake has caused deaths and carries a boxed warning. Sixteen milligrams would be over 20 mg/m², where marrow toxicity rises.', ['mtx']),
  Q('jia-treatment', 4, 'JADAS10 for a child with polyarthritis: doctor 3, parent 4, 12 active joints, ESR 45. What is the score?', ['19', '21.5', '19.5', '64'], 2, 'Joints stop counting at 10. ESR points are (45 - 20) / 10 = 2.5. So 3 + 4 + 10 + 2.5 = 19.5, high disease activity (above 17 for polyarthritis). Counting all 12 joints would give 21.5.', ['jform', 'jadas']),
  Q('jia-treatment', 5, 'A 9-year-old with RF-negative polyarthritis has taken methotrexate for 3 months. Ten joints became 3. The mother is happy. cJADAS10 is 6. What now?', ['Continue unchanged, since she is improving', 'Stop methotrexate and give an NSAID', 'Add prednisone for 3 months', 'Add a TNF blocker'], 3, 'Three joints are still inflamed, and 6 is moderate activity (above 5 for many joints). The target is inactive disease, and in the trials with 3-monthly changes about 7 in 10 got there. A biologic after inadequate response to the first csDMARD is a strong recommendation. A long steroid course costs growth and bone.', ['acr26', 'jadas', 'best']),
  Q('jia-treatment', 6, 'A 12-year-old has been well for 14 months on adalimumab and methotrexate. The family wants to stop. Which plan fits the 2026 guideline?', ['Taper methotrexate first; warn that flares are common', 'Stop both on the same day', 'Stop adalimumab at once and keep methotrexate for two more years', 'Never stop before the age of 18'], 0, 'With two drugs the conventional one is reduced or stopped first, and biologics are tapered rather than cut. After stopping a TNF blocker 37 of 100 flared within 8 months, so they need a number to call and a visit booked.', ['acr26', 'off']),
  Q('jia-treatment', 7, 'Which drug and child do NOT fit together according to the US label?', ['Abatacept 50 mg weekly, 3 years, 14 kg', 'Adalimumab 20 mg every 2 weeks, 5 years, 18 kg', 'Upadacitinib as the first drug, 6 years, 21 kg', 'Secukinumab 75 mg, enthesitis-related arthritis, 9 years, 30 kg'], 2, 'JAK inhibitors are labeled for polyarticular JIA only after a TNF blocker has failed or was not tolerated. The other three match their labels for age and weight.', ['upa', 'aba', 'ada', 'sec']),
];
const trtC = C('jia-treatment', [
  ['Treat to target in JIA', 'Set inactive disease as the goal, measure at each visit, change treatment until it is reached'],
  ['JADAS10', 'Doctor 0 to 10 + parent 0 to 10 + active joints (max 10) + (ESR - 20)/10 (0 to 10). Range 0 to 40'],
  ['cJADAS10: inactive disease', 'Up to 1.1 with few joints, up to 2.5 with many'],
  ['First drug for one swollen knee', 'Triamcinolone hexacetonide into the joint, plus a scheduled NSAID'],
  ['First step with 5 or more joints (ACR 2026)', 'A DMARD: methotrexate, a biologic (TNF blocker first), or both'],
  ['Methotrexate label start for JIA', '10 mg/m² once a WEEK, with folic or folinic acid'],
  ['Methotrexate lab checks', 'Before, at 1 to 2 months, then every 3 to 4 months. Hold if ALT is over 3 times normal'],
  ['Etanercept dose in JIA', '0.8 mg/kg under the skin once a week, max 50 mg, from age 2'],
  ['Flare after stopping a TNF blocker', '37 of 100 within 8 months; after restart 55 inactive at 6 months and 67 at 12'],
  ['Which drug goes first when tapering two?', 'The conventional one (such as methotrexate), before the biologic'],
]);
const trtK: CaseFile[] = [
  K('jia-treatment', 1, 'Fourteen joints and a violin', 'Rheumatology clinic, Miami. Naomi, 11, plays the violin and has stopped practicing. Her parents fear strong drugs.', [
    step('She has 14 active joints, both wrists among them, for 4 months. RF and anti-CCP are negative. How do you start?', [['Active joints', '14', 'high'], ['ESR', '46 mm/h', 'high'], ['cJADAS10', '24', 'high'], ['Weight', '36 kg']], [
      ['-Naproxen for 3 months', 'With this many joints a DMARD from the start is a strong recommendation.'],
      ['+Methotrexate now, and discuss a TNF blocker today', 'Right. Wrists, symmetry and high markers are risk features, and a biologic need not wait.'],
      ['-Inject all 14 joints', 'Injections are an add-on for a few stubborn joints.'],
      ['-Prednisone 40 mg a day for 6 weeks, then slowly down', 'Advised against as an add-on. It costs growth, bone and mood.'],
    ]),
    step('The parents choose methotrexate alone first. Body surface is 1.2 m². What do you write?', [['ALT', '18 U/L'], ['CBC', 'normal']], [
      ['-Methotrexate 12.5 mg daily for one month', 'Daily methotrexate can kill.'],
      ['-Methotrexate 30 mg every Sunday', 'That is 25 mg/m², above the range with acceptable marrow risk.'],
      ['+Methotrexate 12.5 mg by mouth every SUNDAY, folic acid, labs at 1 to 2 months', 'Right. That is about 10 mg/m². Weekday in capitals, and the family can repeat it back.'],
      ['-Methotrexate 12.5 mg, take as directed', 'The missing word weekly is how accidents happen.'],
    ]),
    step('Month 3: seven active joints. She practices for ten minutes. What do you do?', [['Active joints', '7', 'high'], ['cJADAS10', '13', 'high'], ['ALT', '24 U/L']], [
      ['-Stay on course for 3 more months: half the joints are gone', 'Moderate disease at 3 months rarely melts away without a change.'],
      ['-Swap methotrexate for hydroxychloroquine', 'That is a weaker drug.'],
      ['-Repeat RF and ANA', 'They do not steer this step.'],
      ['+Test for TB and hepatitis B, add adalimumab', 'Right. 36 kg takes 40 mg every 2 weeks. Keep methotrexate beside it.'],
    ]),
    step('Month 9: no active joint, but her smile is crooked and she chews on one side. She has no pain. What next?', [['Active joints', '0'], ['Mouth opening', '34 mm', 'low'], ['Chin', 'moves to the right', 'low']], [
      ['+MRI of both jaw joints with contrast', 'Right. Most inflamed jaws do not hurt, and an opening under 40 mm predicts disease.'],
      ['-A dentist at the next routine visit in 6 months', 'A dentist helps, but the question is active arthritis now.'],
      ['-Ultrasound of the jaw', 'It missed every inflamed jaw in a cohort where MRI found 75%.'],
      ['-Nothing: she has no pain', 'In that cohort 8 of 10 had no symptom.'],
    ]),
    step('Two years later: inactive for 15 months, jaw quiet, she won a competition. The family asks to stop everything. What do you offer?', [['cJADAS10', '0'], ['ESR', '8 mm/h']], [
      ['-Stop both drugs today', 'An abrupt stop of the biologic is not advised.'],
      ['-Keep both until 18', 'Some children stay well without drugs. They deserve the try.'],
      ['+Methotrexate off first, then stretch adalimumab', 'Right. Tell them the odds: about 4 in 10 flare in 8 months, and most regain control.'],
      ['-Stop adalimumab first, because it costs more than the other', 'The conventional drug goes first.'],
    ]),
  ], 'Choose by joints and risk, write WEEKLY, change something at 3 months if any joint is still active, and look at the jaw.', ['acr26', 'mtx', 'ada', 'tmj', 'off']),
  K('jia-treatment', 2, 'One stubborn ankle', 'County clinic, Lake Worth. Deshawn, 6, has two fathers and a new baby brother.', [
    step('A swollen left ankle for 5 months. Three months of naproxen changed little. He limps in the morning. What now?', [['Active joints', '1', 'high'], ['ANA', 'positive', 'high'], ['Weight', '21 kg']], [
      ['-Another 3 months of naproxen', 'Five months of an inflamed joint next to a growth plate is enough.'],
      ['-Cast for 4 weeks', 'It stiffens the joint and wastes the calf.'],
      ['+Triamcinolone hexacetonide into the ankle', 'Right. The published ankle dose is 0.5 mg/kg up to 20 mg: about 10 mg for him.'],
      ['-Prednisolone syrup for a month, then half of it', 'Whole-body side effects for one joint.'],
    ]),
    step('The pharmacist has no hexacetonide. What is the best answer?', [], [
      ['-Cancel and wait for the shortage to end', 'The letter gives no end date.'],
      ['+Ask about the imported ampoule; if none, use acetonide and expect earlier relapse', 'Right. Relapse by 3 months was 20 of 100 with acetonide and 9 with hexacetonide.'],
      ['-Inject methotrexate into the ankle', 'It does not work in the joint.'],
      ['-Use an antibiotic injection', 'There is no infection.'],
    ]),
    step('He gets acetonide. The ankle is quiet for 10 weeks, then swells again, and now the right wrist is swollen as well. What does the guideline advise?', [['Active joints', '2', 'high'], ['Risk joints', 'ankle, wrist', 'high']], [
      ['-A fifth NSAID', 'There is no reason to expect more from it.'],
      ['+Methotrexate by mouth once a week, with folic acid', 'Right. A csDMARD after injections fail is a strong recommendation, and both joints are risk joints.'],
      ['-A biologic plus a JAK inhibitor', 'Never together.'],
      ['-Repeat both injections every 10 weeks for as long as it takes', 'Disease that returns this fast needs a drug for the whole body.'],
    ]),
    step('He vomits every Sunday after the tablet and hides on Saturday night. ALT is normal. What do you try?', [['ALT', '21 U/L'], ['Active joints', '0']], [
      ['-Tell the parents to be firm: the drug works only if it is swallowed', 'Dread builds up and ends treatment.'],
      ['-Give the dose daily in small parts', 'Daily methotrexate is dangerous.'],
      ['-Stop all treatment, since he is quiet', 'He is quiet because of the drug.'],
      ['+Folic acid, bedtime dose, anti-nausea drug, or the injection', 'Right. If this fails a TNF blocker is the next step, not more force.'],
    ]),
    step('At 13 he is off drugs for 3 years. He asks whether he can join the wrestling team. What do you say?', [['Active joints', '0'], ['Leg length', 'equal']], [
      ['-No contact sport for life', 'There is no reason for a ban in a quiet joint.'],
      ['-Only swimming', 'Swimming is fine, and so is wrestling.'],
      ['+Yes. Call early if a joint swells', 'Right. Activity is encouraged, and this visit is a good start for the plan toward adult care.'],
      ['-Only with a daily NSAID and a knee brace', 'A drug without a reason.'],
    ]),
  ], 'Few joints: inject, then methotrexate if they return. Shortage and nausea are problems to solve, not reasons to stop.', ['acr26', 'inj', 'hexa']),
];

/* ───────────── 3. Uveitis ───────────── */
const uveT: Topic = {
  id: 'jia-uveitis', name: 'The silent eye', short: 'JIA uveitis', pillar: 'child', hue: 190, icon: 'Eye',
  oneLiner: 'The eye of a young child with JIA can be inflamed for months with no redness and no pain. Only a slit lamp sees it, so the calendar protects the sight.',
  bigIdeas: [
    'Chronic uveitis in JIA is white, painless and quiet. Parents, teachers and penlights miss it.',
    'Risk is highest with ANA, onset before 7 and the first 4 years. These children need a slit lamp every 3 months.',
    'The joints do not warn you: the eye can flare while every joint is still, and in a few children the eye comes first.',
    'Steroid drops are the match, not the furnace. One or two drops a day still needed means that a systemic drug is needed.',
    'Adalimumab with methotrexate cut treatment failure from 60 to 27 of 100 children.',
    'Stopping is risky as well: 68 of 100 relapsed within a year after adalimumab was stopped. So keep checking.',
  ],
  tools: ['quiet-eye', 'eye-schedule', 'drops-or-step'],
  facts: [
    F('Words used here', '- Uveitis: inflammation of the middle coat of the eye (iris, ciliary body, choroid). Anterior: the front part.\n- Chronic anterior uveitis (CAU): lasts for months, white eye, little or no pain.\n- Acute anterior uveitis (AAU): sudden red, painful, light-shy eye.\n- Slit lamp: a microscope with a thin beam that shows single cells in the clear fluid.\n- Cells and flare: floating white cells, and the haze of leaked protein.\n- Synechiae: iris stuck to the lens. Band keratopathy: a chalky stripe across the cornea.', ['uvrev', 'uv19', 'uvout']),
    F('Why the eye?', 'The same child who forms ANA early in life and has a few inflamed joints is prone to inflammation of iris and ciliary body. The leaking vessels let protein and cells into the clear fluid. Protein makes the iris sticky, so it glues to the lens. The lens clouds, the drain blocks. None of this hurts, because the inflammation is slow. ANA itself is a marker and not the weapon.', ['uvrev', 'nig']),
    F('How often and when', 'Uveitis is found in 8 to 30 of 100 children with JIA, depending on the country and the clinic. Half of it appears within 3 months of the arthritis and 90% within 4 years. In 2 to 7 of 100 the eye is first, so the first slit lamp exam belongs in the first weeks after the diagnosis. By type: oligoarthritis 17 to 26 of 100, RF-negative polyarthritis 4 to 25, RF-positive 0 to 2.', ['uvrev', 'uvout', 'mac'], { varies: true }),
    F('Who is screened how often', 'Every 3 months when ALL are true:\n- oligoarthritis, RF-negative polyarthritis, psoriatic or undifferentiated arthritis\n- ANA positive\n- onset before the 7th birthday\n- 4 years or less since onset\nEvery 6 to 12 months for everyone else: ANA negative, onset at 7 or later, more than 4 years, and all children with systemic, RF-positive or enthesitis-related arthritis. The 2026 guideline keeps the 3-month rule for high risk. UK schedules are tighter at the start.', ['uv19', 'acr26'], { updated: 'Confirmed 2026', varies: true }),
    F('Grading what the lamp sees', 'Cells in a beam 1 mm by 1 mm: grade 0.5+ is 1 to 5, 1+ is 6 to 15, 2+ is 16 to 25, 3+ is 26 to 50, 4+ is more than 50. Flare runs from 0 (clear) to 4+ (fibrin strands), by how well iris details show. Treatment aims at grade 0. Cells follow the disease. Flare can stay after damage, because the vessels keep leaking.', ['sun', 'uvout']),
    F('What it does to sight', 'At the first eye exam of 72 affected children in one center: iris stuck in 19, cataract in 12, band keratopathy in 10, glaucoma in 2, macular swelling in 2. In a review nearly 1 in 5 had lost sight in at least one eye by adulthood. More cells and flare at the start, both eyes, and earlier eye surgery go with worse sight. In a child under about 8, a blurred eye also becomes a lazy eye.', ['uvcoh', 'uvout', 'uvrev']),
    F('First treatment: drops', 'Prednisolone acetate 1% drops, several times a day at first, tapered by the eye doctor. The 2026 guideline prefers it to difluprednate, and advises against steroid injections in or around the eye. Drops cause cataract and pressure: with 2 or more a day the risk of high pressure rises, and more than 3 a day adds to cataract. Aim to be off within about 3 months. A dilating drop keeps the iris moving.', ['uv19', 'acr26'], { updated: 'Updated 2026' }),
    F('When drops are not enough', '- Still 1 to 2 drops a day needed and no DMARD: add one.\n- Uveitis at diagnosis that needs 1 to 2 drops a day: start a DMARD now.\n- On a DMARD and still 1 to 2 drops for 3 months: change or raise the DMARD.\n- Methotrexate comes first (oral preferred since 2026).\n- Sight in danger (synechiae, band, cataract, low or high pressure): methotrexate and a TNF antibody together at once.', ['acr26'], { updated: 'Updated 2026' }),
    F('Adalimumab for the eye', 'SYCAMORE: 90 children with active uveitis on methotrexate. Failure in 16 of 60 with adalimumab (27%) and 18 of 30 with placebo (60%), hazard ratio 0.25 (0.12 to 0.49). Dose by weight every 2 weeks. The 2026 guideline goes further: use a higher than standard TNF dose from the start, for example weekly, and raise the dose before changing the drug. Next in line: infliximab, then tocilizumab. Do not use etanercept for the eye: the 2019 panel put both antibodies ahead of it. The US eye label of adalimumab does not name anterior uveitis, so expect paperwork.', ['syc', 'acr26', 'uv19', 'ada'], { updated: 'Updated 2026', varies: true }),
    F('Checks when treatment changes', '- Quiet eye on stable treatment: at least every 3 months.\n- After every step down in drops: within 1 month.\n- After every step down or stop of methotrexate or a biologic: within 2 months.\n- Active eye: as the eye doctor says, often every 2 to 6 weeks.\nWrite the next date before the family leaves. The joints being well is no reason to skip.', ['uv19', 'acr26'], { updated: 'Confirmed 2026' }),
    F('Stopping', 'Drops go first, then the systemic drug, and only after at least 2 quiet years. ADJUST: 87 patients quiet for at least a year on adalimumab. Relapse of eye or joints within 48 weeks: 30 of 44 on placebo (68%), 6 of 43 who continued (14%). Median time to relapse on placebo: 17 weeks. All who restarted and finished follow-up regained control, in a median of 15 weeks. So stopping is a fair trial with a close watch, not a harmless step.', ['acr26', 'adj'], { updated: 'Updated 2025' }),
    F('The other eye disease: red and painful', 'Children with enthesitis-related arthritis or B27 get sudden attacks: one red, painful, light-shy eye. They notice it themselves. Teach them to come the same day. One short attack in a child whose joints are well controlled needs drops, not a new systemic drug. Repeated attacks on etanercept favor a change to a TNF antibody. More in [[gut-eye-joint]].', ['uv19']),
    F('What to tell parents', 'Say it plainly: "The eye can be sick while it looks well. You will not see it and your child will not feel it. The lamp sees it early, when drops still work. Please never skip the date, even if the joints are fine." Signs that do show are late: a pupil that is not round, a white or gray pupil, a squint, sitting close to the screen.', ['uvrev', 'uv19']),
  ],
  traps: [
    'Trusting a white, painless eye. It is the usual look of this disease.',
    'Checking with a penlight or a school vision test instead of a slit lamp.',
    'Leaving a child on two steroid drops a day for a year because the eye is calm.',
    'Choosing etanercept for a child with uveitis.',
    'Dropping the eye visits when the joints are in remission or after the drugs are stopped.',
    'Sending every child for a check every 3 months for life: risk falls with time, age at onset and ANA.',
  ],
};
const uveQ: Question[] = [
  Q('jia-uveitis', 1, 'A girl has ANA-positive oligoarthritis that began at 3. She is 5 now. Her eyes were normal at 3 exams. How often should she have a slit lamp exam?', ['Every 3 months', 'Every 6 months', 'Every 12 months', 'Only if an eye turns red'], 0, 'All four conditions hold: a risk type, ANA, onset before 7, and 4 years or less since onset (she is at 2 years). She leaves the group after 4 years, at 7. Redness is not a signal, because this uveitis stays white.', ['uv19', 'acr26']),
  Q('jia-uveitis', 2, 'A 14-year-old boy with enthesitis-related arthritis wakes with a red, painful right eye and cannot stand light. What is this most likely?', ['Chronic uveitis of JIA', 'Allergic conjunctivitis: antihistamine drops for a week', 'Acute anterior uveitis: eye exam the same day', 'Dry eye from his medicine'], 2, 'Sudden, one-sided, red, painful and light-shy fits the B27-type attack. It needs a slit lamp today and drops. Chronic uveitis of JIA is painless and white. Allergy itches in both eyes.', ['uv19']),
  Q('jia-uveitis', 3, 'A 6-year-old has had uveitis for 5 months. She is quiet on 2 drops of prednisolone 1% a day; each try to go lower brings cells back. She takes no other drug. What is best?', ['Continue two drops a day for a year, since the eye is calm', 'Add methotrexate and then taper the drops', 'Inject steroid beside the eye', 'Change to difluprednate drops'], 1, 'Needing 1 to 2 drops a day without a DMARD is the point to add one. Long drops bring cataract and high pressure. Steroid injections and difluprednate are both advised against in the 2026 guideline.', ['acr26', 'uv19']),
  Q('jia-uveitis', 4, 'The slit lamp shows 20 cells in a 1 mm by 1 mm beam. Which grade is that?', ['0.5+', '1+', '3+', '2+'], 3, 'Sixteen to 25 cells is 2+. One to 5 is 0.5+, 6 to 15 is 1+, 26 to 50 is 3+ and over 50 is 4+.', ['sun']),
  Q('jia-uveitis', 5, 'At the first eye visit a 4-year-old has 3+ cells, an iris stuck to the lens in both eyes and an early band across the cornea. Joints: one mildly swollen knee. What should start?', ['Drops alone, review in 3 months', 'Drops and methotrexate; a biologic if this fails after 6 months', 'Drops, with methotrexate and a TNF antibody together', 'Etanercept, since it treats the knee too'], 2, 'Synechiae and a band mean that sight is at risk. Then the guideline starts a csDMARD and a TNF antibody together, even with quiet joints. Etanercept is the wrong TNF blocker for the eye.', ['acr26', 'uv19']),
  Q('jia-uveitis', 6, 'A child has been quiet for 26 months on adalimumab. The parents want to stop. Which statement is correct?', ['After two quiet years relapse is rare', 'In a trial 68 of 100 relapsed within a year of stopping', 'If it relapses, adalimumab will not work again', 'The next eye exam can wait for 6 months after stopping'], 1, 'In ADJUST 30 of 44 relapsed on placebo and 6 of 43 who continued. Those who restarted regained control. The eye exam belongs within 2 months of the change, since the median time to relapse was 17 weeks.', ['adj', 'acr26']),
  Q('jia-uveitis', 7, 'A mother says: "Her knee has been fine for a year and her eyes look perfect. Can we skip the eye doctor?" What is the best reply?', ['No: this uveitis is invisible and does not follow the joints', 'Yes, eyes and joints go together', 'Yes, if she passes the vision test at school and has no pain', 'No, because insurance needs the visit'], 0, 'The eye can flare with quiet joints and look normal from outside. A vision test turns abnormal late, after damage. The reason to go is the early view that only the lamp gives.', ['uvrev', 'uv19']),
];
const uveC = C('jia-uveitis', [
  ['Uveitis', 'Inflammation of the middle coat of the eye: iris, ciliary body, choroid'],
  ['Cells and flare', 'White cells floating in the front chamber, and the haze of leaked protein'],
  ['Synechiae', 'Iris stuck to the lens (posterior) or to the cornea edge; the pupil is no longer round'],
  ['Band keratopathy', 'A stripe of calcium across the cornea after long inflammation'],
  ['Eye checks every 3 months: which children?', 'Oligo, RF-negative poly, psoriatic or undifferentiated AND ANA positive AND onset before 7 AND 4 years or less'],
  ['SUN grade 2+', '16 to 25 cells in a 1 mm by 1 mm slit beam'],
  ['Eye exam after a change in drops, and in a DMARD', 'Within 1 month, and within 2 months'],
  ['SYCAMORE', 'Adalimumab added to methotrexate: failure 27% vs 60%, hazard ratio 0.25'],
  ['ADJUST', 'Stopping adalimumab after a quiet year: relapse 68% vs 14% within 48 weeks'],
  ['TNF blocker to avoid for uveitis', 'Etanercept; use an antibody (adalimumab, infliximab)'],
]);
const uveK: CaseFile[] = [
  K('jia-uveitis', 1, 'The eyes that looked perfect', 'School nurse office, then eye clinic, West Palm Beach. Lucia, 5, was diagnosed with JIA 14 months ago.', [
    step('Lucia missed two eye visits after the family moved. Her joints are quiet. The nurse finds normal vision and white eyes. What does that prove?', [['ANA', 'positive', 'high'], ['Onset', 'age 4'], ['Last slit lamp', '9 months ago', 'high']], [
      ['-The eyes are healthy', 'Neither redness nor early vision loss comes with this uveitis.'],
      ['-She can go to yearly checks', 'She is still in the 3-month group until age 8.'],
      ['+Nothing: she needs a slit lamp now', 'Right. She is two visits behind in the highest-risk years.'],
      ['-The joints are quiet, so the eyes are as well', 'Eyes and joints flare on their own.'],
    ]),
    step('The slit lamp counts 12 cells in the right eye and 3 in the left. The pupils are round. What are the grades?', [['Right eye', '12 cells', 'high'], ['Left eye', '3 cells', 'high'], ['Pressure', '14 mmHg']], [
      ['+Right 1+, left 0.5+: active uveitis in both', 'Right. No synechiae yet: this is the moment when treatment saves sight.'],
      ['-Right 3+, left 1+', '3+ starts at 26 cells.'],
      ['-Both normal, since fewer than 15 is allowed', 'A healthy chamber has no cells.'],
      ['-Right 2+, left 0', 'Twelve is 1+, and three cells is not zero.'],
    ]),
    step('Prednisolone 1% drops are started. Seven weeks later the eyes are quiet on 2 drops a day, and cells return on one. What next?', [['Drops', '2 a day', 'high'], ['DMARD', 'none']], [
      ['-Two drops a day for good', 'Two or more a day raise the pressure, and cataract follows.'],
      ['+Add methotrexate once a week, taper the drops slowly', 'Right. Drop dependence is the signal for a systemic drug.'],
      ['-Oral prednisone for 3 months in place of the drops', 'Drops are preferred to whole-body steroid for short-term control.'],
      ['-Stop the drops and wait', 'The cells already came back.'],
    ]),
    step('Four months on methotrexate: still 1+ on 2 drops a day. What is the next step?', [['Right eye', '1+', 'high'], ['Weight', '19 kg']], [
      ['-Etanercept 0.8 mg/kg weekly', 'Good for joints, poor for this eye.'],
      ['-A second kind of steroid drop', 'The steroid is the problem to leave behind.'],
      ['-Give methotrexate another year', 'Three months with 1 to 2 drops still needed is the limit.'],
      ['+Add adalimumab', 'Right. 20 mg every 2 weeks at 19 kg, and higher or weekly dosing is an option. In the trial failure fell from 60 to 27 of 100.'],
    ]),
    step('She is 8 and has been quiet for 2 years without drops. Methotrexate was stopped 3 weeks ago. When is the next eye exam?', [['Drops', 'none'], ['Cells', '0']], [
      ['-In a year', 'Most relapses would be old by then.'],
      ['+Within 2 months of the change, then every 3 months', 'Right. A step down in a DMARD needs an exam within 2 months.'],
      ['-When she notices blurred sight or the eye turns red', 'That is damage, not a warning.'],
      ['-After adalimumab is stopped as well', 'Every single change needs its own check.'],
    ]),
  ], 'White, painless and normal at school means nothing. The date with the slit lamp is the treatment that saves sight.', ['uv19', 'acr26', 'syc', 'sun']),
  K('jia-uveitis', 2, 'Two eyes, two stories', 'Emergency department, Jupiter. Kwame, 15, has heel pain and back stiffness treated with etanercept.', [
    step('His left eye turned red overnight. Light hurts and sight is blurred. A clinic gave antibiotic drops. What is the clue that this is not conjunctivitis?', [['Left eye', 'red around the iris', 'high'], ['Discharge', 'none'], ['HLA-B27', 'positive', 'high']], [
      ['-The red color itself', 'Both are red.'],
      ['+Pain with light, blurred sight and no discharge', 'Right. That is the iris, not the surface.'],
      ['-His age', 'Teens get both.'],
      ['-It is only one eye, and conjunctivitis takes both', 'Conjunctivitis often starts in one eye as well.'],
    ]),
    step('What does he need today?', [], [
      ['-More antibiotic drops for a week', 'The iris may stick to the lens in days.'],
      ['-An MRI of the brain', 'Nothing points there.'],
      ['-A visit with rheumatology next month', 'The eye cannot wait.'],
      ['+Slit lamp by an eye doctor', 'Right. Then steroid drops and a dilating drop.'],
    ]),
    step('The lamp shows 3+ cells. It clears in 3 weeks with drops. Joints and back are quiet. Do you change etanercept?', [['Attacks so far', '1'], ['Active joints', '0']], [
      ['+Not for one short attack; teach him the signs', 'Right. Drops first when a well controlled child has one short attack.'],
      ['-Yes, stop all immune drugs', 'Joints and spine would pay for it.'],
      ['-Yes, add prednisone for 6 months', 'Far more harm than help.'],
      ['-Yes, add a JAK inhibitor on top of etanercept', 'Never two targeted drugs together.'],
    ]),
    step('He has a third attack in 10 months. What now?', [['Attacks', '3', 'high']], [
      ['-Drops at home whenever it turns red, without a visit', 'Each attack can scar.'],
      ['-Double etanercept', 'It does not protect the eye well.'],
      ['+Switch to a TNF antibody such as adalimumab', 'Right. Repeated attacks on etanercept favor an antibody.'],
      ['-Remove the eye lens', 'There is no cataract.'],
    ]),
    step('His sister, 4, has JIA with one swollen knee and positive ANA. Their mother says: "I know what uveitis looks like now." What do you tell her?', [['Sister', 'ANA positive', 'high']], [
      ['-Good, then call us on the day when her eye turns red', 'It will not turn red.'],
      ['-She has the same disease as Kwame', 'Two different diseases of the same eye layer.'],
      ['-Girls do not get uveitis', 'They get it often.'],
      ['+Hers will look normal: slit lamp every 3 months', 'Right. His eye shouts, hers is silent.'],
    ]),
  ], 'B27 uveitis is red and painful and brings the patient in. JIA uveitis is silent and only the calendar finds it.', ['uv19']),
];

/* ───────────── 4. Still disease ───────────── */
const stiT: Topic = {
  id: 'still-disease', name: 'Still disease and macrophage activation', short: 'Still disease', pillar: 'child', hue: 5, icon: 'Thermometer',
  oneLiner: 'Fever that spikes once a day, a salmon rash that comes and goes with it, sore joints and a very high ferritin, at any age. Block IL-1 or IL-6 early, and watch for the day the counts fall.',
  bigIdeas: [
    'Systemic JIA and adult-onset Still disease are one disease with one name: Still disease.',
    'The fever chart is the best test: one spike a day to 39 °C (102.2 °F) or more, normal or low in between.',
    'Arthritis can come a month late. Waiting for it delays treatment.',
    'An IL-1 or IL-6 blocker comes first, as early as possible. Steroid alone is the old way.',
    'Macrophage activation syndrome is the killer: fever stops falling, platelets and fibrinogen drop, ferritin soars. A normal platelet count in active Still disease is already too low.',
    'With an IL-1 blocker first, about three quarters of children had inactive disease at one year and half were off all drugs.',
  ],
  tools: ['fever-chart', 'mas-watch', 'mas-score', 'il1-window'],
  facts: [
    F('Words used here', '- Still disease: the joint name for systemic JIA (onset before 16) and adult-onset Still disease (AOSD).\n- Quotidian fever: one spike a day, with normal or low temperature between.\n- Macrophage activation syndrome (MAS): a storm of activated macrophages and T cells; the form of hemophagocytic lymphohistiocytosis (HLH) that comes with rheumatic disease.\n- Ferritin: an iron protein that macrophages release.\n- Clinically inactive disease (CID): no symptom of the disease and a normal ESR or CRP. Remission: 6 months of it.', ['still', 'aosd']),
    F('What drives it', 'Innate immune cells release IL-1, IL-6 and IL-18. IL-1 and IL-6 make the fever, the rash, the CRP and the high platelets. IL-18 pushes T cells to make interferon gamma, which switches macrophages on: that is the road to MAS. No autoantibody takes part, so ANA and RF are usually negative. The blood marker IL-18 and the S100 proteins support the diagnosis where a lab offers them.', ['still']),
    F('The picture', '- Fever of 39 °C (102.2 °F) or more, usually daily, for at least 7 days\n- Rash: salmon-pink spots on trunk and upper limbs, there with the spike and gone after. On brown and black skin it is hard to see: look during the spike, at a slant, and feel for faint warmth\n- Joint or muscle pain nearly always; swollen joints on average a month later\n- High neutrophils, CRP, ESR, platelets, ferritin\nAdults add a sore throat. Big nodes, a large spleen and fluid around the heart are common. No single sign proves it.', ['still', 'aosd'], { updated: 'Updated 2024' }),
    F('Criteria', '- Yamaguchi: 5 of 9 with at least 2 major. Major: fever of 39 °C for a week, joint pain for 2 weeks, typical rash, white cells of 10 or more with 80% neutrophils. Minor: sore throat, large nodes or spleen, liver tests, negative ANA and RF. Infection, cancer and other rheumatic disease must be out. Sensitivity about 94 to 96%, in children as well.\n- ILAR for children: arthritis plus fever for 2 weeks and one of rash, nodes, liver or spleen, serositis. It misses children whose joints are late.', ['still', 'aosd']),
    F('Ferritin', 'Very high ferritin fits, but sepsis, leukemia, liver failure and HLH do it as well. A glycosylated share of 20% or less with a ferritin over 5 times normal: specificity 93%, sensitivity 43%. The trend counts more than one value. Measure it at every visit in active disease and daily when MAS is possible.', ['aosd', 'still']),
    F('What to exclude first', '- Infection: blood cultures, EBV, CMV, parvovirus, tuberculosis, travel\n- Leukemia, lymphoma, neuroblastoma: smear, LDH, imaging, marrow or node before steroid if in doubt\n- [[kawasaki]] and [[mis-c]] in children\n- Reactions to drugs; other fever syndromes ([[periodic-fevers]])\n- In men over 50: VEXAS\nIf bacterial infection is still possible, an IL-1 blocker is preferred to an IL-6 blocker. NSAIDs may ease fever while you look.', ['still']),
    F('First treatment', '- IL-1 or IL-6 blocker as soon as the diagnosis stands, best within 3 months (ACR 2026: strong, neither preferred).\n- Not NSAID alone, not methotrexate alone, not steroid alone.\n- High-dose steroid (from 1 mg/kg/day; 2 in children) for severe disease, pericarditis or threatening MAS, then down fast.\n- Joints still active when the fever is gone: methotrexate or a joint injection, then another biologic, then a JAK inhibitor.', ['acr26', 'still'], { updated: 'Updated 2026' }),
    F('Doses', '- Anakinra: 1 to 2 mg/kg/day under the skin, up to 4 mg/kg/day in children; 100 mg/day from 50 kg (European label; use for Still disease in the US is off label).\n- Canakinumab, from 2 years and 7.5 kg: 4 mg/kg every 4 weeks, max 300 mg. ACR30 response at day 15 in 84 vs 10 of 100 on placebo.\n- Tocilizumab IV, from 2: 12 mg/kg under 30 kg, 8 mg/kg from 30 kg, every 2 weeks. Under the skin 162 mg every 2 weeks, weekly from 30 kg.\nCheck neutrophils monthly at first with anakinra.', ['kin', 'ila', 'toc'], { varies: true }),
    F('Targets on the calendar', '- Day 7: no fever, CRP down by more than half\n- Week 4: no fever, active joints down by more than half, normal CRP, both ratings under 20 of 100\n- Month 3: inactive with steroid under 0.2 mg/kg/day (child) or 0.1 (adult)\n- Month 6: inactive without steroid\nMissed? Change to the other class. After 3 to 6 months inactive without steroid, stretch the intervals of the biologic step by step.', ['still'], { updated: 'Updated 2024' }),
    F('MAS: see it early', 'It strikes 15 to 20 of 100, at onset, in a flare, with an infection or while drugs are tapered. The signs are changes: the fever becomes constant, the spleen grows, the child gets sleepy or bleeds. Ferritin, AST, LDH, triglycerides and d-dimer rise. Platelets, white cells, fibrinogen and ESR fall. In active Still disease platelets and fibrinogen should be high, so "normal" is a fall. Of 362 patients 35% had brain signs, 20% bled, a third needed intensive care and 8% died.', ['still', 'mas362']),
    F('MAS: criteria', '2016 rule, for a child with fever and known or suspected Still disease: ferritin over 684 ng/mL AND two of\n- platelets 181 ×10⁹/L or less\n- AST over 48 U/L\n- triglycerides over 156 mg/dL (1.8 mmol/L)\n- fibrinogen 360 mg/dL (3.6 g/L) or less\nSensitivity 73%, specificity 99%. So a child who fails the rule can still have MAS: treat the trend. Tocilizumab and canakinumab hide fever and hold ferritin down. The 2022 EULAR/ACR paper gives no point score: it says that no single set is enough.', ['mas16', 'still', 'hlh'], { updated: 'Updated 2023' }),
    F('MAS: treatment', 'Hospital, today, with rheumatology, hematology and often intensive care. Do not wait for a marrow or for every criterion.\n- Methylprednisolone 15 to 30 mg/kg/day IV, max 1 g, is the base.\n- Anakinra at higher doses (over 4 mg/kg/day; 5 to 10 in the 2022 paper), or an IL-6 blocker.\n- Next: another biologic, emapalumab or a JAK inhibitor, before cyclosporine (ACR 2026). European advice still lists cyclosporine early.\n- Emapalumab (FDA June 2025, for MAS that resists or returns after steroid): 6 mg/kg, then 3 mg/kg every 3 days for 5 doses, then twice a week. Complete response at week 8 in 21 of 39.\n- Treat the infection that set it off.', ['still', 'hlh', 'acr26', 'ema'], { updated: 'Updated 2026', varies: true }),
    F('The lung', 'A new and dangerous partner, mostly in toddlers. In a series of 61 children: median onset at 2.3 years, clubbing in 61%, itchy rash that stays in 56%, eosinophils in 37%, severe allergic reaction to tocilizumab in 14 of 37, survival at 5 years 42%. Risk: onset in infancy, Down syndrome, repeated MAS, very high IL-18, HLA-DRB1*15. Look at fingertips, breathing rate and oxygen at every visit; CT of the chest at the first sign. Lung disease is no absolute reason to stop IL-1 or IL-6 blockers (ACR 2026, EULAR 2024).', ['lung', 'still', 'acr26'], { updated: 'Updated 2026', varies: true }),
  ],
  traps: [
    'Waiting for a swollen joint before you say Still disease.',
    'Asking about the rash at noon. It is there with the evening spike.',
    'Feeling relieved when platelets fall to normal and the ESR drops while the child looks worse.',
    'Ruling MAS out because the 2016 rule is not met. It misses about one in four.',
    'Trusting a cool forehead and a normal CRP in a child on tocilizumab.',
    'Months of prednisone because the biologic needs paperwork. Call the insurer today.',
  ],
};
const stiQ: Question[] = [
  Q('still-disease', 1, 'A 5-year-old has had fever to 40 °C (104 °F) every evening for 12 days and looks well in the morning. A pale pink rash is seen only during the fever. Knees hurt but are not swollen. CRP 140 mg/L, white cells 22, ferritin 2,400 ng/mL. Cultures and smear are normal. What is true?', ['Still disease cannot be named before a joint has swollen', 'Still disease is likely; joints may swell later', 'The rash shows that it is a viral infection', 'RF must be positive to go on'], 1, 'Daily spikes, a rash that follows them, joint pain, neutrophils and ferritin fit. The 2024 recommendations say that arthritis is not needed and comes a median of a month later. RF and ANA are usually negative.', ['still']),
  Q('still-disease', 2, 'Infection and leukemia are excluded in this child. What is the best first treatment?', ['Methotrexate 15 mg/m² weekly', 'Naproxen for 3 months', 'An IL-1 or IL-6 blocker', 'Prednisone alone for 6 months, then a biologic if it fails'], 2, 'Both the 2024 European and the 2026 ACR guidance put an IL-1 or IL-6 blocker first. Methotrexate was no better than placebo for systemic disease. NSAID or steroid alone is advised against, and long steroid costs growth.', ['acr26', 'still']),
  Q('still-disease', 3, 'A 7-year-old with Still disease on day 9 in hospital: the fever no longer falls. Platelets went from 520 to 190, ESR from 98 to 30, AST is 160, ferritin 11,000. What is happening?', ['The disease is getting better', 'Iron overload', 'A side effect of paracetamol on the liver', 'Macrophage activation syndrome'], 3, 'Falling platelets and ESR with rising ferritin and AST and constant fever are the pattern of MAS. ESR falls because fibrinogen is used up. Recovery would bring all of them, ferritin included, toward normal.', ['still', 'mas362']),
  Q('still-disease', 4, 'Which set meets the 2016 rule for MAS in a febrile child with Still disease?', ['Ferritin 900, platelets 170, AST 60', 'Ferritin 600, platelets 90, AST 300, fibrinogen 120', 'Ferritin 5,000, platelets 400, AST 30, triglycerides 100', 'Ferritin 700, platelets 300, AST 90'], 0, 'The ferritin must be over 684 and two of the four others must be met: platelets 181 or less and AST over 48 do it. The second set looks alarming and fails only on ferritin, which shows why the rule misses real cases. The last has only one minor item, AST.', ['mas16']),
  Q('still-disease', 5, 'A 24-year-old man has daily fever to 39.5 °C, sore throat, wrist pain and a faint evening rash for 2 weeks. White cells 18 with 88% neutrophils, ANA and RF negative, ferritin 6,000. What still has to happen before the diagnosis stands?', ['HLA-B27 typing', 'Swelling in at least two joints that has lasted for 6 weeks', 'Exclusion of infection, lymphoma and other rheumatic disease', 'A skin biopsy that proves it'], 2, 'He meets the Yamaguchi numbers, but the set counts only after infection, cancer and other rheumatic disease are out. Arthritis is not needed, joint pain is. No biopsy or tissue type proves Still disease.', ['aosd', 'still']),
  Q('still-disease', 6, 'A 2-year-old with Still disease and Down syndrome had MAS twice. Now her fingertips are round and her oxygen saturation is 93% in sleep. What next?', ['Chest CT and referral to an expert center', 'Reassure: clubbing is common in toddlers', 'Stop every biologic for good today', 'Wait for a cough to appear'], 0, 'Clubbing, low oxygen, early onset, Down syndrome and repeated MAS are the profile of Still lung disease. Cough comes late or not at all. Stopping IL-1 or IL-6 blockers is not advised as a rule, because flares and MAS follow.', ['lung', 'still']),
  Q('still-disease', 7, 'A child on tocilizumab for Still disease is pale and sleepy. Temperature 37.4 °C, CRP 2 mg/L, platelets 140, AST 210, ferritin 640. Which reading is right?', ['No fever and a normal CRP exclude MAS', 'MAS is possible: treat the trend and call the team now', 'The 2016 rule is not met, so send her home', 'It is a simple viral illness'], 1, 'IL-6 blockade hides fever and CRP and can hold ferritin under the cut. Falling platelets, a high AST and a sleepy child are enough to act. The 2016 rule was made for studies and misses about a quarter of cases.', ['still', 'mas16']),
];
const stiC = C('still-disease', [
  ['Still disease', 'One disease at any age: daily spiking fever, evanescent rash, joint pain, very high markers. Joins systemic JIA and adult-onset Still disease'],
  ['Quotidian fever', 'One spike a day, to 39 °C or more, with normal or low values between'],
  ['Evanescent rash', 'Salmon-pink spots that appear with the fever spike and fade within hours'],
  ['Macrophage activation syndrome', 'Storm of macrophages and T cells: constant fever, high ferritin, falling platelets and fibrinogen, liver and brain signs'],
  ['2016 MAS rule', 'Fever + ferritin over 684 + two of: platelets 181 or less, AST over 48, triglycerides over 156, fibrinogen 360 or less'],
  ['Why does the ESR fall in MAS?', 'Fibrinogen is used up, and red cells sink more slowly'],
  ['First-line drugs for Still disease', 'IL-1 blocker (anakinra, canakinumab) or IL-6 blocker (tocilizumab), as early as possible'],
  ['Targets: day 7, month 3, month 6', 'No fever and CRP halved; inactive on tiny steroid; inactive without steroid'],
  ['Emapalumab', 'Antibody to interferon gamma. FDA approved June 2025 for MAS in Still disease after steroid failure or relapse'],
  ['Warning signs of Still lung disease', 'Clubbing, fast breathing, low oxygen, itchy fixed rash, eosinophils; toddlers, Down syndrome, repeated MAS'],
]);
const stiK: CaseFile[] = [
  K('still-disease', 1, 'Every evening at seven', 'Children ward, West Palm Beach. Imani, 4, dark brown skin, day 11 of fever. Her mother works nights.', [
    step('Three antibiotics have not helped. She plays every morning and shivers every evening. What do you ask the ward to do?', [['Highest', '104.2 °F (40.1 °C)', 'high'], ['Morning', '97.5 °F (36.4 °C)'], ['White cells', '24 ×10⁹/L', 'high']], [
      ['+Chart the fever, look at the skin in the spike', 'Right. The chart shows the once-a-day pattern, and the rash lives only in the spike.'],
      ['-Change to a fourth antibiotic', 'A bacterial infection does not give a well child every morning for 11 days.'],
      ['-Give paracetamol by the clock so the chart stays flat', 'It wipes out the best clue.'],
      ['-Discharge: she looks well', 'She looks well at the wrong hour.'],
    ]),
    step('At 7 pm the night nurse calls: warm, slightly raised spots on the trunk, gone by 9. Knees and wrists hurt. Which work-up comes before treatment?', [['Ferritin', '3,800 ng/mL', 'high'], ['Platelets', '610 ×10⁹/L', 'high'], ['CRP', '162 mg/L', 'high']], [
      ['-A skin biopsy, and wait 10 days for the special stains and cultures', 'It cannot prove the disease.'],
      ['-None, start prednisone tonight', 'Steroid can hide leukemia and lymphoma.'],
      ['+Cultures, EBV and CMV, smear, LDH, heart echo, belly ultrasound', 'Right. Look for infection, cancer, and fluid around the heart. Keep Kawasaki disease in mind.'],
      ['-ANA and RF, and treat if negative', 'Both are usually negative and exclude little.'],
    ]),
    step('All clean; a thin rim of fluid around the heart. No joint is swollen. How do you treat?', [['Pericardial fluid', 'small', 'high'], ['Weight', '16 kg']], [
      ['-Wait until a joint swells, so that the criteria fit', 'Joints can be weeks late, and the window is now.'],
      ['-Naproxen and discharge', 'NSAID alone is advised against as first treatment.'],
      ['-Methotrexate 10 mg weekly', 'It did not beat placebo in systemic disease.'],
      ['+Anakinra 2 mg/kg/day (about 32 mg), with rheumatology', 'Right. Early IL-1 blockade, up to 4 mg/kg/day if needed. A short steroid course is an option if the heart fluid grows.'],
    ]),
    step('Day 7: no fever since day 2, CRP 48. Which target applies?', [['CRP', '48 mg/L', 'high'], ['Fever', 'none']], [
      ['-Failure: the CRP is still ten times the normal value', 'A normal CRP is the goal for week 4.'],
      ['+On target: no fever and CRP down by over half', 'Right. Next look at week 4: normal CRP and half the active joints.'],
      ['-Cured: stop the injections', 'Too early. Taper after months of inactive disease.'],
      ['-Add tocilizumab', 'Never two biologics together, and none is needed.'],
    ]),
    step('Month 7: inactive for 5 months, never had steroid. Her mother asks what now.', [['CRP', '1 mg/L'], ['Ferritin', '42 ng/mL']], [
      ['-Anakinra for life', 'Half the children in one cohort were off all drugs at a year.'],
      ['-Stop today: with a normal CRP there is nothing left to treat', 'A flare can start as MAS.'],
      ['+Stretch the injections step by step, with a fever plan', 'Right. After 3 to 6 months inactive. Any fever: ferritin and counts on the same day.'],
      ['-Change to methotrexate', 'There is no arthritis to treat.'],
    ]),
  ], 'Let the fever speak: chart it, look at the skin at the spike, exclude the mimics, and start IL-1 or IL-6 blockade before a joint swells.', ['still', 'acr26', 'ana1', 'kin']),
  K('still-disease', 2, 'The platelets look better', 'Emergency department, Miami. Rafael, 27, line cook without insurance, adult-onset Still disease for 2 months. He ran out of anakinra 9 days ago.', [
    step('He is hot, confused and bleeding from the gums. The first note says "platelets now normal". What strikes you?', [['Temperature', '103.6 °F (39.8 °C), constant', 'high'], ['Platelets', '162 ×10⁹/L (last month 580)', 'low'], ['ESR', '24 mm/h (last month 104)']], [
      ['-His blood is recovering', 'A confused man who bleeds is not recovering.'],
      ['+Both fell by three quarters while he got sicker', 'Right. In active Still disease platelets and ESR are high. The fall is the alarm.'],
      ['-The ESR shows that infection is excluded for now', 'The ESR fell because fibrinogen is used up.'],
      ['-Nothing: all values are in range', 'Ranges are for healthy people. Compare with last month.'],
    ]),
    step('Which tests must be back within the hour?', [], [
      ['-ANA, RF, complement', 'They do not decide anything tonight.'],
      ['-Marrow biopsy first, then everything else', 'It shows eaten cells in only 60% and costs hours.'],
      ['-Ferritin alone', 'One value cannot tell the pattern.'],
      ['+Ferritin, AST, triglycerides, fibrinogen, d-dimer, cultures', 'Right. They fill the pattern, and cultures look for the trigger.'],
    ]),
    step('How many of the 2016 lab items does he meet beside the ferritin?', [['Ferritin', '24,000 ng/mL', 'high'], ['AST', '310 U/L', 'high'], ['Triglycerides', '290 mg/dL', 'high'], ['Fibrinogen', '140 mg/dL', 'low']], [
      ['-One', 'Count again: platelets, AST, triglycerides, fibrinogen.'],
      ['-Two', 'Two would be enough, and he has more.'],
      ['+All four', 'Right: 162, 310, 290 and 140 are all beyond the cuts. The rule was built for children, and the pattern is the same.'],
      ['-None: he is an adult', 'Still disease is one disease at any age.'],
    ]),
    step('He is in intensive care. What starts now?', [['Weight', '70 kg']], [
      ['+Methylprednisolone 1 g IV and high-dose anakinra', 'Right. Steroid is the base; anakinra is added early in severe MAS. Suspected infection is treated and must not delay it.'],
      ['-Broad antibiotics for 3 days, then see whether he needs steroid', 'About 8 in 100 children die of MAS, adults more often. Days count.'],
      ['-Platelet transfusion alone', 'It treats the number and not the storm.'],
      ['-Methotrexate and folic acid', 'Too slow, and it lowers the counts.'],
    ]),
    step('Six weeks later he is home on anakinra. What prevents the next one?', [['Ferritin', '180 ng/mL'], ['Prednisone', '5 mg']], [
      ['-Telling him to be more careful with his injections', 'He ran out of drug because he lost the coverage.'],
      ['+A secure drug supply and a fever plan', 'Right. A social worker, the maker\'s aid program and a phone number are part of the treatment, and so is a ferritin at each visit.'],
      ['-Prednisone 20 mg for good', 'Long steroid is what the biologic avoids.'],
      ['-A yearly blood test', 'MAS builds up in days.'],
    ]),
  ], 'In Still disease a "normal" platelet count can be a crash. Compare with last week, act on the pattern, and treat the cause of the missed drug.', ['still', 'mas362', 'mas16', 'hlh']),
];

const notConfirmed = [
  'The 2026 ACR juvenile arthritis guideline was read as the summary published by the society, not as the four full papers. The older advice for sacroiliac disease (NSAID, then a TNF blocker, no methotrexate alone) comes from the 2019 guideline and was not opened again.',
  'The ILAR type definitions were read through reviews that reproduce them, not in the 2004 paper. Reviews differ on the shares of the types and on how often uveitis occurs.',
  'Tofacitinib and intravenous golimumab doses for children come from a state Medicaid sheet that copies the labels; the labels were not opened.',
  'The usual methotrexate range of 10 to 15 mg/m² is common practice; the label read here gives only the start at 10 mg/m² and the warning above 20 mg/m².',
  'The middle grades of eye flare (faint, moderate, marked) come from general knowledge; the open sources gave only the cell counts and the two ends of the flare scale.',
  'Median time to relapse, recapture rates and most trial results on these pages were read in abstracts. The recapture study was read through a university summary.',
  'Features of growing pains, a hidden splinter, bleeding disorders and joint infection in the look-alike tool are standard teaching and were not checked line by line here; the pages on the limping child and the hot joint own them.',
  'That UK eye clinics see new children more often than every 3 months is from general knowledge.',
];

export const DOMAIN: Domain = {
  sources,
  topics: [typT, trtT, uveT, stiT],
  questions: [...typQ, ...trtQ, ...uveQ, ...stiQ],
  flashcards: [...typC, ...trtC, ...uveC, ...stiC],
  cases: [...typK, ...trtK, ...uveK, ...stiK],
  notConfirmed,
};
