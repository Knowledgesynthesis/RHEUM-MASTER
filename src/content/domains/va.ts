import type { CaseFile, CaseStep, Domain, Fact, Flashcard, Question, Source, Topic } from '../types';

// Vessel inflammation, part one: the map, giant cell arteritis, polymyalgia rheumatica, Takayasu arteritis.
const S = (id: string, label: string, year: number, url: string, note?: string): Source => ({ id: `va-${id}`, label, year, url, ...(note ? { note } : {}) });
const F = (title: string, body: string, src: string[], extra: Pick<Fact, 'varies' | 'updated'> = {}): Fact => ({ title, body, src: src.map((s) => `va-${s}`), ...extra });
const Q = (topic: string, n: number, stem: string, choices: string[], answer: number, why: string, src: string[]): Question => ({ id: `${topic}-${n}`, topic, stem, choices, answer, why, src: src.map((s) => `va-${s}`) });
const C = (topic: string, cards: [string, string][]): Flashcard[] => cards.map(([front, back], i) => ({ id: `fc-${topic}-${i + 1}`, topic, front, back }));
type D = [string, string, ('high' | 'low')?];
/** A case step. The first letter of a choice marks it: "+" correct, "-" not. */
const step = (prompt: string, rows: D[], choices: [string, string][]): CaseStep => ({
  prompt, ...(rows.length ? { data: rows.map(([label, value, flag]) => ({ label, value, ...(flag ? { flag } : {}) })) } : {}),
  choices: choices.map(([t, feedback]) => ({ text: t.slice(1), feedback, ...(t[0] === '+' ? { correct: true } : {}) })),
});
const K = (topic: string, n: number, title: string, setting: string, steps: CaseStep[], takeaway: string, src: string[]): CaseFile => ({ id: `case-${topic}-${n}`, topic, title, setting, steps, takeaway, src: src.map((s) => `va-${s}`) });

