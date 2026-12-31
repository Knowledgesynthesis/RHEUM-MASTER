import type { CaseFile, CaseStep, Domain, Fact, Flashcard, Question, Source, Topic } from '../types';

// Rheumatoid arthritis: the first year of treatment, the drugs after methotrexate, and the disease outside the joints.
const S = (id: string, label: string, year: number, url: string, note?: string): Source => ({ id: `rb-${id}`, label, year, url, ...(note ? { note } : {}) });
const F = (title: string, body: string, src: string[], extra: Pick<Fact, 'varies' | 'updated'> = {}): Fact => ({ title, body, src: src.map((s) => `rb-${s}`), ...extra });
const Q = (topic: string, n: number, stem: string, choices: string[], answer: number, why: string, src: string[]): Question => ({ id: `${topic}-${n}`, topic, stem, choices, answer, why, src: src.map((s) => `rb-${s}`) });
const C = (topic: string, cards: [string, string][]): Flashcard[] => cards.map(([front, back], i) => ({ id: `fc-${topic}-${i + 1}`, topic, front, back }));
type D = [string, string, ('high' | 'low')?];
/** A case step. The first letter of a choice marks it: "+" correct, "-" not. */
const step = (prompt: string, rows: D[], choices: [string, string][]): CaseStep => ({
  prompt, ...(rows.length ? { data: rows.map(([label, value, flag]) => ({ label, value, ...(flag ? { flag } : {}) })) } : {}),
  choices: choices.map(([t, feedback]) => ({ text: t.slice(1), feedback, ...(t[0] === '+' ? { correct: true } : {}) })),
});
const K = (topic: string, n: number, title: string, setting: string, steps: CaseStep[], takeaway: string, src: string[]): CaseFile => ({ id: `case-${topic}-${n}`, topic, title, setting, steps, takeaway, src: src.map((s) => `rb-${s}`) });
const AB = 'abstract only';

