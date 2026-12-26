export type EraId =
  | '100'
  | '180'
  | '1150'
  | '1400'
  | '1683'
  | '1745'
  | '1870'
  | '2026';

export type CameraFocusId =
  | 'overview'
  | 'inner_city'
  | 'schonbrunn'
  | 'villages'
  | 'danube';

export interface CameraPreset {
  id: CameraFocusId;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

export interface HiddenFact {
  title: string;
  detail: string;
  location: string;
}

export interface NameEvolutionStep {
  period: string;
  name: string;
  origin: string;
  meaning: string;
  activeIn: EraId[];
}

export interface SchonbrunnPhase {
  year: string;
  title: string;
  architectOrRuler: string;
  summary: string;
  whyBuilt: string;
  surroundings: string;
  eraId: EraId;
}

export interface LandmarkRecord {
  id: string;
  name: string;
  historicalName: string;
  modernDistrict: string;
  position: [number, number];
  labelHeight: number;
  kind: 'core' | 'village' | 'palace' | 'monument' | 'modern';
  firstAppearsEra: EraId;
  peakEra?: EraId;
  summary: string;
  eraNotes: Partial<Record<EraId, string>>;
  hiddenDetail: string;
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
}

export interface HistoricalEra {
  id: EraId;
  year: number;
  shortLabel: string;
  eraTitle: string;
  cityName: string;
  nameNote: string;
  subtitle: string;
  areaHectares: number;
  areaLabel: string;
  populationLabel: string;
  populationValue: number;
  boundaryDescription: string;
  storyLead: string;
  storyParagraphs: string[];
  figureHighlight?: {
    name: string;
    years: string;
    role: string;
    note: string;
  };
  transportLabel: string;
  hiddenFacts: HiddenFact[];
  villageStatus: {
    name: string;
    historicalSpelling: string;
    status: string;
  }[];
  recommendedFocus: CameraFocusId;
  lightingMood: {
    sunColor: number;
    sunIntensity: number;
    sunPosition: [number, number, number];
    skyColor: number;
    groundColor: number;
    fogColor: number;
    fogDensity: number;
  };
}

export const CAMERA_PRESETS: CameraPreset[] = [
  {
    id: 'overview',
    label: 'Basin Overview',
    position: [-4, 64, 52],
    target: [-4, 1, -2],
  },
  {
    id: 'inner_city',
    label: 'First District',
    position: [4.5, 34, 18],
    target: [4.5, 1.2, -1],
  },
  {
    id: 'schonbrunn',
    label: 'Schönbrunn',
    position: [-33.5, 25, 48],
    target: [-33.5, 2, 25.5],
  },
  {
    id: 'villages',
    label: 'Gumpendorf & Penzing',
    position: [-22, 40, 34],
    target: [-22, 1.5, 9],
  },
  {
    id: 'danube',
    label: 'Danube Frontier',
    position: [18, 36, 12],
    target: [18, 1.5, -20],
  },
];

export const NAME_EVOLUTION: NameEvolutionStep[] = [
  {
    period: 'c. 500 BCE',
    name: 'Vedunia',
    origin: 'Celtic',
    meaning: 'Forest brook (referring to the Wien River tumbling out of the Wienerwald).',
    activeIn: [],
  },
  {
    period: 'c. 100–400 CE',
    name: 'Vindobona',
    origin: 'Celtic-Latin',
    meaning: 'Often interpreted as "White Base / Fair Fort" (vindo- "white, bright" + bona "base, settlement").',
    activeIn: ['100', '180'],
  },
  {
    period: '881 CE',
    name: 'Wenia',
    origin: 'Old High German',
    meaning: 'First recorded post-Roman name in the Salzburg Annals, shifting toward the river name.',
    activeIn: ['1150'],
  },
  {
    period: '12th–15th c.',
    name: 'Wienne / Wien',
    origin: 'Middle High German',
    meaning: 'Documented as "Wienne" in 1130 and gradually stabilized as "Wien".',
    activeIn: ['1400', '1683', '1745', '1870'],
  },
  {
    period: 'Modern Era',
    name: 'Wien / Vienna',
    origin: 'German / International',
    meaning: 'Wien locally; English "Vienna" preserves the Latinized medieval river form.',
    activeIn: ['2026'],
  },
];

export const SCHONBRUNN_TIMELINE: SchonbrunnPhase[] = [
  {
    year: '1569–1612',
    title: 'Katterburg Mill & the "Beautiful Spring"',
    architectOrRuler: 'Emperor Maximilian II & Matthias',
    summary:
      'Maximilian II acquired the floodplain manor of Katterburg—an old watermill estate with a walled pheasant garden and deer preserve along the Wien River.',
    whyBuilt:
      'A royal hunting ground close to Vienna. Legend holds that Emperor Matthias discovered an artesian well here in 1612 and called it the "Schöner Brunnen" (Beautiful Spring).',
    surroundings:
      'Mostly river meadows, oak woods, marshes, and the quiet rural villages of Penzing (across the Wien River) and Hietzing just to the west.',
    eraId: '1400',
  },
  {
    year: '1642–1683',
    title: 'Eleonora Gonzaga’s Lustschloss & Siege Ruins',
    architectOrRuler: 'Dowager Empress Eleonora Gonzaga',
    summary:
      'The first genuine pleasure palace bearing the name "Schönbrunn" was built beside the spring in 1642—only to be burned to stone shells during the 1683 Ottoman Siege.',
    whyBuilt:
      'A quiet aristocratic widow’s summer retreat for music, theater, and garden walks away from the fortified Hofburg.',
    surroundings:
      'Open fields leading back toward the bastion walls of Vienna, surrounded by devastated vineyards and farmsteads in Hietzing and Penzing during the 1683 siege.',
    eraId: '1683',
  },
  {
    year: '1696–1700',
    title: 'Fischer von Erlach’s Rival to Versailles',
    architectOrRuler: 'Emperor Leopold I & J. B. Fischer von Erlach',
    summary:
      'Fischer von Erlach first pitched a colossal hilltop palace meant to dwarf Louis XIV’s Versailles. Budget limits forced a smaller—yet still majestic—hunting palace in the valley.',
    whyBuilt:
      'Habsburg dynastic prestige after breaking the Ottoman threat: proof that Vienna stood as an equal imperial capital to Paris.',
    surroundings:
      'Newly planted axial avenues reaching out across former pasture toward the Wienerwald hills and the freshly rebuilt village of Hietzing.',
    eraId: '1745',
  },
  {
    year: '1743–1749',
    title: 'Maria Theresa’s Imperial Summer Court',
    architectOrRuler: 'Empress Maria Theresa & Nikolaus Pacassi',
    summary:
      'Maria Theresa transformed the hunting lodge into the dazzling 1,441-room Habsburg summer seat, clad in lime-ochre "Schönbrunn Yellow" to imitate costly gold leaf.',
    whyBuilt:
      'To house the enormous imperial household, court balls, visiting diplomats, and her sixteen children outside the cramped medieval Inner City.',
    surroundings:
      'Formal French parterre gardens, the octagonal Tiergarten menagerie (opened 1752, world’s oldest zoo), busy Penzing carriage inns, and silk-weaving Gumpendorf down the road.',
    eraId: '1745',
  },
  {
    year: '1775–1780',
    title: 'The Gloriette & Neptune Fountain',
    architectOrRuler: 'Johann Ferdinand Hetzendorf von Hohenberg',
    summary:
      'The hillcrest behind the gardens was crowned with the triumphal Gloriette colonnade—built in part from recycled stones of Maximilian II’s ruined Renaissance villa Neugebäude.',
    whyBuilt:
      'A monument to "Just War" and peace under Maria Theresa and Joseph II, doubling as a panoramic breakfast pavilion overlooking the entire city.',
    surroundings:
      'Hietzing became fashionable for aristocratic villas, while orchards and vineyards still framed the southern flank of the ridge.',
    eraId: '1870',
  },
  {
    year: '1918–2026',
    title: 'From Republic Property to UNESCO Heritage',
    architectOrRuler: 'Republic of Austria / UNESCO (1996)',
    summary:
      'After the end of the Habsburg monarchy in 1918, the palace became public property. Heavily bombed in 1945, it was meticulously restored and listed as UNESCO World Heritage in 1996.',
    whyBuilt:
      'Preserved today as Austria’s most visited cultural monument, botanical park, and living concert venue.',
    surroundings:
      'Fully absorbed into Vienna’s 13th district (Hietzing), bordered by Penzing (14th) across the Wien River and linked straight to the First District by the U4 line.',
    eraId: '2026',
  },
];

export const LANDMARKS: LandmarkRecord[] = [
  {
    id: 'vindobona_core',
    name: 'First District',
    historicalName: 'Vindobona / Innere Stadt',
    modernDistrict: 'District 1',
    position: [4, -2],
    labelHeight: 6.4,
    kind: 'core',
    firstAppearsEra: '100',
    summary:
      'The 18.5-hectare Roman legionary base that remained the living spine of Vienna for two millennia.',
    eraNotes: {
      '100': 'Square-cornered stone castrum of Legio XIII & X Gemina—literally "White Base" above the Danube.',
      '180': 'Imperial frontier headquarters where Marcus Aurelius spent his final campaign winters.',
      '1150': 'Babenberg ducal seat around Am Hof; walls expand south using Richard the Lionheart’s ransom silver.',
      '1400': 'Dense Gothic burgher city enclosed by stone walls and watchtowers.',
      '1683': 'Fortified with 11 brick star-bastions overlooking a wide, empty Glacis firing zone.',
      '1745': 'Baroque palaces crowd within the ramparts while the imperial family moves summers to Schönbrunn.',
      '1870': 'Walls demolished (1857); monumental Ringstraße replaces the old military Glacis.',
      '2026': 'Historic UNESCO core inside the Ringstraße, barely 0.7% of Vienna’s total modern area.',
    },
    hiddenDetail:
      'The gentle bend of the famous Graben shopping street preserves the exact line of the filled-in southern defensive ditch of the Roman fortress.',
    cameraPosition: [4, 24, 22],
    cameraTarget: [4, 2, -2],
  },
  {
    id: 'stephansdom',
    name: "St. Stephen's",
    historicalName: 'Stephansdom',
    modernDistrict: 'District 1',
    position: [5.2, 0.9],
    labelHeight: 16,
    kind: 'monument',
    firstAppearsEra: '1150',
    summary:
      'Vienna’s vertical compass point, rising from a 12th-century parish church outside the early Babenberg wall.',
    eraNotes: {
      '1150': 'Romanesque parish church built around 1147 deliberately outside the cramped Roman fortress footprint.',
      '1400': 'Gothic hall nave and the 136 m South Tower ("Steffl") dominate the Central European skyline.',
      '1683': 'Watchers atop the spire tracked Ottoman cannon batteries and fired signal rockets for the relief army.',
      '1745': 'Baroque altars added inside while medieval stone masonry endures.',
      '1870': 'Restored as the centerpiece of the unified Ringstraße skyline.',
      '2026': 'Roof mosaic holds roughly 230,000 glazed tiles; its giant Pummerin bell was recast from Ottoman cannons.',
    },
    hiddenDetail:
      'A Romanesque relief near the Giant’s Door and surviving metal iron-yard measuring bars embedded beside the portal served medieval market inspectors.',
    cameraPosition: [5.2, 18, 17],
    cameraTarget: [5.2, 4, 0.9],
  },
  {
    id: 'schonbrunn',
    name: 'Schönbrunn',
    historicalName: 'Katterburg / Lustschloss',
    modernDistrict: 'District 13 (Hietzing)',
    position: [-32.5, 22.8],
    labelHeight: 11.5,
    kind: 'palace',
    firstAppearsEra: '1400',
    summary:
      'From a modest medieval watermill manor ("Katterburg") to the 1,441-room Habsburg summer palace.',
    eraNotes: {
      '1400': 'Rural Katterburg mill estate and wooded hunting meadow beside the Wien River.',
      '1683': 'Empress Eleonora’s 1642 hunting lodge lies burned out after the Ottoman siege.',
      '1745': 'Maria Theresa completes the ochre-yellow palace, formal parterre gardens, and Neptune axis.',
      '1870': 'Imperial summer residence with finished Gloriette, Tiergarten zoo, and public strolling grounds.',
      '2026': 'UNESCO World Heritage landmark welcoming millions of visitors across 160 hectares of gardens.',
    },
    hiddenDetail:
      'Its famous "Schönbrunn Yellow" began as a frugal ochre lime-wash mimicking gold leaf—and the palace roof finials were once gilded by imperial order.',
    cameraPosition: [-32.5, 19, 43],
    cameraTarget: [-32.5, 4, 22.8],
  },
  {
    id: 'gloriette',
    name: 'Gloriette Hill',
    historicalName: 'Schönbrunner Berg',
    modernDistrict: 'District 13',
    position: [-35.1, 29.3],
    labelHeight: 14.5,
    kind: 'monument',
    firstAppearsEra: '1745',
    summary:
      'The hillcrest colonnade anchoring Schönbrunn’s grand north-south Baroque sightline.',
    eraNotes: {
      '1745': 'Designed slightly later (1775) as the culminating royal belvedere overlooking the palace and Vienna.',
      '1870': 'Empress Elisabeth and Franz Joseph hosted breakfast gatherings behind its glassed central hall.',
      '2026': 'Panoramic viewpoint looking north over the entire former Roman, medieval, and modern basin.',
    },
    hiddenDetail:
      'Large blocks of its limestone arcades were recycled from Neugebäude, a half-ruined Renaissance palace on the far side of Vienna.',
    cameraPosition: [-35.1, 20, 46],
    cameraTarget: [-35.1, 7, 29.3],
  },
  {
    id: 'gumpendorf',
    name: 'Gumpendorf',
    historicalName: 'Gumpindorf (1130)',
    modernDistrict: 'District 6 (Mariahilf)',
    position: [-9.7, 13.7],
    labelHeight: 7,
    kind: 'village',
    firstAppearsEra: '1150',
    summary:
      'An independent medieval village perched above the Wien River, famed later for silk weaving and mills.',
    eraNotes: {
      '1150': 'First attested as "Gumpindorf" around 1130—possibly named after a Frankish settler or Roman mound.',
      '1400': 'Self-contained farming and watermill settlement separated from walled Vienna by open meadows.',
      '1683': 'Torched during the siege and swiftly rebuilt as a flourishing Vorstadt suburb outside the Glacis.',
      '1745': 'Brought inside the 1704 Linienwall earthwork; evolves into Vienna’s busy silk-weaving district.',
      '1870': 'Formally merged into Vienna’s 6th District (Mariahilf) in 1850 with dense Gründerzeit blocks.',
      '2026': 'Trendy inner neighborhood where winding pre-1850 village lanes still snake beneath the modern grid.',
    },
    hiddenDetail:
      'Parts of Gumpendorf’s street plan along the slope to the Wien River still preserve medieval vineyard terraces and 18th-century silk-factory courtyards.',
    cameraPosition: [-9.7, 16, 28],
    cameraTarget: [-9.7, 2, 13.7],
  },
  {
    id: 'penzing',
    name: 'Penzing',
    historicalName: 'Penzingen (1130)',
    modernDistrict: 'District 14',
    position: [-37.2, 17.6],
    labelHeight: 7,
    kind: 'village',
    firstAppearsEra: '1150',
    summary:
      'Historic rural village just across the Wien River from Schönbrunn, gateway to the Vienna Woods.',
    eraNotes: {
      '1150': 'Recorded as "Penzingen" c. 1130 along the old western trade road beside the Wien River.',
      '1400': 'Quiet village of farmers, millers, and wine-growers supplying the fortified city eastwards.',
      '1683': 'Damaged heavily on the western approach route to Vienna during the siege.',
      '1745': 'Outside the Linienwall; prospered as coach inns and aristocratic villas clustered near Schönbrunn.',
      '1870': 'Fast-growing industrial and railway suburb before unification into Greater Vienna in 1890–92.',
      '2026': 'District 14—preserving historic village squares right next to the huge Wienerwald greenbelt.',
    },
    hiddenDetail:
      'Penzing’s historic parish church sits atop ancient earthworks overlooking the Wien River crossing that served travelers heading west toward Linz.',
    cameraPosition: [-37.2, 17, 33],
    cameraTarget: [-37.2, 2, 17.6],
  },
  {
    id: 'erdberg',
    name: 'Erdberg',
    historicalName: 'Erdburch (c. 1192)',
    modernDistrict: 'District 3 (Landstraße)',
    position: [24.9, 10.9],
    labelHeight: 7,
    kind: 'village',
    firstAppearsEra: '100',
    summary:
      'Site of the Roman civilian town’s amphitheater and the famous 1192 capture of King Richard the Lionheart.',
    eraNotes: {
      '100': 'Civilian town (canabae) and stone Roman amphitheater holding up to 13,000 spectators east of the camp.',
      '180': 'Gladiatorial games and legionary exercises echo east of the castrum walls.',
      '1150': 'Village of "Erdburch"—where Richard the Lionheart was caught in disguise in 1192.',
      '1400': 'Market-garden village supplying vegetables and Danube fish to the walled city.',
      '1683': 'Eastern approach meadows scarred by siege trenches and river skirmishes.',
      '1745': 'Enclosed by the Linienwall; fertile gardens feed the growing Baroque capital.',
      '1870': 'Rapidly industrialized with gasworks, warehouses, and rail lines near the Danube Canal.',
      '2026': 'Modern commercial & residential hub of the 3rd District, keeping the old village name alive.',
    },
    hiddenDetail:
      'The English ransom paid for Richard the Lionheart—captured roasting a chicken in an Erdberg inn—was ~23 tons of silver and funded Vienna’s expanded medieval walls.',
    cameraPosition: [24.9, 18, 27],
    cameraTarget: [24.9, 2, 10.9],
  },
  {
    id: 'ottakring',
    name: 'Ottakring',
    historicalName: 'Otachringen (c. 1070)',
    modernDistrict: 'District 16',
    position: [-31.1, -2.7],
    labelHeight: 8.5,
    kind: 'village',
    firstAppearsEra: '1150',
    summary:
      'Slope-side wine village that transformed into Vienna’s lively working-class brewing center.',
    eraNotes: {
      '1150': 'Tiny Bavarian-era wine settlement nestled along the Ottakringer brook.',
      '1400': 'Sunlit hillside vineyards producing crisp table wine for medieval Vienna.',
      '1683': 'Exposed flank outside the bastions; residents fled behind the city walls.',
      '1745': 'Rural tavern village celebrated for Heuriger wine gardens.',
      '1870': 'Industrialized rapidly with its famous 1837 brewery and dense worker tenements.',
      '2026': 'Vibrant multicultural district combining Gründerzeit markets with hillside forest trails.',
    },
    hiddenDetail:
      'The Ottakringer brook still flows underground beneath the streets today—channeled into Vienna’s brick sewer network in the late 19th century.',
    cameraPosition: [-31.1, 20, 14],
    cameraTarget: [-31.1, 3, -2.7],
  },
  {
    id: 'grinzing',
    name: 'Grinzing',
    historicalName: 'Grinzinger (1114)',
    modernDistrict: 'District 19 (Döbling)',
    position: [-13.9, -42.6],
    labelHeight: 9.5,
    kind: 'village',
    firstAppearsEra: '1150',
    summary:
      'Historic hillside vineyard village facing the Danube—living proof of Vienna’s urban wine tradition.',
    eraNotes: {
      '1150': 'Vine-growing hamlet first mentioned in 1114 beneath the forested Kahlenberg slope.',
      '1400': 'Monastic wine presses supply the Inner City by river barge and oxcart.',
      '1683': 'The decisive Polish-Imperial relief army charged down the nearby Kahlenberg ridge past Grinzing.',
      '1745': 'Emperor Joseph II’s 1784 decree allowed vintners to sell their own wine directly—birthing the Heuriger.',
      '1870': 'Merged into Greater Vienna in 1892 while keeping strict vineyard protection.',
      '2026': 'Part of Vienna’s 630+ hectares of active commercial vineyards inside city limits.',
    },
    hiddenDetail:
      'Vienna is the only major world capital with an economically significant wine industry grown directly inside its city borders.',
    cameraPosition: [-13.9, 22, -24],
    cameraTarget: [-13.9, 4, -42.6],
  },
  {
    id: 'donau_city',
    name: 'Donau City',
    historicalName: 'Floodplain / Donauinsel',
    modernDistrict: 'District 22',
    position: [29.6, -20.8],
    labelHeight: 17,
    kind: 'modern',
    firstAppearsEra: '2026',
    summary:
      'Vienna’s contemporary skyline across the regulated Danube and the 21 km flood-bypass island.',
    eraNotes: {
      '2026': 'Built atop former floodplains and a decked-over highway after the 1972–1988 Donauinsel project tamed the river.',
    },
    hiddenDetail:
      'The beloved Donauinsel beach island isn’t primarily a park—it’s an enormous civil engineering flood channel capable of diverting 5,200 m³/s of Alpine meltwater.',
    cameraPosition: [29.6, 26, -1],
    cameraTarget: [29.6, 5, -20.8],
  },
];

export const HISTORICAL_ERAS: HistoricalEra[] = [
  {
    id: '100',
    year: 100,
    shortLabel: '100 CE',
    eraTitle: 'Roman Vindobona',
    cityName: 'Vindobona',
    nameNote: 'Celtic-Latin · "White Base / Fair Fort"',
    subtitle: 'A square-walled legionary fortress guarding the Danube frontier in today’s First District.',
    areaHectares: 18.5,
    areaLabel: '18.5 ha',
    populationLabel: '~6,000',
    populationValue: 6000,
    boundaryDescription: 'Strictly the northern core of today’s First District (Hoher Markt to Graben).',
    storyLead:
      'Before Vienna was a capital of palaces and waltzes, it was a crisp limestone frontier fort nicknamed "White Base" above the braided Danube.',
    storyParagraphs: [
      'Around 97 CE, Roman engineers of Legio XIII Gemina—soon followed by Legio X Gemina—built a permanent stone castrum on a gravel terrace overlooking the Danube’s westernmost major bend. The name evolved from the Celtic "Vedunia" (forest brook) into "Vindobona", meaning "white base" or "fair settlement".',
      'Outside the rounded-corner walls lay only unpaved military roads, an emerging wooden civilian town (canabae) to the south and east, and a modest stone amphitheater in modern Erdberg. Everything west—where Gumpendorf, Penzing, and Schönbrunn now stand—was quiet forest, marsh, and scattered Celtic farmsteads.',
    ],
    transportLabel: 'Roman cavalry patrols & Danube river barges',
    hiddenFacts: [
      {
        title: 'Graben is literally a filled-in Roman trench',
        detail:
          'Vienna’s luxury shopping street "Graben" means "trench". It follows the exact southern defensive ditch dug around the Roman fortress nearly 2,000 years ago.',
        location: 'First District',
      },
      {
        title: 'Floor heating survived under Michaelerplatz',
        detail:
          'Archaeologists uncovered intact terracotta hypocaust pipes beneath Michaelerplatz, proving Roman officers walked on warm underfloor-heated stone in harsh Danubian winters.',
        location: 'Michaelerplatz',
      },
      {
        title: 'Hoher Markt sits over officers’ mansions',
        detail:
          'The cobblestone square of Hoher Markt covers the remains of senior tribunes’ houses complete with stuccoed walls and courtyard plumbing.',
        location: 'Hoher Markt',
      },
    ],
    villageStatus: [
      { name: 'Inner City', historicalSpelling: 'Castrum Vindobona', status: 'Active legionary fortress (18.5 ha)' },
      { name: 'Erdberg', historicalSpelling: 'Canabae', status: 'Early wooden civilian settlement & arena' },
      { name: 'Gumpendorf', historicalSpelling: 'Unsettled valley', status: 'Forest & Wien River meadows' },
      { name: 'Penzing', historicalSpelling: 'Unsettled woods', status: 'Celtic trackway near Wienerwald' },
      { name: 'Schönbrunn', historicalSpelling: 'Wild floodplain', status: 'Oak woods & natural springs' },
    ],
    recommendedFocus: 'inner_city',
    lightingMood: {
      sunColor: 0xffebd0,
      sunIntensity: 1.5,
      sunPosition: [46, 52, 34],
      skyColor: 0x8db8e2,
      groundColor: 0x3b4d32,
      fogColor: 0xc2d5e6,
      fogDensity: 0.0029,
    },
  },
  {
    id: '180',
    year: 180,
    shortLabel: '180 CE',
    eraTitle: 'Marcus Aurelius',
    cityName: 'Vindobona',
    nameNote: 'Imperial Frontier Command · Municipium nearby',
    subtitle: 'Philosopher-emperor Marcus Aurelius directs the Marcomannic Wars from the frozen Danube.',
    areaHectares: 120,
    areaLabel: '~120 ha',
    populationLabel: '~18,000',
    populationValue: 18000,
    boundaryDescription: 'Fortress (18.5 ha) plus thriving civilian town, aqueduct, and Erdberg amphitheater.',
    storyLead:
      'In the winter of 178–180 CE, the ruler of the entire Roman world paced these cold stone ramparts, jotting private Stoic reflections beside oil lamps.',
    storyParagraphs: [
      'When Germanic tribes surged across the Danube, Marcus Aurelius moved his military headquarters directly into Vindobona and nearby Carnuntum. Ancient sources record that he wrote portions of his "Meditations" on campaign here—reminding himself not to chase glory while watching mist rise off the river frontier.',
      'He died on March 17, 180 CE, likely of plague in his camp at Vindobona. Around the fortified camp, a stone aqueduct fed bathhouses and bakeries from the southwest springs, while nearly 18,000 soldiers, potters, merchants, and veterans animated the growing river port.',
    ],
    figureHighlight: {
      name: 'Marcus Aurelius',
      years: '121–180 CE',
      role: 'Roman Emperor & Stoic Philosopher',
      note: 'Commanded the Danubian frontier from Vindobona; today’s Marc-Aurel-Straße commemorates his final camp.',
    },
    transportLabel: 'Imperial mounted retinue, aqueduct & supply wagons',
    hiddenFacts: [
      {
        title: 'Emperor Probus sparked Vienna’s wine culture',
        detail:
          'Less than a century after Marcus Aurelius, Emperor Probus lifted the ban on growing wine north of the Alps—putting Vindobona’s sunny hillside vineyards on the map.',
        location: 'Döbling & Hernals hills',
      },
      {
        title: 'Roman stone quarries fed medieval Vienna',
        detail:
          'When Rome withdrew in the 5th century, the ruins of the aqueduct and barracks stood for centuries—becoming a ready-made stone quarry for early churches and houses.',
        location: 'Inner City',
      },
      {
        title: 'Soldiers worked brick factories in Hernals',
        detail:
          'Roof tiles stamped "LEG X G P F" (Legio X Gemina) have been dug up miles from the camp, marking where legionaries fired clay bricks in local hillside kilns.',
        location: 'Western slopes',
      },
    ],
    villageStatus: [
      { name: 'Inner City', historicalSpelling: 'Castrum HQ', status: 'Imperial command base & expanded baths' },
      { name: 'Erdberg', historicalSpelling: 'Canabae & Arena', status: 'Booming civilian town (13k-seat arena)' },
      { name: 'Gumpendorf', historicalSpelling: 'Aqueduct corridor', status: 'Roman water channel skirts the valley' },
      { name: 'Penzing', historicalSpelling: 'Limes road', status: 'Western supply trail to Tulln & Linz' },
      { name: 'Grinzing', historicalSpelling: 'Forested slope', status: 'Lookout hills across the Danube' },
    ],
    recommendedFocus: 'inner_city',
    lightingMood: {
      sunColor: 0xffdcae,
      sunIntensity: 1.48,
      sunPosition: [-40, 38, 42],
      skyColor: 0x88a8cf,
      groundColor: 0x3a4830,
      fogColor: 0xbecad8,
      fogDensity: 0.0032,
    },
  },
  {
    id: '1150',
    year: 1150,
    shortLabel: '1150',
    eraTitle: 'Wenia & Babenberg Rise',
    cityName: 'Wenia → Wienne',
    nameNote: 'Old High German · named for the Wien River',
    subtitle: 'Duke Henry II moves his court here while Gumpendorf, Penzing, and Grinzing emerge in the hills.',
    areaHectares: 165,
    areaLabel: '~165 ha',
    populationLabel: '~12,000',
    populationValue: 12000,
    boundaryDescription: 'Old Roman core overflowing south toward newly consecrated Stephanskirche.',
    storyLead:
      'After the Roman walls crumbled, the town shrank into a quiet corner for centuries—until the Babenberg dukes made "Wienne" their seat and the surrounding villages stepped into written history.',
    storyParagraphs: [
      'The first post-Roman record appears in 881 CE as "Wenia", echoing the Celtic brook name. In 1130, parchment charters first record both "Gumpindorf" (Gumpendorf) and "Penzingen" (Penzing) as distinct rural villages clustering along the Wien River—separated from walled Vienna by wide pastures, grainfields, and woods.',
      'In 1147 the first Romanesque church of St. Stephen was consecrated outside the cramped old fortress wall, signaling that the city was finally outgrowing Roman Vindobona.',
    ],
    figureHighlight: {
      name: 'Henry II Jasomirgott',
      years: '1107–1177',
      role: 'First Duke of Austria',
      note: 'Moved his ducal court to Am Hof in Vienna (1155), setting the city’s political ascent in motion.',
    },
    transportLabel: 'Wooden horse carts linking Gumpendorf & Penzing to the city gates',
    hiddenFacts: [
      {
        title: 'Richard the Lionheart paid for Vienna’s walls',
        detail:
          'Captured in disguise at an inn in Erdberg in 1192, England’s king was ransomed for roughly 23 tons of silver—silver that directly financed Vienna’s expanded stone ring wall.',
        location: 'Erdberg & Wall Ring',
      },
      {
        title: 'St. Stephen’s started outside the city',
        detail:
          'When consecrated in 1147, the predecessor of St. Stephen’s stood in open fields beyond the Babenberg wall, deliberately inviting the city to expand outward.',
        location: 'Stephansplatz',
      },
      {
        title: 'The Danube flowed past today’s city center',
        detail:
          'Before modern regulation, the main shipping arm of the Danube ran where the Donaukanal sits today, delivering wine and salt barges right beside Ruprechtskirche.',
        location: 'Donaukanal',
      },
    ],
    villageStatus: [
      { name: 'Inner City', historicalSpelling: 'Wienne', status: 'Ducal court at Am Hof & early Stephanskirche' },
      { name: 'Gumpendorf', historicalSpelling: 'Gumpindorf (1130)', status: 'Independent mill & farm village' },
      { name: 'Penzing', historicalSpelling: 'Penzingen (1130)', status: 'Rural village on western trade road' },
      { name: 'Erdberg', historicalSpelling: 'Erdburch', status: 'River village of Lionheart capture (1192)' },
      { name: 'Grinzing', historicalSpelling: 'Grinzinger (1114)', status: 'Active hillside wine village' },
    ],
    recommendedFocus: 'villages',
    lightingMood: {
      sunColor: 0xffedd2,
      sunIntensity: 1.55,
      sunPosition: [44, 54, 30],
      skyColor: 0x8fb8e2,
      groundColor: 0x3e5132,
      fogColor: 0xc6d8e8,
      fogDensity: 0.0027,
    },
  },
  {
    id: '1400',
    year: 1400,
    shortLabel: '1400',
    eraTitle: 'Gothic Vienna',
    cityName: 'Wien',
    nameNote: 'Middle High German · thriving walled metropolis',
    subtitle: 'St. Stephen’s rises overhead while Katterburg watermill quietly operates near future Schönbrunn.',
    areaHectares: 280,
    areaLabel: '~280 ha',
    populationLabel: '~25,000',
    populationValue: 25000,
    boundaryDescription: 'Full medieval stone curtain wall (approx. today’s Inner City Ring).',
    storyLead:
      'By 1400, Vienna stood among the largest cities in Central Europe—crowned by the towering Gothic masonry of St. Stephen’s Cathedral and surrounded by an arc of thriving wine villages.',
    storyParagraphs: [
      'A dense moat-and-tower stone wall now wrapped all 280 hectares of the Inner City. Inside lived merchants, master masons, university scholars (founded 1365), and the early Habsburg court inside the square castle of the Hofburg.',
      'Miles southwest along the Wien River—amid quiet oak woods and meadows—stood the modest watermill estate of Katterburg, later bought by Emperor Maximilian II and eventually destined to become Schloss Schönbrunn.',
    ],
    transportLabel: 'Market wagons, pack horses & monastery barges',
    hiddenFacts: [
      {
        title: 'An Austrian duke forged Roman letters',
        detail:
          'In 1358–59 Duke Rudolf IV forged the "Privilegium Maius"—claiming forged decrees from Julius Caesar and Nero gave Austria special archducal rank.',
        location: 'Hofburg Archives',
      },
      {
        title: 'St. Stephen’s North Tower stopped half-built',
        detail:
          'Folklore blames a broken pact with the devil. In truth, construction slowed around 1511 when funds shifted to fighting wars and new city fortifications.',
        location: 'St. Stephen’s',
      },
      {
        title: 'Medieval wine flowed like water',
        detail:
          'In 1400, virtually every village encircling Vienna—Ottakring, Grinzing, Hernals, Penzing—paid tithes in wine barrels rolled straight into deep vaulted city cellars.',
        location: 'Inner City Cellars',
      },
    ],
    villageStatus: [
      { name: 'Inner City', historicalSpelling: 'Wien', status: 'Fully walled Gothic city (280 ha)' },
      { name: 'Schönbrunn site', historicalSpelling: 'Katterburg mill', status: 'Modest watermill estate & meadow' },
      { name: 'Gumpendorf', historicalSpelling: 'Gumpendorf', status: 'Agricultural hamlet & river mills' },
      { name: 'Penzing', historicalSpelling: 'Penzing', status: 'Independent parish village & orchards' },
      { name: 'Ottakring', historicalSpelling: 'Ottakring', status: 'Thriving hillside wine village' },
    ],
    recommendedFocus: 'overview',
    lightingMood: {
      sunColor: 0xffe6bf,
      sunIntensity: 1.52,
      sunPosition: [52, 48, 28],
      skyColor: 0x89b2db,
      groundColor: 0x3b4d31,
      fogColor: 0xc4d3e0,
      fogDensity: 0.0028,
    },
  },
  {
    id: '1683',
    year: 1683,
    shortLabel: '1683',
    eraTitle: 'Bastion Fortress & Siege',
    cityName: 'Wien',
    nameNote: 'Habsburg Imperial Fortress & Glacis',
    subtitle: 'Star-shaped brick bastions hold the line while early Schönbrunn lies burned in the outer fields.',
    areaHectares: 310,
    areaLabel: '~310 ha',
    populationLabel: '~80,000',
    populationValue: 80000,
    boundaryDescription: '11 Renaissance bastions plus a strictly empty 450 m Glacis firing zone.',
    storyLead:
      'Between the medieval wall and modern Vienna stood 200 years of dramatic geometry: an eleven-pointed star fortress framed by a vast forbidden grass belt called the Glacis.',
    storyParagraphs: [
      'After the first Ottoman siege in 1529, Italian engineers rebuilt Vienna into Europe’s toughest brick bastion ring. Outside the moat, no permanent buildings were permitted for nearly half a kilometer so defenders had clear cannon sightlines.',
      'In 1683, the second great siege left the outer suburbs—Gumpendorf, Penzing, Erdberg—and Dowager Empress Eleonora’s newly built hunting palace at "Schönbrunn" (named after Emperor Matthias’s "beautiful spring") in blackened ruins. Breaking the siege triggered Vienna’s golden Baroque building boom.',
    ],
    transportLabel: 'Supply carts & mounted couriers across the empty Glacis',
    hiddenFacts: [
      {
        title: 'Today’s Ringstraße sits on an empty firing field',
        detail:
          'For over two centuries the Glacis park belt prohibited civilian houses—preserving the massive ring of open space that made the 19th-century Ringstraße possible.',
        location: 'Ringstraße belt',
      },
      {
        title: 'The croissant legend predates 1683',
        detail:
          'While bakers popularized the crescent Kipferl after the siege, medieval records show crescent-shaped pastries already existed in Austria centuries earlier.',
        location: 'Inner City bakeries',
      },
      {
        title: 'Flood markers line Leopoldstadt doorways',
        detail:
          'Called the "Unterer Werd" (Lower Island), Leopoldstadt flooded regularly—so historic houses kept carved stone plaques marking how high the Danube rose.',
        location: 'Leopoldstadt',
      },
    ],
    villageStatus: [
      { name: 'Inner City', historicalSpelling: 'Wien Fortress', status: 'Star bastions + 450 m Glacis clearing' },
      { name: 'Schönbrunn', historicalSpelling: '1642 Lustschloss', status: 'Burned to stone ruins during 1683 siege' },
      { name: 'Gumpendorf', historicalSpelling: 'Vorstadt', status: 'Rebuilding rapidly beyond the Glacis' },
      { name: 'Penzing', historicalSpelling: 'Outer village', status: 'Heavily damaged along siege approach' },
      { name: 'Grinzing', historicalSpelling: 'Kahlenberg flank', status: 'Relief army descends ridge nearby' },
    ],
    recommendedFocus: 'overview',
    lightingMood: {
      sunColor: 0xffcfa0,
      sunIntensity: 1.45,
      sunPosition: [-48, 34, 38],
      skyColor: 0x7f9bbd,
      groundColor: 0x3d4635,
      fogColor: 0xbac3cd,
      fogDensity: 0.0033,
    },
  },
  {
    id: '1745',
    year: 1745,
    shortLabel: '1745',
    eraTitle: 'Schönbrunn & Baroque Glory',
    cityName: 'Wien',
    nameNote: 'Habsburg Imperial Seat · "Schönbrunn Yellow" Era',
    subtitle: 'Maria Theresa turns the former hunting lodge into a 1,441-room yellow summer palace.',
    areaHectares: 4050,
    areaLabel: '~4,050 ha',
    populationLabel: '~175,000',
    populationValue: 175000,
    boundaryDescription: 'Inner City + Vorstädte (including Gumpendorf) wrapped by the 1704 Linienwall.',
    storyLead:
      'Once the siege threat vanished, imperial ambition burst outward—building Karlskirche, aristocratic garden palaces, the 13.5 km Linienwall rampart, and dazzling Schloss Schönbrunn.',
    storyParagraphs: [
      'Originally begun in 1696 by Johann Bernhard Fischer von Erlach as a colossal palace to outshine Versailles, Schönbrunn was reshaped between 1743 and 1749 by Empress Maria Theresa and architect Nikolaus Pacassi into the iconic ochre-yellow summer residence with formal parterre gardens and (by 1775) the hilltop Gloriette.',
      'Down Mariahilfer Straße, the outer rampart called the Linienwall (1704) enclosed bustling Vorstädte like Gumpendorf—now hummed with silk looms—while Penzing and Hietzing flourished just outside the gate as carriage towns serving the court.',
    ],
    figureHighlight: {
      name: 'Empress Maria Theresa',
      years: '1717–1780',
      role: 'Ruler of the Habsburg Monarchy',
      note: 'Remodeled Schönbrunn into her favorite family summer court and founded the world’s oldest zoo (1752).',
    },
    transportLabel: 'Golden imperial horse carriages gliding from Hofburg to Schönbrunn',
    hiddenFacts: [
      {
        title: '"Schönbrunn Yellow" was a budget substitute for gold',
        detail:
          'When gold-leaf trim proved far too expensive, court painters used inexpensive ochre lime pigment. It became so fashionable that public buildings across the empire adopted it.',
        location: 'Schloss Schönbrunn',
      },
      {
        title: 'The world’s oldest zoo started as a breakfast view',
        detail:
          'Founded in 1752, Tiergarten Schönbrunn arranged animal enclosures like pie slices radiating from an octagonal pavilion where the royal family ate breakfast.',
        location: 'Schönbrunn Park',
      },
      {
        title: 'A 6-year-old Mozart proposed to Marie Antoinette',
        detail:
          'After slipping on the polished floor of the Hall of Mirrors in 1762, young Wolfgang Amadeus Mozart was helped up by archduchess Marie Antoinette—and promptly offered to marry her.',
        location: 'Hall of Mirrors',
      },
    ],
    villageStatus: [
      { name: 'Inner City', historicalSpelling: 'Residenzstadt', status: 'Baroque palaces behind bastion ring' },
      { name: 'Schönbrunn', historicalSpelling: 'Schloss Schönbrunn', status: '1,441-room yellow palace & formal park' },
      { name: 'Gumpendorf', historicalSpelling: 'Inside Linienwall', status: 'Silk weaving & textile suburb' },
      { name: 'Penzing', historicalSpelling: 'Outside Linienwall', status: 'Coach inns & courtly villas' },
      { name: 'Erdberg', historicalSpelling: 'Inside Linienwall', status: 'Market gardens feeding the court' },
    ],
    recommendedFocus: 'schonbrunn',
    lightingMood: {
      sunColor: 0xffe5b6,
      sunIntensity: 1.62,
      sunPosition: [-50, 44, -26],
      skyColor: 0x8cb8e4,
      groundColor: 0x3f5432,
      fogColor: 0xc6dae8,
      fogDensity: 0.0025,
    },
  },
  {
    id: '1870',
    year: 1870,
    shortLabel: '1870',
    eraTitle: 'Ringstraße & Great Merger',
    cityName: 'Wien',
    nameNote: 'Capital of Austria-Hungary · 20 Districts by 1892',
    subtitle: 'Old walls fall, the Danube is straightened, and Gumpendorf & Penzing fuse into Greater Vienna.',
    areaHectares: 17800,
    areaLabel: '~178 km²',
    populationLabel: '~900,000',
    populationValue: 900000,
    boundaryDescription: 'Inner City + Gumpendorf (1850) + outer suburbs merged into Greater Vienna (1890–92).',
    storyLead:
      'In 1857 Emperor Franz Joseph signed the famous decree "Es ist mein Wille"—ordering the star bastions torn down so Vienna could breathe as a modern continental metropolis.',
    storyParagraphs: [
      'Over the former Glacis rose the grand, tree-lined Ringstraße showcasing the Opera House, Parliament, neo-Gothic Rathaus, and University. Between 1870 and 1875 engineers straightened the wild, braided Danube into a single predictable channel.',
      'The administrative map caught up fast: inner Vorstädte like Gumpendorf had become Vienna’s 6th District in 1850, and by 1892 outer villages including Penzing, Hietzing, Ottakring, and Grinzing officially merged into Greater Vienna as dense Gründerzeit apartment blocks linked the historic villages together.',
    ],
    transportLabel: 'Horse-drawn Ringstraße omnibuses, early tramcars & steam rails',
    hiddenFacts: [
      {
        title: 'Both State Opera architects died before opening night',
        detail:
          'When street-level grading made the new Opera appear slightly sunken, brutal press ridicule broke both architects—neither lived to see the 1869 premiere.',
        location: 'Ringstraße',
      },
      {
        title: 'A stock crash gifted Vienna pure Alpine tap water',
        detail:
          'The 1873 World’s Fair triggered a financial crash, yet the same year Vienna inaugurated the First Mountain Spring Pipeline—piping glacial Alpine water straight from the Rax peaks.',
        location: 'Citywide',
      },
      {
        title: 'The Gürtel boulevard traces the old Linienwall',
        detail:
          'When the 1704 outer earthwork rampart was demolished in the 1890s, Vienna paved its path into today’s sweeping Gürtel ring road.',
        location: 'Gürtel / District 6',
      },
    ],
    villageStatus: [
      { name: 'Inner City', historicalSpelling: 'District 1', status: 'Ringstraße replaces star bastions' },
      { name: 'Gumpendorf', historicalSpelling: 'District 6 (1850)', status: 'Dense Gründerzeit urban fabric' },
      { name: 'Penzing', historicalSpelling: 'District 14 (1892)', status: 'Merged rail & villa suburb' },
      { name: 'Schönbrunn', historicalSpelling: 'District 13', status: 'Imperial palace, Gloriette & Tiergarten' },
      { name: 'Ottakring', historicalSpelling: 'District 16 (1892)', status: 'Brewery hub & worker tenements' },
    ],
    recommendedFocus: 'inner_city',
    lightingMood: {
      sunColor: 0xffebd0,
      sunIntensity: 1.55,
      sunPosition: [50, 50, 26],
      skyColor: 0x8db6de,
      groundColor: 0x3c4b32,
      fogColor: 0xc4d3e0,
      fogDensity: 0.0026,
    },
  },
  {
    id: '2026',
    year: 2026,
    shortLabel: 'Today',
    eraTitle: 'Modern Vienna',
    cityName: 'Wien / Vienna',
    nameNote: '23 Districts · 2,240× larger than Roman Vindobona',
    subtitle: 'Two million residents living atop Roman trenches, village lanes, Baroque axes, and flood-tamed Danube islands.',
    areaHectares: 41480,
    areaLabel: '414.8 km²',
    populationLabel: '~2.02M',
    populationValue: 2020000,
    boundaryDescription: '23 districts from the Wienerwald vineyards to Donau City across the Danube.',
    storyLead:
      'Walk from the curved trench of Graben out through Gumpendorf’s silk-era alleys to Schönbrunn and Penzing—you are crossing two thousand years of layered city plans in twenty minutes.',
    storyParagraphs: [
      'Modern Vienna spans 414.8 km²—more than 2,200 times the size of the 18.5-hectare Roman fort of Vindobona. Yet the old geography remains extraordinarily legible: roughly half of the city stays green, shielded by the Wienerwald hills and over 630 hectares of working vineyards inside the city limits.',
      'Across the river, the 21-kilometer artificial Donauinsel (completed 1988) guards the capital from Alpine floods while framing the glass towers of Donau City—completing a city portrait that runs unbroken from Marcus Aurelius to electric trams.',
    ],
    transportLabel: 'Red-and-white Vienna trams, river vessels & U-Bahn spine',
    hiddenFacts: [
      {
        title: 'Vienna’s drinking water generates electricity',
        detail:
          'Fresh mountain water travels up to 150 km by gravity alone from Alpine springs; mini hydroelectric turbines inside the supply pipes harvest clean power along the drop.',
        location: 'Citywide',
      },
      {
        title: 'Donauinsel is a giant flood-control shield',
        detail:
          'Locals treat the 21 km island as Europe’s longest summer beach—yet its core job is diverting extreme Danube floods away from historic districts.',
        location: 'Danube / District 22',
      },
      {
        title: 'Old village centers still survive intact',
        detail:
          'Step off the main avenues in Gumpendorf, Penzing, Grinzing, or Erdberg and you’ll still spot low farmhouse rooflines, church squares, and curved medieval street angles.',
        location: 'Districts 3, 6, 14 & 19',
      },
    ],
    villageStatus: [
      { name: 'Inner City', historicalSpelling: 'District 1', status: 'UNESCO historic center (~0.7% of area)' },
      { name: 'Schönbrunn', historicalSpelling: 'District 13', status: 'UNESCO palace, park & world’s oldest zoo' },
      { name: 'Gumpendorf', historicalSpelling: 'District 6', status: 'Vibrant inner district on village plan' },
      { name: 'Penzing', historicalSpelling: 'District 14', status: 'Green residential gateway to Wienerwald' },
      { name: 'Donau City', historicalSpelling: 'District 22', status: 'Contemporary skyline across Donauinsel' },
    ],
    recommendedFocus: 'overview',
    lightingMood: {
      sunColor: 0xfff1dc,
      sunIntensity: 1.58,
      sunPosition: [48, 56, 30],
      skyColor: 0x8cbde8,
      groundColor: 0x3d5133,
      fogColor: 0xc8dae8,
      fogDensity: 0.0024,
    },
  },
];
