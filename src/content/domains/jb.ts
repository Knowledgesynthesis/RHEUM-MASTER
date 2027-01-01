import type { CaseFile, CaseStep, Domain, Fact, Flashcard, Question, Source, Topic } from '../types';

// Children: the limp, returning fevers, CNO, rheumatic fever, hypermobility and amplified pain.
const S = (id: string, label: string, year: number, url: string, note?: string): Source => ({ id: `jb-${id}`, label, year, url, ...(note ? { note } : {}) });
const F = (title: string, body: string, src: string[], extra: Pick<Fact, 'varies' | 'updated'> = {}): Fact => ({ title, body, src: src.map((s) => `jb-${s}`), ...extra });
const Q = (topic: string, n: number, stem: string, choices: string[], answer: number, why: string, src: string[]): Question => ({ id: `${topic}-${n}`, topic, stem, choices, answer, why, src: src.map((s) => `jb-${s}`) });
const C = (topic: string, cards: [string, string][]): Flashcard[] => cards.map(([front, back], i) => ({ id: `fc-${topic}-${i + 1}`, topic, front, back }));
type D = [string, string, ('high' | 'low')?];
/** A case step. The first letter of a choice marks it: "+" correct, "-" not. */
const step = (prompt: string, rows: D[], choices: [string, string][]): CaseStep => ({
  prompt, ...(rows.length ? { data: rows.map(([label, value, flag]) => ({ label, value, ...(flag ? { flag } : {}) })) } : {}),
  choices: choices.map(([t, feedback]) => ({ text: t.slice(1), feedback, ...(t[0] === '+' ? { correct: true } : {}) })),
});
const K = (topic: string, n: number, title: string, setting: string, steps: CaseStep[], takeaway: string, src: string[]): CaseFile => ({ id: `case-${topic}-${n}`, topic, title, setting, steps, takeaway, src: src.map((s) => `jb-${s}`) });

