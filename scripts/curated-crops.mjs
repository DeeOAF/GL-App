// Curated trainings for potato and three leafy vegetables (managu, sukuma wiki, cabbage).
// DRAFT content, written for this app on 16 Dec 2026 from public Kenyan and African extension
// sources (KALRO, JICA/MoALF SHEP PLUS, CIP, Infonet-Biovision, WorldVeg, icipe, Nation/Standard
// agronomy columns). Each lesson lists its sources. It must be reviewed by One Acre Fund agronomy
// (and the Kiswahili by a native speaker) before GLs rely on it: see DECISIONS.md section 9.
// `node scripts/build-content.mjs` writes these crops into fixtures/content.json.

const t = (sw, en) => ({ sw, en });

const S = {
  kalroWare: { title: 'KALRO: Ware potato production', url: 'https://navcdp.kalro.org/docs/potatoes/Ware%20Potato%20Production.pdf' },
  kalroSeed: { title: 'KALRO: Certified seed potato', url: 'https://navcdp.kalro.org/docs/potatoes/CERTIFIED%20SEED%20POTATO.pdf' },
  kalroStore: { title: 'KALRO: Simple seed potato storage structure', url: 'https://navcdp.kalro.org/docs/potatoes/SIMPLE%20SEED%20POTATO%20STORAGE%20STUCTURE.pdf' },
  shepPotatoCal: { title: 'MoALF/JICA SHEP PLUS: crop calendar (potato)', url: 'https://www.jica.go.jp/project/english/kenya/015/materials/c8h0vm0000f7o8cj-att/materials_14.pdf' },
  shepPotato: { title: 'MoALF/JICA SHEP PLUS: Irish potato production', url: 'https://www.jica.go.jp/project/english/kenya/015/materials/c8h0vm0000f7o8cj-att/materials_25.pdf' },
  cipFarm: { title: 'CIP: Potato model learning farm guide (Kenya)', url: 'https://core.ac.uk/download/195714679.pdf' },
  cipSeed: { title: 'CIP: Manual for local seed potato multipliers', url: 'https://core.ac.uk/download/195714678.pdf' },
  cipStore: { title: 'CIP: Diffused light stores for seed potato', url: 'https://ilcym.cipotato.org/publications/diffused-light-stores-locally-adapted-solution-for-seed-potato-storage/' },
  nationWilt: { title: 'Nation, Seeds of Gold: test to spot bacterial wilt in potatoes', url: 'https://nation.africa/kenya/business/seeds-of-gold/agronomist-notebook-use-this-test-to-spot-bacterial-wilt-in-potatoes-195322' },
  nationStore: { title: 'Nation, Seeds of Gold: light and stored Irish potatoes', url: 'https://nation.africa/kenya/business/seeds-of-gold/why-excess-or-little-light-is-bad-for-stored-irish-potatoes-462926' },
  blightKenya: { title: 'CGSpace: Late blight and resistance of potato varieties in Kenya', url: 'https://cgspace.cgiar.org/items/023aa0cf-22f5-4d87-9360-bab74bf54339' },
  infonetNs: { title: 'Infonet-Biovision: African nightshade', url: 'https://infonet-biovision.org/indigenous-plants/african-nightshade-revised' },
  worldvegNs: { title: 'WorldVeg: Grow African nightshade', url: 'https://avrdc.org/download/v4pp/training-farmers/1-6-other-gap/1-6-1-production-guides/Grow_African_nightshade.pdf' },
  worldvegNs2: { title: 'WorldVeg fact sheet: African nightshade', url: 'https://worldveg.tind.io/record/66482/files/f0241.pdf' },
  shepNs: { title: 'MoALF/JICA SHEP PLUS: African nightshade', url: 'https://www.jica.go.jp/project/english/kenya/015/materials/c8h0vm0000f7o8cj-att/materials_19.pdf' },
  standardNs: { title: 'The Standard: How to grow healthy managu', url: 'https://www.standardmedia.co.ke/amp/smart-harvest/article/2001289768/how-to-grow-healthy-managu-leaf-by-leaf' },
  echoNs: { title: 'ECHO: African nightshade', url: 'https://www.echocommunity.org/en/resources/7e240e9f-5c62-446b-ae0b-46364943d772.pdf' },
  shepKale2: { title: 'MoALF/JICA SHEP PLUS: Kale seedlings and pests', url: 'https://www.jica.go.jp/project/english/kenya/015/materials/c8h0vm0000f7o8cj-att/materials_24.pdf' },
  nationPotato: { title: 'Nation, Seeds of Gold: growing potatoes and curbing their diseases', url: 'https://nation.africa/kenya/business/seeds-of-gold/all-about-growing-potatoes-and-curbing-their-diseases-1070032' },
  shepKale: { title: 'MoALF/JICA SHEP PLUS: Kale production', url: 'https://www.jica.go.jp/project/english/kenya/015/materials/c8h0vm0000f7o8cj-att/materials_11.pdf' },
  shepCabbage: { title: 'MoALF/JICA SHEP PLUS: Cabbage production', url: 'https://www.jica.go.jp/project/english/kenya/015/materials/c8h0vm0000f7o8cj-att/materials_06.pdf' },
  shepCabbage2: { title: 'MoALF/JICA SHEP PLUS: Cabbage pests and diseases', url: 'https://www.jica.go.jp/project/english/kenya/015/materials/c8h0vm0000f7o8cj-att/materials_21.pdf' },
  nationKale: { title: 'Nation, Seeds of Gold: the best way to harvest sukuma wiki', url: 'https://nation.africa/kenya/business/seeds-of-gold/agronomist-notebook-here-s-the-best-way-to-harvest-sukuma-wiki-278096' },
  kenyanewsKale: { title: 'KNA: Sukuma wiki farming', url: 'https://www.kenyanews.go.ke/sukuma-wiki-farming/' },
  plantvillageKale: { title: 'PlantVillage: Kale', url: 'https://plantvillage.psu.edu/topics/kale/infos' },
  icipeDbm: { title: 'icipe thesis: companion crops against diamondback moth', url: 'https://thehive.icipe.org/all-theses/239' },
  fiblCabbage: { title: 'FiBL: African organic agriculture training manual, cabbage', url: 'https://www.fibl.org/fileadmin/documents/shop/1745-cabbage-manual-africa.pdf' },
  standardCabbage: { title: 'The Standard: Why cabbages burst before full maturity', url: 'https://www.standardmedia.co.ke/farmkenya/article/2001346780/why-cabbages-burst-before-full-maturity' },
  nationCabbage: { title: 'Nation, Seeds of Gold: harvest the best cabbages', url: 'https://nation.africa/kenya/business/seeds-of-gold/feedback-follow-these-steps-to-harvest-the-best-cabbages-in-town-481694' },
  nhbCabbage: { title: 'National Horticulture Board (India): Cabbage post-harvest', url: 'https://www.nhb.gov.in/pdf/vegetable/cabbage/cab003.pdf' },
};