const sources: Source[] = [
  S('acr21', 'Fraenkel L and others. 2021 American College of Rheumatology guideline for the treatment of rheumatoid arthritis. Arthritis Care Res 2021', 2021, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9273041'),
  S('eular25', 'Smolen JS and others. EULAR recommendations for the management of rheumatoid arthritis: 2025 update. Ann Rheum Dis 2026', 2026, 'https://doi.org/10.1016/j.ard.2026.01.023', AB),
  S('eularpr', 'EULAR. Updated recommendations for the treatment of rheumatoid arthritis: press release, 13 March 2026', 2026, 'https://www.eurekalert.org/news-releases/1119926', 'summary of the paper by its publisher'),
  S('eular22', 'Smolen JS and others. EULAR recommendations for the management of rheumatoid arthritis: 2022 update. Ann Rheum Dis 2023', 2023, 'https://doi.org/10.1136/ard-2022-223356', AB),
  S('mtx', 'Methotrexate tablets: US prescribing information, 2026. FDA', 2026, 'https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/008085s072lbl.pdf'),
  S('mtxpk', 'Schiff MH and others. Oral versus subcutaneous methotrexate: drug exposure in a crossover study. Ann Rheum Dis 2014', 2014, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4112421'),
  S('mtxsc', 'Braun J and others. Subcutaneous versus oral methotrexate in active rheumatoid arthritis. Arthritis Rheum 2008', 2008, 'https://doi.org/10.1002/art.23144', AB),
  S('mtxdose', 'Visser K, van der Heijde D. Optimal dosage and route of methotrexate in rheumatoid arthritis: systematic review. Ann Rheum Dis 2009', 2009, 'https://doi.org/10.1136/ard.2008.092668', AB),
  S('folate', 'Shea B and others. Folic acid and folinic acid for reducing side effects of methotrexate. Cochrane Database Syst Rev 2013', 2013, 'https://doi.org/10.1002/14651858.CD000951.pub2', AB),
  S('odell', 'O\'Dell JR and others. Methotrexate alone, sulfasalazine and hydroxychloroquine, or all three. N Engl J Med 1996', 1996, 'https://doi.org/10.1056/NEJM199605163342002', AB),
  S('tear', 'Moreland LW and others. Oral triple therapy versus etanercept plus methotrexate in early disease (TEAR). Arthritis Rheum 2012', 2012, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4036119', AB),
  S('racat', 'O\'Dell JR and others. Therapies for active rheumatoid arthritis after methotrexate failure (RACAT). N Engl J Med 2013', 2013, 'https://doi.org/10.1056/NEJMoa1303006', AB),
  S('nord', 'Hetland ML and others. Active conventional treatment and three biological treatments in early rheumatoid arthritis (NORD-STAR). BMJ 2020', 2020, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7708829', AB),
  S('carera', 'Verschueren P and others. Methotrexate with step-down glucocorticoid remission induction (CareRA), 1-year results. Ann Rheum Dis 2017', 2017, 'https://doi.org/10.1136/annrheumdis-2016-209212', AB),
  S('gloria', 'Boers M and others. Low dose, add-on prednisolone in patients aged 65 and over (GLORIA). Ann Rheum Dis 2022', 2022, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9209692', AB),
  S('semira', 'Burmester GR and others. Continuing versus tapering glucocorticoids in low disease activity (SEMIRA). Lancet 2020', 2020, 'https://doi.org/10.1016/S0140-6736(20)30636-X', AB),
  S('gcinf', 'George MD and others. Risk for serious infection with low-dose glucocorticoids in rheumatoid arthritis. Ann Intern Med 2020', 2020, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8073808', AB),
  S('hcq', 'Plaquenil (hydroxychloroquine): US prescribing information', 2023, 'https://www.drugs.com/pro/plaquenil.html', 'label text as carried by Drugs.com'),
  S('lef', 'Leflunomide: US prescribing information', 2024, 'https://www.drugs.com/pro/leflunomide.html', 'label text as carried by Drugs.com'),
  S('ssz', 'Azulfidine EN-tabs (sulfasalazine): US prescribing information. DailyMed', 2022, 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=b9ef541a-93c8-4428-ba45-398aa0b327d1'),
  S('integr', 'England BR and others. 2022 ACR guideline for exercise, rehabilitation, diet and integrative interventions in rheumatoid arthritis', 2023, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10947582'),
  S('repro', 'Sammaritano LR and others. 2020 ACR guideline for the management of reproductive health in rheumatic diseases. Arthritis Rheumatol 2020', 2020, 'https://doi.org/10.1002/art.41191'),
  S('ada', 'Humira (adalimumab): US prescribing information, clinical studies. FDA', 2011, 'https://www.accessdata.fda.gov/drugsatfda_docs/label/2011/125057s0276lbl.pdf', 'older label, used for the trial table and dose'),
  S('tcz13', 'Actemra (tocilizumab): US prescribing information 2013, clinical studies. FDA', 2013, 'https://www.accessdata.fda.gov/drugsatfda_docs/label/2013/125276s092lbl.pdf', 'used for the trial table'),
  S('tcz', 'Actemra (tocilizumab): US prescribing information 2025. FDA', 2025, 'https://www.accessdata.fda.gov/drugsatfda_docs/label/2025/125276s147lbl.pdf'),
  S('aba', 'Orencia (abatacept): US prescribing information', 2024, 'https://www.drugs.com/pro/orencia.html', 'label text as carried by Drugs.com'),
  S('rtx', 'Rituxan (rituximab): US prescribing information', 2021, 'https://www.drugs.com/pro/rituxan.html', 'label text as carried by Drugs.com'),
  S('reflex', 'Cohen SB and others. Rituximab for rheumatoid arthritis refractory to anti-TNF therapy (REFLEX). Arthritis Rheum 2006', 2006, 'https://doi.org/10.1002/art.22025', AB),
  S('upa', 'Rinvoq (upadacitinib): US prescribing information, revised November 2026. FDA', 2026, 'https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/211675s037lbl.pdf'),
  S('upa20', 'Rinvoq (upadacitinib): US prescribing information 2020, clinical studies. FDA', 2020, 'https://www.accessdata.fda.gov/drugsatfda_docs/label/2020/211675s001lbl.pdf', 'used for the trial table'),
  S('compare', 'Fleischmann R and others. Upadacitinib versus placebo or adalimumab (SELECT-COMPARE). Arthritis Rheumatol 2019', 2019, 'https://doi.org/10.1002/art.41032', AB),
  S('beam', 'Taylor PC and others. Baricitinib versus placebo or adalimumab (RA-BEAM). N Engl J Med 2017', 2017, 'https://doi.org/10.1056/NEJMoa1608345', AB),
  S('strategy', 'Fleischmann R and others. Tofacitinib alone or with methotrexate versus adalimumab with methotrexate (ORAL Strategy). Lancet 2017', 2017, 'https://doi.org/10.1016/S0140-6736(17)31618-5', AB),
  S('adacta', 'Gabay C and others. Tocilizumab versus adalimumab monotherapy (ADACTA). Lancet 2013', 2013, 'https://doi.org/10.1016/S0140-6736(13)60250-0', AB),
  S('ample', 'Schiff M and others. Subcutaneous abatacept versus adalimumab: two-year results (AMPLE). Ann Rheum Dis 2014', 2014, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3888617', AB),
  S('choice', 'Rubbert-Roth A and others. Trial of upadacitinib or abatacept in rheumatoid arthritis (SELECT-CHOICE). N Engl J Med 2020', 2020, 'https://doi.org/10.1056/NEJMoa2008250', AB),
  S('surv', 'Ytterberg SR and others. Cardiovascular and cancer risk with tofacitinib (ORAL Surveillance). N Engl J Med 2022', 2022, 'https://doi.org/10.1056/NEJMoa2109927', AB),
  S('tofa', 'Xeljanz (tofacitinib): US prescribing information, December 2021. FDA', 2021, 'https://www.accessdata.fda.gov/drugsatfda_docs/label/2021/203214s028,208246s013,213082s003lbl.pdf'),
  S('ascvd', 'Charles-Schoeman C and others. Heart events with tofacitinib by history of artery disease: ORAL Surveillance. Ann Rheum Dis 2023', 2023, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9811099', AB),
  S('hilo', 'Kristensen LE and others. Two tofacitinib subpopulations with different relative risk: ORAL Surveillance. Ann Rheum Dis 2023', 2023, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10314011', AB),
  S('ema', 'European Medicines Agency. Measures to minimise risk of serious side effects with JAK inhibitors', 2023, 'https://www.ema.europa.eu/en/news/ema-confirms-measures-minimise-risk-serious-side-effects-janus-kinase-inhibitors-chronic-inflammatory-disorders'),
  S('d2t', 'Nagy G and others. EULAR definition of difficult-to-treat rheumatoid arthritis. Ann Rheum Dis 2021', 2021, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7788062', AB),
  S('switch', 'Jorgensen KK and others. Switching from originator infliximab to biosimilar CT-P13 (NOR-SWITCH). Lancet 2017', 2017, 'https://doi.org/10.1016/S0140-6736(17)30068-5', AB),
  S('poet', 'Ghiti Moghadam M and others. Stopping TNF inhibitors in established disease in remission or stable low activity (POET). Arthritis Rheumatol 2016', 2016, 'https://doi.org/10.1002/art.39626', AB),
  S('rewtnf', 'Lillegraven S and others. Tapered versus stable TNF inhibitors in remission (ARCTIC REWIND). Ann Rheum Dis 2023', 2023, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10579188', AB),
  S('rewcs', 'Lillegraven S and others. Half-dose versus stable-dose conventional DMARDs in remission (ARCTIC REWIND). JAMA 2021', 2021, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8097499', AB),
  S('rew3', 'Kjorholt KE and others. Tapering conventional DMARDs to drug-free remission: 3-year results (ARCTIC REWIND). Lancet Rheumatol 2024', 2024, 'https://doi.org/10.1016/S2665-9913(24)00021-3', AB),
  S('prize', 'Emery P and others. Sustained remission with etanercept tapering in early disease (PRIZE). N Engl J Med 2014', 2014, 'https://doi.org/10.1056/NEJMoa1316133', AB),
  S('vagus', 'Tesser J and others. Vagus nerve-mediated neuroimmune modulation for rheumatoid arthritis (RESET-RA). Nat Med 2026', 2026, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12823386', AB),
  S('setpoint', 'FDA approval letter P240039: SetPoint System, 30 July 2025', 2025, 'https://www.accessdata.fda.gov/cdrh_docs/pdf24/P240039A.pdf'),
  S('ildlife', 'Bongartz T and others. Incidence and mortality of interstitial lung disease in rheumatoid arthritis. Arthritis Rheum 2010', 2010, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4028137', AB),
  S('ildscore', 'Juge PA and others. A risk score to detect subclinical rheumatoid arthritis-associated interstitial lung disease. Arthritis Rheumatol 2022', 2022, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9828082', AB),
  S('muc', 'Juge PA and others. MUC5B promoter variant and rheumatoid arthritis with interstitial lung disease. N Engl J Med 2018', 2018, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6371965', AB),
  S('ildscreen', 'Johnson SR and others. 2023 ACR/CHEST guideline for screening and monitoring of interstitial lung disease. Arthritis Rheumatol 2024', 2024, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12646464'),
  S('ildtx', 'Johnson SR and others. 2023 ACR/CHEST guideline for the treatment of interstitial lung disease in systemic autoimmune rheumatic diseases', 2024, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12646471'),
  S('ers', 'Antoniou KM and others. ERS/EULAR guidelines for connective tissue disease-associated interstitial lung disease', 2025, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12824641'),
  S('inbuild', 'Flaherty KR and others. Nintedanib in progressive fibrosing interstitial lung diseases (INBUILD). N Engl J Med 2019', 2019, 'https://doi.org/10.1056/NEJMoa1908681', AB),
  S('trail', 'Solomon JJ and others. Pirfenidone in rheumatoid arthritis-associated interstitial lung disease (TRAIL1). Lancet Respir Med 2023', 2023, 'https://doi.org/10.1016/S2213-2600(22)00260-0', AB),
  S('uip', 'Nurmi HM and others. Variable course of rheumatoid arthritis-associated usual interstitial pneumonia. BMC Pulm Med 2016', 2016, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4962382'),
  S('exra', 'Turesson C and others. Extra-articular disease manifestations in rheumatoid arthritis: incidence and risk factors over 46 years. Ann Rheum Dis 2003', 2003, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC1754626', AB),
  S('exrev', 'Extra-articular manifestations in rheumatoid arthritis (review, PMC3152850)', 2010, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3152850', 'review'),
  S('exrev2', 'Extra-articular manifestations and mechanisms in rheumatoid arthritis (review, PMC10216027)', 2023, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10216027/', 'review'),
  S('scler', 'Scleritis. EyeWiki, American Academy of Ophthalmology', 2026, 'https://eyewiki.aao.org/Scleritis', 'online reference page'),
  S('episc', 'Episcleritis. EyeWiki, American Academy of Ophthalmology', 2026, 'https://eyewiki.aao.org/Episcleritis', 'online reference page'),
  S('rv', 'Makol A and others. Vasculitis associated with rheumatoid arthritis: a case-control study. Rheumatology 2014', 2014, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3999374'),
  S('lgl', 'Large granular lymphocyte leukemia and Felty syndrome (review, PMC6142558)', 2018, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6142558', 'review'),
  S('stat', 'Savola P and others. Somatic mutations in large granular lymphocyte leukemia, rheumatoid arthritis and Felty syndrome. Semin Hematol 2022', 2022, 'https://doi.org/10.1053/j.seminhematol.2022.07.004', AB),
  S('cveular', 'Agca R and others. EULAR recommendations for cardiovascular disease risk management in inflammatory joint disorders: 2015/2016 update. Ann Rheum Dis 2017', 2017, 'https://doi.org/10.1136/annrheumdis-2016-209775', AB),
  S('cvrev', 'Cardiovascular co-morbidity in patients with rheumatoid arthritis: a narrative review (PMC6390616)', 2019, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6390616/', 'review; source of the 1.5 rule as quoted here'),
  S('cvtest', 'Crowson CS and others. Rheumatoid arthritis-specific cardiovascular risk scores are not superior to general risk scores. Rheumatology 2017', 2017, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5850220'),
  S('lipid', 'Blumenthal RS and others. 2026 ACC/AHA multisociety guideline on the management of dyslipidemia. J Am Coll Cardiol 2026', 2026, 'https://doi.org/10.1016/j.jacc.2025.11.016', 'bands and risk enhancers read in a University of Illinois Chicago summary'),
  S('lymph', 'Baecklund E and others. Association of chronic inflammation, not its treatment, with increased lymphoma risk. Arthritis Rheum 2006', 2006, 'https://doi.org/10.1002/art.21675', AB),
  S('infect', 'Doran MF and others. Frequency of infection in patients with rheumatoid arthritis compared with controls. Arthritis Rheum 2002', 2002, 'https://doi.org/10.1002/art.10524', AB),
  S('mood', 'Matcham F and others. The prevalence of depression in rheumatoid arthritis: systematic review and meta-analysis. Rheumatology 2013', 2013, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3828510', AB),
];

/* ═════════════ 1. ra-treatment ═════════════ */
const tx: Topic = {
  id: 'ra-treatment', name: 'The first year of treatment', short: 'First year', pillar: 'ra', hue: 340, icon: 'Pill',
  oneLiner: 'Methotrexate this week, a real dose by week 6, a number at every visit, and a change whenever the number stalls.',
  bigIdeas: [
    'Start a DMARD at diagnosis. Pain pills and prednisone quiet the day; only a DMARD protects the joint.',
    'Methotrexate comes first for moderate and high activity: once a week, at least 15 mg by week 4 to 6, always with folic acid.',
    'By mouth the blood level flattens above 15 mg. If the dose is high and the joints still swell, inject the same drug before you give up on it.',
    'Prednisone is a bridge. Know its last day before you write the first one.',
    'Look at 3 months for clear improvement and at 6 months for the target. No improvement means a new plan, not more time.',
  ],
  tools: ['first-year', 'mtx-climb', 'steroid-bridge', 'ra-regimen'],
  facts: [
    F('The words', '- DMARD: a drug that slows the disease itself, not only the pain.\n- Conventional DMARD: methotrexate, sulfasalazine, hydroxychloroquine, leflunomide.\n- Biologic DMARD: an antibody or fusion protein given by needle.\n- Targeted synthetic DMARD: a pill that blocks one enzyme family, the JAK inhibitors.\n- Triple therapy: methotrexate + sulfasalazine + hydroxychloroquine.\n- Bridge: a short steroid course while the DMARD starts to work.\n- Treat to target: agree on a score, measure it, change treatment until you reach it ([[ra-activity]]).\n- CDAI: tender + swollen + two global scores, 0 to 76. Low is 10 or less, remission 2.8 or less.', ['acr21', 'eular22']),
    F('Start with methotrexate', 'For moderate or high activity the US guideline strongly prefers methotrexate alone over hydroxychloroquine, sulfasalazine, a biologic alone or a JAK inhibitor alone. It also prefers it, less firmly, over leflunomide, over triple therapy and over methotrexate plus a TNF blocker at the start. The reason: about a third of people do well for years on it alone, and adding a drug later catches up.', ['acr21', 'tear', 'odell']),
    F('How to dose it', '- Adults: the label starts at 7.5 mg once a week. The guideline asks for at least 15 mg a week within 4 to 6 weeks.\n- Trials that rose by 5 mg a month to 25 to 30 mg did better and had more stomach upset.\n- Above 20 mg a week the label warns of more marrow harm: check blood counts, liver and kidney tests.\n- Children with polyarticular arthritis: 10 mg per square meter once a week; above 30 mg per square meter harm rises.\n- Weaker kidneys (clearance under 90 mL/min): closer watch, perhaps a lower dose.', ['mtx', 'acr21', 'mtxdose']),
    F('Once a week, never daily', 'People have died after taking the weekly dose every day. Write the weekday and the reason on the prescription, use one tablet strength, and have the patient say the plan back. If someone took it daily by mistake, that is an emergency: poison control and hospital the same day.', ['mtx']),
    F('Folic acid', 'Give it to everyone on methotrexate for arthritis. In six trials with 624 people it prevented nausea and belly pain in 9 of 100, raised liver enzymes in 16 of 100, and stopping the drug in 15 of 100.', ['folate', 'mtx']),
    F('Pill or needle', 'Exposure from tablets flattens at 15 mg and above. The same dose under the skin delivers 114% of it at 15 mg, 131% at 20 mg and 141% at 25 mg. In a 6-month trial at 15 mg, 78 of 100 improved by a fifth (ACR20) with injection and 70 with tablets. The guideline starts with tablets, then moves to split doses or injection for nausea, and to injection when tablets are not enough.', ['mtxpk', 'mtxsc', 'acr21']),
    F('Low activity: a softer start', 'With low activity the US guideline prefers hydroxychloroquine, then sulfasalazine, then methotrexate, then leflunomide.\n- Hydroxychloroquine: 200 to 400 mg a day, never above 5 mg per kg of real weight. Eye check in the first year, then yearly after 5 years, sooner with weak kidneys or tamoxifen.\n- Sulfasalazine (coated): 0.5 g a day, up by 0.5 g a week to 1 g twice a day; 3 g a day if 12 weeks bring too little. Children from 6 years: 30 to 50 mg/kg a day in two doses, usually at most 2 g.\n- Leflunomide: 20 mg a day, 10 mg if not tolerated. Harms the liver and a pregnancy.', ['acr21', 'hcq', 'ssz', 'lef']),
    F('Prednisone: where the guidelines part', '- US 2021: start without it if you can (conditional). Not for 3 months or longer (strong).\n- Europe 2025: methotrexate, ideally with short-term steroid.\nBoth agree on short. In low-risk early disease, remission at 1 year was 57 of 100 with methotrexate alone and 67 with a prednisone bridge, a gap chance could explain. Many US rheumatologists do bridge people who cannot work or care for a child.', ['acr21', 'eular25', 'carera'], { varies: true, updated: 'Updated 2025' }),
    F('What long prednisone costs', '- Hospital infection within 1 year in US Medicare patients: 8.6 of 100 with none, 11.0 at 5 mg a day or less, 14.4 above 5 to 10 mg, 17.7 above 10 mg.\n- Age 65 and over, 5 mg for 2 years: DAS28 lower by 0.37 and less joint damage, but 60 vs 49 of 100 had a harm event.\n- Coming off a steady 5 mg went well for 65 of 100, staying on it for 77. Bone and diabetes: [[steroids]] and [[steroid-bones]].', ['gcinf', 'gloria', 'semira']),
    F('Is more at the start better?', '- Early disease (NORD-STAR, 812 people): remission at 24 weeks in 43 of 100 with methotrexate plus steroid or two other pills, 47 with certolizumab, 52 with abatacept, 42 with tocilizumab.\n- TEAR: those who started on methotrexate alone and stepped up at 6 months had the same activity from week 48 as those who started on everything.', ['nord', 'tear']),
    F('The rhythm of the year', 'See the patient every 1 to 3 months. Europe asks for a new drug when the response is poor after 3 to 6 months. The signs that once sorted patients (high antibodies, high activity, early erosions, two failed pills) no longer decide in the 2025 update: failure of methotrexate itself is the bad sign.', ['eular25', 'eularpr', 'eular22'], { updated: 'Updated 2025' }),
    F('Beside the DMARD', 'NSAIDs ease pain and stiffness and change nothing in the bone: lowest dose, shortest time, not with kidney disease, heart failure or a past ulcer.\nOf 28 recommendations in the US guideline on care without drugs, one is strong: exercise, any kind, kept up. Occupational and hand therapy, joint protection, splints, a Mediterranean-style diet and help at work are conditional. It advises against supplements in place of food. Stop smoking and give vaccines early ([[before-you-suppress]]).', ['integr', 'cvrev']),
    F('Pregnancy and children', 'Methotrexate and leflunomide harm an unborn child. After the last methotrexate dose the label asks for contraception for 6 months (women) and 3 months (men). Hydroxychloroquine and sulfasalazine can go on: [[pregnancy-surgery]]. A child with swollen joints has juvenile arthritis, with its own ladder: [[jia-treatment]].', ['mtx', 'lef', 'repro']),
  ],
  traps: [
    'Prednisone alone "until rheumatology sees her". The wait is often months; the joints do not wait.',
    'Stuck at 10 mg of methotrexate for half a year, then called a methotrexate failure.',
    'Writing "take as directed" on methotrexate. The weekday belongs on the label.',
    'Raising tablets from 20 to 25 mg and expecting a quarter more drug. By mouth most of it is lost.',
    'Judging the drug at 3 weeks. Most responses come from week 3 to 6, some as late as week 12.',
    'Calling moderate activity "good enough" because it was worse before.',
  ],
};
const txQ: Question[] = [
  Q('ra-treatment', 1, 'A 48-year-old school bus driver has new seropositive rheumatoid arthritis, CDAI 28, normal liver and kidney tests, and no wish for pregnancy. Which first step does the 2021 US guideline favor?', ['Methotrexate and adalimumab together', 'Methotrexate alone', 'Hydroxychloroquine alone', 'Prednisone 10 mg daily for a year', 'Tofacitinib alone'], 1, 'Methotrexate alone is preferred at moderate to high activity, and adding later catches up. Hydroxychloroquine is for low activity, a JAK inhibitor alone is advised against (strongly), adalimumab from day one adds cost for many who would do well without it, and steroids for 3 months or longer are strongly advised against.', ['acr21']),
  Q('ra-treatment', 2, 'She starts 7.5 mg of methotrexate once a week. What should the dose be by week 6 if blood tests stay normal?', ['Still 7.5 mg, for 6 months', '10 mg', '40 mg', 'At least 15 mg', '7.5 mg twice a week plus 7.5 mg on demand'], 3, 'The guideline asks for at least 15 mg a week within 4 to 6 weeks. Staying at 7.5 or 10 mg is the usual cause of a false "failure". A dose of 40 mg is above the range tested for arthritis, and extra doses on demand break the weekly rule that keeps people alive.', ['acr21', 'mtx']),
  Q('ra-treatment', 3, 'A man takes 20 mg of methotrexate by mouth with folic acid. After 4 months his CDAI is 16. He has no side effects. Which change uses the drug itself better?', ['The same or a higher dose under the skin', 'Tablets of 30 mg, taken in one go', 'Half the dose every 3 days', 'Stop folic acid'], 0, 'Exposure from tablets flattens at 15 mg, while injected drug keeps rising: at 20 mg the needle delivers 131% of the tablet. More tablets add nausea more than drug. Dividing the dose across the week is unsafe, and folic acid protects the liver and the gut.', ['mtxpk', 'acr21']),
  Q('ra-treatment', 4, 'Which statement about short prednisone courses at the start is correct?', ['Both guidelines forbid them', 'Both guidelines demand 12 months', 'The European update favors a short course with methotrexate; the US guideline prefers to start without one', 'Only the US guideline favors them', 'They may replace methotrexate for the first year when the disease is mild and the films are clean'], 2, 'This is a true difference: Europe pairs methotrexate with short-term steroid, the US guideline conditionally prefers none. Neither accepts long courses, and neither lets prednisone stand in for a DMARD.', ['acr21', 'eular25']),
  Q('ra-treatment', 5, 'A 71-year-old woman has taken prednisone 7.5 mg daily for 2 years "because it helps". In US Medicare data, how did the 1-year risk of a hospital infection at this dose compare with no steroid?', ['The same, about 9 of 100', '9 vs 10 of 100', '9 vs 30 of 100', '9 vs 14 of 100', 'Lower with prednisone'], 3, 'It was 8.6 of 100 without steroid and 14.4 of 100 at more than 5 up to 10 mg a day. Even 5 mg or less carried 11.0. The study was observational, so part of the gap may come from sicker patients, but the dose steps point the same way.', ['gcinf']),
  Q('ra-treatment', 6, 'A 33-year-old with CDAI 8 (low) has had two swollen finger joints for 3 months, positive anti-CCP and no erosions. Which first DMARD does the US guideline prefer?', ['Leflunomide', 'Hydroxychloroquine', 'Rituximab', 'Methotrexate by injection'], 1, 'At low activity hydroxychloroquine is preferred for its safety, then sulfasalazine, then methotrexate. Leflunomide comes last and is dangerous in pregnancy. Rituximab has no place in untreated disease. If she worsens, step up at once.', ['acr21']),
  Q('ra-treatment', 7, 'A nurse calls: a patient discharged from another hospital has been taking methotrexate 15 mg every day for 6 days instead of once a week. He feels tired. What do you do?', ['Tell him to skip next week', 'Check a blood count at his next visit', 'Send him to hospital now and call poison control', 'Double the folic acid and wait'], 2, 'Daily dosing has killed people, and early symptoms can be mild while the marrow fails. This is an emergency even when he feels only tired. Waiting for a visit or managing by phone costs the hours that matter.', ['mtx']),
];
const txCards = C('ra-treatment', [
  ['DMARD', 'A drug that slows the disease and protects the joint, not only the pain.'],
  ['Methotrexate: dose by week 4 to 6', 'At least 15 mg once a week.'],
  ['Where do methotrexate tablets hit their ceiling?', 'About 15 mg. Injected drug keeps rising: 131% of the tablet at 20 mg, 141% at 25 mg.'],
  ['What folic acid prevents, per 100 people', '9 cases of gut upset, 16 of raised liver enzymes, 15 who would stop.'],
  ['First DMARD at low activity (US)', 'Hydroxychloroquine, not above 5 mg/kg of real weight a day.'],
  ['Triple therapy', 'Methotrexate + sulfasalazine + hydroxychloroquine.'],
  ['Steroid longer than 3 months at the start', 'Strongly advised against (US guideline). Europe allows only a short course.'],
  ['When does methotrexate usually start to work?', 'Week 3 to 6; some people need up to 12 weeks.'],
  ['Methotrexate and contraception after the last dose', '6 months for women, 3 months for men.'],
  ['Methotrexate start in a child with polyarticular JIA', '10 mg per square meter once a week.'],
]);
const txCases: CaseFile[] = [
  K('ra-treatment', 1, 'The first year of a line cook', 'Rheumatology clinic, West Palm Beach. Andre, 46, lost shifts because he cannot grip a knife.', [
    step('Swollen MCP and PIP joints and wrists for 10 weeks, anti-CCP high. Which plan today?', [['CDAI', '34', 'high'], ['CRP', '31 mg/L', 'high'], ['ALT, creatinine, blood count', 'normal'], ['Hepatitis B and C', 'negative']], [
      ['-Naproxen twice a day, a wrist splint, and a second look at the joints in 3 months', 'It dulls pain while bone is lost.'],
      ['+Methotrexate 10 mg a week with folic acid, rising to 15 mg or more by week 6', 'Right. Early, once weekly, and a rise that is already on the calendar.'],
      ['-Prednisone 20 mg daily until he feels well, then rheumatology when a visit opens up', 'No DMARD, no end date.'],
      ['-Adalimumab alone', 'A biologic alone is advised against as a first drug.'],
    ]),
    step('He has to work. He asks for "something for this month". Your answer?', [['Diabetes', 'none'], ['Rent', 'due in 9 days']], [
      ['-Nothing: the US guideline forbids any steroid, for any reason, in the first year', 'It says prefer without, conditionally. A named exception is allowed.'],
      ['-Prednisone 5 mg, no end date', 'This is how 2-year courses begin.'],
      ['+A short low-dose prednisone taper with the last day written down', 'Right. A bridge with an end, agreed with him, and named as a choice on which guidelines differ.'],
      ['-A leftover course of dexamethasone from his cousin', 'Unknown dose, no plan.'],
    ]),
    step('Week 12. Prednisone stopped at week 7. He takes 20 mg by mouth. What now?', [['CDAI', '19', 'high'], ['Swollen joints', '5', 'high'], ['ALT', '28 U/L'], ['Nausea', 'every Friday']], [
      ['+Inject the same dose', 'Right: more drug reaches the blood and nausea often eases. Recheck in 4 to 6 weeks.'],
      ['-Leave it: he is better than before', 'Moderate activity is not the target.'],
      ['-Stop methotrexate', 'He is halfway there on a drug that works.'],
      ['-Take tablets of 30 mg', 'Tablets above 15 mg add little drug and more nausea.'],
    ]),
    step('Month 6 on 25 mg under the skin. Next?', [['CDAI', '14', 'high'], ['Swollen joints', '3, both wrists', 'high'], ['Hand film', 'one new erosion', 'high'], ['Tuberculosis blood test', 'negative']], [
      ['-Another 6 months of the same before you judge', 'He had full doses for long enough, and bone is being lost.'],
      ['-Return to prednisone, 10 mg daily', 'It hides the failure and adds infection risk.'],
      ['+Keep methotrexate and add a biologic', 'Right. The US guideline prefers this over adding two more pills; triple therapy is a fair second when cost decides.'],
      ['-Change to hydroxychloroquine alone', 'That is a step down.'],
    ]),
    step('Month 12: CDAI 3, back at the grill. He asks to stop everything.', [['Last flare', 'none for 4 months']], [
      ['-Yes, stop both drugs today', 'Half or more flare after a TNF blocker is stopped.'],
      ['+Not yet: first 6 good months', 'Right. Keep both. Then reduce one drug step by step, never all at once ([[ra-next-drugs]]).'],
      ['-Stop methotrexate only, today', 'A fair later step, but he has not been stable long enough.'],
    ]),
  ], 'Date every step on day one: the rise of the dose, the end of the steroid, the 3-month look and the 6-month decision.', ['acr21', 'eular25', 'mtxpk', 'mtx', 'poet']),
  K('ra-treatment', 2, 'Twelve years old, eight swollen joints', 'Pediatric clinic, Belle Glade. Marisol, 12, 41 kg and 150 cm, lives with her grandmother.', [
    step('Both wrists, knuckles and one knee have been swollen for 4 months. RF and anti-CCP are positive twice. What do you call it?', [['Body surface', '1.31 square meters'], ['ESR', '46 mm/h', 'high'], ['Hemoglobin', '10.8 g/dL', 'low']], [
      ['-Growing pains', 'They do not swell joints.'],
      ['-Adult rheumatoid arthritis, treat by the adult plan', 'Before age 16 the name and the plan are juvenile arthritis.'],
      ['+Polyarticular juvenile arthritis, RF positive', 'Right: 5 or more joints in the first 6 months. It behaves like adult disease and scars early.'],
      ['-Reactive arthritis after a cold', 'Four months in small joints on both sides does not fit.'],
    ]),
    step('Rheumatology is 5 weeks away by phone advice: start methotrexate now. Which dose does the label give?', [['Kidney and liver tests', 'normal']], [
      ['-10 mg per kg once a week', 'Per kilogram would be 410 mg: a deadly unit error.'],
      ['+10 mg per square meter once a week, about 13 mg', 'Right: 1.31 times 10, rounded to a tablet or syringe step, with folic acid.'],
      ['-7.5 mg every day, with folic acid on Sundays only', 'Daily methotrexate kills.'],
      ['-No dose under 18 years', 'The label includes polyarticular juvenile arthritis.'],
    ]),
    step('What do you say to Marisol and her grandmother before they leave?', [], [
      ['-Only that the leaflet explains it', 'The one error that kills is preventable by a sentence.'],
      ['-That she must stop sports', 'Movement is part of the treatment.'],
      ['-That alcohol and pregnancy are topics for adults', 'Private time with a 12-year-old begins now; both matter with this drug.'],
      ['+One fixed weekday, who gives it, folic acid, blood tests, and which vaccines to finish', 'Right. Then have them say it back.'],
    ]),
    step('Week 10: 3 joints still swollen, blood tests normal, she vomits before each dose. Best step?', [['ALT', '24 U/L']], [
      ['+Change to an injection and treat the dread', 'Right. Nausea that starts before the dose is common in children and drives many to quit.'],
      ['-Tell her to be brave', 'She will stop in secret.'],
      ['-Prednisone every day for the school year instead', 'It costs growth and bone.'],
      ['-Stop all drugs until rheumatology', 'The joints will not wait.'],
    ]),
  ], 'Children get methotrexate by body surface, once a week, and the same respect for the clock. Their eyes, growth and vaccines join the list.', ['mtx', 'acr21']),
];

/* ═════════════ 2. ra-next-drugs ═════════════ */
const nx: Topic = {
  id: 'ra-next-drugs', name: 'When methotrexate is not enough', short: 'Next drugs', pillar: 'ra', hue: 300, icon: 'Syringe',
  oneLiner: 'Four biologic targets and one family of pills, much the same power after methotrexate, and very different risks.',
  bigIdeas: [
    'After a real trial of methotrexate, add a biologic. Triple therapy is the cheaper second road and holds up well.',
    'Across classes about 6 to 7 of 10 people improve by a fifth, 4 of 10 by half, 2 of 10 by 70%. Placebo beside methotrexate already gives 3 to 4, 1 to 2 and fewer than 1.',
    'So the person decides: heart failure, past cancer, lungs, infections, pregnancy, smoking, needles and cost.',
    'JAK inhibitors act fast and come as pills. In the US they wait until a TNF blocker has failed.',
    'In lasting remission, going down slowly is possible. Stopping a TNF blocker brings a flare to half or more within a year.',
  ],
  tools: ['target-map', 'acr-response', 'jak-risk', 'taper-run'],
  facts: [
    F('The words', '- TNF, IL-6: messenger proteins that call in cells and drive swelling, fever and CRP.\n- CTLA-4 fusion protein (abatacept): covers the second signal a T cell needs.\n- CD20: a tag on B cells; rituximab removes the cells that carry it.\n- JAK: the enzyme inside the cell that passes on the signal of many messengers at once.\n- ACR20, 50, 70: tender and swollen joints and most of five other measures improved by 20, 50 or 70%.\n- Biosimilar: a close copy of a biologic, tested against the original.\n- Boxed warning: the strongest warning on a US label.', ['eular22', 'upa']),
    F('The order', '- US 2021: after full methotrexate add a biologic or a JAK inhibitor rather than two more pills (conditional).\n- Europe 2025: add a biologic; a JAK inhibitor only after weighing heart, cancer and clot risk.\n- US labels: JAK inhibitors only after one or more TNF blockers failed or were not tolerated. The label is newer than the evidence behind the 2021 guideline and wins in practice.', ['acr21', 'eular25', 'upa'], { varies: true, updated: 'Updated 2025' }),
    F('TNF blockers', 'Five: adalimumab, etanercept, certolizumab, golimumab, infliximab. Adalimumab is 40 mg under the skin every other week. With methotrexate at 6 months 63, 39 and 21 of 100 reached ACR20, 50 and 70; with methotrexate alone 30, 10 and 3. Avoid with heart failure class III or IV. Test for tuberculosis and hepatitis B first. Rare: nerve inflammation like multiple sclerosis.', ['ada', 'acr21', 'eular22']),
    F('IL-6 blockers', 'Tocilizumab and sarilumab.\n- Tocilizumab: 162 mg under the skin every 2 weeks below 100 kg, weekly from 100 kg; or 4, then 8 mg/kg by vein every 4 weeks, at most 800 mg.\n- Do not start with neutrophils under 2,000, platelets under 100,000 or ALT over 1.5 times the limit.\n- Strong without methotrexate: DAS28 fell 3.3 vs 1.8 with adalimumab alone. After a failed TNF blocker 50, 29 and 12 of 100 vs 10, 4 and 1.\n- CRP falls to near zero, so a normal CRP no longer rules out infection. Check lipids at 4 to 8 weeks. Gut perforation, mostly with diverticulitis.', ['tcz', 'adacta', 'tcz13']),
    F('Abatacept', '125 mg under the skin once a week, or by vein every 4 weeks by weight. At 6 months 68, 40 and 20 of 100 vs 40, 17 and 7. Two-year results matched adalimumab (ACR20 60 vs 60), and fewer people stopped for side effects (4 vs 10 of 100). In COPD serious events were 27 vs 6 of 100. Children with polyarticular disease from age 2: weekly 50 mg (10 to under 25 kg), 87.5 mg (25 to under 50 kg), 125 mg above.', ['aba', 'ample']),
    F('Rituximab', 'Two infusions of 1,000 mg, two weeks apart, with a steroid dose before each. Next course after about 24 weeks, never before 16. After a TNF blocker failed: 51, 27 and 12 of 100 vs 18, 5 and 1. The guideline prefers it after a past lymphoma. Test for hepatitis B every time: with a positive core antibody give antiviral cover. Vaccines work poorly for months after a dose, so give them first.', ['rtx', 'reflex', 'acr21']),
    F('JAK inhibitors', 'In the US: tofacitinib, baricitinib, upadacitinib. Upadacitinib is 15 mg once a day.\n- After methotrexate, week 12: 71, 45 and 25 of 100 vs 36, 15 and 5.\n- Baricitinib 70 vs adalimumab 61 of 100 at ACR20.\n- Tofacitinib without methotrexate 38 of 100 at ACR50, with it 46.\nWatch for shingles, blood counts, liver, lipids. Not in pregnancy.', ['upa20', 'compare', 'beam', 'strategy', 'upa']),
    F('The trial behind the boxed warning', 'ORAL Surveillance: 4,362 people aged 50 or more with at least one heart risk factor, 4 years. Tofacitinib vs a TNF blocker: heart attack, stroke or heart death 3.4 vs 2.5 of 100 (ratio 1.33, 0.91 to 1.94); cancer 4.2 vs 2.9 (1.48, 1.04 to 2.09). At 5 mg twice a day per 100 patient-years: death 0.88 vs 0.69, lung cancer in smokers 0.48 vs 0.27. The label now warns of serious infection, death, cancer, heart events and clots for the whole class.', ['surv', 'tofa', 'upa']),
    F('Who can still have one', '- Age 65 or more, or ever a smoker: ratios of 1.4 to 5.2.\n- Under 65 and never a smoker: about 1.0, no extra risk seen in 6 years.\n- Past artery disease: 8.3 vs 4.2 of 100 had a heart event; without it 2.4 vs 2.3.\nEurope: at 65 and over, for smokers and long-term past smokers, and with heart or cancer risk, only if nothing else will do. These are looks back into the trial, so they guide and do not prove.', ['hilo', 'ascvd', 'ema'], { varies: true }),
    F('The first biologic fails', 'Check first: is it active disease, or osteoarthritis, fibromyalgia, missed doses, antibodies against the drug? Then switch. The US guideline prefers another class; Europe accepts another class or another TNF blocker. In people who had failed a biologic, remission at 12 weeks was 30 of 100 with upadacitinib and 13 with abatacept, with more serious events in the first group. Never combine two biologics, or a biologic and a JAK inhibitor.', ['acr21', 'eular22', 'choice', 'aba'], { varies: true }),
    F('Cheaper roads: triple therapy and copies', 'RACAT: 353 people active on methotrexate. Adding sulfasalazine and hydroxychloroquine lowered DAS28 by 2.1, adding etanercept by 2.3, with no difference in films. In each arm 27 of 100 had to cross over at 24 weeks and did well after. Films were a little worse on triple therapy in TEAR (1.69 vs 0.64 points in 2 years).\nBiosimilars cut the price too. After a switch from the original infliximab to a copy, disease worsened in 30 of 100; with the original kept, in 26, within the margin set. Only 77 of the 482 people had rheumatoid arthritis. Tell the patient about the new name and device, or the change itself can be blamed for a bad week.', ['racat', 'tear', 'switch']),
    F('Going down in remission', 'The US guideline: at target for at least 6 months, prefer keeping the dose, then lowering over stopping, and slow over sudden. The European update now leans to continuing too. Flares within 12 months:\n- TNF blocker stopped: 51 vs 18 of 100.\n- TNF blocker tapered to a stop: 63 vs 5.\n- Pills at half dose: 25 vs 6; after 3 years 57 of 100 were flare-free on half, 80 on full dose.\nIn early disease (PRIZE) 63 of 100 held remission on half-dose etanercept plus methotrexate, 40 on methotrexate, 23 on nothing. Of those who restarted a TNF blocker early, 85 of 100 were back at low activity by 6 months.', ['acr21', 'eularpr', 'poet', 'rewtnf', 'rewcs', 'rew3', 'prize'], { updated: 'Updated 2025' }),
    F('Difficult to treat, and the device', '- Difficult to treat: 2 or more biologic or targeted drugs with different targets failed, disease still active, and patient or doctor sees a problem.\n- In July 2025 the FDA approved an implanted stimulator of the vagus nerve for adults who failed at least one such drug. In 242 people ACR20 at 3 months was 35 of 100 with current and 24 without; serious events from surgery in 1.6 of 100.', ['d2t', 'setpoint', 'vagus'], { updated: 'New 2025' }),
  ],
  traps: [
    'Adding a biologic to 10 mg of methotrexate. Fix the dose first.',
    'Starting a TNF blocker in someone short of breath with a weak heart.',
    'Trusting a normal CRP in a feverish patient on an IL-6 blocker.',
    'Giving a JAK inhibitor as "just a pill" to a 68-year-old smoker.',
    'Skipping hepatitis B and tuberculosis tests because the last doctor "surely" did them.',
    'Treating pain from osteoarthritis or fibromyalgia with a fourth biologic.',
  ],
};
const nxQ: Question[] = [
  Q('ra-next-drugs', 1, 'A 52-year-old woman has CDAI 21 after 6 months of injected methotrexate 25 mg. She has heart failure, class III. Which addition fits her best?', ['Adalimumab', 'Infliximab', 'Etanercept', 'Abatacept'], 3, 'In class III or IV heart failure the guideline prefers a biologic that is not a TNF blocker, or another class. The other three choices all block TNF, and labels report new and worse heart failure.', ['acr21', 'ada']),
  Q('ra-next-drugs', 2, 'A 67-year-old man who smoked for 30 years asks for "the arthritis pill from television". He has only taken methotrexate. What is the best reply?', ['Yes: pills are safer than injections, and he can start this week without any further tests or a talk about his smoking history or his age', 'Yes, at half the dose', 'A biologic comes first: the US label asks for a failed TNF blocker, and his age and smoking raise the risk of a JAK inhibitor', 'No JAK inhibitor may ever be given above age 50'], 2, 'He misses the label condition and belongs to the group (65 or more, or ever smoked) in which harm was higher than with a TNF blocker. It is not an absolute ban by age: after a real failure of other drugs it can still be chosen with him.', ['upa', 'hilo', 'ema']),
  Q('ra-next-drugs', 3, 'In a trial, 63 of 100 reached ACR20 with adalimumab plus methotrexate and 30 of 100 with methotrexate plus placebo. How many people need the drug for one more to respond?', ['About 3', 'About 2', 'About 10', 'About 33'], 0, 'The gap is 33 of 100, and 100 divided by 33 is 3. The number 33 is the difference itself, not the number needed to treat.', ['ada']),
  Q('ra-next-drugs', 4, 'A woman on tocilizumab has belly pain and a temperature of 38.2 C. Her CRP is 2 mg/L. What do you conclude?', ['Infection is ruled out', 'The drug is not working', 'The CRP cannot be trusted; examine and image for diverticulitis and perforation', 'She has a drug fever; give the next dose'], 2, 'Blocking IL-6 switches off CRP, so it stays low even in serious infection. Gut perforation is a known harm, mostly from diverticulitis. The next dose waits.', ['tcz']),
  Q('ra-next-drugs', 5, 'A 60-year-old has been in remission for 8 months on methotrexate and etanercept. She wants fewer drugs. Which statement is right?', ['Stop the etanercept: flares are rare', 'Any lowering of the dose will ruin the joints for good, so she must take both drugs at the full dose for the rest of her life, whatever happens', 'Stopping both together is safest', 'Lowering is possible, but in trials half or more flared within a year of stopping a TNF blocker, and most got control back after a restart'], 3, 'After a stop 51 of 100 flared in one trial and 63 in another, against 18 and 5 who stayed on. Of those who restarted, about 85 of 100 regained low activity. Two drugs at once hides which one mattered.', ['poet', 'rewtnf', 'acr21']),
  Q('ra-next-drugs', 6, 'Before the first rituximab infusion the hepatitis B core antibody is positive and the surface antigen negative. What does the US guideline advise?', ['Go ahead without a plan', 'Give preventive antiviral treatment with rituximab', 'Check liver enzymes once a year and treat only if they rise', 'Repeat the vaccine and infuse the same day'], 1, 'With rituximab a positive core antibody is enough: the advice for antiviral cover is strong, whatever the surface antigen shows, because the virus can wake up and destroy the liver. For other biologics with a negative antigen, close monitoring is enough.', ['acr21', 'rtx']),
  Q('ra-next-drugs', 7, 'A man cannot take methotrexate because of liver scarring. Which biologic has the best evidence when used alone?', ['Adalimumab', 'Tocilizumab', 'Two biologics together', 'Infliximab at double dose'], 1, 'Without methotrexate, tocilizumab lowered DAS28 by 3.3 points and adalimumab by 1.8. TNF blockers lose ground without methotrexate. Two biologics together add infections, not benefit. His liver tests must still be under the limit for starting.', ['adacta', 'tcz']),
];
const nxCards = C('ra-next-drugs', [
  ['ACR50', 'Tender and swollen joints and most of five other measures improved by at least 50%.'],
  ['Targets: adalimumab, tocilizumab, abatacept, rituximab, upadacitinib', 'TNF; IL-6 receptor; the T cell second signal; CD20 on B cells; JAK enzymes.'],
  ['US label rule for a JAK inhibitor in rheumatoid arthritis', 'Only after one or more TNF blockers failed or were not tolerated.'],
  ['Five boxed warnings of JAK inhibitors', 'Serious infection, death, cancer, heart attack and stroke, clots.'],
  ['Biologic class to avoid in heart failure class III or IV', 'TNF blockers.'],
  ['Which biologic class makes CRP useless?', 'IL-6 blockers.'],
  ['Rituximab: dose and earliest repeat', '1,000 mg twice, 2 weeks apart. Never again before 16 weeks.'],
  ['TNF blocker stopped in remission: flare within a year', '51 of 100, against 18 who kept it (POET).'],
  ['Difficult-to-treat rheumatoid arthritis', '2 or more biologic or targeted drugs of different action failed, still active, and seen as a problem.'],
  ['Biosimilar', 'A close copy of a biologic, tested against the original.'],
]);
const nxCases: CaseFile[] = [
  K('ra-next-drugs', 1, 'Two needles and a pill', 'Rheumatology clinic, Riviera Beach. Denise, 58, a hotel housekeeper, smoked until last year.', [
    step('Injected methotrexate 25 mg for 5 months. What comes next?', [['CDAI', '24', 'high'], ['Swollen joints', '7', 'high'], ['Heart', 'normal echo last year'], ['Insurance', 'covers biosimilars']], [
      ['+Add a TNF blocker and keep methotrexate', 'Right. The combination works better, and the biosimilar is affordable.'],
      ['-Upadacitinib today, since she prefers a pill', 'The label asks for a failed TNF blocker, and she smoked for decades.'],
      ['-Replace methotrexate by prednisone', 'A step back.'],
      ['-Wait 6 more months on the same dose and count again', 'The trial of methotrexate was full.'],
    ]),
    step('Which results must you see before the first injection?', [['Interferon test for tuberculosis', 'positive', 'high'], ['Chest film', 'clear'], ['Hepatitis B antigen and core antibody', 'negative']], [
      ['-None: she feels well', 'Silent tuberculosis can wake up on a TNF blocker.'],
      ['-A new CDAI only, since the choice of drug rests on her joint count', 'Activity is known.'],
      ['+The tuberculosis test: treat it first', 'Right. Agree on the timing with whoever treats it ([[before-you-suppress]]).'],
      ['-A bone marrow test', 'Not needed.'],
    ]),
    step('Six months on adalimumab. It worked, then faded.', [['CDAI', 'month 3: 9; month 6: 22', 'high'], ['Missed doses', 'none'], ['New swelling', 'both wrists, 4 MCP', 'high']], [
      ['-Add abatacept to adalimumab', 'Two biologics add infection and little else.'],
      ['-Same drug, but only every other month', 'Less of what is failing.'],
      ['+A biologic with another target', 'Right. It is what the US guideline prefers after a failure.'],
      ['-Call it fibromyalgia', 'Six new swollen joints say no.'],
    ]),
    step('She chooses weekly abatacept over a JAK inhibitor. Which fact helped most?', [['Age', '58'], ['Smoking', '35 pack-years', 'high'], ['Lungs', 'cough, normal function']], [
      ['-Pills are always stronger', 'Differences are small and vary with the trial.'],
      ['+Smokers fared worse on tofacitinib than on a TNF blocker', 'Right. The gap was seen from age 65 or with any smoking.'],
      ['-Abatacept is free of infection risk', 'No such drug here.'],
      ['-JAK inhibitors are banned by law for everyone above 50', 'They are not.'],
    ]),
    step('Two years later she is in remission and wants to stop abatacept.', [['CDAI', '2 for 14 months']], [
      ['-Stop everything', 'Too fast.'],
      ['+Offer a slower rhythm with a plan: who to call, and a restart within days of a flare', 'Right. Most regain control after an early restart.'],
      ['-Refuse to discuss it', 'She may stop alone.'],
      ['-Swap it for a daily steroid', 'Worse trade.'],
    ]),
  ], 'Fix methotrexate, test for silent infection, pick the class by the person, change the target after failure, and go down slowly.', ['acr21', 'hilo', 'upa', 'aba', 'poet']),
  K('ra-next-drugs', 2, 'Jonah weighs 32 kilograms', 'Pediatric rheumatology telehealth, Fort Pierce. Jonah, 10, polyarticular juvenile arthritis.', [
    step('Methotrexate by injection for 5 months, 6 joints still swollen. What next?', [['Weight', '32 kg'], ['Tuberculosis and hepatitis B tests', 'negative'], ['Eye check', 'clear']], [
      ['-Double the methotrexate', 'He is at the usual top for his size.'],
      ['-Prednisone until summer', 'It stunts growth.'],
      ['+Add a biologic', 'Right. The ladder for children: [[jia-treatment]].'],
      ['-Wait for puberty', 'Untreated joints grow crooked.'],
    ]),
    step('His family fears weekly visits. They choose abatacept at home. Which weekly dose fits 32 kg?', [], [
      ['-50 mg', 'That is for 10 to under 25 kg.'],
      ['+87.5 mg', 'Right: 25 to under 50 kg.'],
      ['-125 mg', 'From 50 kg.'],
      ['-10 mg per kg every week', 'That is the infusion dose, given every 4 weeks after the first month.'],
    ]),
    step('His measles booster is missing. When does it go in?', [], [
      ['-A week after the first dose', 'Live vaccine on a biologic: too late.'],
      ['-Never', 'It protects him, and there is a window.'],
      ['+Settle it with rheumatology before the first dose', 'Right. Live vaccines are planned before the biologic; details in [[before-you-suppress]].'],
      ['-Same day, other arm', 'Same problem.'],
    ]),
    step('Fourteen months later he plays soccer. He has grown to 50 kg.', [['Swollen joints', '0'], ['Weight', '50 kg']], [
      ['-Keep 87.5 mg: never change a winning team', 'Children outgrow doses.'],
      ['+Go to 125 mg and keep the eye checks', 'Right: the next step starts at 50 kg.'],
      ['-Stop today', 'Too early for a sudden stop.'],
      ['-Return to pills only', 'He needed the biologic.'],
    ]),
  ], 'In children the dose follows the scale. Check weight, vaccines and eyes at every visit.', ['aba', 'acr21']),
];

/* ═════════════ 3. ra-beyond-joints ═════════════ */
const by: Topic = {
  id: 'ra-beyond-joints', name: 'Lungs, heart, eyes, blood and nodules', short: 'Beyond joints', pillar: 'ra', hue: 262, icon: 'Wind',
  oneLiner: 'Four of ten people with this disease get it outside the joints; lungs, vessels and the painful red eye are where minutes and months count.',
  bigIdeas: [
    'The same inflammation reaches lung, heart, eye, nerve, blood and mood. Ask one question about each at every yearly visit.',
    'Smoking is the lever: it triples the risk of severe disease outside the joints.',
    'Lung scarring starts silent. Screen people with risk factors by CT and lung function, never by chest film.',
    'A deep, boring eye pain that wakes the patient is scleritis until an eye doctor says otherwise: same day.',
    'Half again the heart risk: count it, treat it, and get the joints quiet.',
  ],
  tools: ['body-tour', 'ild-finder', 'red-eye-ra', 'heart-factor'],
  facts: [
    F('The words', '- Interstitial lung disease (ILD): inflammation and scar in the walls between the air sacs.\n- UIP: scar at the edges and bases with honeycomb holes. NSIP: even haze and fine lines, often sparing the very edge.\n- HRCT: thin-slice CT of the lung. FVC: the air you can blow out. DLCO: how well gas crosses.\n- Scleritis: inflamed white coat of the eye. Episcleritis: only the thin layer on top.\n- Rheumatoid vasculitis: inflamed small and medium vessels in long disease.\n- Felty syndrome: the arthritis + large spleen + low neutrophils.\n- Caplan syndrome: many lung nodules in someone with dust lung, as in coal miners.', ['uip', 'exrev2', 'scler', 'lgl']),
    F('How often', 'In 609 people from Minnesota followed for a median of 12 years, 41 of 100 had disease outside the joints and 13 of 100 had a severe form. Smoking at diagnosis raised the risk of severe disease 2.9 times, early disability 2.5 times. High antibodies add to it, less than smoke does.', ['exra']),
    F('Lung scarring: the numbers', 'Over a lifetime 7.7 of 100 people with the disease get ILD, against 0.9 of 100 without. Once it shows, the risk of death is 2.9 times that of others with arthritis; median survival was 2.6 years in a cohort diagnosed before 1995. Silent disease is commoner: CT found it in 17 to 19 of 100 without symptoms. In a Finnish series 59 of 100 had UIP and 14 NSIP.', ['ildlife', 'ildscore', 'uip']),
    F('Whom to screen, and with what', '- Risk: older at onset, male, smoking, high RF or anti-CCP, active disease, higher body mass index. A common variant of the MUC5B gene triples the risk.\n- US: lung function (spirometry, volumes, DLCO) and HRCT in people at risk. Never chest film, walk test or bronchoscopy as the screen.\n- Europe: HRCT; lung function must not replace it (strong).\n- Repeat lung function yearly in those at greater risk.\nAny new cough, breathlessness or fine crackles at the bases is not screening: test now.', ['ildscreen', 'ers', 'muc'], { varies: true, updated: 'Updated 2025' }),
    F('Treating the lung', '- First: mycophenolate, azathioprine, rituximab or cyclophosphamide, with or without a steroid course.\n- Still worse: nintedanib, pirfenidone or tocilizumab join the list for this disease.\n- Nintedanib cut the yearly FVC loss from 188 to 81 mL in progressive scarring of many causes; two thirds had diarrhea.\n- Pirfenidone: loss 66 vs 146 mL a year in a trial that ended early; the main outcome did not differ.\nFollow lung function every 3 to 12 months in year 1. Details: Pulmonologic Master.', ['ildtx', 'inbuild', 'trail', 'ildscreen']),
    F('Methotrexate and the lung', 'Two separate questions.\n- As a treatment for scarred lung: advised against.\n- For the joints of someone with mild, stable lung disease: still preferred, after a talk about the risk.\nThe acute allergic lung reaction is rare and usually comes early: dry cough, fever and breathlessness over days. Stop the drug and send the patient in. See [[methotrexate]].', ['ildtx', 'acr21'], { varies: true }),
    F('Pleura and lung nodules', 'Pleural changes are found in half of autopsies, but only 3 to 5 of 100 have pain or an effusion they notice. The fluid is an exudate with very low glucose. That also fits an empyema, so culture it. Lung nodules are mostly silent; in a smoker treat a new one as cancer until shown otherwise.', ['exrev', 'exrev2']),
    F('Skin nodules', 'Firm, painless lumps over the elbow, forearm and other pressure points, in up to 30 of 100, nearly always with positive RF. Look at the elbow in every new patient. Small new nodules on the fingers can appear on methotrexate while the joints improve. With nodules, methotrexate stays the first choice; if they keep growing, the guideline suggests another drug.', ['exrev', 'acr21']),
    F('The red eye', '- Dry eye: at least 10 of 100. Sandy, both sides.\n- Episcleritis: bright red, mild, moves over the white, pales with 10% phenylephrine, gone in 2 to 3 weeks.\n- Scleritis: violet, boring pain, worse with eye movement, wakes at night; deep vessels stay full after the drops. Same day to an eye doctor. Up to half have a body-wide disease.\n- Scleromalacia: the white thins to blue without pain. Same urgency.\nTreatment runs from NSAID to steroid by mouth, methotrexate, TNF antibodies.\nChildren are different: a silent white eye can be inflamed, [[jia-uveitis]].', ['scler', 'episc', 'exrev']),
    F('Vasculitis and nerves', 'Now rare, a median of 11 years into the disease, often when the joints look burnt out. Skin in 65 of 100 (purple spots, deep ankle ulcers, dark dots at the nail fold), nerve in 35. A sudden foot or wrist drop is mononeuritis: hospital. In one series 26 of 100 had died within 5 years. Treated with high steroid doses and rituximab or cyclophosphamide. Tingling in the thumb side of the hand is far more often a trapped median nerve.', ['rv', 'exrev2']),
    F('Heart', '- Heart attack and stroke: Europe multiplies a general risk score by 1.5 when the score does not count the disease. Check every 5 years, lipids while the joints are quiet: active disease lowers cholesterol and fakes a good result.\n- The factor is expert opinion; in 7 countries it did not improve prediction.\n- US bands for the 10-year risk since 2026: borderline from 3%, intermediate from 5%, high from 10%. The guideline names rheumatoid arthritis as a risk enhancer: it tips a borderline case toward a statin.\n- Methotrexate users have about 20% fewer events in cohort studies.\n- Pericarditis: an effusion on echo in 30 to 50 of 100, pain in fewer than 10.', ['cveular', 'cvrev', 'cvtest', 'lipid', 'exrev2'], { varies: true, updated: 'Updated 2026' }),
    F('Blood', '- Anemia of inflammation is the commonest finding outside the joints. Iron loss from NSAIDs hides beside it: check ferritin with CRP.\n- High platelets follow activity.\n- Felty: neutrophils low, spleen large, infections. Its twin is large granular lymphocyte leukemia: a slow growth of T cells; about 20 of 100 with it have rheumatoid arthritis, and both share STAT3 mutations. Ask for a smear, flow cytometry and T cell gene testing.\n- Lymphoma: risk 60 times higher in the tenth with the most lifetime inflammation, little in the lower seven tenths. The older drugs did not raise it.', ['exrev2', 'lgl', 'stat', 'lymph']),
    F('Mood, infection, bone, amyloid', '- Depression: 17 of 100 by interview, 39 of 100 by the PHQ-9. Ask, and ask directly about thoughts of suicide. In the US call or text 988; same-day help if there is a plan.\n- Infection needing hospital: 1.8 times as often ([[before-you-suppress]]).\n- Bone thins from inflammation, steroids and rest ([[steroid-bones]]).\n- Amyloid: protein in the urine after years of high CRP. Now rare.', ['mood', 'infect', 'exrev2']),
  ],
  traps: [
    'A normal chest film "excludes" lung scarring. It does not.',
    'Drops for conjunctivitis in a patient whose eye pain wakes her at 3 a.m.',
    'Blaming breathlessness on being unfit because the joints are bad.',
    'Reading a low LDL during a flare as low heart risk.',
    'A new foot drop sent for a brace instead of to hospital.',
    'Blaming methotrexate for low neutrophils without a look at the spleen and the smear.',
  ],
};
const byQ: Question[] = [
  Q('ra-beyond-joints', 1, 'A 63-year-old man, onset at 60, past smoker, high anti-CCP, CDAI 24. No cough. How do you screen his lungs?', ['Chest film every year', 'Six-minute walk', 'Ask again when he coughs', 'HRCT and lung function with DLCO', 'Bronchoscopy'], 3, 'He holds nearly every risk factor, and silent disease is found in about 1 of 6. Both guidelines rely on HRCT, the US adds lung function. A chest film misses early scarring, the walk test and bronchoscopy are advised against as screens, and waiting for cough means waiting for scar.', ['ildscreen', 'ers', 'ildscore']),
  Q('ra-beyond-joints', 2, 'A 55-year-old woman with long rheumatoid arthritis has a deep red, violet-tinged right eye. The pain bores into her jaw and wakes her. After phenylephrine drops the redness stays. What now?', ['Eye doctor today', 'Antibiotic drops, review in a week', 'Artificial tears', 'Steroid drops from the drawer at home'], 0, 'This is scleritis: deep vessels do not blanch, and the pain is severe. It can thin or open the eye. Antibiotic drops treat a disease she does not have, tears are for dry eye, and steroid drops without an examination can melt an infected cornea.', ['scler', 'episc']),
  Q('ra-beyond-joints', 3, 'On HRCT you see scar along the lower outer edges of both lungs with stacked small holes. Which pattern is it, and how common was it in the Finnish series?', ['NSIP, about 14 of 100', 'Organizing pneumonia, about 12 of 100', 'UIP, about 59 of 100', 'Emphysema, about 59 of 100'], 2, 'Scar at the bases and edges with honeycombing is UIP, 59 of 100 in that series. NSIP is an even haze that often spares the very edge. In emphysema the holes have no walls and sit mostly at the top.', ['uip']),
  Q('ra-beyond-joints', 4, 'A general score gives a woman with rheumatoid arthritis a 10-year heart risk of 8%. The score does not include her disease. What does the European advice make of it?', ['8%', '9.5%', '16%', '12%'], 3, 'Multiply by 1.5: 8 times 1.5 is 12%. Adding 1.5 gives the wrong 9.5, and doubling overshoots. Tell her also that the factor is expert opinion and did not improve prediction when tested.', ['cveular', 'cvrev', 'cvtest']),
  Q('ra-beyond-joints', 5, 'A 66-year-old with 20 years of RF-positive disease has neutrophils of 700, a spleen 4 cm below the ribs and three skin infections this year. Flow cytometry is negative for a T cell clone. What is it?', ['Methotrexate dose too low', 'Felty syndrome', 'Caplan syndrome', 'Iron deficiency'], 1, 'The arthritis, a large spleen and low neutrophils define Felty syndrome. The clone test matters because large granular lymphocyte leukemia looks the same. Caplan syndrome is lung nodules with dust lung. Iron lack does not lower neutrophils like this.', ['lgl', 'stat']),
  Q('ra-beyond-joints', 6, 'A man with quiet, deformed joints wakes unable to lift his left foot. He has purple spots on the shins and a new ankle ulcer. What is the right step?', ['Foot brace and physical therapy in 4 weeks', 'Admit for suspected vasculitis', 'Scan of the lumbar disk next month', 'Raise his folic acid'], 1, 'Sudden nerve loss with purpura and ulcers in long disease is rheumatoid vasculitis: nerves were hit in 35 of 100 in one series, and 26 of 100 were dead by 5 years. Quiet joints do not speak against it. A disk does not cause purpura.', ['rv']),
  Q('ra-beyond-joints', 7, 'A pleural effusion in a 60-year-old with active disease shows glucose 14 mg/dL and high protein. What must happen before you call it rheumatoid?', ['Nothing: low glucose proves it', 'A trial of prednisone', 'Culture and cell count to exclude infection', 'Repeat in 6 months'], 2, 'Rheumatoid effusions have very low glucose, but so does an empyema, and these patients get more infections. Steroid before the culture could spread it. Time alone would let an abscess form.', ['exrev2', 'infect']),
];
const byCards = C('ra-beyond-joints', [
  ['Lifetime risk of lung scarring in rheumatoid arthritis', '7.7 of 100 (0.9 of 100 without the disease).'],
  ['UIP on CT', 'Scar at the bases and edges with honeycomb holes. The commonest pattern in this disease.'],
  ['NSIP on CT', 'Even haze and fine lines on both sides, often sparing the very edge.'],
  ['Test never used to screen for lung scarring', 'The chest film.'],
  ['Scleritis in one line', 'Violet eye, boring pain that wakes, does not blanch. Eye doctor today.'],
  ['Phenylephrine test', 'Drops at 10% pale the episcleral vessels. Deep scleral vessels stay full.'],
  ['Felty syndrome', 'Rheumatoid arthritis + large spleen + low neutrophils.'],
  ['The 1.5 rule', 'Multiply a general heart risk score by 1.5 if it does not count rheumatoid arthritis (European advice).'],
  ['Caplan syndrome', 'Many lung nodules in someone with rheumatoid arthritis and dust lung.'],
  ['Sudden foot drop in long disease', 'Vasculitis of a nerve until shown otherwise: hospital.'],
]);
const byCases: CaseFile[] = [
  K('ra-beyond-joints', 1, 'The roofer who stopped climbing', 'Family medicine, Okeechobee. Walter, 64, seropositive disease for 3 years, smoked 30 pack-years.', [
    step('"I am just out of shape." His joints are fair. What do you do in the room?', [['Oxygen at rest', '96%'], ['Oxygen after one flight', '89%', 'low'], ['Lung bases', 'fine crackles on both sides', 'high'], ['CDAI', '9']], [
      ['-Agree, and advise walking', 'Crackles and a drop in oxygen are not lack of training.'],
      ['+Order HRCT and full lung function this week', 'Right. He has symptoms, so this is diagnosis, not screening.'],
      ['-A chest film first; if that is clear, his lungs are fine and he can train', 'A film misses much of it.'],
      ['-Antibiotics first', 'No fever, three months of symptoms.'],
    ]),
    step('What does the slice show?', [['HRCT', 'edge and base scar with honeycomb holes', 'high'], ['FVC', '71% of predicted', 'low'], ['DLCO', '48% of predicted', 'low']], [
      ['-NSIP', 'That would be an even haze without honeycombing.'],
      ['-Emphysema alone', 'Holes without walls, mostly at the top.'],
      ['+UIP', 'Right. The commonest pattern here and the one most tied to the MUC5B gene.'],
      ['-Heart failure', 'It gives fluid and thick lines, not honeycombs.'],
    ]),
    step('He takes adalimumab and methotrexate. Which plan do you bring to the lung clinic?', [['Infection tests', 'negative']], [
      ['+One plan with the lung doctors', 'Right: drugs that serve both, such as rituximab or mycophenolate. TNF blockers and methotrexate are advised against as lung treatment; whether they stay for the joints is decided there.'],
      ['-Stop all drugs today', 'The joints would flare, and active disease is itself a lung risk.'],
      ['-Leflunomide', 'Advised against with this lung.'],
      ['-Prednisone 60 mg for a year', 'Harm without a plan.'],
    ]),
    step('A year on rituximab. The lung keeps shrinking.', [['FVC', '71%, now 62%', 'low'], ['Joints', 'CDAI 4'], ['Smoking', 'stopped 8 months ago']], [
      ['-Accept it', 'There are drugs that slow the loss.'],
      ['+Offer nintedanib or pirfenidone', 'Right. Nintedanib halved the yearly loss in progressive scarring. Warn about diarrhea.'],
      ['-Return to adalimumab', 'It does not treat scar.'],
      ['-More methotrexate, by injection this time', 'Advised against for the lung.'],
    ]),
    step('What else goes on the plan?', [['PHQ-9', '14', 'high']], [
      ['-Nothing: lungs first', 'He told you more than you asked.'],
      ['+Ask about mood and suicide directly, lung rehabilitation, vaccines, oxygen on exertion', 'Right. Depression is common here and treatable.'],
      ['-A second chest film', 'No use.'],
      ['-No exercise from now on', 'Rehabilitation helps.'],
    ]),
  ], 'Crackles plus breathlessness in rheumatoid arthritis means HRCT and lung function now, and a plan made by two clinics.', ['ildscreen', 'ildtx', 'uip', 'muc', 'inbuild', 'mood']),
  K('ra-beyond-joints', 2, 'The eye that woke her', 'Emergency department, Jupiter, 5 a.m. Rosa, 57, a cook with 14 years of seropositive disease.', [
    step('Left eye red for 4 days, pain into the temple. Drops from urgent care did nothing. Which finding matters most?', [['Vision', '20/30 left, 20/20 right', 'low'], ['Color', 'violet, the whole white', 'high'], ['Discharge', 'none']], [
      ['-Redness of the whole white of the eye', 'Nearly every eye disease is red.'],
      ['-The length of 4 days', 'Not specific.'],
      ['+Deep pain and a violet tint', 'Right. That is the picture of scleritis.'],
      ['-Clean lashes', 'Speaks against blepharitis, no more.'],
    ]),
    step('You have phenylephrine drops. What would support scleritis?', [], [
      ['-All redness fades', 'That is episcleritis.'],
      ['+The deep, crossing vessels stay full', 'Right. The drops close only the upper vessels.'],
      ['-The pupil stays small for an hour', 'It widens in both.'],
      ['-The pain stops at once', 'It does not test pain.'],
    ]),
    step('The eye doctor confirms scleritis without thinning. Kidneys are normal, no ulcer history. What starts the ladder?', [], [
      ['+NSAID or steroid by mouth, by severity', 'Right. Drops alone are not enough.'],
      ['-Artificial tears every hour and a warm compress', 'For dryness.'],
      ['-Antibiotic drops', 'No infection seen.'],
      ['-Surgery today', 'Only for a thinning or open eye.'],
    ]),
    step('Her joints: CDAI 26 on hydroxychloroquine alone. What does the eye tell you?', [['CRP', '44 mg/L', 'high'], ['Fingers', 'dark dots at two nail folds', 'high']], [
      ['-The eye is a separate problem', 'It is the same disease.'],
      ['-Raise hydroxychloroquine above 5 mg/kg to cover both the eye and the joints', 'That harms the retina.'],
      ['+The whole disease is undertreated', 'Right. Look for vasculitis and step up now. Check nerves, urine and skin, and start methotrexate and more with rheumatology.'],
      ['-Nail dots are kitchen burns', 'Perhaps, but not beside scleritis.'],
    ]),
    step('Six months later: quiet eye and joints on methotrexate and a TNF antibody. What do you tell her?', [], [
      ['-You are cured', 'It can return.'],
      ['-Keep a steroid drop at home and use it whenever the eye turns red', 'Never without an examination.'],
      ['+Deep pain again: eye clinic that day', 'Right. One sentence she can use.'],
      ['-Come back in 2 years', 'Too long.'],
    ]),
  ], 'Pain decides. A painful violet eye is a same-day referral and a sign that the whole disease needs more treatment.', ['scler', 'episc', 'rv', 'hcq']),
];

const notConfirmed: string[] = [
  'The EULAR 2025 update was read as an abstract, a press release and its evidence review; the wording of its nine recommendations, including steroid dose and length, was not open.',
  'Most drug trials here (ORAL Surveillance, ORAL Strategy, RA-BEAM, SELECT-COMPARE, SELECT-CHOICE, ADACTA, REFLEX, RACAT, TEAR, O\'Dell, NORD-STAR, CareRA, GLORIA, SEMIRA, POET, PRIZE, ARCTIC REWIND, INBUILD, TRAIL1) were read as abstracts; response tables come from FDA labels.',
  'The 1.5 heart factor and its timing were read in a review that quotes the European paper, not in the paper itself.',
  'The rarity and early timing of the methotrexate lung reaction, finger nodules on methotrexate, and the rarity of amyloid today are common teaching and were not checked in a primary source here.',
  'The 2026 US lipid guideline was read through a university summary, not in full.',
  'That QRISK3 counts rheumatoid arthritis, and the signs of anterior uveitis in the red eye tool, are common teaching and were not checked in a primary source here.',
  'The first weeks in which each biologic or JAK inhibitor starts to work are drawn as a rough guide from the first trial visits, not measured onset times.',
  'Low glucose in infected pleural fluid and the blood test path for a T cell clone were not checked in a primary source for this chapter.',
  'No US approval of a new biologic for rheumatoid arthritis in 2026 was found (olokizumab and peresolimab were searched); neither is taught here.',
  'The courses drawn in the simulators are teaching models scaled to trial averages.',
];

export const DOMAIN: Domain = {
  sources,
  topics: [tx, nx, by],
  questions: [...txQ, ...nxQ, ...byQ],
  flashcards: [...txCards, ...nxCards, ...byCards],
  cases: [...txCases, ...nxCases, ...byCases],
  notConfirmed,
};
