import type { CaseFile, CaseStep, Domain, Fact, Flashcard, Question, Source, Topic } from '../types';

// Childhood vasculitis and its neighbors: Kawasaki disease, MIS-C, IgA vasculitis.
const S = (id: string, label: string, year: number, url: string, note?: string): Source => ({ id: `vc-${id}`, label, year, url, ...(note ? { note } : {}) });
const F = (title: string, body: string, src: string[], extra: Pick<Fact, 'varies' | 'updated'> = {}): Fact => ({ title, body, src: src.map((s) => `vc-${s}`), ...extra });
const Q = (topic: string, n: number, stem: string, choices: string[], answer: number, why: string, src: string[]): Question => ({ id: `${topic}-${n}`, topic, stem, choices, answer, why, src: src.map((s) => `vc-${s}`) });
const C = (topic: string, cards: [string, string][]): Flashcard[] => cards.map(([front, back], i) => ({ id: `fc-${topic}-${i + 1}`, topic, front, back }));
type D = [string, string, ('high' | 'low')?];
/** A case step. The first letter of a choice marks it: "+" correct, "-" not. */
const step = (prompt: string, rows: D[], choices: [string, string][]): CaseStep => ({
  prompt, ...(rows.length ? { data: rows.map(([label, value, flag]) => ({ label, value, ...(flag ? { flag } : {}) })) } : {}),
  choices: choices.map(([t, feedback]) => ({ text: t.slice(1), feedback, ...(t[0] === '+' ? { correct: true } : {}) })),
});
const K = (topic: string, n: number, title: string, setting: string, steps: CaseStep[], takeaway: string, src: string[]): CaseFile => ({ id: `case-${topic}-${n}`, topic, title, setting, steps, takeaway, src: src.map((s) => `vc-${s}`) });