const PPE = t('Ukitumia dawa: tumia tu iliyosajiliwa na PCPB, fuata lebo, vaa kinga.', 'If you use a pesticide: only a PCPB-registered product, follow the label, wear protective gear.');

// ---------------------------------------------------------------- potato
const potato = {
  id: 'potato', name: t('Viazi', 'Irish potato'), regions: ['Mount Kenya'], status: 'draft', art: 'potato',
  stages: [
    { id: 'land_prep', phase: 'land_prep', order: 1, name: t('Kutayarisha shamba', 'Preparing the field'), lessons: [{
      id: 'potato-land_prep-1', minutes: 4, scene: 'field',
      title: t('Chagua shamba sahihi', 'Choose the right field'),
      body: t('Viazi hupenda udongo laini wenye rutuba. Muhimu zaidi ni historia ya shamba: viazi vikipandwa mahali pamoja msimu baada ya msimu, ugonjwa wa mnyauko (bacterial wilt) na wadudu hujaa udongoni.',
        'Potatoes like loose, fertile soil. The most important thing is the field\'s history: if potatoes are planted in the same place season after season, bacterial wilt and pests build up in the soil.'),
      facts: [{ value: '3+', label: t('misimu bila viazi kabla ya kurudi', 'seasons without potato before returning') }, { value: '0', label: t('nyanya, biringanya, pilipili au managu kabla', 'tomato, eggplant, pepper or managu before') }],
      steps: [
        { icon: 'rotate', text: t('Zungusha mazao: angalau misimu 3 ya mazao yasiyo jamii ya viazi (mahindi, maharagwe, kabichi).', 'Rotate: at least 3 seasons of crops unrelated to potato (maize, beans, cabbage).') },
        { icon: 'eye', text: t('Uliza historia ya shamba. Epuka shamba lililokuwa na mnyauko.', 'Ask about the field\'s history. Avoid a field that had bacterial wilt.') },
        { icon: 'shovel', text: t('Lima mapema ili udongo uwe laini, kisha changanya mbolea ya samadi iliyooza.', 'Dig early so the soil is loose, then mix in well-rotted manure.') },
      ],
      dodont: { do: [t('Ng\'oa viazi vinavyoota vyenyewe shambani.', 'Pull out volunteer potato plants.')], dont: [t('Usipande baada ya nyanya, pilipili, biringanya, tumbaku au managu.', 'Do not plant after tomato, pepper, eggplant, tobacco or managu.')] },
      sources: [S.cipFarm, S.cipSeed],
    }] },
    { id: 'seed', phase: 'planting', order: 2, name: t('Mbegu bora', 'Good seed'), lessons: [{
      id: 'potato-seed-1', minutes: 4, scene: 'seed',
      title: t('Mbegu safi, zilizochipua', 'Clean, sprouted seed'),
      body: t('Mbegu ndiyo njia kuu ya kueneza magonjwa. Tumia mbegu zilizothibitishwa (certified) zinazokidhi viwango vya KEPHIS, au mbegu safi kutoka kwa mzalishaji anayeaminika. Panda viazi vilivyochipua vizuri.',
        'Seed is the main way diseases spread. Use certified seed that meets KEPHIS standards, or clean seed from a trusted multiplier. Plant tubers that have sprouted well.'),
      facts: [{ value: '4+', label: t('machipukizi kwa kila kiazi', 'sprouts per tuber') }, { value: 'KEPHIS', label: t('kiwango cha mbegu zilizothibitishwa', 'certified seed standard') }],
      steps: [
        { icon: 'tick', text: t('Nunua mbegu zilizothibitishwa au kutoka kwa mzalishaji aliyefunzwa.', 'Buy certified seed or seed from a trained multiplier.') },
        { icon: 'sprout', text: t('Chagua viazi vyenye machipukizi 4 au zaidi, mafupi na yenye nguvu.', 'Choose tubers with 4 or more short, strong sprouts.') },
        { icon: 'x', text: t('Tupa viazi vilivyokunjamana, vilivyooza au vyenye machipukizi marefu sana.', 'Reject shrivelled, rotting or over-sprouted tubers.') },
      ],
      dodont: { do: [t('Weka alama mimea yenye afya shambani ili uchague mbegu yako.', 'Peg healthy plants in the field to pick your own seed from.')], dont: [t('Usitumie viazi vya sokoni au kutoka shamba lenye mnyauko kama mbegu.', 'Do not use market potatoes or tubers from a wilt field as seed.')] },
      sources: [S.kalroSeed, S.cipFarm],
    }] },
    { id: 'planting', phase: 'planting', order: 3, name: t('Kupanda', 'Planting'), lessons: [{
      id: 'potato-planting-1', minutes: 3, scene: 'plant',
      title: t('Nafasi na kina sahihi', 'Right spacing and depth'),
      body: t('Panda kwenye mitaro yenye nafasi ya sentimita 75 kati ya mistari na sentimita 30 kati ya viazi. Weka kiazi kina cha sentimita 10 hivi, machipukizi yakielekea juu, kisha funika kwa udongo.',
        'Plant in furrows 75 cm apart, with 30 cm between tubers. Set each tuber about 10 cm deep with the sprouts facing up, then cover with soil.'),
      facts: [{ value: '75', unit: 'cm', label: t('kati ya mistari', 'between rows') }, { value: '30', unit: 'cm', label: t('kati ya viazi', 'between tubers') }, { value: '10', unit: 'cm', label: t('kina', 'depth') }],
      spacing: { row: 75, plant: 30 },
      steps: [
        { icon: 'ruler', text: t('Pima mitaro ya sm 10 hadi 15 kina, sm 75 kati yake.', 'Mark furrows 10 to 15 cm deep, 75 cm apart.') },
        { icon: 'sprout', text: t('Weka kiazi kila sm 30, machipukizi juu.', 'Place a tuber every 30 cm, sprouts up.') },
        { icon: 'shovel', text: t('Funika kwa udongo laini bila kuvunja machipukizi.', 'Cover with loose soil without breaking the sprouts.') },
      ],
      sources: [S.shepPotatoCal, S.kalroSeed, S.kalroWare],
    }] },
    { id: 'care', phase: 'growing', order: 4, name: t('Kutunza', 'Crop care'), lessons: [{
      id: 'potato-care-1', minutes: 3, scene: 'care',
      title: t('Palilia na pandisha udongo', 'Weed and earth up'),
      body: t('Mimea inapokua, palilia na pandisha udongo kwenye mistari hadi kuwe na matuta ya karibu sentimita 25. Matuta huzuia viazi kuwa kijani kwa jua na hulinda dhidi ya wadudu.',
        'As the plants grow, weed and pull soil up along the rows until you have ridges about 25 cm high. Ridges stop tubers turning green in the sun and protect them from pests.'),
      facts: [{ value: '25', unit: 'cm', label: t('urefu wa tuta', 'ridge height') }, { value: '2', label: t('palizi: pandisha udongo kwenye ya pili', 'weedings: earth up at the second') }],
      steps: [
        { icon: 'shovel', text: t('Palizi ya kwanza mimea ikiota vizuri.', 'First weeding once the plants are up.') },
        { icon: 'sprout', text: t('Palizi ya pili: pandisha udongo kufunika viazi.', 'Second weeding: pull up soil to cover the tubers.') },
        { icon: 'eye', text: t('Kagua kila wiki dalili za ukungu na mnyauko.', 'Check every week for blight and wilt.') },
      ],
      dodont: { do: [t('Funika viazi vinavyoonekana juu ya udongo.', 'Cover any tubers showing above the soil.')], dont: [t('Usiache viazi wazi kwenye jua: huwa kijani na havifai kuliwa.', 'Do not leave tubers exposed: they turn green and are not fit to eat.')] },
      sources: [S.kalroWare, S.nationPotato],
    }] },
    { id: 'pests', phase: 'growing', order: 5, name: t('Magonjwa', 'Diseases'), lessons: [{
      id: 'potato-pests-1', minutes: 5, scene: 'pest',
      title: t('Ukungu wa viazi na mnyauko', 'Late blight and bacterial wilt'),
      body: t('Magonjwa mawili makubwa. Ukungu (late blight) huenea haraka msimu wa baridi na mvua; aina kama Shangi huathirika zaidi. Mnyauko (bacterial wilt) hauna dawa: mmea hunyauka ukiwa bado kijani. Kuthibitisha, kata shina na uliweke kwenye glasi ya maji: maji meupe kama maziwa yakitoka ndani ya dakika chache, ni mnyauko.',
        'Two big diseases. Late blight spreads fast in cool, wet seasons; varieties like Shangi are more affected. Bacterial wilt has no cure: the plant wilts while still green. To check, cut a stem and hold it in a glass of water: if milky strands stream out within a few minutes, it is wilt.'),
      facts: [{ value: '0', label: t('dawa za kutibu mnyauko', 'pesticides that cure wilt') }, { value: '5', unit: 'min', label: t('kipimo cha glasi ya maji', 'glass of water test') }],
      steps: [
        { icon: 'eye', text: t('Kagua shamba kila wiki, hasa wakati wa baridi na mvua.', 'Scout every week, especially in cool, wet weather.') },
        { icon: 'drop', text: t('Mmea ukinyauka: fanya kipimo cha glasi ya maji.', 'If a plant wilts: do the glass of water test.') },
        { icon: 'x', text: t('Ng\'oa mmea wenye mnyauko pamoja na viazi vyake na uutoe shambani.', 'Uproot a wilted plant with its tubers and take it out of the field.') },
        { icon: 'chat', text: t('Mwambie TA wako mapema kuhusu ukungu au mnyauko.', 'Tell your TA early about blight or wilt.') },
      ],
      dodont: { do: [t('Panda aina zinazostahimili ukungu zaidi pale zinapopatikana.', 'Plant more blight-resistant varieties where available.'), PPE], dont: [t('Usihamishe udongo au maji kutoka shamba lenye mnyauko kwa viatu au zana.', 'Do not carry soil or water from a wilt field on boots or tools.')] },
      sources: [S.nationWilt, S.blightKenya, S.shepPotato, S.cipFarm],
    }] },
    { id: 'harvest', phase: 'harvest', order: 6, name: t('Kuvuna na kuhifadhi', 'Harvest and storage'), lessons: [{
      id: 'potato-harvest-1', minutes: 4, scene: 'store',
      title: t('Vuna kwa uangalifu, hifadhi gizani', 'Harvest with care, store in the dark'),
      body: t('Kata majani karibu na ardhi wiki mbili hivi kabla ya kuvuna (wiki moja wakati wa joto) ili ngozi ya viazi ikomae. Vuna bila kukata viazi. Hifadhi mahali penye baridi, giza na hewa ya kutosha: mwanga huvifanya kuwa kijani. Viazi vya mbegu ndivyo pekee huhifadhiwa kwenye mwanga hafifu (diffused light store).',
        'Cut the leaves close to the ground about two weeks before harvest (one week in warm weather) so the skins set. Dig without cutting the tubers. Store ware potatoes cool, dark and well aired: light turns them green. Only seed potatoes go in a diffused light store.'),
      facts: [{ value: '2', unit: t('wiki', 'wk'), label: t('kata majani kabla ya kuvuna', 'cut leaves before harvest') }, { value: '0', label: t('mwanga kwa viazi vya kula', 'light for eating potatoes') }],
      timeline: { total: 16, unit: t('wiki', 'weeks'), marks: [{ at: 0, label: t('Kupanda', 'Plant') }, { at: 3, label: t('Palizi 1', 'Weed 1') }, { at: 6, label: t('Pandisha udongo', 'Earth up') }, { at: 14, label: t('Kata majani', 'Cut leaves') }, { at: 16, label: t('Vuna', 'Harvest'), harvest: true }] },
      steps: [
        { icon: 'cut', text: t('Kata majani karibu na ardhi wiki 2 kabla.', 'Cut the leaves at ground level 2 weeks before.') },
        { icon: 'basket', text: t('Vuna siku kavu; panga viazi vilivyokatwa au vilivyooza pembeni.', 'Dig on a dry day; sort out cut or rotting tubers.') },
        { icon: 'store', text: t('Hifadhi gizani, baridi, na hewa ya kutosha.', 'Store dark, cool and well aired.') },
      ],
      dodont: { do: [t('Tumia magunia safi.', 'Use clean bags.')], dont: [t('Usiuze wala kula viazi vya kijani.', 'Do not sell or eat green potatoes.')] },
      sources: [S.cipSeed, S.nationStore, S.cipStore, S.kalroStore],
    }] },
  ],
  test: { id: 'potato-test-1', questions: [
    { id: 'potato-q1', topic: 'land_prep', text: t('Ni misimu mingapi angalau bila viazi kabla ya kupanda viazi tena shamba hilo?', 'At least how many seasons without potato before planting potato again in a field?'), options: [t('Msimu 1', '1 season'), t('Misimu 3', '3 seasons'), t('Hakuna haja ya kusubiri', 'No need to wait')], answer: 1, explain: t('Mzunguko wa misimu 3+ hupunguza mnyauko na wadudu udongoni.', 'A 3+ season rotation reduces wilt and pests in the soil.') },
    { id: 'potato-q2', topic: 'land_prep', text: t('Ni zao gani SI zuri kupanda kabla ya viazi?', 'Which crop is NOT good to plant before potato?'), options: [t('Mahindi', 'Maize'), t('Maharagwe', 'Beans'), t('Nyanya', 'Tomato')], answer: 2, explain: t('Nyanya ni jamii moja na viazi na hubeba mnyauko.', 'Tomato is in the potato family and carries wilt.') },
    { id: 'potato-q3', topic: 'seed', text: t('Kiazi kizuri cha mbegu kina machipukizi mangapi?', 'A good seed tuber has how many sprouts?'), options: [t('Hakuna', 'None'), t('4 au zaidi, mafupi na yenye nguvu', '4 or more, short and strong'), t('Marefu sana', 'Very long ones')], answer: 1, explain: t('Viazi vilivyochipua vizuri huota haraka na sawasawa.', 'Well sprouted tubers come up fast and evenly.') },
    { id: 'potato-q4', topic: 'planting', text: t('Nafasi ipi inapendekezwa?', 'Which spacing is recommended?'), options: [t('sm 75 × 30', '75 × 30 cm'), t('sm 30 × 10', '30 × 10 cm'), t('sm 150 × 100', '150 × 100 cm')], answer: 0, explain: t('sm 75 kati ya mistari, sm 30 kati ya viazi.', '75 cm between rows, 30 cm between tubers.') },
    { id: 'potato-q5', topic: 'pests', text: t('Shina lililokatwa likitoa maji meupe kama maziwa kwenye glasi ya maji, ni nini?', 'A cut stem streams milky liquid in a glass of water. What is it?'), options: [t('Ukame', 'Drought'), t('Mnyauko (bacterial wilt)', 'Bacterial wilt'), t('Upungufu wa mbolea', 'Lack of fertilizer')], answer: 1, explain: t('Ng\'oa mmea na viazi vyake na umwambie TA.', 'Uproot the plant and its tubers and tell your TA.') },
    { id: 'potato-q6', topic: 'harvest', text: t('Viazi vya kula vihifadhiwe vipi?', 'How should eating potatoes be stored?'), options: [t('Juani ili vikauke', 'In the sun to dry'), t('Gizani, baridi, hewa ya kutosha', 'Dark, cool, well aired'), t('Kwenye mfuko wa plastiki uliofungwa juani', 'In a closed plastic bag in the sun')], answer: 1, explain: t('Mwanga huvifanya viazi kuwa kijani na visivyofaa kuliwa.', 'Light turns potatoes green and unfit to eat.') },
  ] },
};