const sources: Source[] = [
  S('chcc', 'Jennette JC and others. 2012 revised International Chapel Hill Consensus Conference nomenclature of vasculitides. Arthritis Rheum 2013', 2013, 'https://doi.org/10.1002/art.37715', 'names and definitions read in the open summary by Thermo Fisher'),
  S('mimic', 'Zarka F and others. A review of primary vasculitis mimickers based on the Chapel Hill classification. Int J Rheumatol 2020', 2020, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7049422'),
  S('levam', 'Levamisole-adulterated cocaine and ANCA vasculitis: case and review. J Community Hosp Intern Med Perspect 2018', 2018, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6292360'),
  S('chol', 'Cholesterol embolization syndrome: current perspectives. Vasc Health Risk Manag 2019', 2019, 'https://www.dovepress.com/cholesterol-embolization-syndrome-current-perspectives-peer-reviewed-fulltext-article-VHRM'),
  S('csvv', 'Goeser MR and others. A practical approach to cutaneous small-vessel vasculitis. Am J Clin Dermatol 2014', 2014, 'https://doi.org/10.1007/s40257-014-0076-6', 'abstract only'),
  S('csvv2', 'Cutaneous small-vessel vasculitis: case report with review (PMC7263727)', 2020, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7263727', 'case report with review'),
  S('nerve', 'Collins MP and others. Superficial peroneal nerve and peroneus brevis muscle biopsy in vasculitic neuropathy. Neurology 2000', 2000, 'https://doi.org/10.1212/wnl.55.5.636', 'abstract only'),
  S('nerve2', 'Vital C and others. Combined nerve and muscle biopsy in vasculitic neuropathy: 202 cases. J Peripher Nerv Syst 2006', 2006, 'https://doi.org/10.1111/j.1085-9489.2006.00060.x', 'abstract only'),
  S('rcvs', 'Reversible cerebral vasoconstriction syndrome: series of 10 patients (PMC6150255)', 2018, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6150255', 'small series'),
  S('acr', 'Maz M and others. 2021 ACR and Vasculitis Foundation guideline for giant cell arteritis and Takayasu arteritis', 2021, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12344528/'),
  S('eular', 'Mukhtyar CB and others. 2025 EULAR recommendations for polymyalgia rheumatica and primary large vessel vasculitis. Ann Rheum Dis 2026', 2026, 'https://doi.org/10.1016/j.ard.2026.06.009'),
  S('lr', 'van der Geest KSM and others. Diagnostic accuracy of symptoms, signs and laboratory tests for giant cell arteritis. JAMA Intern Med 2020', 2020, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7432275'),
  S('sight', 'Hemmig AK and others. Permanent vision loss in giant cell arteritis: 282 patients. RMD Open 2023', 2023, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9843209'),
  S('eye', 'American Academy of Ophthalmology, EyeWiki: giant cell arteritis', 2026, 'https://eyewiki.aao.org/Giant_Cell_Arteritis', 'secondary review that pools older cohorts'),
  S('hayreh', 'Hayreh SS and others. Ocular manifestations of giant cell arteritis. Am J Ophthalmol 1998', 1998, 'https://doi.org/10.1016/s0002-9394(99)80192-5', 'abstract only'),
  S('esr', 'Kermani TA and others. Utility of ESR and CRP for the diagnosis of giant cell arteritis. Semin Arthritis Rheum 2012', 2012, 'https://doi.org/10.1016/j.semarthrit.2011.10.005', 'abstract only'),
  S('scan', 'Bosch P and others. Imaging in large vessel vasculitis: review and meta-analysis behind the 2023 EULAR update. RMD Open 2023', 2023, 'https://eprints.whiterose.ac.uk/203024/1/e003379.full.pdf'),
  S('scan23', 'Dejaco C and others. EULAR recommendations for imaging in large vessel vasculitis: 2023 update. Ann Rheum Dis 2024', 2024, 'https://boris-portal.unibe.ch/entities/publication/423413f2-d414-4065-b58d-a9c78b1ce368', 'abstract only'),
  S('imt', 'Schafer VS and others. Ultrasound cut-off values for wall thickness in giant cell arteritis. Rheumatology 2017', 2017, 'https://doi.org/10.1093/rheumatology/kex143', 'abstract only'),
  S('imgrev', 'Ni and Kohler. Imaging advances in giant cell and Takayasu arteritis. Front Med 2024', 2024, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11560424', 'narrative review'),
  S('tabul', 'Luqmani R and others. Ultrasound compared with biopsy of temporal arteries (TABUL). Health Technol Assess 2016', 2016, 'https://doi.org/10.3310/hta20900', 'abstract only'),
  S('tab', 'Rubenstein E and others. Sensitivity of temporal artery biopsy: meta-analysis. Rheumatology 2020', 2020, 'https://doi.org/10.1093/rheumatology/kez385', 'abstract only'),
  S('gcacrit', 'Ponte C and others. 2022 ACR/EULAR classification criteria for giant cell arteritis. Ann Rheum Dis 2022', 2022, 'https://doi.org/10.1136/ard-2022-223480', 'abstract only'),
  S('giacta', 'Stone JH and others. Trial of tocilizumab in giant-cell arteritis (GiACTA). N Engl J Med 2017', 2017, 'https://doi.org/10.1056/NEJMoa1613849', 'abstract only'),
  S('giacta2', 'Stone JH and others. Flares and glucocorticoid dose in GiACTA. Arthritis Rheumatol 2019', 2019, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6772126'),
  S('giacta3', 'Stone JH and others. Long-term effect of tocilizumab in giant cell arteritis (GiACTA extension). Lancet Rheumatol 2021', 2021, 'https://doi.org/10.1016/S2665-9913(21)00038-2', 'abstract only'),
  S('selgca', 'Blockmans D and others. A phase 3 trial of upadacitinib for giant-cell arteritis (SELECT-GCA). N Engl J Med 2025', 2025, 'https://doi.org/10.1056/NEJMoa2413449', 'abstract only'),
  S('rinvoq', 'Rinvoq (upadacitinib) prescribing information, FDA', 2026, 'https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/211675s037lbl.pdf'),
  S('actemra', 'Actemra (tocilizumab) prescribing information, FDA', 2025, 'https://www.accessdata.fda.gov/drugsatfda_docs/label/2025/125276s147lbl.pdf'),
  S('secgca', 'Secukinumab in giant cell arteritis (GCAptAIN). NEJM Evid 2026', 2026, 'https://doi.org/10.1056/EVIDoa2600112'),
  S('aorta', 'Robson JC and others. Aortic aneurysm in giant cell arteritis compared with the UK population. Ann Rheum Dis 2015', 2015, 'https://doi.org/10.1136/annrheumdis-2013-204113', 'abstract only'),
  S('south', 'Laskou F and others. A probability score to aid the diagnosis of suspected giant cell arteritis. Clin Exp Rheumatol 2019', 2019, 'https://pubmed.ncbi.nlm.nih.gov/30767870/', 'abstract only'),
  S('pmrcrit', 'Dasgupta B and others. 2012 provisional classification criteria for polymyalgia rheumatica. Ann Rheum Dis 2012', 2012, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3298664'),
  S('pmr15', 'Dejaco C and others. 2015 EULAR/ACR recommendations for polymyalgia rheumatica. Ann Rheum Dis 2015', 2015, 'https://ard.bmj.com/content/74/10/1799.full'),
  S('pmrlong', 'Floris A and others. Long-term glucocorticoid treatment and relapse in polymyalgia rheumatica: meta-analysis. Clin Rheumatol 2022', 2022, 'https://doi.org/10.1007/s10067-021-05819-z', 'abstract only'),
  S('saphyr', 'Spiera RF and others. Sarilumab for relapse of polymyalgia rheumatica during glucocorticoid taper (SAPHYR). N Engl J Med 2023', 2023, 'https://doi.org/10.1056/NEJMoa2303452', 'abstract only'),
  S('kevzara', 'Kevzara (sarilumab) label. DailyMed', 2026, 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=827bc01c-d379-4266-a18c-c7f904b76af3'),
  S('replenish', 'Phase 3 trial of secukinumab in polymyalgia rheumatica (REPLENISH). N Engl J Med 2026', 2026, 'https://doi.org/10.1056/NEJMoa2602567', 'abstract only'),
  S('cosentyx', 'Novartis. FDA approval of Cosentyx for polymyalgia rheumatica, November 2026', 2026, 'https://www.novartis.com/us-en/news/media-releases/novartis-cosentyx-becomes-first-and-only-fda-approved-anti-il-17-biologic-people-polymyalgia-rheumatica-pmr.md', 'manufacturer news; the label itself was not opened'),
  S('semaph', 'Devauchelle-Pensec V and others. Tocilizumab in glucocorticoid-dependent polymyalgia rheumatica (SEMAPHORE). JAMA 2022', 2022, 'https://doi.org/10.1001/jama.2022.15459', 'abstract only'),
  S('ritux', 'Rituximab in polymyalgia rheumatica: 1-year extension of BRIDGE-PMR. Lancet Rheumatol 2023', 2023, 'https://doi.org/10.1016/S2665-9913(23)00032-2', 'abstract only'),
  S('silent', 'Hemmig AK and others. Subclinical giant cell arteritis in new onset polymyalgia rheumatica: meta-analysis. Semin Arthritis Rheum 2022', 2022, 'https://ddd.uab.cat/pub/artpub/2022/282278/282278.pdf'),
  S('takcrit', 'Grayson PC and others. 2022 ACR/EULAR classification criteria for Takayasu arteritis. Arthritis Rheumatol 2022', 2022, 'https://openaccess.marmara.edu.tr/bitstreams/7817897e-f9a3-4021-ab29-4d5eb2f67c24/download'),
  S('takrev', 'Takayasu arteritis: review (PMC10386905)', 2023, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10386905', 'narrative review'),
  S('takasia', 'Danda D and others. Advances in Takayasu arteritis: an Asia Pacific perspective. Front Med 2022', 2022, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9423100', 'narrative review'),
  S('nih', 'Kerr GS and others. Takayasu arteritis. Ann Intern Med 1994', 1994, 'https://doi.org/10.7326/0003-4819-120-11-199406010-00004', 'abstract only'),
  S('hata', 'Hata A and others. Angiographic findings of Takayasu arteritis: new classification. Int J Cardiol 1996', 1996, 'https://doi.org/10.1016/s0167-5273(96)02813-6', 'abstract only'),
  S('takuk', 'Eleftheriou D and others. Takayasu arteritis in childhood: Great Ormond Street cohort. Arthritis Res Ther 2015', 2015, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4392477'),
  S('takkid', 'Aeschlimann FA and others. An update on childhood-onset Takayasu arteritis. Front Pediatr 2022', 2022, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9043359'),
  S('share', 'de Graeff N and others. SHARE recommendations for rare paediatric vasculitides. Rheumatology 2019', 2019, 'https://doi.org/10.1093/rheumatology/key322', 'abstract only'),
  S('takt', 'Nakaoka Y and others. Tocilizumab in refractory Takayasu arteritis (TAKT). Ann Rheum Dis 2018', 2018, 'https://doi.org/10.1136/annrheumdis-2017-211878', 'abstract only'),
  S('seltak', 'Upadacitinib in Takayasu arteritis (SELECT-TAK). Lancet Rheumatol 2026', 2026, 'https://doi.org/10.1016/S2665-9913(26)00254-7', 'abstract only'),
  S('takpreg', 'He S and others. Pregnancy outcomes in Takayasu arteritis patients. Semin Arthritis Rheum 2022', 2022, 'https://doi.org/10.1016/j.semarthrit.2022.152016', 'abstract only'),
];

/* ───────────── 1. vessel-map ───────────── */
const vmap: Topic = {
  id: 'vessel-map', name: 'Vasculitis by vessel size', short: 'Vessel map', pillar: 'vessel', hue: 0, icon: 'GitBranch',
  oneLiner: 'The size of the inflamed vessel decides what the patient feels, which test helps and where to take tissue.',
  bigIdeas: [
    'Vasculitis is inflammation in the vessel wall. The wall swells and closes, or weakens and bulges, or leaks.',
    'Large vessels lose pulses. Medium vessels lose pieces of organs. Small vessels leak red cells into skin, kidney and lung.',
    'Name the size first. Then ask which mechanism: granuloma, ANCA, or immune complex.',
    'Before you treat, look for the great copycats: infection, emboli, drugs, clots and lymphoma.',
    'Tissue or a typical image makes the diagnosis. A blood test alone does not.',
    'In a child, think of IgA vasculitis and Kawasaki disease first.',
  ],
  tools: ['vessel-ladder', 'sign-to-size', 'vasculitis-mimics', 'where-to-biopsy'],
  facts: [
    F('The words', '- Vasculitis: inflammation of a vessel wall, seen in tissue or on a scan.\n- Large vessel: the aorta and its main branches.\n- Medium vessel: the main artery of an organ and its first branches.\n- Small vessel: arteries inside an organ, arterioles, capillaries, venules.\n- Granuloma: a tight ball of macrophages, some fused into giant cells.\n- ANCA: antibody against neutrophil enzymes, PR3 or MPO.\n- Immune complex: antibody stuck to its target, caught in a wall.\n- Purpura: red cells outside the vessel. It does not fade under pressure.\n- Claudication: pain in a working muscle that stops with rest.', ['chcc']),
    F('The Chapel Hill map', '- Large: giant cell arteritis, Takayasu arteritis.\n- Medium: polyarteritis nodosa, Kawasaki disease.\n- Small, ANCA: microscopic polyangiitis, granulomatosis with polyangiitis (GPA), eosinophilic GPA (EGPA).\n- Small, immune complex: IgA vasculitis, cryoglobulinemic, anti-GBM, urticarial with low complement.\n- Any size, arteries and veins: Behçet disease. Cogan syndrome (eye and inner ear).\n- One organ only, part of another disease (lupus, RA), or with a cause (hepatitis B or C, a drug).', ['chcc']),
    F('The map has soft edges', 'The name says which size is hit most, not which size alone. Any group can touch an artery of any size. A person with GPA can lose a finger artery, and one with giant cell arteritis an eye artery. Polyarteritis nodosa has two hard edges: no glomerulonephritis and no ANCA ([[polyarteritis]]).', ['chcc']),
    F('Large vessel signs', 'The wall thickens over weeks to months, so flow falls slowly.\n- Weak or missing pulse, bruit, one arm pressure lower\n- Arm, leg or jaw pain with use\n- New high blood pressure when a renal artery narrows\n- Late: aneurysm\nTests: blood pressure in both arms, then ultrasound, MR or CT angiography, or PET. The kidney sediment stays clean. See [[giant-cell-arteritis]] and [[takayasu]].', ['chcc', 'takcrit', 'scan']),
    F('Medium vessel signs', 'The organ behind the artery dies in patches, or the artery bulges.\n- Tender nodules, netlike purple skin, ulcers, lost fingertips\n- Mononeuritis multiplex: one named nerve after another, such as a foot drop and then a wrist drop\n- Belly pain after meals, testicular pain, kidney infarct with high pressure\n- Coronary aneurysm in a child ([[kawasaki]])\nTests: angiography, or tissue from nerve and muscle or deep skin.', ['chcc', 'nerve']),
    F('Small vessel signs', 'The wall leaks within hours to days.\n- Palpable purpura, mostly on the legs\n- Kidney: red cell casts, protein, creatinine that climbs\n- Lung: bleeding into the air sacs, falling hemoglobin\n- Nerve, sinus, gut\nTests: urine with microscopy today, creatinine, ANCA, complement, cryoglobulins, hepatitis B and C, HIV, blood cultures. See [[anca-vasculitis]].', ['chcc', 'csvv', 'csvv2']),
    F('Why the purpura can be felt', 'Immune complexes settle in the venules just below the skin surface. They call in complement and neutrophils. The wall breaks, red cells leave, and cells and fluid raise the spot. Flat purpura points instead to few platelets or fragile skin. Lower legs show it first: the pressure in the veins is highest there. Up to half of adults have no cause found, and up to half have another organ involved.', ['csvv', 'csvv2']),
    F('Three mechanisms', '- Granuloma: T cells and macrophages build in the wall (giant cell arteritis, Takayasu). In GPA and EGPA also beside the vessel.\n- ANCA: the antibody switches on neutrophils, which tear the wall. Almost no antibody is left to stain ("pauci-immune").\n- Immune complex: IgA, cryoglobulin or lupus complexes. Stain shows lumps. Complement in blood is often low, except in IgA vasculitis.\nOne stain on fresh tissue separates the last two, so ask for immunofluorescence before the biopsy.', ['chcc', 'csvv']),
    F('Mimics to rule out first', '- Endocarditis: about 1 in 4 has a positive ANCA. Take blood cultures before steroid.\n- Cholesterol emboli: weeks after a catheter; blue toes, normal pulses. Eosinophils are raised in 14 to 71%.\n- Cocaine cut with levamisole: purpura of the ears, few neutrophils, ANCA against both MPO and PR3.\n- Antiphospholipid syndrome: clots without inflammation ([[antiphospholipid]]).\n- Fibromuscular dysplasia: string of beads in renal or carotid artery, normal CRP.\n- Calciphylaxis: very painful black skin in a person on dialysis.\n- Lymphoma. Reversible cerebral vasoconstriction: thunderclap headaches, arteries normal again by 12 weeks.', ['mimic', 'chol', 'levam', 'rcvs']),
    F('Where to take tissue', '- Take what is sick and easy to reach. A blind biopsy of a silent organ rarely helps.\n- Skin: a fresh spot, 24 to 48 hours old, deep enough for fat if you feel a nodule. Send a second piece for immunofluorescence.\n- Nerve with muscle through one cut: definite vasculitis in 60% of true cases, definite or suspicious in 86%. Muscle adds about a quarter more diagnoses.\n- Temporal artery: positive in 77% of people with the disease in pooled studies, 39% in one trial.\n- Kidney: when the urine has red cells and protein.', ['csvv2', 'nerve', 'nerve2', 'tab', 'tabul']),
    F('Red flags: act today', '- Sudden loss of vision, or double vision, over age 50\n- Coughing blood, or low oxygen with falling hemoglobin\n- Creatinine that climbs over days with red cells in the urine\n- New foot drop or wrist drop\n- Severe belly pain or blood in the stool\n- A cold, pale limb\n- Purpura with fever: treat as meningococcal infection until shown otherwise\nEach needs hospital the same day ([[rheum-emergencies]]).', ['acr', 'csvv2', 'levam'], { varies: true }),
    F('Children', 'IgA vasculitis and Kawasaki disease lead by far; ANCA disease, polyarteritis and Takayasu are rare. Purpura on the legs with belly pain and sore ankles in a well child is IgA vasculitis, and no biopsy is needed when the picture fits ([[iga-vasculitis]]). Every such child needs a urine test and a blood pressure. High pressure in any child: feel the femoral pulses and measure all four limbs. Early strokes with livedo and fever suggest a gene defect called DADA2 ([[polyarteritis]]).', ['chcc', 'share', 'takkid']),
  ],
  traps: [
    'Starting steroid for "ANCA vasculitis" before blood cultures in a person with fever and a murmur.',
    'Reading a normal CRP as proof against large vessel disease.',
    'Taking the oldest, blackest spot for biopsy. After a few days the neutrophils are gone.',
    'Forgetting the urine. Kidney vasculitis has no pain and no symptom.',
    'Ordering an ANCA for a tired person with no sign of vasculitis.',
    'Using the classification criteria to make a diagnosis. They sort patients who already have vasculitis.',
  ],
};
const vmapQ: Question[] = [
  Q('vessel-map', 1, 'A 58-year-old man has fever for 3 weeks, weight loss, purpura on both shins, a new murmur and red cell casts. The PR3-ANCA is positive at a low level. What comes first?', ['Prednisone 60 mg today', 'Three sets of blood cultures', 'Rituximab infusion', 'Kidney biopsy, then steroid', 'Repeat the ANCA in 4 weeks'], 1, 'About 1 in 4 people with infective endocarditis has a positive ANCA, and endocarditis also causes purpura and glomerulonephritis. Cultures, taken before any drug, and an echocardiogram come first. Steroid or rituximab would feed the infection. A kidney biopsy may follow, but it must not delay the search for infection.', ['mimic']),
  Q('vessel-map', 2, 'Which set of findings points to a medium-sized artery?', ['Red cell casts and lung bleeding', 'Weak radial pulse and a loud bruit over the clavicle', 'Palpable purpura and arthritis', 'Foot drop, then wrist drop, with a tender skin nodule'], 3, 'One named nerve after another means the small feeding arteries of nerves have closed, and a nodule sits on an inflamed artery in the fat. Casts, lung bleeding and palpable purpura come from capillaries and venules. A weak pulse with a bruit is a large artery.', ['chcc', 'nerve']),
  Q('vessel-map', 3, 'A 71-year-old man develops blue, painful toes and a creatinine of 3.1 mg/dL five weeks after a heart catheter. Foot pulses are full. Eosinophils are 9%. Where is the best place to take tissue?', ['Skin of the blue toe or leg', 'Temporal artery, one side', 'Bone marrow of the hip', 'Sural nerve'], 0, 'This is cholesterol embolism: a recent catheter, blue toes with normal pulses, eosinophils and a slow rise in creatinine (on average 5 weeks to the diagnosis). Skin biopsy finds the needle-shaped clefts in about 92%. The other sites are not involved, and steroid for "vasculitis" has no proven benefit here.', ['chol']),
  Q('vessel-map', 4, 'A 34-year-old woman has dark purple patches on both ears and thighs, neutrophils of 800, and antibodies against both MPO and PR3. Which question is most useful?', ['Any travel to the tropics?', 'Any recent dental work?', 'Any cocaine use?', 'Any family history of lupus?'], 2, 'Purpura of the ears, low neutrophils and two ANCA types at once are typical of cocaine cut with levamisole. Primary ANCA disease almost always carries one antibody. Ask without judgment: the skin often heals when the exposure stops, and 44% relapse with continued use.', ['levam']),
  Q('vessel-map', 5, 'You plan a skin biopsy for palpable purpura. Which spot do you choose?', ['A black crust from last week', 'A new spot from yesterday', 'Normal skin beside an ulcer', 'A brown stain from last month'], 1, 'The yield is best 24 to 48 hours after a spot appears. Later the neutrophils have broken up, and only old blood and repair remain. Take a second piece for immunofluorescence, because it separates IgA from other immune complexes and from ANCA disease.', ['csvv2', 'csvv']),
  Q('vessel-map', 6, 'A 6-year-old boy is well, with raised purpura on both legs, sore ankles and mild belly pain. Platelets are normal. What must be checked today?', ['ANCA and anti-GBM', 'Skin biopsy with stain', 'CT angiography of the aorta', 'Urine and blood pressure'], 3, 'The picture is IgA vasculitis, the usual small vessel vasculitis of childhood, and needs no biopsy when typical. The kidney decides the outcome and gives no symptoms, so urine and blood pressure come today and again at follow-up. ANCA or angiography fit other pictures.', ['chcc', 'share']),
  Q('vessel-map', 7, 'Kidney tissue shows crescents, dead patches in capillary loops and almost no staining for antibody. Which group fits?', ['ANCA vasculitis', 'IgA vasculitis', 'Cryoglobulinemic vasculitis', 'Anti-GBM disease'], 0, 'Crescents with little or no antibody ("pauci-immune") are the mark of ANCA disease. IgA vasculitis and cryoglobulinemia show lumpy deposits. Anti-GBM disease shows a smooth line of antibody along the membrane.', ['chcc']),
];
const vmapC = C('vessel-map', [
  ['Vasculitis', 'Inflammation of a blood vessel wall. The wall narrows, bulges or leaks.'],
  ['Large vessel vasculitis: two diseases', 'Giant cell arteritis (onset usually over 50) and Takayasu arteritis (usually under 50).'],
  ['Medium vessel vasculitis: two diseases', 'Polyarteritis nodosa and Kawasaki disease.'],
  ['The three ANCA diseases', 'Microscopic polyangiitis, granulomatosis with polyangiitis, eosinophilic granulomatosis with polyangiitis.'],
  ['Pauci-immune', 'Vasculitis with almost no antibody in the tissue stain. Typical of ANCA disease.'],
  ['Mononeuritis multiplex', 'Loss of one named nerve after another. Suggests vasculitis of the small arteries that feed nerves.'],
  ['Best age of a purpura spot for biopsy', '24 to 48 hours.'],
  ['ANCA in infective endocarditis', 'Positive in about 25%. Take blood cultures before steroid.'],
  ['Purpura of the ears, low neutrophils, MPO and PR3 both positive', 'Cocaine cut with levamisole.'],
  ['String of beads in a renal artery with normal CRP', 'Fibromuscular dysplasia, not vasculitis.'],
]);
const vmapK = [
  K('vessel-map', 1, 'Blue toes after the stent', 'Medical ward, Miami', [
    step('Mr. Alvarez, 70, had a coronary stent through the groin 5 weeks ago. Now he has painful blue toes on both feet. His family doctor writes "vasculitis, please start steroid". What do you examine first?', [], [
      ['+Foot pulses and the skin of the legs', 'Yes. Full pulses with blue toes place the block in tiny arteries. You also find a netlike purple pattern on the thighs.'],
      ['-Temporal arteries for tenderness and pulse', 'He has no headache or eye symptom. The feet hold the clue.'],
      ['-Range of motion of both hips', 'Joints do not explain blue toes.'],
    ]),
    step('Pulses are strong. The laboratory calls.', [['Creatinine', '2.9 mg/dL (1.1 before the stent)', 'high'], ['Eosinophils', '11%', 'high'], ['CRP', '3.8 mg/dL', 'high'], ['ANCA', 'negative'], ['Urine', 'few cells, no casts']], [
      ['-ANCA-negative microscopic polyangiitis', 'That disease gives red cell casts, and nothing links it to the catheter.'],
      ['+Cholesterol crystal embolism', 'Right. A catheter scraped plaque in the aorta. Crystals lodge downstream and start a slow inflammation, so the kidney fails over weeks.'],
      ['-Contrast injury to the kidney', 'That starts within 48 to 72 hours and does not turn toes blue.'],
      ['-Deep vein thrombosis of both legs', 'It causes swelling, not blue toes with full pulses.'],
    ]),
    step('How do you prove it?', [], [
      ['-Angiography of both legs', 'Another catheter may shower more crystals.'],
      ['-Repeat ANCA with a second laboratory method', 'The story does not fit ANCA disease, so a second test adds little.'],
      ['+Skin biopsy from the purple area', 'Skin shows needle-shaped clefts in about 92% of cases and is the safest tissue here.'],
    ]),
    step('The biopsy shows clefts in small arteries. What do you tell the team about steroid?', [], [
      ['+No trial supports it; treat the plaque', 'Right. Evidence for steroid is limited to case reports. A statin, blood pressure care and no new catheter unless vital are the plan, with kidney support if needed.'],
      ['-Start 1 mg/kg today to save the kidney', 'No controlled trial shows benefit, and he takes on the harm.'],
      ['-Add cyclophosphamide by vein this week', 'This is not an immune attack on the wall.'],
    ]),
    step('Three months later creatinine is 2.2 and the toes have healed. A new hospital plans another groin catheter for mild chest pain.', [], [
      ['-Agree, since the danger has passed by now', 'The plaque that shed crystals is still there.'],
      ['+Flag the event; ask for a non-invasive test', 'Yes. Catheters cause most cases. Put the diagnosis on the problem list and weigh each new procedure.'],
      ['-Give prednisone before the catheter', 'It does not hold plaque in place.'],
    ]),
  ], 'Blue toes with full pulses weeks after a catheter are emboli until shown otherwise. Prove the mimic before you treat vasculitis.', ['chol', 'mimic']),
  K('vessel-map', 2, 'Purpura in a teenager', 'Children’s emergency room', [
    step('Maya, 14, has raised purple spots on her shins for 2 days, sore knees and dark urine. She has no fever and looks tired. Which test decides how fast you move?', [['Blood pressure', '142/92', 'high'], ['Oxygen', '98%']], [
      ['-Antinuclear antibody titer and pattern', 'Useful later. It takes days and does not show organ danger.'],
      ['+Urine microscopy and creatinine', 'Yes. Dark urine and high pressure mean the kidney may be on fire.'],
      ['-Ultrasound of the knees', 'The joints hurt, but they are not the danger.'],
    ]),
    step('Results return in an hour.', [['Creatinine', '1.9 mg/dL', 'high'], ['Urine', 'red cell casts, protein 3+', 'high'], ['Platelets', '390,000'], ['Hemoglobin', '9.6 g/dL', 'low']], [
      ['-Typical IgA vasculitis: go home, recheck in a week', 'IgA vasculitis is common at 6. At 14, with a creatinine of 1.9, you need more proof and a bed.'],
      ['-Low platelets explain the purpura', 'Platelets are normal, and the spots are raised.'],
      ['+Small vessel vasculitis with nephritis: admit', 'Right. Casts and a high creatinine mean glomerulonephritis. Call pediatric nephrology now.'],
    ]),
    step('Which blood tests help name it today?', [], [
      ['+ANCA, complement, anti-GBM, ANA, cultures', 'Yes. This set separates ANCA disease, lupus, infection and anti-GBM disease. Add hepatitis B and C.'],
      ['-ESR alone, then decide', 'ESR will be high in every one of these.'],
      ['-Rheumatoid factor, uric acid and a throat swab', 'Neither names a vasculitis with nephritis.'],
    ]),
    step('MPO-ANCA is strongly positive, C3 and C4 are normal. What is the next step for tissue?', [], [
      ['-Skin only, since it is easy', 'Skin would show small vessel vasculitis but not how much kidney can be saved.'],
      ['+Kidney biopsy within days', 'Yes. It confirms the type and shows crescents and scar, which set the treatment.'],
      ['-No tissue: the ANCA is enough', 'When the biopsy is safe, take it. Treatment must not wait for it if she worsens.'],
    ]),
    step('She starts treatment under pediatric nephrology. One week later she coughs up a little blood.', [['Oxygen', '90%', 'low'], ['Hemoglobin', '7.4 g/dL', 'low']], [
      ['-Book a chest film next week', 'A fall in hemoglobin with low oxygen means bleeding into the lung now.'],
      ['-Stop all treatment and give antibiotics alone', 'Infection must be checked, but bleeding from active vasculitis kills in hours.'],
      ['+Intensive care tonight', 'Right. Lung bleeding from capillaritis is an emergency in every small vessel disease.'],
    ]),
  ], 'Raised purpura is a kidney question until the urine is clean. Age, urine and creatinine decide the speed.', ['chcc', 'csvv', 'share']),
];

/* ───────────── 2. giant-cell-arteritis ───────────── */
const gca: Topic = {
  id: 'giant-cell-arteritis', name: 'Giant cell arteritis', short: 'GCA', pillar: 'vessel', hue: 12, icon: 'Eye',
  oneLiner: 'New headache, jaw pain or eye symptoms after 50: steroid today, scan this week, and never wait for the biopsy.',
  bigIdeas: [
    'It is a disease of people over 50 that can take sight in hours. Lost vision rarely returns.',
    'Suspicion starts the steroid. The scan or the biopsy follows within days.',
    'Jaw pain while chewing is worth more than headache. A headache alone proves little.',
    'Normal ESR and CRP together make it unlikely, not impossible: 4 of 100 have both normal.',
    'Steroid alone fails most people within a year of taper. Tocilizumab or upadacitinib halve the relapses or the dose.',
    'The aorta is part of the disease. Think of it for life.',
  ],
  tools: ['gca-odds', 'halo-scan', 'gca-first-day', 'gca-taper'],
  facts: [
    F('The words', '- Giant cell arteritis (GCA): granulomatous inflammation of the aorta and its branches, often the branches of the carotid. Older name: temporal arteritis.\n- Cranial type: head, jaw, eyes. Large vessel type: aorta and arm arteries; may have no headache.\n- Jaw claudication: pain in the chewing muscle after some bites, gone with rest.\n- Amaurosis fugax: sight lost in one eye for minutes.\n- AION: anterior ischemic optic neuropathy, infarction of the optic nerve head.\n- Halo: a dark ring around the lumen on ultrasound, the swollen wall.\n- Relapse: return of signs that needs more treatment.', ['chcc', 'hayreh', 'imt']),
    F('What happens in the wall', 'Dendritic cells at the outer edge call in T cells. These make interferon and, through interleukin 6, keep macrophages alive. Macrophages fuse to giant cells and cut the elastic layer. The inner layer answers by growing until the lumen closes. So the harm is lack of blood flow, not a clot, and a normal clotting test means nothing.', ['chcc', 'selgca']),
    F('Which findings change the odds', 'Likelihood ratio if present, in people already suspected of GCA (about 30 of 100 had it):\n- Limb claudication 6.0\n- Jaw claudication 4.9\n- Thick temporal artery 4.7\n- Platelets over 400,000: 3.8\n- Temporal artery without pulse 3.3\n- ESR over 100: 3.1\n- Any headache 1.3, loss of vision 1.5, scalp tenderness 1.9\nIf absent: ESR not over 40: 0.18. CRP under 2.5 mg/dL: 0.38. Age 70 or less: 0.48.\nIn biopsy-proven disease ESR and CRP were both normal in 4 of 100.', ['lr', 'esr']),
    F('The eye', 'In 282 patients, 17 of 100 lost sight for good: 3 of 4 from AION, 1 of 6 from a closed central retinal artery. About 30 of 100 had brief losses first, a median of 8.5 days before. Double vision counts as a warning too. Without treatment the second eye follows in 20 to 62 of 100, mostly within 14 days; with treatment in about 9. After steroid starts, new loss is rare (2 of 100). Up to a third of eyes gain a little; full recovery is rare.', ['sight', 'eye', 'hayreh']),
    F('Same day steroid', '- No eye or brain sign: prednisone 40 to 60 mg by mouth once a day. The US guideline writes 1 mg/kg, up to 80 mg.\n- Threatened or lost sight: methylprednisolone 500 to 1,000 mg by vein a day for 3 days (US 3 to 5), then the oral dose. If the infusion takes time, give the oral dose now.\nThe proof for the infusion is weak. EULAR 2025 calls its benefit unclear; the US guideline prefers it.', ['acr', 'eular'], { varies: true, updated: 'Updated 2026' }),
    F('Scan or biopsy', '- Europe: ultrasound of the temporal and axillary arteries first, within 72 hours of the first steroid dose.\n- US guideline 2021: biopsy first, because fewer centers scan well. One side, over 1 cm long, within 2 weeks of the first dose.\n- Ultrasound: sensitivity 88%, specificity 96% in good studies, but 54% and 81% in the large TABUL trial.\n- Biopsy: specificity 100%, sensitivity 39% in TABUL and 77% in pooled studies. A negative biopsy does not end the question.\n- PET shows the aorta; by day 10 of steroid only 36% still light up.\nThe Southend score sorts referrals: 10 or more of 32 points caught 96% with 87% specificity in its first clinic.', ['south', 'scan23', 'scan', 'acr', 'tabul', 'tab'], { varies: true }),
    F('The halo in numbers', 'Wall thickness that points to GCA:\n- Common temporal artery 0.42 mm (normal about 0.23)\n- Front branch 0.34, side branch 0.29\n- Facial artery 0.37\n- Axillary artery 1.0 mm (normal about 0.59)\nCompression sign: press the probe. A healthy artery vanishes; an inflamed wall stays visible. Plaque can fool you: it is bright, patchy and on one side. The wall thins within days of steroid, so scan early.', ['imt', 'imgrev']),
    F('The 2022 criteria', 'For studies, after mimics are out. Age 50 or more is required. Six points or more:\n- 5: positive biopsy or halo\n- 3: ESR 50 or CRP 10 mg/L or more; sudden loss of sight\n- 2 each: stiff shoulders or neck in the morning, jaw or tongue claudication, new temporal headache, scalp tenderness, abnormal temporal artery, both axillary arteries involved, PET signal along the aorta\nSensitivity 87%, specificity 95%. They sort, they do not diagnose.', ['gcacrit', 'eular']),
    F('Tocilizumab', 'Blocks the interleukin 6 receptor. 162 mg under the skin every week, or 6 mg/kg by vein every 4 weeks (at most 600 mg). In GiACTA, 56 of 100 were in remission without steroid at one year, against 14 and 18 of 100 on steroid alone, with half the prednisone (1,862 mg against 3,296 and 3,818).\nBefore: tuberculosis test, neutrophils 2,000 or more, platelets 100,000 or more, liver enzymes up to 1.5 times normal. Avoid with past diverticulitis. It switches off CRP: 33 of 36 flares had a normal CRP. After one year, 25 of 59 who stopped stayed well without any drug for two more years.', ['giacta3', 'giacta', 'giacta2', 'actemra']),
    F('Upadacitinib', 'A JAK inhibitor, 15 mg by mouth once a day. FDA approval in April 2025. In SELECT-GCA, 46 of 100 stayed in remission with a 26-week taper, against 29 of 100 with a 52-week taper alone. Boxed warning: serious infection, death, cancer, heart attack and stroke, blood clots. EULAR prefers tocilizumab with heart disease, clot risk or past cancer. Secukinumab failed its trial in 2026: 26 against 17 of 100, not significant.', ['selgca', 'rinvoq', 'eular', 'secgca'], { updated: 'Updated 2026' }),
    F('Who gets the second drug, and the taper', '- US 2021: tocilizumab with steroid for new disease in general.\n- EULAR 2025: for relapse, refractory disease or high steroid risk; methotrexate is the fallback.\n- Taper: 15 to 20 mg by 2 to 3 months, off by 12 to 18 months. With tocilizumab the trials stopped at 26 weeks.\n- Minor relapse (stiffness, headache): back to the last dose that worked. Eye or jaw signs: treat as new.\n- A raised CRP alone: look for infection, watch, do not raise the dose.', ['acr', 'eular'], { varies: true, updated: 'Updated 2026' }),
    F('Aspirin, aorta, bones', '- Aspirin only for critical narrowing of a carotid or vertebral artery, or for another reason. EULAR removed its aspirin advice.\n- Aortic aneurysm is about twice as common as in others, and more so in smokers. The guidelines set no fixed scan interval: scan the large vessels at diagnosis, then plan by the finding.\n- From day one: calcium, vitamin D and a bone drug decision ([[steroid-bones]]), glucose, blood pressure, eye pressure, vaccines ([[before-you-suppress]]), Pneumocystis risk.', ['acr', 'eular', 'aorta'], { varies: true }),
    F('Children and young adults', 'GCA does not occur in children, and under 50 the name is almost always wrong. A child with a headache and a high ESR needs a search for infection, leukemia and Takayasu arteritis ([[takayasu]]). A grandparent with new headache and jaw pain is a different matter: ask at the family visit, and send them the same day.', ['chcc', 'gcacrit']),
  ],
  traps: [
    'Waiting for the biopsy before the first steroid dose.',
    'Calling it a tension headache because the ESR is 38. Look at the CRP, the platelets and the jaw.',
    'Trusting CRP to find a relapse in a person on tocilizumab.',
    'Taking "no headache" as "no GCA". The large vessel type shows fever, weight loss and arm pain.',
    'Stopping at a negative biopsy when the story is strong. Scan the axillary arteries.',
    'Giving steroid for weeks to "see if it helps". Almost every headache and every joint feels better on 60 mg.',
  ],
};
const gcaQ: Question[] = [
  Q('giant-cell-arteritis', 1, 'A 74-year-old woman lost sight in her right eye for 10 minutes this morning. She has jaw pain when chewing and an ESR of 88. The scan clinic is free tomorrow. What do you do now?', ['Aspirin, and scan tomorrow', 'Prednisone after the scan', 'High-dose steroid now', 'Carotid surgery consult', 'Temporal biopsy tonight, then decide'], 2, 'Brief loss of sight comes a median of 8.5 days before permanent loss, so treatment cannot wait. Give methylprednisolone by vein, or 60 mg or more of prednisone by mouth if the infusion takes time. The scan stays useful for days and the biopsy for about 2 weeks. Aspirin does not treat the wall.', ['eye', 'acr', 'eular']),
  Q('giant-cell-arteritis', 2, 'Which finding raises the probability of GCA most?', ['Jaw claudication', 'Scalp tenderness', 'New headache', 'Loss of vision', 'ESR over 40'], 0, 'Jaw claudication has a likelihood ratio of 4.9. Headache (1.3), scalp tenderness (1.9), loss of vision (1.5) and an ESR over 40 (1.5) are common in the people without GCA who are sent for the same question. A low ESR helps more than a high one: 0.18.', ['lr']),
  Q('giant-cell-arteritis', 3, 'A 69-year-old man on weekly tocilizumab and no steroid has new jaw pain and scalp tenderness. CRP is 0.1 mg/dL. What does the CRP tell you?', ['Relapse is ruled out', 'The drug dose is too high', 'He has an infection', 'Nothing about relapse'], 3, 'Tocilizumab blocks the signal that makes CRP in the liver. In GiACTA, 33 of 36 flares on the drug had a normal CRP. Judge by symptoms, examination and a scan, and treat cranial signs as a relapse. For the same reason CRP can stay low in infection.', ['giacta2', 'actemra']),
  Q('giant-cell-arteritis', 4, 'Ultrasound shows a dark ring of 0.6 mm around both temporal arteries that stays visible under pressure. Steroid began 2 days ago. The patient, 77, has headache, jaw pain and a CRP of 7 mg/dL. What next?', ['Biopsy of both sides', 'Accept the diagnosis and treat', 'Stop steroid and repeat the scan', 'MRI of the brain first', 'Carotid angiography'], 1, 'With a strong story, a halo on both sides (cut-off 0.42 mm in the common branch) confirms GCA, and European guidance asks for no biopsy. In the US a biopsy is also accepted and is preferred where scanning skill is low, but on one side only. Stopping steroid risks her sight.', ['imt', 'scan23', 'acr']),
  Q('giant-cell-arteritis', 5, 'In GiACTA, how many of 100 people on weekly tocilizumab with a 26-week taper were in remission without steroid at one year, compared with 100 on a 52-week taper alone?', ['90 and 60', '29 and 17', '56 and 18', '35 and 33'], 2, 'It was 56 against 18, with a median prednisone dose of 1,862 mg against 3,818 mg. So the drug helps, yet more than 4 of 10 still do not reach steady remission. The figures 46 and 29 belong to upadacitinib in SELECT-GCA.', ['giacta', 'selgca']),
  Q('giant-cell-arteritis', 6, 'A 72-year-old in remission on prednisone 5 mg feels well. ESR rose from 20 to 48. Pulses and scan are unchanged. Best step?', ['Raise prednisone back to 40 mg', 'Add methotrexate', 'Repeat the biopsy', 'Look for infection; watch'], 3, 'The US guideline advises to watch, not to escalate, when markers rise without symptoms or new findings. Urine infection, chest infection and cancer also raise the ESR. More steroid would add harm for a number, not for a person.', ['acr']),
  Q('giant-cell-arteritis', 7, 'A 66-year-old has 3 months of fever, weight loss and arms that tire when hanging laundry. No headache. Left arm pressure is 34 mm Hg lower. CRP 8 mg/dL. A temporal artery biopsy is negative. What is most useful now?', ['CT or PET of the aorta and arms', 'Second temporal biopsy on the other side', 'Stent in the left carotid', 'Diagnosis of anxiety'], 0, 'This is the large vessel type: limb claudication has the highest likelihood ratio (6.0), and the temporal arteries can be clean. The US guideline advises imaging of the large vessels after a negative biopsy. A second biopsy adds a few percent and would miss the artery that is ill.', ['lr', 'acr']),
];
const gcaC = C('giant-cell-arteritis', [
  ['Jaw claudication', 'Pain in the chewing muscle that starts after some bites and stops with rest. Likelihood ratio for GCA 4.9.'],
  ['Halo sign', 'Dark ring around the lumen on ultrasound: the swollen artery wall.'],
  ['Compression sign', 'The inflamed wall stays visible when the probe presses the lumen shut.'],
  ['Amaurosis fugax in GCA', 'Loss of sight for minutes. Comes a median of 8.5 days before permanent loss.'],
  ['Commonest cause of blindness in GCA', 'Arteritic anterior ischemic optic neuropathy, about 3 of 4 cases.'],
  ['First oral dose, no eye sign', 'Prednisone 40 to 60 mg a day (US: 1 mg/kg, at most 80 mg).'],
  ['Threatened sight', 'Methylprednisolone 500 to 1,000 mg by vein a day for 3 days, started at once.'],
  ['Both ESR and CRP normal in biopsy-proven GCA', 'About 4 of 100.'],
  ['Tocilizumab dose for GCA', '162 mg under the skin every week, with a steroid taper.'],
  ['Aspirin in GCA', 'Only with critical carotid or vertebral narrowing, or for another reason.'],
]);
const gcaK = [
  K('giant-cell-arteritis', 1, 'The curtain at breakfast', 'Emergency room, Saturday', [
    step('Mrs. Okafor, 76, says a gray curtain fell over her left eye at breakfast and lifted after 5 minutes. For 3 weeks her scalp hurts when she combs her hair, and she stopped eating meat because her jaw tires.', [['Vision now', '20/30 both eyes'], ['Blood pressure', '148/80'], ['Pulse', '84, regular']], [
      ['-Order carotid ultrasound and send home on aspirin', 'A carotid plaque can do this, but it does not make the scalp and jaw hurt.'],
      ['+Think GCA: draw ESR, CRP, platelets now', 'Yes. Jaw pain with use plus a lost minute of sight at 76 is GCA until shown otherwise.'],
      ['-Eye clinic on Tuesday', 'The second warning may be the last one.'],
    ]),
    step('Blood is sent. Results take 50 minutes. The infusion room can start in 2 hours.', [], [
      ['-Wait for the CRP, then decide on the drug', 'No result would change the plan in this story.'],
      ['+Prednisone by mouth now, infusion after', 'Right. Oral steroid is absorbed within the hour. The infusion of 500 to 1,000 mg follows.'],
      ['-Heparin by vein', 'The artery closes from a swollen wall, not from a clot.'],
    ]),
    step('The results arrive.', [['ESR', '92 mm/h', 'high'], ['CRP', '9.4 mg/dL', 'high'], ['Platelets', '512,000', 'high'], ['Hemoglobin', '10.8 g/dL', 'low']], [
      ['+Scan within 72 hours, or biopsy in 2 weeks', 'Yes. The scan fades within days of steroid; the biopsy holds for about 2 weeks.'],
      ['-No test: the blood proves it', 'Blood never proves it. She will take steroid for a year, so she deserves proof.'],
      ['-Stop the steroid until the biopsy has been taken', 'Never. Sight comes first.'],
    ]),
    step('Ultrasound on Monday shows a halo on both temporal arteries. She has diabetes and a spine fracture from 2 years ago. Which plan fits?', [['A1c', '7.9%', 'high'], ['Bone density', 'T-score -3.1', 'low']], [
      ['-Prednisone alone, tapered slowly over 2 years', 'Every extra gram of steroid hits her glucose and her spine.'],
      ['-Methotrexate alone', 'It cannot replace steroid at the start, and it is the weaker partner.'],
      ['+Steroid plus tocilizumab, and a bone drug', 'Right. High steroid risk is the clearest reason for tocilizumab in both guidelines. Test for tuberculosis first and treat the bone now.'],
    ]),
    step('Seven months later she is off prednisone, on tocilizumab. Her jaw tires again. CRP is under 0.1.', [], [
      ['-Reassure: CRP is normal', 'On this drug, 33 of 36 flares had a normal CRP.'],
      ['+Restart steroid today and rescan', 'Yes. Jaw claudication is a cranial sign. Treat it as new disease and keep tocilizumab.'],
      ['-Send to the dentist, review in a month', 'A dentist may help later. The risk to her sight is this week.'],
    ]),
  ], 'The story starts the steroid. The scan proves it. Symptoms, not CRP, find the relapse on tocilizumab.', ['acr', 'eular', 'eye', 'giacta2']),
  K('giant-cell-arteritis', 2, 'The gym teacher who could not hang his laundry', 'Family medicine clinic', [
    step('Mr. Lindqvist, 64, a retired gym teacher, lost 14 lb in 4 months. His arms ache when he hangs laundry or shaves. No headache. What do you do in the room?', [['Temperature', '100.2 F', 'high'], ['Weight', '-14 lb in 4 months', 'low']], [
      ['+Blood pressure in both arms, and listen', 'Yes. It takes 3 minutes and finds the diagnosis.'],
      ['-Films of both shoulders and the neck today', 'The pain starts with use and stops with rest. That is a flow problem.'],
      ['-A trial of prednisone 20 mg', 'EULAR advises against steroid as a test. You would blur the scan.'],
    ]),
    step('Right arm 142/80, left arm 104/70. A bruit sits under the left collarbone and one in the right armpit.', [['ESR', '78 mm/h', 'high'], ['CRP', '6.1 mg/dL', 'high'], ['LDL', '88 mg/dL']], [
      ['-Atherosclerosis: start a statin, review in a year', 'Plaque gives a pressure difference too, but not fever, weight loss and an ESR of 78.'],
      ['+Large vessel vasculitis: image this week', 'Right. At 64 the name is giant cell arteritis of the large vessel type.'],
      ['-Frozen shoulder on both sides', 'Shoulder motion is free, and shoulders do not make bruits.'],
    ]),
    step('PET with CT shows bright uptake along the aorta and both axillary arteries, smooth long narrowing on the left. A temporal ultrasound is normal. What now?', [], [
      ['-No halo at the temple, so not GCA', 'The temporal arteries are spared in many people with the large vessel type.'],
      ['-Stent the left subclavian artery', 'A stent in an inflamed wall closes again. Quiet the disease first.'],
      ['+Prednisone with a second drug', 'Yes. The US guideline adds an immunosuppressant for active large vessel disease; tocilizumab is the usual choice.'],
    ]),
    step('After one year he feels well and takes tocilizumab only. The arm pressure still differs by 25 mm Hg.', [['CRP', 'under 0.1 mg/dL'], ['PET', 'no uptake']], [
      ['+Scar: use the right arm, keep watching', 'Right. A narrowing can stay when the inflammation is gone. Note in the chart: measure blood pressure on the right.'],
      ['-Active disease: back to 60 mg of prednisone', 'No symptoms and a quiet scan mean damage, not activity.'],
      ['-Raise tocilizumab', 'Nothing is active.'],
    ]),
    step('Four years later a chest CT for a cough shows an ascending aorta of 4.6 cm (4.0 at the start).', [], [
      ['-Expected with age, so no action is needed', 'It grew 6 mm. GCA doubles the risk of aneurysm.'],
      ['-Restart prednisone 60 mg today', 'Check for activity first. Most late aneurysms are the result of old damage.'],
      ['+Aortic clinic; check for active disease', 'Yes. Surveillance of size, blood pressure care, no smoking, and a look for new inflammation.'],
    ]),
  ], 'GCA without headache exists. Two arms, one cuff and a stethoscope find it. Narrowings can be scars, and the aorta needs memory.', ['lr', 'acr', 'eular', 'aorta']),
];

/* ───────────── 3. polymyalgia ───────────── */
const pmr: Topic = {
  id: 'polymyalgia', name: 'Polymyalgia rheumatica', short: 'PMR', pillar: 'vessel', hue: 30, icon: 'Users',
  oneLiner: 'Stiff shoulders and hips every morning after 50, with a raised CRP: a low steroid dose works in days, and the taper takes a year or more.',
  bigIdeas: [
    'It is stiffness, not weakness. The muscles are healthy; the lining of joints and bursae is inflamed.',
    'Three things must be there: age 50 or more, both shoulders, raised ESR or CRP.',
    'A quick answer to 15 to 25 mg of prednisone is typical but proves nothing.',
    'At every visit ask four questions about giant cell arteritis: headache, jaw, eyes, arms.',
    'The hard part is the taper: 43 of 100 relapse in the first year.',
    'Two injected drugs now carry a US approval for people whose taper fails: sarilumab and secukinumab.',
  ],
  tools: ['pmr-points', 'shoulder-girdle', 'pmr-taper'],
  facts: [
    F('The words', '- Polymyalgia rheumatica (PMR): inflammatory pain and stiffness of the shoulder and hip girdles in people over 50.\n- Girdle: the ring of joints, bursae and muscles that ties a limb to the trunk.\n- Bursitis: inflamed fluid cushion between bone and tendon.\n- Morning stiffness: count minutes from waking until the body moves as well as it will that day.\n- Prednisone equivalent: 5 mg prednisone equals 5 mg prednisolone or 4 mg methylprednisolone.\n- Relapse: symptoms back, usually with a raised CRP, during or after the taper.', ['pmrcrit', 'pmr15']),
    F('The picture', 'Over days to weeks both shoulders ache, then the neck and hips. People roll out of bed, cannot raise an arm to a shelf, and need help with a coat. By afternoon they are better. Many lose weight, sleep badly or feel low. Strength is normal once you allow for pain. ESR and CRP are raised in almost all; CK is normal.', ['pmrcrit', 'eular']),
    F('What is inflamed', 'Ultrasound and MRI show fluid in the bursa under the deltoid, around the biceps tendon, in the shoulder and hip joints and beside the trochanter. Interleukin 6 drives the CRP, the fatigue and the fever, and blocking it works. The same immune trigger can sit in the artery wall: PMR and giant cell arteritis are two ends of one disease.', ['pmrcrit', 'semaph', 'eular']),
    F('The 2012 points', 'Entry: age 50 or more, both shoulders ache, ESR or CRP raised, no better explanation.\n- Morning stiffness over 45 minutes: 2\n- Hip pain or limited hip motion: 1\n- No rheumatoid factor and no anti-CCP: 2\n- No other joint involved: 1\nFour or more fits PMR: sensitivity 68%, specificity 78%.\nWith ultrasound add 1 for a shoulder plus a hip and 1 for both shoulders; then 5 or more: 66% and 81%. The weak spot is late rheumatoid arthritis (specificity 65%).', ['pmrcrit']),
    F('Tests before the first tablet', 'ESR, CRP, blood count, rheumatoid factor and anti-CCP, glucose, creatinine, liver tests, calcium, alkaline phosphatase, urine. By the story add CK, TSH, vitamin D and protein electrophoresis. In a person over 50 with new weight loss, make sure routine cancer screening is up to date and follow each odd finding.', ['pmr15']),
    F('What else stiffens or weakens the shoulders', '- Late rheumatoid arthritis: small joints swell, anti-CCP in some ([[ra-diagnosis]])\n- Myositis or statin muscle injury: weak, CK high ([[myositis]])\n- Frozen shoulders, cuff tears: fixed limit, CRP normal ([[soft-tissue]])\n- CPPD: crowned dens, wrist or knee attacks ([[cppd]])\n- RS3PE: sudden puffy pitting swelling of both hands in an older man; steroid works fast; look for cancer\n- Low thyroid, Parkinson disease, depression, fibromyalgia: CRP normal\n- Endocarditis, myeloma, metastases: fever, bone pain at night, weight loss', ['pmr15', 'pmrcrit']),
    F('The first dose', 'Prednisone 15 to 25 mg once in the morning (EULAR 2025; the older joint guideline said 12.5 to 25). Never over 30 mg for PMR alone. Lower end with diabetes, glaucoma or thin bones. Most feel much better within a week, and 71 of 100 had a full answer at 4 weeks on 15 mg. No answer to 25 mg means: check the diagnosis, not a bigger dose. EULAR sends all suspected PMR to a specialist, and advises against steroid as a test.', ['eular', 'pmr15', 'pmrcrit'], { varies: true, updated: 'Updated 2026' }),
    F('The taper', '- Reach 10 mg within 4 to 8 weeks.\n- Then 1 mg less every 4 weeks. From 10 mg that takes 40 weeks.\n- Aim to stop within a year.\n- Relapse: go back to the last dose that worked, then come down over 4 to 8 weeks to the dose where it broke.\nReal life is slower: 77 of 100 still take steroid at 1 year, 51 at 2 years, 25 at 5 years.', ['pmr15', 'eular', 'pmrlong'], { updated: 'Updated 2026' }),
    F('When the taper fails: interleukin 6', '- Sarilumab 200 mg under the skin every 2 weeks, FDA-approved in 2023 for poor response or a failed taper. SAPHYR: 28 of 100 in lasting remission against 10, and 777 mg of steroid against 2,044. Neutrophils fell in 15 of 100: count at 4 to 8 weeks, then every 3 months. Do not start with neutrophils under 2,000 or platelets under 150,000.\n- Tocilizumab (not US-approved for PMR): goal reached in 67 of 100 against 31 at 24 weeks.\nEULAR prefers sarilumab in relapse.', ['saphyr', 'kevzara', 'semaph', 'eular'], { updated: 'Updated 2026' }),
    F('Other partners', '- Secukinumab 150 mg, FDA-approved November 2026 for the same group. REPLENISH: 41 of 100 in lasting remission against 20, both with a 24-week taper. More hypersensitivity and urine infections. It failed in giant cell arteritis, so exclude that first.\n- Methotrexate 7.5 to 10 mg once a week in the trials: a cheap option with a modest effect ([[methotrexate]]).\n- Rituximab: 12 of 23 off steroid at 1 year against 5 of 24. Small, off label.\n- TNF blockers: strong advice against.', ['replenish', 'cosentyx', 'secgca', 'pmr15', 'ritux'], { updated: 'New 2026' }),
    F('The link to giant cell arteritis', 'About half of people with GCA have PMR symptoms. Scans find silent GCA in about 23 of 100 people with new PMR (range 14 to 36). At each visit ask about new headache, sore scalp, jaw pain with chewing, sight, and arms that tire. Any yes: treat as [[giant-cell-arteritis]] the same day; 15 mg does not protect the eyes. Think of it also when CRP stays high on 15 to 20 mg.', ['silent', 'mimic', 'eular']),
    F('Follow-up', 'Every 4 to 8 weeks in the first year, every 8 to 12 in the second. Each time: minutes of stiffness, can you lift both arms over your head, ESR or CRP, blood pressure, glucose, weight, eyes, mood. A bone drug decision belongs to the first visit, since most will take steroid for over 3 months ([[steroid-bones]]). Teach the steroid card and the sick day rule ([[steroids]]). Exercise for shoulders and hips.', ['pmr15', 'pmrlong']),
    F('Children', 'PMR does not occur in children, and the criteria need age 50. A child who is stiff every morning has arthritis until shown otherwise ([[jia-types]]). A child who cannot climb stairs or comb hair may have dermatomyositis: look at the eyelids and knuckles and send a CK ([[myositis]]).', ['pmrcrit']),
  ],
  traps: [
    'Calling weak muscles PMR. A true loss of power needs a CK today.',
    'Starting 40 to 60 mg "to be safe". That is the dose for GCA, and it hides the wrong diagnosis.',
    'Taking the quick answer to steroid as proof. Rheumatoid arthritis, gout and lymphoma answer too.',
    'Dropping from 5 mg to zero in one step.',
    'Treating a raised CRP without symptoms with more steroid.',
    'Forgetting to ask about jaw and eyes after the first visit.',
  ],
};
const pmrQ: Question[] = [
  Q('polymyalgia', 1, 'A 70-year-old woman has had 5 weeks of aching shoulders and hips, 2 hours of morning stiffness, normal strength, a CRP of 5 mg/dL and a normal CK. Anti-CCP is negative and no small joint is swollen. What is the best first treatment?', ['Prednisone 60 mg a day', 'Ibuprofen for 6 weeks', 'Prednisone 15 mg a day', 'Methotrexate alone', 'Physical therapy and heat only'], 2, 'She scores 6 of 6 on the 2012 points. The starting dose is 15 to 25 mg of prednisone in the morning. Sixty milligrams is for giant cell arteritis and adds harm here. Ibuprofen does not control PMR and carries bleeding and kidney risk at this age.', ['pmrcrit', 'eular', 'pmr15']),
  Q('polymyalgia', 2, 'Which finding makes PMR unlikely in a 66-year-old with shoulder pain on both sides?', ['Cannot rise from a chair because of weakness', 'Stiff for 90 minutes after waking', 'Sore hips at night when turning over in bed', 'Mild anemia', 'Weight loss of 5 lb'], 0, 'PMR limits by pain and stiffness, not by loss of power. True weakness points to myositis, statin injury or thyroid disease and needs a CK and a TSH. Stiffness, hip pain, mild anemia and some weight loss all fit PMR.', ['pmrcrit', 'pmr15']),
  Q('polymyalgia', 3, 'After 3 weeks on 15 mg a man with PMR feels no change. What next?', ['Prednisone 40 mg', 'Review the diagnosis', 'Add ibuprofen', 'Steroid injection in both shoulders', 'Wait 2 more months'], 1, 'Most people feel much better within a week. No answer to 15 mg may allow one step up to 25, but the main act is to look again: late rheumatoid arthritis, giant cell arteritis, cancer, infection, myositis or cuff disease. Doses over 30 mg are advised against in PMR.', ['pmr15', 'eular']),
  Q('polymyalgia', 4, 'A woman with PMR came down to 6 mg. Two weeks later both shoulders are stiff for 2 hours and CRP is 3.2 mg/dL. She was well on 8 mg. No headache or jaw pain. What now?', ['Go back to 25 mg', 'Stop prednisone', 'Stay on 6 mg and add codeine', 'Go back to 8 mg'], 3, 'Relapse is treated with the last dose that worked, then a slower way down over 4 to 8 weeks to the dose where it broke. Starting over at 25 mg triples the exposure for no gain. After a relapse, talk about sarilumab, secukinumab or methotrexate.', ['pmr15', 'eular']),
  Q('polymyalgia', 5, 'What share of people with new PMR and no head symptoms have silent large vessel inflammation on a scan?', ['About 1 in 4', 'About 1 in 100', 'About 9 in 10', 'None, by definition'], 0, 'The pooled figure was 23% (14 to 36%), higher with PET than with ultrasound. That is why questions about jaw, eyes and arms belong to each visit. It is not yet known how many need the larger dose, so routine scans for all remain a matter of debate.', ['silent']),
  Q('polymyalgia', 6, 'A 73-year-old with PMR relapsed twice below 8 mg. Tuberculosis test negative, neutrophils 1,400. Which statement is right?', ['Start sarilumab at once today', 'Start infliximab', 'Low neutrophils bar sarilumab', 'No drug is approved for PMR'], 2, 'The sarilumab label advises against starting with neutrophils under 2,000, since the drug lowers them further (15 of 100 in SAPHYR). Find out why the count is low first. TNF blockers such as infliximab do not work in PMR. Sarilumab and, since November 2026, secukinumab are approved.', ['kevzara', 'saphyr', 'cosentyx', 'pmr15']),
  Q('polymyalgia', 7, 'A 78-year-old man wakes with both hands suddenly puffy; pressing leaves a pit. Shoulders are stiff, CRP is 6 mg/dL, anti-CCP negative. Name?', ['Heart failure', 'Psoriatic arthritis', 'Carpal tunnel syndrome', 'RS3PE'], 3, 'RS3PE is sudden symmetric swelling of the hands with pitting in an older person without rheumatoid factor. It answers fast to low-dose steroid and can come with cancer, so ask and examine. Heart failure swells legs, not hands first, and does not raise CRP like this.', ['pmr15']),
];
const pmrC = C('polymyalgia', [
  ['Polymyalgia rheumatica', 'Inflammatory pain and stiffness of shoulders and hips in people over 50, with raised ESR or CRP and normal strength.'],
  ['Three entry conditions of the 2012 criteria', 'Age 50 or more, pain in both shoulders, raised ESR or CRP.'],
  ['Morning stiffness that scores in PMR', 'More than 45 minutes (2 points).'],
  ['Cut-off of the 2012 points', '4 or more of 6; with ultrasound 5 or more of 8.'],
  ['First dose for PMR', 'Prednisone 15 to 25 mg once a day.'],
  ['PMR taper after 10 mg', '1 mg less every 4 weeks.'],
  ['Relapse of PMR: dose', 'Back to the last dose that worked, then slower.'],
  ['Relapse in the first year', 'About 43 of 100.'],
  ['Sarilumab for PMR', '200 mg under the skin every 2 weeks, after poor response or a failed taper.'],
  ['Four questions at each PMR visit', 'New headache or sore scalp, jaw pain with chewing, change in sight, arms that tire with use.'],
]);
const pmrK = [
  K('polymyalgia', 1, 'The librarian and the top shelf', 'Family medicine, Tampa', [
    step('Mrs. Haddad, 68, a librarian, cannot reach the top shelf since 6 weeks. She needs 2 hours to loosen up each morning. What do you test first with your hands?', [], [
      ['+Power of deltoid and hip flexors', 'Yes. Full power against resistance, once pain is allowed for, separates PMR from muscle disease.'],
      ['-Reflexes at the ankle only', 'Useful for nerves, not for this story.'],
      ['-Finger joints under a magnifying glass', 'Look at the hands later. Start where she hurts.'],
    ]),
    step('Power is full. Both shoulders stop at 90 degrees from pain; you can lift them further. Hips are stiff.', [['ESR', '64 mm/h', 'high'], ['CRP', '4.6 mg/dL', 'high'], ['CK', '88 U/L'], ['Anti-CCP, rheumatoid factor', 'negative']], [
      ['-Two frozen shoulders', 'A frozen shoulder also blocks your hand, and CRP is normal.'],
      ['-Myositis', 'Power and CK are normal.'],
      ['+PMR, after four questions about GCA', 'Right. Headache, jaw, eyes, arms: all no. Write the answers down.'],
    ]),
    step('She has diet-controlled diabetes and osteopenia. Which start?', [['A1c', '6.7%', 'high'], ['T-score', '-1.9', 'low']], [
      ['+Prednisone 15 mg in the morning, bone plan', 'Yes. The low end of the range suits her risks. Add vitamin D, check calcium, and settle a bone drug by her fracture risk.'],
      ['-Prednisone 40 mg for a week', 'Over 30 mg is advised against in PMR.'],
      ['-Naproxen twice a day until the specialist visit', 'It works poorly here and hurts kidneys and stomach.'],
    ]),
    step('She calls after 4 days: "I danced in the kitchen." At week 6 she takes 10 mg.', [['Stiffness', '10 minutes'], ['CRP', '0.4 mg/dL']], [
      ['-Stop within 2 weeks, since she is well', 'A drop from 10 to zero in 2 weeks brings back both the disease and adrenal weakness.'],
      ['+1 mg less every 4 weeks', 'Right. That is 40 weeks. Give her the plan on paper.'],
      ['-Stay at 10 mg for a year', 'That is over 3.6 g in a year for a disease that may need less.'],
    ]),
    step('At 5 mg both shoulders seize up again. No head or eye symptoms. CRP 2.8. She was well at 6 mg.', [], [
      ['-Prednisone 25 mg and start over', 'Too much. The last good dose is the aim.'],
      ['+Back to 6 mg, and discuss sarilumab', 'Yes. One relapse with diabetes and thin bones is a fair reason to offer a second drug.'],
      ['-Bear the pain, since the taper must go on', 'She cannot dress herself. Stiffness is disease here.'],
    ]),
    step('Before the first injection of sarilumab, which result stops you?', [['Neutrophils', '3,900'], ['Platelets', '131,000', 'low'], ['ALT', '22 U/L'], ['Tuberculosis blood test', 'negative']], [
      ['-The neutrophil count', '3,900 is fine. The limit is 2,000.'],
      ['-The negative tuberculosis test', 'That is the result you want.'],
      ['+The platelet count', 'Right. The label says not to start under 150,000. Repeat it and look for the reason first.'],
    ]),
  ], 'Stiff, not weak. Start low, write the taper down, ask about the head every time, and offer a second drug when the taper breaks.', ['pmrcrit', 'pmr15', 'eular', 'kevzara']),
  K('polymyalgia', 2, 'PMR that did not listen', 'Rheumatology clinic', [
    step('Mr. Brown, 72, was given prednisone 20 mg for PMR 5 weeks ago. He is only half better. What do you ask first?', [['CRP', '5.9 mg/dL (7.2 at the start)', 'high'], ['Weight', '-9 lb', 'low']], [
      ['-Whether he skipped any tablets on purpose lately', 'Ask about missed doses kindly, but not as the first and only thought.'],
      ['+Headache, chewing, sight, arms on use', 'Yes. A CRP that stays high on 20 mg is a red flag for giant cell arteritis.'],
      ['-Whether he wants 40 mg', 'A bigger dose without a new look hides the answer.'],
    ]),
    step('He says: "My arms go dead when I wash the car." No headache. Pulses: the left radial is weak.', [['Right arm', '136/78'], ['Left arm', '108/70', 'low']], [
      ['-Pinched nerve in the neck', 'A nerve does not lower a pulse.'],
      ['-Normal difference between arms at 72', 'Over 20 mm Hg with a weak pulse is not normal.'],
      ['+Large vessel giant cell arteritis', 'Right. PMR was the first sign. The temporal arteries may be clean.'],
    ]),
    step('What do you do today?', [], [
      ['+Raise to 40 to 60 mg; ultrasound or PET now', 'Yes. Scan the axillary arteries and aorta within days, since steroid fades the picture.'],
      ['-Methotrexate and review in 3 months', 'Too slow for an artery that is closing.'],
      ['-Stay on 20 mg until the scan next month', 'The dose for PMR does not control the artery wall.'],
    ]),
    step('Ultrasound: axillary walls 1.6 mm on the left and 1.4 mm on the right.', [['Cut-off', '1.0 mm']], [
      ['-Within normal limits', 'Normal is about 0.6 mm.'],
      ['+GCA confirmed; add tocilizumab', 'Yes. Active large vessel disease that broke through steroid is a clear reason.'],
      ['-Surgical biopsy of the axillary artery', 'The scan answers the question. That artery feeds his arm.'],
    ]),
    step('One year on he is well. He asks whether his 41-year-old daughter with sore shoulders has "the family PMR".', [], [
      ['-Yes, start 15 mg', 'PMR starts after 50. At 41 the criteria do not apply.'],
      ['-Nothing can be wrong at 41', 'Sore shoulders at 41 have causes that deserve a look.'],
      ['+No. She needs her own work-up', 'Right. Think of cuff strain, early arthritis, thyroid disease and fibromyalgia.'],
    ]),
  ], 'PMR that only half answers to 20 mg is a new question, not a higher dose. Feel both pulses.', ['silent', 'eular', 'imt', 'pmr15']),
];

/* ───────────── 4. takayasu ───────────── */
const tak: Topic = {
  id: 'takayasu', name: 'Takayasu arteritis', short: 'Takayasu', pillar: 'vessel', hue: 340, icon: 'HeartPulse',
  oneLiner: 'A young person with high blood pressure, a missing pulse or a bruit: measure all four limbs and image the whole aorta.',
  bigIdeas: [
    'It is the large vessel vasculitis of the young: onset is usually under 50, mostly between 20 and 30.',
    'In children it hides behind high blood pressure. Nobody felt the pulses.',
    'The cuff can lie. Behind a narrowed arm artery it reads low while the brain and kidneys see high pressure.',
    'Normal ESR and CRP do not mean quiet disease. Follow the wall with imaging.',
    'Every patient needs steroid plus a second drug from the start.',
    'Repair arteries when the disease is quiet, or they close again.',
  ],
  tools: ['pulse-hunt', 'tak-points', 'gca-or-tak'],
  facts: [
    F('The words', '- Takayasu arteritis: granulomatous inflammation of the aorta and its main branches, usually before age 50. Old name: pulseless disease.\n- Bruit: a blowing sound over a narrowed artery.\n- Renovascular hypertension: high pressure because a kidney gets too little flow and answers with renin.\n- Subclavian steal: blood runs backward down a vertebral artery to feed the arm; arm work makes the person dizzy.\n- Middle aortic syndrome: narrowing of the aorta in the chest or belly.\n- Activity: inflammation now. Damage: the scar that stays.', ['chcc', 'takrev']),
    F('Who gets it', 'Between 3 and 40 people per million, most in Asia, the Middle East and Latin America, but in every population. Women lead by 12 to 1 in Türkiye and by only 3 to 1 in China and India; 85 of 100 in the criteria cohort were women. In children the ratio is about 3 girls to 1 boy. So a boy with a missing pulse can have it.', ['takrev', 'takcrit', 'takkid']),
    F('What happens in the wall', 'Immune cells enter from the outside of the wall through its own small feeding vessels. Granulomas destroy the elastic layer. Scar and new inner lining narrow the artery: 98% have narrowings, 27% aneurysms. Collateral vessels grow, so an arm can lose its pulse and stay warm.', ['nih', 'chcc']),
    F('Phases', 'Textbooks describe three: fever and fatigue first, then painful arteries, then lost pulses. Only 19 of 100 pass through all three. One third had whole-body symptoms at presentation. Many arrive late, with a scar and no fever, and children wait longest: four times the adult delay in the US series, 17 months in London.', ['takrev', 'nih', 'takuk']),
    F('Signs, and how often', 'Among 462 people in the criteria study:\n- Weak or missing arm pulse 67%\n- Bruit 57%\n- Arm pain with use 50%, leg 19%\n- Arm pressures 20 mm Hg or more apart 41% (4% in the comparison group)\n- Carotid pulse weak or artery tender 37%\n- Angina 12%\nAlso: dizziness, fainting, stroke, heart failure from a leaking aortic valve, and shortness of breath from the pulmonary arteries.', ['takcrit', 'takrev']),
    F('Children', 'In 535 children: high blood pressure 69%, weak pulses 59%, limb pressure difference 58%, bruit 53%, claudication 32%, fever 29%, headache 27%, heart disease 17%, stroke 7%. The kidney and belly arteries are hit more than in adults. Of 11 London children 7 had disease along the whole aorta, and 3 died; onset before age 5 was worst.\nAny child with high blood pressure: right arm and one leg cuff, femoral pulses, belly bruit. An infant can present with heart failure.', ['takkid', 'takuk']),
    F('The four-limb check', '1. Feel both radials together, then radial with femoral.\n2. Measure both arms, then both legs, with the right cuff size, lying down.\n3. Listen over the carotids, under the clavicles, over the belly and back.\nTwo arms 20 mm Hg or more apart, or a leg lower than the arm: image. If both arms are narrowed, the leg gives the true pressure. Mark the limb to use in the chart.', ['takcrit', 'takkid']),
    F('Which picture', 'MR angiography is the first choice in Europe: no radiation, and it shows wall and lumen from neck to pelvis. CT is quicker (sensitivity 95%, specificity 100% in one review). PET shows activity with 81% and 74%. Ultrasound is good for carotids and arms. Catheter angiography is for procedures and for central pressure.\nActive disease on images: a thick wall that takes up contrast, or a new narrowing.', ['scan23', 'takasia', 'acr'], { varies: true }),
    F('Angiographic types', '- I: arch branches only\n- IIa: ascending aorta, arch, branches\n- IIb: IIa plus the descending chest aorta\n- III: descending chest aorta, belly aorta, renal arteries\n- IV: belly aorta and renal arteries\n- V: all of it\nType V is the commonest in the US (57%), India (51%) and in children; type I leads in Japan (28%). C or P is added for coronary or pulmonary arteries.', ['hata', 'takuk', 'takasia']),
    F('The 2022 criteria', 'Required: age 60 or less and proof of large vessel vasculitis on imaging. Then 5 points or more:\n- Female 1; angina 2; claudication 2; bruit 2; weak arm pulse 2; weak or tender carotid 2; arm difference of 20 mm Hg 1\n- Territories: one 1, two 2, three or more 3. There are nine: chest aorta, belly aorta, mesenteric, and left and right carotid, subclavian, renal\n- A matching pair of arteries 1; belly aorta with renal or mesenteric 3\nSensitivity 94%, specificity 99%.', ['takcrit']),
    F('Treatment', '- Active disease: prednisone 40 to 60 mg a day (US: 1 mg/kg, up to 80 mg), with a conventional drug from day one: methotrexate, azathioprine, mycophenolate or leflunomide.\n- Relapse or no response: a TNF blocker (US first choice) or tocilizumab 162 mg weekly.\n- Taper to 15 to 20 mg by 2 to 3 months. The US guideline stops steroid after 6 to 12 months of remission.\n- Aspirin when a carotid or vertebral artery is critically narrow.\nChildren: same principle, center care, biologic drugs early.', ['acr', 'eular', 'takrev', 'takkid'], { varies: true, updated: 'Updated 2026' }),
    F('What the trials say', 'Small trials, both missed their main goal and both leaned the same way.\n- Tocilizumab (36 people): 8 of 18 relapsed against 11 of 18; hazard ratio 0.41 (0.15 to 1.10).\n- Upadacitinib 15 mg (59 people, 2026): 11 of 30 against 18 of 29; hazard ratio 0.52 (0.24 to 1.12); median time to relapse 108 against 20 weeks. It is not in the US label for Takayasu.\nAbout 1 in 5 people in the old US series had a single episode only.', ['takt', 'seltak', 'rinvoq', 'nih'], { updated: 'New 2026' }),
    F('Follow-up, repair, pregnancy', '- Markers miss activity: 44 of 100 people judged quiet had active disease under the microscope. So image every 3 to 6 months early on, then less often.\n- Bypass or balloon only for organ threat and in remission, with steroid cover. For a narrow renal artery, drugs come first.\n- Watch an ACE inhibitor closely if both renal arteries are narrow.\n- Pregnancy: plan it in remission. In 110 pregnancies, 18% had new or worse hypertension and 33% miscarried. Active disease multiplied the odds of a bad outcome by 12 ([[pregnancy-surgery]]).', ['nih', 'acr', 'takpreg', 'eular'], { varies: true }),
  ],
  traps: [
    'Treating a child’s high blood pressure for months without feeling a femoral pulse.',
    'Believing one arm cuff. Check the other arm and a leg.',
    'Calling it "panic" when a young woman faints on lifting her arms.',
    'Ruling out activity because ESR is 12.',
    'Putting a stent in an inflamed artery.',
    'Stopping contraception and methotrexate in the wrong order. Methotrexate stops first, months ahead.',
  ],
};
const takQ: Question[] = [
  Q('takayasu', 1, 'A 9-year-old girl has headaches and a right arm pressure of 158/96. Femoral pulses are weak. A bruit is heard in the upper belly. ESR is 64. Which test names the disease?', ['Renin level', 'MR angiography, neck to pelvis', 'Kidney biopsy', 'Head CT', '24-hour urine metanephrines and cortisol'], 1, 'High pressure (69% of children with Takayasu), weak pulses and a bruit with inflammation mean large vessel vasculitis until shown otherwise. The whole aorta and its branches must be seen, as most children have disease along its full length. Renin will be high with any renal artery narrowing and does not tell why.', ['takkid', 'takuk', 'scan23']),
  Q('takayasu', 2, 'A 27-year-old woman with Takayasu has readings of 96/60 in the left arm, 98/62 in the right arm and 172/90 in the leg. What is true?', ['Both arms are behind narrowings', 'She has low blood pressure', 'The leg cuff was too small, ignore it', 'She has coarctation'], 0, 'Leg pressure is normally equal to or a little above arm pressure. Here both arm arteries are narrowed, so both cuffs read low, while brain, heart and kidneys face 170. Treat by the leg reading. In coarctation the arms are high and the legs low.', ['takcrit', 'acr']),
  Q('takayasu', 3, 'Which statement about ESR and CRP in Takayasu arteritis is right?', ['A normal ESR proves remission', 'They rise a few weeks before each relapse', 'They replace yearly imaging', 'They can be normal in active disease'], 3, 'In the NIH series, 44% of people judged inactive had active inflammation in tissue taken at surgery, and reviews call the markers neither sensitive nor specific. Regular MR or CT imaging is part of care. A raised marker alone in remission is watched, not treated.', ['nih', 'takasia', 'acr']),
  Q('takayasu', 4, 'New active Takayasu in a 24-year-old: which first treatment fits current guidance?', ['Steroid alone for 2 years', 'Subclavian stent first', 'Steroid plus a conventional drug', 'Aspirin, a statin and yearly scans'], 2, 'Both the US and the 2025 European guidance add a conventional immunosuppressant to steroid from the start, because steroid alone fails or relapses in most. A stent in an active wall tends to close. Biologic drugs follow if the disease breaks through.', ['acr', 'eular', 'nih']),
  Q('takayasu', 5, 'What did the 2026 trial of upadacitinib in Takayasu arteritis show?', ['Relapses were halved, with clear proof', 'More relapses than placebo', 'Fewer relapses, but the goal was missed', 'It was stopped for blood clots'], 2, 'Relapse came in 11 of 30 on the drug and 18 of 29 on placebo. The hazard ratio was 0.52, but its interval (0.24 to 1.12) crossed 1, so the main goal was not met. That is promising and unproven, and the drug has no US label for Takayasu.', ['seltak']),
  Q('takayasu', 6, 'A 31-year-old in remission for a year, on 5 mg prednisone and azathioprine, wants a child. Both renal arteries are normal. What is the best advice?', ['Good time: plan it with a joint clinic', 'Pregnancy is forbidden', 'Stop all drugs first, then try at once', 'Switch to methotrexate'], 0, 'Outcome depends on activity, blood pressure and renal arteries. In remission with normal renal arteries most pregnancies go well. Active disease raised the odds of a bad outcome about 12 times, so stopping all drugs is the wrong move. Methotrexate harms the fetus. Azathioprine can go on.', ['takpreg']),
  Q('takayasu', 7, 'Takayasu or giant cell arteritis: which feature sorts them best?', ['Granulomas in the wall', 'High CRP', 'A bruit under the clavicle', 'Age at onset'], 3, 'The tissue looks the same, and both cause bruits and a high CRP. Age sorts them: onset over 50 in giant cell arteritis, usually under 50 in Takayasu. Renal and belly aorta disease leans to Takayasu; both axillary arteries and head symptoms lean to giant cell arteritis.', ['chcc', 'gcacrit', 'takcrit']),
];
const takC = C('takayasu', [
  ['Takayasu arteritis', 'Granulomatous vasculitis of the aorta and its main branches, usually with onset before 50.'],
  ['Commonest sign of Takayasu in children', 'High blood pressure, in about 69 of 100.'],
  ['Arm pressure difference that counts', '20 mm Hg or more (1 point in the 2022 criteria).'],
  ['Both arms low, legs high', 'Both arm arteries are narrowed. Use the leg pressure.'],
  ['Type V', 'Disease along the whole aorta with its branches. Commonest type in the US and in children.'],
  ['Activity and damage', 'Activity is inflammation now and needs drugs. Damage is scar and does not answer to drugs.'],
  ['First treatment of active Takayasu', 'High-dose steroid plus a conventional immunosuppressant.'],
  ['When to operate', 'In quiet disease, for a real threat to an organ, with steroid cover if active.'],
  ['Subclavian steal', 'Blood flows backward down a vertebral artery to feed the arm. Arm work causes dizziness.'],
  ['Quiet by blood tests but active in tissue', '44 of 100 in the NIH series.'],
]);
const takK = [
  K('takayasu', 1, 'Three blood pressure pills at age 11', 'Pediatric clinic, Orlando', [
    step('Amara, 11, has had high blood pressure for 8 months. She takes three drugs. She tires in gym class and has lost 6 lb. What is missing from her chart?', [['Right arm', '152/94', 'high']], [
      ['-A sleep diary', 'It would not explain three drugs at 11.'],
      ['+Leg pressure and femoral pulses', 'Yes. Nobody wrote them down. Severe high pressure in a child has a cause.'],
      ['-A fourth drug', 'First ask why.'],
    ]),
    step('You measure all four limbs and listen.', [['Right arm', '154/92', 'high'], ['Left arm', '118/80'], ['Right leg', '106/70', 'low'], ['Belly', 'loud bruit'], ['ESR', '58 mm/h', 'high']], [
      ['+Aorta and left subclavian are narrowed', 'Right. The left arm is 36 lower, and the legs are lower still. Inflammation speaks for Takayasu.'],
      ['-Coarctation from birth, no inflammation', 'Coarctation explains low legs, but not the ESR, the weight loss or a bruit in the belly.'],
      ['-White coat effect', 'A white coat does not spare one arm.'],
    ]),
    step('Which image?', [], [
      ['-Kidney ultrasound only', 'It may show a small kidney but misses the aorta.'],
      ['-Catheter angiography of the heart and aorta', 'Invasive, radiation, and it does not show the wall.'],
      ['+MR angiography from neck to pelvis', 'Yes. It shows a thick aorta, a narrow left subclavian and both renal arteries narrowed: type V.'],
    ]),
    step('What starts this week, at the children’s center?', [], [
      ['-Balloon angioplasty of both renal arteries now', 'The wall is active. Quiet it first unless the kidney or heart is failing.'],
      ['+High-dose steroid plus a second drug', 'Right, with pressure care by a pediatric nephrologist. With both renal arteries narrow, an ACE inhibitor can stop the kidneys from filtering, so the choice is theirs.'],
      ['-Antibiotics for 6 weeks', 'No sign of infection. A tuberculosis test is still needed before a biologic drug.'],
    ]),
    step('At 4 months she plays again. ESR 9. MR shows a new narrowing in the right carotid.', [['ESR', '9 mm/h'], ['Prednisone', '10 mg']], [
      ['+Active disease: step up to a biologic', 'Yes. A new narrowing is activity, whatever the ESR says. A TNF blocker or tocilizumab is next.'],
      ['-Remission: ESR is normal', 'The artery says otherwise.'],
      ['-Scan artifact: repeat the picture in a year', 'A year may cost her a stroke.'],
    ]),
    step('At 17 she is in remission on an injected drug. What belongs in her move to adult care?', [], [
      ['-Only the drug list', 'The next doctor will use the wrong arm.'],
      ['+Artery map, true arm, pregnancy plan', 'Right. Right arm for pressure, dates of scans, drugs that harm a fetus, and who to call. '],
      ['-A letter saying that she is cured for good', 'Relapse and late aneurysm are lifelong risks.'],
    ]),
  ], 'High blood pressure in a child: four limbs, femoral pulses, belly bruit. The scan, not the ESR, says if it is active.', ['takkid', 'takuk', 'acr', 'nih']),
  K('takayasu', 2, 'Dizzy at the hairdresser', 'Emergency department', [
    step('Ms. Tanaka, 26, a hairdresser, nearly faints when she works with both arms up. Someone wrote "anxiety". Her left arm aches with use. What do you do?', [['ECG', 'normal'], ['Glucose', '92 mg/dL']], [
      ['-Offer a drug for anxiety and a referral', 'Fainting that comes with arm work is a flow problem until shown otherwise.'],
      ['+Both radial pulses, both arm pressures', 'Yes. The left radial is gone. Right arm 124/76, left arm 82/60.'],
      ['-Tilt table test next month', 'The cuff answers today.'],
    ]),
    step('A bruit sits above the left collarbone. What explains the dizziness?', [], [
      ['+Blood is stolen from the vertebral artery', 'Right. The left subclavian is narrowed before the vertebral branch, so the working arm pulls blood down from the brain.'],
      ['-A heart rhythm problem that the ECG missed', 'It would not wait for the arms to go up.'],
      ['-A cervical rib, no artery test needed', 'A rib can squeeze an artery in one position, but the pulse is missing at rest. Image it.'],
    ]),
    step('CT angiography: long smooth narrowing of the left subclavian and both carotids, thick arch wall.', [['CRP', '3.9 mg/dL', 'high'], ['Pregnancy test', 'negative']], [
      ['-Fibromuscular dysplasia', 'That gives beads, spares the arch and has a normal CRP.'],
      ['-Early atherosclerosis', 'At 26 without risk factors, with a thick wall and high CRP, no.'],
      ['+Takayasu arteritis', 'Yes. She scores well over 5: female, claudication, bruit, pulse, arm difference, three territories, a pair.'],
    ]),
    step('She starts prednisone 50 mg. She wants a baby some day. Which second drug and talk?', [], [
      ['-Methotrexate today, and mention pregnancy at a later visit', 'Methotrexate can cause malformations. The talk comes before the first tablet.'],
      ['+Azathioprine, or methotrexate with contraception', 'Right. Both are options when she knows the risk. Record the plan she chose.'],
      ['-None: too young for such drugs', 'Steroid alone fails or relapses in most.'],
    ]),
    step('A year later she is in remission. The arm still aches at work, the hand is warm.', [['MR', 'no wall signal, narrowing unchanged']], [
      ['-Stent the subclavian at once', 'No organ is at risk. The guideline advises against surgery for steady arm pain without active disease.'],
      ['-Raise prednisone to 40 mg', 'This is scar, not inflammation.'],
      ['+Graded arm exercise; changed work posture', 'Yes. Collaterals grow. Revisit repair if she faints again or loses function.'],
    ]),
  ], 'Two hands on two wrists beat many scans. Treat activity with drugs, live with quiet damage, and repair only for a real threat.', ['takcrit', 'acr', 'eular', 'mimic']),
];

export const DOMAIN: Domain = {
  sources, topics: [vmap, gca, pmr, tak], questions: [...vmapQ, ...gcaQ, ...pmrQ, ...takQ], flashcards: [...vmapC, ...gcaC, ...pmrC, ...takC], cases: [...vmapK, ...gcaK, ...pmrK, ...takK],
  notConfirmed: [
    'Week-by-week steroid tables of the GiACTA and SELECT-GCA trials were not open. The taper drawings are our own schedules built on the EULAR 2025 milestones.',
    'The compression sign in temporal artery ultrasound is taught as described in reviews; its exact accuracy was not confirmed.',
    'Rates for a second blind eye without treatment (20 to 62%) come from a review by the American Academy of Ophthalmology, not from the old cohorts themselves.',
    'Points for one, two, and three or more arterial territories in the 2022 Takayasu criteria were read as a range of 1 to 3; the figure itself was not readable.',
    'The injection schedule of secukinumab for polymyalgia rheumatica was not confirmed in the label, so only the 150 mg dose is given.',
    'Biopsy yields for kidney, sinus, lung and brain in vasculitis were not confirmed in a primary source and are not printed.',
    'Doses of methotrexate and TNF blockers for Takayasu arteritis were not confirmed and are not printed.',
    'RS3PE, the crowned dens, calciphylaxis and the cell-by-cell story of the inflamed wall are taught as standard knowledge; no primary paper was opened for them.',
    'The effect sizes of upadacitinib in Takayasu arteritis and several trials here were read in the abstract only.',
  ],
};
