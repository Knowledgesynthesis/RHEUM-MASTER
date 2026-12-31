import type { CaseFile, CaseStep, Domain, Fact, Flashcard, Question, Source, Topic } from '../types';

// Crystals: gout (the attack, then the lifelong urate work), calcium pyrophosphate disease, and the rarer crystals.
const S = (id: string, label: string, year: number, url: string, note?: string): Source => ({ id: `cr-${id}`, label, year, url, ...(note ? { note } : {}) });
const F = (title: string, body: string, src: string[], extra: Pick<Fact, 'varies' | 'updated'> = {}): Fact => ({ title, body, src: src.map((s) => `cr-${s}`), ...extra });
const Q = (topic: string, n: number, stem: string, choices: string[], answer: number, why: string, src: string[]): Question => ({ id: `${topic}-${n}`, topic, stem, choices, answer, why, src: src.map((s) => `cr-${s}`) });
const C = (topic: string, cards: [string, string][]): Flashcard[] => cards.map(([front, back], i) => ({ id: `fc-${topic}-${i + 1}`, topic, front, back }));
type D = [string, string, ('high' | 'low')?];
/** A case step. The first letter of a choice marks it: "+" correct, "-" not. */
const step = (prompt: string, rows: D[], choices: [string, string][]): CaseStep => ({
  prompt, ...(rows.length ? { data: rows.map(([label, value, flag]) => ({ label, value, ...(flag ? { flag } : {}) })) } : {}),
  choices: choices.map(([t, feedback]) => ({ text: t.slice(1), feedback, ...(t[0] === '+' ? { correct: true } : {}) })),
});
const K = (topic: string, n: number, title: string, setting: string, steps: CaseStep[], takeaway: string, src: string[]): CaseFile => ({ id: `case-${topic}-${n}`, topic, title, setting, steps, takeaway, src: src.map((s) => `cr-${s}`) });