// ---------------------------------------------------------------- managu (African nightshade)
const nightshade = {
  id: 'nightshade', name: t('Managu', 'Managu (African nightshade)'), regions: ['Mount Kenya', 'Coast'], status: 'draft', art: 'nightshade',
  stages: [
    { id: 'nursery', phase: 'planting', order: 1, name: t('Kitalu', 'Nursery'), lessons: [{
      id: 'nightshade-nursery-1', minutes: 3, scene: 'nursery',
      title: t('Anzisha kitalu', 'Start a nursery'),
      body: t('Managu hupandwa kwa mbegu. Lainisha udongo wa kitalu na uongeze samadi iliyooza. Managu ni jamii ya viazi na nyanya, kwa hiyo usiweke kitalu mahali palipokuwa na mazao hayo miaka 3 iliyopita.',
        'Managu grows from seed. Loosen the nursery soil and add well-rotted manure. Managu is in the same family as potato and tomato, so do not put the nursery where those crops grew in the last 3 years.'),
      facts: [{ value: '6', label: t('majani halisi kabla ya kupandikiza', 'true leaves before transplanting') }, { value: '10–15', unit: 'cm', label: t('urefu wa mche', 'seedling height') }],
      steps: [
        { icon: 'manure', text: t('Changanya samadi iliyooza kwenye kitalu.', 'Mix well-rotted manure into the bed.') },
        { icon: 'sprout', text: t('Panda mbegu kwenye mistari midogo, funika kidogo.', 'Sow in shallow drills, cover lightly.') },
        { icon: 'drop', text: t('Mwagilia kidogo kila siku asubuhi au jioni.', 'Water lightly every morning or evening.') },
      ],
      dodont: { do: [t('Tumia mbegu kutoka kwa wauzaji wanaoaminika.', 'Use seed from a trusted supplier.')], dont: [t('Usiweke kitalu mahali palipokuwa na viazi, nyanya au pilipili.', 'Do not put the nursery where potato, tomato or pepper grew.')] },
      sources: [S.infonetNs, S.shepNs],
    }] },
    { id: 'transplanting', phase: 'planting', order: 2, name: t('Kupandikiza', 'Transplanting'), lessons: [{
      id: 'nightshade-transplanting-1', minutes: 3, scene: 'plant',
      title: t('Pandikiza kwa nafasi sahihi', 'Transplant at the right spacing'),
      body: t('Pandikiza mche ukiwa na urefu wa sm 10 hadi 15 na majani halisi 6. Weka samadi wiki 1 hadi 2 kabla. Nafasi ya kawaida ni sm 40 kati ya mistari na sm 20 kati ya mimea. Ukipanga kung\'oa mmea mzima mapema, unaweza kupanda karibu zaidi.',
        'Transplant when seedlings are 10 to 15 cm tall with 6 true leaves. Apply manure 1 to 2 weeks before. A standard spacing is 40 cm between rows and 20 cm between plants. If you will uproot whole plants early, you can plant closer.'),
      facts: [{ value: '40', unit: 'cm', label: t('kati ya mistari', 'between rows') }, { value: '20', unit: 'cm', label: t('kati ya mimea', 'between plants') }],
      spacing: { row: 40, plant: 20 },
      steps: [
        { icon: 'manure', text: t('Weka samadi wiki 1–2 kabla ya kupandikiza.', 'Add manure 1–2 weeks before transplanting.') },
        { icon: 'sun', text: t('Pandikiza asubuhi, jioni au siku ya mawingu.', 'Transplant in the morning, evening or on a cloudy day.') },
        { icon: 'drop', text: t('Mwagilia mara baada ya kupandikiza.', 'Water straight after transplanting.') },
      ],
      sources: [S.infonetNs, S.shepNs, S.worldvegNs],
    }] },
    { id: 'care', phase: 'growing', order: 3, name: t('Kutunza', 'Crop care'), lessons: [{
      id: 'nightshade-care-1', minutes: 3, scene: 'care',
      title: t('Kata ncha, mimea itoe matawi', 'Pinch the tips for more branches'),
      body: t('Kata ncha ya shina kuu na ya matawi sm 5 hadi 10 kutoka juu ili mmea utoe matawi mengi ya majani. Ondoa maua ikiwa unataka majani. Ongeza mbolea ya nitrojeni kila wiki mbili au baada ya kila mavuno ya pili, lakini usizidishe: nitrojeni nyingi huleta magonjwa.',
        'Cut the tips of the main stem and branches 5 to 10 cm from the top so the plant makes more leafy side shoots. Remove flowers if you want leaves. Top-dress with nitrogen every two weeks or after every second harvest, but do not overdo it: too much nitrogen invites disease.'),
      facts: [{ value: '5–10', unit: 'cm', label: t('kata kutoka ncha', 'cut from the tip') }, { value: '2', unit: t('wiki', 'wk'), label: t('mbolea ya juu', 'top-dressing interval') }],
      steps: [
        { icon: 'cut', text: t('Kata ncha ili kupata matawi.', 'Pinch tips to get side shoots.') },
        { icon: 'shovel', text: t('Palilia mapema; magugu hushindana na managu.', 'Weed early; weeds compete with managu.') },
        { icon: 'drop', text: t('Mwagilia mara kwa mara wakati wa kiangazi.', 'Water regularly in dry spells.') },
      ],
      sources: [S.worldvegNs2, S.standardNs],
    }] },
    { id: 'harvest', phase: 'harvest', order: 4, name: t('Kuvuna', 'Harvesting'), lessons: [{
      id: 'nightshade-harvest-1', minutes: 3, scene: 'harvest',
      title: t('Vuna kila wiki', 'Harvest every week'),
      body: t('Mavuno ya kwanza ni wiki 5 hivi baada ya kupandikiza. Vuna machipukizi laini mara 1 hadi 3 kwa wiki, ukiacha angalau sm 10 ya shina ili lichipue tena. Majani ya ziada yanaweza kukaushwa kivulini juu ya majani ya migomba.',
        'The first harvest is about 5 weeks after transplanting. Pick tender shoots 1 to 3 times a week, leaving at least 10 cm of stem so it regrows. Extra leaves can be dried on banana leaves.'),
      facts: [{ value: '5', unit: t('wiki', 'wk'), label: t('hadi mavuno ya kwanza', 'to first harvest') }, { value: '10', unit: 'cm', label: t('acha shina', 'stem to leave') }],
      timeline: { total: 12, unit: t('wiki', 'weeks'), marks: [{ at: 0, label: t('Pandikiza', 'Transplant') }, { at: 2, label: t('Kata ncha', 'Pinch') }, { at: 5, label: t('Mavuno 1', 'Harvest 1'), harvest: true }, { at: 12, label: t('Vuna kila wiki', 'Keep picking'), harvest: true }] },
      steps: [
        { icon: 'cut', text: t('Vuna machipukizi laini, acha sm 10 ya shina.', 'Pick tender shoots, leave 10 cm of stem.') },
        { icon: 'basket', text: t('Vuna asubuhi wakati ni baridi.', 'Harvest in the cool morning.') },
        { icon: 'sun', text: t('Kausha majani ya ziada juu ya majani ya migomba.', 'Dry extra leaves on banana leaves.') },
      ],
      sources: [S.echoNs, S.infonetNs, S.standardNs],
    }] },
  ],
  test: { id: 'nightshade-test-1', questions: [
    { id: 'nightshade-q1', topic: 'nursery', text: t('Kwa nini usiweke kitalu cha managu mahali palipokuwa na viazi au nyanya?', 'Why not put a managu nursery where potato or tomato grew?'), options: [t('Ni jamii moja: hushiriki magonjwa', 'Same family: they share diseases'), t('Udongo ni mgumu', 'The soil is hard'), t('Hakuna sababu', 'No reason')], answer: 0, explain: t('Managu, viazi na nyanya hushiriki magonjwa kama mnyauko.', 'Managu, potato and tomato share diseases such as wilt.') },
    { id: 'nightshade-q2', topic: 'transplanting', text: t('Mche wa managu uko tayari kupandikizwa lini?', 'When is a managu seedling ready to transplant?'), options: [t('Siku 3 baada ya kuota', '3 days after germination'), t('sm 10–15, majani halisi 6', '10–15 cm, 6 true leaves'), t('Ukishatoa maua', 'Once it flowers')], answer: 1, explain: t('Mche wenye nguvu hustahimili kupandikizwa.', 'A strong seedling survives transplanting.') },
    { id: 'nightshade-q3', topic: 'transplanting', text: t('Nafasi ya kawaida ya managu ni ipi?', 'What is a standard managu spacing?'), options: [t('sm 40 × 20', '40 × 20 cm'), t('sm 75 × 30', '75 × 30 cm'), t('sm 5 × 5', '5 × 5 cm')], answer: 0, explain: t('sm 40 kati ya mistari, sm 20 kati ya mimea.', '40 cm between rows, 20 cm between plants.') },
    { id: 'nightshade-q4', topic: 'care', text: t('Kukata ncha ya managu husaidia nini?', 'What does pinching managu tips do?'), options: [t('Huua mmea', 'Kills the plant'), t('Huleta matawi mengi ya majani', 'Gives more leafy side shoots'), t('Huongeza maua', 'Makes more flowers')], answer: 1, explain: t('Matawi mengi = majani mengi ya kuvuna.', 'More shoots = more leaves to harvest.') },
    { id: 'nightshade-q5', topic: 'care', text: t('Nitrojeni nyingi mno husababisha nini?', 'What does too much nitrogen cause?'), options: [t('Mimea hushambuliwa zaidi na magonjwa', 'Plants get more disease'), t('Hakuna kitu', 'Nothing'), t('Mavuno huisha', 'Harvest stops')], answer: 0, explain: t('Weka mbolea ya juu kwa kiasi.', 'Top-dress in moderation.') },
    { id: 'nightshade-q6', topic: 'harvest', text: t('Ukivuna, acha shina la urefu gani?', 'When harvesting, how much stem do you leave?'), options: [t('Hakuna', 'None'), t('Angalau sm 10', 'At least 10 cm'), t('Ng\'oa mmea wote kila mara', 'Uproot every time')], answer: 1, explain: t('Shina lililobaki huchipua tena kwa mavuno yajayo.', 'The stem left behind regrows for the next harvest.') },
  ] },
};

