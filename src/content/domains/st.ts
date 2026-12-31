import type { CaseFile, CaseStep, Domain, Fact, Flashcard, Question, Source, Topic } from '../types';

// The first look at a painful joint: the pattern, the hands-on examination, the fluid, the hot joint.
const S = (id: string, label: string, year: number, url: string, note?: string): Source => ({ id: `st-${id}`, label, year, url, ...(note ? { note } : {}) });
const F = (title: string, body: string, src: string[], extra: Pick<Fact, 'varies' | 'updated'> = {}): Fact => ({ title, body, src: src.map((s) => `st-${s}`), ...extra });
const Q = (topic: string, n: number, stem: string, choices: string[], answer: number, why: string, src: string[]): Question => ({ id: `${topic}-${n}`, topic, stem, choices, answer, why, src: src.map((s) => `st-${s}`) });
const C = (topic: string, cards: [string, string][]): Flashcard[] => cards.map(([front, back], i) => ({ id: `fc-${topic}-${i + 1}`, topic, front, back }));
type D = [string, string, ('high' | 'low')?];
/** A case step. The first letter of a choice marks it: "+" correct, "-" not. */
const step = (prompt: string, rows: D[], choices: [string, string][]): CaseStep => ({
  prompt, ...(rows.length ? { data: rows.map(([label, value, flag]) => ({ label, value, ...(flag ? { flag } : {}) })) } : {}),
  choices: choices.map(([t, feedback]) => ({ text: t.slice(1), feedback, ...(t[0] === '+' ? { correct: true } : {}) })),
});
const K = (topic: string, n: number, title: string, setting: string, steps: CaseStep[], takeaway: string, src: string[]): CaseFile => ({ id: `case-${topic}-${n}`, topic, title, setting, steps, takeaway, src: src.map((s) => `st-${s}`) });

