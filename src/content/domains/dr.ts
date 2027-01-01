import type { CaseFile, CaseStep, Domain, Fact, Flashcard, Question, Source, Topic } from '../types';

// Drugs and safety: the older drugs, steroids, biologics and JAK inhibitors, screening and vaccines, pregnancy and surgery.
const S = (id: string, label: string, year: number, url: string, note?: string): Source => ({ id: `dr-${id}`, label, year, url, ...(note ? { note } : {}) });
const F = (title: string, body: string, src: string[], extra: Pick<Fact, 'varies' | 'updated'> = {}): Fact => ({ title, body, src: src.map((s) => `dr-${s}`), ...extra });
const Q = (topic: string, n: number, stem: string, choices: string[], answer: number, why: string, src: string[]): Question => ({ id: `${topic}-${n}`, topic, stem, choices, answer, why, src: src.map((s) => `dr-${s}`) });
const C = (topic: string, cards: [string, string][]): Flashcard[] => cards.map(([front, back], i) => ({ id: `fc-${topic}-${i + 1}`, topic, front, back }));
type D = [string, string, ('high' | 'low')?];
/** A case step. The first letter of a choice marks it: "+" correct, "-" not. */
const step = (prompt: string, rows: D[], choices: [string, string][]): CaseStep => ({
  prompt, ...(rows.length ? { data: rows.map(([label, value, flag]) => ({ label, value, ...(flag ? { flag } : {}) })) } : {}),
  choices: choices.map(([t, feedback]) => ({ text: t.slice(1), feedback, ...(t[0] === '+' ? { correct: true } : {}) })),
});
const K = (topic: string, n: number, title: string, setting: string, steps: CaseStep[], takeaway: string, src: string[]): CaseFile => ({ id: `case-${topic}-${n}`, topic, title, setting, steps, takeaway, src: src.map((s) => `dr-${s}`) });
const AB = 'abstract only';