// ---------------------------------------------------------------- sukuma wiki (kale)
const kale = {
  id: 'kale', name: t('Sukuma wiki', 'Kale (sukuma wiki)'), regions: ['Mount Kenya', 'Coast'], status: 'draft', art: 'kale',
  stages: [
    { id: 'nursery', phase: 'planting', order: 1, name: t('Kitalu', 'Nursery'), lessons: [{
      id: 'kale-nursery-1', minutes: 3, scene: 'nursery',
      title: t('Kitalu chenye afya', 'A healthy nursery'),
      body: t('Tengeneza kitalu cha upana wa mita 1. Chora mistari ya kina cha sm 2, nafasi ya sm 10 hadi 15. Weka kitalu mbali na shamba la sukuma la zamani ili nondo (diamondback moth) wasihamie miche.',
        'Make a nursery bed 1 m wide. Draw drills 2 cm deep and 10 to 15 cm apart. Keep the nursery away from old kale fields so diamondback moth does not move onto the seedlings.'),
      facts: [{ value: '1', unit: 'm', label: t('upana wa kitalu', 'bed width') }, { value: '2', unit: 'cm', label: t('kina cha mstari', 'drill depth') }, { value: '4–6', unit: t('wiki', 'wk'), label: t('hadi kupandikiza', 'to transplant') }],
      steps: [
        { icon: 'ruler', text: t('Mistari ya sm 2 kina, sm 10–15 kati yake.', 'Drills 2 cm deep, 10–15 cm apart.') },
        { icon: 'drop', text: t('Mwagilia kwa kiasi. Maji mengi huozesha miche (damping-off).', 'Water moderately. Too much water rots seedlings (damping-off).') },
        { icon: 'sun', text: t('Punguza maji wiki 1–2 kabla ya kupandikiza ili miche ikomae.', 'Cut back water 1–2 weeks before transplanting to harden seedlings.') },
      ],
      sources: [S.shepKale, S.shepCabbage],
    }] },
    { id: 'transplanting', phase: 'planting', order: 2, name: t('Kupandikiza', 'Transplanting'), lessons: [{
      id: 'kale-transplanting-1', minutes: 3, scene: 'plant',
      title: t('Pandikiza miche safi tu', 'Transplant only clean seedlings'),
      body: t('Miche iko tayari baada ya wiki 4 hadi 6, ikiwa na majani 3 hadi 4. Pandikiza kwa nafasi ya sm 60 kati ya mistari na sm 40 hadi 60 kati ya mimea, kulingana na aina. Chagua miche isiyo na mayai, viwavi wala vifukofuko vya wadudu.',
        'Seedlings are ready after 4 to 6 weeks, with 3 to 4 leaves. Transplant at 60 cm between rows and 40 to 60 cm between plants, depending on the variety. Choose seedlings free of pest eggs, caterpillars and pupae.'),
      facts: [{ value: '60', unit: 'cm', label: t('kati ya mistari', 'between rows') }, { value: '40–60', unit: 'cm', label: t('kati ya mimea', 'between plants') }],
      spacing: { row: 60, plant: 45 },
      steps: [
        { icon: 'eye', text: t('Kagua kila mche: hakuna mayai wala viwavi.', 'Check every seedling: no eggs or caterpillars.') },
        { icon: 'sun', text: t('Pandikiza asubuhi, jioni au siku ya mawingu.', 'Transplant early morning, evening or on a cloudy day.') },
        { icon: 'drop', text: t('Mwagilia mara baada ya kupandikiza.', 'Water straight after transplanting.') },
      ],
      sources: [S.shepKale, S.shepKale2],
    }] },
    { id: 'pests', phase: 'growing', order: 3, name: t('Wadudu', 'Pests'), lessons: [{
      id: 'kale-pests-1', minutes: 4, scene: 'pest',
      title: t('Nondo na vidukari', 'Diamondback moth and aphids'),
      body: t('Nondo (diamondback moth) na vidukari (aphids) ndio wadudu wakuu wa sukuma. Nondo huongezeka haraka wakati wa joto. Kupanda sukuma pamoja na nyanya, dania (coriander) au mgagani (cleome) hupunguza mayai ya nondo. Mabua yaliyochubuliwa wakati wa kuvuna huvutia vidukari.',
        'Diamondback moth and aphids are the main kale pests. The moth multiplies fast in warm weather. Growing kale with tomato, coriander or cleome (saget) reduces moth eggs. Stems bruised during harvest attract aphids.'),
      facts: [{ value: '3', label: t('mimea rafiki: nyanya, dania, mgagani', 'companions: tomato, coriander, cleome') }],
      steps: [
        { icon: 'eye', text: t('Kagua upande wa chini wa majani kila wiki.', 'Check under the leaves every week.') },
        { icon: 'sprout', text: t('Changanya mistari ya dania au mgagani shambani.', 'Mix in rows of coriander or cleome.') },
        { icon: 'x', text: t('Ondoa na uharibu mabaki ya mazao baada ya kuvuna.', 'Remove and destroy crop leftovers after harvest.') },
        { icon: 'chat', text: t('Wadudu wakizidi, muulize TA wako.', 'If pests get out of hand, ask your TA.') },
      ],
      dodont: { do: [PPE], dont: [t('Usinyunyizie dawa ile ile kila mara: wadudu huzoea.', 'Do not spray the same product every time: pests become resistant.')] },
      sources: [S.icipeDbm, S.shepKale2, S.kenyanewsKale],
    }] },
    { id: 'harvest', phase: 'harvest', order: 4, name: t('Kuvuna', 'Harvesting'), lessons: [{
      id: 'kale-harvest-1', minutes: 3, scene: 'harvest',
      title: t('Vuna majani ya chini, linda ncha', 'Pick the lower leaves, protect the tip'),
      body: t('Mavuno ya kwanza ni wiki 4 hivi baada ya kupandikiza (siku 45 kwa aina nyingine). Vuna majani ya nje au ya chini yakiwa sm 20 hadi 25. Usiguse ncha inayokua. Acha kipande cha bua cha sm 2 kianguke chenyewe: kubandua bua huchubua shina na kuleta vidukari.',
        'The first harvest is about 4 weeks after transplanting (45 days for some varieties). Pick the outer or lower leaves at 20 to 25 cm long. Do not damage the growing tip. Leave a 2 cm piece of leaf stalk to drop on its own: tearing it off bruises the stem and invites aphids.'),
      facts: [{ value: '4', unit: t('wiki', 'wk'), label: t('hadi mavuno ya kwanza', 'to first harvest') }, { value: '20–25', unit: 'cm', label: t('urefu wa jani', 'leaf length') }, { value: '2', unit: 'cm', label: t('acha bua', 'stalk to leave') }],
      timeline: { total: 12, unit: t('wiki', 'weeks'), marks: [{ at: 0, label: t('Pandikiza', 'Transplant') }, { at: 2, label: t('Palizi', 'Weed') }, { at: 4, label: t('Mavuno 1', 'Harvest 1'), harvest: true }, { at: 12, label: t('Vuna kila wiki', 'Keep picking'), harvest: true }] },
      steps: [
        { icon: 'cut', text: t('Kata jani, acha sm 2 ya bua.', 'Cut the leaf, leave 2 cm of stalk.') },
        { icon: 'sprout', text: t('Usiguse ncha inayokua.', 'Never touch the growing tip.') },
        { icon: 'basket', text: t('Usivune mapema mno wala kuchelewa: majani huzeeka.', 'Not too early, not too late: leaves get old.') },
      ],
      sources: [S.nationKale, S.kenyanewsKale, S.plantvillageKale, S.shepKale],
    }] },
  ],
  test: { id: 'kale-test-1', questions: [
    { id: 'kale-q1', topic: 'nursery', text: t('Maji mengi kwenye kitalu husababisha nini?', 'What does too much water in the nursery cause?'), options: [t('Miche kuoza (damping-off)', 'Seedlings rot (damping-off)'), t('Miche hukua haraka', 'Faster growth'), t('Hakuna', 'Nothing')], answer: 0, explain: t('Mwagilia kwa kiasi.', 'Water moderately.') },
    { id: 'kale-q2', topic: 'nursery', text: t('Kwa nini upunguze maji wiki 1–2 kabla ya kupandikiza?', 'Why cut back water 1–2 weeks before transplanting?'), options: [t('Kuokoa maji', 'To save water'), t('Kukomaza miche (hardening)', 'To harden the seedlings'), t('Kuua magugu', 'To kill weeds')], answer: 1, explain: t('Miche iliyokomaa hustahimili shamba.', 'Hardened seedlings cope better in the field.') },
    { id: 'kale-q3', topic: 'transplanting', text: t('Nafasi ya sukuma kati ya mistari ni?', 'Kale spacing between rows is?'), options: [t('sm 20', '20 cm'), t('sm 60', '60 cm'), t('sm 150', '150 cm')], answer: 1, explain: t('sm 60 kati ya mistari, sm 40–60 kati ya mimea.', '60 cm between rows, 40–60 cm between plants.') },
    { id: 'kale-q4', topic: 'pests', text: t('Mmea upi rafiki hupunguza mayai ya nondo?', 'Which companion plant reduces moth eggs?'), options: [t('Dania (coriander)', 'Coriander'), t('Viazi', 'Potato'), t('Hakuna', 'None')], answer: 0, explain: t('Nyanya, dania na mgagani hupunguza mayai ya nondo.', 'Tomato, coriander and cleome reduce moth eggs.') },
    { id: 'kale-q5', topic: 'harvest', text: t('Ukivuna sukuma, unavuna majani yapi?', 'Which kale leaves do you pick?'), options: [t('Ncha inayokua', 'The growing tip'), t('Majani ya nje au ya chini', 'The outer or lower leaves'), t('Yote kwa pamoja', 'All at once')], answer: 1, explain: t('Linda ncha ili mmea uendelee kutoa majani.', 'Protect the tip so the plant keeps producing.') },
    { id: 'kale-q6', topic: 'harvest', text: t('Kwa nini uache bua la sm 2 kwenye shina?', 'Why leave a 2 cm stalk on the stem?'), options: [t('Huzuia kuchubua shina na vidukari', 'Avoids bruising and aphids'), t('Ni nzuri kwa sura', 'It looks nice'), t('Huongeza uzito', 'Adds weight')], answer: 0, explain: t('Bua huanguka lenyewe bila kuumiza shina.', 'The stalk drops on its own without hurting the stem.') },
  ] },
};