const sources: Source[] = [
  S('poly23', 'Polyarticular joint pain in adults: evaluation and differential diagnosis. Am Fam Physician 2023', 2023, 'https://www.aafp.org/pubs/afp/issues/2023/0100/polyarticular-joint-pain.html', 'review'),
  S('stiff', 'van Nies JA and others. Reappraisal of the diagnostic and prognostic value of morning stiffness in arthralgia and early arthritis. Arthritis Res Ther 2015', 2015, 'https://doi.org/10.1186/s13075-015-0616-3', 'abstract only'),
  S('visser', 'Visser H and others. How to diagnose rheumatoid arthritis early: a prediction model for persistent (erosive) arthritis. Arthritis Rheum 2002', 2002, 'https://doi.org/10.1002/art.10117', 'abstract only'),
  S('parvo', 'Servey JT and others. Clinical presentations of parvovirus B19 infection. Am Fam Physician 2007', 2007, 'https://www.aafp.org/pubs/afp/issues/2007/0201/p373.html', 'review'),
  S('chik', 'Amaral JK and others. Chronic chikungunya arthritis and rheumatoid arthritis: what they have in common. Am J Med 2020', 2020, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7385732', 'review'),
  S('pgals13', 'Foster HE, Jandial S. pGALS: paediatric gait, arms, legs and spine, a simple examination of the musculoskeletal system. Pediatr Rheumatol 2013', 2013, 'https://doi.org/10.1186/1546-0096-11-44'),
  S('jama07', 'Margaretten ME and others. Does this adult patient have septic arthritis? JAMA 2007', 2007, 'https://doi.org/10.1001/jama.297.13.1478', 'abstract only'),
  S('dgi', 'CDC. Sexually transmitted infections treatment guidelines: gonococcal infections among adolescents and adults', 2021, 'https://www.cdc.gov/std/treatment-guidelines/gonorrhea-adults.htm'),
  S('squeeze', 'van den Bosch WB and others. The diagnostic accuracy of the squeeze test to identify arthritis. Ann Rheum Dis 2015', 2015, 'https://doi.org/10.1136/annrheumdis-2014-207202', 'abstract only'),
  S('effus', 'Clinical tests for knee effusion: systematic review of reliability and accuracy (PMC4823277)', 2016, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4823277'),
  S('usknee', 'Meyer R and others. Ultrasound versus physical examination in assessing knee effusions: meta-analysis. J Ultrasound Med 2022', 2022, 'https://doi.org/10.1002/jum.15676', 'abstract only'),
  S('knee00', 'Acute knee effusions: a systematic approach to diagnosis. Am Fam Physician 2000', 2000, 'https://www.aafp.org/pubs/afp/issues/2000/0415/p2391.html', 'review'),
  S('pgals06', 'Foster HE and others. Musculoskeletal screening examination (pGALS) for school-age children. Arthritis Rheum 2006', 2006, 'https://doi.org/10.1002/art.22230', 'abstract only'),
  S('gals', 'Doherty M and others. The GALS locomotor screen. Ann Rheum Dis 1992', 1992, 'https://doi.org/10.1136/ard.51.10.1165', 'abstract only'),
  S('spine', 'Chilton-Mitchell L and others. Normative values for the BASMI in a UK population. Rheumatology 2013', 2013, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3798717'),
  S('axlr', 'Rudwaleit M, Feldtkeller E, Sieper J. Easy assessment of axial spondyloarthritis at the bedside. Ann Rheum Dis 2006', 2006, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC1798277'),
  S('band', 'Synovial fluid analysis: collection, handling and interpretation (review, PMC7394252)', 2020, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7394252', 'review'),
  S('msd', 'MSD Manual Professional. Classification of synovial effusions', 2026, 'https://www.msdmanuals.com/professional/multimedia/table/classification-of-synovial-effusions'),
  S('nbk', 'Synovial fluid analysis. In: Clinical Methods, 3rd edition. NCBI Bookshelf NBK274', 1990, 'https://www.ncbi.nlm.nih.gov/books/NBK274/', 'textbook chapter'),
  S('shmer', 'Shmerling RH and others. Synovial fluid tests: what should be ordered? JAMA 1990', 1990, 'https://pubmed.ncbi.nlm.nih.gov/2198352/', 'abstract only'),
  S('carp', 'Carpenter CR and others. Evidence-based diagnostics: adult septic arthritis. Acad Emerg Med 2011', 2011, 'https://doi.org/10.1111/j.1553-2712.2011.01121.x', 'abstract only'),
  S('afp21', 'Earwood JS and others. Septic arthritis: diagnosis and treatment. Am Fam Physician 2021', 2021, 'https://www.aafp.org/pubs/afp/issues/2021/1200/p589.html', 'review'),
  S('doac', 'Yui JC and others. Arthrocentesis and joint injection in patients receiving direct oral anticoagulants. Mayo Clin Proc 2017', 2017, 'https://doi.org/10.1016/j.mayocp.2017.04.007', 'abstract only'),
  S('crys07', 'Shah K and others. Does the presence of crystal arthritis rule out septic arthritis? J Emerg Med 2007', 2007, 'https://doi.org/10.1016/j.jemermed.2006.07.019', 'abstract only'),
  S('crys12', 'Papanicolas LE and others. Concomitant septic arthritis in crystal monoarthritis. J Rheumatol 2012', 2012, 'https://doi.org/10.3899/jrheum.110368', 'abstract only'),
  S('king', 'The past, present and future of Kingella kingae detection in pediatric osteoarthritis (review, PMC9777514)', 2022, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9777514', 'review'),
  S('lipo', 'Lipohaemarthrosis of the knee as a sign of fracture (PMC5024930)', 2016, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5024930'),
  S('inj23', 'Joint and soft tissue injections. Am Fam Physician 2023', 2023, 'https://www.aafp.org/pubs/afp/issues/2023/0800/joint-soft-tissue-injections.html', 'review'),
  S('hexa21', 'Triamcinolone hexacetonide and acetonide in juvenile idiopathic arthritis: duration of response. Pediatr Rheumatol 2021', 2021, 'https://doi.org/10.1186/s12969-021-00520-6'),
  S('hexa03', 'Zulian F and others. Intra-articular triamcinolone hexacetonide and acetonide in oligoarticular juvenile arthritis. Rheumatology 2003', 2003, 'https://doi.org/10.1093/rheumatology/keg358', 'abstract only'),
  S('tka23', 'Intra-articular steroid injection within 3 months before knee replacement and joint infection: meta-analysis (PMC9972619)', 2023, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9972619'),
  S('rest', 'Weitoft T, Ronnblom L. Glucocorticoid resorption after intra-articular treatment of the knee in resting and mobile patients. Ann Rheum Dis 2006', 2006, 'https://doi.org/10.1136/ard.2005.041525', 'abstract only'),
  S('sanjo', 'Ravn C and others. Guideline for management of septic arthritis in native joints (SANJO). J Bone Jt Infect 2023', 2023, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9901514'),
  S('abram', 'Abram SG and others. Mortality and adverse joint outcomes following septic arthritis of the native knee. Lancet Infect Dis 2020', 2020, 'https://doi.org/10.1016/S1473-3099(19)30419-0', 'abstract only'),
  S('gjika', 'Gjika E and others. Two versus four weeks of antibiotic after drainage for native joint bacterial arthritis. Ann Rheum Dis 2019', 2019, 'https://doi.org/10.1136/annrheumdis-2019-215116', 'abstract only'),
  S('ucsf', 'UCSF Infectious Diseases Management Program. Bone and joint infections without hardware, adults', 2026, 'https://idmp.ucsf.edu/guidelines-empiric-therapy-categories/bone-joint-infections-without-hardware'),
  S('pids', 'Woods CR and others. PIDS and IDSA 2023 guideline on acute bacterial arthritis in pediatrics. J Pediatric Infect Dis Soc 2024', 2024, 'https://doi.org/10.1093/jpids/piad089', 'abstract, with recommendations read on a guideline summary page'),
  S('afpkid', 'Acute bacterial arthritis in children: guideline summary. Am Fam Physician 2024', 2024, 'https://aafp.org/pubs/afp/issues/2024/1200/practice-guidelines-acute-bacterial-arthritis-children.html', 'summary of the PIDS and IDSA guideline'),
  S('tch', 'Texas Children\'s Hospital. Acute hematogenous osteomyelitis and septic arthritis guideline', 2025, 'https://www.texaschildrens.org/sites/tc/files/uploads/documents/outcomes/standards/AHO_SA%20Guideline%202025%20FINAL.pdf'),
  S('koch99', 'Kocher MS and others. Differentiating between septic arthritis and transient synovitis of the hip in children. J Bone Joint Surg Am 1999', 1999, 'https://doi.org/10.2106/00004623-199912000-00002', 'abstract only'),
  S('koch04', 'Kocher MS and others. Validation of a clinical prediction rule for septic arthritis of the hip in children. J Bone Joint Surg Am 2004', 2004, 'https://doi.org/10.2106/00004623-200408000-00005', 'abstract only'),
  S('luhm', 'Luhmann SJ and others. Septic arthritis and transient synovitis of the hip with clinical prediction algorithms. J Bone Joint Surg Am 2004', 2004, 'https://doi.org/10.2106/00004623-200405000-00011', 'abstract only'),
  S('caird', 'Caird MS and others. Factors distinguishing septic arthritis from transient synovitis of the hip in children. J Bone Joint Surg Am 2006', 2006, 'https://doi.org/10.2106/JBJS.E.00216', 'abstract only'),
  S('sultan', 'Sultan J, Hughes PJ. Septic arthritis or transient synovitis of the hip in children: the value of prediction algorithms. J Bone Joint Surg Br 2010', 2010, 'https://doi.org/10.1302/0301-620X.92B9.24286', 'abstract only'),
  S('dexa', 'Delgado-Noguera MF and others. Corticosteroids for septic arthritis in children. Cochrane Database Syst Rev 2018', 2018, 'https://doi.org/10.1002/14651858.CD012125.pub2', 'abstract only'),
  S('lyme', 'CDC. Clinical care and treatment of Lyme arthritis', 2026, 'https://www.cdc.gov/lyme/hcp/clinical-care/lyme-arthritis.html'),
  S('lymeknee', 'Grant DS and others. Validation of septic knee monoarthritis prediction rule in a Lyme disease endemic area. Pediatr Emerg Care 2022', 2022, 'https://doi.org/10.1097/PEC.0000000000002455', 'abstract only'),
  S('lymemap', 'Surveillance for Lyme disease after a revised case definition, United States, 2022. MMWR 2024', 2024, 'https://www.cdc.gov/mmwr/volumes/73/wr/mm7306a1.htm'),
  S('pji', 'Parvizi J and others. The 2018 definition of periprosthetic hip and knee infection. J Arthroplasty 2018', 2018, 'https://doi.org/10.1016/j.arth.2018.02.078', 'abstract only'),
  S('rabbit', 'Smith RL and others. The effect of antibiotics on the destruction of cartilage in experimental infectious arthritis. J Bone Joint Surg Am 1987', 1987, 'https://stanfordhealthcare.org/publications/139/139753.html', 'abstract only; animal study'),
];

/* ───────────── 1. joint-pattern ───────────── */
const pat: Topic = {
  id: 'joint-pattern', name: 'Which joints, how many, how long', short: 'Pattern', pillar: 'start', hue: 204, icon: 'ScanSearch',
  oneLiner: 'Five questions turn "my joints hurt" into a short list, before any blood test.',
  bigIdeas: [
    'First decide where the pain lives: in the joint, beside it, or somewhere else.',
    'Then ask whether the joint is inflamed. Swelling, warmth and long stiffness say yes; pain only with use says no.',
    'Count the joints, time the weeks, and check both sides. Number, tempo and symmetry sort most patients.',
    'One hot joint is infection until fluid says otherwise. The pattern never overrules that.',
    'The answer often sits outside the joint: skin, nails, eyes, mouth, gut, chest, urine.',
    'A child may not complain of pain. Limp, lost skills, morning slowness and mood carry the message.',
  ],
  tools: ['pattern-reader', 'stiff-clock', 'clue-board'],
  facts: [
    F('The words', '- Arthralgia: joint pain with nothing to see or feel. Arthritis: a joint that is swollen, or painful and limited, from inflammation.\n- Synovitis: an inflamed joint lining. Effusion: extra fluid in the joint.\n- Periarticular: from the bursa, tendon or enthesis (where tendon meets bone).\n- Axial: spine and sacroiliac joints. Peripheral: limbs.\n- Dactylitis: a whole swollen finger or toe.', ['poly23', 'pgals13']),
    F('Count them', '- Mono: 1 joint. Oligo: 2 to 4. Poly: 5 or more.\n- One joint: infection, crystals, injury or bleeding first.\n- Two to four large joints, lopsided: spondyloarthritis, reactive arthritis, Lyme, sarcoid, juvenile arthritis.\n- Five or more: rheumatoid, psoriatic, lupus, viral, polyarticular gout.\nCount what you find with your fingers, not only what hurts.', ['poly23']),
    F('Time them', 'Six weeks is the usual line between acute and chronic. No consensus supports it; it comes from the criteria for rheumatoid arthritis.\n- Under 6 weeks: virus, crystals, bacteria, rheumatic fever, serum sickness.\n- Over 6 weeks: a disease that is likely to stay.\nDo not wait out six weeks with a clearly swollen joint. Refer early.', ['poly23'], { varies: true }),
    F('The three tempos', '- Migratory: one joint settles as the next flares, over days. Think rheumatic fever, gonococcus, early Lyme, viral illness.\n- Additive: new joints join and the old ones stay. Think rheumatoid or psoriatic arthritis.\n- Intermittent: full attacks with healthy gaps. Think gout, CPPD, palindromic rheumatism, periodic fevers ([[periodic-fevers]]).', ['poly23', 'dgi']),
    F('Which joints', '- MCP, PIP, wrist, MTP on both sides: rheumatoid arthritis.\n- DIP: osteoarthritis (hard Heberden nodes), psoriatic arthritis (soft, with nail change), gout.\n- Thumb base, knee, hip, big toe: osteoarthritis.\n- Big toe base, midfoot, ankle: gout.\n- MCP 2 and 3 with hooks on film: iron overload ([[cppd]]).\n- Heels and lower back: spondyloarthritis ([[axspa-diagnosis]]).', ['poly23']),
    F('Inflamed or worn?', '- Inflamed: worst after rest, better with movement; stiff an hour or more; warm, soft swelling; may wake the person at night.\n- Mechanical: worst with use and at the end of the day; stiff for minutes; cool, hard or no swelling.\n- Gelling is stiffness after sitting. Short gelling is common in osteoarthritis.', ['poly23']),
    F('What stiffness is worth', 'Less than teachers say. In 1,641 people with joint pain, stiffness of 60 minutes or more raised the odds of finding arthritis only 1.5 to 2.2 times, and the test alone was barely better than a coin (AUC 0.52 to 0.57). In people who already had arthritis, 30 minutes was the best cut for rheumatoid disease. Ask for it, then examine.', ['stiff']),
    F('Will it stay?', 'In 524 new patients followed for two years, seven items at the first visit told lasting from passing arthritis (AUC 0.84): weeks of symptoms, stiffness of an hour or more, 3 or more joints, squeeze pain across the toes on both sides, rheumatoid factor, anti-CCP, erosions.', ['visser']),
    F('Look past the joints', '- Nail pits, plaques in scalp or navel: [[psoriatic-arthritis]].\n- Red painful eye, bowel trouble: [[gut-eye-joint]].\n- Sun rash, mouth ulcers, chest pain, foamy urine: [[lupus-diagnosis]].\n- Pustules on the limbs with sore tendons: gonococcus.\n- White, then blue fingers in the cold: [[raynaud]].\n- Purple shins, belly pain in a child: [[iga-vasculitis]].\n- Tender shin lumps and swollen ankles: [[sarcoid-joints]].', ['poly23', 'dgi']),
    F('Viral arthritis', '- Parvovirus: PIP, MCP and wrists on both sides in adults, often after a sick child. IgM is 89% sensitive and 99% specific. It usually clears in 3 weeks and can last months.\n- Chikungunya: fever and severe pain after travel; over 40% still have arthritis after 3 months.\n- Also hepatitis B and C, HIV, rubella. Ask about travel, children and new partners.', ['parvo', 'chik', 'poly23']),
    F('Red flags', '- One hot joint with or without fever.\n- Cannot bear weight.\n- Fever with a new murmur, rash or pustules.\n- Weight loss, night sweats, bone pain away from the joint.\n- New weakness, numb saddle area, bladder change.\n- Headache or sight change over age 50 ([[giant-cell-arteritis]]).\n- In a child also: pale, bruised, big nodes or spleen, waking every night, or a story that does not fit the findings.', ['pgals13', 'jama07']),
    F('Children', 'A missing complaint of pain does not exclude arthritis. Ask the parents about:\n- slowness in the morning that wears off by noon\n- asking to be carried, trouble on stairs, giving up sport\n- change in writing, play, sleep or temper\nHip disease is felt in the thigh or knee, so examine the hip in every child with knee pain ([[limping-child]]). Arthritis for 6 weeks before age 16 with no other cause is juvenile arthritis ([[jia-types]]).', ['pgals13']),
    F('Blood tests come last', 'A pattern gives a test its meaning. Rheumatoid factor is positive in over 25% of healthy people past 85, and negative in about 30% of those with established rheumatoid arthritis. A low ANA (1:40) turns up in about 30% of healthy people. Without swelling or another sign, these results mislead ([[autoantibodies]]).', ['poly23']),
  ],
  traps: [
    'Calling every sore joint arthritis. Pain without swelling, warmth or lost range is arthralgia.',
    'Ordering a "rheumatology panel" before counting the joints.',
    'Taking 20 minutes of stiffness as proof against inflammation.',
    'Explaining one hot joint by an old diagnosis of gout or rheumatoid arthritis.',
    'Filming a child’s sore knee and never moving the hip.',
    'Stopping at the hands: feet, heels, spine and nails hold half the clues.',
  ],
};
const patQ: Question[] = [
  Q('joint-pattern', 1, 'A 34-year-old daycare worker has had pain and swelling of PIP and MCP joints and both wrists for 12 days. A rash went through her classroom. She feels stiff for an hour each morning. What does the pattern suggest first?', ['Early rheumatoid arthritis', 'Parvovirus arthritis', 'Psoriatic arthritis', 'Hand osteoarthritis'], 1, 'Same joints as rheumatoid arthritis, but 12 days old and after contact with sick children: parvovirus, proved by IgM. Rheumatoid arthritis can start like this, so see her again if swelling lasts beyond 6 weeks. Psoriatic disease would favor DIP joints or whole digits, and osteoarthritis does not appear in 12 days.', ['parvo', 'poly23']),
  Q('joint-pattern', 2, 'Which history fits a migratory tempo?', ['Wrists sore since March, knees since May, both still sore', 'A big toe attack every few months, well in between', 'Knee on Monday, better by Thursday as the ankle swells', 'Both hips worse each year, worst after a long walk'], 2, 'Migratory means that the first joint clears while the next one flares, within days. New joints added to old ones is additive, separate attacks with healthy gaps is intermittent, and slow loss with use is mechanical disease.', ['poly23']),
  Q('joint-pattern', 3, 'A 29-year-old man has a swollen right knee and left ankle, a sausage-like toe and heel pain for 2 months. He had bloody diarrhea last summer. Which group of diseases leads?', ['Spondyloarthritis', 'Rheumatoid arthritis', 'Polyarticular gout', 'Systemic lupus'], 0, 'Few joints, legs more than arms, lopsided, with dactylitis, heel pain and a gut clue: spondyloarthritis. Rheumatoid arthritis is symmetric and does not cause heel enthesitis or dactylitis as its main sign. Gout attacks settle in days to weeks, and lupus rarely swells a whole toe.', ['poly23']),
  Q('joint-pattern', 4, 'A person with new joint pain reports 75 minutes of morning stiffness. No joint has been examined yet. How much does this answer tell you by itself?', ['It proves an inflamed joint', 'It rules out osteoarthritis', 'It is worth nothing at all', 'It raises the odds only a little'], 3, 'In three cohorts, 60 minutes or more raised the odds of arthritis 1.5 to 2.2 times with an AUC of 0.52 to 0.57. That is a small push, not proof and not zero. The hands-on examination decides.', ['stiff']),
  Q('joint-pattern', 5, 'A 3-year-old boy has asked to be carried downstairs each morning for 5 weeks. By lunch he runs. He says nothing hurts. His left knee is swollen and lacks 10 degrees of extension. What do you make of it?', ['Growing pains, since he says nothing hurts', 'A normal variant that he will outgrow by school', 'Inflammatory arthritis until shown otherwise', 'Behavior change after a new sibling'], 2, 'Morning slowness that wears off, a swollen knee and lost range mean arthritis even with no complaint of pain. Growing pains come at night with a normal daytime examination. Normal variants do not swell a joint.', ['pgals13']),
  Q('joint-pattern', 6, 'A 67-year-old woman has hard, bony bumps at the end joints of four fingers, stiffness for 10 minutes and pain after gardening. What would you add?', ['Rheumatoid factor and anti-CCP', 'ANA and complement levels', 'An MRI of both hands', 'Nothing beyond a good examination'], 3, 'Heberden nodes, brief stiffness and pain with use are osteoarthritis at the bedside. Rheumatoid factor and ANA are often positive by chance at her age and would only confuse. MRI adds nothing to a clear picture.', ['poly23']),
  Q('joint-pattern', 7, 'A 22-year-old woman has 4 days of pain that moved from wrist to knee, sore tendons on the back of the hand and six small pustules on her forearms and shins. Which test should not be missed?', ['Gonococcal tests from throat, rectum and genital sites', 'HLA-B27 and films of the pelvis, heels and lower spine', 'Anti-CCP and hand films', 'Serum urate during the attack'], 0, 'Moving joint pain, tenosynovitis and pustules on the limbs is the arthritis-dermatitis form of disseminated gonococcal infection. Mucosal sites are tested even without local symptoms, with blood and joint fluid cultures. HLA-B27, anti-CCP and urate would send you the wrong way.', ['dgi']),
];
const patCards = C('joint-pattern', [
  ['Arthralgia or arthritis?', 'Arthralgia: pain only. Arthritis: swelling, or pain with lost movement, from inflammation'],
  ['Mono, oligo, poly', '1 joint; 2 to 4 joints; 5 or more joints'],
  ['Six weeks', 'The usual line between acute and chronic arthritis. A convention, not a reason to wait'],
  ['Migratory arthritis', 'One joint clears as the next flares, over days: rheumatic fever, gonococcus, early Lyme, viruses'],
  ['Additive arthritis', 'New joints join while the old ones stay swollen: rheumatoid, psoriatic'],
  ['Intermittent arthritis', 'Attacks with full recovery between them: gout, CPPD, palindromic rheumatism'],
  ['Morning stiffness of 60 minutes or more', 'Odds of true arthritis up 1.5 to 2.2 times in people with joint pain; AUC 0.52 to 0.57'],
  ['DIP joints: three causes', 'Osteoarthritis (hard nodes), psoriatic arthritis (soft, nail change), gout'],
  ['Parvovirus in an adult', 'Hands and wrists on both sides after contact with a sick child; usually gone in 3 weeks'],
  ['Hidden arthritis in a child', 'Morning slowness, asking to be carried, lost skills, temper; pain may never be mentioned'],
]);
const patCases: CaseFile[] = [
  K('joint-pattern', 1, 'She stopped skipping', 'Pediatric clinic, Riviera Beach. Imani, 4, lives with her grandmother, who works nights. Medicaid.', [
    step('For 2 months Imani has been slow and cross until mid-morning. She no longer skips. She denies pain. What do you ask next?', [['Temperature', '98.2 °F (36.8 °C)'], ['Weight', 'steady on her curve']], [
      ['-How bad is the pain from 0 to 10?', 'She denies pain, and a 4-year-old cannot use the scale well. Function tells more.'],
      ['+What can she no longer do in the morning?', 'Lost skills and their time of day are the language of arthritis at this age.'],
      ['-Has anything at preschool made her sad or angry?', 'Fair later, but morning-only trouble that lifts by noon points to joints first.'],
      ['-Is there rheumatoid arthritis in the family?', 'It rarely changes the odds in a child. What she can do matters more.'],
    ]),
    step('She needs help with stairs at 8 am and climbs the slide at noon. What do you examine?', [], [
      ['-The knee that grandmother thinks looks big', 'Look there, but a single joint examined alone misses silent ones.'],
      ['-Only her gait today, since she is shy and tires fast', 'Gait is a start. It cannot show a stiff wrist or a swollen ankle.'],
      ['+All joints, with a quick head-to-toe screen', 'A screen takes about 2 minutes and finds joints that nobody mentioned.'],
      ['-Nothing yet: order an ANA first', 'ANA does not diagnose arthritis. Swelling does.'],
    ]),
    step('The left knee is warm with an effusion and lacks 15 degrees of extension. The right ankle is swollen too. All else is normal. How do you name the pattern?', [['Swollen joints', '2', 'high'], ['Duration', '8 weeks', 'high'], ['CRP', '4 mg/L']], [
      ['+Chronic oligoarthritis, lopsided', 'Two joints, over 6 weeks, not symmetric. A normal CRP does not argue against it.'],
      ['-Acute polyarthritis', 'It is neither under 6 weeks nor 5 joints.'],
      ['-Arthralgia', 'There is swelling and lost range, so this is arthritis.'],
      ['-Mechanical knee pain', 'Morning-worst trouble with a warm effusion is inflammatory.'],
    ]),
    step('What must be arranged within days to weeks, even though her eyes look fine?', [], [
      ['-A brain MRI', 'Nothing points there.'],
      ['-A bone marrow test, to rule out leukemia', 'Only if blood counts, bone pain or night waking raise concern. Hers are normal.'],
      ['-Six more weeks of watching', 'She already has 8 weeks of disease and is losing extension.'],
      ['+A slit-lamp eye examination', 'Uveitis in juvenile arthritis is silent. Screening finds it before sight is lost.'],
    ]),
    step('Two years later she has had one knee injection and is well. Grandmother asks what to watch for.', [['Leg length', 'equal']], [
      ['-A fever above 102 °F', 'Fever belongs to other illness in this form of arthritis.'],
      ['-Redness and heat over a joint, or a skin rash with fever', 'Joints in juvenile arthritis are rarely red.'],
      ['+Morning slowness, a limp, or a skill that goes missing', 'The first signs will come back as the return of her first story.'],
      ['-A new positive blood test', 'No routine blood test tells a flare in her.'],
    ]),
  ], 'In a small child the pattern is read from lost skills and time of day. Two swollen joints for 8 weeks is a diagnosis in progress, whatever the blood tests say.', ['pgals13']),
  K('joint-pattern', 2, 'Four opinions about one pair of hands', 'Community health center, Belle Glade. Mr. Alvarez, 52, packs vegetables. He brings four lab reports.', [
    step('He has had swollen, stiff hands for 5 months. One report shows a rheumatoid factor just above normal and an ANA of 1:40. How do you read them first?', [['RF', '18 IU/mL (normal under 14)', 'high'], ['ANA', '1:40']], [
      ['+I put them aside and count his joints', 'Low results like these are common in healthy people. The pattern gives them meaning.'],
      ['-The two results together make rheumatoid arthritis likely', 'Neither is specific at this level.'],
      ['-The ANA means early lupus', 'A titer of 1:40 is found in about 30 of 100 healthy people.'],
      ['-Repeat both tests to be sure', 'A repeat would be as vague as the first.'],
    ]),
    step('You find soft swelling at the DIP joints of the right index and ring fingers and the PIP of the left middle finger. The right fourth toe is swollen from base to tip. What stands out?', [['Swollen finger joints', '3', 'high'], ['Swollen digit', 'right 4th toe', 'high'], ['Stiffness', '50 minutes', 'high']], [
      ['-The classic small-joint spread of rheumatoid arthritis', 'Rheumatoid arthritis spares DIP joints and is symmetric.'],
      ['+Soft DIP swelling and a whole swollen toe', 'Together they point to psoriatic arthritis.'],
      ['-Heberden nodes', 'Those are hard and cool, not soft.'],
      ['-A normal aging hand', 'Soft swelling is never normal.'],
    ]),
    step('He says he has no skin disease. Where do you look?', [], [
      ['-I take his word for it and move on to the X-rays', 'Many people do not know that scalp flakes or a navel patch count.'],
      ['-Only elbows and knees', 'Good places, but hidden ones carry more in this setting.'],
      ['+Scalp, navel, cleft of the buttocks, nails', 'The four hiding places. He has a scaly navel and pits in three nails.'],
      ['-His palms, for a contact rash', 'Work rashes do not swell DIP joints.'],
    ]),
    step('He asks why the first doctor called it rheumatoid. What do you say?', [], [
      ['-The laboratory made an error', 'The results were right. Their weight was wrong.'],
      ['-Both diseases are treated the same', 'Some drugs overlap, others do not, and the follow-up differs.'],
      ['-You had rheumatoid first and it changed', 'Nothing supports a change of disease.'],
      ['+A weak antibody was read before the joints were', 'Honest, kind and exact. He agrees to see rheumatology this month.'],
    ]),
  ], 'Count and feel the joints, then look for the hiding places of psoriasis. A weak rheumatoid factor never outvotes soft DIP joints and a sausage toe.', ['poly23']),
];

/* ───────────── 2. joint-exam ───────────── */
const exm: Topic = {
  id: 'joint-exam', name: 'Hands on the joint', short: 'Examination', pillar: 'start', hue: 190, icon: 'Hand',
  oneLiner: 'Look, feel, move. Your fingers can tell fluid from thick lining from bone.',
  bigIdeas: [
    'Look for lost outlines, feel for warmth and swelling, move it yourself, then watch the person use it.',
    'Three textures: fluid shifts, thick lining is boggy, bone is hard and cool.',
    'If active and passive movement are both limited, the joint is at fault. If only active movement hurts, suspect tendon or muscle.',
    'A joint that moves freely without pain in every direction is rarely the source.',
    'No single sign is good enough. A negative squeeze or a missing bulge does not clear a joint.',
    'In children a two-minute screen finds joints that nobody mentioned.',
  ],
  tools: ['swelling-sorter', 'joint-or-not', 'gals-walk'],
  facts: [
    F('The words', '- Active movement: the person moves the joint. Passive: you move it while the muscles rest.\n- Crepitus: grating felt under your hand. Effusion: fluid inside the capsule.\n- Enthesis: where tendon or ligament meets bone. Enthesitis: pain and swelling there.\n- Bursa: a slippery sac outside the joint. Tenosynovitis: an inflamed tendon sheath.\n- Varus: bowed out at the joint. Valgus: knocked in.', ['pgals13', 'poly23']),
    F('Look, feel, move, function', '- Look: compare sides, from the front, side and back. Filled hollows beside the kneecap, knuckle valleys gone, wasted thigh, redness, scars.\n- Feel: back of your hand for warmth, then along the joint line with both thumbs.\n- Move: active first, then passive to the end of range.\n- Function: fist, pinch, button, stand from a chair, walk.', ['pgals13']),
    F('Three textures', '- Fluid: smooth, tense or wobbling. Press one side and the other side rises.\n- Thick lining (synovitis): boggy, like dough over the joint line; it does not shift.\n- Bone: hard, knobbly, cool.\n- Bursa: a soft lump on one side, over the bone, with a joint that moves freely.\n- Tendon sheath: a sausage along the tendon that glides when the finger moves.', ['poly23', 'pgals13']),
    F('Fluid in the knee', '- Bulge (sweep) sign: stroke fluid up the inner side, then down the outer side; watch the inner hollow fill. For small amounts.\n- Patellar tap: squeeze the pouch above, push the kneecap back; it knocks on the bone. Needs roughly 10 to 15 mL.\n- A very tense knee may show neither, because nothing can move.', ['knee00', 'effus']),
    F('How good are the knee signs?', 'Against ultrasound, the floating kneecap test found only 18% of effusions, with 93% specificity in one study. All three signs together found 83 to 86% but were right in only 35 to 47% of knees without fluid. Ultrasound beats the hand. When the answer changes the plan, scan or tap.', ['effus', 'usknee']),
    F('The squeeze test', 'Press the row of knuckles, or the balls of the toes, from side to side.\n- MCP: sensitivity 53%, specificity 82%; positive ratio 3.0, negative 0.6.\n- MTP: sensitivity 54%, specificity 74%; ratios 2.1 and 0.6.\nAbout half of people with swollen knuckles have no pain on squeezing. Follow it with each joint between finger and thumb.', ['squeeze']),
    F('Joint, tendon or referred', '- Joint (capsular): active and passive equally limited, painful at the end in most directions.\n- Tendon or muscle: passive full, active weak or painful, worse against resistance, in one direction.\n- Referred: the sore place moves freely and is not tender; the source is one joint up, or the spine or belly.\nHip pain to the knee is the classic trap ([[soft-tissue]]).', ['pgals13']),
    F('Entheses and dactylitis', 'Press the heel at the Achilles, under the heel, the kneecap poles, the shin bump, the outer elbow and the outer hip. In long-standing back pain, heel enthesitis raises the odds of axial spondyloarthritis 3.4 times and dactylitis 4.5 times. A sausage digit is swollen from base to tip, not only at a joint ([[psoriatic-arthritis]]).', ['axlr']),
    F('The spine in one minute', '- Modified Schober: mark 5 cm below and 10 cm above the line between the back dimples. The 15 cm should grow on bending. Healthy people gain a median of 6.5 cm under age 30 and 6 cm later.\n- Back of head to wall: should touch.\n- Side bend: fingertips down the thigh, compare sides.\nReadings and scores: [[axspa-spine]].', ['spine']),
    F('GALS for adults', 'Gait, arms, legs, spine: a screen of a few minutes for anyone with aches. Ask about pain or stiffness, dressing and stairs. Then watch the walk, make fists, pinch, reach behind the head, squeeze knuckles and toes, bend knees, roll hips, bend forward. Any abnormal part gets the full examination.', ['gals']),
    F('pGALS for children', 'Built for school age and usable in younger ones as a copy-me game. It adds heels and toes walking, palms and backs of hands together, looking at the ceiling, and opening the mouth wide. In 65 children it was 97 to 100% sensitive and 98 to 100% specific, and took 2 minutes. The adult version missed trouble in 18% of children, mostly ankle, foot and jaw.', ['pgals06', 'pgals13']),
    F('The hip in a child', 'Lay the child flat, bend hip and knee to a right angle, and swing the foot outward: that is internal rotation. Compare sides. It is the first movement lost in an irritable hip. A teenager whose hip turns outward as it bends may have a slipped growth plate: no walking, film both hips the same day ([[limping-child]]).', ['pgals13']),
    F('Normal in children', '- Toe walking: common up to 3 years.\n- Bow legs: usually gone by 18 months.\n- Knock knees: greatest near 4 years, gone by 7.\n- Flexible flat feet: usually gone by 6.\nRefer when it is one-sided, painful, worsening, past the age, or comes with short stature or lost milestones. A normal variant does not cause a limp.', ['pgals13']),
  ],
  traps: [
    'Feeling through a sleeve or sock. Both sides, bare.',
    'Calling hard, cool finger nodes "synovitis".',
    'Clearing the hands because the squeeze test did not hurt.',
    'Testing active movement only, then blaming the joint for a tendon tear.',
    'Reading equal, swollen ankles as normal because left matches right.',
    'Using flat feet to explain a limp.',
  ],
};
const exmQ: Question[] = [
  Q('joint-exam', 1, 'A 61-year-old man cannot lift his right arm above 60 degrees without pain. When you lift it for him while he relaxes, it goes up fully with little pain. Where is the problem most likely?', ['The shoulder joint itself', 'The rotator cuff tendons', 'The neck', 'The capsule, frozen shoulder'], 1, 'Full passive with poor active movement points to tendon or muscle. A diseased joint or a frozen capsule limits both equally. Neck pain is felt over the shoulder but leaves shoulder movement free.', ['pgals13']),
  Q('joint-exam', 2, 'You stroke the inner side of a knee upward, then the outer side downward, and the inner hollow fills. What have you shown?', ['Thickened joint lining', 'A torn meniscus', 'A small amount of joint fluid', 'Bony overgrowth'], 2, 'This is the bulge sign, the best bedside sign for a small effusion. Thick lining is boggy and does not shift, bone is hard, and a meniscus tear is tested by other means.', ['knee00', 'effus']),
  Q('joint-exam', 3, 'A 38-year-old woman has 6 weeks of hand pain. Squeezing across her knuckles does not hurt. What should you conclude?', ['Feel each knuckle: half of swollen hands pass this test', 'Arthritis of the knuckles is now safely excluded in her', 'She has fibromyalgia', 'She needs an MRI before anything else'], 0, 'Sensitivity of the squeeze is 53% at the MCP joints, with a negative likelihood ratio of 0.6, so a painless squeeze changes little. Two-finger palpation of each joint comes next. MRI may help later if examination and story disagree.', ['squeeze']),
  Q('joint-exam', 4, 'A 7-year-old girl limps and points to her right knee. The knee has no swelling and moves fully. What next?', ['Reassure: growing pains', 'Knee film', 'Knee ultrasound', 'Examine the hip'], 3, 'A normal knee that hurts means the hip until you have moved it. Loss of internal rotation is the first sign. A knee film would delay the diagnosis, and growing pains do not cause a daytime limp.', ['pgals13']),
  Q('joint-exam', 5, 'A plumber has a tense, egg-sized lump in front of the kneecap. The knee bends to 130 degrees with a pull over the lump only. No hollow is filled beside the kneecap. What is this?', ['Knee effusion', 'Bursitis in front of the kneecap', 'Synovitis of the knee', 'Osteoarthritis with spurs'], 1, 'The swelling sits over the bone, outside the joint, and joint movement is nearly free. Effusion and synovitis fill the hollows beside and above the kneecap and limit bending and straightening. Spurs are hard.', ['pgals13', 'poly23']),
  Q('joint-exam', 6, 'Adult GALS was tried in children attending a rheumatology clinic. What did it miss most often?', ['Hip and shoulder disease', 'Knee and elbow disease', 'Ankle, foot and jaw disease', 'Neck and lower back disease'], 2, 'It missed important findings in 18% of children, mostly at the ankle, foot and jaw joint. That is why pGALS adds walking on heels and toes and opening the mouth wide.', ['pgals06']),
  Q('joint-exam', 7, 'A 4-year-old has knock knees, the same on both sides. He runs, climbs and has no pain. What is the best advice?', ['Night splints until the legs are straight again', 'Vitamin D and calcium levels', 'Orthopedic referral this month', 'Normal for his age; it should fade by about 7'], 3, 'Knock knees are greatest near 4 years and usually go by 7. Referral is for one-sided, painful, worsening or persisting change, or with short stature. Splints do not help a normal variant.', ['pgals13']),
];
const exmCards = C('joint-exam', [
  ['Active and passive movement both limited', 'The joint or its capsule'],
  ['Passive full, active painful or weak', 'Tendon or muscle'],
  ['Synovitis to the fingers', 'Boggy, dough-like swelling along the joint line, often warm; it does not shift'],
  ['Bulge sign', 'Fluid stroked out of the inner knee hollow comes back with a stroke on the outer side: a small effusion'],
  ['Patellar tap', 'Kneecap floats and knocks on the femur: needs about 10 to 15 mL or more'],
  ['Squeeze test at the knuckles', 'Sensitivity 53%, specificity 82%. A negative test does not clear the hand'],
  ['Dactylitis', 'A digit swollen from base to tip. Raises the odds of axial spondyloarthritis 4.5 times in back pain'],
  ['Modified Schober', 'Marks 10 cm above and 5 cm below the dimples line; median gain about 6 to 6.5 cm in healthy adults'],
  ['pGALS', 'Gait, arms, legs, spine screen for children: 2 minutes, 97 to 100% sensitive in its first study'],
  ['First hip movement lost', 'Internal rotation'],
]);
const exmCases: CaseFile[] = [
  K('joint-exam', 1, 'A knee that is not the knee', 'Emergency department, West Palm Beach. Mateo, 13, soccer goalkeeper. His uncle brought him and interprets for his mother by phone.', [
    step('Three weeks of left knee pain, worse with running. A knee film elsewhere was normal. He limps with the foot turned out. What do you do first?', [['Weight', '92nd percentile', 'high'], ['Temperature', '98.6 °F (37 °C)']], [
      ['-Repeat the knee film with extra views', 'The knee has been filmed. Ask why it is normal.'],
      ['-A knee brace, crutches and two weeks of rest', 'This would hide the diagnosis.'],
      ['+Lay him down and move both hips', 'Knee pain, normal knee, foot turned out: the hip is the suspect.'],
      ['-Ask for an MRI of the knee', 'Costly, slow, and aimed at the wrong joint.'],
    ]),
    step('As you bend his left hip, the thigh rolls outward by itself. Internal rotation is absent. What does it mean?', [['Internal rotation, right hip', '35 degrees'], ['Internal rotation, left hip', '0 degrees', 'low']], [
      ['+The growth plate of the hip may have slipped', 'Teenager, often heavier, hip rolls out on bending: slipped capital femoral epiphysis.'],
      ['-A pulled groin', 'A strain hurts with resisted movement and does not take away rotation.'],
      ['-A normal finding in goalkeepers, from years of training', 'A side difference of 35 degrees is never training.'],
      ['-Early osteoarthritis', 'Not at 13 without another disease.'],
    ]),
    step('What happens in the next ten minutes?', [], [
      ['-He walks to radiology', 'Each step can worsen the slip.'],
      ['+A stretcher, and films of both hips from the front and side', 'No more weight on the leg. Both sides, because the other may slip too.'],
      ['-Crutches and a clinic visit next week', 'An unstable slip can cut off the blood supply of the head of the femur.'],
      ['-Strong pain relief, then a walking test to see how bad the hip really is', 'Never test a suspected slip by walking.'],
    ]),
    step('The film shows a mild slip on the left. Orthopedics fixes it with a screw that evening. The student asks what lesson to keep.', [], [
      ['-Always film a painful knee twice, a week or more apart', 'The second knee film would have been normal too.'],
      ['-Heavy children have knee pain from weight', 'That thought delays this diagnosis.'],
      ['+A normal knee that hurts sends me to the hip', 'Exactly the step that was missing three weeks ago.'],
      ['-MRI is needed in every limping teenager', 'Hands and two films were enough.'],
    ]),
  ], 'Hip disease speaks through the knee. Internal rotation takes ten seconds and saved this hip.', ['pgals13']),
  K('joint-exam', 2, 'Boggy or bony', 'Rheumatology clinic, Boynton Beach. Mrs. Chen, 63, retired pianist, gives lessons twice a week.', [
    step('Her fingers have thickened over 4 years. For 3 months the right hand has been worse at the knuckles. What do you do with your hands first?', [['Morning stiffness', '70 minutes, was 10', 'high']], [
      ['-Squeeze across the knuckles; if painless, stop', 'Half of swollen hands pass that test.'],
      ['+Feel each joint line between finger and thumb', 'Joint by joint tells bone from lining from fluid.'],
      ['-Test her grip strength in both hands and compare', 'Weak grip has many causes.'],
      ['-Trace the outline on paper', 'Shape does not tell texture.'],
    ]),
    step('End joints: hard, cool knobs. Right MCP 2 and 3: soft, warm, the valleys between them are gone. What do you record?', [['Hard nodes', 'DIP 2 to 5 both hands'], ['Boggy joints', 'right MCP 2, 3', 'high']], [
      ['-Worse osteoarthritis', 'Osteoarthritis does not make knuckles boggy and warm.'],
      ['-Diffuse arthritis of both hands, to be typed later by blood tests', 'Too vague. It hides that there are two processes.'],
      ['+Osteoarthritis at the DIPs and new synovitis at the MCPs', 'Two diseases can share one hand. The new part needs a cause.'],
      ['-Tendon sheath swelling', 'That would run along the finger and glide with it.'],
    ]),
    step('She asks for a test to settle it. Which adds most today?', [], [
      ['-Bone scan', 'Lights up in both processes.'],
      ['-Uric acid', 'Not the leading thought, and normal in many attacks.'],
      ['-Thermography', 'Adds nothing to a warm joint.'],
      ['+Ultrasound of the MCP joints and wrist', 'Shows thick lining and blood flow, and beats the hand for small effusions.'],
    ]),
    step('Ultrasound shows active synovitis. Anti-CCP is high. She starts treatment and in 6 months the knuckles are flat, but the end joints still ache after lessons. What do you say?', [['Swollen joints', '0'], ['Tender DIPs', '4', 'high']], [
      ['-The drug has failed', 'The inflamed joints are quiet. The aching ones were never its target.'],
      ['+The new disease is quiet; the old wear needs its own care', 'Warmth, splints and topical gel for the end joints, same drug for the rest.'],
      ['-The dose is too low; double the drug until every joint is free of pain', 'More immune suppression does not treat bony nodes.'],
      ['-Stop the piano', 'Use does not harm these joints, and playing is what she wants.'],
    ]),
  ], 'Texture decides. Hard and cool is bone, boggy and warm is lining, and one hand can hold both.', ['squeeze', 'usknee', 'poly23']),
];

/* ───────────── 3. joint-fluid ───────────── */
const flu: Topic = {
  id: 'joint-fluid', name: 'Reading joint fluid', short: 'Joint fluid', pillar: 'start', hue: 46, icon: 'Droplets',
  oneLiner: 'Ten minutes with a needle answers what a week of blood tests cannot.',
  bigIdeas: [
    'Tap when infection or crystals are possible, when a new effusion has no cause, and to ease a tense joint.',
    'Four tests carry the answer: count with neutrophils, crystals, Gram stain, culture.',
    'The count moves the odds. It never closes the question at either end.',
    'Crystals prove gout or CPPD. They do not exclude infection in the same joint.',
    'Blood thinners are rarely a reason to wait. Infected skin over the joint is.',
    'Steroid goes in only when infection is off the table, and not within 3 months before a joint replacement.',
  ],
  tools: ['fluid-bench', 'count-odds', 'which-tube', 'inject-plan'],
  facts: [
    F('The words', '- Arthrocentesis: taking fluid from a joint with a needle.\n- Synovial fluid: a filtrate of blood plus hyaluronan, which makes it stringy.\n- Hemarthrosis: blood in the joint. Lipohemarthrosis: blood with marrow fat floating on it.\n- Likelihood ratio: how many times a result multiplies the odds. 1 changes nothing, over 10 or under 0.1 changes a lot.', ['band', 'nbk', 'lipo']),
    F('Who needs a tap', '- Any hot, swollen joint without a proven cause.\n- A known arthritis with one joint out of step.\n- First attack that could be gout or CPPD.\n- A tense effusion that hurts, or blood after injury when it changes care.\n- Before a steroid injection, look at what comes out.', ['afp21', 'knee00']),
    F('Who should wait', '- Cellulitis or broken, infected skin on the needle path: choose another path or ask for help. The fear is carrying germs in.\n- An artificial joint: call the surgeon who looks after it; do not tap it in clinic ([[hot-joint]]).\n- Severe bleeding disorder such as hemophilia: factor first, with hematology.', ['inj23', 'afp21']),
    F('Blood thinners', 'In 1,050 joint procedures at the Mayo Clinic on direct oral anticoagulants, none bled. Earlier warfarin studies found only a small added risk. The authors see no need to hold the drug. A recent review still lists anticoagulation as a relative reason for caution, so use a fine path, press for minutes and explain.', ['doac', 'inj23'], { varies: true }),
    F('Look at it first', '- Normal: clear, up to about 3.5 mL in a knee, string of 5 to 8 cm between needle and slide.\n- Noninflammatory: straw, clear, long string.\n- Inflammatory: yellow, cloudy, print behind it blurs, drips like water because enzymes cut the hyaluronan.\n- Septic: thick, opaque, sometimes pus.\n- Milky or chalky: crystals or cholesterol.', ['band', 'nbk', 'msd']),
    F('The four bands', 'White cells per µL, then neutrophils:\n- Normal: under 200, under 25%.\n- Noninflammatory: 200 to 2,000, under 25%. Osteoarthritis, injury.\n- Inflammatory: 2,000 to 50,000, over 50%. Gout, CPPD, rheumatoid, Lyme.\n- Suspect infection: over 50,000, over 75%.\nThe bands overlap. MSD starts inflammatory at 1,000 and septic at 5,000.', ['band', 'msd'], { varies: true }),
    F('What a count is worth', 'For infection in an adult:\n- under 25,000: likelihood ratio 0.32\n- 25,000 to 50,000: about 1\n- over 50,000: 7.7 (only 50,000 to 100,000: 3.6)\n- over 100,000: 28\n- neutrophils 90% or more: 3.4; under 90%: 0.34\nStart from the odds before the tap. In emergency departments about 27 of 100 single painful joints were infected.', ['jama07', 'carp']),
    F('Why low counts deceive', 'Gonococcus, Lyme, tuberculosis and fungi give lower counts, as does any infection already part-treated. People with few white cells cannot make a high count. In one gout or CPPD series the infected joints all had over 50,000 cells, but that was 4 joints. A low count lowers the odds and never clears a worrying joint.', ['msd', 'jama07', 'crys07']),
    F('Gram stain and culture', 'In nongonococcal infection the Gram stain is positive in 60 to 80% and culture in over 90%. In gonococcal infection, under 50% and 25 to 70%. Another review gives culture up to 82%. A negative Gram stain does not stop antibiotics. Blood culture bottles filled at the bedside help fussy germs grow, above all Kingella in toddlers.', ['afp21', 'poly23', 'king']),
    F('Tests to leave out', 'For telling inflamed from not inflamed, glucose had a sensitivity of 20%, protein was near chance (52% and 56%), and LDH added nothing to the count. Chemistry misleads more than it helps. ANA and rheumatoid factor in the fluid have no use.', ['shmer']),
    F('Tubes and small volumes', '- Sterile tube or culture bottles: first drops.\n- One drop on a slide for Gram stain, one under a cover slip for crystals.\n- Lavender (EDTA): cell count, within an hour. Waiting lowers the count.\n- Green (sodium heparin) for crystals. Lithium heparin and oxalate make false crystals.\nWith only drops: culture, Gram stain and crystals, then the count.', ['nbk', 'band']),
    F('Blood and fat', 'Swelling within 4 to 6 hours of an injury is blood: ligament tear, fracture, kneecap dislocation. Fat floating on blood is a very specific, though not sensitive, sign of a fracture into the joint. Blood without injury: hemophilia, anticoagulant, a tumor of the lining (tenosynovial giant cell tumor), hard use of an arthritic joint.', ['knee00', 'lipo']),
    F('Steroid into the joint', 'Triamcinolone acetonide in adults:\n- knee, shoulder joint, subacromial space, outer hip: 20 mg\n- AC joint or trigger finger: 10 to 20 mg\n20 mg did as well as 40 mg in recent studies. No more often than every 3 months in one joint. Never with infection, fracture or allergy. Expect a sore flare in 3 to 25% and higher sugars for hours to almost 2 weeks. After a knee injection, earlier trials did better with a day of rest.', ['inj23', 'rest'], { updated: 'Updated 2023' }),
    F('Children', 'Triamcinolone hexacetonide lasts longest: 1 mg/kg for knee or hip, 0.5 mg/kg for ankle, wrist or elbow. Against acetonide, response at 6 months was 81 vs 53 of 100 joints, and at 24 months 60 vs 33. Skin over small joints can thin and dimple. Numbing cream, a calm helper and planned sedation by a trained team make it bearable, and several joints fit into one session ([[jia-treatment]]).', ['hexa21', 'hexa03']),
    F('Before a new knee', 'Steroid injection within 3 months before knee replacement raised the odds of an infected prosthesis by 1.26 (95% CI 1.06 to 1.50) in nine studies, and by 1.52 in an earlier review. Ask about surgery plans before you inject.', ['tka23']),
  ],
  traps: [
    'Stopping at crystals and never sending the culture.',
    'Waiting for the INR while a hot joint waits for the needle.',
    'Reading 18,000 cells as safe in a man on steroids and a biologic.',
    'Sending glucose, protein and LDH and forgetting the crystal slide.',
    'Injecting steroid into a joint whose fluid is cloudy and unread.',
    'Leaving the count tube on the bench until the afternoon.',
  ],
};
const fluQ: Question[] = [
  Q('joint-fluid', 1, 'A 70-year-old man on apixaban has a hot, swollen knee since yesterday. What about the apixaban?', ['Hold it for 48 hours, then tap', 'Give a reversal agent, then tap', 'Tap now without holding it', 'Do not tap; treat for gout'], 2, 'In 1,050 joint procedures on direct oral anticoagulants there was no bleeding complication. A hot joint cannot wait two days, reversal brings clotting risk for no gain, and treating for gout without fluid may leave an infection to grow.', ['doac']),
  Q('joint-fluid', 2, 'Joint fluid shows 38,000 cells per µL, 88% neutrophils and needles of urate inside cells. The man has a fever and lives with diabetes. What next?', ['Treat the gout and cancel the pending culture', 'Await the culture and cover for infection', 'Repeat the tap in a week', 'Inject steroid into the knee now'], 1, 'Crystals prove gout, not the absence of bacteria: 1.5 to 5% of crystal joints also grow germs. Fever and diabetes keep the odds up, and 38,000 cells changes them little. Steroid into the joint waits until the culture is clear.', ['crys07', 'crys12', 'carp']),
  Q('joint-fluid', 3, 'You get four drops of fluid from a small wrist. How do you spend them?', ['Culture, Gram stain and a crystal slide', 'Glucose, protein and LDH', 'Cell count and rheumatoid factor', 'All in one EDTA tube for the laboratory to divide'], 0, 'First drops go to culture, one to a slide for Gram stain, one under a cover slip for crystals. Chemistry is the least useful, and EDTA kills the chance of a good culture. A count is the next priority if a few more drops come.', ['nbk', 'shmer']),
  Q('joint-fluid', 4, 'Before the tap you put the chance of infection at 27%. The count is 62,000 per µL (likelihood ratio 7.7). What is the chance now?', ['About 35%', 'About 50%', 'About 95%', 'About 74%'], 3, 'Odds before: 0.27 / 0.73 = 0.37. Times 7.7 = 2.85. Back to a chance: 2.85 / 3.85 = 74%. That is above any sensible threshold to treat, yet 1 in 4 such joints is not infected, so crystals and culture still matter.', ['jama07', 'carp']),
  Q('joint-fluid', 5, 'A 24-year-old skier has a tense knee 2 hours after a fall. The syringe fills with blood, and after a minute shiny yellow drops float on top. What does this mean?', ['A crystal attack set off by injury', 'Infection carried in by the needle', 'A fracture into the joint', 'A normal finding after any ligament tear'], 2, 'Fat comes from marrow, so bone has broken into the joint: image it, with CT or MRI if films are clean. A ligament tear alone gives blood without fat. Neither crystals nor infection appear in 2 hours with fat.', ['lipo', 'knee00']),
  Q('joint-fluid', 6, 'Knee fluid is clear and straw-colored, makes a 6 cm string, and has 600 cells per µL with 15% neutrophils. Which cause fits?', ['Rheumatoid arthritis', 'Osteoarthritis', 'Gout', 'Lyme arthritis'], 1, 'Under 2,000 cells with under 25% neutrophils and a long string is noninflammatory fluid. Rheumatoid arthritis, gout and Lyme arthritis give cloudy, thin fluid with thousands of cells.', ['band', 'msd']),
  Q('joint-fluid', 7, 'A woman with knee osteoarthritis asks for a steroid injection. Her knee replacement is booked in 7 weeks. What do you advise?', ['Inject today, then go ahead as planned', 'Inject half the dose', 'Inject only after an antibiotic', 'Do not inject so close to surgery'], 3, 'An injection within 3 months before the operation raised the odds of prosthetic infection by about a quarter to a half in pooled studies. No study shows that a half dose or an antibiotic removes that risk. Offer other pain relief until surgery.', ['tka23']),
];
const fluCards = C('joint-fluid', [
  ['The four tests that matter', 'Cell count with differential, crystals, Gram stain, culture'],
  ['Normal joint fluid', 'Clear, stringy (5 to 8 cm), under 200 cells per µL, under 25% neutrophils'],
  ['Noninflammatory fluid', '200 to 2,000 cells, under 25% neutrophils: osteoarthritis, injury'],
  ['Inflammatory fluid', '2,000 to 50,000 cells, over 50% neutrophils: gout, CPPD, rheumatoid, Lyme'],
  ['Count over 50,000: likelihood ratio for infection', '7.7; over 100,000 it is 28'],
  ['Count under 25,000: likelihood ratio for infection', '0.32. Lower odds, not zero'],
  ['Neutrophils 90% or more', 'Likelihood ratio 3.4 for infection'],
  ['Fat floating on joint blood', 'Fracture into the joint until shown otherwise'],
  ['Tubes that make false crystals', 'Lithium heparin and oxalate'],
  ['Gap between steroid injections in one joint', 'At least 3 months; also none in the 3 months before a joint replacement'],
]);
const fluCases: CaseFile[] = [
  K('joint-fluid', 1, 'Cloudy, with needles in it', 'Hospital ward, Jupiter. Mr. Baptiste, 74, day 3 after heart failure treatment. He speaks Haitian Creole; an interpreter is on the line.', [
    step('His left knee is hot and swollen this morning. He had gout twice before. The night note says "gout flare, start steroids". What do you do?', [['Temperature', '100.9 °F (38.3 °C)', 'high'], ['CRP', '168 mg/L', 'high'], ['Warfarin, INR', '2.6', 'high']], [
      ['-Start prednisone as planned', 'Fever with one hot joint needs fluid first.'],
      ['-Give vitamin K and tap tomorrow morning', 'An INR in range is no reason to delay.'],
      ['+Tap the knee now', 'Old gout does not name today’s attack. Infection must be looked for.'],
      ['-Order a serum urate to decide', 'Urate can be normal in an attack and says nothing about germs.'],
    ]),
    step('You draw 30 mL of cloudy yellow fluid. Which set of tests do you send?', [], [
      ['-Glucose, protein, LDH and a cell count', 'Three of the four add little.'],
      ['-Crystals only, given his history', 'Crystals cannot exclude infection.'],
      ['-Culture only', 'Then you lose the count and the crystals that guide today.'],
      ['+Count, crystals, Gram stain and culture', 'The four that carry the answer.'],
    ]),
    step('Results come back. How do you read them?', [['White cells', '71,000 per µL', 'high'], ['Neutrophils', '93%', 'high'], ['Urate crystals', 'inside cells', 'high'], ['Gram stain', 'no organisms']], [
      ['+Gout is proved and infection is still likely', 'The count multiplies the odds by 7.7, the neutrophils point the same way, and Gram stain misses 20 to 40%.'],
      ['-Gout is proved, and so infection is excluded', 'The two live together in 1.5 to 5% of crystal joints, more with counts this high.'],
      ['-No organisms, so stop here', 'A negative Gram stain is common in proven infection.'],
      ['-The sample is spoiled', 'Nothing suggests that.'],
    ]),
    step('Blood cultures are drawn. What now?', [], [
      ['-Colchicine, elevation, and wait for the culture result', 'Too risky with fever, CRP 168 and 71,000 cells.'],
      ['-Steroid into the knee', 'Not until infection is excluded.'],
      ['+Antibiotics by vein and a call to orthopedics', 'Treat both possibilities until the culture speaks.'],
      ['-Discharge with a clinic visit', 'He is febrile with a possibly infected knee.'],
    ]),
    step('Day 3: the culture grows Staphylococcus aureus. After washout and targeted treatment he goes home. What do you add for the long run?', [['Serum urate', '9.4 mg/dL (559 µmol/L)', 'high']], [
      ['-Nothing: the infection explained it all', 'He has proven gout and a high urate.'],
      ['+A plan to lower urate, once he is stable', 'Third attack, crystals proved. The next hot joint should have one cause fewer.'],
      ['-Colchicine for life', 'It covers the start of urate lowering, not a lifetime.'],
      ['-A purine-free diet only', 'Diet alone moves urate too little for him.'],
    ]),
  ], 'Crystals and germs can share a knee. The count, the fever and the culture decide, not the old diagnosis.', ['jama07', 'afp21', 'doac', 'crys07', 'crys12']),
  K('joint-fluid', 2, 'Two ankles and a brave face', 'Pediatric rheumatology day unit, Miami. Lena, 6, 20 kg, juvenile arthritis of both ankles and the left knee for 5 months. Two mothers, one of them a nurse.', [
    step('Naproxen has not been enough. The team suggests joint injections. Which steroid gives the longest benefit in children?', [], [
      ['-Dexamethasone', 'Dissolves fast and wears off fast.'],
      ['-Hydrocortisone, given in a larger volume', 'Too short-lived for this aim.'],
      ['+Triamcinolone hexacetonide', 'In a trial 60 of 100 joints were still quiet at 24 months, against 33 with acetonide.'],
      ['-Any: they are equal', 'They differ, and in children the difference is large.'],
    ]),
    step('Her weight is 20 kg. Which doses fit?', [['Joints', 'left knee, both ankles']], [
      ['+Knee 20 mg, each ankle 10 mg', '1 mg/kg for a large joint, 0.5 mg/kg for an ankle.'],
      ['-The same dose in each joint, 20 mg', 'Twice the ankle dose raises the risk of thin, dimpled skin.'],
      ['-Knee 40 mg, each ankle 40 mg', 'Adult habits do not fit a 20 kg child.'],
      ['-Knee 5 mg, each ankle 5 mg', 'Too little to last.'],
    ]),
    step('Lena is scared of needles. How do you plan the day?', [], [
      ['-Hold her still and be quick', 'This teaches fear and spoils the next visit.'],
      ['-One joint a month, awake, so that each visit stays short', 'Three frightening days instead of one.'],
      ['+One session under sedation given by a trained team', 'All joints at once, with numbing cream and a story for before and after.'],
      ['-Give up and add oral steroids', 'That trades one hard day for months of side effects.'],
    ]),
    step('Six weeks later the ankles are flat. One mother sees a pale, shallow dent over the right ankle. What is it?', [['Swollen joints', '0'], ['Skin over right ankle', 'pale dent, 8 mm']], [
      ['-Infection under the skin', 'It is painless, cool and pale.'],
      ['-A scar from the needle', 'A needle leaves a dot, not a dent.'],
      ['-A new skin rash that belongs to her arthritis', 'Not at a single injection point.'],
      ['+Thinned fat and skin from leaked steroid', 'A known effect where tissue is thin. Tell families about it before the injection.'],
    ]),
  ], 'In children the drug, the dose by weight and the day itself all matter. One calm session can buy two quiet years.', ['hexa21', 'hexa03']),
];

/* ───────────── 4. hot-joint ───────────── */
const hot: Topic = {
  id: 'hot-joint', name: 'The hot joint: infection until shown otherwise', short: 'Hot joint', pillar: 'start', hue: 5, icon: 'Flame',
  oneLiner: 'One hot, swollen joint is a same-day problem: tap it, culture it, treat it, drain it.',
  bigIdeas: [
    'No fever, no rule-out. A normal CRP or white count does not clear the joint either.',
    'Tap before antibiotics when the person is well. Treat first when the person is ill.',
    'Antibiotics are half the treatment. Getting the pus out is the other half.',
    'Age points to the germ: Staphylococcus aureus at every age, Kingella from 6 months to 4 years, gonococcus in the sexually active, Gram-negative rods in the old and frail.',
    'Scores for a child’s hip shift the odds. The same four findings gave 99.6% in one hospital and 59% in another.',
    'An artificial joint belongs to its surgeon: no clinic tap, no "trial" of antibiotics.',
  ],
  tools: ['hot-joint-sim', 'kocher-lab', 'bug-by-age', 'lyme-knee'],
  facts: [
    F('The words', '- Septic (bacterial) arthritis: bacteria growing inside a joint. Native: the person’s own joint. Prosthetic: an artificial one.\n- Transient synovitis: a harmless, short-lived irritable hip in a child.\n- Washout: rinsing the joint in surgery, open or by arthroscopy.\n- Empiric antibiotic: the first choice, before the germ is known.\n- Two-tier test: a second antibody test confirms a positive first one.', ['sanjo', 'pids']),
    F('How it harms', 'Bacteria arrive by blood, from nearby skin or bone, or by a needle. The lining has no barrier membrane. White cells release enzymes that strip cartilage, and pressure cuts its supply. In rabbits given Staphylococcus aureus, antibiotics within 4 to 12 hours held matrix loss to 18%; from day 1 on it passed half. In people, lasting damage is feared after 24 to 48 hours.', ['rabbit', 'afp21']),
    F('Who is at risk', '- Age over 80, diabetes, rheumatoid arthritis, HIV, skin infection, injection drug use.\n- Recent joint surgery: likelihood ratio 6.9. Skin infection over a prosthesis: 15.0.\n- In rheumatoid arthritis: 1.8 infections per 1,000 patient-years on standard drugs, 4.2 on TNF blockers.\nOverall 4 to 29 per 100,000 people a year.', ['jama07', 'carp', 'afp21']),
    F('What you see, and do not', 'Joint pain in 85%, swelling in 78%, fever in only 57%, sweats in 27%, rigors in 19%. In emergency departments about 27 of 100 acutely painful single joints were infected. Blood white count, ESR and CRP do not decide; draw CRP as the starting point for follow-up.', ['jama07', 'carp', 'sanjo']),
    F('The first hours', '- Tap: count, crystals, Gram stain, culture ([[joint-fluid]]).\n- Blood cultures, two sets.\n- Plain film: for fracture, bone infection, chalk lines. It is no test for pus.\n- Call orthopedics early.\n- Well: antibiotic right after the tap. Sepsis: antibiotic at once after blood cultures, tap when possible.', ['sanjo', 'pids']),
    F('Other causes of one hot joint', '- Gout and CPPD: hours to peak, crystals ([[gout-attack]], [[cppd]]).\n- Bleeding or fracture: injury, blood thinner, hemophilia.\n- Lyme: huge, little pain, tick country.\n- Reactive or psoriatic arthritis: other clues.\n- Bone infection next to the joint, above all in children.\n- Bursitis or cellulitis: the joint still moves. Do not put a needle through infected skin.', ['afp21', 'poly23', 'pids']),
    F('First antibiotic, adults', 'UCSF starts vancomycin IV (dosed by weight, kidney function and levels) plus ceftriaxone 2 g IV once a day. Europe’s guideline prefers cefazolin or cloxacillin plus ceftriaxone where MRSA is unlikely. Narrow it as soon as Gram stain or culture speaks. Pseudomonas cover is added for wounds, injection drug use or severe immune loss, by local rules.', ['ucsf', 'sanjo', 'afp21'], { varies: true }),
    F('Drain it', 'Large joints need surgery, open or by arthroscopy, and within 24 hours in people without sepsis; at once with sepsis. Longer delay means more repeat washouts. Repeated needle drainage is a fallback for those who cannot have surgery, and for some easily reached joints. Hips and shoulders go to the operating room early.', ['sanjo', 'afp21'], { varies: true }),
    F('How long', 'SANJO: 1 to 2 weeks by vein, then 2 to 4 weeks by mouth once fever, pain and CRP fall. In a trial of 154 drained joints, 2 weeks did as well as 4 (1 vs 2 recurrences); 99 were hands and wrists, so it does not settle knees and hips. Move the joint as soon as infection is under control.', ['sanjo', 'gjika'], { varies: true }),
    F('What it costs', 'Among 12,132 people in England with a washed-out knee, 7 of 100 died within 90 days, and 23 of 100 of those over 79. Within 15 years 9 of 100 had a knee replacement, six times the usual rate. Between a quarter and a third end with poor function.', ['abram', 'afp21']),
    F('Children: the plan', '- Hip in up to 40% of cases. The child will not move it; a baby lies still and cries on diaper change.\n- Blood culture (positive in about 20%), CRP, films, ultrasound of hip or shoulder: no fluid makes infection unlikely.\n- Cefazolin 50 mg/kg IV every 8 hours, maximum 2 g a dose. Ill: add vancomycin 15 mg/kg every 6 to 8 hours.\n- Quick response and falling CRP: oral switch, 10 to 14 days in all. Slow or with bone infection: longer.', ['afpkid', 'pids', 'tch'], { updated: 'Updated 2023', varies: true }),
    F('Kingella, 6 months to 4 years', 'The leading cause at this age: found in 48 of 100 Swiss children with bone or joint infection. The child limps, looks well, has little or no fever and an unimpressive CRP. Ordinary plates miss it; use blood culture bottles and PCR. It resists vancomycin and clindamycin, and cefazolin covers it.', ['king', 'pids', 'afpkid']),
    F('The hip score', 'Kocher: fever, will not bear weight, ESR 40 or more, white count over 12,000. Chance of infection with 0 to 4: under 0.2, 3, 40, 93 and 99.6%. In St. Louis four findings meant 59%; in Preston all five, with CRP over 20 mg/L, 60%. Few children with a sore hip are infected, so scores overcall. Use it to decide who gets an ultrasound and a tap.', ['koch99', 'luhm', 'sultan', 'koch04', 'caird'], { varies: true }),
    F('Dexamethasone in children', 'Two small trials (149 children) found 24 more of 100 pain-free with normal function at a year. The certainty is low and many were lost to follow-up. The 2023 US guideline suggests not using steroids.', ['dexa', 'pids'], { varies: true }),
    F('Gonococcus', 'Two pictures: moving joint pain with sore tendon sheaths and a few pustules, or one or more pus-filled joints. Swab all exposed sites (throat, rectum, urine or cervix). Ceftriaxone 1 g IV or IM every 24 hours, usually in hospital; total at least 7 days. Add doxycycline 100 mg twice daily for 7 days unless chlamydia is excluded. Treat partners of the last 60 days. In a child, it means a child protection assessment.', ['dgi']),
    F('Lyme knee', 'Weeks to months after a tick bite: a very large knee, less painful than it looks. Nearly all US cases come from the Northeast, mid-Atlantic and upper Midwest; in Florida ask about travel. Blood antibodies, two-tier, are the test. Then 28 days by mouth:\n- doxycycline 100 mg twice daily (from 8 years 4.4 mg/kg/day)\n- or amoxicillin 500 mg three times (50 mg/kg/day)\nOf 543 children with one swollen knee there, 2.4% had septic arthritis.', ['lyme', 'lymemap', 'lymeknee']),
    F('The artificial joint', 'Pain, warmth, a leaking wound or loosening, even years later: call the surgeon before any needle or antibiotic. A sinus tract or two cultures with the same germ prove infection. The fluid cut-offs are far lower: over 3,000 cells, or over 80% neutrophils. A normal-looking knee with 6,000 cells is infected until shown otherwise.', ['pji', 'afp21']),
  ],
  traps: [
    'Waiting for a fever. Four in ten never have one.',
    'Giving oral antibiotics "to be safe" before the tap, which ruins the culture and hides the disease.',
    'Stopping the work-up when crystals appear.',
    'Sending a toddler home because CRP is low. Kingella looks mild.',
    'Tapping an artificial knee in clinic.',
    'Reading four Kocher findings as 99.6% in your own hospital.',
  ],
};
const hotQ: Question[] = [
  Q('hot-joint', 1, 'A 66-year-old man with rheumatoid arthritis on adalimumab has one hot, swollen elbow for 2 days. His other joints are quiet. Temperature 98.8 °F (37.1 °C), CRP 31 mg/L. What is best?', ['Raise the adalimumab dose', 'Tap the elbow today', 'Prednisone for a week, then review', 'Oral antibiotics and a phone call'], 1, 'One joint out of step in a person on a TNF blocker is infection until fluid says otherwise; fever is absent in about 4 of 10. More immune suppression could be dangerous, and blind oral antibiotics spoil the culture without draining the joint.', ['jama07', 'afp21']),
  Q('hot-joint', 2, 'A 5-year-old girl has a hot knee. She is gray, drowsy, breathing fast, with a heart rate of 170. The orthopedic team can come in 2 hours. What now?', ['Wait for the tap, then treat by its result', 'MRI to look for bone infection', 'Oral antibiotic and review', 'Blood culture, then antibiotics at once'], 3, 'An ill-looking child gets antibiotics at once, after a blood culture if that takes minutes, with fluids and help. Waiting to protect the joint culture is right only for a child who looks well. MRI comes later if the response is slow.', ['pids', 'sanjo']),
  Q('hot-joint', 3, 'An 18-month-old boy stopped walking yesterday. Temperature 99.7 °F (37.6 °C), CRP 14 mg/L, white count 11,000. His knee has an effusion. Which germ do you most need to plan for besides Staphylococcus aureus?', ['Kingella kingae', 'Neisseria gonorrhoeae', 'Pseudomonas aeruginosa', 'Borrelia burgdorferi'], 0, 'Kingella leads between 6 months and 4 years, with mild signs and near-normal blood tests. Put fluid into a blood culture bottle and ask for PCR. Cefazolin covers it, while vancomycin or clindamycin alone would not.', ['king', 'pids']),
  Q('hot-joint', 4, 'A 6-year-old limps after a cold. He has no fever, walks with a limp, ESR 18, white count 9,000. In the original study, what was the chance of septic arthritis with no predictor?', ['About 10%', 'About 3%', 'Under 0.2%', 'About 40%'], 2, 'With none of the four predictors it was under 0.2%. One gave 3%, two 40%. Transient synovitis is likely: pain relief, and a check within a day or two, sooner if fever comes or he will not walk.', ['koch99']),
  Q('hot-joint', 5, 'A 72-year-old woman has a warm, painful knee replacement, placed 14 months ago. A small spot on the scar leaks. What is right?', ['Oral cephalexin for 10 days', 'Tap it in the clinic this afternoon and wait', 'Steroid injection beside the scar', 'Call her surgeon today, no antibiotic yet'], 3, 'A leaking sinus over a prosthesis is proof of infection. The surgical team plans sampling and surgery, and antibiotics before samples hide the germ. She goes in at once if she has sepsis. A clinic tap risks spoiled samples or new germs.', ['pji', 'afp21']),
  Q('hot-joint', 6, 'A family from Miami spent August in Vermont. In October their 9-year-old has a hugely swollen knee, walks on it, has no fever, ESR 28 and a neutrophil count of 5,200. What comes next?', ['Two-tier Lyme antibodies in blood', 'Emergency washout tonight', 'Joint fluid PCR for Borrelia first', 'ANA and rheumatoid factor'], 0, 'Tick country, a big knee with little pain, and low-risk blood tests: none of 278 such children had septic arthritis. Antibodies are nearly always positive by the time the knee swells. PCR of fluid is an extra, not the first test.', ['lyme', 'lymeknee', 'lymemap']),
  Q('hot-joint', 7, 'Septic wrist arthritis grew Staphylococcus aureus sensitive to cefazolin. It was washed out once and the man is much better at day 5. What does the best trial say about total antibiotic time?', ['6 weeks by vein is needed', 'Two weeks did as well as four', 'Three days are enough', 'Stop when the CRP is normal'], 1, 'In 154 drained joints, two thirds of them hand or wrist, recurrence was 1 of 77 with 2 weeks and 2 of 77 with 4. The trial cannot be stretched to hips, knees or prostheses, where most experts treat longer.', ['gjika', 'sanjo']),
];
const hotCards = C('hot-joint', [
  ['Fever in adult septic arthritis', 'Only 57 of 100. No fever does not exclude it'],
  ['Order when the person looks well', 'Blood cultures and tap first, then the antibiotic'],
  ['Order when the person looks ill', 'Blood culture, antibiotic at once, tap when possible'],
  ['Kingella kingae', 'Main joint germ from 6 months to 4 years: mild signs, low CRP, needs blood culture bottles or PCR'],
  ['Kocher findings', 'Fever, will not bear weight, ESR 40 or more, white count over 12,000'],
  ['Four Kocher findings: chance of infection', '99.6% in the first hospital, 59% in St. Louis'],
  ['First antibiotic for a well child over 6 months', 'Cefazolin 50 mg/kg IV every 8 hours, maximum 2 g a dose'],
  ['Arthritis-dermatitis syndrome', 'Disseminated gonococcus: moving joint pain, tenosynovitis, a few pustules'],
  ['Lyme arthritis treatment', '28 days by mouth: doxycycline, amoxicillin or cefuroxime'],
  ['Prosthetic joint: fluid that suggests infection', 'Over 3,000 cells per µL or over 80% neutrophils'],
]);
const hotCases: CaseFile[] = [
  K('hot-joint', 1, 'The toddler who sat down', 'Emergency department, Fort Pierce. Noah, 20 months, brought by his two fathers. He goes to daycare.', [
    step('He stopped walking this morning and cries when his diaper is changed. He plays with a car in his lap. What do you do first?', [['Temperature', '100.0 °F (37.8 °C)'], ['Heart rate', '122 per minute'], ['CRP', '19 mg/L', 'high'], ['White count', '12,400 per µL', 'high']], [
      ['-Send him home as a viral irritable hip', 'He will not bear weight and has a mildly raised CRP. Look into the hip first.'],
      ['+Move each joint gently, then ultrasound the hip', 'He guards the right hip. Ultrasound shows whether there is fluid.'],
      ['-MRI of both legs under sedation', 'Possibly later. Ultrasound answers the first question in minutes.'],
      ['-Start oral amoxicillin', 'It would blur the culture and treat nothing properly.'],
    ]),
    step('Ultrasound: a right hip effusion. He still looks well. How do you go on?', [['Hip fluid on ultrasound', 'present', 'high']], [
      ['+Blood culture and a hip tap, antibiotics right after', 'He is well enough for an hour of order. The fluid gives the germ.'],
      ['-Antibiotics now, and a hip tap tomorrow when the team is free', 'Right only if he looked ill.'],
      ['-Watch him at home and repeat the CRP in two days', 'Fluid plus refusal to walk needs an answer today.'],
      ['-Steroids to calm the hip', 'The US guideline suggests against them, and not before a diagnosis.'],
    ]),
    step('The tap gives 2 mL of cloudy fluid. Where should it go, at his age?', [['Fluid white cells', '64,000 per µL', 'high'], ['Gram stain', 'no organisms']], [
      ['-Only onto a plain agar plate', 'Kingella rarely grows there.'],
      ['-Into a fluoride tube for glucose, the rest for protein and LDH', 'Little value, and it uses up fluid.'],
      ['+Culture, a pediatric blood culture bottle, and Kingella PCR', 'Bottles raise the yield and PCR finds it about four times more often still.'],
      ['-Into the freezer for later', 'Delay kills the germ and the cells.'],
    ]),
    step('Which antibiotic do you start? He weighs 12 kg, looks well, and MRSA is uncommon in your hospital.', [], [
      ['-Vancomycin alone', 'Kingella resists it.'],
      ['-Clindamycin alone', 'Kingella resists it too.'],
      ['-Oral doxycycline', 'Wrong route, wrong germs.'],
      ['+Cefazolin 600 mg IV every 8 hours', '50 mg/kg × 12 kg. It covers sensitive Staphylococcus aureus and Kingella.'],
    ]),
    step('The hip is washed out. PCR finds Kingella. On day 3 he stands, and CRP falls from 41 to 12. What next?', [['CRP', '12 mg/L', 'high']], [
      ['-Six weeks of treatment by vein through a central line', 'More risk than gain in a quick responder.'],
      ['+Switch to an oral drug, 10 to 14 days in all', 'He improves fast, CRP falls, no bone infection is suspected.'],
      ['-Stop today', 'Too short.'],
      ['-A hip film every month for a year', 'After full recovery routine follow-up films are not advised.'],
    ]),
  ], 'In a toddler, refusal to walk is the sign and the blood tests may be mild. Ultrasound, tap, blood culture bottle, PCR, then cefazolin.', ['pids', 'king', 'tch', 'afpkid']),
  K('hot-joint', 2, 'It is just my gout', 'Urgent care, then hospital, Lake Worth Beach. Mr. Okafor, 69, retired bus driver, type 2 diabetes, gout for 12 years.', [
    step('His right knee has been hot and swollen for 2 days. He asks for "the gout pills". He has a small ulcer under the right big toe. What do you say?', [['Temperature', '99.1 °F (37.3 °C)'], ['Glucose', '284 mg/dL (15.8 mmol/L)', 'high'], ['CRP', '143 mg/L', 'high']], [
      ['-Here are the pills, come back if it is worse', 'It may be gout, and it may be infection with an open door at the toe.'],
      ['-No fever, so no infection to worry about', 'Fever is missing in about 4 of 10.'],
      ['+Your knee needs a needle today', 'Diabetes, an ulcer, one hot joint: the fluid decides.'],
      ['-A film will tell us', 'A film can look normal in both.'],
    ]),
    step('In the hospital the knee gives 40 mL of turbid fluid. Results in an hour. What do you do meanwhile?', [['Heart rate', '96 per minute'], ['Blood pressure', '138/80 mmHg']], [
      ['-Nothing more until the culture result is final', 'That is days away.'],
      ['+Two sets of blood cultures, then antibiotics', 'The samples are safe, so there is no reason to wait.'],
      ['-MRI of the knee', 'It delays treatment and changes nothing now.'],
      ['-A steroid injection for comfort', 'Not into a joint that may be infected.'],
    ]),
    step('White cells 88,000, 94% neutrophils, urate crystals, clusters of Gram-positive cocci. The orthopedic surgeon asks when to operate.', [['Fluid white cells', '88,000 per µL', 'high'], ['Gram stain', 'cocci in clusters', 'high']], [
      ['-In 3 days if the antibiotics fail', 'Late washout means more repeat surgery and more damage.'],
      ['-Never: drain it by needle in the clinic every other day', 'A fallback for people who cannot have surgery.'],
      ['+Tonight or tomorrow morning, within 24 hours', 'The European guideline’s limit for a stable person with a large joint.'],
      ['-After an MRI, whenever it is booked', 'Surgery should not wait in that line.'],
    ]),
    step('The germ is a cefazolin-sensitive Staphylococcus aureus. Vancomycin was started. What changes?', [], [
      ['+Change to cefazolin and look for another focus', 'The narrow drug works better, and staphylococci in blood seed valves and spine.'],
      ['-Keep vancomycin for the full course, since it covers everything', 'It is weaker against sensitive staphylococci and harder on kidneys.'],
      ['-Add a third antibiotic', 'More drugs, no gain.'],
      ['-Stop at day 5 if he feels well', 'Far too short for a knee.'],
    ]),
    step('A year later the knee aches on stairs. He asks whether this was avoidable.', [['Knee bend', '105 degrees', 'low'], ['Serum urate', '5.4 mg/dL (321 µmol/L)']], [
      ['-Yes, he should have come within the hour', 'Blame does not help, and two days is a common delay.'],
      ['-No, nothing that anyone does ever changes the outcome', 'Early drainage and foot care do.'],
      ['-The gout caused all of it', 'The infection did most of the damage.'],
      ['+The next hot joint gets a needle the same day', 'He now has a plan, checks his feet daily, and his urate is under 6. About 9 of 100 need a new knee within 15 years.'],
    ]),
  ], 'A known diagnosis is the most common reason to miss a second one. Needle, cultures, antibiotic, washout, in that order and on that day.', ['jama07', 'sanjo', 'abram', 'afp21']),
];

const notConfirmed: string[] = [
  'Squeeze test, morning stiffness, septic arthritis likelihood ratios, pGALS validation and the crystal-with-infection series were read as abstracts, not in full text.',
  'The drops of fluid each test needs, the ranges for crystal and Lyme fluid in the bench, and the points behind the pattern reader are teaching values, not measured ones.',
  'A maximum dose of triamcinolone hexacetonide for a child was not found in the study read; the tool says to check the local ceiling.',
  'No cut-off for eosinophils in joint fluid was found, so none is taught.',
  'The two sources for joint fluid bands disagree on where inflammatory fluid starts (1,000 or 2,000 cells per µL).',
  'The 2023 pediatric guideline on bacterial arthritis was read as its abstract, a summary page of its recommendations and an AFP summary, not in full.',
  'Usual germs in newborns are given from general knowledge; the guideline read starts at one month of age.',
  'The cartilage meter rests on one rabbit experiment. How fast human cartilage is lost has not been measured this way.',
];
export const DOMAIN: Domain = { sources, topics: [pat, exm, flu, hot], questions: [...patQ, ...exmQ, ...fluQ, ...hotQ], flashcards: [...patCards, ...exmCards, ...fluCards, ...hotCards], cases: [...patCases, ...exmCases, ...fluCases, ...hotCases], notConfirmed };