const sources: Source[] = [
  S('acr', 'FitzGerald JD and others. 2020 American College of Rheumatology guideline for the management of gout. Arthritis Care Res 2020', 2020, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10563586/'),
  S('eular', 'Richette P and others. 2016 updated EULAR evidence-based recommendations for the management of gout. Ann Rheum Dis 2017', 2017, 'https://doi.org/10.1136/annrheumdis-2016-209707', 'abstract only'),
  S('nice', 'NICE guideline NG219. Gout: diagnosis and management', 2022, 'https://nice.org.uk/guidance/NG219/chapter/recommendations'),
  S('crit', 'Neogi T and others. 2015 gout classification criteria (ACR and EULAR). Ann Rheum Dis 2015', 2015, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4602275'),
  S('rule', 'Clinical diagnosis of gout without joint aspirate (scoring rule and its validation). Am Fam Physician 2016', 2016, 'https://www.aafp.org/pubs/afp/issues/2016/0915/p505.html'),
  S('merck', 'Merck Manual, professional version. Gout', 2026, 'https://www.merckmanuals.com/professional/musculoskeletal-and-connective-tissue-disorders/crystal-induced-arthritides/gout', 'reference text'),
  S('colch', 'Colchicine tablets label. DailyMed', 2026, 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=5a0b4246-e7dd-29e5-e063-6294a90a2871'),
  S('agree', 'Terkeltaub RA and others. High versus low dosing of oral colchicine for early acute gout flare (AGREE). Arthritis Rheum 2010', 2010, 'https://doi.org/10.1002/art.27327', 'abstract; numbers also in the drug label'),
  S('pred', 'Janssens HJ and others. Oral prednisolone or naproxen for gout arthritis: double-blind equivalence trial. Lancet 2008', 2008, 'https://doi.org/10.1016/S0140-6736(08)60799-0', 'abstract only'),
  S('night', 'Choi HK and others. Nocturnal risk of gout attacks. Arthritis Rheumatol 2015', 2015, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4360969', 'abstract read'),
  S('drink', 'Neogi T and others. Alcohol quantity and type on risk of recurrent gout attacks. Am J Med 2014', 2014, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3991555', 'abstract read'),
  S('septic', 'Papanicolas LE and others. Concomitant septic arthritis in crystal monoarthritis. J Rheumatol 2012', 2012, 'https://doi.org/10.3899/jrheum.110368', 'abstract only'),
  S('jama', 'Margaretten ME and others. Does this adult patient have septic arthritis? JAMA 2007', 2007, 'https://doi.org/10.1001/jama.297.13.1478', 'abstract only'),
  S('taylor', 'Taylor TH and others. Initiation of allopurinol at first medical contact for acute attacks of gout. Am J Med 2012', 2012, 'https://doi.org/10.1016/j.amjmed.2012.05.025', 'abstract only'),
  S('ilaris', 'Ilaris (canakinumab) prescribing information', 2024, 'https://prod1.novartis.com/us-en/sites/novartis_us/files/ilaris.pdf'),
  S('mace', 'Cipolletta E and others. Association between gout flare and subsequent cardiovascular events. JAMA 2022', 2022, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9346550', 'abstract read'),
  S('nlrp', 'NLRP3 inflammasome and urate crystals: review of how gout inflames (PMC10324924)', 2023, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10324924'),
  S('urate', 'Hyperuricemia and urate transport: physiology review (PMC5990632)', 2018, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5990632'),
  S('incid', 'Dalbeth N and others. Relationship between serum urate concentration and clinically evident incident gout. Ann Rheum Dis 2018', 2018, 'https://doi.org/10.1136/annrheumdis-2017-212288', 'abstract only'),
  S('nhanes', 'Chen-Xu M and others. Contemporary prevalence of gout and hyperuricemia in the United States. Arthritis Rheumatol 2019', 2019, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6536335', 'abstract read'),
  S('allo', 'Allopurinol tablets label, FDA, 2024', 2024, 'https://www.accessdata.fda.gov/drugsatfda_docs/label/2024/018832s056s058s061%2C018877s063s065s068lbl.pdf'),
  S('start', 'Stamp LK and others. Starting dose is a risk factor for allopurinol hypersensitivity syndrome. Arthritis Rheum 2012', 2012, 'https://doi.org/10.1002/art.34488', 'abstract only'),
  S('climb', 'Stamp LK and others. Randomised trial of allopurinol dose escalation to target. Ann Rheum Dis 2017', 2017, 'https://doi.org/10.1136/annrheumdis-2016-210872', 'abstract only'),
  S('stop', "O'Dell JR and others. Comparative effectiveness of allopurinol and febuxostat in gout management (STOP Gout). NEJM Evid 2022", 2022, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9012032', 'abstract read'),
  S('febux', 'Uloric (febuxostat) label, FDA, 2023', 2023, 'https://www.accessdata.fda.gov/drugsatfda_docs/label/2023/021856s015lbl.pdf'),
  S('cares', 'White WB and others. Cardiovascular safety of febuxostat or allopurinol in patients with gout (CARES). N Engl J Med 2018', 2018, 'https://doi.org/10.1056/NEJMoa1710895', 'abstract only'),
  S('fast', 'Mackenzie IS and others. Long-term cardiovascular safety of febuxostat compared with allopurinol (FAST). Lancet 2020', 2020, 'https://doi.org/10.1016/S0140-6736(20)32234-0', 'abstract only'),
  S('heart', 'Mackenzie IS and others. Allopurinol versus usual care in UK patients with ischaemic heart disease (ALL-HEART). Lancet 2022', 2022, 'https://doi.org/10.1016/S0140-6736(22)01657-9', 'abstract only'),
  S('nurse', 'Doherty M and others. Nurse-led care versus usual care for gout: randomised trial. Lancet 2018', 2018, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6196879', 'abstract read'),
  S('cover', 'Stamp LK and others. Is colchicine prophylaxis required with start-low go-slow allopurinol? Randomised trial. Ann Rheum Dis 2023', 2023, 'https://doi.org/10.1136/ard-2023-224731', 'abstract only'),
  S('b58us', 'Jutkowitz E and others. Cost-effectiveness of HLA-B*5801 screening in the United States. Semin Arthritis Rheum 2017', 2017, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5403555', 'abstract read'),
  S('b58tw', 'Ko TM and others. HLA-B*58:01 genotyping to prevent allopurinol induced severe cutaneous reactions in Taiwan. BMJ 2015', 2015, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4579807', 'abstract read'),
  S('b58han', 'Hung SI and others. HLA-B*5801 as a genetic marker for severe reactions to allopurinol. PNAS 2005', 2005, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC554812', 'abstract read'),
  S('mirror', 'Botson JK and others. Pegloticase with methotrexate in uncontrolled gout (MIRROR). Arthritis Rheumatol 2023', 2023, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10107774'),
  S('krys', 'Krystexxa (pegloticase) prescribing information, revised June 2026', 2026, 'https://www.drugs.com/pro/krystexxa.html', 'label as reproduced by drugs.com'),
  S('dash', 'Juraschek SP and others. DASH diet, sodium intake and serum uric acid. Arthritis Rheumatol 2016', 2016, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5363397', 'abstract read'),
  S('dash2', 'Juraschek SP and others. DASH foods at home and serum uric acid in African Americans with hypertension. Arthritis Care Res 2018', 2018, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6050157', 'abstract read'),
  S('diet', 'Major TJ and others. Diet wide contribution to serum urate levels: meta-analysis. BMJ 2018', 2018, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6174725', 'abstract read'),
  S('bpdrug', 'Choi HK and others. Antihypertensive drugs and risk of incident gout. BMJ 2012', 2012, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3257215', 'abstract read'),
  S('sglt', 'SGLT2 inhibitors versus sulfonylureas for gout prevention in type 2 diabetes. JAMA Intern Med 2024', 2024, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11019449', 'abstract read'),
  S('melt', 'Perez-Ruiz F and others. Urate-lowering therapy and velocity of size reduction of tophi. Arthritis Rheum 2002', 2002, 'https://doi.org/10.1002/art.10511', 'abstract only'),
  S('melt2', 'Tophus resolution on pegloticase, with comparison to oral drugs. Arthritis Res Ther 2018', 2018, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6311031'),
  S('proben', 'Probenecid tablets label. DailyMed', 2026, 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=69637b68-8ee2-49ac-9393-e17b01041ea7'),
  S('pozd', '2 Minute Medicine. Pozdeutinurad phase 3 results (REDUCE 2), October 2026', 2026, 'https://www.2minutemedicine.com/in-late-breaking-phase-3-results-pozdeutinurad-lowered-serum-urate-through-12-months-in-patients-with-uncontrolled-gout/', 'news report of meeting data'),
  S('cpcrit', 'Abhishek A and others. The 2023 ACR/EULAR classification criteria for calcium pyrophosphate deposition disease', 2023, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10543651'),
  S('cprev', 'Pascart T, Filippou G, Liote F and others. Calcium pyrophosphate deposition disease. Lancet Rheumatol 2024', 2024, 'https://doi.org/10.1016/S2665-9913(24)00122-X', 'read in the open copy of the University of Milan'),
  S('cpterm', 'Zhang W and others. EULAR recommendations for calcium pyrophosphate deposition. Part I: terminology and diagnosis. Ann Rheum Dis 2011', 2011, 'https://ard.bmj.com/content/70/4/563.full.pdf', 'abstract only'),
  S('cptreat', 'Zhang W and others. EULAR recommendations for calcium pyrophosphate deposition. Part II: management. Ann Rheum Dis 2011', 2011, 'https://doi.org/10.1136/ard.2010.139360', 'abstract only'),
  S('cort', 'Pascart T and others. Colchicine versus prednisone in acute calcium pyrophosphate crystal arthritis (COLCHICORT). Lancet Rheumatol 2023', 2023, 'https://doi.org/10.1016/S2665-9913(23)00165-0', 'abstract; doses from the 2024 Lancet Rheumatology review'),
  S('cpmtx', 'Finckh A and others. Methotrexate in chronic-recurrent calcium pyrophosphate deposition disease. Arthritis Res Ther 2014', 2014, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4223155', 'abstract read'),
  S('image', 'Mandl P and others. 2023 EULAR recommendations on imaging in crystal-induced arthropathies. Ann Rheum Dis 2024', 2024, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11103298/'),
  S('milw', 'Nadarajah CV, Weichert I. Milwaukee shoulder syndrome. Case Rep Rheumatol 2014', 2014, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3914332/', 'case report with review'),
  S('calcif', 'Merolla G and others. Calcific tendinitis of the rotator cuff: state of the art. J Orthop Traumatol 2016', 2016, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4805635'),
  S('bcp', 'MSD Manual, professional version. Basic calcium phosphate and calcium oxalate crystal deposition disease', 2026, 'https://www.msdmanuals.com/professional/musculoskeletal-and-connective-tissue-disorders/crystal-induced-arthritides/basic-calcium-phosphate-crystal-deposition-disease-and-calcium-oxalate-crystal-deposition-disease', 'reference text'),
  S('penn', 'University of Pennsylvania. Synovial fluid analysis workshop (Schumacher), American College of Rheumatology 2008', 2008, 'https://www.med.upenn.edu/synovium/Documents/smllsynovial_fluid_ACR_for2008workshop.pdf', 'teaching slides'),
  S('lipid', 'Dylewski J and others. Lipid microspherule arthritis: a case. CMAJ 2005', 2005, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC552883', 'case report'),
  S('flare', 'Extreme postinjection flare in response to intra-articular triamcinolone. Am J Orthop 2016', 2016, 'https://mdedge.com/content/extreme-postinjection-flare-response-intra-articular-triamcinolone-acetonide-kenalog', 'case report with review'),
  S('aza', 'Azathioprine label, FDA, 2024', 2024, 'https://www.accessdata.fda.gov/drugsatfda_docs/label/2024/017391s018lbl.pdf'),
  S('azacase', 'Feinman J and others. Pancytopenia from allopurinol with azathioprine in a heart transplant patient. Eur Heart J Case Rep 2020', 2020, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7793128', 'case report'),
  S('transp', 'Zi X and others. Risk factors and management of hyperuricemia after renal transplantation. Front Surg 2023', 2023, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9904410'),
  S('lnd', 'Torres RJ, Puig JG. Hypoxanthine-guanine phosphoribosyltransferase deficiency: Lesch-Nyhan syndrome. Orphanet J Rare Dis 2007', 2007, 'https://link.springer.com/doi/10.1186/1750-1172-2-48'),
  S('umod', 'GeneReviews. Autosomal dominant tubulointerstitial kidney disease, UMOD', 2021, 'https://ncbi.nlm.nih.gov/books/NBK1356'),
  S('gsd', 'GeneReviews. Glycogen storage disease type I', 2021, 'https://ncbi.nlm.nih.gov/books/NBK1312'),
  S('abcg2', 'Stiburkova B and others. ABCG2 variants in pediatric-onset hyperuricemia and gout. Arthritis Res Ther 2019', 2019, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6425717'),
  S('lead', 'Krishnan E and others. Low-level lead exposure and the prevalence of gout. Ann Intern Med 2012', 2012, 'https://pubmed.ncbi.nlm.nih.gov/22910934/', 'abstract only'),
];

/* ───────────── 1. gout-attack ───────────── */
const attack: Topic = {
  id: 'gout-attack', name: 'Gout: the attack', short: 'Gout attack', pillar: 'crystal', hue: 46, icon: 'Flame',
  oneLiner: 'Urate crystals break loose at night, white cells swarm, and a big toe cannot bear the sheet.',
  bigIdeas: [
    'Gout is crystals first: the attack is the immune system finding needles that took years to grow.',
    'Seeing the needles in joint fluid proves gout. A blood urate level does not, and it is normal in at least 3 of 10 attacks.',
    'Crystals never rule out infection. Hot joint plus doubt means fluid for culture as well.',
    'Colchicine, an NSAID and a steroid work about equally. The other illnesses and the other drugs pick the winner, and the first hours matter.',
    'Never stop a urate-lowering drug in an attack, and the attack is a fair time to start one.',
  ],
  tools: ['gout-night', 'polar-stage', 'flare-choice', 'gout-points'],
  facts: [
    F('The words', '- Urate: the end product of purine breakdown in people, dissolved in blood.\n- Hyperuricemia: urate above the level where it stays dissolved, about 6.8 mg/dL (404 micromol/L).\n- Gout: joint disease caused by monosodium urate crystals.\n- Flare: one attack of hot, swollen joint. Podagra: a flare at the base of the big toe (first MTP joint).\n- Intercritical gout: the quiet time between flares, with crystals still in place.\n- Tophus: a lump of packed crystals and scar in soft tissue or bone.', ['urate', 'nlrp', 'merck']),
    F('Four stages, one process', 'High urate without symptoms, then crystals lying silently in joints, then flares with quiet gaps, then lasting arthritis with tophi and bone damage. Most people stop at the first stage: of those with urate under 6 mg/dL, 1.1% had gout within 15 years; of those at 10 or more, 49%.', ['incid', 'nlrp']),
    F('How a crystal starts a fire', 'Crystals shed from cartilage are swallowed by resident macrophages. That switches on the NLRP3 inflammasome, an enzyme platform that cuts and releases interleukin-1 beta (IL-1). IL-1 opens vessels and calls in neutrophils, whose enzymes make more active IL-1. That is why anti-inflammatory drugs treat the attack and urate drugs do not.', ['nlrp']),
    F('The classic picture', '- Often starts at night: risk between midnight and 8 AM is 2.4 times that of the daytime.\n- Pain peaks within 24 hours, then settles by itself: 7 to 10 days early in the disease, up to 3 weeks later on.\n- Red, hot, so tender that touch or a step is unbearable. Fever can come with it.\n- Usually one joint: big toe base, midfoot, ankle, knee. Later flares can take several joints.', ['night', 'crit', 'merck']),
    F('What sets it off', 'Anything that shifts urate fast, up or down, or sheds crystals: a hard night (more than 2 to 4 drinks in 24 hours carries 1.5 times the risk, whether wine, beer or spirits), dehydration, surgery, acute illness, a new diuretic, and the first months of a urate-lowering drug.', ['drink', 'merck', 'acr']),
    F('Proof: needles in the fluid', 'Urate crystals are needles, strongly negatively birefringent: with the red compensator they are yellow when parallel to its slow axis and blue when across it. Crystals inside white cells mean an active attack. Fluid from any swollen joint works. The four other faces under the microscope are in [[other-crystals]], the tap itself in [[joint-fluid]].', ['merck', 'penn']),
    F('Cell counts, and the infection beside it', 'Gout fluid holds 2,000 to 100,000 white cells/mcL, mostly neutrophils, so it overlaps with infection. For infection, a count over 50,000 has a likelihood ratio of 7.7 and one over 100,000 of 28. In one hospital series 5% of joints with crystals were infected as well. Send Gram stain and culture whenever infection is possible, crystals or not. See [[hot-joint]].', ['merck', 'jama', 'septic']),
    F('Blood urate misleads in both directions', 'At least 30% of people have a normal urate during the attack, and one adult in five has a high urate with no gout at all. NICE takes 6 mg/dL or more as support for the diagnosis; if it is lower and gout still fits, repeat it at least 2 weeks after the flare has settled.', ['merck', 'nhanes', 'nice']),
    F('No tap possible: seven items', 'Male 2, earlier attack 2, onset within a day 0.5, red joint 1, big toe base 2.5, high blood pressure or heart disease 1.5, urate over 5.88 mg/dL 3.5.\n- 4 or less: gout in 3 of 66 (4.5%). Look for something else.\n- 4.5 to 7.5: 75 of 162 (46%). Get fluid or imaging.\n- 8 or more: 141 of 162 (87%).\nUltrasound (a bright line on the cartilage) or dual-energy CT can settle it. The 2015 criteria (8 points of 23) are for research, not for the bedside.', ['rule', 'image', 'crit']),
    F('Three equal first choices', '- Colchicine: 1.2 mg, then 0.6 mg one hour later, and no more in that course. With it 38 of 100 had half their pain gone at 24 hours, against 16 of 100 on placebo; the old high dose did no better (33) and gave diarrhea to 77 of 100 instead of 23.\n- NSAID at full dose: naproxen 500 mg twice daily for 5 days in the trial.\n- Prednisone or prednisolone 30 to 35 mg a day for 5 days. Prednisolone 35 mg matched naproxen, point for point.\n- One big joint: drain it and inject a steroid. Ice helps.', ['acr', 'agree', 'colch', 'pred'], { varies: true }),
    F('Who should not get which', '- NSAID: not with chronic kidney disease, heart failure, an ulcer or a blood thinner.\n- Colchicine: clarithromycin, ketoconazole, ritonavir or cyclosporine raise its level and have killed; with kidney or liver impairment that pairing is contraindicated. With normal kidneys the label cuts the dose (0.6 then 0.3 mg with clarithromycin, 0.6 mg once with cyclosporine, 1.2 mg once with diltiazem or verapamil), and no repeat within 3 days.\n- Severe kidney disease: usual flare dose, but not again within 2 weeks. Dialysis: one 0.6 mg tablet, same gap.\n- Steroid: watch glucose, infection and mood.', ['colch', 'acr', 'nice']),
    F('Nothing by mouth, or nothing has worked', 'In hospital and not eating: steroid by injection into the joint, muscle or vein. If all three classes fail or are barred, an IL-1 blocker. Canakinumab 150 mg under the skin once is approved in the US for adults (2023), with at least 12 weeks between doses. Anakinra is used off label.', ['acr', 'ilaris'], { updated: 'Label 2024' }),
    F('Children and teenagers', 'Gout before 18 is rare and means a cause until proved otherwise: kidney disease, a drug, cancer treatment, an enzyme defect or a transporter gene. Among 31 Czech patients with onset before 18 the median age was 15 and 74% had affected relatives. The colchicine label does not recommend it for gout in children. See the cause finder in [[other-crystals]].', ['abcg2', 'colch']),
    F('Before they go home', 'Keep allopurinol or febuxostat going through the flare. Starting one now is allowed by the ACR if the flare is covered (NICE prefers 2 to 4 weeks later). Leave a supply so that the next flare is treated in the first hours. Check blood pressure, glucose, lipids and kidneys: heart attacks and strokes are about twice as likely in the 60 days after a flare.', ['acr', 'nice', 'mace', 'taylor'], { varies: true }),
  ],
  traps: [
    'Ruling gout out because urate is normal today.',
    'Ruling infection out because crystals are there.',
    'Repeating colchicine every hour until diarrhea starts. That schedule is history: more harm, no more relief.',
    'Writing clarithromycin for someone on daily colchicine.',
    'Stopping allopurinol on admission because the toe is hot.',
    'Naming the light, not the compensator: yellow is parallel to the slow axis of the red plate.',
  ],
};
const attackQ: Question[] = [
  Q('gout-attack', 1, 'A 52-year-old man wakes at 3 AM with a red, swollen big toe base that cannot bear the sheet. He is afebrile, eGFR is 88, and he takes no other drugs. The pain began 5 hours ago. Which order fits the label?', ['Colchicine 0.6 mg each hour until the pain or the diarrhea stops', 'Colchicine 1.2 mg now and 0.6 mg in one hour', 'Allopurinol 300 mg now as the only treatment', 'Colchicine 0.6 mg once a day for 3 months, nothing else'], 1, 'The approved course is 1.8 mg over one hour, and in the trial it relieved pain as well as 4.8 mg did, with diarrhea in 23% instead of 77%. The hourly schedule is that old high dose. Allopurinol does nothing for the pain by itself, and one tablet a day is prevention, not treatment of an attack.', ['colch', 'agree']),
  Q('gout-attack', 2, 'Knee fluid from a 71-year-old woman with fever shows needle crystals, yellow when parallel to the slow axis, and 62,000 white cells/mcL. The Gram stain is negative. What next?', ['Discharge on prednisone, since the crystals explain the count', 'Repeat the tap in a week if the pain goes on', 'Order a serum urate level to choose between the two', 'Treat as possible infection until the culture is back'], 3, 'Gout is proved, but infection sits beside crystals in about 5% of such joints, and a count over 50,000 has a likelihood ratio of 7.7 for infection. A negative Gram stain does not clear the joint. Steroid alone at this point could feed an infection, and serum urate cannot separate the two.', ['septic', 'jama']),
  Q('gout-attack', 3, 'A 66-year-old man with type 2 diabetes, eGFR 24, heart failure and apixaban has a gouty ankle. He finished a course of colchicine 6 days ago. Which plan is safest?', ['Naproxen 500 mg twice daily with a proton pump inhibitor', 'A second course of colchicine today, same dose', 'A steroid injection into the ankle joint', 'Indomethacin for two days only, then allopurinol'], 2, 'NSAIDs are wrong on four counts: kidney, heart, anticoagulant and age. With severe kidney impairment colchicine must not be repeated within 2 weeks. A steroid is left; an injection spares the glucose most, and a short course is fine if he measures it.', ['colch', 'acr', 'nice']),
  Q('gout-attack', 4, 'On a compensated polarized slide a needle lies exactly along the slow axis and looks blue. What does that say?', ['Positive elongation, so this is not urate', 'It is urate, since urate is blue when parallel', 'It is urate seen without the red compensator', 'Nothing, because the color does not depend on direction'], 0, 'Urate is negatively birefringent: yellow along the slow axis, blue across it. Blue along the axis means positive elongation, as in calcium pyrophosphate. Without the compensator there is no yellow or blue at all, only bright on dark.', ['merck', 'penn']),
  Q('gout-attack', 5, 'A 58-year-old man on allopurinol 300 mg is admitted with a new gout flare. The team asks what to do with the allopurinol.', ['Hold it and restart 2 weeks after discharge', 'Double it today to end the flare sooner', 'Swap it for probenecid until the joint is cool', 'Continue it unchanged and treat the flare'], 3, 'Stopping shifts urate again and can prolong the trouble, so the drug stays. It does not shorten a flare either, so doubling today has no point; the dose is raised later against the urate level. Probenecid is not started in an attack.', ['acr', 'proben']),
  Q('gout-attack', 6, 'A 45-year-old man has a typical big toe attack. Serum urate today is 5.7 mg/dL (339 micromol/L). No fluid can be obtained. Best reading?', ['Gout is excluded, so look for a stress fracture', 'Gout still fits; repeat it 2 weeks after', 'He needs a 24-hour urine urate today', 'The laboratory must have made an error'], 1, 'At least 30% of people have a normal level during a flare, so one value cannot exclude gout. NICE advises repeating it at least 2 weeks after the flare. Urine urate is advised against even when a uricosuric drug is planned.', ['merck', 'nice', 'acr']),
  Q('gout-attack', 7, 'A 60-year-old kidney transplant recipient on cyclosporine, eGFR 48, asks for colchicine for a knee flare because a friend was helped by it. What is the main concern?', ['Colchicine lowers cyclosporine levels and risks rejection', 'Colchicine makes the transplant shed urate stones', 'Cyclosporine blocks the exit of colchicine', 'Colchicine does not work once an organ was transplanted'], 2, 'Cyclosporine blocks P-glycoprotein, the pump that clears colchicine; fatal toxicity is on the label, and with impaired kidneys the pair is contraindicated. A steroid, after infection is excluded, is the usual answer. The other statements are not true.', ['colch']),
];
const attackF = C('gout-attack', [
  ['Podagra', 'A gout attack at the base of the big toe (first metatarsophalangeal joint).'],
  ['Urate under the red compensator', 'Needles, negative elongation: yellow parallel to the slow axis, blue across it.'],
  ['Colchicine for a flare (label)', '1.2 mg, then 0.6 mg one hour later. Total 1.8 mg.'],
  ['Colchicine in dialysis, flare', 'One 0.6 mg dose, not again within 2 weeks.'],
  ['Oral steroid for a flare', 'Prednisone or prednisolone 30 to 35 mg a day for 5 days.'],
  ['How often is urate normal in an attack?', 'In at least 30% of people. Repeat at least 2 weeks after it settles.'],
  ['Infection beside crystals', 'About 5% of crystal-positive joints in one series. Crystals never replace the culture.'],
  ['Seven-item rule: 8 points or more', '87% had gout. At 4 or less, 4.5%.'],
  ['The signal that drives a gout attack', 'Interleukin-1 beta, released when urate crystals switch on the NLRP3 inflammasome.'],
  ['Allopurinol during a flare', 'Keep it going. The ACR also allows starting it in the flare, with cover.'],
]);
const attackK: CaseFile[] = [
  K('gout-attack', 1, 'The toe and the antibiotic', 'Marcus, 61, warehouse worker, urgent care, Tampa', [
    step('He woke at 2 AM with a burning big toe base. Third attack in 10 months. He is on day 4 of clarithromycin for a chest infection and takes hydrochlorothiazide and lisinopril.', [['Temperature', '99.0 F (37.2 C)'], ['Blood pressure', '148/90', 'high'], ['Joint', 'red, swollen, cannot bear touch'], ['eGFR', '52', 'low'], ['Urate', '6.1 mg/dL']], [
      ['+Typical gout is very likely', 'Male, earlier attacks, sudden, red, big toe base, high blood pressure, urate over 5.88: 13 of 13 points. No wound, no fever, a joint he knows.'],
      ['-Not gout, because urate is nearly normal', 'Urate is normal in at least 30% of attacks, and 6.1 even counts as support.'],
      ['-Start vancomycin at once for a septic joint', 'Possible in principle, but nothing here points to it: no fever, no skin break, and two earlier attacks that settled.'],
    ]),
    step('Now the drug. He asks for colchicine, which he has at home.', [], [
      ['-Colchicine 1.2 mg then 0.6 mg as usual', 'Clarithromycin blocks its removal. Fatal toxicity is reported, and with reduced kidney function the pair is contraindicated.'],
      ['-Ibuprofen 800 mg three times daily', 'eGFR 52, an ACE inhibitor and a thiazide: an NSAID on top is the classic way to acute kidney injury.'],
      ['+Prednisone 35 mg daily, 5 days', 'As good as an NSAID in the trial, and no clash with the antibiotic or the kidneys. Tell him to leave the home colchicine alone for now.'],
      ['-Allopurinol 300 mg today and nothing else', 'It does not relieve the attack, and 300 mg is too high a first dose.'],
    ]),
    step('Day 3: pain down from 9 to 2. What else belongs in this visit?', [['Attacks in the past year', '3', 'high'], ['Creatinine', 'stable']], [
      ['+Allopurinol 50 mg with cover; rethink the thiazide', 'Two or more flares a year is a strong reason for treatment. The low start fits eGFR 52. Losartan or a calcium channel blocker would not push urate up.'],
      ['-Tell him to cut out red meat and to come back if it recurs', 'Diet moves urate a little. He has a clear reason for treatment already.'],
      ['-Colchicine every day for life and no urate drug', 'That hides flares while crystals keep growing.'],
    ]),
    step('One year later he takes allopurinol 300 mg; urate is 5.3 mg/dL. He had two small flares in month 2 and none since. He asks if he can stop.', [['Urate', '5.3 mg/dL']], [
      ['-Yes, a year without crystals is a cure', 'The high urate returns within weeks and the crystals after it.'],
      ['+No: continue for life, check urate yearly', 'Staying below 6 keeps crystals dissolved. The drug is the reason he is well.'],
      ['-Halve the dose, since the urate is now too low', '5.3 is where it should be.'],
    ]),
  ], 'The list of other drugs picks the flare treatment, and three attacks a year is the moment to treat the urate.', ['rule', 'colch', 'pred', 'acr', 'allo', 'bpdrug']),
  K('gout-attack', 2, 'Gout at fifteen', 'Kai, 15, of Samoan and Filipino descent, pediatric clinic, Orlando', [
    step('Kai has had a hot, swollen big toe base since last night, the second time this year. He was told it was a sprain. His father has gout. BMI is at the 88th percentile.', [['Temperature', '98.8 F (37.1 C)'], ['Urate', '9.4 mg/dL (559 micromol/L)', 'high'], ['Creatinine', '0.8 mg/dL']], [
      ['-Teenagers do not get gout; treat the sprain', 'They do, rarely. A second sudden attack at the same joint with urate 9.4 is gout until proved otherwise.'],
      ['+Tap the joint for crystals and culture', 'At 15 the diagnosis should be proved: it leads to a search for a cause and years of treatment. A tiny drop is enough.'],
      ['-Start allopurinol 300 mg on suspicion', 'Prove it first, and never start at that dose.'],
    ]),
    step('The fluid shows needles, yellow along the slow axis, inside neutrophils. Culture is pending, Gram stain negative.', [['White cells', '28,000/mcL', 'high']], [
      ['+An NSAID by weight for a few days', 'His kidneys are normal and he has no ulcer. The colchicine label does not recommend it for gout in children.'],
      ['-Colchicine at the adult dose', 'The label advises against it for gout in children; there are simpler choices.'],
      ['-No treatment, since attacks end by themselves anyway', 'A week of severe pain is not harmless, and he misses school.'],
    ]),
    step('What should be looked for now?', [], [
      ['-Nothing more: his father has gout, so it runs in the family', 'Family gout this early has a name that can be found, and one of the names is kidney disease.'],
      ['-A whole-body scan for cancer', 'Not with a normal blood count and examination.'],
      ['+Blood count, kidneys, urine urate and creatinine', 'This sorts the makers (enzyme defects, fast cell turnover) from the keepers (kidney and transporter genes), and finds the kidney disease that shows itself as gout.'],
    ]),
    step('Fractional excretion of urate is 3% (expected over 5% at his age), blood count and kidneys are normal, and testing shows two copies of the ABCG2 Q141K variant. Two flares this year. Next?', [['Fractional urate excretion', '3%', 'low']], [
      ['+Long-term urate lowering, after HLA-B*58:01 testing', 'Early gout goes on for decades. In that Czech series Q141K was four to five times as common as in controls. HLA-B*58:01 is more frequent in people of Asian and Pacific Islander ancestry.'],
      ['-Diet alone until he is 18, then think about a urate-lowering drug', 'Diet explains under 1% of the spread in urate. Food advice is fine, but not as the plan, and never as blame.'],
      ['-Probenecid at once in the flare', 'Its label says to wait until the attack has settled, and it is not the first choice.'],
    ]),
  ], 'Gout in a teenager is real, needs crystal proof, and asks one more question: why so early?', ['abcg2', 'colch', 'allo', 'diet', 'lnd', 'proben']),
];

/* ───────────── 2. gout-urate ───────────── */
const life: Topic = {
  id: 'gout-urate', name: 'Gout: uric acid for life', short: 'Urate', pillar: 'crystal', hue: 34, icon: 'Target',
  oneLiner: 'Keep urate under 6 mg/dL and the crystals dissolve. Start low, climb by blood tests, stay on for life.',
  bigIdeas: [
    'Above about 6.8 mg/dL urate can crystallize; under 6 the crystals slowly go back into solution. Gout is one of the few arthritides that can be ended.',
    'Most people keep too much urate in the kidney; few make too much. The treatment is the same, so skip the urine test.',
    'Treat to a number, not to a dose: start allopurinol at 100 mg or less, step up until urate is under 6, even in kidney disease.',
    'The first months bring more flares, because melting crystals shed. Warn, and cover for 3 to 6 months.',
    'Food moves urate by a few tenths of a point; a drug by several points. Gout is mostly inherited, not deserved.',
  ],
  tools: ['urate-bath', 'urate-climb', 'tophus-melt', 'diet-size', 'b5801'],
  facts: [
    F('The words', '- Urate-lowering treatment: any drug taken daily to keep urate down.\n- Xanthine oxidase: the enzyme that turns hypoxanthine to xanthine to uric acid. Allopurinol and febuxostat block it.\n- Uricosuric: a drug that makes the kidney lose more urate (probenecid, losartan weakly).\n- Uricase: the enzyme people lost in evolution that breaks urate down; pegloticase is a long-acting form.\n- Treat to target: change the dose until urate is under a set level, then keep checking.\n- Cover (prophylaxis): a small anti-inflammatory dose during the climb.', ['urate', 'acr', 'allo']),
    F('Where urate comes from and goes', 'The body makes 300 to 400 mg a day and food adds up to about 300 mg. The kidney removes about two thirds, the gut the rest. The kidney filters urate and then takes back 91 to 95% through URAT1 and GLUT9; ABCG2 pumps it out in gut and kidney. People with gout excrete 3 to 5% of filtered urate, others 6 to 8%.', ['urate']),
    F('Who needs treatment', '- Strong reasons: a tophus, gout damage on a film, or 2 or more flares a year.\n- Reasonable: earlier flares but fewer than 2 a year; or a first flare with CKD stage 3 or worse, urate over 9 mg/dL, or kidney stones.\n- Not for high urate without symptoms: 24 people would take the drug for 3 years to prevent one flare, and allopurinol did not prevent heart attacks or strokes in people without gout (11.0% against 11.3%).\n- EULAR and NICE offer it earlier, from the first visits.', ['acr', 'heart', 'eular', 'nice'], { varies: true }),
    F('Allopurinol: start low', 'First choice for everyone, kidney disease included. First dose by eGFR (2024 US label):\n- over 60: 100 mg a day\n- 31 to 60: 50 mg a day\n- 16 to 30: 50 mg every other day\n- 5 to 15: 50 mg twice a week\nThe starting dose, not the final dose, carries the risk of the severe reaction: a safe limit is about 1.5 mg per mL/min of eGFR.', ['allo', 'acr', 'start'], { updated: 'Label 2024' }),
    F('Allopurinol: then climb', 'Check urate every few weeks (monthly in NICE) and add 100 mg (50 mg with kidney disease) until it is under 6 mg/dL. Many need more than 300 mg; the maximum is 800 mg a day, divided above 300 mg. In people stuck on about 270 mg, climbing put 69% at target in a year against 32% on a fixed dose, with half of them having creatinine clearance under 60 and no extra harm seen. The FDA label allows weekly steps; guidelines go slower.', ['allo', 'acr', 'climb'], { varies: true }),
    F('The target', 'Under 6 mg/dL (360 micromol/L) for everyone on treatment, for life. NICE and EULAR aim under 5 mg/dL (300 micromol/L) with tophi, chronic arthritis or frequent flares until they are gone. Nurse-led care that taught, checked and climbed put 95% under 6 at two years; usual care managed 30%.', ['acr', 'nice', 'eular', 'nurse'], { varies: true }),
    F('Cover the climb', 'Colchicine 0.6 mg once or twice daily (once daily or less with kidney disease), a low-dose NSAID, or low-dose prednisone, for 3 to 6 months and longer if flares go on. In a trial with a slow allopurinol climb, colchicine 0.5 mg cut flares from 0.61 to 0.35 a month over 6 months. After it stopped, flares rose, so the year came out equal: warn people about that second wave.', ['acr', 'colch', 'cover']),
    F('The dangerous rash and HLA-B*58:01', 'Allopurinol hypersensitivity (DRESS, Stevens-Johnson syndrome) is rare, comes in the first months and can kill. Stop at the first rash.\n- Test for HLA-B*58:01 first in people of Han Chinese, Korean, Thai or other Southeast Asian and in Black ancestry (ACR); the label adds Native Hawaiian and Pacific Islander.\n- Positive: use another drug. In Taiwan 1 in 5 was positive; none of 2,339 negative people had a severe reaction, where 7 were expected.\n- Negative does not mean zero risk.', ['acr', 'allo', 'b58tw', 'b58us']),
    F('Febuxostat', '40 mg a day, 80 mg after 2 weeks if urate is still 6 or more; 40 mg at most in severe kidney disease. As good as allopurinol (one or more flares late in the STOP trial: 43.5% against 36.5% on allopurinol).\n- Boxed warning in the US: more cardiovascular deaths than allopurinol in people with heart disease (CARES, hazard ratio 1.34). The European FAST trial found no such signal (main outcome 0.85, 95% CI 0.70 to 1.03).\n- US label: only after allopurinol fails or is not tolerated. NICE: either first, but allopurinol with major heart disease.\n- Never with azathioprine or mercaptopurine.', ['febux', 'stop', 'cares', 'fast', 'nice'], { varies: true }),
    F('When tablets are not enough', '- Probenecid 250 mg twice daily for a week, then 500 mg twice daily, usually up to 2,000 mg a day. Weak when GFR is 30 or less; not with urate stones.\n- Pegloticase 8 mg IV every 2 weeks for tophi or flares that nothing else controls, given with methotrexate 15 mg weekly: 71% responded against 38.5% without, infusion reactions 4% against 31%. Test G6PD first, stop other urate drugs, check urate before each infusion and stop if it climbs over 6.\n- Not yet approved in the US at the end of 2026: pozdeutinurad (69% under 6 at 6 months on 75 mg, 8% on placebo), tigulixostat, dotinurad.', ['proben', 'mirror', 'krys', 'pozd'], { updated: 'December 2026' }),
    F('Food and drink, honestly', 'Diet patterns explain 0.3% or less of the differences in urate between people, common genes 24%. The DASH diet lowered urate by 0.35 mg/dL, and by 1.3 in the 8 people who started at 7 or more; the same foods delivered at home changed nothing. Limit alcohol, corn syrup drinks and large servings of meat and shellfish, and offer weight loss help. Vitamin C is advised against. Never imply that gout is self-inflicted.', ['diet', 'dash', 'dash2', 'acr']),
    F('Other drugs that push urate', '- Up: thiazide and loop diuretics (new gout 2.4 times as likely), beta blockers, ACE inhibitors, most ARBs, cyclosporine, low-dose aspirin (a little; keep it if needed).\n- Down: losartan (0.8 times), calcium channel blockers, SGLT2 inhibitors (new gout 4.3 against 6.9 per 1,000 a year on a sulfonylurea; a third fewer repeat flares).\nChange a thiazide when there is an equal choice; do not add fenofibrate or losartan just for urate.', ['bpdrug', 'sglt', 'acr']),
    F('Tophi and stones', 'The lower the urate, the faster a tophus shrinks. On tablets the best speed seen was 1.5 mm a month, and the marked tophus was gone after 21 months on average (6 to 64). Drink enough to pass at least 2 liters of urine a day while starting. Urate stones, and calcium stones with high urine urate, are a second reason for allopurinol.', ['melt', 'melt2', 'allo']),
    F('Children', 'Long-term urate lowering before 18 is for proved gout, stones, enzyme defects and tumor lysis, led by a specialist. The FDA dose for children is only for cancer treatment; febuxostat is not established. Symptom-free high urate in a teenager with obesity is a reason to look at blood pressure, liver and glucose, not a reason for a urate drug.', ['allo', 'febux', 'acr']),
  ],
  traps: [
    'Parking everyone on 300 mg. Fewer than half reach the target there.',
    'Holding the dose down in kidney disease for life. The start is low; the climb still goes to target.',
    'Starting without a warning about early flares. People stop the drug in month two and blame it.',
    'Treating a number: urate 8 without gout, stones or tumor lysis needs no drug.',
    'Handing out a meat-free diet sheet in place of allopurinol.',
    'Adding azathioprine to allopurinol, or the other way round, without a dose plan.',
  ],
};
const lifeQ: Question[] = [
  Q('gout-urate', 1, 'A 57-year-old man has had 4 flares in a year. He has taken allopurinol 300 mg for 6 months; urate is 7.4 mg/dL and eGFR 64. He misses no doses. What next?', ['Raise allopurinol to 400 mg and recheck', 'Leave it alone, since 300 mg is already the full dose', 'Add a 24-hour urine urate to classify him', 'Switch to pegloticase infusions'], 0, 'The target is the number, under 6, and the dose may climb to 800 mg a day. In the escalation trial 69% reached target by climbing against 32% on a fixed dose. Urine urate does not change the plan, and pegloticase is for gout that tablets cannot control.', ['acr', 'climb', 'allo']),
  Q('gout-urate', 2, 'A 63-year-old woman with eGFR 28 and tophi is to start allopurinol. Which first dose fits the 2024 US label?', ['300 mg daily, since tophi need speed', '100 mg daily with weekly steps of 100 mg', '50 mg every other day, then slow steps', 'None, because allopurinol is barred below 30'], 2, 'For eGFR 16 to 30 the label starts at 50 mg every other day, and the later climb goes in 50 mg steps to the urate target. A high first dose for the kidney function is what raises the risk of hypersensitivity. Kidney disease lowers the start; it does not bar the drug.', ['allo', 'start']),
  Q('gout-urate', 3, 'A 34-year-old man of Han Chinese ancestry has had 3 gout flares this year. His kidneys are normal. What comes before allopurinol?', ['A skin patch test with allopurinol', 'HLA-B*58:01 testing', 'A low-purine diet for 6 months', 'A 24-hour urine urate'], 1, 'About 1 in 5 people in Taiwan carried the allele, and every one of 51 Han Chinese patients with a severe reaction had it. Screening brought expected severe reactions from 7 to 0. Patch tests do not predict it, and neither diet nor urine urate should delay treatment.', ['b58tw', 'b58han', 'acr']),
  Q('gout-urate', 4, 'A 41-year-old man has a urate of 8.6 mg/dL on an insurance check. He has never had joint pain or stones, and his kidneys are normal. Best advice?', ['Allopurinol 100 mg, to protect his heart', 'Febuxostat 40 mg until urate is under 6', 'Probenecid if the urine urate is low', 'No urate drug; check pressure, glucose and drugs'], 3, 'Treating 24 such people for 3 years prevents one flare, and ALL-HEART found no protection of the heart in people without gout. High urate is a hint to look for hypertension, kidney disease, diabetes and urate-raising drugs. Any of the three drugs would add risk without a proven gain.', ['acr', 'heart']),
  Q('gout-urate', 5, 'Six weeks after starting allopurinol a woman has two new flares and wants to stop. She took no cover. Which explanation is right?', ['She has become allergic to allopurinol and must stop it', 'Falling urate loosens crystals', 'The dose is too low to have any effect yet', 'The flares show that she does not have gout'], 1, 'Dissolving deposits shed crystals, so flares are most frequent in the first months. Keep the drug, treat the flare and add colchicine cover for 3 to 6 months. Allergy shows as a rash, fever or liver and kidney trouble, not as a hot toe.', ['acr', 'cover', 'allo']),
  Q('gout-urate', 6, 'A 68-year-old man with a stent has reached allopurinol 800 mg; urate is 7.1. What is true of moving to febuxostat in the US?', ['It is banned after a heart attack', 'It has proved safer for the heart than allopurinol', 'It needs dose cuts at an eGFR of 70', 'It is allowed, with a boxed warning'], 3, 'CARES found more cardiovascular deaths with febuxostat in people with heart disease (hazard ratio 1.34), hence the box; FAST did not find it. The label keeps it for people in whom full-dose allopurinol failed, which is his case, so it is a shared decision, not a ban. The 40 mg cap is for severe kidney impairment only.', ['febux', 'cares', 'fast']),
  Q('gout-urate', 7, 'A man with gout and hypertension on hydrochlorothiazide asks which change would lower his urate the most.', ['Cherry extract and vitamin C each day', 'Swapping red wine for beer', 'A DASH diet for eight weeks', 'Allopurinol, climbed to target'], 3, 'In escalation trials allopurinol brings urate from over 7 to under 6 and lower; the DASH diet averaged 0.35 mg/dL. Vitamin C is advised against for gout. Beer, wine and spirits all raise the risk of a flare. Replacing the thiazide, for example with losartan, is a sensible extra.', ['climb', 'dash', 'acr', 'drink']),
];
const lifeF = C('gout-urate', [
  ['Urate saturation point', 'About 6.8 mg/dL (404 micromol/L).'],
  ['Target on treatment', 'Under 6 mg/dL for life; under 5 with tophi until they are gone (EULAR, NICE).'],
  ['Three strong reasons for urate lowering', 'Tophus, gout damage on a film, 2 or more flares a year.'],
  ['First allopurinol dose', '100 mg a day or less; 50 mg a day at eGFR 31 to 60; 50 mg every other day at 16 to 30.'],
  ['Maximum allopurinol', '800 mg a day, divided above 300 mg.'],
  ['Cover while starting', 'Colchicine 0.6 mg once or twice daily, 3 to 6 months.'],
  ['HLA-B*58:01', 'The allele behind severe allopurinol reactions. US carriers: 7.4% Asian, 3.8% Black, 0.7% White or Hispanic.'],
  ['Febuxostat boxed warning', 'Higher cardiovascular death than allopurinol in people with heart disease (CARES).'],
  ['Pegloticase: before and during', 'G6PD test first, methotrexate with it, urate before each infusion, stop if it climbs over 6.'],
  ['Urate share: kidney and gut', 'About two thirds kidney, one third gut.'],
]);
const lifeK: CaseFile[] = [
  K('gout-urate', 1, 'Climbing with weak kidneys', 'Dolores, 69, retired bus driver, family practice, Miami', [
    step('Five flares this year and a chalky lump on the right elbow. She takes furosemide for swelling, metoprolol and metformin.', [['Urate', '10.2 mg/dL (607 micromol/L)', 'high'], ['eGFR', '34', 'low'], ['Elbow', 'firm 18 mm lump']], [
      ['-Treat each flare; her kidneys are too weak for allopurinol', 'Kidney disease is a reason to treat gout, not to leave it.'],
      ['+Start urate lowering', 'Tophus and frequent flares are both strong reasons, and allopurinol is first choice with kidney disease too.'],
      ['-Send a 24-hour urine urate first', 'It would not change the choice.'],
    ]),
    step('First dose and cover?', [], [
      ['-Allopurinol 300 mg and colchicine 0.6 mg twice daily', 'Both are far too high for eGFR 34.'],
      ['-Allopurinol 100 mg every day without any cover, to keep the pill count low', 'Flares in the first months make people give up.'],
      ['+Allopurinol 50 mg daily; low-dose cover', 'The label start for 31 to 60. Colchicine 0.3 to 0.6 mg a day with a check for muscle weakness, or prednisone 5 mg. Look at the whole list for clarithromycin, diltiazem and statins.'],
    ]),
    step('Month 5: allopurinol 200 mg, urate 7.0, creatinine unchanged, one small flare. A colleague writes: stop at 200 mg because of eGFR.', [['Urate', '7.0 mg/dL', 'high'], ['eGFR', '35', 'low']], [
      ['+Go on in 50 mg steps to under 5', 'The climb trial had half its people under 60 mL/min and found no added harm. With a tophus the aim is under 5 by NICE and EULAR.'],
      ['-Accept 7.0 as good enough at this kidney function', 'Above 6.8 crystals still grow.'],
      ['-Add probenecid 500 mg twice daily', 'It hardly works near GFR 30.'],
    ]),
    step('Her cardiologist asks if another drug could help both heart failure, diabetes and gout.', [], [
      ['-Hydrochlorothiazide in place of furosemide', 'Thiazides raise urate as well.'],
      ['-Low-dose aspirin', 'It raises urate a little and is not a gout drug.'],
      ['+An SGLT2 inhibitor', 'It is used for kidney, heart failure and diabetes, and people on it had about a third fewer gout flares.'],
    ]),
    step('Two years later urate is 4.7 on 350 mg; the elbow lump is gone and there was no flare for 14 months.', [['Urate', '4.7 mg/dL']], [
      ['-Stop allopurinol: the crystals are gone', 'They come back when urate does.'],
      ['+Stay on it; aim under 6 now', 'The lower aim was for melting. Yearly urate and kidney tests are enough.'],
      ['-Restart colchicine for life as a precaution', 'No need without flares.'],
    ]),
  ], 'Weak kidneys set the first dose and the size of the step, not the goal.', ['acr', 'allo', 'climb', 'colch', 'nice', 'sglt', 'proben', 'melt']),
  K('gout-urate', 2, 'A rash in week five', 'Linh, 17, high school senior of Vietnamese descent, seen in Jacksonville', [
    step('Linh has proved gout from a familial kidney disease (UMOD) and three flares this year; eGFR is 71. Her kidney doctor wants allopurinol. What is done first?', [['Urate', '9.8 mg/dL', 'high'], ['eGFR', '71']], [
      ['+HLA-B*58:01', 'Southeast Asian ancestry: the test is advised before the first tablet.'],
      ['-Nothing special, as she is young', 'The risk comes from the allele, not from age.'],
      ['-A test dose of 300 mg in the clinic', 'A high first dose is a risk factor for the reaction, and the reaction takes weeks.'],
    ]),
    step('The test is negative. She starts 100 mg and climbs to 200 mg. In week 5 she has fever, a spreading itchy rash and a puffy face.', [['Temperature', '101.8 F (38.8 C)', 'high'], ['Eosinophils', '2,100/mcL', 'high'], ['ALT', '188 U/L', 'high']], [
      ['-Antihistamine and go on: the allele was negative', 'Negative lowers the risk; it does not abolish it.'],
      ['-Halve the dose and see her in a week', 'Any further tablet can make this worse.'],
      ['+Stop allopurinol; admit', 'Fever, rash, eosinophils and liver enzymes in the first weeks: drug hypersensitivity (DRESS) until proved otherwise.'],
    ]),
    step('She recovers over a month. How does her gout go on?', [], [
      ['-Try allopurinol again at 50 mg', 'Never again after a reaction like this.'],
      ['+A different urate drug, chosen with nephrology', 'Febuxostat is not established under 18, so this is specialist work with informed consent. Write the allopurinol reaction in every record.'],
      ['-No more urate drugs; diet only from now on', 'With UMOD disease urate comes from kidney handling. Diet cannot do it.'],
    ]),
    step('Her brother, 14, is well. The family asks about him.', [], [
      ['+Offer kidney function, urate and gene testing', 'The disease is dominant: each child of an affected parent has a 1 in 2 chance. Gout in the teens is one of its early signs.'],
      ['-Allopurinol now as prevention', 'A diagnosis first, and the family now knows the risk of that drug.'],
      ['-Nothing until he is grown and has a flare himself', 'Early kidney care would be lost.'],
    ]),
  ], 'Test the allele where it is common, start low, and stop at the first rash even when the test was negative.', ['b58tw', 'allo', 'start', 'febux', 'umod', 'acr']),
];

/* ───────────── 3. cppd ───────────── */
const cppd: Topic = {
  id: 'cppd', name: 'Calcium pyrophosphate disease (pseudogout)', short: 'CPPD', pillar: 'crystal', hue: 200, icon: 'Layers',
  oneLiner: 'Calcium crystals in aging cartilage: silent on most films, a hot knee or wrist in some, a stiff neck with fever in a few.',
  bigIdeas: [
    'The calcium line on a film is a finding; the disease is what the crystals do. Half of people over 80 have the line.',
    'Think of it in anyone over 60 with a hot knee or wrist, above all in the days after surgery or an illness.',
    'Under 60, ask why: iron, parathyroid, magnesium, phosphatase, genes.',
    'Short rods and rhomboids, weakly blue along the slow axis: easy to miss, so ask for a second look.',
    'Nothing dissolves these crystals. Treatment cools the joint, and low-dose colchicine can prevent repeats.',
  ],
  tools: ['cppd-film', 'crystal-duel', 'cppd-workup', 'cppd-points'],
  facts: [
    F('The words', '- CPP: calcium pyrophosphate, the crystal. CPPD: its deposition, or the disease it causes.\n- Chondrocalcinosis: calcium seen in cartilage on imaging, usually CPP. It is not a diagnosis of arthritis.\n- Acute CPP crystal arthritis: the hot joint once named pseudogout.\n- Chronic CPP arthritis: lasting swelling of several joints that can look like rheumatoid arthritis.\n- Osteoarthritis with CPPD: wear in unusual places plus crystals.\n- Crowned dens syndrome: crystals around the second neck vertebra with neck pain, stiffness and fever.', ['cpterm', 'cprev']),
    F('How it forms', 'Cartilage cells release pyrophosphate, partly through the ANKH transporter. With age, injury or a metabolic push there is too much of it, it meets calcium and crystallizes inside cartilage and menisci. Shed crystals switch on the same NLRP3 and IL-1 pathway as urate.', ['cprev']),
    F('How common', 'On films about 7 to 14% of people near 60 and 50% of those over 80 have calcium in cartilage. Most never have an attack. It is probably the most common inflammatory arthritis of old age, and in end-stage knee osteoarthritis about half of the joints hold crystals.', ['cprev']),
    F('The acute picture', 'Hours to a day to the peak, then days to weeks: longer than gout. Knee first (48% in the COLCHICORT trial), then wrist (20%) and ankle (13%). Fever and confusion are common in old age and imitate sepsis. The big toe base points away from it.', ['cort', 'cprev', 'cpcrit']),
    F('What sets it off', 'Surgery, trauma, any acute illness; low magnesium or phosphate; loop and thiazide diuretics, proton pump inhibitors, bisphosphonates; advanced kidney disease. A hot wrist on day 3 after a hip operation is the textbook case.', ['cprev']),
    F('Films: where to look', '- Knee: a thin line in the menisci and along the cartilage.\n- Wrist: the triangular cartilage beyond the ulna.\n- Pelvis: the pubic joint.\n- Hand: narrowing of the index and middle knuckles with hook-shaped spurs, which also suggests iron overload.\nA film is specific (92%) but misses nearly half (sensitivity 54%). Ultrasound sees more: 71 to 87% against tissue. CT shows the crowned dens. More in [[joint-images]].', ['cprev', 'image', 'cpcrit']),
    F('The fluid', 'Short rods and rhomboids, weakly bright or not bright at all, blue when parallel to the slow axis, often inside cells. The cell count overlaps with infection, so culture any hot joint that could be infected. Urate and CPP can share one joint.', ['cpterm', 'jama', 'septic', 'penn']),
    F('The 2023 criteria (for studies)', 'Entry: at least one episode of joint pain, swelling or tenderness, not better explained otherwise. Crowned dens syndrome, or CPP crystals in a joint with symptoms, is enough. If neither: points for age over 60, episodes, site (knee 9, wrist 8, big toe base minus 6), metabolic disease, spurs in odd places, calcium on imaging (16) and how many joints show it (up to 25). Over 56 points counts: 99% sensitive and 93% specific with the whole system.', ['cpcrit']),
    F('Under 60, look for a cause', 'Calcium, phosphate, parathyroid hormone, magnesium, ferritin and transferrin saturation, and alkaline phosphatase (LOW points to hypophosphatasia).\n- High calcium: primary hyperparathyroidism.\n- High ferritin with saturation: hemochromatosis (HFE gene).\n- Low magnesium: diuretics, proton pump inhibitors, gut loss, Gitelman syndrome.\n- Very early or in the family: ANKH and TNFRSF11B genes.\nWorth considering up to age 80; after that it rarely changes care.', ['cprev', 'cpcrit'], { varies: true }),
    F('Treating the hot joint', 'Ice, a few days of rest, drain it and inject a steroid when it is one joint. By mouth, in 111 people in hospital with a median age of 88, prednisone 30 mg a day for 2 days and colchicine (1.5 mg on day 1, 1 mg on day 2) eased pain equally at 24 hours (38 and 36 mm of 100). Diarrhea: 6% on prednisone, 22% on colchicine. High blood pressure and glucose were more frequent on prednisone. NSAIDs work but are seldom safe at that age.', ['cort', 'cptreat', 'cprev'], { updated: 'Trial 2023' }),
    F('Preventing the next one', 'Repeated attacks: colchicine 0.5 to 1 mg a day (0.6 mg tablets in the US), less with kidney disease, and correct magnesium, drugs and iron. Chronic arthritis: the same, low-dose prednisone, then methotrexate or hydroxychloroquine with thin evidence: the one methotrexate crossover trial (26 people) showed no effect, and hydroxychloroquine had only a pilot. Anakinra or tocilizumab in stubborn disease, off label. Calcium in cartilage without symptoms needs nothing.', ['cptreat', 'cpmtx', 'cprev'], { varies: true }),
    F('No solvent exists', 'Unlike urate, CPP crystals cannot be dissolved by any known drug. Curing the metabolic cause stops new trouble at best; the calcium lines stay. Do not cut calcium from the diet: it is not the cause, and bones need it.', ['cprev']),
    F('Children and young adults', 'It is almost unheard of in childhood. A young adult with calcium in cartilage has a genetic or metabolic cause until shown otherwise: check magnesium, phosphatase, calcium and iron, and ask about the family.', ['cprev', 'cpcrit']),
  ],
  traps: [
    'Reading chondrocalcinosis on a film as the cause of every knee pain in a person of 80.',
    'Calling crystals of the wrist on day 3 after surgery cellulitis.',
    'Missing neck stiffness with fever and high CRP: crowned dens imitates meningitis and giant cell arteritis.',
    'Hook spurs at the index and middle knuckles without a ferritin.',
    'A normal or high alkaline phosphatase does not matter here; a LOW one does.',
    'Telling patients to stop calcium.',
  ],
};
const cppdQ: Question[] = [
  Q('cppd', 1, 'Three days after hip fracture surgery an 84-year-old woman has a hot, swollen wrist and 100.9 F. Fluid: 24,000 white cells/mcL, rods that are weakly blue along the slow axis. Gram stain negative. Best treatment while the culture runs?', ['Ibuprofen 600 mg four times daily', 'Allopurinol 100 mg with colchicine', 'Drain and rest it, steroid once infection is unlikely', 'Vancomycin for six weeks'], 2, 'This is acute CPP crystal arthritis set off by surgery. Drainage and rest start now, and a steroid by injection or mouth follows when infection is judged unlikely. An NSAID in an 84-year-old after a fracture threatens kidneys and stomach. Allopurinol acts on urate only, and six weeks of antibiotics need a germ.', ['cptreat', 'cprev', 'septic']),
  Q('cppd', 2, 'A 46-year-old man has pain and bony swelling of both index and middle knuckles. The film shows narrowing, hook-shaped spurs and a calcium line in the wrist. Which test is most useful?', ['Ferritin and transferrin saturation', 'Anti-CCP and rheumatoid factor', 'Serum urate and urine urate', 'HLA-B27 and a pelvic film'], 0, 'Hooks at the second and third knuckles plus calcium in cartilage before 60 is the hand of hemochromatosis until shown otherwise. Rheumatoid arthritis erodes and does not make hooks. Urate and HLA-B27 explain neither the calcium nor the pattern.', ['cprev', 'cpcrit']),
  Q('cppd', 3, 'A 79-year-old has a routine knee film after a fall. It shows a calcium line in both menisci. The knee is not swollen and has never flared. What do you say?', ['Take colchicine daily to prevent an attack', 'Stop calcium and vitamin D tablets', 'Have both knees drained for crystals', 'It is common at this age and needs no treatment'], 3, 'About half of people over 80 have this line and most never have an attack; symptom-free deposits need no treatment. Colchicine has a cost without a benefit here, dietary calcium is not the cause, and a dry quiet knee is not tapped for curiosity.', ['cprev', 'cptreat']),
  Q('cppd', 4, 'In COLCHICORT, 111 people (median age 88) had acute CPP arthritis. What did two days of prednisone 30 mg show against colchicine?', ['Slower relief but fewer side effects of any kind', 'The same relief at 24 hours, with less diarrhea', 'Better relief at 24 hours, with more deaths from infection', 'No relief beyond that of ice alone'], 1, 'Pain fell by 38 and 36 mm, a difference well inside the equivalence margin. Diarrhea hit 6% on prednisone and 22% on colchicine, while high blood pressure and glucose were more frequent on prednisone. There was no ice-only arm, and the two deaths were judged unrelated.', ['cort']),
  Q('cppd', 5, 'An 82-year-old woman has 4 days of severe neck pain, 101 F and a CRP of 160 mg/L. She cannot turn her head. Spinal fluid is clear, temporal arteries are normal. Which test is most likely to give the answer?', ['A biopsy of the temporal artery', 'An electromyogram of the neck', 'CT of the upper neck', 'A technetium bone scan'], 2, 'Fever, high CRP and loss of rotation in old age suggest crowned dens syndrome; CT shows calcium around the odontoid. MRI can miss calcium. Artery biopsy would be reasonable with a new headache or jaw pain, but does not explain the locked neck.', ['cprev', 'image']),
  Q('cppd', 6, 'A 38-year-old woman with cramps and two attacks of knee CPP arthritis has potassium 3.0 and magnesium 1.1 mg/dL (low), calcium normal, and takes no drugs. Most likely cause?', ['Primary hyperparathyroidism', 'Gitelman syndrome', 'Hemochromatosis', 'Hypophosphatasia'], 1, 'Low magnesium with low potassium and no diuretic is Gitelman syndrome, one of the listed metabolic causes. Hyperparathyroidism raises calcium. Hemochromatosis shows in iron tests, and hypophosphatasia in a low alkaline phosphatase.', ['cpcrit', 'cprev']),
  Q('cppd', 7, 'A 73-year-old man has had 5 proved CPP attacks this year; eGFR is 62. Which prevention has the most guideline support?', ['Allopurinol climbed to target', 'A low-calcium diet for life', 'Weekly methotrexate at 15 mg, as proved in a trial', 'Colchicine 0.6 mg once a day'], 3, 'EULAR advises low-dose colchicine, 0.5 to 1 mg a day, for repeated attacks. The only methotrexate crossover trial found no effect. Allopurinol does not touch pyrophosphate, and diet does not change these crystals.', ['cptreat', 'cpmtx']),
];
const cppdF = C('cppd', [
  ['Chondrocalcinosis', 'Calcium in cartilage on imaging. A finding, not a disease.'],
  ['CPP crystal under the red compensator', 'Short rod or rhomboid, weak, blue parallel to the slow axis.'],
  ['Most frequent joints in an acute attack', 'Knee, then wrist, then ankle.'],
  ['Crowned dens syndrome', 'CPP crystals around the odontoid: neck pain, locked rotation, fever, high CRP. CT shows it.'],
  ['Tests under 60', 'Calcium, phosphate, PTH, magnesium, ferritin, transferrin saturation, alkaline phosphatase.'],
  ['Hooks at the index and middle knuckles', 'Think of hemochromatosis with CPPD.'],
  ['COLCHICORT', 'Prednisone 30 mg for 2 days equals colchicine at 24 hours; diarrhea 6% against 22%.'],
  ['2023 criteria: enough by itself', 'Crowned dens syndrome, or CPP crystals in a joint with symptoms.'],
  ['Drug that dissolves CPP crystals', 'There is none.'],
]);
const cppdK: CaseFile[] = [
  K('cppd', 1, 'Fever on the surgical ward', 'Walter, 81, three days after a bowel resection, Fort Lauderdale', [
    step('He is confused with 101.3 F. The right knee is hot and tense. The surgeons suspect sepsis from the abdomen.', [['Temperature', '101.3 F (38.5 C)', 'high'], ['CRP', '188 mg/L', 'high'], ['Abdomen', 'soft'], ['Magnesium', '1.3 mg/dL', 'low']], [
      ['-Start broad antibiotics and scan the abdomen; look at the knee later', 'The knee is the loudest sign in the room. Look there first.'],
      ['+Tap the knee now', 'Ten minutes separate crystals, infection or both.'],
      ['-Give ibuprofen and observe the fever curve', 'It hides fever and strains kidneys after surgery.'],
    ]),
    step('The fluid is cloudy.', [['White cells', '46,000/mcL', 'high'], ['Crystals', 'short rods, blue along the slow axis'], ['Gram stain', 'no organisms'], ['Knee film', 'thin line in both menisci']], [
      ['-Crystals prove it: inject a steroid and close the case', 'Crystals and infection can share a joint. With fever after bowel surgery wait for early cultures.'],
      ['+CPP arthritis likely; blood and fluid cultures, antibiotics if he looks septic', 'Both are treated as possible for a day or two. The film supports crystals, not innocence.'],
      ['-Gout, so give allopurinol today', 'Rods, not needles, and blue, not yellow, along the axis.'],
    ]),
    step('At 48 hours cultures are sterile. He eats a little; glucose is 210 with type 2 diabetes, eGFR 41.', [['Glucose', '210 mg/dL', 'high'], ['eGFR', '41', 'low']], [
      ['+Inject the knee with a steroid', 'One big joint: the injection treats it with the least effect on glucose, and no gut upset after bowel surgery.'],
      ['-Colchicine 1.2 mg then 0.6 mg', 'Diarrhea hit 22% in the trial: a poor choice next to a fresh bowel suture.'],
      ['-Naproxen 500 mg twice daily for a week', 'Kidneys, stomach and wound all argue against it.'],
    ]),
    step('He is clear and walking on day 6. What do you write in the discharge letter?', [], [
      ['-Pseudogout: lifelong colchicine', 'One attack with a clear trigger does not need daily prevention.'],
      ['-Low-calcium diet and yearly knee films', 'Neither helps.'],
      ['+Correct magnesium, review the proton pump inhibitor and diuretic', 'Low magnesium is a trigger that can be fixed. He is 81, so a wider search for causes would seldom change care.'],
    ]),
  ], 'Fever with a hot knee after surgery: tap first, treat both possibilities, then cool the crystals the gentlest way.', ['cprev', 'cort', 'septic', 'cptreat', 'cpcrit']),
  K('cppd', 2, 'Too young for this film', 'Priya, 29, teacher, West Palm Beach', [
    step('Second attack of a swollen knee in a year. A film shows a fine calcium line in the menisci. Her dentist once remarked that she lost her baby teeth very early, and she has had two foot stress fractures.', [['Knee fluid', '18,000 cells/mcL, CPP crystals', 'high'], ['Urate', '4.1 mg/dL']], [
      ['-Explain that it is wear and tear', 'At 29 calcium in cartilage is never plain wear.'],
      ['+Treat the attack and test for a cause', 'CPPD before 60 calls for a metabolic check, and her history already hints at one.'],
      ['-Order HLA-B27 for a spine disease', 'Crystals explain the swelling; nothing points to the spine.'],
    ]),
    step('Results.', [['Calcium', '9.6 mg/dL'], ['Magnesium', '2.0 mg/dL'], ['Ferritin', '48 ng/mL'], ['PTH', 'normal'], ['Alkaline phosphatase', '18 U/L (lower limit 40)', 'low']], [
      ['-All normal: a low phosphatase means nothing', 'Laboratories flag high values and few people notice low ones. Here it is the answer.'],
      ['+Hypophosphatasia: low enzyme, so pyrophosphate builds up', 'The missing enzyme normally breaks pyrophosphate down. Early tooth loss, stress fractures and CPPD belong together.'],
      ['-Hemochromatosis with early iron loss', 'Ferritin is normal.'],
    ]),
    step('What now?', [], [
      ['-A bisphosphonate for the stress fractures', 'In hypophosphatasia it can harm: it resembles pyrophosphate and works against the weak enzyme. Specialists avoid it.'],
      ['-High-dose vitamin D and calcium to raise bone density', 'This does not treat the enzyme defect.'],
      ['+Bone clinic, ALPL gene test, relatives', 'The gene is confirmed, relatives are checked, and enzyme replacement is considered by the severity of the disease.'],
    ]),
    step('She asks what to do about the knee attacks.', [], [
      ['+Ice, injection, early tablets', 'The attack is treated like any other CPP attack. Daily low-dose colchicine is an option if attacks repeat; it is not safe to combine with clarithromycin.'],
      ['-Surgery to scrape out the crystals from both knees', 'They sit inside the cartilage and return.'],
      ['-Allopurinol to stop crystal growth', 'Wrong crystal.'],
    ]),
  ], 'Calcium in cartilage before 60 is a question. The answer may be a low number that no one flagged.', ['cprev', 'cpcrit', 'cptreat', 'colch']),
];

/* ───────────── 4. other-crystals ───────────── */
const other: Topic = {
  id: 'other-crystals', name: 'The rarer crystals and special gout', short: 'Rare crystal', pillar: 'crystal', hue: 280, icon: 'Microscope',
  oneLiner: 'Crystals too small to see, crystals we inject ourselves, gout after a transplant and gout in the young.',
  bigIdeas: [
    'Seven things can shine, or fail to shine, in joint fluid. Shape first, then brightness, then color.',
    'Basic calcium phosphate is too small for the light microscope: the shoulder film makes the diagnosis.',
    'Allopurinol or febuxostat with azathioprine can wipe out the bone marrow. Look for the pair every time.',
    'Gout before 30, in a child, or in a woman before menopause needs a cause: kidney, enzyme, drug, lead or gene.',
    'Low excretion points to kidney and transporter genes; high excretion to an enzyme defect or fast cell turnover.',
  ],
  tools: ['crystal-id', 'aza-allo', 'young-gout'],
  facts: [
    F('The words', '- Basic calcium phosphate (BCP): the family of apatite crystals, the mineral of bone in the wrong place.\n- Calcific tendinitis: a BCP deposit in a tendon, mostly the shoulder.\n- Milwaukee shoulder: joint destruction with BCP crystals, a torn cuff and a large bloody effusion.\n- Oxalosis: calcium oxalate in tissues.\n- HPRT: the enzyme that recycles purines; its lack causes Lesch-Nyhan disease.\n- 6-mercaptopurine (6-MP): what azathioprine becomes in the body.', ['bcp', 'milw', 'lnd', 'aza']),
    F('Which crystal: the field guide', '- Urate: long needles, bright, yellow along the slow axis.\n- CPP: short rods and rhomboids, weak, blue along it.\n- Oxalate: small double pyramids.\n- Cholesterol: large flat plates, in old, thick, golden effusions.\n- Lipid: round balls with a Maltese cross.\n- Injected steroid: bright irregular chunks of no fixed sign.\n- BCP: dull clumps that do not light up; alizarin red stains them.', ['merck', 'penn', 'bcp', 'lipid']),
    F('Look-alikes on the slide', 'Glass splinters imitate needles, starch from gloves shows crosses, and oxalate can come from the anticoagulant in the tube. A steroid injected weeks ago can imitate CPP or cholesterol. Tell the laboratory about any injection.', ['penn']),
    F('Calcific tendinitis', 'Mostly age 30 to 50, women more than men, in the supraspinatus tendon; seen on 3 to 20% of films and often silent. The worst pain comes when the body is clearing the deposit: a sudden shoulder that cannot move, fluffy calcium on the film. It usually settles by itself. NSAID or an injection near the tendon, physical therapy; needling under ultrasound or shock waves if it lasts; surgery after 6 months of failure.', ['calcif', 'bcp', 'image']),
    F('Milwaukee shoulder', 'Age 60 to 90, 4 women to 1 man. A swollen, weak, surprisingly mildly painful shoulder. The fluid is bloody with few cells (usually under 800/mcL), the film shows a high-riding, worn head with loose calcium, and the cuff is gone. Drain, protect, exercise; colchicine is reported to help; a surgeon for replacement in some.', ['milw']),
    F('Oxalate', 'Seen in people on dialysis, above all with large vitamin C doses, which the body turns into oxalate; rare since dialysis fluids changed. In a child or young adult with stones and kidney failure think of primary hyperoxaluria, an inherited liver enzyme defect. Attacks are treated like CPP attacks, and vitamin C stops.', ['bcp']),
    F('The steroid flare', 'In 2 to 25% of steroid injections the joint hurts more for 2 to 3 days, starting within hours: a reaction to the drug crystals. Ice and wait. Infection usually starts later and gets worse day by day; fever, or pain that is still rising after 2 to 3 days, means a new tap and culture.', ['flare']),
    F('Gout after a transplant', 'High urate is found in over 80% of kidney recipients in cyclosporine series; tacrolimus does it less. The flare drug is usually a steroid: NSAIDs hurt the graft and cyclosporine traps colchicine. NICE sends every transplant recipient with gout to rheumatology.', ['transp', 'colch', 'nice']),
    F('Azathioprine and the gout drugs', 'Xanthine oxidase is one of the exits of 6-MP. Block it with allopurinol and active thioguanine nucleotides pile up: severe marrow failure, sometimes fatal. The azathioprine label says to cut its dose to a third or a quarter with allopurinol, and to check blood counts often; febuxostat is contraindicated. Safest: change azathioprine to mycophenolate with the transplant team, or avoid the urate drug.', ['aza', 'febux', 'azacase', 'transp']),
    F('Lesch-Nyhan disease and its mild forms', 'X-linked, about 1 in 380,000 births in Canada and 1 in 235,000 in Spain. First hint: orange sand in the diapers. Then delayed motor steps, dystonia and, in full disease, self-injury. Mild forms show only gout and stones in teenage boys (Kelley-Seegmiller). Allopurinol 5 to 10 mg/kg a day protects kidneys and joints, not the brain; drink a lot, since xanthine stones can form.', ['lnd']),
    F('The kidney that keeps urate', 'UMOD kidney disease (dominant): gout in 55%, median age 28, in the teens in 8%; excretion of urate under 5%, a clean urine sediment and slow kidney failure from the third decade on. Ask who in the family had gout young or dialysis. Variants of the transporter gene ABCG2 are frequent in early gout.', ['umod', 'abcg2']),
    F('Glycogen storage, lead, cell turnover', '- Glycogen storage disease type I: an infant with a big liver, low sugar after 2 to 4 hours, high lactate, urate and fats; gout rarely before puberty.\n- Lead: people in the top quarter of blood lead (mean 4 mcg/dL) had 3.6 times the gout of the lowest. Ask about batteries, firing ranges, paint, homemade spirits.\n- Leukemia, lymphoma and their treatment: tumor lysis is an emergency, taught in Emergency Master and Chronic Care Master.', ['gsd', 'lead']),
    F('Gout in women', 'Rare before menopause, since estrogen helps the kidney lose urate. Later it comes with diuretics, high blood pressure and kidney disease, and often sits in finger joints that already have osteoarthritis: a red, chalky Heberden node is a tophus, not a boil. In the US 2.7% of women and 5.2% of men have gout.', ['merck', 'nhanes']),
  ],
  traps: [
    'No crystals seen, so no crystal disease: BCP is invisible in ordinary polarized light.',
    'Reading steroid chunks from last week as CPP crystals.',
    'Allopurinol from one clinic and azathioprine from another.',
    'Accepting gout in a teenager without creatinine, urinalysis and a family history.',
    'Treating a Heberden node with chalk in it as an abscess.',
    'Vitamin C in big doses on dialysis.',
  ],
};
const otherQ: Question[] = [
  Q('other-crystals', 1, 'A 51-year-old liver transplant recipient on azathioprine 150 mg a day has gout. A new clinician plans allopurinol 100 mg. What is the danger?', ['Loss of the graft from low azathioprine levels', 'A build-up of active 6-MP products and marrow failure', 'Urate stones from sudden excretion', 'A loss of the anti-gout effect only'], 1, 'Xanthine oxidase clears 6-MP. With allopurinol the drug takes the other road and becomes thioguanine nucleotides that stop the marrow. The label asks for a third to a quarter of the azathioprine dose with frequent counts; a change to mycophenolate is often simpler. Levels rise, they do not fall.', ['aza', 'azacase']),
  Q('other-crystals', 2, 'A 74-year-old woman has a large, cool shoulder effusion, little pain and cannot lift the arm. Fluid: bloody, 450 white cells/mcL, no birefringent crystals. The film shows a high, worn humeral head. Diagnosis?', ['Septic arthritis', 'Gout of the shoulder', 'Milwaukee shoulder', 'Polymyalgia rheumatica'], 2, 'Bloody fluid with few cells, a destroyed cuff and head, and nothing shining is the picture of BCP arthropathy. Alizarin red would stain the clumps. Infection and gout bring thousands of cells, and polymyalgia stiffens both shoulders without destroying one.', ['milw', 'bcp']),
  Q('other-crystals', 3, 'An 8-month-old boy has orange sand in his diapers, cannot sit and has writhing arm movements. Urate is 11 mg/dL. Which enzyme is missing?', ['Uricase', 'Glucose-6-phosphatase', 'Xanthine oxidase', 'HPRT'], 3, 'Orange urate crystals, motor delay and dystonia in a boy are Lesch-Nyhan disease, an X-linked lack of HPRT. All people lack uricase. Glucose-6-phosphatase deficiency brings a big liver and low sugar, and a lack of xanthine oxidase makes urate very low.', ['lnd', 'gsd']),
  Q('other-crystals', 4, 'Six hours after a knee injection of triamcinolone a woman has a swollen, painful knee and no fever. What is most likely, and what do you do?', ['A steroid crystal flare: ice, and see her if it lasts past 2 to 3 days', 'Septic arthritis: open washout tonight', 'Gout set off by the steroid: start allopurinol', 'Allergy to the drug: adrenaline'], 0, 'Flares follow 2 to 25% of injections, start within hours and fade in 2 to 3 days. Infection takes longer to appear and keeps getting worse, so rising pain, fever or no relief by then calls for a tap. Neither allopurinol nor adrenaline has a role.', ['flare']),
  Q('other-crystals', 5, 'A 24-year-old woman has gout. Creatinine is 1.5 mg/dL, the urine sediment is bland, fractional urate excretion is 3%. Her mother started dialysis at 45. Most likely?', ['Partial HPRT deficiency', 'Lead poisoning from old paint', 'UMOD kidney disease', 'Too much fructose in drinks'], 2, 'Dominant family history, early kidney failure, a bland sediment and low urate excretion are the signature of UMOD disease. HPRT deficiency is X-linked and makes too much urate, so excretion is high. Lead can also hold urate back, but does not explain the mother.', ['umod', 'lnd', 'lead']),
  Q('other-crystals', 6, 'Which statement on basic calcium phosphate crystals is right?', ['They glow bright yellow in every direction', 'They stain with alizarin red but do not light up', 'They are proved by a high serum phosphate', 'They dissolve with allopurinol'], 1, 'Single BCP crystals are far below what a light microscope can show, and their clumps are not birefringent; alizarin red marks the calcium. Serum phosphate is usually normal, and no urate drug touches them.', ['bcp', 'penn']),
  Q('other-crystals', 7, 'A 77-year-old woman on hydrochlorothiazide has a red, swollen end joint of the index finger with old osteoarthritis. A white, pasty drop comes out. Best next step?', ['Polarized microscopy of the drop', 'Oral antibiotics for two weeks', 'Amputation of the fingertip', 'Rheumatoid factor'], 0, 'Tophi like to settle in Heberden nodes of older women on diuretics, and the paste is packed with needles: one look proves it. Antibiotics without a look delay the diagnosis; add a culture if the skin is broken. Rheumatoid factor does not help.', ['merck']),
];
const otherF = C('other-crystals', [
  ['Basic calcium phosphate', 'Apatite crystals, too small for light microscopy, not birefringent, stain with alizarin red.'],
  ['Milwaukee shoulder', 'Older woman, torn cuff, destroyed joint, bloody fluid with few cells, BCP crystals.'],
  ['Maltese cross in joint fluid', 'Lipid spherules (or starch from gloves).'],
  ['Azathioprine with allopurinol', 'Cut azathioprine to a third or a quarter with frequent counts, or change to mycophenolate.'],
  ['Azathioprine with febuxostat', 'Contraindicated.'],
  ['Orange crystals in the diaper with motor delay', 'Lesch-Nyhan disease (HPRT deficiency, X-linked).'],
  ['Gout, bland urine, relatives on dialysis', 'UMOD kidney disease, dominant; urate excretion under 5%.'],
  ['Steroid flare after an injection', 'Within hours, over in 2 to 3 days, 2 to 25% of injections.'],
  ['Vitamin C on dialysis', 'Becomes oxalate, which can deposit in joints.'],
]);
const otherK: CaseFile[] = [
  K('other-crystals', 1, 'Two clinics, one marrow', 'Andre, 57, kidney transplant 9 years ago, Hollywood, Florida', [
    step('He is tired and short of breath, with nosebleeds. His kidney clinic gives azathioprine 125 mg, tacrolimus and prednisone. Five weeks ago an urgent care treated gout.', [['Hemoglobin', '6.9 g/dL', 'low'], ['White cells', '1,100/mcL', 'low'], ['Platelets', '14,000/mcL', 'low'], ['Creatinine', '1.6 mg/dL (unchanged)']], [
      ['-Viral marrow failure; test and wait', 'Possible, but the drug list has not been read yet.'],
      ['+Ask what was started five weeks ago', 'Allopurinol 300 mg daily. The pair explains all three counts.'],
      ['-Leukemia; biopsy today', 'If the counts do not recover it will be needed. The common cause comes first.'],
    ]),
    step('What do you do tonight?', [], [
      ['+Stop both drugs; admit; call the transplant team', 'The marrow needs days to weeks. Fever now is an emergency, and rejection needs another cover: the team decides how.'],
      ['-Stop allopurinol only and go on with full-dose azathioprine', 'The marrow is already poisoned; it needs a rest from both.'],
      ['-Halve allopurinol and repeat counts in a week', 'With 14,000 platelets and 1,100 white cells a week at home is too dangerous.'],
    ]),
    step('Counts recover in 3 weeks. He still has gout: urate 9.6, four flares a year.', [['Urate', '9.6 mg/dL', 'high']], [
      ['-Febuxostat instead of allopurinol, with azathioprine again', 'It blocks the same enzyme and is contraindicated with azathioprine.'],
      ['-No urate treatment for transplant recipients', 'Untreated gout costs joints, and repeated anti-inflammatory drugs cost the graft.'],
      ['+Mycophenolate, then allopurinol 50 mg and climb', 'Without azathioprine the clash is gone. Start low at his kidney function and climb to under 6.'],
    ]),
    step('A flare comes in month 2. He takes tacrolimus, eGFR 46. Which treatment?', [['eGFR', '46', 'low']], [
      ['-Naproxen for 5 days', 'An NSAID with tacrolimus is hard on the graft.'],
      ['+More prednisone for a few days', 'Safe for the graft. Rule out infection in the joint first, since he is immunosuppressed.'],
      ['-Colchicine 0.6 mg every hour', 'Never hourly, and with reduced kidney function it needs caution.'],
    ]),
  ], 'Every new urate drug starts with one question: does this person take azathioprine or mercaptopurine?', ['aza', 'azacase', 'febux', 'transp', 'colch', 'allo']),
  K('other-crystals', 2, 'Orange sand', 'Mateo, 10 months, brought by his grandmother, Homestead', [
    step('He does not sit yet and his arms twist when he reaches. She shows a photo of orange powder in the diaper; she was told it was from drinking too little.', [['Weight', '5th percentile'], ['Urate', '10.4 mg/dL (619 micromol/L)', 'high'], ['Creatinine', '0.3 mg/dL']], [
      ['-Reassure: urate dust is normal in babies', 'In the first days of life, yes. At 10 months with motor delay it is a sign.'],
      ['+Urine urate to creatinine, HPRT test', 'High urate, delay and dystonia in a boy: Lesch-Nyhan disease must be ruled out.'],
      ['-Brain MRI only, as cerebral palsy is likely', 'A frequent first label. High urate is what gives the real cause away.'],
    ]),
    step('HPRT activity is absent and the gene change is found. What does allopurinol do for him?', [['Urine urate to creatinine', 'raised for age', 'high']], [
      ['-It will stop the movement problem if started early', 'It has no effect on the brain. Say so clearly and kindly.'],
      ['-Nothing useful, so it is not given', 'Without it kidneys fill with stones and gout follows.'],
      ['+It protects kidneys and joints', 'Start at 5 to 10 mg/kg a day under a specialist, with plenty of fluid and the dose guided by urate. Xanthine stones can form if urate is pushed too low.'],
    ]),
    step('He is 3 now. His lips are bitten and he cries before his hand goes to his mouth.', [], [
      ['+Padding, dental care, calm routines, team', 'It is part of the disease, not a choice: he is afraid of it himself. Protection that he asks for calms him.'],
      ['-Teach him to stop with time-outs', 'Punishment and attention both make it worse.'],
      ['-Ask child protection to investigate the injuries', 'Injuries always deserve a look, but this pattern belongs to his known disease. Write it in his record so that every emergency room knows.'],
    ]),
    step('His mother is pregnant again and asks about the chances.', [], [
      ['-No risk: it was a new change in Mateo', 'Only her own test can say so.'],
      ['-Every child will have it', 'X-linked: half of the sons of a carrier are affected, and half of the daughters carry it.'],
      ['+Carrier test and genetic counseling now', 'If she carries it, each son has a 1 in 2 chance, and prenatal testing can be offered.'],
    ]),
  ], 'Orange diapers plus motor delay in a boy: check urate, then HPRT.', ['lnd']),
];


const notConfirmed: string[] = [
  'Gout trials AGREE, CARES, FAST, ALL-HEART, the allopurinol escalation trial and the prednisolone trial were read as abstracts; the figures shown are in those abstracts or in the drug label.',
  'EULAR 2016 (gout) and EULAR 2011 (calcium pyrophosphate disease) were read as abstracts; the lower target of 5 mg/dL was also confirmed in the NICE text.',
  'How fast a tophus melts at each urate level is a straight-line model drawn through published endpoints (fastest 1.53 mm a month); the values between them are not from a table in the paper.',
  'The size of the fall in urate for each allopurinol dose in the simulators is a teaching model set to the escalation trial, not a published dose table.',
  'Shapes of cholesterol plates and the signs of steroid crystals come from teaching slides, not from a primary study.',
  'Hypophosphatasia: the warning on bisphosphonates and the role of enzyme replacement are general specialist knowledge and were not checked at a primary source for this chapter.',
  'Primary hyperoxaluria as a cause of oxalate in the young is general knowledge; the page read did not cover it.',
  'Pozdeutinurad results come from a news report of meeting data (October 2026), not from a published paper.',
  'The start dose of prednisone as cover during the climb (5 mg in one case) is common practice; the guideline page read names the drug but not the dose.',
];
export const DOMAIN: Domain = { sources, topics: [attack, life, cppd, other], questions: [...attackQ, ...lifeQ, ...cppdQ, ...otherQ], flashcards: [...attackF, ...lifeF, ...cppdF, ...otherF], cases: [...attackK, ...lifeK, ...cppdK, ...otherK], notConfirmed };