// ---------------------------------------------------------------- cabbage
const cabbage = {
  id: 'cabbage', name: t('Kabichi', 'Cabbage'), regions: ['Mount Kenya', 'Coast'], status: 'draft', art: 'cabbage',
  stages: [
    { id: 'nursery', phase: 'planting', order: 1, name: t('Kitalu', 'Nursery'), lessons: [{
      id: 'cabbage-nursery-1', minutes: 3, scene: 'nursery',
      title: t('Kitalu bila kuoza', 'A nursery without rot'),
      body: t('Kitalu cha upana wa mita 1, mistari ya sm 2 kina na nafasi ya sm 10 hadi 15. Usimwagilie kupita kiasi: miche huoza (damping-off). Komaza miche kwa kupunguza maji wiki 1 hadi 2 kabla ya kupandikiza.',
        'A nursery bed 1 m wide, drills 2 cm deep and 10 to 15 cm apart. Do not over-water: seedlings rot (damping-off). Harden the seedlings by cutting back water 1 to 2 weeks before transplanting.'),
      facts: [{ value: '1', unit: 'm', label: t('upana wa kitalu', 'bed width') }, { value: '1–2', unit: t('wiki', 'wk'), label: t('kukomaza miche', 'hardening') }],
      steps: [
        { icon: 'ruler', text: t('Mistari ya sm 2 kina, sm 10–15 kati yake.', 'Drills 2 cm deep, 10–15 cm apart.') },
        { icon: 'drop', text: t('Mwagilia kidogo, si kupita kiasi.', 'Water little, never too much.') },
        { icon: 'sun', text: t('Punguza maji wiki 1–2 kabla ya kupandikiza.', 'Cut back water 1–2 weeks before transplanting.') },
      ],
      sources: [S.shepCabbage],
    }] },
    { id: 'transplanting', phase: 'planting', order: 2, name: t('Kupandikiza', 'Transplanting'), lessons: [{
      id: 'cabbage-transplanting-1', minutes: 3, scene: 'plant',
      title: t('Nafasi kulingana na ukubwa wa kichwa', 'Spacing follows head size'),
      body: t('Aina zenye vichwa vikubwa: sm 60 × 60. Aina za vichwa vya wastani: sm 60 × 45. Pandikiza asubuhi au jioni ili miche isinyauke.',
        'Large-headed varieties: 60 × 60 cm. Medium heads: 60 × 45 cm. Transplant in the early morning or late evening so the seedlings do not wilt.'),
      facts: [{ value: '60 × 60', unit: 'cm', label: t('vichwa vikubwa', 'large heads') }, { value: '60 × 45', unit: 'cm', label: t('vichwa vya wastani', 'medium heads') }],
      spacing: { row: 60, plant: 60 },
      steps: [
        { icon: 'ruler', text: t('Angalia pakiti ya mbegu kwa ukubwa wa kichwa.', 'Check the seed packet for head size.') },
        { icon: 'sun', text: t('Pandikiza wakati wa baridi wa siku.', 'Transplant in the cool part of the day.') },
        { icon: 'drop', text: t('Mwagilia mara baada ya kupandikiza.', 'Water straight after transplanting.') },
      ],
      sources: [S.shepCabbage, S.nationCabbage],
    }] },
    { id: 'pests', phase: 'growing', order: 3, name: t('Magonjwa na wadudu', 'Pests and diseases'), lessons: [{
      id: 'cabbage-pests-1', minutes: 4, scene: 'pest',
      title: t('Kuoza kweusi (black rot) na nondo', 'Black rot and diamondback moth'),
      body: t('Black rot ni ugonjwa wa bakteria unaobebwa na mbegu, udongo na mabaki ya mazao, na huenea wakati wa unyevu. Kinga: usafi wa shamba (choma au ondoa mabaki), aina zinazostahimili, na mzunguko wa angalau miaka 3 bila kabichi au sukuma. Nondo hushambulia kabichi kama sukuma.',
        'Black rot is a bacterial disease carried by seed, soil and crop debris, and it spreads in wet weather. Prevent it with field hygiene (remove or burn debris), resistant varieties and a rotation of at least 3 years without cabbage or kale. Diamondback moth attacks cabbage just like kale.'),
      facts: [{ value: '3+', unit: t('miaka', 'yrs'), label: t('mzunguko bila kabichi/sukuma', 'rotation without cabbage/kale') }],
      steps: [
        { icon: 'x', text: t('Ondoa na uharibu mabaki ya mazao.', 'Remove and destroy crop debris.') },
        { icon: 'rotate', text: t('Zungusha: miaka 3 bila jamii ya kabichi.', 'Rotate: 3 years without the cabbage family.') },
        { icon: 'tick', text: t('Chagua aina zinazostahimili black rot.', 'Choose varieties that resist black rot.') },
        { icon: 'chat', text: t('Ukiona dalili, mwambie TA wako.', 'If you see signs, tell your TA.') },
      ],
      dodont: { do: [PPE], dont: [t('Usifanye kazi shambani majani yakiwa na maji: bakteria huenea.', 'Do not work in the crop while leaves are wet: bacteria spread.')] },
      sources: [S.shepCabbage2, S.fiblCabbage, S.icipeDbm],
    }] },
    { id: 'harvest', phase: 'harvest', order: 4, name: t('Kuvuna', 'Harvesting'), lessons: [{
      id: 'cabbage-harvest-1', minutes: 3, scene: 'harvest',
      title: t('Vuna kichwa kikiwa kigumu', 'Harvest when the head is firm'),
      body: t('Kichwa kiko tayari kikiwa kigumu ukikibonyeza. Kulingana na aina, ni siku 55 hadi 130 baada ya kupandikiza. Vuna kabla hakijapasuka: kuchelewa siku chache tu huleta kupasuka na magonjwa. Mwagilia sawasawa; maji mengi ghafla baada ya ukame hupasua vichwa. Vuna asubuhi na uache majani 2 hadi 3 ya nje kulinda kichwa.',
        'A head is ready when it feels firm when you press it. Depending on the variety, that is 55 to 130 days after transplanting. Harvest before it splits: a delay of just a few days brings splitting and disease. Water evenly; a sudden heavy watering after a dry spell splits heads. Harvest in the morning and leave 2 to 3 outer leaves to protect the head.'),
      facts: [{ value: '55–130', unit: t('siku', 'days'), label: t('hadi kuvuna, kulingana na aina', 'to harvest, by variety') }, { value: '2–3', label: t('majani ya nje ya kulinda', 'wrapper leaves to keep') }],
      timeline: { total: 16, unit: t('wiki', 'weeks'), marks: [{ at: 0, label: t('Pandikiza', 'Transplant') }, { at: 3, label: t('Palizi', 'Weed') }, { at: 8, label: t('Aina za mapema', 'Early varieties'), harvest: true }, { at: 16, label: t('Aina za kuchelewa', 'Late varieties'), harvest: true }] },
      steps: [
        { icon: 'eye', text: t('Bonyeza kichwa: kigumu = tayari.', 'Press the head: firm = ready.') },
        { icon: 'cut', text: t('Kata asubuhi, acha majani 2–3 ya nje.', 'Cut in the morning, keep 2–3 outer leaves.') },
        { icon: 'basket', text: t('Vuna vichwa vilivyopasuka mara moja.', 'Harvest split heads straight away.') },
      ],
      sources: [S.standardCabbage, S.nhbCabbage, S.nationCabbage],
    }] },
  ],
  test: { id: 'cabbage-test-1', questions: [
    { id: 'cabbage-q1', topic: 'nursery', text: t('Kuoza kwa miche (damping-off) husababishwa zaidi na nini?', 'What mostly causes damping-off?'), options: [t('Maji mengi kupita kiasi', 'Too much water'), t('Jua', 'Sun'), t('Upepo', 'Wind')], answer: 0, explain: t('Mwagilia kidogo kitaluni.', 'Water lightly in the nursery.') },
    { id: 'cabbage-q2', topic: 'transplanting', text: t('Nafasi ya kabichi yenye vichwa vikubwa ni?', 'Spacing for large-headed cabbage?'), options: [t('sm 60 × 60', '60 × 60 cm'), t('sm 20 × 20', '20 × 20 cm'), t('sm 100 × 100', '100 × 100 cm')], answer: 0, explain: t('Vichwa vya wastani: sm 60 × 45.', 'Medium heads: 60 × 45 cm.') },
    { id: 'cabbage-q3', topic: 'pests', text: t('Black rot hubebwa na nini?', 'What carries black rot?'), options: [t('Mbegu, udongo na mabaki ya mazao', 'Seed, soil and crop debris'), t('Ndege', 'Birds'), t('Jua', 'Sunlight')], answer: 0, explain: t('Usafi na mzunguko wa miaka 3 hukinga.', 'Hygiene and a 3-year rotation protect the crop.') },
    { id: 'cabbage-q4', topic: 'pests', text: t('Mzunguko wa black rot ni angalau miaka mingapi bila jamii ya kabichi?', 'Black rot rotation: at least how many years without the cabbage family?'), options: [t('Mwaka 1', '1 year'), t('Miaka 3', '3 years'), t('Hakuna haja', 'Not needed')], answer: 1, explain: t('Sukuma ni jamii ya kabichi pia.', 'Kale is in the cabbage family too.') },
    { id: 'cabbage-q5', topic: 'harvest', text: t('Utajuaje kichwa cha kabichi kiko tayari?', 'How do you know a cabbage head is ready?'), options: [t('Ni kigumu ukikibonyeza', 'It feels firm when pressed'), t('Kimepasuka', 'It has split'), t('Kina maua', 'It has flowers')], answer: 0, explain: t('Vuna kabla hakijapasuka.', 'Harvest before it splits.') },
    { id: 'cabbage-q6', topic: 'harvest', text: t('Ni nini husababisha vichwa kupasuka?', 'What makes heads split?'), options: [t('Kuchelewa kuvuna na maji mengi ghafla baada ya ukame', 'Late harvest and sudden heavy water after dry spell'), t('Kuvuna asubuhi', 'Harvesting in the morning'), t('Nafasi sahihi', 'Correct spacing')], answer: 0, explain: t('Mwagilia sawasawa na vuna kwa wakati.', 'Water evenly and harvest on time.') },
  ] },
};

export const curatedCrops = [potato, nightshade, kale, cabbage];
export const CURATED_ON = '2026-12-16';