const sources: Source[] = [
  S('limp', 'Evaluating the child with a limp. Am Fam Physician 2023', 2023, 'https://www.aafp.org/pubs/afp/issues/2023/0500/evaluating-child-with-limp.html'),
  S('scfe', 'Slipped capital femoral epiphysis: diagnosis and management. Am Fam Physician 2017', 2017, 'https://www.aafp.org/pubs/afp/issues/2017/0615/p779.html'),
  S('scfe25', 'Slipped capital femoral epiphysis. Am Fam Physician 2025', 2025, 'https://www.aafp.org/pubs/afp/issues/2025/1000/slipped-capital-femoral-epiphysis.html'),
  S('klein', 'Green DW and others. A modification of Klein’s line to improve sensitivity of the AP radiograph in slipped capital femoral epiphysis. J Pediatr Orthop 2009', 2009, 'https://doi.org/10.1097/BPO.0b013e3181aa20cd', 'abstract only'),
  S('perthes', 'Legg-Calvé-Perthes disease. MSD Manual Professional', 2024, 'https://www.msdmanuals.com/professional/pediatrics/bone-disorders-in-children/legg-calv%C3%A9-perthes-disease', 'reference work'),
  S('ibu', 'Kermond S and others. A randomized clinical trial: should the child with transient synovitis of the hip be treated with nonsteroidal anti-inflammatory drugs? Ann Emerg Med 2002', 2002, 'https://doi.org/10.1067/mem.2002.126171', 'abstract only'),
  S('syno', 'Transient synovitis. StatPearls', 2024, 'https://www.statpearls.com/point-of-care/30477', 'review'),
  S('usg', 'Pediatric hip ultrasound. ACEP Sonoguide', 2021, 'https://acep.org/sonoguide/advanced/pediatric-hip', 'teaching page of the specialty society'),
  S('grow', 'O’Keeffe M and others. Defining growing pains: a scoping review. Pediatrics 2022', 2022, 'https://doi.org/10.1542/peds.2021-052578'),
  S('disc', 'Back pain in children and adolescents. Am Fam Physician 2020', 2020, 'https://www.aafp.org/pubs/afp/issues/2020/0701/p19.html'),
  S('apo', 'Apophysitis and osteochondrosis: common causes of pain in growing bones. Am Fam Physician 2019', 2019, 'https://www.aafp.org/pubs/afp/issues/2019/0515/p610'),
  S('euro', 'Gattorno M and others. Classification criteria for autoinflammatory recurrent fevers (Eurofever/PRINTO). Ann Rheum Dis 2019', 2019, 'https://discovery-pp.ucl.ac.uk/10073095/3/Gattorno%20et%20al.%20revised.pdf', 'accepted author manuscript'),
  S('eurogene', 'Eurofever/PRINTO gene and sign sets, reprinted in Cells 2022 (PMC9318468)', 2022, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9318468/table/cells-11-02231-t003', 'table in a review'),
  S('pfapa', 'PFAPA syndrome: review of features, treatment and trials (PMC12378344)', 2025, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12378344', 'review'),
  S('pfster', 'Glucocorticoids in PFAPA: systematic review of 4,564 patients. Rheumatology 2025', 2025, 'https://doi.org/10.1093/rheumatology/keaf036', 'abstract only'),
  S('colch', 'Colchicine tablets (Colcrys type label). US prescribing information, DailyMed', 2024, 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=14d4be16-d355-4baf-b4cd-4d97d4b2dca0'),
  S('fmf24', 'EULAR/PReS recommendations for familial Mediterranean fever: 2024 update', 2024, 'https://salford-repository.worktribe.com/OutputFile/4011721', 'repository copy'),
  S('fmfderm', 'Familial Mediterranean fever. DermNet', 2023, 'https://dermnetnz.org/systemic/familial-mediterranean-fever.html', 'review'),
  S('saa', 'Lachmann HJ and others. Natural history and outcome in systemic AA amyloidosis. N Engl J Med 2007', 2007, 'https://discovery-pp.ucl.ac.uk/8124/1/8124.pdf'),
  S('cana', 'Ilaris (canakinumab). US prescribing information', 2016, 'https://www.accessdata.fda.gov/drugsatfda_docs/Label/2016/BLA125319_858687Lbl.pdf'),
  S('anak', 'Kineret (anakinra). US prescribing information', 2025, 'https://www.accessdata.fda.gov/drugsatfda_docs/label/2025/103950s5197lbl.pdf'),
  S('rilo', 'Arcalyst (rilonacept). US prescribing information', 2026, 'https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/125249Orig1s057lbl.pdf'),
  S('genes', 'Hereditary periodic fevers: genes, inheritance and attack length (PMC4489412)', 2015, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4489412', 'review; its PFAPA age row is wrong and not used'),
  S('mkd', 'Hyper-IgD syndrome (mevalonate kinase deficiency). MSD Manual Professional', 2024, 'https://www.msdmanuals.com/professional/pediatrics/hereditary-periodic-fever-syndromes/hyper-igd-syndrome', 'reference work'),
  S('cyclic', 'Cyclic neutropenia. National Organization for Rare Disorders', 2023, 'https://rarediseases.org/rare-diseases/cyclic-neutropenia', 'patient organization review'),
  S('vexas', 'Beck DB and others. Somatic mutations in UBA1 and severe adult-onset autoinflammatory disease. N Engl J Med 2020', 2020, 'https://eprints.whiterose.ac.uk/167344/1/nejmoa2026834.pdf'),
  S('vexpop', 'Estimated prevalence of UBA1 variants and VEXAS in a US health system (PMC10408261)', 2023, 'https://pmc.ncbi.nlm.nih.gov/articles/10408261'),
  S('cno25', 'EULAR/ACR classification criteria for pediatric chronic nonbacterial osteomyelitis', 2025, 'https://assets.contentstack.io/v3/assets/bltee37abb6b278ab2c/blt8894fa678669b86c/pediatric-cno-classification-criteria-article-2025.pdf'),
  S('carra', 'Zhao Y and others. Consensus treatment plans for chronic nonbacterial osteomyelitis refractory to NSAIDs or with active spinal lesions (CARRA). Arthritis Care Res 2018', 2018, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5938153'),
  S('borz', 'Borzutzky A and others. Pediatric chronic nonbacterial osteomyelitis: 70 patients. Pediatrics 2012', 2012, 'https://pubmed.ncbi.nlm.nih.gov/23071213/', 'abstract only'),
  S('jaw', 'Nonbacterial osteitis of the mandible in children: 22 patients (PMC6964064)', 2020, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6964064'),
  S('dres', 'Schnabel A and others. Treatment response and long-term outcomes in children with chronic nonbacterial osteomyelitis. J Rheumatol 2017', 2017, 'https://fis.tu-dresden.de/portal/en/publications/treatment-response-and-longterm-outcomes-in-children-with-chronic-nonbacterial-osteomyelitis(3ba35f3b-8c2b-48c8-a982-ea6db468b55c).html', 'abstract only'),
  S('colo', 'Chronic nonbacterial osteomyelitis in Colorado children: 164 patients (PMC11697481)', 2024, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11697481'),
  S('prag', 'Chronic nonbacterial osteomyelitis in Prague: 37 patients with whole-body imaging (PMC9713994)', 2022, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9713994'),
  S('eurocno', 'Girschick H and others. The multifaceted presentation of chronic recurrent multifocal osteomyelitis: 486 cases, Eurofever registry. Rheumatology 2018', 2018, 'https://epub.ub.uni-muenchen.de/64532', 'abstract only'),
  S('wurz', 'Chronic nonbacterial osteomyelitis, one-year follow-up with whole-body MRI: 37 children. Pediatr Rheumatol 2025', 2025, 'https://link.springer.com/article/10.1186/s12969-025-01106-2'),
  S('choir', 'Psoriasis in the CHOIR registry of chronic nonbacterial osteomyelitis. J Rheumatol 2023', 2023, 'https://www.jrheum.org/content/jrheum/50/10/1333.full.pdf'),
  S('jones', 'Diagnosing acute rheumatic fever: 2015 revised Jones criteria. Centers for Disease Control and Prevention', 2025, 'https://cdc.gov/group-a-strep/hcp/clinical-guidance/diagnosing-acute-rheumatic-fever.html', 'official summary; it prints 38.5 °C for both risk groups'),
  S('jonesfev', 'Jones criteria 2015 by risk group, and echocardiographic signs of carditis (review, PMC5911656)', 2017, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5911656', 'review that reprints the thresholds'),
  S('arfmsd', 'Rheumatic fever. MSD Manual Professional', 2025, 'https://www.msdmanuals.com/professional/pediatrics/miscellaneous-bacterial-infections-in-infants-and-children/rheumatic-fever', 'reference work'),
  S('aha09', 'AHA guidelines on prevention of rheumatic fever and treatment of streptococcal pharyngitis, 2009, practice summary. Am Fam Physician 2010', 2010, 'https://www.aafp.org/pubs/afp/issues/2010/0201/p346.html', 'official statement read as this summary'),
  S('nz', 'Aotearoa New Zealand guidelines for acute rheumatic fever: summary for clinicians', 2024, 'https://www.tewhatuora.govt.nz/assets/Publications/Rheumatic-fever/Aotearoa-New-Zealand-Guidelines-for-the-Prevention-Diagnosis-and-Management-of-Acute-Rheumatic-Fever-Summary-guide-for-clinicians.docx'),
  S('who', 'WHO guideline on the prevention and diagnosis of rheumatic fever and rheumatic heart disease', 2024, 'https://guidelinecentral.com/guideline/4040200', 'summary via Guideline Central'),
  S('goal', 'Beaton A and others. Secondary antibiotic prophylaxis for latent rheumatic heart disease (GOAL). N Engl J Med 2022', 2022, 'https://pubmed.ncbi.nlm.nih.gov/34767321/', 'abstract only'),
  S('adh', 'de Dassel JL and others. Adherence to secondary prophylaxis and recurrence of rheumatic fever, Northern Territory (PMC6405600)', 2018, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6405600'),
  S('oral', 'Oral penicillin, not injectable, advised for people with high-risk rheumatic heart disease. American Heart Association', 2022, 'https://newsroom.heart.org/news/oral-penicillin-not-injectable-advised-for-people-with-high-risk-rheumatic-heart-disease', 'news release on the scientific advisory'),
  S('short', 'Health update: penicillin G benzathine shortage continues through the 4th quarter of 2027. San Francisco Department of Public Health', 2026, 'https://www.sf.gov/news-health-update-penicillin-g-benzathine-bicillin-l-a-shortage-continues-through-4th-quarter-of-2027'),
  S('chorea', 'Sydenham chorea. StatPearls', 2024, 'https://www.statpearls.com/point-of-care/29792', 'review'),
  S('psra', 'Poststreptococcal illness: recognition and management. Am Fam Physician 2018', 2018, 'https://www.aafp.org/pubs/afp/issues/2018/0415/p517.html'),
  S('aso', 'Evaluation of poststreptococcal illness. Am Fam Physician 2005', 2005, 'https://www.aafp.org/pubs/afp/issues/2005/0515/p1949.html'),
  S('dnase', 'Anti-DNase B: when it rises and falls. Testing.com', 2021, 'https://www.testing.com/tests/anti-dnase-b', 'laboratory reference page'),
  S('child23', 'Tofts LJ and others. Pediatric joint hypermobility: a diagnostic framework and narrative review. Orphanet J Rare Dis 2023', 2023, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10157984/'),
  S('heds17', '2017 criteria for hypermobile Ehlers-Danlos syndrome, table (PMC6134354)', 2018, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6134354/table/table2-1753495X18754577', 'table in a review'),
  S('heds26', 'New global diagnostic criteria. The Ehlers-Danlos Society', 2026, 'https://www.ehlers-danlos.com/new-global-diagnostic-criteria-2026/', 'society page'),
  S('heds26b', 'Ehlers-Danlos changes walked back. The Medical Republic, December 2026', 2026, 'https://www.medicalrepublic.com.au/ehlers-danlos-changes-walked-back-ish/132068', 'news report'),
  S('alspac', 'Clinch J and others. Epidemiology of generalized joint laxity in fourteen-year-old children from the UK. Arthritis Rheum 2011', 2011, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3164233'),
  S('marfan', 'Systemic score for Marfan syndrome. MSD Manual Professional', 2024, 'https://www.msdmanuals.com/professional/multimedia/table/systemic-score-for-marfan-syndrome', 'reference table'),
  S('veds', 'Pepin MG and others. Survival is affected by mutation type and molecular mechanism in vascular Ehlers-Danlos syndrome. Genet Med 2014', 2014, 'https://www.nature.com/gim/journal/v16/n12/full/gim201472a.html'),
  S('pacey', 'Pacey V and others. Exercise in children with joint hypermobility syndrome and knee pain: randomised trial. Pediatr Rheumatol 2013', 2013, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3751568'),
  S('sherry15', 'Sherry DD and others. The treatment of juvenile fibromyalgia with an intensive physical and psychosocial program. J Pediatr 2015', 2015, 'https://pubmed.ncbi.nlm.nih.gov/26209526/', 'abstract only'),
  S('sherry99', 'Sherry DD and others. Short- and long-term outcomes of children with complex regional pain syndrome type I treated with exercise therapy. Clin J Pain 1999', 1999, 'https://pubmed.ncbi.nlm.nih.gov/10524475/', 'abstract only'),
  S('crps', 'Weissmann R, Uziel Y. Pediatric complex regional pain syndrome: a review. Pediatr Rheumatol 2016', 2016, 'https://ped-rheum.biomedcentral.com/track/pdf/10.1186/s12969-016-0090-8'),
];

/* ───────── 1. limping-child ───────── */
const limp: Topic = {
  id: 'limping-child', name: 'The child who limps', short: 'Limp', pillar: 'child', hue: 142, icon: 'Footprints',
  oneLiner: 'Watch the walk, ask the age, turn the hip inward: three steps that find the dangerous limp.',
  bigIdeas: [
    'Age does half the work. Toddlers break shins, school-age children get synovitis and Perthes, teenagers slip a hip.',
    'Most limps without an injury are transient synovitis. Your job is to find the few that are infection, slip or leukemia.',
    'Knee pain with a normal knee is a hip problem until the hip turns freely.',
    'Loss of inward rotation is the most useful sign at the bedside.',
    'Night pain that wakes the child, low blood counts and bone pain worse than the swelling point to marrow.',
    'Growing pains is a diagnosis with rules: both legs, evening, well child, normal examination, no limp.',
  ],
  tools: ['gait-lab', 'limp-by-age', 'hip-film', 'growing-or-not'],
  facts: [
    F('The words', '- Antalgic gait: a short step on the painful leg.\n- Trendelenburg gait: the pelvis drops on the other side because the hip abductors of the standing leg are weak.\n- Stance: the part of a step with the foot on the ground. Swing: the foot is in the air.\n- SCFE: the thigh bone slips at its upper growth plate; the head stays in the socket.\n- Perthes disease: the head of the femur loses its blood supply, collapses and regrows.\n- Toddler fracture: a spiral crack of the shin without much force.\n- Apophysitis: a sore growth plate where a tendon pulls.', ['limp', 'scfe', 'perthes', 'apo']),
    F('Look at the walk first', 'Shoes off, bare legs, ten steps each way, then a run.\n- Short time on one leg: pain in that leg, from the toe to the spine\n- Trunk leans over the standing leg and the pelvis drops: weak or unstable hip (hip dysplasia, SCFE, Perthes)\n- Leg swings out in a half circle: stiff knee or ankle, or a longer leg\n- Foot slaps, knee lifts high: weak ankle lift\n- Toe walking on one side: heel pain, short Achilles, cerebral palsy\nA child walks like an adult by about 7 years. Younger children take short, wide steps.', ['limp']),
    F('Causes by age', '- Under 3: toddler fracture, foot or cast problems, missed hip dysplasia, cerebral palsy, reaction to a shot in the thigh, inflicted injury\n- 3 to 10: transient synovitis, Perthes, leukemia, myositis, joined foot bones (tarsal coalition)\n- 11 to 19: SCFE, Osgood-Schlatter, overuse, osteochondritis, bone tumor\n- Any age: septic joint, osteomyelitis, juvenile arthritis, Lyme arthritis, a splinter in the sole', ['limp']),
    F('Red flags: today', '- Fever, looks ill, or will not put weight on the leg: [[hot-joint]]\n- Pain at night that wakes the child, weight loss, pallor, bruises\n- A teenager with groin, thigh or knee pain and a foot that points outward\n- A story that changes, or that does not fit the injury or the age: examine the whole skin, get help the same day and report it. You need a reasonable suspicion, not proof.\n- New bladder trouble, weakness or back pain with fever', ['limp', 'scfe', 'disc']),
    F('The hip in one minute', 'Child prone, knees bent to 90 degrees. Let both feet fall outward: this turns the hips inward. Less turn on one side is the most sensitive sign of trouble inside the hip (synovitis, infection, Perthes, SCFE). Then bend the hip: if the thigh swings outward by itself, think SCFE (Drehmann sign). Limited spreading suggests dysplasia. Uneven knee heights with the knees bent mean a short leg (Galeazzi sign). Press each bone from toe to pelvis, then the spine.', ['limp', 'scfe25']),
    F('Transient synovitis', 'The cause of 80 to 85 of 100 limps without injury. Age 3 to 10, boys twice as often, often after a cold. The child is well, has little or no fever and lets you move the hip through a good range. Ibuprofen 10 mg/kg three times a day shortened pain from 4.5 to 2 days in a small trial. Three in four are free of pain within 1 to 2 weeks. See the child again in a day or two; a limp past two weeks needs a film.', ['limp', 'syno', 'ibu']),
    F('Ultrasound sees fluid, not its cause', 'Fluid counts when the front space of the hip measures over 5 mm, or 2 mm more than the other side. It cannot tell pus from a harmless effusion. A scan in the first 24 hours or in an infant can miss it. Fever, no weight on the leg, ESR over 40, white count over 12,000 and CRP over 2 mg/dL (20 mg/L) each raise the chance of infection. Aspirate when they add up.', ['usg', 'limp']),
    F('SCFE', 'About 11 per 100,000 children. Mean age 12 in girls and 13.5 in boys; high body weight is the main risk. Pain sits in the hip, groin, thigh or only the knee.\n- Stable: can walk, with or without crutches. Unstable: cannot, even with crutches; the head dies in 20 to 50 of 100.\n- Film: pelvis from the front and frog-leg side view of both hips\n- Then no more steps: wheelchair, same-day orthopedics, one screw across the plate\n- Both sides in 18 to 50 of 100, the second often within 18 months\n- Under 8, over 15, thin or short: test thyroid, pituitary and kidney', ['scfe', 'scfe25']),
    F('Klein line', 'On the front view, draw a line along the top edge of the femoral neck. It should cut through part of the head. If it misses, the head has slipped. The classic reading found only 40 of 100 slips. Measure how much head lies outside the line on each side: a difference of 2 mm or more found 79 of 100. Mild slips show best on the frog-leg view. Grade by slip: under one third of the neck width mild, one third to one half moderate, more severe.', ['klein', 'scfe']),
    F('Perthes disease', 'Age 5 to 10 (some texts 4 to 8), mostly boys, one side at a time. A limp with little pain, worse after play, loss of inward turn and spreading, thin thigh. The first film can be normal; MRI shows it. The head goes dense, breaks up, then regrows over 2 to 3 years. Under 8 years at onset and a tall outer pillar of the head (over half its height) promise a round head. Keep motion, limit impact, orthopedic follow-up; older children may need surgery.', ['perthes', 'apo'], { varies: true }),
    F('Bones and discs', '- Toddler fracture: twist while running, refuses to stand, tender shin, film often normal. Under 5 with no sore spot and no fever: film both lower legs, then the thighs. New bone may take 2 to 3 weeks to show; repeat the film.\n- Osteomyelitis: fever, one sore bone end, high CRP. Blood culture and MRI.\n- Discitis: mostly under 5, refuses to sit, walk or bend; films lag 2 to 3 weeks, MRI shows it.', ['limp', 'disc']),
    F('Leukemia can look like arthritis', 'About 15 of 100 children with leukemia first come with a limp, and 15 to 30 of 100 have joint pain or swelling early. Clues: pain at night, pain far worse than the swelling, a white count or platelets that are low or low normal while the ESR is high. Arthritis raises platelets; leukemia does not. Blasts may be absent. Look at a smear and talk to oncology before any steroid: steroid can hide the diagnosis. See [[jia-types]].', ['limp']),
    F('Growing pains and sore growth plates', 'A review of 145 papers found no agreed definition: half said legs, 48% evening or night, 42% repeated, 31% both sides, and 93% never mentioned growth. Use it only when all of this is true: both legs, between joints, evening or night, gone by morning, no limp, normal examination. Anything else needs a reason.\nSore growth plates point with one finger: shin bump below the kneecap (Osgood-Schlatter), heel at 8 to 12 years (Sever), lower kneecap at 10 to 12 (Larsen-Johansson), outer elbow under 10 (Panner), midfoot under 10 (Köhler).', ['grow', 'apo']),
  ],
  traps: [
    'Filming the knee of a limping 13-year-old twice and never the hip.',
    'Ordering only the front view: a mild slip shows on the frog-leg view.',
    'Letting a child with a fresh slip walk to the X-ray room. A stable slip can become unstable.',
    'Calling pain on one side "growing pains".',
    'Starting prednisone for "arthritis" in a pale child before someone has looked at the blood smear.',
    'Trusting an ultrasound to say that hip fluid is harmless.',
  ],
};
const limpQ: Question[] = [
  Q('limping-child', 1, 'A 13-year-old boy with obesity has had left knee pain for 5 weeks. The knee looks and feels normal. When you bend his hip, the thigh swings outward. What do you order?', ['MRI of the left knee with a cartilage sequence', 'Front and frog-leg films of both hips', 'Knee films with a sunrise view', 'Six weeks of quadriceps therapy'], 1, 'Knee pain with a normal knee and a thigh that turns outward on flexion is a slipped epiphysis until films say no; both hips are filmed because up to half are on both sides. Knee films and knee MRI study the wrong joint. Therapy lets him walk on an unstable growth plate.', ['scfe', 'scfe25']),
  Q('limping-child', 2, 'A 5-year-old girl limps the week after a cold. Temperature 37.3 °C (99.1 °F), she walks with a limp, the hip turns inward a little less than the other side, CRP 4 mg/L. Ultrasound: 6 mm of fluid. Next step?', ['Joint aspiration in the operating room', 'Intravenous ceftriaxone for 48 hours', 'Ibuprofen and a check in 1 to 2 days', 'Bone marrow examination'], 2, 'She is well, walks, has no fever and a low CRP: transient synovitis, which clears in 1 to 2 weeks and faster with ibuprofen. Fluid on ultrasound is expected and does not prove infection, so aspiration and antibiotics need more evidence than this. Nothing suggests marrow disease.', ['syno', 'ibu', 'usg']),
  Q('limping-child', 3, 'A 20-month-old will not stand since tripping on a rug yesterday. He is happy when carried and has no fever. Twisting the shin makes him cry. Films of both lower legs are normal. Best explanation?', ['A toddler fracture that films do not show yet', 'Transient synovitis', 'Early Perthes disease of the hip with a normal first film', 'Septic arthritis of the knee'], 0, 'A twist, refusal to stand and a tender shin in a toddler is a toddler fracture even with a normal film; new bone appears in 2 to 3 weeks. Synovitis and Perthes hurt in the hip and come later. A septic knee would be hot, swollen and come with fever or misery.', ['limp']),
  Q('limping-child', 4, 'A 6-year-old has had leg pain for a month that wakes him, and a swollen ankle. Hemoglobin 9.8 g/dL, white cells 3.9, platelets 158, ESR 74. What comes before any steroid?', ['ANA and rheumatoid factor', 'A bone density scan of the spine and hips', 'HLA-B27 testing', 'A blood smear and a call to oncology'], 3, 'Night pain with a high ESR while white cells and platelets sit low is the pattern of leukemia; steroid could hide it. ANA sorts arthritis that is already established and is positive in many healthy children. HLA-B27 and bone density do not answer the urgent question.', ['limp']),
  Q('limping-child', 5, 'Which finding rules out the label "growing pains"?', ['Pain in both calves', 'A limp the next morning', 'Pain on three evenings a week', 'Relief from rubbing the legs'], 1, 'Growing pains leave no trace by day: a limp or any abnormal finding means another cause. Pain in both legs, repeated evenings and relief from rubbing all fit the usual picture, although no single definition is agreed.', ['grow']),
  Q('limping-child', 6, 'On the front film of a 12-year-old, Klein’s line touches the head on both sides, but 2.5 mm less head lies outside the line on the right. She has groin pain on the right. What does this mean?', ['Normal, because the line touches both heads and that is the rule', 'Perthes disease of the left hip', 'A probable slip on the right; look at the frog-leg view', 'Hip dysplasia on both sides'], 2, 'The classic reading misses about 60 of 100 slips. A difference of 2 mm or more between the sides raises detection to about 79 of 100, and the frog-leg view settles it. Perthes shows a dense or flat head, and dysplasia a shallow socket.', ['klein']),
  Q('limping-child', 7, 'A 7-year-old boy has limped for two months with mild thigh pain after soccer. Inward rotation of the left hip is half of the right. The film is normal. What next?', ['Reassure and release', 'MRI of the hips', 'Repeat CRP each week', 'Cast the left leg'], 1, 'Two months of limp with lost rotation at age 7 suggests Perthes disease, in which the first film can be normal; MRI shows the head without blood supply. Reassurance fits neither the length nor the sign. CRP does not rise in Perthes, and a cast treats a fracture he does not have.', ['perthes', 'limp']),
];
const limpC = C('limping-child', [
  ['Antalgic gait', 'Short stance on the painful leg: the child hurries off it'],
  ['Trendelenburg gait', 'The pelvis drops on the swinging side because the abductors of the standing hip are weak'],
  ['Most common cause of a limp without injury', 'Transient synovitis: 80 to 85 of 100'],
  ['SCFE: two films', 'Pelvis from the front and frog-leg side view, both hips'],
  ['Unstable SCFE', 'Cannot walk even with crutches. The head dies in 20 to 50 of 100'],
  ['Klein line, improved reading', 'A side difference of 2 mm or more finds 79 of 100 slips; the classic reading 40 of 100'],
  ['Perthes disease: age and time', 'Mostly boys of 5 to 10; the head heals over 2 to 3 years'],
  ['Hip fluid on ultrasound', 'Over 5 mm, or 2 mm more than the other side. It does not name the fluid'],
  ['Blood clues to leukemia in a limping child', 'Low or low-normal platelets and white cells with a high ESR, and night pain'],
  ['SCFE: when to test hormones and kidney', 'Under 8, over 15, underweight or short'],
]);
const limpK: CaseFile[] = [
  K('limping-child', 1, 'The knee that was fine', 'Urgent care, Lake Worth. Marcus, 12, 78 kg (172 lb), third visit for right knee pain in six weeks.', [
    step('Two knee films were normal. He limps in. What do you do first?', [['Temperature', '36.9 °C (98.4 °F)'], ['Knee', 'no swelling, full motion'], ['Foot while standing', 'points outward', 'high']], [
      ['-Third knee film', 'The same test for the third time. The knee is normal.'],
      ['+Lay him down and turn both hips inward', 'Right. Hip disease often speaks through the knee.'],
      ['-Knee brace and a school note', 'This is how six weeks were lost.'],
      ['-Uric acid and ESR, then wait for the results', 'Nothing here suggests gout or infection.'],
    ]),
    step('The right hip turns inward 0 degrees, the left 35. On bending, the right thigh swings outward. Now?', [['Right inward turn', '0 degrees', 'low'], ['Can he walk?', 'yes, with a limp']], [
      ['-Have him walk to X-ray, then back', 'Each step loads the loose plate.'],
      ['-MRI in two weeks; until then he may walk to class and back', 'Two weeks of walking on a slip.'],
      ['-Hip stretches with the coach', 'Forced motion can move the head further.'],
      ['+Wheelchair, then front and frog-leg films of both hips', 'Right. No more weight until the films are read.'],
    ]),
    step('The frog-leg view shows the head displaced by a quarter of the neck width. What is this, and who do you call?', [['Slip', 'under 1/3: mild', 'high'], ['Left hip', 'normal today']], [
      ['+Mild, stable SCFE: orthopedics today', 'Right. One screw across the plate is the standard.'],
      ['-Mild slip: clinic visit next month, sports stopped until then', 'Mild means little displacement, not little urgency.'],
      ['-Perthes disease: physical therapy', 'Perthes changes the shape of the head, not its place.'],
      ['-A growth variant', 'The head never sits behind the neck normally.'],
    ]),
    step('He has one screw and walks with crutches. His mother asks about the other side.', [['Age', '12'], ['Height', '50th percentile'], ['Weight', 'above the 97th', 'high']], [
      ['-"It cannot happen twice"', 'It does in 18 to 50 of 100.'],
      ['-"We check his hormones and his kidneys first, for everyone"', 'That is for children under 8, over 15, thin or short.'],
      ['+"Any new groin, thigh or knee pain: film that week"', 'Right. The second slip often comes within 18 months.'],
      ['-"Only if he falls"', 'Slips usually come without a fall.'],
    ]),
    step('Fourteen months later he texts his mother from school: left knee pain for 3 days.', [['Right hip', 'healed, screw in place']], [
      ['-Ice and ibuprofen, see how the week goes', 'You know this sentence from the first time.'],
      ['+Off the leg, hip films today', 'Right. Found in three days instead of six weeks.'],
      ['-Left knee film', 'Same trap, other side.'],
      ['-Physical therapy for muscle imbalance after surgery', 'Plausible, and dangerous before a film.'],
    ]),
  ], 'A limping teenager with knee pain gets a hip examination first. A slip is a same-day problem however mild it looks, and the other hip stays at risk for about 18 months.', ['scfe', 'scfe25', 'limp']),
  K('limping-child', 2, 'Three weeks of "synovitis"', 'Pediatric clinic, West Palm Beach. Lucía, 4, seen twice for a limp that was called transient synovitis.', [
    step('Her father says she cries at night and asks to be carried. What bothers you most?', [['Limp', '3 weeks', 'high'], ['Temperature', '37.6 °C (99.7 °F)'], ['Sleep', 'wakes with leg pain', 'high']], [
      ['-The low-grade temperature', 'Common and vague.'],
      ['+Night pain and the length', 'Right. Synovitis settles in 1 to 2 weeks and lets children sleep.'],
      ['-Being carried, a habit at this age', 'It is a sign when it is new.'],
      ['-Nothing: give it another two weeks', 'The time for synovitis is over.'],
    ]),
    step('On examination the left hip moves well. She screams when you press the right thigh bone and the spine. She has five bruises on the back.', [['Skin', 'pale, bruises on the back', 'high'], ['Spleen', 'tip felt', 'high']], [
      ['-Ultrasound of the left hip', 'The pain is in several bones, not in a joint.'],
      ['-Report the bruises and stop the work-up there', 'Keep injury in mind, but pale skin and a spleen ask for blood first.'],
      ['+Blood count with smear, ESR, LDH, uric acid', 'Right. Marrow disease explains all of it.'],
      ['-ANA and an eye visit', 'That belongs to proven arthritis.'],
    ]),
    step('Results. What do they mean together?', [['Hemoglobin', '8.1 g/dL', 'low'], ['White cells', '4.2, no blasts reported'], ['Platelets', '92', 'low'], ['ESR', '88 mm/h', 'high']], [
      ['-No blasts, so no leukemia', 'The blood can be free of blasts while the marrow is full.'],
      ['-Chronic arthritis with the anemia of long inflammation, nothing else', 'Arthritis raises platelets.'],
      ['-A virus: repeat in a month', 'Two low cell lines with bone pain cannot wait a month.'],
      ['+Two cell lines are failing: marrow until shown otherwise', 'Right. An inflamed child should have high platelets.'],
    ]),
    step('A colleague offers prednisone "to help her sleep" while you arrange the transfer. Your answer?', [], [
      ['+No steroid. Oncology today', 'Right. Even a short course can blur the marrow and delay the diagnosis.'],
      ['-Yes, but only one dose tonight, and tell the next team', 'One dose can already matter.'],
      ['-Yes, with an antibiotic', 'This adds a second wrong treatment.'],
      ['-No steroid. Send her home and call next week', 'Platelets of 92 and falling do not go home for a week.'],
    ]),
    step('The marrow shows acute lymphoblastic leukemia. Two years later she is in first grade and off treatment. What did the clinic change?', [], [
      ['-Every limp now gets a marrow test', 'This would hurt many to find few.'],
      ['-No limp is ever called synovitis again, whatever the age or story', 'It is still four in five of them.'],
      ['+A limp past two weeks, or any night pain, gets blood and a film', 'Right. A simple rule that catches the few.'],
      ['-They measure uric acid in each child with a cold', 'Of no use.'],
    ]),
  ], 'Transient synovitis has an end date. Night pain, pain in several bones and platelets that are low with a high ESR mean marrow: smear, oncology, no steroid.', ['limp', 'syno']),
];

/* ───────── 2. periodic-fevers ───────── */
const fev: Topic = {
  id: 'periodic-fevers', name: 'Fevers that come back', short: 'Fevers', pillar: 'child', hue: 12, icon: 'Thermometer',
  oneLiner: 'Measure how long each fever lasts and how long the gap is: the calendar names the disease.',
  bigIdeas: [
    'Autoinflammatory means the alarm system fires by itself. There are no autoantibodies to find.',
    'Three numbers sort the syndromes: length of the attack, length of the gap, age at the first one.',
    'A child who is well and growing between clockwork fevers usually has PFAPA.',
    'FMF attacks last 1 to 3 days. Daily colchicine stops them and, more important, prevents kidney amyloid.',
    'CRP or SAA must be high in the attack. Check again when the child is well: it should be normal.',
    'Infections at different sites, poor growth or low white cells mean another path: immune deficiency or cyclic neutropenia.',
  ],
  tools: ['fever-calendar', 'inflammasome', 'fmf-year', 'amyloid-risk'],
  facts: [
    F('The words', '- Autoinflammatory: innate immune cells switch on without an infection or an autoantibody. Autoimmune: T cells and B cells attack a known target.\n- Inflammasome: a protein machine in the cell that cuts IL-1 into its active form.\n- PFAPA: periodic fever, aphthous stomatitis (mouth ulcers), pharyngitis, adenitis (neck nodes).\n- FMF: familial Mediterranean fever, gene MEFV, protein pyrin.\n- TRAPS: TNF receptor disease, gene TNFRSF1A.\n- MKD or HIDS: mevalonate kinase deficiency, gene MVK.\n- CAPS: cryopyrin disease, gene NLRP3.\n- SAA: serum amyloid A, a liver protein that can settle as AA amyloid.', ['euro', 'genes']),
    F('How the alarm gets stuck', 'Pyrin and NLRP3 are sensors. When one is triggered, it builds an inflammasome, which turns on caspase-1. Caspase-1 cuts IL-1 beta into its active form. IL-1 makes fever, calls neutrophils and tells the liver to make CRP and SAA. In FMF the brake on pyrin is loose. In CAPS NLRP3 is on without a trigger. In MKD a blocked step in cholesterol making frees pyrin. That is why blocking IL-1 works in all of them.', ['genes', 'cana']),
    F('The calendar', '- PFAPA: 3 to 7 days, every 3 to 6 weeks, like a clock; about 90% start before age 5\n- FMF: 1 to 3 days, irregular; two thirds start before 5, 90% before 20\n- TRAPS: 1 to 3 weeks\n- MKD: 4 to 6 days, from the first year of life, after vaccines or small injuries\n- CAPS, mild form: under 24 hours after cold; severe form: every day from birth\n- Cyclic neutropenia: every 21 days\nAsk for a diary with temperature, signs and photos for three months.', ['pfapa', 'fmfderm', 'genes', 'mkd', 'cyclic']),
    F('The signs', '- PFAPA: sore throat in over 90%, neck nodes up to 75%, mouth ulcers about 50%. No rash, no chest pain, no diarrhea, no arthritis.\n- FMF: belly pain in about 95%, one-sided chest pain in 33 to 50%, one big joint, a hot red patch over the ankle or foot.\n- TRAPS: moving muscle pain under a moving rash, swelling around the eyes, affected relatives.\n- MKD: belly pain, diarrhea, painful nodes, spots, mouth ulcers.\n- CAPS: hives that do not itch much, red eyes, hearing loss, chronic headache from sterile meningitis.', ['pfapa', 'fmfderm', 'euro']),
    F('The 2019 clinical rule', 'For studies, but useful. First: high CRP or SAA in attacks, at least 6 months of them, other causes considered.\n- PFAPA 7 of 8: sore throat, 3 to 6 days, neck nodes, regular; and NO diarrhea, chest pain, rash or arthritis (sensitivity 97%, specificity 93%)\n- FMF 6 of 9: Eastern Mediterranean origin, 1 to 3 days, chest pain, belly pain, arthritis; and NO mouth ulcers, hives, spotted rash or painful nodes (91%, 92%)\n- MKD 3 of 6 (91%, 82%), CAPS 2 of 5 (80%, 91%), TRAPS 5 points or more (87%, 92%)\nA confirming gene plus one typical sign is enough for the inherited ones.', ['euro', 'eurogene']),
    F('PFAPA: treat the attack', 'One dose of prednisone or prednisolone 1 to 2 mg/kg by mouth at the first sign (North American plan: 1 mg/kg, maximum 60 mg). Fever is gone within hours in 85 to 95 of 100. The price: attacks come closer together in 25 to 50 of 100 (almost 35 of 100 in a review of 4,564 patients). Tonsillectomy ended attacks in 100 vs 50 of 100 children in one trial and 63 vs 5 of 100 in another. Most children outgrow it. Antibiotics do nothing.', ['pfapa', 'pfster'], { updated: 'Updated 2025' }),
    F('FMF: colchicine every day, for life', 'US label, in steps of 0.3 mg a day:\n- 4 to 6 years: 0.3 to 1.8 mg a day\n- 6 to 12 years: 0.9 to 1.8 mg\n- over 12 and adults: 1.2 to 2.4 mg\nEuropean 2024 start dose: up to 0.5 mg a day under 5 years, 0.5 to 1 mg at 5 to 10, 1 to 1.5 mg above 10. Maximum 2 mg in children, 3 mg in adults. Nearly complete remission in about 75 of 100, and better in 90 to 95. Loose stools are the usual limit: split the dose. Continue in pregnancy.', ['colch', 'fmf24', 'fmfderm'], { updated: 'Updated 2024', varies: true }),
    F('Colchicine: the danger', 'A small margin separates dose and harm. Clarithromycin, azole antifungals, some HIV drugs and cyclosporine raise its level.\n- With a strong CYP3A4 or P-gp blocker: at most 0.6 mg a day; with a moderate one 1.2 mg\n- With such a drug and kidney or liver disease: never\n- Severe kidney disease: start at 0.3 mg a day\nAsk about every new antibiotic. Keep tablets locked away from children. After any extra dose call poison control and go to hospital at once, even if the child looks well.', ['colch']),
    F('FMF: is it enough?', 'See the child every 6 months: attacks, growth, CRP and SAA on a well day, urine protein, blood count, liver tests, CK. During an attack keep the same dose and add an NSAID; no steroid. Ask about missed doses first, kindly. True resistance: one attack or more a month over 3 months, or raised markers between attacks, on the highest dose the child tolerates. Then add an IL-1 blocker and keep the colchicine.', ['fmf24'], { updated: 'Updated 2024' }),
    F('IL-1 blockers', '- Canakinumab, for FMF, TRAPS and MKD: 2 mg/kg every 4 weeks up to 40 kg, 150 mg above; may be doubled. At week 16, free of attacks: FMF 61 vs 6 of 100 on placebo, TRAPS 45 vs 8, MKD 35 vs 6. For CAPS from age 4: every 8 weeks.\n- Anakinra, daily, for severe CAPS: start 1 to 2 mg/kg, maximum 8 mg/kg a day; every second day if kidney clearance is under 30 mL/min.\n- Rilonacept for CAPS from age 12: 4.4 mg/kg (maximum 320 mg), then half that each week.\nScreen for tuberculosis, watch neutrophils, no live vaccines: [[before-you-suppress]].', ['cana', 'anak', 'rilo']),
    F('Amyloid: the silent cost', 'Years of high SAA lay down amyloid in the kidney. In 374 patients the median time of inflammation before the diagnosis was 17 years. The first sign is protein in the urine. Risk of death followed the SAA level: with SAA 155 mg/L or more about 18 times that with SAA under 4. With a median under 10, deposits shrank in 60 of 100. So the target is a normal SAA on well days, not just fewer attacks.', ['saa']),
    F('What else it could be', '- Ordinary infections: one cold after another in daycare, each different, no rhythm, normal growth\n- Cyclic neutropenia: every 21 days with mouth ulcers; neutrophils very low for 3 to 6 days. Count 2 to 3 times a week for 6 weeks. Gene ELANE, treatment G-CSF.\n- Immune deficiency: serious or unusual infections, poor growth, no regular gap\n- Crohn disease, lymphoma, [[still-disease]], and PAN with stroke (DADA2): [[polyarteritis]]\nFever in the first weeks of life, hearing loss, or a sick child between attacks needs genetics early.', ['cyclic', 'pfapa']),
    F('Adults: VEXAS', 'A mutation acquired in blood stem cells of older men (UBA1, on the X chromosome). First series, 25 men, median start at 64: macrocytic anemia 96%, fever 92%, skin 88%, lung 72%, sore ears or nose 64%, clots 44%; 10 had died. Steroid helps, usual drugs do not. In one US health system 1 in 4,269 men over 50 carried it. Think of it in a man with "relapsing polychondritis" and large red cells; send the UBA1 test and call hematology.', ['vexas', 'vexpop']),
  ],
  traps: [
    'A tenth course of antibiotics for a sore throat with a negative culture that returns every four weeks.',
    'Stopping colchicine because the attacks stopped. The drug is why they stopped, and amyloid does not hurt.',
    'Clarithromycin for a cough in a child on colchicine.',
    'Ordering a gene panel before keeping a diary. The calendar decides which gene matters.',
    'Ruling out MKD because the IgD is normal: it is normal in up to 1 in 5.',
    'Taking out a healthy appendix in a child whose third "appendicitis" settled by itself in two days.',
  ],
};
const fevQ: Question[] = [
  Q('periodic-fevers', 1, 'A 3-year-old has had 40 °C fevers for 4 days every 4 weeks for a year, with sore throat, neck nodes and mouth ulcers. Cultures are negative. He grows well and is fine in between. Neutrophils are normal in and between attacks. What is the most likely diagnosis?', ['Cyclic neutropenia', 'Familial Mediterranean fever', 'PFAPA', 'TRAPS'], 2, 'Clockwork fevers of 3 to 7 days with throat, nodes and ulcers in a thriving child under 5 are PFAPA. Cyclic neutropenia comes every 21 days and the count falls. FMF attacks last 1 to 3 days with belly or chest pain and no ulcers, and TRAPS attacks last a week or more.', ['pfapa', 'euro']),
  Q('periodic-fevers', 2, 'The same boy gets one dose of prednisolone 1 mg/kg at the start of the next fever. What should you tell his parents?', ['The fever should fall within hours, but attacks may come closer', 'The dose prevents the next three attacks, so give it each month', 'He must take it daily for two weeks', 'A response proves that he had a strep infection'], 0, 'Fever settles within hours in 85 to 95 of 100, and the gap shortens in 25 to 50 of 100. It treats one attack and prevents none. A daily course adds harm, and the response fits PFAPA, not strep.', ['pfapa', 'pfster']),
  Q('periodic-fevers', 3, 'A 9-year-old of Armenian family has had six attacks of fever with severe belly pain, each gone by the third day. CRP 140 mg/L in the attack, normal a week later. His appendix came out last year and was normal. Which treatment protects his kidneys?', ['Ibuprofen with each attack', 'Prednisone with each attack', 'Tonsillectomy', 'Daily colchicine'], 3, 'Attacks of 1 to 3 days with serositis fit FMF, and daily colchicine prevents both attacks and AA amyloid. NSAIDs ease pain only. Steroid is not used for FMF attacks. Tonsillectomy helps in PFAPA.', ['fmf24', 'euro']),
  Q('periodic-fevers', 4, 'A 15-year-old with FMF takes colchicine 1.8 mg a day. Urgent care wants to treat a cough. Which antibiotic is the dangerous choice?', ['Amoxicillin-clavulanate', 'Clarithromycin', 'Cephalexin', 'Doxycycline'], 1, 'Clarithromycin is a strong blocker of CYP3A4 and P-gp, so colchicine builds up: with it the label allows at most 0.6 mg a day, and none with kidney or liver disease. The other three do not block this route in a way the label limits.', ['colch']),
  Q('periodic-fevers', 5, 'A woman with FMF has one mild attack a year on colchicine 1.5 mg. On a well day SAA is 62 mg/L (goal under 10). Best reading?', ['Good control: attacks are rare, and that is what counts', 'The laboratory made an error; no repeat needed', 'Silent inflammation: check doses, raise, retest', 'Stop colchicine and start a steroid'], 2, 'Inflammation between attacks counts as poor control because SAA feeds amyloid; the steps are missed doses, a higher dose, then an IL-1 blocker. Rare attacks can hide it. One high value deserves a repeat, not dismissal. Steroid has no place here.', ['fmf24', 'saa']),
  Q('periodic-fevers', 6, 'A 7-month-old has fever for 5 days after each vaccine, with diarrhea, big painful neck nodes and a spotted rash. IgD is normal. What do you think?', ['MKD is possible; test the MVK gene', 'MKD is excluded by the normal IgD level', 'PFAPA, because of the nodes', 'A vaccine allergy'], 0, 'Attacks of 4 to 6 days from the first year, set off by vaccines, with gut signs, nodes and rash point to mevalonate kinase deficiency, and IgD is normal in up to 20%. PFAPA has no rash and no diarrhea. Allergy acts within minutes to hours, not as five days of fever.', ['mkd', 'euro']),
  Q('periodic-fevers', 7, 'A 68-year-old man has fevers, sore red ears, lung shadows and a clot in the leg. Hemoglobin 9.2 g/dL, MCV 108. Three drugs failed; only prednisone helps. Which test?', ['MEFV gene in saliva or blood', 'Anti-CCP', 'IgD level', 'UBA1 gene in blood cells'], 3, 'Older man, chondritis, lung, clots and macrocytic anemia describe VEXAS, an acquired UBA1 mutation. MEFV attacks begin in youth and last days. Anti-CCP and IgD explain none of the blood findings.', ['vexas']),
];
const fevC = C('periodic-fevers', [
  ['Autoinflammatory disease', 'Innate immunity switched on without infection, autoantibody or autoreactive T cells'],
  ['PFAPA', 'Periodic fever with mouth ulcers, sore throat and neck nodes: 3 to 7 days every 3 to 6 weeks'],
  ['FMF attack length', '1 to 3 days, with belly, chest or joint pain'],
  ['TRAPS attack length', '1 to 3 weeks, with moving rash, muscle pain and swelling around the eyes'],
  ['MKD (HIDS): triggers and age', 'Vaccines, infections, small injuries; first year of life'],
  ['CAPS: two signs that matter later', 'Hearing loss and sterile meningitis'],
  ['Cyclic neutropenia: gap and proof', 'Every 21 days; neutrophil counts 2 to 3 times a week for 6 weeks'],
  ['SAA goal in FMF', 'Normal on well days. Under 10 mg/L amyloid shrank in 60 of 100'],
  ['Colchicine resistance in FMF', 'One or more attacks a month over 3 months, or raised markers between attacks, on the maximum tolerated dose'],
  ['First sign of AA amyloid', 'Protein in the urine'],
]);
const fevK: CaseFile[] = [
  K('periodic-fevers', 1, 'Every fourth Monday', 'Pediatric office, Boynton Beach. Amina, 4, fever again. The family lists 11 antibiotic courses in a year.', [
    step('Temperature 39.9 °C (103.8 °F), red throat with white spots, neck nodes. Rapid strep negative. What do you ask for?', [['Height and weight', 'on her usual lines'], ['CRP', '96 mg/L', 'high']], [
      ['-Ceftriaxone today, in case it is strep', 'This would be course number 12.'],
      ['+Dates of every fever in the last year', 'Right. The pattern is the test.'],
      ['-An autoinflammatory gene panel', 'The calendar comes first and may make it needless.'],
      ['-ANA', 'It does not explain fever that comes and goes.'],
    ]),
    step('The mother’s phone shows fevers of 4 days, 27 to 30 days apart, always with sore throat. No rash, no belly or chest pain, no joint trouble. What one test do you add before naming it?', [['Attacks', '12 in 12 months', 'high']], [
      ['-IgE', 'No sign of allergy.'],
      ['-Chest CT', 'Radiation without a question.'],
      ['+Neutrophil counts in and between attacks', 'Right. Cyclic neutropenia also brings fever and ulcers, every 21 days.'],
      ['-Throat swabs of the whole family each month', 'Carriers would only confuse you.'],
    ]),
    step('Neutrophils are normal in the fever and between. CRP is 1 mg/L on a well day. She meets 8 of 8 clinical items. What do you offer?', [['CRP on a well day', '1 mg/L']], [
      ['-Daily prednisolone for three months, then a slow taper', 'Harm every day for one fever a month.'],
      ['-Colchicine at the FMF dose for life', 'That is FMF. She does not have it.'],
      ['-Penicillin every month', 'There is no strep to prevent.'],
      ['+One dose of prednisolone at the first sign of fever', 'Right. 1 mg/kg, maximum 60 mg, works within hours in most.'],
    ]),
    step('It works in 3 hours. By autumn the fevers come every 2 weeks. What now?', [['Gap', '14 days, was 28', 'high']], [
      ['+Explain the known effect; discuss tonsillectomy', 'Right. Closer attacks follow in up to half; surgery ended attacks in most children in two small trials.'],
      ['-Double the dose', 'The dose is not the problem.'],
      ['-The diagnosis was wrong: repeat all tests', 'This is a known price of steroid in PFAPA.'],
      ['-Keep her out of preschool until she is six years old', 'PFAPA is not catching.'],
    ]),
    step('After surgery she has one fever in a year. At age 7 she gets 2 days of fever with belly pain, three times. What do you do?', [], [
      ['-PFAPA is back: one dose of steroid at each fever', 'Short attacks with belly pain are a new pattern.'],
      ['+Start a new diary and ask about origin and relatives', 'Right. The calendar has changed, so the question has changed.'],
      ['-Nothing, she always had fevers', 'An old label can hide a new disease.'],
      ['-Take out the appendix', 'Not for attacks that settle by themselves.'],
    ]),
  ], 'Dates first, then neutrophils, then a name. One steroid dose stops a PFAPA attack but can shorten the gap.', ['pfapa', 'pfster', 'euro']),
  K('periodic-fevers', 2, 'The attacks he no longer mentions', 'Rheumatology clinic, Miami. Yusuf, 16, FMF since age 6, colchicine 1.2 mg a day. He comes alone for the first time.', [
    step('He says "all good". What do you check that he cannot feel?', [['Attacks', '"maybe two this year"'], ['Last visit', '20 months ago', 'high']], [
      ['-Only his weight', 'Needed for dosing, but it misses the danger.'],
      ['-ESR and CRP on the first day of his next attack', 'It will be high and teach you nothing.'],
      ['+SAA or CRP on this well day and urine protein', 'Right. Silent inflammation feeds amyloid.'],
      ['-A new gene test', 'His genes have not changed.'],
    ]),
    step('SAA 84 mg/L, CRP 31 mg/L, urine protein normal. You ask how many doses he missed last week.', [['SAA', '84 mg/L (goal under 10)', 'high'], ['Urine protein', 'normal']], [
      ['-"Do you want kidney failure?"', 'Fear closes the conversation.'],
      ['+"Most people miss some. How many last week?"', 'Right. He says four. Now you can help.'],
      ['-Assume that the drug failed and start canakinumab today', 'Resistance means failure on a dose that is taken.'],
      ['-Ask his mother to answer', 'He is learning to do this himself.'],
    ]),
    step('He stops because of cramps and loose stools. Plan?', [['Dose', '1.2 mg once a day']], [
      ['-Stop colchicine, use ibuprofen in attacks', 'It leaves the kidney open to amyloid.'],
      ['-Double the dose today to reach the target fast', 'His gut would end the plan in a week.'],
      ['-Prednisone daily instead', 'Not a treatment for FMF.'],
      ['+Split the dose, phone alarm, SAA again in 3 months', 'Right. Treat the reason, then measure.'],
    ]),
    step('At 3 months he misses almost none. Dose 2 mg a day, the most he tolerates. SAA 58 mg/L and one attack each month.', [['SAA', '58 mg/L', 'high'], ['Attacks', '3 in 3 months', 'high']], [
      ['+Add an IL-1 blocker and keep the colchicine', 'Right. This is resistance by the 2024 definition.'],
      ['-Replace colchicine by the IL-1 blocker at once', 'Colchicine stays: it is the proven protection.'],
      ['-Raise to 3 mg', 'He does not tolerate more.'],
      ['-Accept it, as attacks are mild', 'SAA of 58 is not mild for his kidneys.'],
    ]),
    step('A year later: SAA 4, no attacks. He starts college in Orlando and gets a dental infection. The dentist reaches for clarithromycin.', [['SAA', '4 mg/L']], [
      ['-Fine for 7 days', 'It can raise colchicine to a toxic level within days.'],
      ['-Take it and stop the injections', 'The injection is not the problem.'],
      ['+He shows his drug card and asks for another antibiotic', 'Right. The best protection travels with him.'],
      ['-Take both, at half the usual dose of each, for one week', 'Guesswork with a narrow-margin drug.'],
    ]),
  ], 'In FMF the quiet years decide the kidneys. Measure SAA on well days, ask about doses without blame, and check every new drug against colchicine.', ['fmf24', 'colch', 'saa']),
];

/* ───────── 3. bone-inflammation ───────── */
const cno: Topic = {
  id: 'bone-inflammation', name: 'Bones that hurt at night: CNO', short: 'CNO', pillar: 'child', hue: 30, icon: 'Bone',
  oneLiner: 'Bone that looks infected, grows nothing and turns up in a second place: chronic nonbacterial osteomyelitis.',
  bigIdeas: [
    'CNO is inflammation of bone without germs. It can sit in one bone or in ten.',
    'The child is mostly well. Blood tests are normal or mildly raised. Plain films are normal in almost half.',
    'Scan the whole body with MRI: silent lesions in other bones make the diagnosis and find the spine.',
    'Biopsy when it could be tumor or infection: one lesion, sick child, low counts, odd site.',
    'The clavicle and the lower jaw are its favorite odd places.',
    'The spine changes the plan: a vertebra can lose height without much pain.',
  ],
  tools: ['bone-map', 'cno-or-tumor', 'cno-ladder'],
  facts: [
    F('The words', '- CNO: chronic nonbacterial osteomyelitis, bone inflammation without infection.\n- CRMO: the same disease with several bones and relapses.\n- SAPHO: adults with synovitis, acne, pustules on palms and soles, thick dense bone (hyperostosis) and osteitis, mostly at the front of the chest.\n- Metaphysis: the growing end of a long bone, beside the growth plate.\n- Lytic: bone eaten away. Sclerotic: bone made dense.\n- Whole-body MRI: one scan from head to toe, no radiation, no contrast needed for the search.', ['carra', 'eurocno', 'cno25']),
    F('What happens in the bone', 'Immune cells make too much IL-1, IL-6 and TNF and too little IL-10. Osteoclasts wake up and thin the bone; later it turns dense and thick. Early biopsy shows neutrophils, later lymphocytes, plasma cells and scar. No germ grows. Rare single-gene forms (Majeed syndrome, DIRA) start in infancy and are severe.', ['carra', 'cno25']),
    F('Who and where', 'Starts at about 10 years on average, more often in girls. In 164 Colorado children: legs 71%, pelvis 36%, spine 18%. In Prague, with whole-body imaging in 37: pelvis 59%, thigh 49%, shin 43%, spine 38%, clavicle 35%, and a median of 7 lesions. At the first look half had one site. The ends of long bones beside the growth plate are typical; skull and hands are not.', ['colo', 'prag', 'eurocno']),
    F('How it feels', 'Deep bone pain for weeks, often at night, worse with sport, that comes and goes. Swelling over the clavicle or shin. Little or no fever. A lump on the collarbone that lasts is CNO more often than people think. In Colorado the median time from first pain to diagnosis was 263 days.', ['colo', 'cno25']),
    F('What travels with it', 'Ask about belly pain, bloody stool, psoriasis, acne, pustules on palms and soles, and back stiffness in the morning. In Prague 22% had inflammatory bowel disease and 22% a skin disease; in the European registry pustules 5%, acne 5%, psoriasis 4%. Relatives often have the same diseases. Link pages: [[gut-eye-joint]], [[psoriatic-arthritis]].', ['prag', 'eurocno']),
    F('Tests', '- Blood count, smear, ESR, CRP, LDH, alkaline phosphatase, uric acid. Normal or mildly raised is the rule.\n- Platelets under 100,000 or a clearly high LDH: not CNO until marrow disease is ruled out.\n- Film of the sore spot first: normal in 46 of 100.\n- Whole-body MRI (fluid-sensitive pictures): marrow edema near growth plates, silent lesions, spine.\n- Bone scan only where MRI is not available: it misses lesions on both sides and adds radiation.', ['colo', 'cno25']),
    F('The 2025 points', 'For studies, in children with 6 weeks of bone pain and a lesion on imaging. 55 of 100 points or more:\n- start at 3 years or older 17\n- clavicle or lower jaw 16, other typical sites 9, only skull or hand 0\n- both sides alike 9, several bones 7, one bone without a whole-body scan 3, one bone after the scan 0\n- bowel disease 9, skin disease 8, axial arthritis 5\n- hemoglobin 10 g/dL or more 8, no fever 8, ESR under 60 8, CRP under 30 mg/L 8\n- biopsy: inflammation with scar 17, scar only 11, inflammation only 9\nSensitivity 82%, specificity 98%.', ['cno25'], { updated: 'New 2025' }),
    F('When to biopsy', 'Biopsy and culture one lesion when any of these holds:\n- a single lesion, or a site outside the usual map\n- fever, weight loss, pain day and night, low hemoglobin or platelets, high LDH\n- a soft-tissue mass, a broken cortex or a lytic hole on imaging\n- no better after a fair trial of treatment\nSeveral typical lesions in a well child with normal blood, above all with the clavicle, can be treated without one. Look-alikes: bacterial osteomyelitis, leukemia, lymphoma, neuroblastoma, Ewing sarcoma, osteosarcoma, Langerhans cell histiocytosis, scurvy, hypophosphatasia.', ['cno25', 'carra'], { varies: true }),
    F('Step 1: an NSAID', 'A full, regular dose, not "when it hurts". The Würzburg plan starts with naproxen 15 mg/kg a day in two doses with food. Judge at 4 weeks and again at 3 months. In Dresden most were symptom free by 3 months, but half had relapsed by 2 years. In Colorado an NSAID alone was enough for 57 of 100. Watch stomach, kidney and blood pressure.', ['wurz', 'dres', 'colo', 'carra']),
    F('Step 2: when it is not enough', 'North American plans, after 4 weeks of NSAID or at once for active spine lesions, each for a year:\n- methotrexate 15 mg/m² once a week, maximum 25 mg, with folic acid; or sulfasalazine 50 mg/kg a day\n- a TNF blocker, such as adalimumab 20 mg (under 30 kg) or 40 mg every 2 weeks, with or without methotrexate\n- pamidronate into a vein, 1 mg/kg monthly, or on 3 days every 3 months; at most 60 mg a dose and 11.5 mg/kg a year\nNone is FDA approved for CNO. No large trial compares them.', ['carra']),
    F('How often each works', 'Chance of response in 70 Boston patients: NSAID 57%, sulfasalazine 66%, methotrexate 91%, TNF blocker 91%, steroid 95% (short-lived). In 22 children with jaw disease: NSAID full response in 2 of 18, TNF blocker in 3 of 5, pamidronate in 4 of 6. These are records, not trials: sicker children got the later drugs. TNF blockers can set off psoriasis: 11 of 13 cases in the CHOIR registry.', ['borz', 'jaw', 'choir']),
    F('Pamidronate: before and after', 'Check vitamin D, calcium, kidney function and teeth; finish dental work first. Expect fever and aches for a day or two after the first dose, and a fall in calcium: give calcium and vitamin D. It works fast in the spine and the jaw. It stays in bone for years, so talk about a later pregnancy with teenagers who could become pregnant.', ['carra'], { varies: true }),
    F('Follow the spine, not only the pain', 'A vertebra can flatten: height loss in 13 of 100 in Colorado. Spine lesions need treatment even when they do not hurt. Repeat MRI at 6 and 12 months; lesions fell from 5.0 to 2.25 on average in the first year in Würzburg. After 5 years about 40 of 100 had stayed free of relapse. Measure leg length: an inflamed growth plate can speed up or close early.', ['colo', 'carra', 'wurz', 'dres']),
  ],
  traps: [
    'Months of antibiotics for "osteomyelitis" with a negative culture and a second lesion nobody looked for.',
    'Stopping at a normal plain film: it is normal in almost half.',
    'Calling one lytic lesion CNO without tissue.',
    'Trusting a pain score in spine disease. Look at the vertebrae.',
    'Giving the NSAID only when it hurts, then saying it failed.',
    'Forgetting to ask about the gut and the skin.',
  ],
};
const cnoQ: Question[] = [
  Q('bone-inflammation', 1, 'A 10-year-old girl has had a hard, sore swelling of the left collarbone for 3 months. She is well. CRP 6 mg/L, blood count normal. MRI shows edema of the clavicle. Which step helps most?', ['Six weeks of vancomycin', 'A tuberculin test only', 'Removal of the clavicle', 'Whole-body MRI'], 3, 'The clavicle is a classic CNO site, and silent lesions elsewhere on a whole-body MRI make the diagnosis and may save a biopsy. Antibiotics treat an infection she gives no sign of. Surgery harms and does not cure, and a skin test alone answers a small part of the question.', ['cno25', 'prag']),
  Q('bone-inflammation', 2, 'Which child needs a bone biopsy before treatment?', ['Lesions in both shins, clavicle and pelvis, normal blood, psoriasis', 'One lytic lesion of the thigh bone with a soft-tissue mass', 'Symmetric edema beside both knees in a well 9-year-old with Crohn disease', 'Known CNO with a new shin lesion like the old ones'], 1, 'A single lytic lesion with a mass is a tumor until tissue says no. The other three have several typical sites in well children, or a proven diagnosis, and score high without tissue.', ['cno25']),
  Q('bone-inflammation', 3, 'A boy of 8 has bone pain at four sites on MRI. Platelets are 84,000 and LDH is three times normal. What is true?', ['He needs a marrow test before any label of CNO', 'Four sites prove CNO whatever the blood count shows', 'Low platelets are usual in CNO', 'Start methotrexate and repeat the count'], 0, 'Platelets under 100,000 and a clearly high LDH are exclusions in the 2025 criteria because leukemia, lymphoma and neuroblastoma also hit several bones. CNO leaves counts normal. Methotrexate would lower the counts further and confuse the picture.', ['cno25']),
  Q('bone-inflammation', 4, 'An 11-year-old with CNO feels better on naproxen. MRI shows edema in T7 and T9, and T7 has lost a fifth of its height. She has no back pain. Best plan?', ['Continue naproxen alone, as she has no pain', 'Stop treatment and use a brace', 'Step up now: pamidronate or a TNF blocker', 'Repeat the MRI in two years'], 2, 'Active spine lesions call for the second step at once because vertebrae can flatten without pain, and she has begun to. Naproxen alone did not prevent it. A brace does not treat inflammation, and the next MRI belongs at 6 months.', ['carra', 'colo']),
  Q('bone-inflammation', 5, 'How often is the plain film normal when CNO is found?', ['Almost never', 'About 1 in 10', 'Almost half of the time', 'Always in the first year'], 2, 'In 164 Colorado children 46% had normal films. That is why MRI follows a normal film when bone pain lasts. Films are still worth doing first, since they show tumors and fractures.', ['colo']),
  Q('bone-inflammation', 6, 'A 12-year-old on adalimumab for CNO gets scaly plaques and pustules on both palms. What is the most likely link?', ['A drug allergy that will spread', 'Psoriasis set off by the TNF blocker', 'Scabies', 'The bone disease has become infected and spread to the skin'], 1, 'TNF blockers can trigger psoriasis, and most psoriasis cases in the CHOIR registry arose on them; CNO itself also travels with pustules. The choice is skin treatment or another drug. Allergy gives hives, scabies itches at night, and infection does not explain plaques.', ['choir', 'eurocno']),
];
const cnoC = C('bone-inflammation', [
  ['CNO', 'Chronic nonbacterial osteomyelitis: bone inflammation without infection, in one bone or many'],
  ['CRMO', 'The form of CNO with several bones and relapses'],
  ['SAPHO', 'Synovitis, acne, pustulosis, hyperostosis, osteitis: the adult relative, mostly at the front of the chest'],
  ['Two sites with the most points in 2025', 'Clavicle and lower jaw: 16'],
  ['CNO points needed', '55 of 100 (sensitivity 82%, specificity 98%)'],
  ['Exclusions by blood', 'Platelets under 100,000, or LDH high enough to fear a tumor'],
  ['Why whole-body MRI', 'It finds silent lesions (median 7 in one series) and the spine'],
  ['Pamidronate limits in the North American plan', '1 mg/kg a dose, maximum 60 mg a dose and 11.5 mg/kg a year'],
  ['First drug for CNO', 'A regular full-dose NSAID, judged at 4 weeks, unless the spine is active'],
]);
const cnoK: CaseFile[] = [
  K('bone-inflammation', 1, 'The third antibiotic', 'Orthopedic clinic, Fort Lauderdale. Priya, 9, shin pain for 5 months, treated twice for osteomyelitis.', [
    step('Two courses of antibiotics, no germ in two cultures. Pain returned each time. What is the best next test?', [['Temperature', '36.8 °C (98.2 °F)'], ['CRP', '11 mg/L', 'high'], ['Blood count and LDH', 'normal']], [
      ['-A third antibiotic with a wider range', 'Two failures and no germ call the diagnosis into question.'],
      ['+Whole-body MRI', 'Right. If it is CNO, other bones will speak.'],
      ['-CT of the shin each month', 'Radiation and one bone only.'],
      ['-Repeat the same culture', 'Negative twice after good sampling.'],
    ]),
    step('MRI: edema in both shins beside the growth plates, left pelvis, right clavicle. She has no pain there. Count the points you have.', [['Start', 'age 9: 17'], ['Clavicle', '16'], ['Both shins', 'symmetric: 9'], ['Hb, fever, ESR, CRP', '8 each: 32']], [
      ['-32: not enough', 'You counted only the blood and the fever.'],
      ['-49, so a biopsy is needed for the rest', 'Count again: the pattern adds 9 and the site 16.'],
      ['+74: above 55 without a biopsy', 'Right. 17 + 16 + 9 + 32.'],
      ['-100: proven', 'No tissue and no companion disease, so less.'],
    ]),
    step('Her earlier biopsy showed mixed inflammation with scar. Her father asks why she is not getting antibiotics.', [], [
      ['-"The germ hides in the bone"', 'Nothing supports it.'],
      ['+"Her own alarm system inflames the bone. No germ is there to kill"', 'Right. Short and true.'],
      ['-"Antibiotics are too expensive"', 'Not the reason.'],
      ['-"We do not know anything about this disease, so we can only wait"', 'You know enough to treat it.'],
    ]),
    step('First treatment? No spine lesion.', [['Weight', '30 kg']], [
      ['-Prednisone for six months', 'It works briefly and harms growth and bone.'],
      ['-Surgery to clean out the shin', 'It does not stop inflammation elsewhere.'],
      ['-Ibuprofen on the days when her shin hurts badly', 'Inflammation goes on between the bad days.'],
      ['+Naproxen 225 mg twice a day with food', 'Right. 15 mg/kg a day, every day; look again at 4 weeks.'],
    ]),
    step('At 3 months she plays soccer. At 14 months the pain returns and she has had loose, bloody stools for 5 weeks.', [['Hemoglobin', '10.4 g/dL', 'low'], ['Stool calprotectin', '1,900 µg/g', 'high']], [
      ['+Stop naproxen; see gastroenterology this week', 'Right. CNO and bowel disease travel together, and an NSAID can worsen the gut.'],
      ['-Raise naproxen', 'It may be feeding the bleeding.'],
      ['-Blame the naproxen alone and switch to ibuprofen', 'Calprotectin this high with bone disease needs a look inside.'],
      ['-Repeat the bone biopsy', 'The new question is in the gut.'],
    ]),
  ], 'No germ, several bones, a well child: think CNO and scan the whole body. Ask about the gut at every visit.', ['cno25', 'wurz', 'prag']),
  K('bone-inflammation', 2, 'Only one spot', 'Emergency department, Palm Beach Gardens. Devon, 14, thigh pain for 7 weeks, worse at night.', [
    step('The online symptom checker said CNO. The film shows a moth-eaten patch in the mid thigh bone with layers of new bone. What do you think of?', [['Weight', 'down 4 kg', 'low'], ['Temperature', '38.1 °C (100.6 °F)', 'high'], ['LDH', '2.5 times normal', 'high']], [
      ['-CNO: start naproxen', 'One lesion mid shaft, weight loss and a high LDH speak against it.'],
      ['-Growing pains', 'One side, with a changed film.'],
      ['+Tumor or infection until tissue says otherwise', 'Right. Ewing sarcoma can look just like this.'],
      ['-Stress fracture: rest and a new film in six weeks', 'Fever and LDH do not fit.'],
    ]),
    step('MRI shows a mass in the soft tissue. Who takes the biopsy?', [['Soft-tissue mass', '6 cm', 'high']], [
      ['-Any surgeon who is free today', 'A badly placed cut can cost the limb.'],
      ['+The tumor center that would also operate', 'Right. The track must lie in the later incision.'],
      ['-Nobody: try steroid first', 'Steroid can blur lymphoma and delay the rest.'],
      ['-The radiologist, through the back of the thigh, before any plan is made', 'The route has to be planned with the surgeon.'],
    ]),
    step('The result is Ewing sarcoma. His mother asks whether the 7 weeks mattered.', [], [
      ['-"Yes, you should have come sooner"', 'Cruel, and not helpful.'],
      ['-"No, time never matters"', 'Not true.'],
      ['-"Ask the oncologist"', 'She asked you.'],
      ['+"Early pain looks like sport pain. You came, and now he has a team"', 'Right. Honest and kind.'],
    ]),
    step('Next day a colleague asks for a rule for bone pain at night. Which one?', [], [
      ['+One lesion, weight loss, fever or odd blood: tissue first', 'Right. CNO is a diagnosis for well children with several typical lesions.'],
      ['-All bone edema is CNO', 'That rule would have cost Devon his leg or his life.'],
      ['-Biopsy every lesion in every child', 'Many with typical CNO are spared one by a whole-body MRI.'],
      ['-Treat with an NSAID for 3 months and see what happens', 'Three months is a long time for a sarcoma.'],
    ]),
  ], 'A single destructive lesion in a child who is losing weight is not CNO until a planned biopsy at a tumor center says so.', ['cno25', 'carra']),
];

/* ───────── 4. rheumatic-fever ───────── */
const arf: Topic = {
  id: 'rheumatic-fever', name: 'Acute rheumatic fever', short: 'Rheumatic fever', pillar: 'child', hue: 350, icon: 'Heart',
  oneLiner: 'Two to three weeks after a strep throat: joints that move, a murmur, or a child who cannot sit still.',
  bigIdeas: [
    'Rheumatic fever licks the joints and bites the heart. Joints heal in weeks; valves may not.',
    'The Jones rule asks less of children from places where the disease is common.',
    'Every suspected case gets an echocardiogram, with or without a murmur.',
    'Chorea can come months later, alone, when the throat and the titers are long quiet.',
    'NSAIDs work so well that they can erase the diagnosis. Look before you treat.',
    'The long treatment is penicillin for years. Missed injections bring the next attack.',
  ],
  tools: ['jones-board', 'strep-clock', 'prophylaxis-years'],
  facts: [
    F('The words', '- Acute rheumatic fever (ARF): an immune reaction 2 to 3 weeks after group A strep of the throat.\n- Rheumatic heart disease (RHD): the lasting valve damage.\n- Molecular mimicry: antibodies and T cells against strep that also fit human tissue.\n- Migratory arthritis: one joint settles as the next one flares.\n- Subclinical carditis: a leaking valve seen on echo, not heard.\n- Chorea: sudden, aimless, flowing movements.\n- Secondary prevention: antibiotic for years after an attack.\n- Titer: the amount of antibody, here ASO and anti-DNase B.', ['jones', 'arfmsd', 'nz']),
    F('Who gets it', 'Age 5 to 15, rare under 3 and in adults. After an untreated strep throat 1 to 3 in 100 or fewer get it; after a first attack about 50 in 100 do with the next strep throat. Low risk means under 2 cases per 100,000 school-age children a year, or valve disease in 1 per 1,000 people or fewer. Most of the mainland US is low risk. A child who grew up in, or visits, a place where it is common counts as moderate or high risk. If you are not sure that the setting is low risk, use the wider rule.', ['arfmsd', 'jones'], { varies: true }),
    F('Jones 2015: low risk', 'Proof of a recent strep infection, plus 2 major, or 1 major and 2 minor.\nMajor: carditis (heard or on echo), arthritis of SEVERAL joints, chorea, ring rash (erythema marginatum), nodules under the skin.\nMinor: pain in several joints, fever 38.5 °C (101.3 °F) or more, ESR 60 or more or CRP over 3.0 mg/dL (30 mg/L), long PR interval for age.\nCount joints once: arthritis as major cancels joint pain as minor. Carditis as major cancels the PR interval.', ['jones', 'jonesfev']),
    F('Jones 2015: moderate or high risk', 'The same rule with a lower bar.\nMajor: arthritis of ONE joint counts, and so does pain in several joints once other causes are ruled out.\nMinor: pain in one joint, fever 38.0 °C (100.4 °F) or more, ESR 30 or more or CRP over 3.0 mg/dL.\nA second attack: also 3 minor signs, after other causes are ruled out. Chorea, or slow smoldering carditis, may stand without proof of strep.', ['jones', 'jonesfev'], { varies: true }),
    F('The joints', 'In 35 to 66 of 100. Knees, ankles, elbows and wrists, very painful, each for a few days, then the next. An NSAID clears it within 1 to 3 days; if it does not, doubt the diagnosis. Joints heal without damage in about 2 weeks. So: give acetaminophen or a weak painkiller until the examination, the echo and a day of watching are done, then naproxen 10 to 20 mg/kg a day in two doses (maximum 1,250 mg).', ['arfmsd', 'nz']),
    F('The heart', 'Carditis in 50 to 70 of 100, mostly the mitral valve, then the aortic valve. Listen for a blowing whole-systole murmur at the apex. On echo a mitral leak is abnormal when it shows in 2 views, is 2 cm long or more, runs faster than 3 m/s and lasts all of systole. ECG: PR interval. Fast breathing, a large liver or a large heart mean heart failure: hospital and cardiology now. Valve care is in Cardio Master.', ['arfmsd', 'jonesfev']),
    F('Chorea and the skin', '- Sydenham chorea: 10 to 30 of 100, more girls, weeks to months after the throat. Spilled milk, bad handwriting, tears, a darting tongue, a grip that squeezes and lets go. Stops in sleep. Most recover in 3 to 6 months; the heart is involved in up to 80. So: echo and years of penicillin.\n- Ring rash: under 6 of 100, pink rings on trunk and upper limbs, no itch, comes and goes within hours; harder to see on dark skin.\n- Nodules: under 10 of 100, painless, over elbows, knees and spine, mostly with carditis.', ['arfmsd', 'chorea']),
    F('Proof of strep', 'Throat culture or rapid test, or a high or rising titer. By the time the joints hurt, most throat tests are negative. ASO rises in the second or third week and peaks at 4 to 5 weeks; it is raised in 80 of 100, so 20 of 100 need anti-DNase B, which rises later and stays up for months. New Zealand cut-offs: ASO 450, anti-DNase B 400. Normal values depend on age and place. A high ASO alone is only a past sore throat.', ['aso', 'dnase', 'arfmsd', 'nz'], { varies: true }),
    F('What to do on day one', '- Admit, or see daily: examine joints and heart each day\n- ESR, CRP, blood count, throat swab, ASO, anti-DNase B, ECG, echo; blood culture if febrile\n- Hot single joint: aspirate first, [[hot-joint]]\n- Treat the strep even if the throat is clean: one benzathine penicillin injection, or 10 days by mouth\n- Steroid only for bad carditis with heart failure, by cardiology. WHO 2024 found too little evidence for or against steroid or NSAID to protect valves.', ['nz', 'who', 'aha09'], { updated: 'WHO 2024', varies: true }),
    F('Treat the throat: doses', '- Penicillin V: 250 mg (27 kg or less) or 500 mg (above), 2 to 3 times a day for 10 days\n- Amoxicillin: 50 mg/kg once a day, maximum 1 g, for 10 days\n- Benzathine penicillin G into the muscle once: 600,000 units (27 kg or less) or 1.2 million units\n- Penicillin allergy: a first-generation cephalosporin if the reaction was not immediate; azithromycin 12 mg/kg once a day (maximum 500 mg) for 5 days\nStarted within 9 days of the sore throat, treatment still prevents rheumatic fever. New Zealand changes the injection dose at 20 kg.', ['aha09', 'nz'], { varies: true }),
    F('Keep strep away for years', 'Benzathine penicillin G 600,000 units (27 kg or less) or 1.2 million units every 4 weeks; every 3 weeks at high risk. By mouth: penicillin V 250 mg twice a day, or sulfadiazine 0.5 g or 1 g once a day.\nHow long, from the last attack, whichever is longer:\n- no carditis: 5 years or to age 21\n- carditis, valves healed: 10 years or to 21\n- valve disease remains: 10 years or to 40, sometimes for life\nIn severe valve disease, ejection fraction under 50% or symptoms, the AHA prefers tablets: collapse after the injection can be a heart event, not an allergy.', ['aha09', 'oral'], { varies: true }),
    F('Each injection counts', 'In Australia’s Northern Territory people who got fewer than 80% of their injections had 4 times the odds of another attack (1.72 to 9.29). GOAL: 818 children and teenagers with silent valve disease on echo; after 2 years it had progressed in 0.8 of 100 with penicillin and 8.2 of 100 without. Supply: the US shortage of Bicillin L-A is expected to last until the end of 2027, and the 600,000-unit child syringe until at least October 2027. Plan doses early and ask the health department about imported product.', ['adh', 'goal', 'short'], { updated: 'Shortage to end of 2027' }),
    F('Post-strep arthritis that is not ARF', 'Starts sooner, 7 to 10 days after the throat. Stays in the same joints, lower markers, lasts weeks to months and answers poorly to NSAIDs. It does not meet the Jones rule. Experts suggest watching the heart for several months and penicillin for at least a year, then stopping if the heart is normal. In adults it is more common than true rheumatic fever. Other look-alikes: septic joint, Lyme, juvenile arthritis, lupus, leukemia, endocarditis.', ['psra', 'aso'], { varies: true }),
  ],
  traps: [
    'Ibuprofen on arrival: the joint pain is gone by evening and so is the diagnosis.',
    'No echo because no murmur was heard.',
    'Counting arthritis as major and joint pain as minor in the same child.',
    'Sending a child with chorea to a psychiatrist without listening to the heart.',
    'Calling a high ASO with sore knees "rheumatic fever".',
    'Stopping penicillin at discharge because the child feels well.',
  ],
};
const arfQ: Question[] = [
  Q('rheumatic-fever', 1, 'An 8-year-old who moved from Haiti last month has one hot, swollen knee, fever of 38.2 °C (100.8 °F), ESR 52, a normal PR interval and ASO 800. The joint fluid is sterile. Echo is normal. Does the Jones 2015 rule fit?', ['No: one joint never counts as major, anywhere', 'Yes: 1 major and 2 minor at high risk', 'No: fever must be 38.5 °C or more', 'Only if a second joint swells'], 1, 'For a child from a place where it is common, arthritis of one joint is major, fever counts from 38.0 °C and ESR from 30, and the ASO proves strep. The other answers apply the low-risk rule. The sterile tap matters, since a septic joint comes first.', ['jones', 'jonesfev']),
  Q('rheumatic-fever', 2, 'A 10-year-old from a low-risk US suburb has swollen ankles and a swollen knee, CRP 7 mg/dL, temperature 38.0 °C, PR normal, ASO high, echo normal. What is missing?', ['Nothing: the rule is met', 'A positive throat culture taken on the day of the visit', 'A skin biopsy', 'One more minor or a second major sign'], 3, 'Arthritis of several joints is one major and CRP one minor; the low-risk rule needs fever of 38.5 °C. The high ASO already proves strep, so no culture is needed. Skin biopsy has no role. Watch, repeat echo, and think of post-strep arthritis.', ['jones', 'jonesfev']),
  Q('rheumatic-fever', 3, 'An 11-year-old girl has dropped cups and cried at school for 3 weeks. Her fingers dance and her tongue darts back. ASO is normal. She had no fever. What must be done?', ['Echocardiogram and long-term penicillin', 'Strep treatment only if the throat culture is positive', 'Brain MRI, then discharge if normal', 'Anxiety counseling first'], 0, 'Sydenham chorea comes weeks to months late, when titers may have fallen, and may stand without proof of strep. The heart is involved in up to 80 of 100, so she needs an echo and secondary prevention. Counseling or an MRI alone would miss the valve.', ['chorea', 'jones']),
  Q('rheumatic-fever', 4, 'A boy had rheumatic fever with carditis at age 9. At 20 his echo is normal. His last attack was 11 years ago. When can penicillin stop?', ['Now', 'At age 40', 'At age 21', 'Never'], 2, 'Carditis without remaining valve disease: 10 years or to age 21, whichever is longer. Ten years have passed, so 21 decides. Age 40 or life is for remaining valve disease, and stopping now is a year early.', ['aha09']),
  Q('rheumatic-fever', 5, 'A feverish 7-year-old has a painful knee today and had a painful ankle yesterday. Which drug helps without hiding the diagnosis?', ['Naproxen', 'Prednisone', 'Aspirin at full dose', 'Acetaminophen'], 3, 'Migratory arthritis melts within days on an NSAID or aspirin, and that removes the major sign you need to see. Acetaminophen eases pain without stopping the joints. Steroid hides even more and is kept for severe carditis.', ['nz', 'arfmsd']),
  Q('rheumatic-fever', 6, 'A 34-year-old woman with severe mitral stenosis from rheumatic fever and an ejection fraction of 45% is due for benzathine penicillin. What does the 2022 AHA advisory favor?', ['The injection every 2 weeks', 'Oral penicillin twice a day', 'No prevention, as the damage is done', 'Azithromycin once a year'], 1, 'With severe valve disease, low ejection fraction or symptoms, sudden collapse after the injection is probably a cardiac event, so oral penicillin is preferred. She still needs prevention, since another attack would hurt the valve more. Yearly azithromycin protects for days only.', ['oral']),
  Q('rheumatic-fever', 7, 'In GOAL, children with silent rheumatic valve disease got penicillin injections or none for 2 years. What happened?', ['No difference', 'More children got worse with penicillin', 'Progression in 0.8 vs 8.2 of 100', 'All valves became normal'], 2, 'Progression was 0.8% with penicillin and 8.2% without, a difference of 7.5 points (4.7 to 10.2). So about 13 children need 2 years of injections to spare one. It did not heal every valve, and it studied echo-found disease, not acute attacks.', ['goal']),
];
const arfC = C('rheumatic-fever', [
  ['Jones rule, first attack', 'Proof of strep plus 2 major, or 1 major and 2 minor'],
  ['The five major signs', 'Carditis, arthritis, chorea, ring rash, nodules under the skin'],
  ['Fever threshold: low risk and high risk', '38.5 °C and 38.0 °C'],
  ['ESR threshold: low risk and high risk', '60 and 30 mm/h; CRP over 3.0 mg/dL in both'],
  ['Time from sore throat to arthritis', '2 to 3 weeks; chorea weeks to months'],
  ['Subclinical carditis', 'A pathological valve leak on echo without a murmur: counts as major'],
  ['Prevention after carditis with healed valves', '10 years from the last attack or to age 21, whichever is longer'],
  ['Prevention after valve disease that remains', '10 years or to age 40, whichever is longer; sometimes for life'],
  ['Benzathine penicillin for prevention', '600,000 units to 27 kg, 1.2 million units above, every 4 weeks (AHA)'],
  ['Post-strep reactive arthritis', 'Starts at 7 to 10 days, same joints, poor answer to NSAIDs, Jones rule not met'],
]);
const arfK: CaseFile[] = [
  K('rheumatic-fever', 1, 'The pain that moved house', 'Emergency department, Lake Worth Beach. Sofía, 9, came from rural Guatemala four months ago.', [
    step('Right ankle sore on Monday, left knee on Wednesday, right elbow today. Sore throat three weeks ago. First order?', [['Temperature', '38.3 °C (100.9 °F)', 'high'], ['Left knee', 'swollen, very tender', 'high']], [
      ['-Ibuprofen 10 mg/kg now', 'Kind, but it will wipe out the signs by tonight.'],
      ['+Acetaminophen, ESR, CRP, titers, throat swab, ECG', 'Right. Comfort without hiding the joints.'],
      ['-Discharge with the diagnosis of viral joint pain', 'Moving arthritis after a sore throat needs more.'],
      ['-Methotrexate for juvenile arthritis', 'That needs 6 weeks of disease and another picture.'],
    ]),
    step('No murmur. ESR 88, CRP 9.2 mg/dL, ASO 1,020, PR normal. Do you need an echo?', [['ESR', '88 mm/h', 'high'], ['ASO', '1,020', 'high'], ['Murmur', 'none heard']], [
      ['-No: silent heart, normal PR interval, no symptoms', 'Silent carditis is exactly what the stethoscope misses.'],
      ['-Only if she faints', 'Valve leaks rarely make a child faint.'],
      ['-In a year', 'It decides today’s diagnosis and ten years of treatment.'],
      ['+Yes, in every suspected case', 'Right. Echo signs count as a major criterion.'],
    ]),
    step('Echo: mitral jet 2.6 cm in two views, 4 m/s, all of systole. Count.', [['Joints', 'several', 'high'], ['Mitral leak', 'pathological', 'high']], [
      ['+Two major signs plus proof of strep: met', 'Right. Carditis and arthritis, by either rule.'],
      ['-One major: the leak cannot be heard', 'Since 2015 silent carditis counts.'],
      ['-Not met without a positive throat culture', 'The titer is proof.'],
      ['-Met only if the rash appears', 'The rash is seen in under 6 of 100.'],
    ]),
    step('She weighs 26 kg. What does she get before going home, besides naproxen?', [['Weight', '26 kg (57 lb)']], [
      ['-Ten days of amoxicillin and no follow-up', 'This cures the throat and leaves the next attack open.'],
      ['-Nothing: the strep is gone', 'Strep must be cleared and then kept away.'],
      ['+Benzathine penicillin 600,000 units, then every 4 weeks', 'Right. Cure and first preventive dose in one.'],
      ['-Azithromycin for a year because injections hurt, with no allergy', 'Penicillin is the proven drug. Work on the pain instead.'],
    ]),
    step('She turns 12. Her clinic cannot get the syringe. The echo still shows a mild leak.', [['Injections last year', '10 of 13', 'low'], ['Supply', 'shortage', 'low']], [
      ['-Skip until the supply returns', 'Each gap opens the door to another attack.'],
      ['+Penicillin V 250 mg twice a day, and order ahead', 'Right. A bridge that protects if it is taken; go back to injections when they can be had.'],
      ['-Stop: three years are enough', 'With a leak that remains it is 10 years or to 40.'],
      ['-Half a dose every 8 weeks, to make the stock last', 'This protects neither week 5 nor week 8.'],
    ]),
  ], 'Hold the NSAID until you have looked, echo every suspected case, and treat prevention as the real therapy.', ['jones', 'nz', 'aha09', 'short']),
  K('rheumatic-fever', 2, 'Detention for spilling milk', 'Pediatric office, Riviera Beach. Imani, 12. School says she makes faces and is careless.', [
    step('She cannot keep her hands still, and her handwriting has fallen apart in four weeks. Ask her to do what?', [['Mood', 'cries easily'], ['Sleep', 'movements stop']], [
      ['-Count backward from 100', 'Of little help here.'],
      ['-Sign a behavior contract together with the school', 'You would punish a brain illness.'],
      ['+Hold out her tongue and squeeze your fingers', 'Right. The tongue darts back and the grip comes and goes: chorea.'],
      ['-Stand still for an hour', 'She cannot.'],
    ]),
    step('What is the most useful next test?', [['ASO', 'normal'], ['Anti-DNase B', '720', 'high'], ['CRP', 'normal']], [
      ['+Echocardiogram', 'Right. Up to 80 of 100 have valve involvement.'],
      ['-Another ASO in a week', 'It has already come down; anti-DNase B stays longer.'],
      ['-Joint films', 'The joints are quiet.'],
      ['-Sleep study', 'The movements stop in sleep. That was the answer.'],
    ]),
    step('The echo shows a mild silent mitral leak. Her mother asks what the movements will do.', [], [
      ['-"They are permanent"', 'They are not.'],
      ['+"Most children recover in 3 to 6 months"', 'Right. It can return with pregnancy or some hormones, so write it in her record.'],
      ['-"She will stop if she tries harder"', 'She has no control over them.'],
      ['-"They will be gone by tomorrow with penicillin"', 'Penicillin protects the heart, not the movements.'],
    ]),
    step('How long does she need penicillin? Her valve still leaks at 18.', [['Age at attack', '12'], ['Valve', 'mild leak remains', 'high']], [
      ['-Five years', 'That is for attacks without carditis.'],
      ['-To age 21', 'That is for valves that healed.'],
      ['-Until the chorea stops', 'The chorea is not what you prevent.'],
      ['+To age 40, then review', 'Right. Ten years or to 40, whichever is longer.'],
    ]),
    step('At 26 she wants a child. She feels fine and has missed two years of visits.', [], [
      ['-Stop penicillin before conception', 'Penicillin is used in pregnancy; stopping invites an attack.'],
      ['-Nothing: she feels fine', 'Valve disease shows itself when the blood volume rises.'],
      ['+Echo now, restart penicillin, heart and obstetric team', 'Right. Know the valve before the pregnancy does.'],
      ['-Advise against any pregnancy because of the old fever', 'A mild leak is usually carried well. Measure first.'],
    ]),
  ], 'A child who suddenly becomes clumsy and tearful has chorea until you have watched tongue and hands. Then look at the heart.', ['chorea', 'aha09', 'jones']),
];

/* ───────── 5. flexible-joints ───────── */
const flex: Topic = {
  id: 'flexible-joints', name: 'Very flexible joints and widespread pain in the young', short: 'Flexible', pillar: 'child', hue: 300, icon: 'Repeat',
  oneLiner: 'Most bendy children are healthy. Look for the few with a fragile aorta, and treat pain by getting life moving again.',
  bigIdeas: [
    'Flexibility is a trait. It needs care only when it hurts, slips or hides a tissue disease.',
    'The cut-off depends on age: a child needs 6 of 9 points, not 4.',
    'Tall with long fingers, a short-sighted eye, a lung collapse, thin skin with bruises, or sudden death in the family: aorta and genes.',
    'Hypermobile EDS has no gene test and is not a label for a growing child.',
    'Amplified pain is real pain with the volume stuck high. Function returns first; pain follows.',
    'Strength and balance training help. Rest, braces and wheelchairs feed the pain.',
  ],
  tools: ['beighton', 'tissue-red-flags', 'pain-school'],
  facts: [
    F('The words', '- Hypermobility: a joint moves beyond the usual range for age and sex.\n- Beighton score: nine points at five places; a measure of range, not of illness.\n- HSD: hypermobility spectrum disorder, symptoms from flexible joints without a named tissue disease.\n- EDS: Ehlers-Danlos syndromes, inherited weakness of collagen; hEDS is the hypermobile type.\n- Subluxation: a joint slips partly out and back.\n- Proprioception: the sense of where a joint is.\n- Amplified pain: the nervous system turns normal signals into strong pain.\n- Allodynia: light touch hurts.', ['child23', 'heds17', 'crps']),
    F('Beighton: nine points', 'One point for each side:\n- little finger bends back past 90 degrees\n- thumb touches the forearm\n- elbow straightens more than 10 degrees beyond straight\n- knee straightens more than 10 degrees beyond straight\nOne point for palms flat on the floor with straight knees.\nCut-offs: 6 or more from age 5 to the end of growth, 5 or more after that to age 50, 4 or more above 50. Under 5 do not score: nearly all are loose.', ['heds17', 'child23']),
    F('How common is it?', 'In 6,022 English children of nearly 14, 4 points or more were found in 27.5% of girls and 10.6% of boys; 6 or more in 7.0% and 1.3%. So the old cut-off of 4 would call a quarter of healthy girls abnormal. Flexibility falls with age and is higher in girls and in families with Asian or African roots. Dancers and gymnasts are selected for it.', ['alspac', 'child23']),
    F('What it can cause', 'Pain in knees and feet after sport, ankle sprains, a kneecap that slips, clicking, tiring handwriting, flat feet, late walking. The joints do not swell, mornings are not stiff for long, blood tests are normal. Swelling, warmth, a limp on waking or stiffness over 30 minutes is arthritis until shown otherwise: [[jia-types]].', ['child23']),
    F('The 2023 child framework', 'From 5 years until growth ends. Groups: flexible without symptoms; flexible with skin signs; with joint problems; with both. Skin and tissue count when 3 of 5 signs are present: very soft skin, mild stretch, unexplained stretch marks, thin wide scars on both sides, repeated hernias. Conditions such as anxiety, gut trouble and dizziness on standing are noted but do not make the diagnosis. Do not use hEDS for a growing child, except with an affected parent and a known gene change. No routine gene test.', ['child23'], { updated: 'New 2023', varies: true }),
    F('Hypermobile EDS in adults', 'The 2017 rule needs all three: a raised Beighton score for age; two of three features (tissue signs, an affected first-degree relative, joint problems such as daily pain in two limbs for 3 months or repeated dislocations); and no other tissue or autoimmune disease. There is no gene test. Change is coming: a December 2026 proposal to move hEDS out of the EDS group was published and two of its papers were taken down again the same month. New criteria are due in March or April 2027. Until then use 2017.', ['heds17', 'heds26', 'heds26b'], { updated: 'In flux, December 2026', varies: true }),
    F('Red flags: Marfan', 'Aorta and eye lens are at risk. Systemic points, 7 or more is positive: thumb AND wrist sign 3 (one of them 1); keeled chest 2, sunken chest 1; heel turned out 2, flat foot 1; lung collapse 2; widened dural sac 2; deep hip socket 2; long limbs for height 1; scoliosis 1; elbow that does not straighten 1; face 1; stretch marks 1; strong short sight (over 3 diopters) 1; mitral prolapse 1. Any suspicion: echo of the aortic root, slit lamp, family tree, FBN1 gene.', ['marfan']),
    F('Red flags: vascular EDS', 'Joints may be only slightly loose. Thin skin with visible veins, easy bruises, thin nose and lips, large eyes, clubfoot, and a relative who died young from a torn artery, bowel or uterus. In 1,231 people with COL3A1 changes half had died by 51 (men 46, women 54), and in 70 of 100 first cases the diagnosis followed a major event. Genetics this month; no contact sport. Unexplained bruises in a child also raise the question of injury: see the whole child.', ['veds']),
    F('Treatment that works', 'Strength, balance and general fitness, built up slowly, two or three times a week, and for good. In a trial of 26 children with knee pain, 8 weeks of exercise cut pain by about 14.5 of 100 mm. It did not matter whether they trained into the overextended range or only to straight, so let the child choose. Shoes with support, a thicker pen, and a plan for sport lessons help. Braces only for a short time or one task.', ['pacey', 'child23']),
    F('Amplified pain in the young', 'Mostly girls of about 10 to 16, often after a small injury, an illness or a hard time. Widespread: pain in many places, poor sleep, fatigue, headaches, school missed ([[fibromyalgia]]). One limb: complex regional pain syndrome (CRPS), starting at about 12, more often a foot than a hand: burning, color and temperature change, swelling, and pain from a sock. Budapest rule: symptoms in 3 of 4 groups (feeling, color or temperature, swelling or sweat, movement or skin) and signs in 2. It is not validated in children.', ['crps', 'sherry15']),
    F('Function first', 'Explain: the pain is real, the limb is safe, the alarm is too loud. Then move: weight on the foot, towels for touch, aerobic training daily, regular sleep, full school days, and talking therapy for coping. Intensive programs: in 64 children with juvenile fibromyalgia pain fell from 66 to 25 of 100 over a year, and a third had none. In 103 with CRPS, 92 of 100 were symptom free after exercise therapy; of 49 followed for over 2 years, 88 of 100 were, though 31 had a relapse, mostly in the first half year. No opioids, no cast, no crutches.', ['sherry15', 'sherry99', 'crps']),
    F('School, mood and labels', 'Write the school note for a return, not for an absence: full days or a rising share, lift pass and rest breaks with an end date. Ask every teenager with long pain about mood, and ask directly about thoughts of suicide. If yes: same-day help, and 988 by call or text. Name one diagnosis. A list of six labels can become an identity, and each new test tells the child that the body is broken.', ['child23', 'sherry15']),
    F('When the picture changes', 'Look again when a flexible or aching child has: one swollen joint, fever, weight loss, night waking, weakness, a spine curve that grows, fainting during exercise, or chest pain. A family tree of three generations takes three minutes: dissection, lens dislocation, lung collapse, sudden death, bowel or uterine rupture.', ['child23', 'marfan', 'veds']),
  ],
  traps: [
    'Using the adult cut-off of 4 points and calling a quarter of healthy girls ill.',
    'Missing Marfan because the Beighton score was low: stiff elbows are one of its signs.',
    'Writing "EDS" in the chart of an 8-year-old.',
    'Waiting for the pain to go before school starts again.',
    'Putting a cast on a foot with CRPS.',
    'Saying "the tests are normal, so nothing is wrong".',
  ],
};
const flexQ: Question[] = [
  Q('flexible-joints', 1, 'A healthy 10-year-old dancer scores 5 on the Beighton scale and has no pain. Her mother read about EDS. What do you say?', ['She has hypermobile EDS', 'She needs gene testing and a brace for both knees', 'She must stop dancing', 'Her score is below the child cut-off; she is healthy'], 3, 'From 5 years to the end of growth the cut-off is 6, and even a score above it without symptoms is a trait, not a disease. hEDS is not diagnosed in growing children and has no gene test. Dance builds the strength that protects her.', ['child23', 'heds17']),
  Q('flexible-joints', 2, 'A 15-year-old boy is 6 ft 3 in (190 cm), wears strong glasses, has a sunken chest and a positive thumb and wrist sign. His uncle died suddenly at 38. Beighton 2. Which test first?', ['Echocardiogram of the aortic root', 'MRI of the knees', 'ANA', 'A repeat Beighton score in a year'], 0, 'Thumb and wrist sign (3), sunken chest (1) and strong short sight (1) with a sudden death in the family point to Marfan syndrome, and the aorta is what kills. A low Beighton score does not exclude it. The other tests delay the one that matters.', ['marfan']),
  Q('flexible-joints', 3, 'A 13-year-old girl twisted her ankle 6 weeks ago. The foot is now cold, blue and swollen, and a sock hurts. Films and blood are normal. What helps most?', ['A cast for 6 weeks', 'Crutches until the pain is gone, then slow steps', 'Daily weight bearing and touch training', 'Oxycodone at night'], 2, 'This is complex regional pain syndrome. Loading the foot and getting used to touch made 92 of 103 children symptom free. Cast and crutches take the input away that the nervous system needs, and opioids bring harm without lasting help.', ['sherry99', 'crps']),
  Q('flexible-joints', 4, 'What share of English girls of nearly 14 had a Beighton score of 4 or more?', ['About 2 in 100', 'About 27 in 100', 'About 60 in 100', 'About 90 in 100'], 1, 'In 6,022 children 27.5% of the girls and 10.6% of the boys scored 4 or more; for 6 or more it was 7.0% and 1.3%. That is why the child cut-off moved to 6. A cut-off met by a quarter of healthy girls does not describe disease.', ['alspac']),
  Q('flexible-joints', 5, 'A 17-year-old has thin skin with visible veins, large bruises and slightly loose fingers. Her mother died of a ruptured bowel at 41. Next step?', ['Strength training and a visit in a year', 'Diagnose hypermobile EDS', 'Urgent genetics: COL3A1', 'Platelet function tests only'], 2, 'Thin skin, bruises and a parent lost to organ rupture suggest vascular EDS, where median survival is 51 years and most first cases are found through a major event. Joint looseness can be mild. hEDS must not be named while this is open, and platelet tests do not explain a torn bowel.', ['veds', 'heds17']),
  Q('flexible-joints', 6, 'A 14-year-old with widespread pain has missed 9 weeks of school. She asks when she may go back. Best plan?', ['Start this week with part days that grow', 'When her pain is under 3 of 10 for a full week', 'After one more MRI', 'Home schooling to the end of the year'], 0, 'Function comes back before pain does, so waiting for a pain number keeps her at home. In an intensive program pain fell from 66 to 25 of 100 over a year while activity rose first. More tests tell her that something was missed, and staying home removes sleep rhythm, friends and movement.', ['sherry15']),
  Q('flexible-joints', 7, 'In the 8-week trial in flexible children with knee pain, which exercise range was better?', ['Only to straight', 'Into the overextended range', 'Neither: both groups had less pain', 'No exercise'], 2, 'Pain fell by about 14.5 of 100 mm in the 26 children and the two ranges did not differ. The old rule never to train beyond straight has no support from this small trial. There was no group without exercise, so the size of the effect is uncertain.', ['pacey']),
];
const flexC = C('flexible-joints', [
  ['Beighton score', 'Nine points: both little fingers, thumbs, elbows and knees, plus palms to the floor'],
  ['Beighton cut-off by age', '6 from age 5 to the end of growth; 5 to age 50; 4 above 50'],
  ['HSD', 'Hypermobility spectrum disorder: symptoms from flexible joints without a named tissue disease'],
  ['Gene test for hypermobile EDS', 'There is none'],
  ['Marfan systemic score', '7 points or more is positive; thumb and wrist sign together give 3'],
  ['Vascular EDS: gene and median survival', 'COL3A1; 51 years'],
  ['Allodynia', 'Pain from a touch that should not hurt, such as a sock'],
  ['CRPS in children', 'About 12 years old, mostly girls, more often a foot; exercise therapy is the treatment'],
  ['Order of recovery in amplified pain', 'Function first, pain later'],
]);
const flexK: CaseFile[] = [
  K('flexible-joints', 1, 'The bendy family', 'Well visit, Delray Beach. Noah, 13, tall, "double-jointed like his dad", knee pain after basketball.', [
    step('Beighton 6 of 9. What else do you look at?', [['Height', '188 cm (6 ft 2 in), 99th percentile', 'high'], ['Arm span', '198 cm', 'high'], ['Knees', 'no swelling']], [
      ['-Nothing: flexible joints explain the knee', 'They may explain the knee, not the arm span.'],
      ['+Hands, chest, spine, feet, skin, eyes and the family tree', 'Right. Three minutes that look for Marfan.'],
      ['-MRI of both knees', 'The knees are the least of it.'],
      ['-HLA-B27, CRP and a film of the pelvis to look for spondyloarthritis', 'No sign of inflammation.'],
    ]),
    step('Thumb sign and wrist sign positive, keeled chest, heels turned out, short sight of 5 diopters, long arms for height. Add the points.', [['Thumb and wrist', '3'], ['Keeled chest', '2'], ['Heels', '2'], ['Short sight, limb ratio', '1 each']], [
      ['-5', 'You missed some. Thumb and wrist together give 3.'],
      ['-7, just positive', 'Add the eyes and the limbs as well.'],
      ['-13, which proves the disease', 'The sum is lower, and the points alone do not prove it.'],
      ['+9: positive', 'Right. 3 + 2 + 2 + 1 + 1. Seven or more is positive.'],
    ]),
    step('Basketball finals are on Saturday. What do you order, and what about the game?', [], [
      ['+Echo this week; no game until it is read', 'Right. The aortic root decides.'],
      ['-Play on Saturday, echo next month', 'One game can be the wrong one.'],
      ['-Ban all sport for life today, whatever the echo says', 'Not before you know the aorta. Many keep light sport.'],
      ['-Ask the coach', 'He cannot see an aorta.'],
    ]),
    step('The aortic root is wide for his size. Who else needs an echo?', [['Aortic root', 'z-score 3.4', 'high'], ['FBN1', 'disease-causing change', 'high']], [
      ['-No one, as they feel well', 'Dissection is often the first symptom.'],
      ['-Only his younger sister, once she has finished growing', 'The father is the one with the same build.'],
      ['+Father, siblings, and others who carry the change', 'Right. Each first-degree relative has a 1 in 2 chance.'],
      ['-His basketball team', 'Team members do not share his genes.'],
    ]),
    step('His father, 44, has an aorta of 5.1 cm and gets planned surgery. Noah is 16 now.', [], [
      ['-Discharge: he takes his tablets', 'Aortas grow for life.'],
      ['+Echo each year, eye check, swimming instead of contact sport', 'Right. He has a team, a sport and a father.'],
      ['-Repeat the Beighton score each year and stop when it falls', 'It tells you nothing about the aorta.'],
      ['-Strict bed rest in growth spurts', 'Movement is good for him. Strain and blows are not.'],
    ]),
  ], 'Count joints, then look past them. A tall child with long fingers needs an echo before the next game, and so does the family.', ['marfan', 'child23']),
  K('flexible-joints', 2, 'Nine weeks on crutches', 'Pain clinic, Miami. Chloe, 12, ankle sprain at cheer practice nine weeks ago. Two casts, three MRIs.', [
    step('The foot is mottled and cool. She screams when the sheet touches it. Films and CRP are normal. What is it?', [['Skin', '3 °C cooler than the other foot', 'low'], ['Touch', 'very painful', 'high']], [
      ['-A missed fracture: fourth MRI', 'Three scans have answered this.'],
      ['-Blocked artery', 'Pulses are strong on both sides.'],
      ['-She wants attention', 'Wrong, and she will hear it.'],
      ['+Complex regional pain syndrome', 'Right. Feeling, color, temperature and movement are all involved.'],
    ]),
    step('Her mother asks whether walking will damage the foot.', [], [
      ['+"The foot is safe. The alarm is stuck. Walking turns it down"', 'Right. Parents who understand this can cheer, not guard.'],
      ['-"Let us wait until it hurts less, then we will try a few steps"', 'Waiting is how nine weeks happened.'],
      ['-"Maybe. Keep the crutches to be sure"', 'Doubt feeds the alarm.'],
      ['-"The pain is in her head"', 'All pain is made in the brain, but this sentence breaks trust.'],
    ]),
    step('What goes into the first week?', [['Pain', '8 of 10', 'high'], ['Steps on the foot', '0', 'low']], [
      ['-Opioid, then physical therapy once the pain is under control', 'It delays the therapy and brings its own trouble.'],
      ['-A third cast', 'It takes away touch and load.'],
      ['+Towel rubs, standing, then steps every day; crutches away', 'Right. Small goals every day, counted in steps, not in pain points.'],
      ['-Only breathing exercises', 'Useful beside movement, not in place of it.'],
    ]),
    step('Week 2: 900 steps a day, pain still 7. She says it is not working.', [['Steps a day', '900, was 0'], ['Pain', '7 of 10', 'high'], ['School', '3 half days']], [
      ['-Stop: the pain has not moved', 'It moves later.'],
      ['+Show her the two curves: steps rise first, pain falls after', 'Right. Progress is what she can do.'],
      ['-Add gabapentin and rest the foot for a week, then try once more', 'Rest would undo two weeks.'],
      ['-Repeat the MRI', 'A scan says "we doubt it".'],
    ]),
    step('At 4 months she cheers again. At 7 months, after a stomped toe, the foot turns blue and burns.', [], [
      ['-Crutches and an urgent surgeon', 'Back to week one.'],
      ['-Wait a month to see whether it settles by itself', 'The first days are the easy ones to win.'],
      ['-Tell her that the therapy failed', 'A relapse is common, and it is treatable.'],
      ['+Start the home plan the same day', 'Right. About 3 in 10 relapse, mostly within 6 months, and they know what to do.'],
    ]),
  ], 'Name it, say the foot is safe, take the crutches away. Steps come first, pain falls later, and a relapse gets the same plan on day one.', ['crps', 'sherry99']),
];

const notConfirmed: string[] = [
  'The fever threshold of the 2015 Jones rule is 38.0 °C for moderate and high risk in three reviews that reprint the statement; the CDC page prints 38.5 °C for both groups. The statement itself was not opened.',
  'The peak of anti-DNase B is given as 4 to 6 weeks by one laboratory page; other texts say 6 to 8 weeks. The drawing in the strep clock uses a middle course.',
  'The 2009 AHA prevention statement and the WHO 2024 guideline were read in official or society summaries, not in full.',
  'Response to colchicine, IL-1 blockers and steroid in the tools is a teaching model scaled to the trials and labels named there.',
  'CNO response shares come from patient records, not from randomized trials.',
  'General statements without a number of their own (cytokine balance in CNO, calcium and dental checks with pamidronate, chorea returning with pregnancy or hormones, autosomal dominant inheritance of Marfan syndrome) are standard teaching and were not looked up one by one.',
  'Southwick angles for slipped epiphysis were not confirmed and are left out; the grade by thirds is used.',
  'The amyloid study gives risk of death across eight SAA bands. The course drawn in the amyloid tool is a model between its published points.',
];

export const DOMAIN: Domain = {
  sources,
  topics: [limp, fev, cno, arf, flex],
  questions: [...limpQ, ...fevQ, ...cnoQ, ...arfQ, ...flexQ],
  flashcards: [...limpC, ...fevC, ...cnoC, ...arfC, ...flexC],
  cases: [...limpK, ...fevK, ...cnoK, ...arfK, ...flexK],
  notConfirmed,
};