const sources: Source[] = [
  S('mtx', 'Methotrexate tablets: prescribing information, revised May 2026. FDA', 2026, 'https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/008085s072lbl.pdf'),
  S('folate', 'Shea B and others. Folic acid and folinic acid for reducing side effects in patients receiving methotrexate for rheumatoid arthritis. Cochrane 2013', 2013, 'https://www.cochrane.org/evidence/CD000951_folic-acid-or-folinic-acid-reducing-side-effects-methotrexate-people-rheumatoid-arthritis', 'plain language summary'),
  S('cirt', 'Solomon DH and others. Adverse effects of low-dose methotrexate: a randomized trial (CIRT). Ann Intern Med 2020', 2020, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7229518'),
  S('ckd', 'Low-dose methotrexate in older adults with chronic kidney disease: Ontario cohort. JAMA Netw Open 2023', 2023, 'https://mdedge.com/content/low-dose-methotrexate-carries-higher-risk-older-patients-ckd', 'summary via MDedge; no confidence intervals given there'),
  S('tmp', 'Trimethoprim-sulfamethoxazole with methotrexate: case report and review (PMC5998292)', 2018, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5998292', 'case report with review'),
  S('sps', 'Methotrexate monitoring. NHS Specialist Pharmacy Service', 2025, 'https://sps.nhs.uk/monitorings/methotrexate-monitoring/'),
  S('jia26', 'ACR guideline for juvenile idiopathic arthritis, summary of recommendations, May 2026', 2026, 'https://assets.contentstack.io/v3/assets/bltee37abb6b278ab2c/blt4e307b8933591fa5/jia-guidelines-summary-2026.pdf', 'summary document'),
  S('acr21', 'Fraenkel L and others. 2021 ACR guideline for the treatment of rheumatoid arthritis', 2021, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9273041'),
  S('lef', 'Leflunomide tablets: prescribing information. DailyMed', 2026, 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=0a4f8671-b632-4cc5-8dc9-6b863e62b467'),
  S('ssz', 'Sulfasalazine delayed-release tablets: prescribing information. DailyMed', 2026, 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=b9ef541a-93c8-4428-ba45-398aa0b327d1'),
  S('aza', 'Azathioprine (Imuran): prescribing information, 2024. FDA', 2024, 'https://www.accessdata.fda.gov/drugsatfda_docs/label/2024/017391s018lbl.pdf'),
  S('cpic', 'CPIC guideline for thiopurine dosing based on TPMT and NUDT15 genotypes: 2026 update', 2026, 'https://files.cpicpgx.org/data/guideline/publication/thiopurines/2026/41618934.pdf'),
  S('mmf', 'FDA drug safety communication: mycophenolate REMS, pregnancy loss and malformations', 2014, 'https://www.fda.gov/drugs/drugsafety/postmarketdrugsafetyinformationforpatientsandproviders/ucm318880.htm'),
  S('sle25', 'ACR guideline for the treatment of systemic lupus erythematosus 2025 (drug table)', 2025, 'https://assets.contentstack.io/v3/assets/bltee37abb6b278ab2c/bltdf97323a3723de0f/lupus-guideline-sle-2025.pdf'),
  S('aao', 'An update on hydroxychloroquine retinopathy screening (2025 AAO revision). Retina Today 2026', 2026, 'https://retinatoday.com/articles/2026-oct/an-update-on-hydroxychloroquine-retinopathy-screening', 'summary of the revision'),
  S('ese', 'Beuschlein F and others. ESE and Endocrine Society guideline: glucocorticoid-induced adrenal insufficiency. 2024', 2024, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11180513', 'stress dose tables not reachable'),
  S('words', 'Buttgereit dose definitions as tabulated in Arthritis Research & Therapy 2014', 2014, 'https://arthritis-research.biomedcentral.com/articles/10.1186/ar4686/tables/1', 'table of a review; original 2002 paper not opened'),
  S('geo', 'George MD and others. Risk for serious infection with low-dose glucocorticoids in rheumatoid arthritis. Ann Intern Med 2020', 2020, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8073808', AB),
  S('cvd', 'Pujades-Rodriguez M and others. Oral glucocorticoid dose and risks of cardiovascular diseases in 6 inflammatory diseases. PLoS Med 2020', 2020, 'https://eprints.whiterose.ac.uk/166335/3/pmed.1003432.pdf'),
  S('short', 'Waljee AK and others. Short term use of oral corticosteroids and related harms among adults. BMJ 2017', 2017, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6284230'),
  S('pattern', 'Huscher D and others. Dose-related patterns of glucocorticoid-induced side effects. Ann Rheum Dis 2009', 2009, 'https://ard.bmj.com/content/68/7/1119.full.pdf', AB),
  S('curtis', 'Curtis JR and others. Population-based assessment of adverse events with long-term glucocorticoid use. Arthritis Rheum 2006', 2006, 'https://pubmed.ncbi.nlm.nih.gov/16739208/', AB),
  S('pjp', 'Park JW and others. Trimethoprim-sulfamethoxazole prophylaxis for Pneumocystis in rheumatic diseases on high-dose steroids. Ann Rheum Dis 2018', 2018, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5909751'),
  S('ukop', 'Woodcock T and others. Glucocorticoids during the peri-operative period for patients with adrenal insufficiency. Anaesthesia 2020', 2020, 'https://ora.ox.ac.uk/objects/uuid:19112d18-7211-47f8-b8b9-367198f0d993/files/rh415pb326'),
  S('growth', 'Growth and puberty in juvenile idiopathic arthritis (review, PMC7953722)', 2021, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7953722', 'review'),
  S('ada', 'Adalimumab (Humira): prescribing information. DailyMed', 2026, 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=608d4f0d-b19f-46d3-749a-7159aa5f933d'),
  S('tcz', 'Tocilizumab (Actemra): prescribing information 2025. FDA', 2025, 'https://www.accessdata.fda.gov/drugsatfda_docs/label/2025/125276s147lbl.pdf'),
  S('rtx', 'Rituximab (Rituxan): prescribing information', 2025, 'https://www.drugs.com/pro/rituxan.html', 'label text on Drugs.com'),
  S('aba', 'Abatacept (Orencia): prescribing information', 2025, 'https://www.drugs.com/pro/orencia.html', 'label text on Drugs.com'),
  S('sec', 'Secukinumab (Cosentyx): prescribing information 2026. FDA', 2026, 'https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/125504s099lbl.pdf'),
  S('upa', 'Upadacitinib (Rinvoq): prescribing information, November 2026. FDA', 2026, 'https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/211675s037lbl.pdf'),
  S('tofa', 'Tofacitinib (Xeljanz): prescribing information 2021. FDA', 2021, 'https://www.accessdata.fda.gov/drugsatfda_docs/label/2021/203214s028,208246s013,213082s003lbl.pdf', 'the 2021 label; newer versions exist'),
  S('oral', 'Ytterberg SR and others. Cardiovascular and cancer risk with tofacitinib in rheumatoid arthritis (ORAL Surveillance). N Engl J Med 2022', 2022, 'https://doi.org/10.1056/NEJMoa2109927', AB),
  S('bsr', 'Rutherford AI and others. Serious infection across biologic-treated patients with rheumatoid arthritis: British register. Ann Rheum Dis 2018', 2018, 'https://ard.bmj.com/content/77/6/905.full', AB),
  S('names', 'Naming of monoclonal antibodies. United States Adopted Names, AMA', 2025, 'https://www.ama-assn.org/about/united-states-adopted-names/monoclonal-antibodies'),
  S('biosim', 'FDA draft guidance on biosimilar studies, October 2025: analysis. Law360, Analysis Group 2026', 2026, 'https://www.analysisgroup.com/globalassets/insights/publishing/2026_law360_fda_biosimilarity_guidance.pdf', 'commentary on the draft guidance'),
  S('switch', 'Jorgensen KK and others. Switching from originator infliximab to biosimilar CT-P13 (NOR-SWITCH). Lancet 2017', 2017, 'https://doi.org/10.1016/S0140-6736(17)30068-5', AB),
  S('vax', 'Bass AR and others. 2022 ACR guideline for vaccinations in patients with rheumatic and musculoskeletal diseases', 2022, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10291822/'),
  S('euinf', 'Fragoulis GE and others. 2022 EULAR recommendations for screening and prophylaxis of chronic and opportunistic infections. Ann Rheum Dis 2023', 2022, 'https://doi.org/10.1136/ard-2022-223335', AB),
  S('aga', 'Ali FS and others. AGA guideline on prevention and treatment of hepatitis B reactivation in at-risk individuals. Gastroenterology 2025', 2025, 'https://pubmed.ncbi.nlm.nih.gov/39863345/', 'full text read as a PDF copy on a hospital site'),
  S('ltbi', 'Sterling TR and others. Guidelines for the treatment of latent tuberculosis infection. MMWR 2020', 2020, 'https://www.cdc.gov/mmwr/volumes/69/rr/rr6901a1.htm'),
  S('sftb', 'TB screening in persons taking targeted immunotherapies. San Francisco Department of Public Health 2026', 2026, 'https://www.sf.gov/reports--tb-risk-and-targeted-immunotherapybiologics-recommendations'),
  S('tbtest', 'Tuberculosis: guidelines for diagnosis from the ATS, IDSA and CDC. Am Fam Physician 2018', 2018, 'https://www.aafp.org/afp/2018/0101/p56', 'summary of the 2017 guideline'),
  S('rzv', 'Clinical considerations for Shingrix in immunocompromised adults. CDC', 2025, 'https://www.cdc.gov/shingles/hcp/vaccine-considerations/immunocompromised-adults.html'),
  S('adult', 'Recommended adult immunization schedule 2026. Washington State Department of Health, adapted from the AAFP', 2026, 'https://doh.wa.gov/sites/default/files/2026-04/348-1156AdultImmunizationSchedule.pdf'),
  S('sched', 'A year under revision: US vaccine policy in 2026. Contemporary Pediatrics, 7 December 2026', 2026, 'https://www.contemporarypediatrics.com/view/a-year-under-revision-us-vaccine-policy-in-2026', 'news article'),
  S('pres', 'Jansen MHA and others. EULAR/PRES recommendations for vaccination of children with rheumatic diseases: 2021 update. Ann Rheum Dis 2023', 2022, 'https://dspace.library.uu.nl/handle/1874/449538', AB),
  S('vari', 'Clinical guidance for people at risk for severe varicella. CDC', 2025, 'https://www.cdc.gov/chickenpox/hcp/clinical-guidance/'),
  S('strong', 'Intestinal parasites: domestic guidance (Strongyloides). CDC', 2025, 'https://cdc.gov/immigrant-refugee-health/hcp/domestic-guidance/intestinal-parasites.html'),
  S('repro', 'Sammaritano LR and others. 2020 ACR guideline for reproductive health in rheumatic diseases', 2020, 'https://deepblue.lib.umich.edu/bitstream/handle/2027.42/154675/art41191.pdf?sequence=1'),
  S('eupreg', 'Ruegg L and others. EULAR recommendations for antirheumatic drugs in reproduction, pregnancy and lactation: 2024 update. Ann Rheum Dis 2025', 2025, 'https://pubmed.ncbi.nlm.nih.gov/40287311/', AB),
  S('mec', 'Nguyen AT and others. US medical eligibility criteria for contraceptive use 2024. MMWR', 2024, 'https://www.cdc.gov/mmwr/volumes/73/rr/rr7304a1_appendix.htm'),
  S('rapreg', 'Jethwa H and others. Does rheumatoid arthritis really improve during pregnancy? J Rheumatol 2019', 2019, 'https://www.jrheum.org/content/46/3/245'),
  S('lupreg', 'Eudy AM and others. Effect of pregnancy on disease flares in patients with lupus (Hopkins cohort). Ann Rheum Dis 2018', 2018, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6037310'),
  S('nsaid', 'FDA drug safety communication: avoid NSAIDs in pregnancy at 20 weeks or later, 2020', 2020, 'https://www.fda.gov/drugs/drug-safety-and-availability/fda-recommends-avoiding-use-nsaids-pregnancy-20-weeks-or-later-because-they-can-result-low-amniotic'),
  S('asa', 'USPSTF. Low-dose aspirin for the prevention of preeclampsia, 2021', 2021, 'https://uspstf.ahrq.gov/uspstf/recommendation/low-dose-aspirin-use-for-the-prevention-of-morbidity-and-mortality-from-preeclampsia-preventive-medication?ds=1'),
  S('knife', 'Goodman SM and others. 2022 ACR/AAHKS guideline for perioperative management of antirheumatic medication. J Arthroplasty 2022', 2022, 'https://www.aahks.org/wp-content/uploads/2026/03/Periop-Management-of-Antirheumatic-Drugs.pdf'),
];

/* ═════════════ 1. methotrexate ═════════════ */
const mx: Topic = {
  id: 'methotrexate', name: 'Methotrexate and the older drugs', short: 'Methotrexate', pillar: 'drugs', hue: 48, icon: 'Pill',
  oneLiner: 'One day a week, folic acid, and blood tests that someone reads. Done right, it is the backbone of rheumatology.',
  bigIdeas: [
    'Methotrexate is taken on ONE day a week. Most deaths with low doses come from daily use by mistake, weak kidneys or a clashing antibiotic. All three can be prevented.',
    'Write the weekday and the reason on every prescription, in one tablet strength.',
    'Folic acid keeps people on the drug: 10 instead of 25 of 100 stop it.',
    'The kidney removes methotrexate. When creatinine rises, the dose falls or stops, also during a stomach bug.',
    'Each older drug has one signature check: eyes for hydroxychloroquine, a gene test for azathioprine, blood pressure and washout for leflunomide, blood counts for sulfasalazine, a pregnancy test for mycophenolate.',
  ],
  tools: ['weekly-not-daily', 'lab-or-hold', 'dmard-calendar', 'dmard-kidney', 'tpmt-dose'],
  facts: [
    F('The words', '- Conventional DMARD: an older, small-molecule drug that slows the disease.\n- Antifolate: a drug that blocks the use of folate. Methotrexate is one; trimethoprim is another.\n- Myelosuppression: low blood cells because the marrow is slowed.\n- Pneumonitis: inflammation of the lung tissue, here caused by a drug.\n- ULN: upper limit of normal.\n- Creatinine clearance: how much blood the kidneys clear in a minute; Cockcroft-Gault estimates it from age, weight and creatinine.\n- TPMT and NUDT15: enzymes that break down azathioprine products.\n- REMS: a safety program the FDA requires for a drug.', ['mtx', 'cpic', 'mmf']),
    F('How it works', 'At arthritis doses methotrexate does not act as a cancer drug. Inside cells it blocks enzymes of the folate path; adenosine rises outside the cell and calms immune cells. Response takes 6 to 12 weeks. The drug leaves the blood within a day, but active forms stay in cells for weeks: that is why one dose a week is enough and why a daily dose piles up.', ['mtx', 'acr21']),
    F('One day a week', 'The US label puts it in a box: taken daily instead of weekly, it has killed.\nMake the error hard:\n- write "once a week, on Monday, for rheumatoid arthritis" (never "as directed")\n- one tablet strength, 2.5 mg, and the number of tablets\n- at most 4 weeks of tablets at first\n- ask the patient to say it back\n- warn family, nursing home and hospital ward\nIf doses were taken daily: call poison control and go to the hospital the same day, even without symptoms.', ['mtx']),
    F('Dose', '- Adults, rheumatoid arthritis: 7.5 mg once a week on the label, up to at least 15 mg in 4 to 6 weeks ([[ra-treatment]]). Above 20 mg a week marrow harm rises.\n- Children with polyarticular arthritis: 10 mg per square meter once a week, then by response. The 2026 tablet label warns above 30 mg per square meter; the older liquid label warns above 20.\n- Lupus: 20 to 25 mg a week, children 15 mg per square meter.\n- Nausea or weak effect by mouth: inject the same dose under the skin.', ['mtx', 'acr21', 'sle25'], { varies: true }),
    F('Folic acid', 'Six trials, 624 people with rheumatoid arthritis. With folic or folinic acid:\n- stopped the drug: 10 instead of 25 of 100\n- raised liver tests: 5 instead of 21\n- nausea or belly pain: 26 instead of 35\n- mouth sores: 16 instead of 22 (could be chance)\nUsual plan: 1 mg daily, or 5 mg once a week on another day. It did not weaken the effect in the trials.', ['folate', 'cirt']),
    F('What it costs: the one large placebo trial', 'CIRT gave 15 to 20 mg a week with folic acid, or placebo, to 4,786 adults without arthritis for about 2 years. Per 100 person-years:\n- liver enzymes up: 36 vs 16\n- infection: 13.6 vs 11.8\n- low white cells: 5.1 vs 3.5\n- skin cancer: 1.2 vs 0.6\n- pneumonitis: 0.2 vs 0.0\nCirrhosis: 5 people vs none. People with marked kidney or liver disease were not enrolled.', ['cirt']),
    F('Before the first tablet', '- Blood count, ALT and AST, albumin, creatinine\n- Hepatitis B and C; HIV by risk\n- Pregnancy test, and a plan for contraception\n- Chest film if none is recent or the lungs are sick\n- Ask about alcohol, lung disease, kidney disease and every antibiotic\n- Flu, pneumococcal and other vaccines: see [[before-you-suppress]].', ['mtx', 'acr21', 'euinf']),
    F('Blood tests afterwards', '- UK: every 1 to 2 weeks until stable, then every 2 to 3 months.\n- US children (2026): at 1 to 2 months, then every 3 to 4 months, and again after a rise in dose.\n- Act when: white cells under 3.5, neutrophils under 1.6, platelets under 140, ALT over 100, MCV over 105, creatinine up by 30%, or eGFR under 60 (UK limits). US pediatric rule: hold when ALT is above 3 times normal.\nDraw the blood 1 to 2 days before the next dose: ALT rises for a day or two after each one.', ['sps', 'jia26', 'mtx'], { varies: true }),
    F('Kidneys decide', 'Clearance under 90 mL/min already raises risk on the label. In Ontario, adults of 66 or more with eGFR under 60 had a serious event within 90 days in 3.6 of 100 on methotrexate and 1.7 on hydroxychloroquine; below 45 the ratio was 2.8, and it was higher from 15 mg a week. Vomiting, diarrhea or a new diuretic can drop the kidney overnight: skip the weekly dose until well.', ['mtx', 'ckd']),
    F('The antibiotic to avoid', 'Trimethoprim, alone or with sulfamethoxazole, blocks folate at the next step and slows kidney removal. Given at treatment doses with weekly methotrexate it has caused fatal marrow failure. Choose another antibiotic for a bladder infection. The low dose against Pneumocystis was called safe in one review, but the label asks for close counts with any sulfonamide. Penicillins, NSAIDs and proton pump inhibitors also need a look, mostly at high doses or with weak kidneys.', ['tmp', 'mtx'], { varies: true }),
    F('Mouth, lung, liver, nodules', '- Mouth sores and nausea: more folic acid, split the dose within ONE day, or inject.\n- New dry cough, fever or short breath: stop and image the same day. Pneumonitis hit about 1% in older trials, mostly in the first year.\n- Liver tests go up in about 15%: repeat, ask about alcohol, lower or hold.\n- Nodules can grow on the fingers although the joints calm down.\n- Alcohol: keep it low; no trial sets a safe number.', ['mtx', 'cirt'], { varies: true }),
    F('Pregnancy', 'Methotrexate can cause loss and malformations. Label: contraception during treatment and 6 months after for women, 3 months for men. The ACR accepts 1 to 3 months for women, and the ACR and EULAR see no need for men to stop. Not while breastfeeding, nor for 1 week after the last dose. Details: [[pregnancy-surgery]].', ['mtx', 'repro', 'eupreg'], { varies: true, updated: 'Label May 2026' }),
    F('Leflunomide and sulfasalazine', 'Leflunomide 20 mg a day (10 if not tolerated):\n- ALT and counts monthly for 6 months, then every 6 to 8 weeks; stop above 3 times normal\n- watch blood pressure, nerves, lungs and hair\n- pregnancy forbidden; washout ([[pregnancy-surgery]])\nSulfasalazine: 0.5 g a day, up by 0.5 g a week to 1 g twice a day; children from 6 years 30 to 50 mg/kg a day, at most 2 g:\n- counts and liver tests every 2 weeks for 3 months, monthly for 3, then every 3 months\n- not with sulfonamide allergy; care in G6PD deficiency\n- orange urine is harmless.', ['lef', 'acr21', 'ssz']),
    F('Azathioprine and the gene test', 'Label for rheumatoid arthritis: 1 mg/kg a day, steps of 0.5 mg/kg from week 6 to 8, at most 2.5. Counts weekly for a month, twice a month for two, then monthly.\nBefore the first tablet test TPMT and NUDT15 (CPIC 2026, for a usual start of 2 mg/kg):\n- both normal: full dose\n- one intermediate: 30 to 80%\n- both intermediate: 20 to 50%\n- one poor: another drug\nAbout 1 in 100 people of East Asian descent are poor NUDT15 metabolizers. Allopurinol: a quarter to a third of the dose; febuxostat: do not combine.', ['aza', 'cpic'], { updated: 'CPIC 2026' }),
    F('Hydroxychloroquine, mycophenolate, cyclophosphamide', '- Hydroxychloroquine: 5 mg/kg of real weight a day, at most 400 mg. Eye check at the start, then yearly, at the latest from year 5; sooner with kidney disease or tamoxifen. No blood tests needed for the drug ([[lupus-treatment]]).\n- Mycophenolate: 2 to 3 g a day, children 300 to 600 mg per square meter twice a day. Pregnancy test twice, contraception until 6 weeks after: that is the REMS.\n- Cyclophosphamide: for organ danger only. Counts, bladder protection with fluids, and talk about fertility first ([[pregnancy-surgery]]).', ['sle25', 'aao', 'mmf', 'repro'], { updated: 'AAO 2025' }),
  ],
  traps: [
    'Writing "methotrexate 15 mg, as directed". The ward or the patient will make it daily.',
    'Treating a bladder infection with trimethoprim-sulfamethoxazole in someone on methotrexate.',
    'Keeping the weekly dose going through vomiting and diarrhea.',
    'Blaming every cough on a virus in the first year of methotrexate.',
    'Adding allopurinol to azathioprine without cutting azathioprine.',
    'Calling the drug a failure at 10 mg by mouth after 8 weeks.',
  ],
};
const mxQ: Question[] = [
  Q('methotrexate', 1, 'A hospital order reads "methotrexate 15 mg PO daily" for a woman with rheumatoid arthritis admitted for a hip fracture. What do you do?', ['Give today, since a hospital order is binding, and ask the team tomorrow', 'Stop the order, and check what she took at home and when', 'Cut it to 7.5 mg daily', 'Give it with folic acid'], 1, 'The weekly drug has been written as a daily one, the error that kills. First stop it, then find the real weekday and dose. A lower daily dose is still a daily dose, and folic acid does not make it safe.', ['mtx']),
  Q('methotrexate', 2, 'A 71-year-old on methotrexate 15 mg a week has a bladder infection. Which drug must you avoid?', ['Nitrofurantoin', 'Fosfomycin', 'Cephalexin', 'Trimethoprim-sulfamethoxazole'], 3, 'Trimethoprim is an antifolate as well and slows removal of methotrexate; the pair has caused fatal marrow failure. The others do not share this path. Nitrofurantoin needs a working kidney, which is a separate question.', ['tmp', 'mtx']),
  Q('methotrexate', 3, 'For which reason is folic acid given with methotrexate?', ['It makes the joints respond faster', 'It replaces blood tests', 'It lowers liver test rises and keeps more people on the drug', 'It protects a pregnancy, so that contraception is no longer needed during treatment', 'It prevents pneumonitis'], 2, 'In the trials 10 rather than 25 of 100 stopped the drug, and raised liver tests fell from 21 to 5. It does not replace monitoring and does not protect a fetus from methotrexate.', ['folate']),
  Q('methotrexate', 4, 'A man of Korean descent needs azathioprine. TPMT is normal, NUDT15 shows a poor metabolizer. What is the best plan?', ['A different drug', 'Full dose, since TPMT is normal', 'Half dose with monthly counts', 'Full dose with folic acid'], 0, 'One poor result is enough: CPIC advises a non-thiopurine drug for nonmalignant disease. TPMT alone would have missed him, since NUDT15 variants are the more frequent cause in East Asia. Folic acid does not help here.', ['cpic']),
  Q('methotrexate', 5, 'A woman on 20 mg of methotrexate has a stomach virus with diarrhea for three days. Her dose is due tonight. What do you advise?', ['Take it with food', 'Take half of the tablets tonight and the other half tomorrow evening', 'Skip it, drink, and check creatinine and counts if it goes on', 'Inject it instead'], 2, 'Loss of fluid lowers kidney clearance, and the drug builds up. One missed week does not cause a flare. An injected dose reaches the blood even more completely, and splitting across days starts a daily pattern.', ['mtx', 'ckd']),
  Q('methotrexate', 6, 'Four months after starting methotrexate a 60-year-old has a dry cough, 38.1 C and a saturation of 90%. What is the first step?', ['Cough syrup and a visit in two weeks', 'Continue methotrexate, since lungs are harmed only at the doses used for cancer', 'Double the folic acid', 'Stop methotrexate, chest imaging and a search for infection today'], 3, 'Pneumonitis is rare but can kill, and comes mostly in the first year. Infection looks the same, so both are worked up at once. Folic acid does not prevent it.', ['mtx', 'cirt']),
  Q('methotrexate', 7, 'Which pair of drug and signature check is right?', ['Sulfasalazine: yearly eye test', 'Leflunomide: TPMT gene', 'Hydroxychloroquine: blood count every 2 weeks for 3 months', 'Azathioprine: TPMT and NUDT15 before the first dose'], 3, 'The gene test belongs to azathioprine. The eye test belongs to hydroxychloroquine, two-weekly counts in the first 3 months to sulfasalazine, and blood pressure, ALT and a washout plan to leflunomide.', ['cpic', 'ssz', 'lef', 'aao']),
];
const mxCards = C('methotrexate', [
  ['How often is methotrexate taken in arthritis?', 'Once a week, on a named day. Never daily.'],
  ['Three causes of serious harm at low dose', 'Daily use by mistake, weak kidneys, trimethoprim.'],
  ['Folic acid: who stops the drug?', '10 of 100 with it, 25 of 100 without.'],
  ['Start dose in polyarticular juvenile arthritis', '10 mg per square meter once a week.'],
  ['Contraception after methotrexate (US label)', 'Women 6 months, men 3 months.'],
  ['ALT over 3 times normal on methotrexate', 'Hold, repeat, look for alcohol, virus, other drugs.'],
  ['Leflunomide: monitoring', 'ALT and counts monthly for 6 months, then every 6 to 8 weeks; blood pressure.'],
  ['Azathioprine with allopurinol', 'Cut azathioprine to a quarter to a third. Not with febuxostat.'],
  ['CPIC 2026: one intermediate gene, both intermediate, one poor', '30 to 80% of the dose, 20 to 50%, another drug.'],
  ['Hydroxychloroquine dose and check', 'Up to 5 mg/kg a day, at most 400 mg; eyes at the start, then yearly at the latest from year 5.'],
]);
const mxCases: CaseFile[] = [
  K('methotrexate', 1, 'Two bottles on the kitchen table', 'Home visit, Belle Glade. Rosa, 77, farm worker in retirement, lives with her son. Arthritis since spring.', [
    step('You write her first methotrexate prescription. Which line is safest?', [['eGFR', '68 mL/min'], ['Reads', 'Spanish']], [
      ['-Methotrexate 10 mg, take as directed', 'Nobody directs at the kitchen table.'],
      ['+Methotrexate 2.5 mg: 4 tablets once a week, on Monday, for arthritis; in Spanish', 'Right. Strength, count, day, reason and language.'],
      ['-Methotrexate 10 mg tablets and 2.5 mg tablets, mix to the dose', 'Two strengths, two chances for error.'],
      ['-Methotrexate 1.5 mg daily, which adds up to the same dose over a week', 'The same sum is not the same drug. Daily use is the deadly pattern.'],
    ]),
    step('Her pill box has seven sections. What do you do with it?', [['Other daily drugs', '5']], [
      ['-Put one tablet into each day', 'This is how the fatal error looks.'],
      ['-Ask her to remember that methotrexate belongs to Monday and put it with the others', 'Memory is no safety system.'],
      ['+Keep methotrexate in its own bottle, marked Monday; folic acid goes into the other days', 'Right. Two places, two roles. Her son repeats it back.'],
    ]),
    step('Week 7. She has a burning bladder. An urgent care center prescribed trimethoprim-sulfamethoxazole this morning.', [['Dose now', '15 mg a week'], ['First antibiotic tablet', 'not yet taken']], [
      ['+Stop it before the first tablet and choose another antibiotic', 'Right. This pair can switch off the marrow. Put the warning on her drug list.'],
      ['-Fine, if she takes 5 mg of folic acid each day for as long as the antibiotic runs', 'Folic acid does not remove the danger.'],
      ['-Take both, and check counts in a month', 'Marrow failure can come within days to weeks.'],
    ]),
    step('Month 5: routine blood tests.', [['ALT', '62 U/L (limit 35)', 'high'], ['White cells', '5.1'], ['Creatinine', '1.3 mg/dL, was 0.9', 'high'], ['New drug', 'ibuprofen 600 mg three times a day']], [
      ['-Ignore: ALT is under 3 times normal', 'The creatinine is the real alarm: up by 44%.'],
      ['+Hold this week, stop ibuprofen, repeat in a week', 'Right. The kidney decides. If it recovers, restart, at a lower dose if needed.'],
      ['-Raise folic acid to 5 mg a day and go on with the same weekly dose', 'It treats the smaller problem.'],
    ]),
    step('Creatinine is back at 0.9, joints are calm. How do you go on?', [['CDAI', '5'], ['ALT', '30 U/L']], [
      ['-Stop methotrexate for good', 'She lost the kidney function to ibuprofen, not to methotrexate.'],
      ['-Restart at the old dose without more tests, since ALT and creatinine are both back to normal', 'The next antibiotic or stomach bug will come.'],
      ['+Restart weekly, no NSAID, tests every 2 to 3 months, and a sick-day rule', 'Right. Skip the dose when she vomits, has diarrhea or starts an antibiotic, and call.'],
    ]),
  ], 'The drug is safe when the day, the kidney and the antibiotic are watched. Build that around the patient, not in her memory.', ['mtx', 'tmp', 'sps', 'folate']),
  K('methotrexate', 2, 'Eleven tablets in applesauce', 'Pediatric rheumatology, Gainesville. Theo, 8, body surface 1.0 square meters, has polyarticular arthritis.', [
    step('Which starting dose fits the label?', [['Weight', '27 kg'], ['ALT, counts, creatinine', 'normal']], [
      ['-1 mg a day, so that his stomach gets used to it', 'Never daily.'],
      ['+10 mg once a week', 'Right. 10 mg per square meter, times 1.0.'],
      ['-27 mg once a week', 'This counts kilograms, not square meters.'],
      ['-2.5 mg once a week', 'A quarter of the dose: months lost.'],
    ]),
    step('After 3 months he is better but gags at the sight of the tablets, and is sick the next day.', [['Swollen joints', '2 of 9 at the start'], ['ALT', 'normal']], [
      ['-Stop: the drug does not suit him', 'It works. The problem is the way it goes in.'],
      ['-Spread the tablets over the week so that no single day is hard for him', 'That turns a weekly drug into a daily one.'],
      ['-Scold him a little', 'Nausea that starts before the dose is learned and real.'],
      ['+Folic acid, evening dose, and offer the injection or liquid', 'Right. Solve the route before you give up the drug.'],
    ]),
    step('School calls in October: a classmate has chickenpox. Theo never had it or the vaccine.', [['Varicella antibodies', 'negative', 'low'], ['Exposure', 'yesterday, same table']], [
      ['-Vaccinate today', 'A live vaccine on methotrexate without a plan is not for the day after.'],
      ['+Call today about varicella immune globulin; it works up to 10 days after', 'Right. Pause methotrexate if he falls ill, and treat early.'],
      ['-Wait for the rash', 'The window for prevention closes.'],
    ]),
    step('He is 15 now and still on methotrexate. What is new at this visit?', [['Joints', 'quiet'], ['Parties', 'yes']], [
      ['+Time alone: alcohol, sex and contraception, and his own weekday reminder', 'Right. He takes over the drug, so he needs the facts.'],
      ['-Nothing, since the joints are quiet and the dose per square meter is still the one he started with', 'The body grew and the life changed.'],
      ['-Tell only his mother about alcohol', 'He is the one who will be offered a beer.'],
    ]),
  ], 'In children the dose goes by square meters, the route by the child, and the talk by age.', ['mtx', 'jia26', 'vari', 'folate']),
];

/* ═════════════ 2. steroids ═════════════ */
const st: Topic = {
  id: 'steroids', name: 'Steroids: doses, tapers and harm', short: 'Steroids', pillar: 'drugs', hue: 20, icon: 'Flame',
  oneLiner: 'The fastest drug in rheumatology and the one with the longest bill. Know the dose, the last day and the way down before the first tablet.',
  bigIdeas: [
    'Count everything in prednisone: 5 mg of prednisone is 4 mg of methylprednisolone, 20 mg of hydrocortisone or about 0.5 mg of dexamethasone.',
    'Use as much as the organ needs for as short as it needs it. A kidney, a nerve or an eye earns a high dose; a sore hand does not.',
    'No dose is free. Infection and heart disease rise already at 5 mg a day, and cataract has been seen below it.',
    'Courses under 3 to 4 weeks may stop at once. Longer ones come down in steps, slowest at the end.',
    'Below about 5 mg two things can go wrong: the disease returns, or the adrenal glands have not woken up. Morning cortisol tells them apart.',
    'Nobody on long steroids may stop overnight, and everyone needs a sick-day plan.',
  ],
  tools: ['steroid-swap', 'harm-meter', 'taper-builder', 'axis-wake'],
  facts: [
    F('The words', '- Glucocorticoid: a drug that acts like cortisol, such as prednisone.\n- Prednisone equivalent: the dose of any of them, written as if it were prednisone.\n- Physiologic dose: what the body makes itself, about 4 to 6 mg of prednisone a day.\n- Pulse: 250 mg or more a day for one or a few days.\n- Bridge: a short course while a slower drug starts to work.\n- Steroid-sparing: a drug added so that prednisone can come down.\n- HPA axis: hypothalamus, pituitary and adrenal gland, the chain that makes cortisol.\n- Adrenal crisis: shock from too little cortisol.', ['ese', 'words']),
    F('How much is much?', 'Prednisone equivalent per day:\n- Low: up to 7.5 mg.\n- Medium: above 7.5 to 30 mg.\n- High: above 30 to 100 mg.\n- Very high: above 100 mg.\n- Pulse: 250 mg or more for one or a few days.\nIn children think in mg/kg: 0.2 mg/kg a day is already a growth-relevant dose when it lasts.', ['words', 'growth']),
    F('Same strength, other drug', 'Equal to 5 mg of prednisone: hydrocortisone 20 mg, cortisone 25 mg, prednisolone 5 mg, methylprednisolone 4 mg, triamcinolone 4 mg, dexamethasone or betamethasone about 0.5 mg.\nTissue effect lasts 8 to 12 hours with hydrocortisone, 12 to 36 with prednisone, 36 to 72 with dexamethasone. Long action is why dexamethasone silences the adrenal axis so well. These figures are old estimates and vary between people.', ['ese']),
    F('How they work', 'The drug enters the cell, binds its receptor and changes which genes are read: fewer cytokines, fewer adhesion molecules, more glucose. That takes hours. At very high doses extra effects on membranes and enzymes appear within minutes, one argument for pulses. The same receptor sits in bone, muscle, eye, skin and brain, so benefit and harm cannot be fully separated.', ['ese', 'words']),
    F('What each dose is for', '- 5 mg or less: the ceiling to aim for in long-term lupus care, ideally zero.\n- 12.5 to 25 mg: polymyalgia ([[polymyalgia]]).\n- 40 to 60 mg: giant cell arteritis, started the same day ([[giant-cell-arteritis]]).\n- 250 to 1,000 mg for 1 to 3 days: kidney, nerve, lung or sight at risk.\n- Into the joint: one or two hot joints, above all in children ([[jia-treatment]]).\n- Rheumatoid arthritis: a short bridge at most ([[ra-treatment]]).', ['sle25', 'acr21']),
    F('Infection rises from the first milligrams', 'Among US Medicare patients with stable rheumatoid treatment, serious infection in one year hit:\n- 8.6 of 100 without steroid\n- 11.0 at up to 5 mg\n- 14.4 above 5 to 10 mg\n- 17.7 above 10 mg\nIn a second, younger database the same steps read 4.0, 5.2, 8.1 and 10.6. Fever can be weak on steroids: take a small one seriously.', ['geo']),
    F('Heart, and short courses too', '- First-year cardiovascular disease in 87,794 UK people with inflammatory disease: 1.4% off steroids, 3.8% at 1 to 4.9 mg, 4.8% at 5 to 14.9, 7.2% at 15 to 24.9, 8.9% at 25 or more. Sicker people get more steroid, so part of this gap is the disease; the adjusted hazard ratios are 1.7, 1.9, 2.4 and 3.6.\n- Courses under 30 days: in days 5 to 30 sepsis is about 5 times, clots 3 times and fractures 2 times as frequent as in the same person before. Absolute numbers stay small (sepsis 1.8 per 1,000 person-years in users, 1.0 in others).', ['cvd', 'short']),
    F('Which harm at which dose', '- Rises step by step with dose: round face, bruises, thin skin, leg swelling, poor sleep.\n- From 5 mg: weight gain, nosebleeds.\n- Above 7.5 mg: glaucoma, low mood, higher blood pressure.\n- Even under 5 mg: cataract.\nIn a survey of 2,446 long-term users, 70% reported weight gain, 15% cataract and 12% a fracture. Bone: see [[steroid-bones]].', ['pattern', 'curtis']),
    F('Mood and sleep', 'Poor sleep, irritability, racing thoughts or low mood can start within days of a high dose. Tell the family before the first tablet, give the whole dose in the morning and ask at each visit. Ask directly about thoughts of suicide when mood falls: same-day help, and 988 by call or text at any hour. Psychosis on steroids needs the hospital, and in lupus the disease itself is the other suspect ([[lupus-organs]]).', ['pattern']),
    F('The way down', 'When the disease is quiet:\n- above 40 mg: drop 5 to 10 mg a week\n- 20 to 40 mg: 5 mg a week\n- 10 to 20 mg: 2.5 mg every 1 to 4 weeks\n- 5 to 10 mg: 1 mg every 1 to 4 weeks\n- at 5 mg: 1 mg every 4 weeks, or test first\nCourses under 3 to 4 weeks can stop without a taper, whatever the dose. Each disease has its own pace on top of this; polymyalgia is the slowest.', ['ese'], { updated: 'New 2024' }),
    F('Has the gland woken up?', 'At a physiologic dose, take blood for cortisol early in the morning, before the tablet and at least a day after the last one:\n- above 10 mcg/dL (300 nmol/L): recovered, stop\n- 5 to 10 (150 to 300): stay on the dose, test again in weeks to months\n- below 5 (150): stay, test again in a few months\nDo not test at higher doses: the answer is always low. Estrogen pills raise the total cortisol and can hide a problem.', ['ese']),
    F('Who is at risk of a sleeping gland', 'Failed tests were found in about 49% after oral steroid, 52% after joint injections and 4% with nasal sprays. In asthma: 1.4% after less than 28 days, 27% after more than a year; 2.4% at low and 21.5% at high dose. So ask about injections, inhalers and creams too.', ['ese']),
    F('Sick days and surgery', '- Fever or illness: double the usual dose until well. Vomiting or drowsy: injection and emergency room.\n- Never stop because of a stomach bug.\n- Surgery: UK anesthetists give hydrocortisone 100 mg IV at induction, then 200 mg over 24 hours, to adults on 5 mg or more of prednisolone for 4 weeks (children 2 mg/kg at induction). The US joint replacement guideline says: usual daily dose, no extra, except in adrenal disease and in people treated as children for arthritis.\n- Give a card or bracelet.', ['ukop', 'knife', 'ese'], { varies: true }),
    F('Children', '- Growth slows when steroid and inflammation last. In 24 children with systemic arthritis on 0.2 mg/kg a day or more, 70% caught up after stopping, yet 80% ended below their target height.\n- Plot height at every visit, and look for puberty delay.\n- Inject the joint or start methotrexate or a biologic early so that prednisone can go.\n- Live vaccines wait ([[before-you-suppress]]).', ['growth', 'vax']),
  ],
  traps: [
    'Writing "prednisone as needed". It needs a dose, a last day and a name for what happens next.',
    'Trusting a normal temperature or a soft belly in someone on 20 mg a day.',
    'Calling tiredness and aches at 3 mg a flare without a morning cortisol, or the reverse.',
    'Forgetting the steroid that is not a tablet: joint injections, inhalers, creams.',
    'Switching 40 mg of prednisone to 40 mg of dexamethasone. That is about ten times as much.',
  ],
};
const stQ: Question[] = [
  Q('steroids', 1, 'A man with lupus takes 20 mg of prednisone a day and cannot swallow after surgery. Which daily dose of IV methylprednisolone keeps him level?', ['4 mg', '16 mg', '20 mg', '25 mg', '80 mg'], 1, 'Methylprednisolone 4 mg equals prednisone 5 mg, so 20 mg becomes 16 mg. Writing 25 mg turns the ratio around, and 80 mg is the hydrocortisone answer (20 mg for each 5 mg).', ['ese']),
  Q('steroids', 2, 'A woman took prednisone 40 mg a day for 9 days for a gout flare and feels well. How should she stop?', ['By 5 mg each week until zero', 'After a morning cortisol', 'With alternate-day doses', 'At once, without a taper'], 3, 'Under 3 to 4 weeks of use the adrenal axis recovers by itself, whatever the dose, so no taper or test is needed. A weekly taper would make a 9-day course last two months and add harm.', ['ese']),
  Q('steroids', 3, 'After two years of prednisone for polymyalgia a 74-year-old is down to 4 mg. She is tired, aches all over and feels faint on standing. CRP is 2 mg/L. What comes next?', ['Morning cortisol before the tablet', 'Back to 20 mg for a flare of polymyalgia', 'Stop prednisone now, since it causes the symptoms', 'An antidepressant', 'Methotrexate'], 0, 'With a normal CRP, adrenal insufficiency is the first thought, and cortisol separates it from a flare. Going back to 20 mg would silence the gland further, and stopping could bring on a crisis.', ['ese']),
  Q('steroids', 4, 'A 68-year-old with rheumatoid arthritis asks whether "just 5 mg" matters. Which answer is best supported?', ['It is the amount that the body makes by itself every day, so it cannot do any harm', 'It matters only after ten years', 'Serious infections in one year rose from 8.6 to 11 of 100 at 5 mg or less', 'It harms bone but nothing else'], 2, 'Large US data show a stepwise rise that begins at low dose. The "physiologic" argument fails because the tablet adds to what the body already makes, and cataract and heart risk have also been seen at this level.', ['geo', 'pattern', 'cvd']),
  Q('steroids', 5, 'A 9-year-old with systemic arthritis has taken 0.3 mg/kg of prednisone daily for 20 months. Her height has crossed two lines downward. What helps her growth most?', ['Growth hormone injections every evening while prednisone goes on unchanged', 'More calcium', 'A switch to the same dose of dexamethasone', 'Controlling the disease with another drug so that prednisone can stop'], 3, 'Both inflammation and steroid slow the growth plate, so a steroid-sparing drug treats both. Dexamethasone is stronger and longer acting. Calcium protects bone but does not bring back height.', ['growth']),
  Q('steroids', 6, 'Which patient should expect a morning cortisol test to be useful today?', ['One on 30 mg for active lupus nephritis, to see if the drug has begun to silence the gland', 'One who finished a 10-day course last week', 'One who has been on 5 mg for a month after a year of higher doses and wants to stop', 'One starting pulses tomorrow'], 2, 'Testing makes sense once the dose is physiologic and the disease no longer needs the drug. On 30 mg the result is low by design. After 10 days recovery is expected without a test.', ['ese']),
  Q('steroids', 7, 'A teacher on prednisone 10 mg for 8 months calls with vomiting since last night. She has kept down neither her tablets nor water, and she is dizzy. What do you tell her?', ['Skip the tablets until the stomach settles, then start again', 'Go to the emergency room now: she needs steroid by injection and fluid', 'Take 20 mg by mouth and sleep', 'Come to clinic next week for a cortisol test'], 1, 'Vomiting plus dizziness on long-term steroid is a possible adrenal crisis, and tablets that come back up do not count. Doubling by mouth is the rule for a fever in someone who can drink. Skipping doses is how crises start.', ['ese', 'ukop']),
];
const stCards = C('steroids', [
  ['5 mg of prednisone equals how much hydrocortisone, methylprednisolone, dexamethasone?', '20 mg, 4 mg, about 0.5 mg.'],
  ['Low, medium and high dose of prednisone', 'Up to 7.5 mg; above 7.5 to 30; above 30 to 100 mg a day.'],
  ['Pulse therapy', '250 mg or more of prednisone equivalent a day for one or a few days.'],
  ['Physiologic dose', 'About 4 to 6 mg of prednisone, or 15 to 25 mg of hydrocortisone, a day.'],
  ['When can steroid stop without a taper?', 'After less than 3 to 4 weeks, whatever the dose.'],
  ['Morning cortisol: three zones', 'Above 10 mcg/dL recovered; 5 to 10 wait and repeat; below 5 not recovered (300 and 150 nmol/L).'],
  ['Taper step from 20 to 10 mg', '2.5 mg every 1 to 4 weeks.'],
  ['Taper step below 10 mg', '1 mg every 1 to 4 weeks; at 5 mg, 1 mg every 4 weeks.'],
  ['Sick-day rule', 'Fever: double the dose. Vomiting or drowsy: injection and emergency care. Never stop.'],
  ['Serious infection in a year on 0, up to 5, 5 to 10, over 10 mg (Medicare, rheumatoid arthritis)', '8.6, 11.0, 14.4 and 17.7 of 100.'],
]);
const stCases: CaseFile[] = [
  K('steroids', 1, 'The last five milligrams', 'Primary care, Lake Worth. Harold, 71, a retired bus mechanic, has taken prednisone for 16 months for polymyalgia.', [
    step('He started at 15 mg and is now at 7.5 mg. He feels well. What next?', [['CRP', '3 mg/L'], ['Hip and shoulder movement', 'full'], ['Hemoglobin A1c', '6.6%', 'high']], [
      ['-Stop today; 7.5 mg is a low dose', 'After 16 months the gland may be asleep. Low is not the same as safe to stop.'],
      ['+Down by 1 mg every 4 weeks', 'Right. Below 10 mg the steps are 1 mg, and polymyalgia does best with the slow end of the range.'],
      ['-Down by 2.5 mg a week until zero', 'That is three weeks to nothing: too fast for disease and gland.'],
      ['-Stay at 7.5 mg for life, because he feels so well on it and every change is a risk', 'His sugar is already up. Each milligram that goes is worth it.'],
    ]),
    step('At 4 mg he calls: exhausted, no appetite, sore muscles, light-headed in the mornings.', [['Blood pressure', '104/62, standing 86/54', 'low'], ['CRP', '2 mg/L'], ['Sodium', '132 mmol/L', 'low']], [
      ['-A flare: back to 20 mg, then a slower taper', 'CRP is normal and the stiffness is not in shoulders and hips.'],
      ['-Heart failure: start a diuretic and ask for an echocardiogram in the next month', 'He is dry, not wet. This could push him into shock.'],
      ['-Normal aging; call back in spring', 'A falling pressure and low sodium are not age.'],
      ['+Back to 5 mg today and a morning cortisol before the tablet this week', 'Right. He gets cover first, then the test. Very low pressure or vomiting would mean the hospital today.'],
    ]),
    step('Cortisol at 8 a.m., a day after the last tablet.', [['Morning cortisol', '4.1 mcg/dL (113 nmol/L)', 'low']], [
      ['+Stay on 5 mg, repeat in a few months, sick-day plan and a steroid card', 'Right. Below 5 mcg/dL the axis is not awake. It usually wakes, but on its own schedule.'],
      ['-Stop: the gland only recovers without any steroid at all', 'Without cover he may collapse. The physiologic dose lets it recover.'],
      ['-Dexamethasone 4 mg at night', 'Long acting and equal to about 40 mg of prednisone. It would silence the axis.'],
    ]),
    step('Two months later he has flu, 39.1 C, and is drinking well. What do you tell him?', [['Prednisone', '5 mg daily'], ['Vomiting', 'none']], [
      ['-Stop prednisone, since it weakens his defenses', 'The most dangerous advice in this case.'],
      ['-No change: he takes a full physiologic dose, and that is what a healthy body would make in a fever', 'A healthy gland would raise cortisol several times. His cannot.'],
      ['+10 mg a day until the fever is gone, then back; vomiting means the emergency room', 'Right. Double in fever, inject if he cannot keep it down.'],
      ['-60 mg a day for two weeks', 'Far more than stress needs, with new harm.'],
    ]),
    step('Seven months on, the cortisol is 12.8 mcg/dL and he is free of pain. What now?', [['Morning cortisol', '12.8 mcg/dL (353 nmol/L)']], [
      ['-A further year at 5 mg for safety, because he was ill when he had the flu', 'The test says the gland works.'],
      ['+Stop, and tell him which symptoms should bring him back', 'Right. Above 10 mcg/dL he can stop. Shoulder stiffness, headache or a change in sight brings him back at once.'],
      ['-Alternate days for the rest of his life', 'No reason left.'],
    ]),
  ], 'Under 5 mg ask two questions: is it the disease, or is it the gland? CRP and a morning cortisol answer both.', ['ese']),
  K('steroids', 2, 'The girl who stopped growing', 'Pediatric rheumatology, Miami. Noemi, 10, has polyarticular arthritis. Her grandmother brings a bag with three steroid products.', [
    step('She takes prednisolone 8 mg daily since 14 months. Weight 27 kg. What do you work out first?', [['Dose', '0.3 mg/kg a day', 'high'], ['Height', '45th percentile at 8 years, 12th now', 'low'], ['Swollen joints', '6', 'high']], [
      ['-Nothing: 8 mg is a low dose for anyone, and puberty will settle the rest', 'Low is an adult word. Per kilogram this is enough to slow growth.'],
      ['+The dose per kilogram, the months, and every other steroid she gets', 'Right. Her bag also holds a strong steroid cream and an inhaler.'],
      ['-Her bone age, before anything else is decided', 'Useful later. The cause is already in the bag.'],
    ]),
    step('She still has 6 swollen joints. Which plan deals with both problems?', [['Methotrexate', 'never tried'], ['Liver, kidney, blood count', 'normal']], [
      ['-Prednisolone 20 mg until the joints are quiet, then a slow taper over the school year', 'It works for weeks and costs more height.'],
      ['-Stop prednisolone today and watch', 'After 14 months she could have an adrenal crisis, and the joints would swell.'],
      ['-Growth hormone first', 'Inflammation and steroid would block it.'],
      ['+Start methotrexate weekly, plan a biologic if needed, then taper prednisolone', 'Right. Quiet joints without steroid are the best treatment for growth.'],
    ]),
    step('At 3 months the joints are calm. She is at 5 mg (0.18 mg/kg). How do you go on?', [['Swollen joints', '0'], ['CRP', '1 mg/L']], [
      ['+Down in small steps, with a morning cortisol near the end, and a written sick-day plan for school', 'Right. Long use means a sleeping gland until shown otherwise.'],
      ['-Keep 5 mg until she is grown', 'The years before puberty are the ones to save.'],
      ['-Stop on Friday so the weekend covers any trouble', 'A weekend is the worst time for a crisis.'],
    ]),
    step('Two years later she is off steroid. Her grandmother asks whether she will catch up.', [['Height', '24th percentile, rising'], ['Joints', 'quiet on methotrexate']], [
      ['-Yes, always and fully, once the last tablet is taken and the growth plates are free again', 'Most catch up in part. In one series of 24, 8 of 10 ended below target height.'],
      ['-No, lost height never returns', 'Seven in 10 showed catch-up growth after stopping.'],
      ['+Partly, most likely; we keep measuring, and ask endocrinology if the curve flattens', 'Right. Honest, with a plan and a trigger.'],
    ]),
  ], 'In a child count milligrams per kilogram, months and centimeters. The cure for steroid harm is a better drug for the joints.', ['growth', 'ese', 'jia26']),
];

/* ═════════════ 3. biologics-jak ═════════════ */
const bj: Topic = {
  id: 'biologics-jak', name: 'Biologics and JAK inhibitors', short: 'Biologics', pillar: 'drugs', hue: 280, icon: 'Syringe',
  oneLiner: 'Each of these drugs removes one signal. Know which signal, what else it did for the body, and which patient cannot spare it.',
  bigIdeas: [
    'A biologic is a large protein that catches one target outside the cell. A JAK inhibitor is a small pill that mutes several signals inside it.',
    'The name tells you much: -cept is a decoy receptor, -mab an antibody, -tinib a kinase inhibitor.',
    'Choose by what the patient cannot have: no TNF blocker in multiple sclerosis or advanced heart failure, no IL-17 blocker in active bowel disease, no IL-6 blocker after diverticulitis.',
    'Serious infection hits about 5 in 100 people with rheumatoid arthritis on a biologic each year. Age, lungs and prednisone move that number more than the brand.',
    'IL-6 blockers and JAK inhibitors can hide infection: a normal CRP proves nothing on tocilizumab.',
    'One targeted drug at a time. Two together add infection, not benefit.',
  ],
  tools: ['name-decoder', 'avoid-board', 'infection-rate', 'jak-lanes'],
  facts: [
    F('The words', '- Monoclonal antibody: one antibody, made in cell culture, for one target.\n- Fusion protein (-cept): the catching end of a receptor tied to an antibody tail.\n- Cytokine: a messenger between immune cells, such as TNF or IL-6.\n- JAK: an enzyme on the inner end of many cytokine receptors. JAK1, JAK2, JAK3 and TYK2 work in pairs.\n- Boxed warning: the strongest safety statement on a US label.\n- Immunogenicity: the patient makes antibodies against the drug.\n- Biosimilar: a highly similar copy of a biologic. Interchangeable: a pharmacist may swap it, as state law allows.', ['names', 'upa', 'ada', 'biosim']),
    F('Reading the name', '- -cept: receptor decoy (etanercept, abatacept).\n- -mab: antibody, all names given before December 2021 (adalimumab, secukinumab).\n- -tinib: kinase inhibitor by mouth; here -citinib means JAK (tofacitinib, upadacitinib).\n- -pegol: wrapped in polyethylene glycol (certolizumab pegol).\n- Four letters after a hyphen (adalimumab-atto): a US tag for the maker, without meaning.\nSince December 2021 new antibodies end in -tug (natural form), -bart (engineered), -mig (two or more targets) or -ment (fragment). The middle part -ki- points to a cytokine; the old -li- is no longer used. Old names stay.', ['names', 'ada'], { updated: 'New endings' }),
    F('The classes and their targets', '- TNF: adalimumab, etanercept, infliximab, golimumab, certolizumab.\n- IL-6 receptor: tocilizumab, sarilumab.\n- T-cell brake (CTLA-4 on the tail, binds CD80/86): abatacept.\n- B cells (CD20): rituximab.\n- IL-17: secukinumab, ixekizumab. IL-12/23 or IL-23: ustekinumab, guselkumab.\n- IL-1: anakinra, canakinumab ([[still-disease]], [[periodic-fevers]]).\n- Lupus: belimumab, anifrolumab ([[lupus-treatment]]).\n- JAK: tofacitinib, baricitinib, upadacitinib.', ['knife', 'vax']),
    F('Doses from the labels', '- Adalimumab: 40 mg under the skin every 2 weeks.\n- Tocilizumab: IV 4, then 8 mg/kg every 4 weeks; or 162 mg every 2 weeks, every week from 100 kg.\n- Rituximab: 1,000 mg IV twice, 2 weeks apart; again not before 16 weeks. Methylprednisolone 100 mg IV 30 minutes before each.\n- Secukinumab: 150 mg every 4 weeks for the spine and joints, with or without 5 weekly starts.\n- Upadacitinib: 15 mg by mouth daily. Tofacitinib: 5 mg twice daily.', ['ada', 'tcz', 'rtx', 'sec', 'upa', 'tofa']),
    F('Children: age and weight', '- Adalimumab, from 2 years: 10 mg (10 to under 15 kg), 20 mg (15 to under 30), 40 mg (30 and up), every 2 weeks.\n- Tocilizumab, from 2 years, joints: 10 mg/kg IV under 30 kg, 8 mg/kg above, every 4 weeks.\n- Secukinumab: enthesitis-related arthritis from 4 years, psoriatic arthritis from 2; 75 mg (15 to under 50 kg) or 150 mg.\n- Upadacitinib, from 2 years after a TNF blocker: 3 mg (10 to under 20 kg), 4 mg (20 to under 30), 6 mg (30 and up) twice daily as liquid.\n- Tofacitinib: 3.2 mg, 4 mg (20 to under 40 kg) or 5 mg twice daily.', ['ada', 'tcz', 'sec', 'upa', 'tofa'], { updated: 'Labels 2026' }),
    F('Boxed warnings', '- TNF blockers: serious infection including tuberculosis; lymphoma and other cancer, also in children.\n- Tocilizumab, sarilumab: serious infection.\n- Rituximab: fatal infusion reactions, severe skin reactions, hepatitis B reactivation, PML (a viral brain infection).\n- JAK inhibitors: infection, death, cancer, heart attack and stroke, clots.\nNo box: abatacept, and the IL-17 and IL-23 blockers named here.', ['ada', 'tcz', 'rtx', 'upa', 'sec', 'aba']),
    F('What each class must not meet', '- TNF: multiple sclerosis or optic neuritis; heart failure, above all class III or IV.\n- Etanercept: uveitis and bowel disease (weak there; choose an antibody).\n- IL-17: active Crohn disease or ulcerative colitis; flares and new cases were seen.\n- IL-6: diverticulitis. Perforation occurred in 0.26 per 100 patient-years.\n- JAK: clots, heart attack or stroke in the past, smoking, age 65 or more.\n- Rituximab: hepatitis B without cover, low IgG.\n- Abatacept: COPD (serious events 27 vs 6% in a small trial group).', ['ada', 'sec', 'tcz', 'upa', 'oral', 'rtx', 'aba', 'acr21']),
    F('Infection by the numbers', 'Serious infections per 100 patient-years, rheumatoid arthritis:\n- UK register, all biologics: 5.5; tocilizumab 1.22 times etanercept (1.02 to 1.47). One in 10 died within 30 days of the infection.\n- Trials: adalimumab 4.3 vs 2.9 on control; tocilizumab 8 mg/kg 5.3 vs 3.9; upadacitinib 15 mg 3.5; tofacitinib 5 mg 2.7.\nTrials exclude frail people, so clinic rates are higher. Do not rank drugs across trials.', ['bsr', 'ada', 'tcz', 'upa', 'tofa']),
    F('JAK pairs', '- JAK1 + JAK3: IL-2, IL-4, IL-7, IL-15, IL-21 (lymphocytes).\n- JAK1 + JAK2 or TYK2: IL-6; JAK1 + JAK2: interferon gamma.\n- JAK1 + TYK2: type I interferon.\n- JAK2 + JAK2: erythropoietin and GM-CSF (red cells, granulocytes).\n- JAK2 + TYK2: IL-12 and IL-23.\nTNF, IL-1 and IL-17 use no JAK. This explains shingles (interferon and IL-15 down) and anemia at high dose (JAK2 down). Selectivity fades as the dose rises.', ['upa', 'tofa']),
    F('JAK inhibitors: the US rules', '- Only after a TNF blocker failed or was not tolerated.\n- Do not start with lymphocytes under 500, neutrophils under 1,000, or hemoglobin under 8 g/dL (tofacitinib: 9).\n- Blood counts at 4 to 8 weeks, then every 3 months (tofacitinib). Lipids at 4 to 12 weeks: LDL rises by about 15 mg/dL.\n- In people of 50 or more with a heart risk factor followed 4 years: major heart events 3.4 vs 2.5% and cancer 4.2 vs 2.9% against a TNF blocker.\n- Strong CYP3A4 drugs matter: rifampin cancels upadacitinib.\n- Contraception until 4 weeks after upadacitinib.', ['upa', 'tofa', 'oral'], { updated: 'Label Nov 2026' }),
    F('Infusion reactions and needles', 'Rituximab: 27 of 100 react to the first infusion (19 on placebo), 9 to the second (11 on placebo). Most are fever, chills, itch: slow or stop, treat, restart at half speed by your center protocol. Low pressure, wheeze or throat swelling is anaphylaxis: stop, epinephrine in the thigh. Injection site redness is common with pens and fades within weeks.', ['rtx']),
    F('When a good drug fades', 'The body may make antibodies against the drug. With adalimumab in rheumatoid arthritis 12 of 100 did alone and 1 of 100 with methotrexate; in children 26 and 6. So:\n- keep methotrexate beside a TNF antibody when it is tolerated\n- a drug that worked and then failed: another one of the class may work\n- a drug that never worked: change the class ([[ra-next-drugs]]).', ['ada', 'acr21']),
    F('Biosimilars', 'In NOR-SWITCH (482 people) disease worsened in 26% who stayed on the original infliximab and 30% who switched, within the preset margin. A copy has the same indications, warnings and monitoring. In October 2025 the FDA drafted a rule that drops switching studies for the "interchangeable" label; we found no final version.', ['switch', 'biosim'], { updated: 'Draft 2025', varies: true }),
    F('Real life', '- Refrigerate pens, never freeze. Let a pen warm for 15 to 30 minutes before use.\n- Fly with pens in hand luggage, in a cool pouch, with the label on.\n- Prior authorization: send diagnosis, drugs tried with dates and doses, score, TB and hepatitis results in the first letter.\n- Fever, antibiotics, or surgery: skip the dose and call ([[before-you-suppress]], [[pregnancy-surgery]]).', ['ada']),
  ],
  traps: [
    'Ruling out infection with a normal CRP in someone on tocilizumab or sarilumab.',
    'Giving etanercept to a child with uveitis. It treats the joints and leaves the eye alone.',
    'Adding a second biologic when the first one only half works.',
    'Calling a JAK inhibitor "a pill instead of a shot". On the US label it comes after a TNF blocker and carries five boxed warnings.',
    'Starting a drug for the joints without asking about the bowel, the nerves and the heart.',
  ],
};
const bjQ: Question[] = [
  Q('biologics-jak', 1, 'A 34-year-old with psoriatic arthritis had optic neuritis two years ago and has lesions on brain MRI. Which drug is the worst fit?', ['Secukinumab', 'Guselkumab', 'Adalimumab', 'Methotrexate'], 2, 'TNF blockers have been linked to new and worse demyelinating disease, so a person with optic neuritis needs another class. IL-17 and IL-23 blockers do not carry this warning.', ['ada', 'sec']),
  Q('biologics-jak', 2, 'A man with ankylosing spondylitis has bloody diarrhea and a fecal calprotectin of 1,200. Which change is most sensible?', ['Start secukinumab', 'Choose adalimumab or infliximab', 'Choose etanercept', 'Add ibuprofen', 'Start ixekizumab with sulfasalazine and watch the bowel for the next three months'], 1, 'Antibodies against TNF treat spine and bowel. IL-17 blockers can start or worsen bowel disease. Etanercept helps the spine but not the gut, and an NSAID can irritate it.', ['sec', 'ada']),
  Q('biologics-jak', 3, 'A woman on tocilizumab for 8 months has had left lower belly pain for two days. She is afebrile, and CRP is under 1 mg/L. What do you do?', ['Examine her and order a CT today', 'Reassure her, since CRP is normal', 'Give a laxative', 'Repeat CRP in a week'], 0, 'Blocking IL-6 switches off CRP and fever, so neither excludes diverticulitis or a perforation, a known harm of this class. Waiting for a CRP rise means waiting for something the drug prevents.', ['tcz']),
  Q('biologics-jak', 4, 'Which drug name belongs to a receptor decoy?', ['Tocilizumab', 'Baricitinib', 'Rituximab', 'Etanercept'], 3, 'The ending -cept marks a receptor fused to an antibody tail. The ending -mab is an antibody and -citinib a JAK inhibitor.', ['names']),
  Q('biologics-jak', 5, 'A 69-year-old woman, a former smoker with a stent, has active rheumatoid arthritis on methotrexate alone. She wants upadacitinib. What is the strongest argument against it today?', ['It is a pill', 'It cannot be combined with methotrexate', 'She has not had a TNF blocker, and her age, smoking and stent raise the risk', 'It works more slowly than a biologic, and she is in pain now'], 2, 'The US label puts JAK inhibitors after a TNF blocker, and the harm seen in the safety trial was concentrated in older people, smokers and people with heart disease. It can be combined with methotrexate and works fast.', ['upa', 'oral']),
  Q('biologics-jak', 6, 'A boy of 22 kg with polyarticular arthritis starts adalimumab. What is the label dose?', ['10 mg every week', '20 mg every 2 weeks', '40 mg every 2 weeks', '24 mg per square meter every 4 weeks'], 1, 'From 15 to under 30 kg the dose is 20 mg every 2 weeks. The 40 mg pen starts at 30 kg, and 10 mg is for 10 to under 15 kg.', ['ada']),
  Q('biologics-jak', 7, 'Why does a clinic keep methotrexate beside adalimumab in a child who tolerates both?', ['It lowers the risk of antibodies against the drug from about 26 to 6 of 100', 'It prevents tuberculosis, the main danger of a TNF blocker at any age', 'It removes the need for eye checks', 'It lets you skip the hepatitis test'], 0, 'Methotrexate lowers antibody formation, so the drug level holds. It does nothing against tuberculosis, and eye and hepatitis checks stay.', ['ada']),
];
const bjCards = C('biologics-jak', [
  ['-cept, -mab, -citinib', 'Receptor decoy, antibody, JAK inhibitor.'],
  ['New antibody endings since December 2021', '-tug, -bart, -mig, -ment.'],
  ['TNF blocker: two conditions to avoid', 'Demyelinating disease (multiple sclerosis, optic neuritis) and advanced heart failure.'],
  ['IL-17 blocker: what to ask first', 'Bowel symptoms or known inflammatory bowel disease.'],
  ['IL-6 blocker: the hidden danger', 'Infection or perforation with normal CRP and little fever.'],
  ['Rituximab: four boxed warnings', 'Infusion reactions, severe skin reactions, hepatitis B, PML.'],
  ['JAK inhibitor: five boxed warnings', 'Serious infection, death, cancer, major heart events, clots.'],
  ['JAK2 + JAK2 carries which signals?', 'Erythropoietin and GM-CSF: blocking it causes anemia and low counts.'],
  ['Serious infection on biologics, UK register', 'About 5.5 per 100 patient-years.'],
  ['Adalimumab in a child: three weight steps', '10 mg (10 to under 15 kg), 20 mg (15 to under 30), 40 mg (30 and up), every 2 weeks.'],
]);
const bjCases: CaseFile[] = [
  K('biologics-jak', 1, 'The right target for Ray', 'Rheumatology clinic, Fort Pierce. Ray, 57, a marina worker, has rheumatoid arthritis that methotrexate no longer holds.', [
    step('You want to add a drug. Which part of his history decides?', [['CDAI', '24', 'high'], ['Ejection fraction', '28%, class III', 'low'], ['Hepatitis B core antibody', 'negative'], ['TB blood test', 'negative']], [
      ['-His job: outdoor workers need a pill', 'Habits matter, but safety decides first.'],
      ['+The heart failure: no TNF blocker', 'Right. New and worse heart failure is on the label, and the guideline prefers another class in class III or IV.'],
      ['-The negative TB test: it forces a TNF blocker, because that class is the only one that can be given safely', 'A negative test permits; it does not choose.'],
    ]),
    step('He also had two bouts of diverticulitis. Which class do you pick?', [['Colonoscopy', 'many diverticula'], ['Smoking', '20 a day', 'high']], [
      ['-Tocilizumab, 162 mg every 2 weeks', 'IL-6 blockers carry a perforation warning, mostly from diverticulitis.'],
      ['-Upadacitinib', 'He smokes, has a sick heart and has had no TNF blocker.'],
      ['+Abatacept', 'Right. No heart warning, no perforation signal, no box. He has no COPD, which would be a reason for care.'],
      ['-Infliximab at a low dose', 'Still a TNF blocker.'],
    ]),
    step('Six months later CDAI is 9. He asks to add etanercept "to finish the job".', [['CDAI', '9']], [
      ['-Yes, for three months, then stop the weaker one of the two drugs', 'Combining a TNF blocker with abatacept raised serious infections without more benefit.'],
      ['+No: one targeted drug; check the methotrexate dose and what still hurts', 'Right. Low activity is already reached. The rest may be dose, osteoarthritis or pain.'],
      ['-Yes, if he also takes a low-dose antibiotic for as long as both drugs run', 'An antibiotic does not make the pair safe.'],
    ]),
    step('He calls: 38.6 C, cough, and his injection is due today.', [['Oxygen saturation', '93%', 'low']], [
      ['-Inject, then call again tomorrow', 'The next dose waits until an infection is treated.'],
      ['-Stop all drugs for good', 'A pause is enough in most infections.'],
      ['+Skip the dose, be seen today', 'Right. Film, blood tests and treatment now; restart when it has cleared.'],
    ]),
  ], 'Pick the class by what the patient cannot have. Then give one targeted drug, and stop it for infection.', ['ada', 'tcz', 'upa', 'aba', 'acr21']),
  K('biologics-jak', 2, 'Lina and the quiet eye', 'Pediatric rheumatology, Orlando. Lina, 5, 18 kg, has arthritis in 5 joints and uveitis found at screening.', [
    step('Methotrexate has not been enough for joints or eye. Which biologic?', [['Anterior chamber cells', '2+', 'high'], ['ANA', 'positive']], [
      ['-Etanercept once a week, since it has the longest record in children', 'It treats joints, but it is weak in uveitis.'],
      ['+Adalimumab 20 mg every 2 weeks', 'Right. An antibody against TNF that treats the eye. At 18 kg the dose is 20 mg.'],
      ['-Adalimumab 40 mg every 2 weeks', 'That dose begins at 30 kg.'],
      ['-Secukinumab 75 mg', 'Labeled for enthesitis and psoriatic forms, not for uveitis.'],
    ]),
    step('Her mother wants to stop methotrexate on the day adalimumab begins. Your advice?', [['ALT', 'normal'], ['Nausea', 'mild']], [
      ['+Keep both for now: fewer antibodies against adalimumab', 'Right. In children antibodies formed in 6 of 100 with methotrexate and 26 alone.'],
      ['-Stop: two drugs are always worse', 'These two are a planned pair, unlike two biologics.'],
      ['-Double the methotrexate instead', 'No reason, and more nausea.'],
    ]),
    step('What must be done before the first injection?', [['Live vaccines', 'second MMR and varicella not given']], [
      ['-Nothing, it is urgent, and children her age do not carry tuberculosis or hepatitis', 'A TB and hepatitis test takes two days.'],
      ['-Give MMR and varicella tomorrow, then adalimumab in the same week', 'Live vaccines under fresh TNF blockade are to be avoided.'],
      ['+TB and hepatitis B tests, non-live vaccines up to date, and a word with the vaccine team about the live ones', 'Right. The eye cannot wait 4 weeks without thought, so this is a shared decision.'],
    ]),
    step('At 14 months the eye flares after a long quiet spell. First step?', [['Cells', '2+', 'high'], ['Missed doses', 'none']], [
      ['-A second biologic on top', 'Two together are not an option.'],
      ['+Check drug level and antibodies, treat the eye with drops', 'Right. A low level with antibodies means a new drug; a low level without them, a shorter interval.'],
      ['-Eye surgery', 'Not for active inflammation.'],
      ['-Wait for the next eye visit in 3 months', 'Sight can be lost in silence.'],
    ]),
  ], 'In a child, the eye picks the biologic, the weight picks the dose, and methotrexate keeps it working.', ['ada', 'sec', 'vax', 'jia26']),
];

/* ═════════════ 4. before-you-suppress ═════════════ */
const bs: Topic = {
  id: 'before-you-suppress', name: 'Before you suppress: TB, hepatitis, vaccines', short: 'Screening', pillar: 'drugs', hue: 160, icon: 'Shield',
  oneLiner: 'An hour of questions, two tubes of blood and a vaccine plan prevent the infections that these drugs let loose.',
  bigIdeas: [
    'Screen on the day you first think of a strong drug, not on the day it is due. Most tests stay valid, and prednisone blurs some of them.',
    'Sleeping tuberculosis: treat first, and start the biologic after one month of treatment.',
    'Hepatitis B: three tests for everyone (HBsAg, anti-HBc, anti-HBs). The risk depends on the pattern AND the drug. Rituximab is the highest in every pattern.',
    'Non-live vaccines can be given at any time. Live ones need an open window: a pause before and 4 weeks after.',
    'Two vaccine timings to know by heart: hold methotrexate for 2 weeks after the flu vaccine, and place other vaccines just before the next rituximab.',
    'During an infection that needs antibiotics or a bed: skip the dose, treat, restart when it is over.',
  ],
  tools: ['screen-list', 'tb-start', 'hbv-reader', 'vaccine-window'],
  facts: [
    F('The words', '- Latent TB: living but sleeping bacteria, no illness, not contagious.\n- IGRA: a blood test that measures interferon gamma after contact with TB proteins.\n- TST: the skin test, read in millimeters after 2 to 3 days.\n- HBsAg: surface antigen; positive means the hepatitis B virus is there now.\n- Anti-HBc: core antibody; positive means contact at some time.\n- Anti-HBs: surface antibody; from healing or from vaccine.\n- Reactivation: a sleeping virus that multiplies again.\n- Prophylaxis: treatment that prevents.\n- Live vaccine: a weakened germ that still multiplies (MMR, varicella, rotavirus, nasal flu, yellow fever).', ['tbtest', 'aga', 'vax']),
    F('The list before a biologic or JAK inhibitor', '- TB: IGRA, questions on birthplace, travel, contacts; chest film if positive\n- Hepatitis B: HBsAg, anti-HBc, anti-HBs; hepatitis C antibody; HIV by risk\n- Blood count, liver tests, creatinine; lipids for IL-6 and JAK blockers; IgG before rituximab\n- Vaccine record, chickenpox and measles history\n- Places lived: worms and soil fungi\n- Teeth, skin sores, catheters, earlier infections\n- Pregnancy plans ([[pregnancy-surgery]]).\nEULAR also suggests thinking of TB tests before conventional drugs and steroids in people at risk.', ['euinf', 'aga', 'upa', 'rtx']),
    F('Which TB test?', '- IGRA from age 5, above all after a BCG vaccine, which can turn the skin test positive. EULAR prefers it in all adults.\n- Skin test under 5 years. In people at high risk of progression 5 mm counts as positive.\n- Steroids and DMARDs weaken the skin test.\n- Indeterminate means the test failed, often because of steroid or few lymphocytes: repeat it, or use the other test. It never means negative.\nNo test separates sleeping from active TB: symptoms and a chest film do that.', ['tbtest', 'euinf']),
    F('Treating sleeping TB', 'After active TB is excluded (CDC 2020):\n- rifampin daily for 4 months: 10 mg/kg, children 15 to 20 mg/kg, at most 600 mg\n- isoniazid + rifapentine once a week, 12 doses, from age 2: isoniazid 15 mg/kg (25 mg/kg at 2 to 11 years), at most 900 mg\n- isoniazid + rifampin daily for 3 months\n- isoniazid alone for 6 or 9 months: second choice\nRifampin speeds up the breakdown of birth control pills, warfarin, prednisone and JAK inhibitors. Isoniazid and methotrexate both strain the liver.', ['ltbi', 'upa']),
    F('When may the biologic start?', 'After at least one month of treatment for sleeping TB. This is mostly expert opinion, and an urgent need can change it together with a TB specialist. Active TB: finish or nearly finish treatment first. TNF antibodies (infliximab, adalimumab) raise the risk more than etanercept. On adalimumab in the US and Canada active TB was seen in 0.05 per 100 patient-years, worldwide in 0.20, mostly in the first 8 months. Ask about cough, weight and night sweats at each visit: a negative test can be wrong.', ['sftb', 'ada'], { varies: true }),
    F('Hepatitis B: reading three tests', '- HBsAg +, core +: infected now\n- HBsAg -, core +: past infection, virus asleep in the liver\n- HBsAg -, core -, anti-HBs +: vaccinated\n- all negative: not protected, so vaccinate\nIf HBsAg or core is positive, add HBV DNA. Anti-HBs in a core-positive person does not change the decision.', ['aga']),
    F('Hepatitis B: pattern times drug', 'AGA 2025. Low is under 1%, moderate 1 to 10%, high above 10%.\nHBsAg positive:\n- high: rituximab, TNF (33%), JAK (33%), IL-6, IL-17 and IL-23 (26%), prednisone above 10 mg for 4 weeks\n- moderate: abatacept, low-dose prednisone\n- low: methotrexate, azathioprine, a joint injection\nOnly core positive:\n- high: rituximab\n- moderate: JAK (1.8%), IL-6, IL-17 and IL-23 (1.3%), abatacept (4.6%), prednisone above 10 mg\n- low: TNF (0.2%), methotrexate, azathioprine, low-dose prednisone.', ['aga'], { updated: 'AGA 2025' }),
    F('What to do with the risk', '- High: antiviral prophylaxis (entecavir or a tenofovir) before the drug.\n- Moderate: prophylaxis preferred; watching is an option for core-only patients.\n- Low: watch. HBV DNA and ALT every 1 to 3 months.\nGo on until at least 6 months after the drug ends, 12 months after rituximab: the label reports reactivation up to 24 months later. HBsAg positive people need a liver clinic in any case. Hepatitis C: a positive RNA means referral and cure, mostly within 12 weeks of pills.', ['aga', 'rtx', 'euinf']),
    F('Pneumocystis: who gets prevention?', 'In a Korean study of people on 30 mg of prednisone or more for at least 4 weeks:\n- lung infection in 2.4 per 100 person-years without prevention; 11 of 30 died\n- trimethoprim-sulfamethoxazole cut it by 93%\n- treat 52 to prevent one; 32 when the start was 60 mg or more\n- serious drug reactions: 1 in 131\nEULAR: consider it above 15 to 30 mg for more than 2 to 4 weeks. After rituximab for vasculitis: for at least 6 months. Lupus patients react to sulfa more often: ask, and have another drug ready.', ['pjp', 'euinf', 'rtx'], { varies: true }),
    F('Worms, fungi, chickenpox', '- Strongyloides: a threadworm of warm soils that can sleep for decades. Any steroid dose can set it free, and more than half die. IgG blood test before steroids in people from the tropics, or with unexplained eosinophils. Ivermectin 200 mcg/kg; exclude Loa loa first in people from Central or West Africa.\n- Soil fungi: Histoplasma (Ohio and Mississippi valleys), Coccidioides (Southwest), Blastomyces. No routine test; think of them in any fever with lung spots.\n- Chickenpox contact without immunity: immune globulin within 10 days. Chickenpox on high-dose steroid: IV acyclovir.', ['strong', 'ada', 'vari']),
    F('Non-live vaccines: when', 'Give them in any phase of the disease, several on one day if needed.\n- Flu: hold methotrexate for 2 weeks after it, if the joints allow. Other vaccines: no hold.\n- Prednisone of 20 mg or more: flu now, the others when the dose is lower.\n- Rituximab: flu in season, without waiting. The others when the next dose is due, then wait 2 weeks or more with the drug.\n- All other drugs: go on.', ['vax']),
    F('Which vaccines on suppression', '- Flu every year: high-dose or adjuvanted from 18 on suppression\n- Pneumococcal: one dose of PCV20 or PCV21 completes it\n- Zoster (recombinant, not live): from 18 or 19 years, 2 doses, 2 to 6 months apart, 1 to 2 months when time is short\n- HPV: up to 45 if not vaccinated\n- RSV: one dose from 75, from 50 with risk, and in the 2026 family medicine schedule from 19 when immunocompromised\n- Hepatitis B when all three tests are negative\n- COVID-19 by current advice.', ['vax', 'rzv', 'adult'], { varies: true, updated: '2026' }),
    F('Live vaccines: the window', 'Time off the drug BEFORE a live vaccine, and always 4 weeks after:\n- prednisone, methotrexate, azathioprine, leflunomide, mycophenolate: 4 weeks\n- JAK inhibitors: 1 week\n- TNF, IL-6, IL-17, IL-23, abatacept, belimumab, anifrolumab: one dosing interval\n- rituximab: 6 months\n- immune globulin: 8 months after 400 mg/kg, 11 months after 2 g/kg\nLow-dose steroid, methotrexate and azathioprine may be shortened when the vaccine is urgent, as in a measles outbreak.', ['vax']),
    F('Children and the household', '- Complete MMR and varicella before treatment if the disease can wait; do not delay a sick child for it.\n- On methotrexate or a low dose, European experts allow MMR boosters and varicella vaccine under set conditions: ask the specialist.\n- Family members get their vaccines, MMR, varicella and rotavirus too. Nasal flu spray is the one to avoid around the severely suppressed.\n- In January 2026 the CDC cut its childhood schedule. A court stayed the change in March, and in December 2026 the early-2025 schedule was legally in force. The AAP never dropped the vaccines, and children on these drugs are a risk group under each version.', ['vax', 'pres', 'sched', 'adult'], { varies: true, updated: 'Dec 2026' }),
    F('Infection during treatment', '- Cold without fever: go on.\n- Fever, antibiotics or a hospital bed: skip the biologic or JAK inhibitor, and methotrexate if the kidneys or the marrow are at risk. Never stop prednisone.\n- Restart when the treatment is finished and the person is well.\n- Shingles: antivirals at once, JAK inhibitor off until healed.\n- Tell every patient: at 38.0 C (100.4 F) call the same day.', ['upa', 'sec', 'ada', 'ese']),
  ],
  traps: [
    'Reading "indeterminate" as "negative".',
    'Testing only HBsAg. The core antibody is the one that rituximab cares about.',
    'Believing that anti-HBs protects a core-positive person from reactivation under rituximab.',
    'Calling Shingrix a live vaccine and withholding it.',
    'Holding every drug for every vaccine. Only methotrexate, only for flu, only 2 weeks.',
    'Giving prednisone to someone from the tropics with eosinophils, without a thought for worms.',
  ],
};
const bsQ: Question[] = [
  Q('before-you-suppress', 1, 'A nurse born in the Philippines had BCG as a baby. She needs adalimumab. Skin test 12 mm, IGRA negative, no symptoms, normal film, no known contact. What does the pattern suggest most?', ['Active tuberculosis', 'A faulty IGRA that must be ignored', 'A skin test turned positive by BCG', 'A reason never to use a TNF blocker'], 2, 'BCG can turn the skin test positive but does not affect the IGRA, which is why IGRA is preferred. Active disease is unlikely without symptoms and with a clear film. Still, ask about contacts, and repeat the IGRA if her risk is high.', ['tbtest', 'euinf']),
  Q('before-you-suppress', 2, 'A man has a positive IGRA, a normal film and no symptoms. He starts rifampin today. When may infliximab begin?', ['In about one month', 'Today', 'After 9 months', 'After a negative IGRA'], 0, 'One month of treatment for latent TB is the usual minimum before a biologic. An IGRA often stays positive after successful treatment, so waiting for a negative one never ends.', ['sftb', 'ltbi']),
  Q('before-you-suppress', 3, 'HBsAg negative, anti-HBc positive, anti-HBs positive. Rituximab is planned. What is right?', ['Nothing: with anti-HBs in the blood she is protected, as after a vaccine', 'Hepatitis B vaccine, then rituximab', 'ALT once a year', 'Rituximab is forbidden for life', 'HBV DNA, and an antiviral that goes on for 12 months after the last dose'], 4, 'With rituximab past infection is in the high-risk group, whatever anti-HBs shows, so prophylaxis is strongly advised and outlasts the drug by at least a year. Yearly ALT would notice the hepatitis too late.', ['aga', 'rtx']),
  Q('before-you-suppress', 4, 'The same pattern (only anti-HBc and anti-HBs positive) in a woman who starts adalimumab. Which plan fits the 2025 guideline?', ['No follow-up is needed at all after a single normal ALT and a clear ultrasound of the liver', 'HBV DNA and ALT every 1 to 3 months', 'Lifelong entecavir', 'Liver biopsy'], 1, 'With a TNF blocker reactivation in past infection is about 0.2%, the low group, so watching is enough. With HBsAg positive the same drug would be high risk.', ['aga']),
  Q('before-you-suppress', 5, 'A man with quiet arthritis takes methotrexate on Mondays. He gets his flu vaccine on a Friday in October. What do you tell him?', ['Skip the next two Mondays', 'Stop four weeks before and after', 'Take it as usual', 'Skip one dose before the vaccine'], 0, 'Two weeks without methotrexate after the flu vaccine raise the antibody response; quiet joints can afford that. The four-week rule belongs to live vaccines, and a pause before the flu vaccine does not help.', ['vax']),
  Q('before-you-suppress', 6, 'Rituximab was given in January and is due again in July. When is pneumococcal vaccine best placed?', ['In February', 'On the same day as the infusion in July, to save one visit', 'In late June or July, with rituximab at least 2 weeks later', 'Never, since B cells are gone'], 2, 'B cells recover slowly, so the best moment is just before the next dose, then a delay of 2 weeks or more. In February hardly any antibody would be made. Flu vaccine is the exception: in season, at once.', ['vax']),
  Q('before-you-suppress', 7, 'A 52-year-old roofer from Honduras needs prednisone 60 mg for vasculitis. Eosinophils are 1,400. What should be added today?', ['Three stool tests on three days, and prednisone when all are negative', 'Strongyloides IgG, and early ivermectin if steroids cannot wait', 'Fluconazole', 'Nothing: eosinophils fit vasculitis'], 1, 'Any steroid can turn a silent Strongyloides infection into a deadly one. Stool misses most cases. Eosinophils may belong to the vasculitis, but that does not exclude the worm. People from parts of Central and West Africa need a check for Loa loa first.', ['strong']),
];
const bsCards = C('before-you-suppress', [
  ['IGRA or skin test?', 'IGRA from age 5, above all after BCG. Skin test under 5.'],
  ['Indeterminate IGRA', 'The test failed. Repeat or use the other test; never read it as negative.'],
  ['Latent TB: when can the biologic start?', 'After at least 1 month of treatment.'],
  ['Rifampin for latent TB', '10 mg/kg (children 15 to 20), at most 600 mg, daily for 4 months.'],
  ['HBsAg negative, anti-HBc positive', 'Past infection. High risk with rituximab, low with a TNF blocker.'],
  ['How long does hepatitis B prophylaxis go on?', 'At least 6 months after the drug, 12 after rituximab.'],
  ['Methotrexate and flu vaccine', 'Hold 2 weeks after the vaccine if the disease allows. Not for other vaccines.'],
  ['Live vaccine and methotrexate, JAK, rituximab', 'Stop 4 weeks, 1 week, 6 months before; restart 4 weeks after.'],
  ['Pneumocystis prevention: when to think of it', 'Prednisone above 15 to 30 mg for more than 2 to 4 weeks.'],
  ['Chickenpox contact without immunity', 'Varicella immune globulin within 10 days.'],
]);
const bsCases: CaseFile[] = [
  K('before-you-suppress', 1, 'The test before the infusion', 'Infusion center, Hialeah. Mei, 61, seamstress, has vasculitis and needs rituximab soon.', [
    step('The referral says "hepatitis B negative". What do you look for in the file?', [['HBsAg', 'negative'], ['Other hepatitis tests', 'not found']], [
      ['-Nothing, HBsAg is negative, and that is the test for hepatitis B', 'The surface antigen alone misses past infection.'],
      ['+The core antibody, and order it if it is missing', 'Right. The label demands HBsAg and anti-HBc before the first dose.'],
      ['-ALT', 'It is normal in sleeping infection.'],
    ]),
    step('Results come back the same evening.', [['Anti-HBc', 'positive', 'high'], ['Anti-HBs', 'positive'], ['HBV DNA', 'not detected']], [
      ['-She is immune: go ahead', 'The virus sleeps in the liver. B cells hold it there, and rituximab removes them.'],
      ['-Cancel rituximab and use a TNF blocker', 'It does not treat this vasculitis.'],
      ['+Start entecavir, then give rituximab as planned', 'Right. High-risk drug: prophylaxis first, and no delay of weeks is needed.'],
      ['-Give hepatitis B vaccine today', 'She has had the infection. A vaccine does not hold it down.'],
    ]),
    step('Prednisone is 60 mg a day. What else should be prevented?', [['Sulfa allergy', 'none'], ['Creatinine', '1.0 mg/dL']], [
      ['+Pneumocystis, with trimethoprim-sulfamethoxazole', 'Right. At 60 mg or more, treating about 32 people prevents one infection. She takes no methotrexate.'],
      ['-Nothing until she coughs, then a chest film', 'In the study one in three with this infection died.'],
      ['-Everything: three antibiotics and an antifungal, since she will have no working defenses at all for a year', 'Each drug has its own harm. Prevent what is frequent and deadly.'],
    ]),
    step('She finished rituximab 5 months ago and wants to stop entecavir.', [['HBV DNA', 'not detected'], ['ALT', 'normal']], [
      ['-Stop: 5 months without rituximab is enough, and the virus was never found in the blood', 'Reactivation has been seen up to 2 years after the last dose.'],
      ['-Stop and check ALT next year', 'Too late to act.'],
      ['+Go on until at least 12 months after the last dose, then watch', 'Right. HBV DNA and ALT every 1 to 3 months after stopping as well.'],
    ]),
  ], 'With rituximab the core antibody decides. Start the antiviral first and stop it last.', ['aga', 'rtx', 'pjp']),
  K('before-you-suppress', 2, 'Measles in the next county', 'Pediatric rheumatology, Sarasota. Jonas, 4, has new polyarticular arthritis and wants to play soccer again. He has had one MMR dose.', [
    step('Methotrexate should start. His joints hurt but he can play. What do you do about vaccines?', [['MMR', '1 dose'], ['Varicella', '1 dose'], ['Steroid', 'none']], [
      ['-Start today and forget live vaccines for good', 'There is an open window right now.'],
      ['+Second MMR and varicella today, methotrexate about 4 weeks later if the joints can wait', 'Right. Both on one day. Joint injections or an NSAID can carry him through.'],
      ['-All live vaccines after a year of methotrexate', 'Then they would need a pause of the drug.'],
      ['-Refuse methotrexate until he is 6', 'The joints would pay.'],
    ]),
    step('His mother read that the government no longer wants some vaccines. What is true at the end of 2026?', [['Source', 'social media']], [
      ['-The federal cut is in force, the AAP agrees with it, and Jonas needs only what the new list still names', 'A court stayed it in March, and the AAP never agreed.'],
      ['-It concerns only adults', 'It was the childhood schedule.'],
      ['+The cut was stayed in court, the AAP schedule is unchanged, and Jonas is a risk child under each version', 'Right. Say it calmly, and offer the next appointment.'],
    ]),
    step('A year later he is on adalimumab. His baby sister is due for MMR and rotavirus vaccines. May she have them?', [['Jonas', 'on adalimumab + methotrexate']], [
      ['+Yes, both, on time; wash hands after diapers', 'Right. Vaccinated family members are his best shield.'],
      ['-No live vaccine for anyone in the house while Jonas is on treatment', 'This leaves both children open to measles.'],
      ['-Only if Jonas moves out for 4 weeks', 'Not needed.'],
    ]),
    step('In October the family gets flu vaccines. Which plan is right?', [['Sister', '13 months'], ['Father', 'asks for the nasal spray']], [
      ['-Nasal spray for all: no needles, and it protects small children best of all', 'It is live, so not for Jonas, and best avoided around the severely suppressed.'],
      ['-Jonas skips it', 'He needs it most.'],
      ['+Injected vaccine for all; methotrexate pauses for 2 weeks if his joints stay quiet', 'Right. Adalimumab goes on.'],
    ]),
  ], 'The best moment for a live vaccine is before the first dose. After that, vaccinate the family and use the non-live ones.', ['vax', 'sched', 'pres', 'adult']),
];

/* ═════════════ 5. pregnancy-surgery ═════════════ */
const ps: Topic = {
  id: 'pregnancy-surgery', name: 'Pregnancy, contraception, surgery', short: 'Life events', pillar: 'drugs', hue: 325, icon: 'Baby',
  oneLiner: 'Two events that can be planned. Quiet disease on the right drugs is the best start to both.',
  bigIdeas: [
    'Ask every patient, teens too: would you like to be pregnant in the next year? The answer changes the prescription today.',
    'Active disease harms a pregnancy more than the compatible drugs do. Do not stop hydroxychloroquine.',
    'Stop ahead of time: methotrexate 1 to 3 months by the rheumatology guideline (6 on the label), mycophenolate over 6 weeks, cyclophosphamide 3 months. Leflunomide needs a washout.',
    'Three blood tests before pregnancy in lupus and related disease: anti-Ro, anti-La and the antiphospholipid set.',
    'No estrogen with antiphospholipid antibodies. An IUD is safe with almost everything.',
    'Before a hip or knee replacement: keep the old drugs, skip one cycle of the biologic, and hold a JAK inhibitor for 3 days.',
  ],
  tools: ['drug-trimester', 'pill-picker', 'flare-in-pregnancy', 'surgery-calendar'],
  facts: [
    F('The words', '- Preconception visit: the visit that plans drugs, tests and timing before pregnancy.\n- Teratogen: a drug that can cause malformations.\n- Washout: active removal of a drug, here leflunomide with cholestyramine.\n- aPL: antiphospholipid antibodies ([[antiphospholipid]]).\n- Anti-Ro: an antibody that crosses the placenta and can scar the baby\'s heart conduction ([[lupus-children]]).\n- Preeclampsia: high pressure with organ trouble after week 20.\n- Dosing cycle: the time between two doses. Perioperative: around an operation.', ['repro', 'knife']),
    F('Six quiet months', 'Aim for about 6 months of quiet disease on drugs that can stay. After a switch, watch for several months that the new plan holds. Until then use effective contraception. In lupus add: urine protein, blood pressure, kidney function, aPL, anti-Ro. Invite the partner: his drugs count as well.', ['repro']),
    F('Drugs that can stay', 'Before, during and after pregnancy:\n- hydroxychloroquine: for all with lupus, and for all with anti-Ro\n- sulfasalazine with extra folic acid: the drug blocks folate uptake\n- azathioprine, cyclosporine, tacrolimus, colchicine\n- certolizumab throughout; other TNF blockers too. The US guideline of 2020 stops most in the third trimester, the European update of 2024 allows all to the end when needed\n- prednisone, at 10 mg or less if possible; from 20 mg add another drug and come down.', ['repro', 'eupreg', 'ssz'], { varies: true, updated: 'Europe 2024' }),
    F('Drugs that must go', '- Methotrexate: US label 6 months after the last dose, ACR 1 to 3 months. In an unplanned pregnancy stop at once, folic acid 5 mg a day and call high-risk obstetrics.\n- Mycophenolate: more than 6 weeks before. About 1 in 5 exposed babies had a malformation. Pregnancy test before, and again after 8 to 10 days.\n- Cyclophosphamide: 3 months before; in the second or third trimester only for danger to life or organ.\n- Leflunomide: washout. Thalidomide: 1 to 3 months.\n- JAK inhibitors: upadacitinib 4 weeks. Rituximab: label 12 months; guidelines allow it closer when the disease demands it.', ['mtx', 'repro', 'mmf', 'upa', 'rtx'], { varies: true }),
    F('Leflunomide washout', 'The active form can stay for up to 2 years. Cholestyramine 8 g three times a day for 11 days clears it. Check that the level is under 0.02 mg/L twice, at least 14 days apart. Once it is undetectable, loss and malformation are not more frequent than in others. Do the washout also when a pregnancy is found on the drug.', ['lef', 'repro']),
    F('Men who want to be fathers', '- Cyclophosphamide: stop 12 weeks before, and bank sperm before the first dose.\n- Thalidomide: stop 4 weeks before.\n- Sulfasalazine: continue; if conception takes long, test the semen. The low count recovers off the drug.\n- Methotrexate: the US label says contraception until 3 months after; the ACR (conditionally) and EULAR 2024 let men continue.\n- Leflunomide, mycophenolate, biologics: compatible by EULAR 2024.', ['repro', 'eupreg', 'mtx', 'ssz'], { varies: true }),
    F('Pain pills and aspirin', '- NSAIDs: from week 20 only if truly needed, lowest dose, and an ultrasound of the fluid after 48 hours; none from week 30 (the duct near the heart can close). They can also delay ovulation: stop if conception is slow.\n- Aspirin 81 mg is a different matter: start after week 12 (ACR: in the first trimester, before week 16) in everyone with lupus or aPL. In high-risk women it lowers preeclampsia by about 15% (relative risk 0.85, 0.75 to 0.95) and preterm birth by 20%.\n- Obstetric antiphospholipid syndrome: aspirin and heparin.', ['nsaid', 'asa', 'repro']),
    F('What the disease does', '- Rheumatoid arthritis: 60% improve in pregnancy (123 of 204), 47% flare after birth (63 of 135).\n- Lupus: flares are 1.6 times as frequent in pregnancy and 1.5 times in the 3 months after. On hydroxychloroquine 1.26 (0.88 to 1.69), without it 1.83 (1.34 to 2.45).\nBook the rheumatology visit for 4 to 6 weeks after birth before the baby comes.', ['rapreg', 'lupreg']),
    F('Anti-Ro: look at the heart', 'Test once, before or early in pregnancy; do not repeat. If positive: hydroxychloroquine, and fetal heart ultrasound from week 16 to 18 through week 26, weekly if a previous child had heart block or neonatal lupus. First or second degree block: dexamethasone 4 mg a day may be tried. Complete block: steroid is advised against.', ['repro']),
    F('Contraception', '- aPL positive: no estrogen in any form (pill, patch, ring) and no depot shot. IUD or progestin-only pill; the CDC also rates the implant as acceptable.\n- Lupus, quiet, aPL negative: any effective method, IUD or implant best; not the patch.\n- Lupus, active or kidney disease: IUD or progestin only.\n- On mycophenolate: an IUD alone, or two other methods, since it may weaken the pill.\n- Steroids or weak bones: avoid long use of the depot shot.\nFailures in a year: IUD or implant under 1%, pill 5 to 8%, condoms 18%. Emergency pills are fine for all.', ['repro', 'mec'], { updated: 'CDC 2024' }),
    F('Breastfeeding and the baby\'s vaccines', '- Fine: hydroxychloroquine, sulfasalazine, azathioprine, TNF blockers, other biologics, prednisone under 20 mg a day.\n- Not: methotrexate (1 week after the last dose), leflunomide, mycophenolate, cyclophosphamide, JAK inhibitors (upadacitinib: 6 days after).\n- Rotavirus vaccine is live. After a TNF blocker in the second half of pregnancy the baby gets it on time; after rituximab wait until 6 months of age, which is past the usual window.', ['repro', 'eupreg', 'mtx', 'upa', 'vax'], { varies: true }),
    F('Hip or knee replacement: the calendar', '- Go on: methotrexate, sulfasalazine, hydroxychloroquine, leflunomide, apremilast.\n- Biologics: operate in the week after one full cycle. Adalimumab every 2 weeks: week 3. Etanercept weekly: week 2. Infliximab every 8 weeks: week 9. Rituximab: month 7.\n- JAK inhibitors: 3 days off, operate on day 4.\n- Lupus: severe disease continues its drugs (rituximab: months 4 to 6); mild disease stops mycophenolate, azathioprine or a calcineurin inhibitor 1 week before.\n- Restart about 14 days after, once the wound is closed and dry.', ['knife']),
    F('Steroid on the day', 'For joint replacement the US guideline keeps the usual daily dose and gives no extra. UK anesthetists give hydrocortisone 100 mg at induction to anyone on 5 mg or more for 4 weeks. Ask your anesthetist which one applies, before the day. Birth: no stress dose for a vaginal birth, yes for a cesarean (ACR). Aim for under 20 mg a day before elective surgery.', ['knife', 'ukop', 'repro'], { varies: true }),
    F('Cyclophosphamide and the ovary', 'Risk rises with age and total dose. With monthly IV cyclophosphamide the ACR suggests monthly leuprolide, 10 to 14 days before each dose. Low-dose lupus schedules may not need it. Talk about egg or sperm banking before the first infusion, with teenagers as well: an hour now, a family later. Testosterone does not protect the testis.', ['repro']),
  ],
  traps: [
    'Stopping hydroxychloroquine when the pregnancy test turns positive.',
    'Prescribing mycophenolate or methotrexate to a 16-year-old without a private talk about contraception.',
    'Writing "birth control pill" in lupus before the antiphospholipid tests are back.',
    'Stopping methotrexate for a knee replacement. It raises flares and does not lower infections.',
    'Stating that an exposed baby can have no live vaccine at all. After a TNF blocker rotavirus vaccine is given on time.',
  ],
};
const psQ: Question[] = [
  Q('pregnancy-surgery', 1, 'A woman of 29 with quiet lupus on hydroxychloroquine finds out she is 6 weeks pregnant and asks which drugs to stop. She takes nothing else. What do you say?', ['Stop hydroxychloroquine until week 12, when the organs have formed', 'Keep hydroxychloroquine and add aspirin 81 mg around week 12', 'Switch to prednisone 10 mg', 'Stop it for good'], 1, 'Hydroxychloroquine lowers flares in pregnancy and is compatible, and lupus alone is reason enough for aspirin against preeclampsia. Stopping it raises the risk of a flare, and prednisone is no better partner.', ['repro', 'lupreg', 'asa']),
  Q('pregnancy-surgery', 2, 'A 24-year-old with lupus has a lupus anticoagulant, found twice. She asks for contraception. Which is the best offer?', ['Vaginal ring', 'Combined pill with low estrogen', 'Depot medroxyprogesterone', 'Patch', 'Levonorgestrel IUD'], 4, 'Estrogen adds clot risk to clot risk and is category 4 with these antibodies. The depot shot is category 3. The hormone IUD is category 2 and fails in under 1% a year.', ['repro', 'mec']),
  Q('pregnancy-surgery', 3, 'Adalimumab is given every 2 weeks. The last injection was on March 1. When is the knee replacement best placed?', ['March 5', 'March 9', 'The week that starts March 15', 'April 26'], 2, 'The rule is one full cycle plus the next week: surgery falls in week 3, when the next dose would be due. March 9 is in the middle of the cycle. Waiting until late April risks a flare for nothing.', ['knife']),
  Q('pregnancy-surgery', 4, 'A 31-year-old stopped leflunomide three months ago and wants to conceive now. What is missing?', ['Nothing; three months is enough for a daily tablet', 'A 6-month wait', 'A switch to methotrexate', 'Cholestyramine washout and two low levels'], 3, 'The active metabolite can stay for up to two years. Cholestyramine clears it in 11 days, proven by two levels under 0.02 mg/L at least 14 days apart. Methotrexate is itself harmful to a fetus.', ['lef', 'repro']),
  Q('pregnancy-surgery', 5, 'At 31 weeks a woman with rheumatoid arthritis has a swollen wrist. Which treatment should she not get?', ['A single steroid injection into the wrist', 'Ibuprofen 600 mg three times a day', 'Certolizumab', 'Prednisone 5 mg', 'Acetaminophen'], 1, 'From week 30 NSAIDs can close the fetal duct near the heart, and from week 20 they can lower the fluid. The other choices are compatible. Low-dose aspirin is not covered by this warning.', ['nsaid', 'repro']),
  Q('pregnancy-surgery', 6, 'A mother had adalimumab until week 34. Her baby is 2 months old and well. Which statement about rotavirus vaccine is right?', ['It may be given on time', 'It must wait until 12 months', 'It is never allowed', 'It needs immune globulin first'], 0, 'The ACR conditionally advises rotavirus vaccine within the first 6 months after TNF exposure. Waiting to 12 months means missing it, since the series has to be finished in infancy. After rituximab the advice is to wait beyond 6 months.', ['vax']),
  Q('pregnancy-surgery', 7, 'A 40-year-old man with lupus nephritis needs cyclophosphamide. He and his wife want a child. Which step comes first?', ['Testosterone with each infusion', 'Leuprolide for him', 'Sperm banking before the first dose, then contraception until 12 weeks after the last', 'Nothing before treatment, since cyclophosphamide affects the eggs of women but not sperm'], 2, 'Cyclophosphamide can end sperm production and damages developing sperm. Testosterone gives no protection, and leuprolide is advised for women on monthly infusions.', ['repro']),
];
const psCards = C('pregnancy-surgery', [
  ['Drugs to stop before pregnancy', 'Methotrexate, mycophenolate, cyclophosphamide, leflunomide, thalidomide, JAK inhibitors.'],
  ['Methotrexate before pregnancy: label and ACR', 'Label 6 months after the last dose; ACR 1 to 3 months.'],
  ['Leflunomide washout', 'Cholestyramine 8 g three times a day for 11 days; level under 0.02 mg/L twice, 14 days apart.'],
  ['Hydroxychloroquine in pregnancy', 'Continue. Add it in anti-Ro positive women.'],
  ['Anti-Ro positive: heart ultrasound when?', 'From week 16 to 18 through week 26.'],
  ['aPL positive: which contraception?', 'IUD or progestin-only pill. No estrogen, no depot shot.'],
  ['NSAIDs in pregnancy', 'Avoid from week 20 unless needed; none from week 30. Aspirin 81 mg is allowed.'],
  ['Rheumatoid arthritis in pregnancy', '60% improve; 47% flare after birth.'],
  ['Surgery and biologics', 'Operate in the week after one full dosing cycle; restart at about 14 days if the wound is closed.'],
  ['Surgery and JAK inhibitors', '3 days off, operate on day 4.'],
]);
const psCases: CaseFile[] = [
  K('pregnancy-surgery', 1, 'Sixteen, and two secrets', 'Lupus clinic, Tampa. Imani, 16, starts mycophenolate for lupus nephritis. Her father sits beside her.', [
    step('How do you begin the talk about pregnancy?', [['Kidney biopsy', 'class IV', 'high'], ['Mycophenolate', 'planned']], [
      ['-Skip it; her father said she has no boyfriend', 'He may not know. The drug can harm a pregnancy.'],
      ['+See her alone for part of the visit, as you do with every teenager, and ask', 'Right. Routine and private, so nobody feels accused.'],
      ['-Ask her in front of her father, so that the family can talk about it openly from the start', 'You will hear what he wants to hear.'],
      ['-Hand out a leaflet', 'It answers no question and asks none.'],
    ]),
    step('Alone, she says she has had sex twice, with condoms. What now?', [['Pregnancy test today', 'negative'], ['aPL', 'lupus anticoagulant positive', 'high']], [
      ['-Combined pill, started today', 'Estrogen with a lupus anticoagulant invites a clot.'],
      ['-Condoms are enough, since they also protect her against infection while she is on mycophenolate', 'They fail 18 in 100 in a year. Good against infection, weak for this drug.'],
      ['-Depot shot every 3 months', 'Category 3 with these antibodies, and hard on young bone beside steroids.'],
      ['+Offer an IUD, keep condoms too, and repeat the pregnancy test in 8 to 10 days', 'Right. An IUD alone satisfies the mycophenolate rule.'],
    ]),
    step('She asks if her father will be told.', [['State', 'Florida']], [
      ['+Explain what stays private, what does not, and check your state rules before you promise', 'Right. Consent rules for minors differ by state and by service.'],
      ['-Promise that nobody will ever know, because without that promise she may not say more', 'Bills and portals can tell. Do not promise what you do not control.'],
      ['-Call the father in at once', 'She will not tell you anything again.'],
    ]),
    step('Seven years later she wants a baby. Nephritis has been quiet for 3 years on mycophenolate.', [['Urine protein', '0.2 g/g'], ['Creatinine', '0.8 mg/dL']], [
      ['-Stay on mycophenolate to protect the kidney, and stop it at the first positive test', 'The harm happens in the first weeks, before most tests.'],
      ['+Switch to azathioprine, watch for several months, then try', 'Right. Mycophenolate off for more than 6 weeks and proof that the kidney stays quiet.'],
      ['-Advise against pregnancy for life', 'Quiet lupus with good kidneys can go well with a team.'],
    ]),
    step('She is pregnant, 8 weeks. Anti-Ro is positive. Which set of steps fits?', [['aPL', 'lupus anticoagulant positive', 'high'], ['Clots or losses', 'never']], [
      ['-Stop all drugs, since her lupus has been quiet for so long and the first trimester is the most delicate', 'This is when a flare would hurt most.'],
      ['-Full dose heparin', 'She has had no clot and no loss.'],
      ['+Hydroxychloroquine, azathioprine, aspirin 81 mg, heart ultrasounds from week 16', 'Right. Each has its reason: flare, kidney, preeclampsia, heart block.'],
    ]),
  ], 'Contraception and pregnancy planning start with the first dangerous drug, also at 16, and always in private.', ['repro', 'mmf', 'mec', 'asa']),
  K('pregnancy-surgery', 2, 'A new hip for Walter', 'Preoperative clinic, Jupiter. Walter, 66, has rheumatoid arthritis and a worn hip. Surgery is in 5 weeks.', [
    step('He takes methotrexate 20 mg weekly, etanercept every Sunday and prednisone 5 mg. Which drugs pause?', [['Creatinine clearance', '84 mL/min'], ['CDAI', '8']], [
      ['-All three, for two weeks before and two weeks after', 'A flare after surgery stops the rehabilitation.'],
      ['-Only methotrexate', 'It is the one that stays.'],
      ['+Only etanercept', 'Right. Skip one weekly dose and operate in week 2 after the last one.'],
      ['-None', 'A biologic is paused for elective joint replacement.'],
    ]),
    step('Surgery is on Wednesday the 20th. When is his last etanercept?', [['Usual day', 'Sunday']], [
      ['-Sunday the 17th', 'Three days before is inside the cycle.'],
      ['+Sunday the 10th', 'Right. The next dose (17th) is skipped, and the 20th lies in week 2.'],
      ['-Sunday, one month before the surgery date, to be on the safe side', 'Three missed doses bring a flare without fewer infections.'],
    ]),
    step('The anesthetist asks about steroid cover for 5 mg of prednisone.', [['Duration', '3 years']], [
      ['-Stop prednisone that morning', 'After 3 years his gland may not answer.'],
      ['-Methylprednisolone 1,000 mg at induction, to cover the stress and protect the new hip from a flare', 'A pulse has no place here.'],
      ['+Give his 5 mg as usual, and agree beforehand on extra hydrocortisone by local protocol', 'Right. The US joint guideline says usual dose only; UK anesthetists add 100 mg. Agree before the day.'],
    ]),
    step('Day 14: when may etanercept restart?', [['Wound', 'dry, closed, staples out'], ['Fever', 'none']], [
      ['+Today', 'Right. About 14 days, wound closed and no infection anywhere.'],
      ['-After 3 months, when the bone has grown in', 'He would flare long before.'],
      ['-It should have restarted the day after surgery', 'An open wound needs the defense.'],
    ]),
  ], 'Count one cycle, operate in the next week, restart when the wound is closed. Methotrexate never leaves.', ['knife', 'ukop']),
];

const notConfirmed = [
  'The EULAR 2022 advice on infection screening, the EULAR 2024 pregnancy update and the EULAR/PRES advice on vaccines for children were read as abstracts only.',
  'The stress dose tables of the 2024 adrenal insufficiency guideline could not be opened. The surgery and sick-day doses come from the 2020 UK anesthesia guideline.',
  'The Ontario study of methotrexate in kidney disease was read in a news summary without confidence intervals.',
  'The hepatitis B risk table was read in a copy of the 2025 AGA guideline on a hospital site, not at the journal.',
  'The rules for live vaccines in household members beyond the nasal flu vaccine, and the map of soil fungi, are general knowledge, not checked line by line.',
  'The tofacitinib numbers come from the 2021 label. Newer versions exist.',
  'The biosimilar rule is a draft of October 2025. We could not confirm a final version.',
  'The status of the federal childhood vaccine schedule was read in a news article of 7 December 2026 and may change with the appeal.',
  'The blood test rhythm for methotrexate differs by source; no single current US adult table was open to us.',
  'Which cytokine uses which JAK pair, and the hours of onset of steroid effects, are general textbook knowledge; the labels name only part of it.',
  'Curves for cortisol recovery, relapse during a taper and disease activity in pregnancy are teaching models anchored to the cited numbers, not patient data.',
];

export const DOMAIN: Domain = {
  sources,
  topics: [mx, st, bj, bs, ps],
  questions: [...mxQ, ...stQ, ...bjQ, ...bsQ, ...psQ],
  flashcards: [...mxCards, ...stCards, ...bjCards, ...bsCards, ...psCards],
  cases: [...mxCases, ...stCases, ...bjCases, ...bsCases, ...psCases],
  notConfirmed,
};