const ABS = 'abstract only';
const sources: Source[] = [
  S('aha24', 'Jone PN and others. Update on diagnosis and management of Kawasaki disease: American Heart Association scientific statement. Circulation 2024', 2024, 'https://kdfoundation.org/wp-content/uploads/2024/11/jone-et-al-2024-update-on-diagnosis-and-management-of-kawasaki-disease-a-scientific-statement-from-the-american-heart.pdf'),
  S('aha17', 'McCrindle BW and others. Diagnosis, treatment, and long-term management of Kawasaki disease: American Heart Association. Circulation 2017', 2017, 'https://doi.org/10.1161/CIR.0000000000000484'),
  S('acr', '2021 American College of Rheumatology and Vasculitis Foundation guideline for Kawasaki disease', 2021, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12326508/'),
  S('cps', 'Canadian Paediatric Society. Kawasaki disease: position statement', 2026, 'https://cps.ca/en/documents/position/kawasaki-disease'),
  S('afpkd', 'Kawasaki disease: rapid evidence review. Am Fam Physician 2021', 2021, 'https://www.aafp.org/pubs/afp/issues/2021/0900/p244.html'),
  S('kdcaap', 'Prednisolone plus immunoglobulin and aspirin for prevention of coronary aneurysms in Kawasaki disease (KD-CAAP). EClinicalMedicine 2026', 2026, 'https://doi.org/10.1016/j.eclinm.2026.104044', ABS),
  S('china', 'Randomized trial of adjunctive prednisolone for Kawasaki disease. N Engl J Med 2026', 2026, 'https://doi.org/10.1056/NEJMoa2511478', ABS),
  S('raise', 'Kobayashi T and others. Immunoglobulin plus prednisolone in severe Kawasaki disease (RAISE). Lancet 2012', 2012, 'https://doi.org/10.1016/S0140-6736(11)61930-2', ABS),
  S('koba', 'Table of the Kobayashi score, with sensitivity and specificity. Pediatr Rheumatol 2021', 2021, 'https://ped-rheum.biomedcentral.com/articles/10.1186/s12969-021-00562-w/tables/1', 'table only'),
  S('lopez', 'Lopez L and others. Pediatric Heart Network echocardiographic Z scores. Circ Cardiovasc Imaging 2017', 2017, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5812349/'),
  S('zdiff', 'Coronary Z scores from different formulas for the same child. Clin Exp Pediatr 2022', 2022, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9441617/'),
  S('privigen', 'Privigen (immune globulin intravenous, 10% liquid) prescribing information', 2026, 'https://labeling.cslbehring.com/pi/us/privigen/en/privigen-prescribing-information.pdf'),
  S('ncpath', "Nationwide Children's Hospital. Kawasaki disease clinical pathway", 2024, 'https://www.nationwidechildrens.org/-/media/nch/for-medical-professionals/clinical-pathways/ip-kawasaki-disease-clinical-pathway.pdf'),
  S('cdcvax', 'CDC. General best practices for immunization: timing and spacing, table 3-6', 2026, 'https://cdc.gov/vaccines/hcp/imz-best-practices/timing-spacing-immunobiologics.html'),
  S('merck', 'Kawasaki disease. Merck Manual Professional Version', 2026, 'https://www.merckmanuals.com/professional/pediatrics/miscellaneous-disorders-in-infants-and-children/kawasaki-disease'),
  S('kdadult', 'Kawasaki disease in adults: review', 2024, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10993638'),
  S('alabama', 'Kawasaki disease in Black and White children in Alabama: cohort', 2020, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7513890'),
  S('tone', 'Kawasaki disease on black skin. On Black Skin, Black Health', 2024, 'https://www.blackhealth.org/on-black-skin/kawasaki-disease/', 'patient and clinician page'),
  S('rchkd', "Royal Children's Hospital Melbourne. Kawasaki disease guideline", 2024, 'https://www.rch.org.au/clinicalguide/guideline_index/kawasaki_disease'),
  S('kdmas', 'Macrophage activation syndrome in Kawasaki disease: systematic review', 2025, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11941350'),
  S('bcg', 'Redness at the BCG site in Kawasaki disease', 2021, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7812906'),
  S('cdcdef', 'CDC and CSTE. MIS-C case definition, 2023', 2023, 'https://www.cdc.gov/mis/hcp/case-definition-reporting/'),
  S('mmwr', 'CDC. Surveillance for MIS-C, United States, 2023. MMWR 2024', 2024, 'https://www.cdc.gov/mmwr/volumes/73/wr/mm7310a2.htm'),
  S('acrmisc', 'Henderson LA and others. American College of Rheumatology clinical guidance for MIS-C, version 3. Arthritis Rheumatol 2022', 2022, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9011620/'),
  S('music', 'Six-month outcomes after MIS-C (MUSIC study). JAMA Pediatr 2025', 2025, 'https://doi.org/10.1001/jamapediatrics.2024.5466', ABS),
  S('feld', 'Feldstein LR and others. Characteristics and outcomes of MIS-C compared with severe acute COVID-19. JAMA 2021', 2021, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7905703'),
  S('whit', 'Whittaker E and others. Clinical characteristics of 58 children with the SARS-CoV-2 inflammatory syndrome. JAMA 2020', 2020, 'https://doi.org/10.1001/jama.2020.10369'),
  S('aap', 'American Academy of Pediatrics. MIS-C interim guidance, updated February 2023', 2023, 'https://aap.org/link/3d512cd874804f928ce8ad1f2fe21d63.aspx'),
  S('cdctx', 'CDC. Clinical treatment of MIS-C', 2026, 'https://cdc.gov/mis/hcp/clinical-care-treatment/index.html'),
  S('sport', 'Return to sports after COVID-19 and MIS-C in children: review', 2022, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9214892'),
  S('tss', 'CDC. Toxic shock syndrome (other than streptococcal): 2011 case definition', 2011, 'https://ndc.services.cdc.gov/case-definitions/toxic-shock-syndrome-2011/'),
  S('kdigo', 'KDIGO 2025 clinical practice guideline for IgA nephropathy and IgA vasculitis', 2025, 'https://kdigo.org/wp-content/uploads/2024/08/KDIGO-2025-IgAN-IgAV-Guideline.pdf'),
  S('share', 'Ozen S and others. European consensus recommendations for IgA vasculitis: SHARE. Rheumatology 2019', 2019, 'https://discovery.ucl.ac.uk/10070928/'),
  S('ipna', 'International Pediatric Nephrology Association recommendations for IgA nephropathy and IgA vasculitis nephritis in children. Pediatr Nephrol 2024', 2024, 'https://doi.org/10.1007/s00467-024-06502-6', 'read in part'),
  S('ankara', 'Ozen S and others. EULAR/PRINTO/PRES criteria for childhood vasculitis: Ankara 2008. Ann Rheum Dis 2010', 2010, 'https://pubmed.ncbi.nlm.nih.gov/20413568/', ABS),
  S('narchi', 'Narchi H. Long term renal impairment and duration of follow up in Henoch-Schonlein purpura: systematic review. Arch Dis Child 2005', 2005, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC1720564', ABS),
  S('jkid', 'Jauhola O and others. Renal manifestations of Henoch-Schonlein purpura in 223 children. Arch Dis Child 2010', 2010, 'https://doi.org/10.1136/adc.2009.182394', ABS),
  S('jext', 'Jauhola O and others. Extrarenal symptoms in Henoch-Schonlein purpura in 223 children. Arch Dis Child 2010', 2010, 'https://doi.org/10.1136/adc.2009.167874', ABS),
  S('ronk', 'Ronkainen J and others. Early prednisone in Henoch-Schonlein purpura: randomized trial. J Pediatr 2006', 2006, 'https://doi.org/10.1016/j.jpeds.2006.03.024', ABS),
  S('coch', 'Hahn D and others. Interventions for preventing and treating kidney disease in IgA vasculitis. Cochrane 2023', 2023, 'https://doi.org/10.1002/14651858.CD005128.pub4', ABS),
  S('intus', 'Intussusception in children with Henoch-Schonlein purpura: case-control study', 2021, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8362585'),
  S('intus2', 'Liu C and others. Immunoglobulin A vasculitis with intussusception in children. Am Surg 2024', 2024, 'https://doi.org/10.1177/00031348241229627', ABS),
  S('adult', 'IgA vasculitis in adults: cohort and comparison with children. Clin Kidney J 2021', 2021, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8323141/'),
  S('afpiga', 'Henoch-Schonlein purpura (IgA vasculitis): rapid evidence review. Am Fam Physician 2020', 2020, 'https://www.aafp.org/pubs/afp/issues/2020/0815/p229.html'),
  S('ahei', 'Acute hemorrhagic edema of infancy: report and review', 2013, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3772870'),
  S('recur', 'Recurrent and persisting IgA vasculitis in children: case series. Pediatr Rheumatol 2023', 2023, 'https://link.springer.com/10.1186/s12969-023-00872-1'),
  S('alder', 'Henoch-Schonlein purpura: a 5-year review and proposed follow-up pathway (Alder Hey). PLoS One 2012', 2012, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3250434/'),
  S('petech', "Royal Children's Hospital Melbourne. Petechiae and purpura guideline", 2024, 'https://www.rch.org.au/clinicalguide/guideline_index/petechiae_and_purpura/'),
];

const topics: Topic[] = []; const questions: Question[] = []; const flashcards: Flashcard[] = [];
const cases: CaseFile[] = [];
const add = (t: Topic, q: Question[], c: Flashcard[], k: CaseFile[]) => { topics.push(t); questions.push(...q); flashcards.push(...c); cases.push(...k); };

/* ───────── 1. Kawasaki disease ───────── */
{
  const t = 'kawasaki';
  add({
    id: t, name: 'Kawasaki disease', short: 'Kawasaki', pillar: 'vessel', hue: 5, icon: 'Heart',
    oneLiner: 'Days of fever, signs that come and go, and a clock: immunoglobulin by day 10 protects the coronary arteries.',
    bigIdeas: [
      'Count the days of fever from the first day. The count decides who needs an echo and when treatment still works best.',
      'The five signs rarely stand together. Ask what was there yesterday and look at phone photos.',
      'A baby under 6 months may have fever alone, and has the highest coronary risk.',
      'A normal first echo does not rule it out. Treat the illness, then repeat the pictures.',
      'The Z score, not the millimeters alone, decides the blood thinners and the follow-up.',
      'Steroids for every child did not save coronaries in two trials from 2026. High risk is still decided case by case.',
    ],
    tools: ['fever-days', 'incomplete-kd', 'coronary-z', 'ivig-math'],
    facts: [
      F('The words', '- Kawasaki disease: an acute vasculitis of medium arteries in young children, with the coronary arteries as its favorite target.\n- Complete (classic): fever plus 4 or 5 of the five signs.\n- Incomplete: fever with fewer signs, proven by blood tests or the echo.\n- Z score: how many standard deviations a coronary diameter lies from the mean for that body surface.\n- Immunoglobulin (IVIG): pooled antibodies from donors, given into a vein.\n- IVIG resistance: fever 36 hours or more after the end of the infusion.\nMechanism: an unknown trigger, probably caught through the airway by a child with the right genes, sends immune cells into the artery wall. The wall loses its elastic layers, widens and can clot.', ['aha24', 'aha17', 'merck']),
      F('Who gets it', '- About 80 of 100 children are under 5, with a peak at 6 to 24 months. Boys 1.5 to 1.\n- The US counts 4,000 to 5,500 cases a year. Risk is highest in children of Japanese descent, but every ancestry is affected.\n- Winter and spring peaks. About 2 of 100 get it again.\n- Adults: fewer than 100 classic cases are published. They show more neck nodes and hepatitis and fewer aneurysms (5% against 20%).', ['merck', 'afpkd', 'kdadult']),
      F('Five signs and when they show', '- Eyes: both red, no pus, a clear ring beside the iris. Days 1 to 2.\n- Mouth: red cracked lips, strawberry tongue. No ulcers.\n- Rash: any pattern except blisters, often in the groin, within 5 days.\n- Hands and feet: red and swollen from day 3 to 5. Peeling starts under the nails from about day 10.\n- Neck node: 1.5 cm or more, usually on one side.\nAlso common: a very irritable child, sore joints, sterile white cells in the urine, and a red BCG scar where that vaccine is used (about 44 of 100 under 1 year in one series).', ['aha17', 'afpkd', 'merck', 'bcg', 'rchkd']),
      F('The day count', '- Day 1 is the first calendar day of fever.\n- Fever for 5 days with 4 signs is the classic rule.\n- With 4 signs, day 4 is enough. Experienced clinicians sometimes call it on day 3.\n- Signs need not be present on the same day.\n- Two or three signs by day 5, or a baby with 7 days of unexplained fever: start the incomplete work-up.', ['aha24', 'cps', 'afpkd']),
      F('On darker skin', 'Redness can look violet, dusky or only darker. Trust cracked lips, red eyes, and swollen hands and feet. In an Alabama cohort a rash was recorded in 58 of 100 Black children against 72 of 100 White children, fewer responded to the first IVIG (87 against 96), and more had a lasting coronary change (14.5 against 6.3 of 100).', ['tone', 'alabama']),
      F('Incomplete disease: the work-up', 'Step 1: CRP 3.0 mg/dL (30 mg/L) or more, or ESR 40 mm/h or more? If neither, see the child again daily while the fever lasts.\nStep 2: count the extra tests. Three or more mean treat.\n- Anemia for age\n- Platelets 450,000/uL or more after day 7\n- Albumin 3.0 g/dL or less\n- Raised ALT\n- White cells 15,000/uL or more\n- Urine 10 or more white cells per field\nOr a positive echo: LAD or RCA Z 2.5 or more, an aneurysm, or three softer signs (poor pump, leaking mitral valve, effusion, Z 2 to 2.5).\nIVIG itself raises the ESR, so follow the CRP after treatment.', ['cps', 'afpkd', 'aha17', 'rchkd']),
      F('Coronary risk in numbers', '- Untreated: about 25 of 100 get dilation or an aneurysm. Treated in time: about 5 of 100.\n- Infants under 6 months: up to 50 of 100 even with treatment.\n- Among babies under 6 months with a normal first echo, 18 of 100 reached Z 2.5 within 8 weeks.\n- Trials that look harder count more: 14 of 100 at one month in China and 23 of 100 over 12 weeks in Europe with standard care.', ['acr', 'aha24', 'china', 'kdcaap']),
      F('First treatment', '- IVIG 2 g/kg as one infusion over 8 to 12 hours, as soon as the diagnosis is made and within 10 days of fever. After day 10, treat if fever or high CRP persists with no other cause.\n- Ceiling: 100 g on many pathways.\n- Aspirin 30 to 50 (moderate) or 80 to 100 (high) mg/kg/day in 4 doses until 48 to 72 hours without fever. Neither dose is proven better, and some centers start low.\n- Then 3 to 5 mg/kg once a day for 6 to 8 weeks, and on if the arteries are not normal.\n- No ibuprofen with it: it blocks the platelet effect.', ['aha24', 'acr', 'ncpath', 'aha17', 'rchkd'], { varies: true }),
      F('High risk: add a second drug?', '- US guidance: consider it at age under 6 months or LAD or RCA Z 2.5 or more on the first echo. Prednisolone 2 mg/kg/day (maximum 60 mg) for 5 days, then a 15-day taper, or infliximab 10 mg/kg once.\n- RAISE, Japan, children with a Kobayashi score of 5 or more (a risk score from blood tests and age, built for Japanese children): coronary change in 3 of 100 with prednisolone, 23 of 100 without.\n- China 2026, 3,208 unselected children: 16.0 against 13.8 of 100 (difference 1.1 points, -1.0 to 3.4). Less rescue treatment, no coronary gain.\n- KD-CAAP 2026, 103 children in Europe: aneurysm in 24 against 23 of 100.\nSo steroids for everyone are out. For high risk, older guidance stands until it is revised.', ['aha24', 'acr', 'raise', 'koba', 'china', 'kdcaap'], { varies: true, updated: 'Updated 2026' }),
      F('When fever returns', 'Ten to 20 of 100 still have fever 36 hours after IVIG or it returns. Repeat the echo and look again for another cause.\n- US rheumatology guidance leans to a second IVIG, 2 g/kg.\n- Options in the 2024 statement: infliximab 10 mg/kg, prednisolone, anakinra, cyclosporine.\n- A second IVIG adds hemolysis, most in children with blood group A, B or AB: check hemoglobin.\n- Spleen, falling platelets and very high ferritin: macrophage activation syndrome, 1 to 2 of 100.', ['aha24', 'acr', 'privigen', 'kdmas'], { varies: true }),
      F('Aneurysm bands and blood thinners', '- Z under 2: none. Aspirin for 6 to 8 weeks.\n- 2 to under 2.5: dilation only. Same plan.\n- 2.5 to under 5: small. Aspirin goes on.\n- 5 to under 10 and below 8 mm: medium. Aspirin plus clopidogrel.\n- 10 or more, or 8 mm or more: large or giant. Aspirin plus warfarin, low-molecular-weight heparin or a direct oral anticoagulant.\nOver 10 years the inside size returned to normal in 99 of 100 small and 92 of 100 medium aneurysms, and no child with a peak Z under 10 had a cardiac event. A vessel that looks normal again is still scarred.', ['aha24'], { updated: 'Updated 2024' }),
      F('Echo calendar', '- At diagnosis, without delaying treatment.\n- Z 2.5 or more: twice a week until it stops growing, at discharge and within a week after.\n- Normal: 1 to 2 weeks after discharge, and 4 to 6 weeks if anything was abnormal.\n- New fever in the week after discharge: echo at once.\nFormulas differ. For one 2-year-old the same 2.5 mm artery gave Z 3.9, 2.7, 2.6 or 2.2 in four systems. Use one formula for one child.', ['aha24', 'zdiff', 'lopez']),
      F('Vaccines and the year after', '- MMR and varicella wait 11 months after 2 g/kg of IVIG. A dose given less than 14 days before IVIG is repeated. In a measles outbreak, give it early and repeat it later.\n- All inactivated vaccines go on time.\n- Flu vaccine for the child on aspirin and the household: influenza or chickenpox on aspirin carries a risk of Reye syndrome. Call the same day if exposed.\n- No coronary change: full activity after 6 to 8 weeks, no heart limits for life. Large aneurysm: a cardiologist for life (Chronic Care Master covers growing up with it).', ['cdcvax', 'cps', 'aha17', 'aha24']),
    ],
    traps: [
      'Waiting for five signs on one day. They come one after the other, and lips or rash may be gone when you look.',
      'Calling it a virus because the swab is positive. About a third of children with Kawasaki disease have a respiratory virus too.',
      'Blaming red eyes and white cells in the urine on conjunctivitis and a urinary infection, then counting antibiotic days while fever goes on.',
      'Sending a 4-month-old home on day 7 of fever because the child has no rash.',
      'Trusting a normal first echo. It can turn abnormal over the next weeks.',
      'Giving MMR at the next well visit after IVIG. It will not take.',
    ],
  }, [
    Q(t, 1, 'A 3-year-old boy has had fever for 4 days. Both eyes are red without discharge, his lips are cracked, he has a rash in the groin, and his hands are swollen. CRP is 9 mg/dL. What is the right step today?', ['Wait until day 5 to meet the definition, then decide about treatment', 'Start amoxicillin for scarlet fever and review him in 48 hours', 'Diagnose Kawasaki disease, arrange an echo and give IVIG', 'Order the six extra blood tests and treat if three are abnormal', 'Send adenovirus PCR and treat only if it is negative'], 2, 'With four of the five signs, 4 days of fever are enough, so nothing is gained by waiting for day 5. The six extra tests belong to children with two or three signs. A positive virus swab would not exclude the disease.', ['aha24']),
    Q(t, 2, 'A 4-month-old girl has had fever for 7 days. Apart from irritability the examination is normal. Urine shows 15 white cells per field with a negative culture, CRP 8 mg/dL, hemoglobin 9.1 g/dL, albumin 2.8 g/dL. What does the algorithm say?', ['Treat as incomplete Kawasaki disease', 'Repeat the CRP in one week', 'Treat as a partly treated urinary infection', 'Discharge, since no principal sign is present', 'Wait for platelets to pass 450,000 before acting'], 0, 'A baby with 7 days of unexplained fever enters the work-up without any sign. CRP is over 3.0 mg/dL and three extra tests are positive: anemia, low albumin and white cells in the urine, so she is treated. Platelets rise only after day 7, and infants this young have the highest coronary risk.', ['cps', 'afpkd']),
    Q(t, 3, 'A 2-year-old finished IVIG 40 hours ago. Her temperature is 102.6 F (39.2 C) and the source is not clear. Coronary Z scores are 1.4. What is this, and what follows?', ['An expected infusion reaction that needs acetaminophen only', 'Proof that the diagnosis was wrong, so stop aspirin', 'A drug fever from aspirin, so change to ibuprofen', 'A late relapse that is treated only if the arteries widen', 'IVIG resistance: repeat the echo and give further treatment'], 4, 'Fever 36 hours or more after the end of the infusion defines resistance, seen in 10 to 20 of 100 children, and it raises coronary risk. A second IVIG, infliximab or steroids are the options. Waiting for dilation gives up the time in which treatment helps, and ibuprofen would block the platelet effect of aspirin.', ['aha24', 'acr']),
    Q(t, 4, 'Six weeks after Kawasaki disease, a 4-year-old has a left anterior descending artery of 3.6 mm, Z score 7.2, and is stable. Which plan fits?', ['Stop all drugs because the fever is gone', 'Low-dose aspirin plus clopidogrel', 'Aspirin plus warfarin, target INR 2 to 3', 'Warfarin alone', 'Low-dose aspirin for two more weeks'], 1, 'Z 5 to under 10 with a diameter below 8 mm is a medium aneurysm: two antiplatelet drugs, no anticoagulant. Warfarin or another anticoagulant joins aspirin from Z 10 or 8 mm. Aspirin alone suits small aneurysms.', ['aha24']),
    Q(t, 5, 'Parents of a 14-month-old ask about vaccines. He received IVIG 2 g/kg last week and his first MMR five days before that. What do you advise?', ['His MMR counts and the next dose is due at 4 years', 'Delay every vaccine, including inactivated ones, for a year', 'Repeat MMR 11 months after the IVIG, and keep inactivated vaccines on time', 'Repeat MMR in 4 weeks', 'Skip MMR for life because of the vasculitis'], 2, 'Donor antibodies neutralize live measles and varicella vaccine, and a dose given under 14 days before IVIG does not count. After 2 g/kg the interval is 11 months. Inactivated vaccines are not affected, and flu vaccine matters most while he takes aspirin.', ['cdcvax', 'cps']),
    Q(t, 6, 'In 2026 two randomized trials added prednisolone to first IVIG in children with Kawasaki disease who were not selected for risk. What did they show?', ['Fewer aneurysms and fewer second treatments', 'More deaths with prednisolone', 'Fewer aneurysms, but only in children over 5', 'Fewer second treatments, but no fewer coronary lesions', 'No effect on fever, treatment need or arteries'], 3, 'In China, rescue treatment fell from 10.1 to 4.6 of 100 while coronary lesions at one month were 16.0 against 13.8 of 100. In KD-CAAP second IVIG fell from 38 to 18 of 100 and aneurysms were 24 against 23 of 100. RAISE had shown a benefit, but in Japanese children chosen for a high risk score.', ['china', 'kdcaap', 'raise']),
    Q(t, 7, 'Which finding argues against Kawasaki disease in a child with 5 days of fever?', ['Thick pus from one eye and ulcers on the gums', 'A neck node of 2 cm on one side only', 'White cells in the urine with a negative culture', 'Redness of an old BCG scar', 'Peeling skin in the groin on day 6'], 0, 'The eye redness of Kawasaki disease is on both sides and dry, and the mouth has cracks without ulcers. Pus and ulcers point to adenovirus, herpes or a drug reaction. Each of the other findings is well described in the disease.', ['aha17', 'aha24', 'rchkd']),
  ], C(t, [
    ['Kawasaki disease', 'Acute vasculitis of medium arteries in young children, with a preference for the coronary arteries.'],
    ['Five principal signs', 'Dry red eyes, mouth changes, rash, hand and foot changes, neck node of 1.5 cm or more.'],
    ['When does the incomplete work-up start?', 'Fever 5 days with 2 or 3 signs, or 7 days of unexplained fever in an infant.'],
    ['Two gate tests of incomplete disease', 'CRP 3.0 mg/dL or more, or ESR 40 mm/h or more.'],
    ['IVIG dose and window', '2 g/kg once over 8 to 12 hours, within 10 days of fever, later if inflammation persists.'],
    ['IVIG resistance', 'Fever 36 hours or more after the end of the infusion. 10 to 20 of 100 children.'],
    ['Z score bands', 'Under 2 normal, 2 to 2.5 dilation, 2.5 to 5 small, 5 to 10 medium, 10 or more or 8 mm large or giant.'],
    ['Aneurysm risk with and without treatment', 'About 25 of 100 untreated, about 5 of 100 treated, up to 50 of 100 under 6 months of age.'],
    ['Live vaccines after IVIG 2 g/kg', 'Wait 11 months for MMR and varicella.'],
    ['Why no ibuprofen with aspirin?', 'It blocks the lasting effect of aspirin on platelets.'],
  ]), [
    K(t, 1, 'Six days of fever and a swab for everything', 'Urgent care, West Palm Beach. A 2-year-old girl, brown skin, with her grandmother', [
      step('Fever for 6 days. The swab is positive for rhinovirus. Yesterday her lips were red and cracked. Today you see dry red eyes and puffy feet. What do you do about the count?', [['Temperature', '103.1 F (39.5 C)', 'high'], ['Heart rate', '158 per minute', 'high'], ['Neck node', 'none'], ['Rash', 'none seen; grandmother says "darker patches" on day 3']], [
        ['-Count only the signs that you can see and confirm yourself today: two', 'Signs come and go. What the family saw or photographed counts.'],
        ['+Count all signs of this illness: eyes, mouth, feet, rash', 'Four signs over six days. On brown skin a rash can look like darker patches.'],
        ['-Stop at rhinovirus', 'About a third of children with the disease carry a respiratory virus.'],
      ]),
      step('She has complete Kawasaki disease on day 6. What goes first?', [['CRP', '12.4 mg/dL', 'high'], ['Platelets', '390,000/uL'], ['ALT', '88 U/L', 'high'], ['Weight', '12 kg']], [
        ['-Hold IVIG until the cardiologist has read the echo on Monday', 'The echo never delays treatment. Each day of fever adds risk.'],
        ['-Oral prednisone and discharge', 'Steroids without IVIG are not a first treatment.'],
        ['+Admit: IVIG 24 g, aspirin, echo today if possible', '2 g/kg x 12 kg = 24 g over 8 to 12 hours, which is 240 mL of a 10% product.'],
      ]),
      step('The first echo: LAD Z 1.6, RCA Z 1.1. Fever stops 20 hours after the infusion. At discharge, what do you plan?', [['Hemoglobin', '10.2 g/dL', 'low'], ['Temperature', '98.4 F (36.9 C) for 48 h']], [
        ['+Low-dose aspirin, echo in 1 to 2 weeks, thermometer', 'New fever in the first week means an echo and a visit the same day.'],
        ['-Low-dose aspirin and no further echo, since the first was normal', 'Dilation often appears later. One more look in 1 to 2 weeks is the minimum.'],
        ['-Ibuprofen for sore joints', 'It cancels the platelet effect of aspirin.'],
      ]),
      step('Day 13: no fever. Her fingertips peel. Platelets are 720,000/uL. Echo normal. Her grandmother is worried.', [['Platelets', '720,000/uL', 'high'], ['LAD Z', '1.0']], [
        ['-Add clopidogrel to the aspirin until the platelets are back to normal', 'The rise in weeks 2 to 3 is expected. Low-dose aspirin covers it.'],
        ['+Explain that peeling and high platelets belong to healing', 'Both are typical of the second and third week.'],
        ['-Give a second IVIG', 'There is no fever and no active inflammation.'],
      ]),
      step('Nine months later the clinic wants to give MMR before kindergarten paperwork. There is no measles in the area.', [], [
        ['-Give it now, because donor antibodies last only a few weeks', 'Antibody from 2 g/kg can block the vaccine for most of a year.'],
        ['-Never give it', 'The disease is no reason to go without measles protection.'],
        ['+Wait two more months, to 11 months after IVIG', 'If measles came close, you would vaccinate early and repeat later.'],
      ]),
    ], 'Count the signs over the whole illness, treat on the same day, and look at the arteries again even when the first echo is normal.', ['aha24', 'merck', 'rchkd', 'cdcvax', 'tone']),
    K(t, 2, 'The baby with nothing but fever', 'Children’s emergency department. A 3-month-old boy, second visit', [
      step('Fever for 7 days. Blood, urine and spinal fluid cultures from day 3 are negative after 48 hours of antibiotics. He is inconsolable. No rash, lips pale pink. Next?', [['Temperature', '102.7 F (39.3 C)', 'high'], ['CRP', '14 mg/dL', 'high'], ['ESR', '71 mm/h', 'high']], [
        ['-A third antibiotic and new cultures of blood, urine and spinal fluid', 'Cultures are sterile and the fever has not moved in a week.'],
        ['+Blood count, albumin, ALT, urine cells and an echo today', 'An infant with 7 days of unexplained fever enters the incomplete work-up with no signs at all.'],
        ['-Discharge with a viral label', 'This is the age with the most missed disease and the most aneurysms.'],
      ]),
      step('Results are back. What do they mean?', [['Hemoglobin', '8.6 g/dL', 'low'], ['White cells', '21,000/uL', 'high'], ['Albumin', '2.7 g/dL', 'low'], ['Platelets', '510,000/uL', 'high'], ['Echo', 'LAD 2.0 mm, Z 4.2', 'high']], [
        ['-Two criteria: not enough', 'Count again: anemia, white cells, albumin. Platelets count after day 7. The echo alone would be enough.'],
        ['-Suspicious, but treat only if a rash or red eyes appear later', 'He may never have one.'],
        ['+Incomplete Kawasaki disease with a small aneurysm', 'Three blood criteria and Z over 2.5. He is high risk twice: age and artery.'],
      ]),
      step('He weighs 6 kg. What is the first treatment?', [], [
        ['+IVIG 12 g, aspirin, and discuss a second drug now', 'US guidance considers prednisolone or infliximab at this risk. The 2026 trials enrolled mostly lower-risk children, so talk it through with cardiology and rheumatology.'],
        ['-Aspirin alone', 'Aspirin does not protect the artery wall.'],
        ['-IVIG 6 g (1 g/kg) to spare his heart from too much fluid', 'The proven dose is 2 g/kg. Slow the infusion instead if the heart is weak.'],
      ]),
      step('He gets IVIG and prednisolone. Fever ends. Echo twice a week shows the LAD at 3.3 mm, Z 10.6, on day 16. What changes?', [['LAD Z', '10.6', 'high']], [
        ['-Aspirin alone', 'That is the plan for a small aneurysm.'],
        ['-Add clopidogrel, since the artery is only 3.3 mm wide', 'That suits Z 5 to 10.'],
        ['+Add an anticoagulant to aspirin', 'Z of 10 or more is a giant aneurysm in a 6 kg baby even at 3.3 mm. Heparin under the skin is often used first in infants.'],
      ]),
      step('At 4 years the LAD Z is 2.1. He feels well. His father asks if the heart is healed.', [['LAD Z', '2.1']], [
        ['-Yes: discharge him', 'A vessel that shrank back is scarred and can narrow.'],
        ['+Size is better, the wall is not normal: follow-up goes on', 'After a giant aneurysm he needs a cardiologist and tests for poor flow for life.'],
        ['-Forbid all exercise for life', 'Limits depend on stress testing and the drugs he takes, not on fear.'],
      ]),
    ], 'In a young infant, long unexplained fever is reason enough for an echo. Body size decides what "large" means.', ['cps', 'aha24', 'acr', 'aha17']),
  ]);
}

/* ───────── 2. MIS-C ───────── */
{
  const t = 'mis-c';
  add({
    id: t, name: 'MIS-C and its neighbors', short: 'MIS-C', pillar: 'vessel', hue: 25, icon: 'Shield',
    oneLiner: 'Fever, belly pain and a weak heart a few weeks after COVID-19. Now rare, still dangerous, and easy to mistake for appendicitis or sepsis.',
    bigIdeas: [
      'The infection is over. The immune reaction 2 to 6 weeks later is the disease.',
      'The gut speaks first: 9 of 10 children have belly pain, vomiting or diarrhea.',
      'Low platelets and low lymphocytes point away from Kawasaki disease.',
      'Look at the heart before giving fluid or IVIG. Nearly half of the early US patients needed drugs to support the circulation.',
      'Treat sepsis and toxic shock at the same time until cultures are back.',
      'The heart recovers in nearly every child, and sport waits for the cardiologist.',
    ],
    tools: ['kd-or-misc', 'misc-tiers', 'heart-back'],
    facts: [
      F('The words', '- MIS-C: multisystem inflammatory syndrome in children, a whole-body inflammation after SARS-CoV-2 infection. In Europe it is called PIMS-TS.\n- MIS-A: the same illness in adults from age 21, rarer still.\n- LVEF: left ventricular ejection fraction, the share of blood pumped out with each beat. Normal is 55% or more.\n- Troponin: a protein that leaks from injured heart muscle.\n- BNP and NT-proBNP: hormones from a stretched heart. Inflammation alone also raises them.\n- Ferritin: an iron store protein that climbs in strong inflammation.\n- Inotrope and vasopressor: drugs that make the heart squeeze harder or the vessels tighten.', ['cdcdef', 'acrmisc', 'feld']),
      F('Mechanism and timing', 'The virus is mostly gone. An overactive immune response releases cytokines, vessels leak, and heart muscle is stunned more than destroyed. Clusters appeared 2 to 6 weeks after each local COVID-19 peak. Many families recall no infection, or only a cold.', ['acrmisc', 'feld']),
      F('How rare it is now', '- 117 US children fell ill in 2023: 0.11 per million person-months, down 98% from the peak of 6.79 in the winter of 2020 to 2021.\n- Median age in 2023: 7 years. In the first years it was 8 to 9.\n- Of those 117: shock in 34%, weak heart in 27%, intensive care in 50%, 3 deaths.\n- 92 of 112 who were old enough for a vaccine had not had one.\nNo newer national count was found. Rare does not mean gone: ask about COVID-19 in the last 2 months.', ['mmwr', 'music'], { updated: 'US data for 2023' }),
      F('The US definition, 2023', 'Under 21 years, with all of these:\n- Fever 100.4 F (38.0 C) or more\n- In hospital, or died\n- CRP 3.0 mg/dL (30 mg/L) or more\n- Two or more new problems: heart (LVEF under 55%, coronary change, raised troponin), skin and mouth, shock, gut, blood (platelets under 150,000 or lymphocytes under 1,000/uL)\n- No likelier diagnosis; a final diagnosis of Kawasaki disease excludes it\n- Virus or antibodies within 60 days (confirmed), or close contact (probable)\nThis is for counting. Treat a sick child who misses one item.', ['cdcdef'], { updated: 'Updated 2023' }),
      F('What children look like', 'In 539 US children:\n- Gut symptoms: 90 of 100\n- Skin, eyes or mouth: 67 of 100\n- Heart or circulation: 67 of 100\n- Platelets under 150,000: 41 of 100\nHeadache and a stiff neck occur too. The belly can look surgical: swollen mesenteric nodes and an inflamed end of the small bowel copy appendicitis.', ['feld', 'acrmisc', 'aha24']),
      F('Against Kawasaki disease', '- Median age 9 years against 2.7.\n- Platelets about 150,000 and lymphocytes 800/uL at the start in MIS-C; platelets normal or high in Kawasaki disease.\n- CRP 23 mg/dL against 7.\n- More belly pain, headache, shock and high troponin in MIS-C.\n- More rash, red eyes, mouth changes and coronary change in Kawasaki disease.\nA toddler with a past infection and a classic picture still has Kawasaki disease. Antibodies are common now and prove little.', ['whit', 'aha24', 'acrmisc']),
      F('Other neighbors', '- Toxic shock syndrome: fever 102.0 F (38.9 C) or more, sunburn-like rash, low pressure, three organs. Look for a wound, a tampon or a nasal pack. Skin peels 1 to 2 weeks later.\n- Sepsis and meningococcal disease: same first hour, antibiotics at once.\n- Appendicitis: pain moves to the right and stays there; ferritin and troponin stay quiet.\n- Macrophage activation syndrome: falling counts, very high ferritin, low fibrinogen. See [[still-disease]].\n- Viral myocarditis: a weak heart with modest CRP.', ['tss', 'acrmisc', 'aha24']),
      F('Tests in two tiers', 'Tier 1 for a stable child: blood count, metabolic panel, ESR, CRP, and a virus test. Go on if CRP or ESR is raised with one more clue: low lymphocytes, low platelets, low sodium, low albumin, many neutrophils.\nTier 2: ECG, echo, troponin, BNP, D-dimer, ferritin, and antibodies (draw them before IVIG, which carries donor antibodies).\nA child in shock gets both tiers and treatment together. Repeat the ECG at least every 48 hours: heart block was found in up to 20 of 100 in one cohort.', ['acrmisc', 'aap']),
      F('First treatment', '- Mild, no organ involved, sure follow-up: some children can be watched without drugs.\n- Otherwise IVIG 2 g/kg by ideal body weight (maximum 100 g) plus methylprednisolone or prednisone 1 to 2 mg/kg/day.\n- Weak heart: give the IVIG slowly or as 1 g/kg on two days, and keep fluid boluses small.\n- Taper steroids over 2 to 3 weeks, guided by CRP and the heart.\nBroad antibiotics run until cultures are negative.', ['acrmisc', 'cdctx', 'aap']),
      F('When it does not work', '- Pulse methylprednisolone 10 to 30 mg/kg/day, above all in shock that needs several drugs.\n- Anakinra, more than 4 mg/kg/day, often 5 to 10: first thought when it looks like macrophage activation.\n- Infliximab 5 to 10 mg/kg once: an alternative.\nNo second IVIG: the volume strains the heart and the antibodies break red cells. This is the opposite of Kawasaki disease.', ['acrmisc']),
      F('Clots', '- Aspirin 3 to 5 mg/kg/day (maximum 81 mg) for most, until platelets are normal and arteries are normal at 4 weeks or later.\n- No aspirin with bleeding or platelets of 80,000 or less.\n- LVEF under 35% or a coronary Z of 10 or more: aspirin plus full anticoagulation.\n- Others: weigh the clot risk one by one (teenager, central line, high D-dimer).', ['acrmisc', 'aap'], { varies: true }),
      F('Recovery', '- Of 172 children with a weak heart, 91 of 100 were back to an LVEF of 55% by 30 days and 99 of 100 by 90 days. How weak it was at the start did not matter.\n- In the MUSIC study of 1,204 children, all but one with follow-up were normal at 6 months, and 95 of 100 were near their old health.\n- Fatigue: 16 of 100 at 2 weeks, 3 of 100 at 6 months.\n- Hospital deaths: 3 in 1,195.', ['feld', 'music'], { updated: 'Updated 2025' }),
      F('Follow-up, sport, vaccines', '- Echo at 7 to 14 days and 4 to 6 weeks at least. Heart MRI at 2 to 6 months if LVEF fell below 50%.\n- Heart involved: no sport for 3 to 6 months, then ECG, echo, rhythm monitor and enzymes must be normal. Heart not involved: after the 2 or 6 week visit.\n- COVID-19 vaccine: US pediatric advice from 2023 favors it after full recovery and at least 90 days. Decide together with the family.\n- MMR and varicella wait 11 months after IVIG, as in [[kawasaki]].', ['acrmisc', 'sport', 'aap', 'cdctx', 'cdcvax'], { varies: true }),
    ],
    traps: [
      'Taking a child with fever, belly pain and diarrhea to the operating room without an ECG or troponin.',
      'Giving bolus after bolus for shock when the pump is weak. Put the echo probe on first.',
      'Blaming antibodies. Most children have them now, and they do not prove MIS-C.',
      'Giving a second IVIG for persistent fever, as in Kawasaki disease.',
      'Stopping antibiotics because "it is MIS-C" before the cultures are back.',
      'Letting a teenager play at 3 weeks because he feels fine.',
    ],
  }, [
    Q(t, 1, 'A 9-year-old girl has had fever and vomiting for 4 days, with diffuse belly pain. She had a cold 4 weeks ago. Pressure is 78/40 mmHg. Platelets are 118,000/uL, lymphocytes 600/uL, CRP 24 mg/dL, troponin raised. What fits best?', ['Kawasaki disease shock syndrome', 'Perforated appendicitis', 'Viral gastroenteritis with dehydration', 'MIS-C', 'IgA vasculitis'], 3, 'Her age, the gut onset, the delay of 4 weeks, low platelets and lymphocytes, and heart injury form the MIS-C picture. Kawasaki disease usually strikes under 5, with normal or high platelets. Appendicitis and gastroenteritis do not raise troponin, but sepsis is still treated until excluded.', ['acrmisc', 'feld', 'whit']),
    Q(t, 2, 'The same girl has an LVEF of 38%. The team wants to give IVIG 2 g/kg. What is the safest way?', ['Leave out IVIG, since fluid is dangerous', 'Give it over 2 hours to stop the inflammation faster', 'Give it slowly or split it over two days, with a steroid', 'Give a 60 mL/kg saline bolus first', 'Give 4 g/kg, since she is in shock'], 2, 'IVIG at 2 g/kg of a 10% product is 20 mL/kg of volume. With a weak heart it can be run slowly or as 1 g/kg on two days, together with a steroid. Fast infusion and large boluses can push her into pulmonary edema, and leaving out treatment leaves the cause untouched.', ['acrmisc']),
    Q(t, 3, 'A boy of 11 with MIS-C still has fever and needs two vasoactive drugs 36 hours after IVIG and methylprednisolone 2 mg/kg/day. Which step is advised against?', ['Pulse methylprednisolone', 'A second dose of IVIG', 'Anakinra', 'Repeat echo and ECG', 'Infliximab'], 1, 'In MIS-C a second IVIG is not recommended: the volume strains the heart and the load of donor antibodies can break red cells. Pulse steroids, anakinra and infliximab are the named options for refractory disease. In Kawasaki disease a second IVIG is a standard choice, which is why the two are confused.', ['acrmisc']),
    Q(t, 4, 'Which child with MIS-C needs full anticoagulation as well as low-dose aspirin?', ['LVEF 30%, arteries normal', 'LVEF 60%, platelets 190,000/uL', 'LVEF 52%, coronary Z 2.3', 'LVEF 58%, D-dimer slightly raised', 'LVEF 56%, platelets 70,000/uL'], 0, 'Guidance names an LVEF under 35% and a coronary Z of 10 or more, because slow blood in a weak chamber or a giant aneurysm clots. Mild dysfunction gets aspirin alone. At 70,000 platelets even aspirin is held.', ['acrmisc']),
    Q(t, 5, 'A 15-year-old soccer player had MIS-C with an LVEF of 42% that returned to 60% within 2 weeks. He feels well. When can he play?', ['Now, since the LVEF is normal', 'After 10 days without symptoms, with a step by step build-up of training', 'After one normal troponin', 'Never again in competition', 'After 3 to 6 months, with normal ECG, echo and rhythm monitor'], 4, 'After heart involvement the restriction is 3 to 6 months, as in myocarditis, because inflamed muscle can start a dangerous rhythm although the pump looks normal. The tests before return include a monitor. Nearly all children recover, so a life-long ban is not justified.', ['sport', 'cdctx', 'feld']),
    Q(t, 6, 'A 2-year-old has 5 days of fever, dry red eyes, cracked lips, rash and swollen feet. Platelets are 420,000/uL, troponin is normal. SARS-CoV-2 antibodies are positive. What is the diagnosis?', ['Confirmed MIS-C, because antibodies are positive', 'Toxic shock syndrome', 'Kawasaki disease', 'Acute COVID-19', 'Macrophage activation syndrome'], 2, 'The age, the full set of signs, a normal heart marker and high normal platelets are Kawasaki disease. Most children now carry antibodies from infection or vaccine, so a positive result has little weight. The US definition also excludes MIS-C when the final diagnosis is Kawasaki disease.', ['aha24', 'cdcdef']),
  ], C(t, [
    ['MIS-C', 'Multisystem inflammatory syndrome in children: inflammation of several organs 2 to 6 weeks after SARS-CoV-2 infection.'],
    ['Five organ groups in the 2023 definition', 'Heart, skin and mouth, shock, gut, blood. Two are needed.'],
    ['CRP limit in the US definition', '3.0 mg/dL (30 mg/L) or more.'],
    ['Blood counts that suggest MIS-C over Kawasaki disease', 'Platelets under 150,000 and lymphocytes under 1,000/uL.'],
    ['First treatment of MIS-C', 'IVIG 2 g/kg by ideal weight (maximum 100 g) plus a steroid 1 to 2 mg/kg/day.'],
    ['Refractory MIS-C', 'Pulse methylprednisolone, anakinra or infliximab. No second IVIG.'],
    ['When is aspirin held in MIS-C?', 'Active bleeding or platelets of 80,000/uL or less.'],
    ['LVEF recovery in MIS-C', 'Normal in 91 of 100 by 30 days and in 99 of 100 by 90 days.'],
    ['Sport after MIS-C with heart involvement', 'After 3 to 6 months and normal ECG, echo and rhythm monitor.'],
  ]), [
    K(t, 1, 'The appendix that was not', 'Community hospital, Lake Worth. An 8-year-old boy, Haitian American family', [
      step('Three days of fever and belly pain, vomiting twice. The surgeon is on the way for suspected appendicitis. What do you add before the operating room?', [['Temperature', '103.3 F (39.6 C)', 'high'], ['Heart rate', '152 per minute', 'high'], ['Blood pressure', '86/44 mmHg', 'low'], ['Right lower belly', 'tender, no guarding']], [
        ['-Nothing: speed matters most', 'A belly with this heart rate and pressure needs one more minute of thought.'],
        ['+ECG, troponin, blood count, CRP, and a question about the last 2 months', 'His mother recalls a sore throat and a positive home test 5 weeks ago.'],
        ['-A CT scan and nothing else', 'It will show fluid and big nodes, and it will not show the heart.'],
      ]),
      step('Results. What do you call it?', [['CRP', '21 mg/dL', 'high'], ['Platelets', '124,000/uL', 'low'], ['Lymphocytes', '700/uL', 'low'], ['Sodium', '130 mmol/L', 'low'], ['Troponin', '6 times the limit', 'high'], ['Ultrasound', 'large nodes, thick last loop of small bowel, normal appendix']], [
        ['-Early appendicitis with sepsis that the ultrasound has missed', 'The appendix looks normal, and troponin points to the heart.'],
        ['-Kawasaki disease', 'He is 8, with low platelets and no eye or mouth signs.'],
        ['+Probable MIS-C, with sepsis not yet excluded', 'Gut, heart, blood and low pressure, 5 weeks after the infection.'],
      ]),
      step('Pressure falls to 74/36 mmHg. The echo shows an LVEF of 36%. Next 30 minutes?', [['LVEF', '36%', 'low'], ['Lactate', '4.1 mmol/L', 'high']], [
        ['+Antibiotics, a small bolus, an early heart drug, transfer', 'Cautious fluid with reassessment after each step. Call the pediatric intensive care unit now.'],
        ['-60 mL/kg of saline as fast as possible, then heart drugs if that fails', 'A weak ventricle will back up into the lungs.'],
        ['-Wait for the antibody result', 'It changes nothing tonight.'],
      ]),
      step('In intensive care he gets methylprednisolone 2 mg/kg/day. He weighs 26 kg. How do you give the IVIG?', [], [
        ['-26 g, because of his heart', 'The dose is 2 g/kg. The speed is what changes.'],
        ['+52 g, split over two days', '2 g/kg x 26 kg. As 1 g/kg each day it adds 260 mL of a 10% product per day.'],
        ['-No IVIG at all while the heart is this weak', 'It belongs to the first treatment. Slow it, do not skip it.'],
      ]),
      step('He goes home on day 7. LVEF was 61% on day 6. Six weeks later the echo and ECG are normal and he wants to run.', [['LVEF', '61%']], [
        ['-Run today: all tests are normal', 'Six weeks is early after heart muscle injury.'],
        ['-No sport until adulthood', 'Nearly every heart recovers fully.'],
        ['+Walk and play gently; sport from 3 months at the earliest after a rhythm monitor', 'Three to 6 months off, then normal tests, then a step by step return.'],
      ]),
    ], 'Fever, belly pain and a heart rate out of proportion: ask about COVID-19 and take an ECG before the operating room.', ['acrmisc', 'feld', 'sport']),
    K(t, 2, 'Red like a sunburn', 'Emergency department, Jupiter. A 14-year-old girl after a beach weekend', [
      step('Fever since last night, vomiting, diarrhea, dizzy when standing. Her skin is red all over and blanches. Her period began 3 days ago. She had COVID-19 7 weeks ago. First thought?', [['Temperature', '104.0 F (40.0 C)', 'high'], ['Blood pressure', '80/38 mmHg', 'low'], ['Heart rate', '146 per minute', 'high']], [
        ['-Sunburn and a stomach virus', 'Neither gives a pressure of 80 in a teenager.'],
        ['-MIS-C, because she had COVID-19 less than 2 months ago', 'Possible, but the onset in hours and the red skin make another disease more urgent.'],
        ['+Toxic shock until proven otherwise', 'Sudden fever, diffuse redness, low pressure, gut symptoms, and a period. Ask about a tampon.'],
      ]),
      step('A tampon has been in place since yesterday. What comes first?', [], [
        ['+Remove it, culture, fluids, antibiotics including clindamycin', 'The source makes the toxin. Clindamycin lowers toxin production. Details are in Emergency Master.'],
        ['-IVIG and steroids for MIS-C first, and remove it if she does not improve', 'This would leave the source in place.'],
        ['-Echo first, antibiotics after the result', 'Minutes count in toxic shock. The echo can follow.'],
      ]),
      step('Labs arrive. Does this prove MIS-C?', [['CRP', '19 mg/dL', 'high'], ['Platelets', '96,000/uL', 'low'], ['Creatinine', '1.9 mg/dL', 'high'], ['CK', '2,400 U/L', 'high'], ['SARS-CoV-2 antibodies', 'positive'], ['LVEF', '57%']], [
        ['-Yes: two organ groups and antibodies', 'The definition asks that no other diagnosis be likelier. Toxic shock is.'],
        ['+No: three organs, diffuse red skin and a source fit toxic shock', 'Kidney, muscle, blood and gut are involved. Antibodies only show an old infection or a vaccine.'],
        ['-No, because her LVEF is normal', 'Many children with MIS-C have a normal LVEF. That is not the reason.'],
      ]),
      step('Ten days later she is home. The skin of her palms peels. What does it mean?', [], [
        ['-Kawasaki disease after all', 'Peeling follows many toxin and inflammatory rashes.'],
        ['-An allergy to the antibiotics, which she should never take again', 'There is no itch and no new rash.'],
        ['+The expected peeling 1 to 2 weeks after toxic shock', 'It even belongs to the case definition. Advise her against tampons for now, since it can come back.'],
      ]),
    ], 'Hours, not days, and skin red all over: treat toxic shock first. Antibodies to the virus prove nothing by themselves.', ['tss', 'cdcdef', 'acrmisc']),
  ]);
}

/* ───────── 3. IgA vasculitis ───────── */
{
  const t = 'iga-vasculitis';
  add({
    id: t, name: 'IgA vasculitis (Henoch-Schonlein)', short: 'IgA vasculitis', pillar: 'vessel', hue: 280, icon: 'Droplets',
    oneLiner: 'Raised purple spots on the legs, sore joints, belly pain. Most children heal by themselves; the urine over 6 months tells you who will not.',
    bigIdeas: [
      'Purpura on the legs with a normal platelet count is the whole diagnosis in most children.',
      'The skin is what families see, the gut is what hurts, the kidney is what matters in ten years.',
      'The kidney is quiet. Test urine and pressure for 6 months even when everything is normal on day 1.',
      'Steroids ease pain. They do not protect the kidney.',
      'Severe colic or blood in the stool means ultrasound: the bowel can slide into itself, often where an enema cannot reach.',
      'In adults the same disease harms the kidney more often and deserves longer follow-up.',
    ],
    tools: ['purpura-map', 'urine-calendar', 'gut-colic', 'kidney-odds'],
    facts: [
      F('The words', '- IgA vasculitis: a small vessel vasculitis with IgA-containing immune complexes in the walls. The old name is Henoch-Schonlein purpura.\n- Petechiae: pinpoint spots of blood in the skin. Purpura: larger than 2 mm. Neither fades when pressed.\n- Palpable: you can feel it, because the vessel wall is inflamed and swollen.\n- IgA vasculitis nephritis: the same deposits in the kidney filter.\n- Intussusception: one piece of bowel slides into the next.\n- Urine protein to creatinine ratio (PCR): protein loss in one sample. 2 mg/mg (200 mg/mmol) is nephrotic range.\nMechanism: after an infection, abnormal IgA1 clumps with other antibodies, sticks in small vessels of skin, gut and kidney, and draws in neutrophils.', ['afpiga', 'petech', 'ipna', 'share', 'kdigo']),
      F('Who and when', '- 3 to 27 per 100,000 children a year; the commonest vasculitis of childhood. Adults 1 to 2 per 100,000.\n- Mean age 6 years, over 90 of 100 under 10.\n- Fall and winter, often after a cold or a streptococcal infection (36 of 100 in a Finnish study).', ['afpiga', 'jext', 'adult']),
      F('What shows up, and in what order', 'In 223 Finnish children:\n- Purpura first in 73 of 100. In the rest joints or belly came first, by 4 days on average.\n- Joint pain 90 of 100: knees and ankles, short-lived, no damage.\n- Belly pain 57, black stool 8.\n- Kidney 46.\n- Painful swollen scrotum 14 of 100 boys.\n- Illness came back in 25.\nSkin swelling of the feet, hands and scalp is common in small children. Albumin can be low from loss through the gut, with clean urine.', ['jext', 'jkid']),
      F('The Ankara criteria, 2008', 'Purpura or petechiae, mostly on the legs (required), plus one of four:\n- Belly pain\n- IgA in a biopsy\n- Arthritis or joint pain\n- Kidney involvement\nSensitivity 100%, specificity 87% in children. If the rash is not on the legs, take a biopsy. A biopsy without IgA does not rule it out.', ['ankara', 'afpiga', 'share']),
      F('Tests on day 1', '- Platelets and clotting: normal here. Low platelets mean ITP, leukemia or sepsis.\n- Urine dipstick, then a first-morning PCR if positive, and creatinine.\n- Blood pressure against the age table.\n- Albumin if swollen or the belly hurts.\n- Blood culture if the child has fever and looks ill.\nIgA in blood is raised in some children and proves nothing. Skin biopsy is for odd rashes, and in adults to secure the diagnosis.', ['afpiga', 'share', 'petech']),
      F('Spots that are not this', '- Ill, fever, spots that spread in hours: meningococcal sepsis. Antibiotics now.\n- Well child, flat petechiae, nose or gum bleeding, low platelets: ITP.\n- Pinpoint spots above the nipples after coughing or vomiting: pressure.\n- Bruises of the ear, neck or trunk, or in a baby who does not walk yet: ask about injury and follow child protection steps.\n- Infant of 4 to 24 months, fever, large target-like purple plaques of face, ears and limbs, looks well: acute hemorrhagic edema. It heals in 1 to 3 weeks and rarely touches an organ.', ['petech', 'ahei', 'afpiga']),
      F('The belly', '- Pain is from bleeding and swelling in the bowel wall. Colic after meals is typical.\n- Intussusception: about 5 of 100 in one report. In operated children 60 of 100 were in the small bowel, 40 ileocolic. In ordinary intussusception most are ileocolic.\n- Blood in the stool: 55 of 100 with intussusception, 14 of 100 without.\n- Ultrasound by someone used to children. An air enema does not reach the small bowel, so a surgeon joins early.', ['intus', 'intus2', 'share']),
      F('Pain, joints and scrotum', '- Acetaminophen. NSAIDs are allowed if kidney function is normal and the gut does not bleed. Blood in the urine alone does not forbid them under European advice; US reviews avoid them with any kidney sign.\n- Severe belly pain, after intussusception is excluded: prednisone 1 to 2 mg/kg/day, short course. In a trial of 171 children the belly pain score was 2.5 against 4.8 on placebo.\n- Painful scrotum: ultrasound with flow, because torsion looks the same. Steroids for true inflammation.\n- Brain or lung bleeding: pulse methylprednisolone 10 to 30 mg/kg (maximum 1 g) for 3 days, in hospital.', ['share', 'afpiga', 'ronk'], { varies: true }),
      F('Steroids do not prevent nephritis', 'Cochrane 2023, 746 children in 5 trials: early prednisone made no clear difference to lasting kidney disease (relative risk 0.74, 0.42 to 1.32). KDIGO 2025 and the European group both advise against steroids for that purpose.', ['coch', 'kdigo', 'share'], { updated: 'Updated 2025' }),
      F('When the kidney joins in', 'Of 1,133 children, 34 of 100 got blood or protein in the urine:\n- 85 of 100 of them within 4 weeks\n- 91 within 6 weeks\n- 97 within 6 months\nLasting damage: none after clean urine, 1.6 of 100 after a small change, 19.5 of 100 after nephritic or nephrotic illness. Higher risk: over 8 years, belly pain, a relapse. With two of these 63 of 100, with three 87 of 100 got nephritis.', ['narchi', 'jkid']),
      F('The 6-month plan', '- Urine and blood pressure at least monthly for 6 months (KDIGO). Many clinics check at days 7 and 14, then months 1, 3 and 6, with months 2 and 4 added once protein appears.\n- Finnish advice: a weekly home dipstick for 2 months.\n- Clean for 6 months: stop.\n- A relapse starts the clock again.\n- After nephritis: 5 years or more.', ['kdigo', 'alder', 'jkid', 'narchi'], { varies: true }),
      F('Who sees the kidney team, who gets a biopsy', 'Call at once: brown urine with swelling, high pressure or a raised creatinine.\nBiopsy in children (KDIGO 2025):\n- Promptly at PCR over 2 mg/mg (200 mg/mmol) or GFR under 90.\n- Consider at 1 to 2 mg/mg lasting 2 to 4 weeks.\n- Consider at 0.2 to 0.5 mg/mg lasting over 4 weeks.\nAdults: protein 0.5 g a day for over 4 weeks, or falling function. European advice from 2019 waits for 250 mg/mmol for 4 weeks.', ['kdigo', 'share'], { varies: true, updated: 'Updated 2025' }),
      F('Treating nephritis', '- Protein for over 3 months: an ACE inhibitor or an angiotensin receptor blocker. Warn teenagers who could get pregnant.\n- Nephrotic range or a marked biopsy: prednisone 1 to 2 mg/kg/day (maximum 60 mg) for 4 weeks, then tapered over 3 to 6 months, or methylprednisolone pulses.\n- Not enough: mycophenolate, a calcineurin inhibitor, cyclophosphamide or rituximab, chosen by the kidney team. Trials are small and none is clearly better.\n- Many crescents with failing kidneys: pulses plus cyclophosphamide, as in [[anca-vasculitis]].', ['kdigo', 'ipna', 'share', 'coch'], { varies: true }),
      F('Relapse and outlook', '- 94 of 100 children heal without treatment, mostly within weeks.\n- A quarter to a third have another crop, usually within 6 months and milder.\n- Kidney failure: 1 to 15 of 100 children who had nephritis, depending on how the clinic picked them.\n- Adults: nephritis in 58 to 84 of 100, kidney failure in 11 to 27 of 100 in cohorts. Look for cancer after 60.\n- No good trial supports colchicine or dapsone for a rash that will not stop.', ['afpiga', 'jext', 'recur', 'ipna', 'adult']),
    ],
    traps: [
      'Testing urine once, finding it clean, and never again.',
      'Giving prednisone "to protect the kidneys".',
      'Calling it IgA vasculitis before you know the platelet count.',
      'Ordering an air enema for a small bowel intussusception. Ask the sonographer where it sits.',
      'Forgetting blood pressure. It can be the only sign.',
      'Taking low albumin for kidney disease when the urine is clean. The gut is leaking.',
    ],
  }, [
    Q(t, 1, 'A 6-year-old boy has raised purple spots on his legs and buttocks, sore ankles, and no fever. He looks well. Which test result would make you change the diagnosis?', ['Platelets 14,000/uL', 'Blood 2+ in the urine', 'Raised IgA in serum', 'ESR 32 mm/h', 'Antistreptolysin O titer raised'], 0, 'In IgA vasculitis the vessels leak although platelets are normal. A count of 14,000 points to ITP or a marrow disease. Blood in the urine is part of the disease, a streptococcal infection often comes before it, and a raised ESR or IgA is unspecific.', ['afpiga', 'jext']),
    Q(t, 2, 'A mother asks if prednisone will save her daughter’s kidneys. The girl is 7 with new IgA vasculitis, mild belly ache and clean urine. What do you answer?', ['Yes, two weeks halve the risk of nephritis', 'Yes, but only if it starts in the first 3 days and runs for a month', 'No, and it does not help pain either', 'No: it can ease bad pain, but trials show no kidney protection', 'Only together with cyclophosphamide'], 3, 'Five trials with 746 children found no clear effect on lasting kidney disease, and KDIGO 2025 advises against steroids for that purpose. Prednisone did lower belly and joint pain in a placebo-controlled trial. Her ache is mild, so she does not need it.', ['coch', 'kdigo', 'ronk']),
    Q(t, 3, 'How long do you check urine and pressure in a child whose urine is clean at diagnosis?', ['Once more at 2 weeks', 'For 2 months', 'For 6 months', 'For 5 years', 'For life'], 2, 'Of all kidney involvement, 97 of 100 appears within 6 months, and no child with clean urine through that time had lasting damage in the review. Two months would still miss a few. Five years or more is for children who did get nephritis.', ['narchi', 'kdigo']),
    Q(t, 4, 'A 5-year-old with IgA vasculitis has severe cramps and dark red stool. Ultrasound shows a 4 cm target sign near the navel, within the small bowel. Who or what is next?', ['Air enema in radiology', 'Oral prednisone and discharge', 'A barium swallow', 'Colonoscopy tomorrow', 'The pediatric surgeon now'], 4, 'Small bowel intussusception lies beyond the reach of an enema, and ischemia is the danger, so the surgeon decides about watching or operating. In ordinary ileocolic intussusception the enema is the first choice. Steroids can ease colic only after intussusception is excluded.', ['intus2', 'intus', 'share']),
    Q(t, 5, 'A 9-year-old girl, 5 weeks after the rash, has a first-morning PCR of 2.6 mg/mg (260 mg/mmol), blood 3+ and a GFR of 84. What does current guidance advise?', ['Repeat the urine in 3 months', 'Prompt kidney biopsy through the kidney team', 'An ACE inhibitor alone, review in 6 months', 'Azathioprine without a biopsy', 'Biopsy only if creatinine doubles'], 1, 'KDIGO 2025 asks for a prompt biopsy in children with nephrotic-range protein (over 2 mg/mg) or a GFR under 90. She has both. The result decides on steroids and more. An ACE inhibitor is added for lasting protein loss but does not replace the diagnosis.', ['kdigo']),
    Q(t, 6, 'A 14-month-old has a mild fever and large target-like purple plaques on the cheeks, ears and legs, with swollen feet. He plays and drinks. Platelets, urine and CRP are near normal. What is most likely?', ['Meningococcal sepsis', 'Kawasaki disease', 'Acute hemorrhagic edema of infancy', 'IgA vasculitis with nephritis', 'ITP'], 2, 'The contrast between a dramatic rash and a well infant is the clue, and the face and ears are typical. It heals in 1 to 3 weeks. Sepsis makes a child ill within hours, and ITP needs low platelets. IgA vasculitis is unusual before 2 years and prefers the legs and buttocks.', ['ahei', 'petech']),
    Q(t, 7, 'A 10-year-old boy with IgA vasculitis wakes with a painful, swollen right side of the scrotum. What must be excluded first?', ['Torsion of the testis', 'Hydrocele', 'Nephrotic edema', 'Mumps', 'Swollen inguinal lymph nodes'], 0, 'About 14 of 100 boys with IgA vasculitis have an inflamed scrotum, but torsion looks the same and the testis dies within hours. Ultrasound with flow and a surgeon come first. If blood flow is good, steroids treat the vasculitis.', ['jext', 'share', 'afpiga']),
  ], C(t, [
    ['IgA vasculitis', 'Small vessel vasculitis with IgA immune complexes: palpable purpura, joints, gut, kidney.'],
    ['Required Ankara criterion', 'Purpura or petechiae with a predominance on the legs, plus one of belly pain, IgA on biopsy, joint pain, kidney involvement.'],
    ['Platelets in IgA vasculitis', 'Normal or high. Low platelets mean another disease.'],
    ['Kidney involvement: when?', '85 of 100 by 4 weeks, 91 by 6 weeks, 97 by 6 months.'],
    ['Lasting kidney damage after clean, small-change and nephritic or nephrotic urine', '0, 1.6 and 19.5 of 100.'],
    ['Do steroids prevent nephritis?', 'No. They ease belly and joint pain.'],
    ['Biopsy limit in children, KDIGO 2025', 'PCR over 2 mg/mg (200 mg/mmol) or GFR under 90: promptly.'],
    ['Where is the intussusception?', 'In about 60 of 100 operated children in the small bowel, out of reach of an enema.'],
    ['Adults against children', 'More nephritis (58 to 84 against 27 to 56 of 100) and more kidney failure.'],
    ['Acute hemorrhagic edema of infancy', 'Well infant of 4 to 24 months with large target-like purpura of face, ears and limbs. Gone in 1 to 3 weeks.'],
  ]), [
    K(t, 1, 'Spots on a Tuesday, urine in May', 'Pediatric clinic, Riviera Beach. A 9-year-old boy, dark brown skin', [
      step('Two days of raised dark spots on both legs and buttocks, sore ankles, and cramps after meals. What confirms your idea fastest?', [['Temperature', '98.8 F (37.1 C)'], ['Blood pressure', '104/64 mmHg'], ['Spots', 'do not fade, can be felt']], [
        ['-A skin biopsy with a stain for IgA deposits', 'For an odd rash only. This one is typical in site and feel.'],
        ['+Platelet count and a urine dipstick', 'Normal platelets close the question. The urine opens the next one.'],
        ['-IgA level in serum', 'It is raised in many and proves nothing.'],
      ]),
      step('Platelets 338,000/uL, urine clean, creatinine normal. He has cramps of 4 out of 10. What is the plan?', [], [
        ['-Prednisone for a month to protect the kidneys', 'It does not protect them.'],
        ['-No plan; it heals by itself', 'It usually does, and the kidney still needs a calendar.'],
        ['+Pain relief, warning signs, urine and pressure over 6 months', 'Teach the family the home dipstick: weekly for 2 months in the Finnish plan.'],
      ]),
      step('Week 3: urine protein 1+, blood 2+. He feels well. Pressure 106/66 mmHg.', [['First-morning PCR', '0.4 mg/mg', 'high'], ['GFR', '118']], [
        ['+Check again in 1 to 2 weeks; call the kidney team if it lasts or climbs', 'Small changes often clear. Over 0.2 for more than 4 weeks, a biopsy is considered.'],
        ['-Emergency biopsy', 'Function and pressure are normal and protein is low.'],
        ['-Reassure him, since he feels well, and test the urine at his next yearly check-up', 'This is the month in which nephritis declares itself.'],
      ]),
      step('Week 6: his face is puffy and the urine is tea colored.', [['PCR', '3.8 mg/mg', 'high'], ['GFR', '76', 'low'], ['Blood pressure', '132/84 mmHg', 'high'], ['Albumin', '2.4 g/dL', 'low']], [
        ['-Start an ACE inhibitor and recheck in 4 weeks', 'Too slow. Function is falling.'],
        ['+Same-day kidney team, admission, biopsy', 'Nephrotic range and a GFR under 90 both call for it.'],
        ['-Treat as a urinary infection', 'Swelling, pressure and protein are nephritis.'],
      ]),
      step('The biopsy shows crescents in 15 of 100 filters. He gets pulses, then prednisone. At 6 months PCR is 0.5, GFR 112.', [['PCR', '0.5 mg/mg', 'high']], [
        ['-Stop follow-up at 6 months', 'That rule is for children whose urine stayed clean.'],
        ['-Repeat pulses every month', 'He is improving.'],
        ['+Add an ACE inhibitor or similar, and follow him 5 years or more', 'Protein beyond 3 months is treated, and late decline happens.'],
      ]),
    ], 'The rash is over in weeks. The urine calendar finds the few whose kidneys need help.', ['kdigo', 'narchi', 'jkid', 'share']),
    K(t, 2, 'A sore belly before the spots', 'Emergency department, Wellington. A 5-year-old girl', [
      step('Cramps for 3 days, two normal ultrasound scans elsewhere. Tonight her shins show a few raised spots. Why did nobody see it?', [['Heart rate', '128 per minute', 'high'], ['Platelets', '402,000/uL'], ['Spots', '11, both shins']], [
        ['-The spots were missed', 'Perhaps, but in about a quarter of children there are none at first.'],
        ['+In about 27 of 100 the joints or belly start first, by some days', 'Undress every child with belly pain and look at legs and buttocks again tomorrow.'],
        ['-It is two diseases', 'One explanation covers both.'],
      ]),
      step('She doubles up with pain every 10 minutes. Her stool is dark red. What now?', [['Stool', 'blood', 'high'], ['Belly', 'soft, a tender mass beside the navel']], [
        ['+Ultrasound now, nothing by mouth, a drip, tell the surgeon', 'Blood in the stool was four times as common with intussusception.'],
        ['-Prednisone tonight and an ultrasound in the morning if she is not better', 'Steroids may hide a perforation. Scan before.'],
        ['-Ibuprofen for the pain', 'Not with a bleeding gut.'],
      ]),
      step('A target sign of 3 cm in the small bowel, good blood flow, no free fluid.', [], [
        ['-Air enema at once', 'It cannot push back a small bowel intussusception.'],
        ['+Surgeon at the bedside, scan again within hours', 'Short ones can slip back by themselves. Long ones and poor flow go to the operating room.'],
        ['-Discharge with a warning list, since the blood flow is good', 'Flow can fail within hours.'],
      ]),
      step('Four hours later it has gone. She still has strong cramps. What can help?', [['Repeat scan', 'swollen bowel wall, no target']], [
        ['-Discharge with an opioid syrup to take at home as needed', 'They slow the gut and hide change.'],
        ['-Nothing, wait', 'Her pain can be eased.'],
        ['+Prednisone 1 to 2 mg/kg/day for a short course', 'Intussusception is excluded. Steroids shorten severe belly pain.'],
      ]),
      step('She is well after a week, urine clean. Two months later new spots appear after a cold.', [['Urine', 'clean'], ['Blood pressure', 'normal']], [
        ['-Start mycophenolate to prevent a third attack and nephritis', 'A mild relapse in the skin needs no such drug.'],
        ['+Explain the relapse, and start the urine clock again', 'A quarter to a third relapse. Recurrence raises the risk for the kidney.'],
        ['-Long-term prednisone', 'It does not change the course.'],
      ]),
    ], 'Belly pain can lead by days. Blood in the stool means a scan, and the sonographer must say where the target sits.', ['jext', 'intus', 'intus2', 'share', 'ronk']),
  ]);
}

export const DOMAIN: Domain = { sources, topics, questions, flashcards, cases, notConfirmed: [
  'The two 2026 prednisolone trials in Kawasaki disease (KD-CAAP and the Chinese trial) and RAISE were read as abstracts.',
  'The Kobayashi score was read in a later table. The cut for the day of illness is written as under 4 days there; other papers write day 4 or earlier.',
  'Immunoglobulin is used for Kawasaki disease and MIS-C outside the label of the product whose rates are shown (Privigen). Other brands have their own rates.',
  'The prospective Finnish study of 223 children with IgA vasculitis, the prednisone trial, the Cochrane review and the 6-month follow-up review were read as abstracts.',
  'No controlled trial was confirmed here for colchicine or dapsone for the skin of IgA vasculitis, so no dose is given.',
  'Clindamycin in toxic shock and the use of heparin under the skin for giant aneurysms in infants are standard practice, not re-read here.',
  'US MIS-C counts after 2023 were not found in a CDC report.',
] };
