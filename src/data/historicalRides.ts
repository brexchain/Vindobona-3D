import { EraId } from './historyData';
import { AnimatedActorKind } from './geoData';
import { LatLngLiteral } from '../utils/geoMath';

export interface AntiqueStreet {
  id: string;
  modernName: string;
  antiqueName: string;
  namedWhen: string;
  whyNamed: string;
  story: string;
  color: string;
  eraFirstVisible: EraId;
  path: LatLngLiteral[];
}

export interface HistoricBuilding {
  id: string;
  name: string;
  historicalName: string;
  modernDistrict: string;
  coords: LatLngLiteral;
  builtWhen: string;
  builtBy: string;
  style: string;
  whyBuilt: string;
  hiddenDetail: string;
  eraFirstVisible: EraId;
  kind: 'roman' | 'religious' | 'palace' | 'civic' | 'cultural' | 'modern';
}

export interface RideStop {
  id: string;
  atFraction: number;
  yearLabel: string;
  title: string;
  streetName: string;
  streetNameOrigin: string;
  narrative: string;
  buildingId?: string;
  zoom?: number;
}

export interface HistoricalRide {
  id: string;
  title: string;
  shortLabel: string;
  eraId: EraId;
  mode: AnimatedActorKind;
  modeLabel: string;
  durationSeconds: number;
  summary: string;
  color: string;
  path: LatLngLiteral[];
  stops: RideStop[];
}

export const ANTIQUE_STREETS: AntiqueStreet[] = [
  {
    id: 'graben',
    modernName: 'Graben',
    antiqueName: 'Fossa / Southern Camp Ditch',
    namedWhen: 'c. 1200 CE (ditch dug c. 100 CE)',
    whyNamed: 'German for "trench" or "ditch" — it follows the exact filled-in southern defensive moat of the Roman legionary fortress.',
    story:
      'When the Roman walls lost military value, citizens filled the ditch with rubble and turned it into Vienna’s grandest open market square.',
    color: '#ff9f5a',
    eraFirstVisible: '100',
    path: [
      { lat: 48.2099, lng: 16.3686 },
      { lat: 48.2091, lng: 16.3700 },
      { lat: 48.2087, lng: 16.3718 },
      { lat: 48.2085, lng: 16.3731 },
    ],
  },
  {
    id: 'marc_aurel',
    modernName: 'Marc-Aurel-Straße',
    antiqueName: 'Via Praetoria (Camp Axis)',
    namedWhen: 'Renamed 1886 (site c. 180 CE)',
    whyNamed: 'Named for Emperor Marcus Aurelius, who directed Rome’s Marcomannic Wars from Vindobona and died in camp here on March 17, 180 CE.',
    story:
      'Ancient excavations beneath the street revealed Roman barracks foundations, stone drains, and roof tiles stamped by Legio X Gemina.',
    color: '#f5b878',
    eraFirstVisible: '100',
    path: [
      { lat: 48.2108, lng: 16.3730 },
      { lat: 48.2118, lng: 16.3737 },
      { lat: 48.2130, lng: 16.3746 },
    ],
  },
  {
    id: 'wipplinger',
    modernName: 'Wipplingerstraße',
    antiqueName: 'Via Principalis',
    namedWhen: 'c. 1272 CE (Roman axis c. 100 CE)',
    whyNamed: 'Runs squarely along the main east–west street of Roman Vindobona; the medieval name likely recalls the early Viennese Wipplinger family.',
    story:
      'For nearly two millennia, pedestrians crossing between Hoher Markt and Schottengasse have walked directly over Roman limestone cobbles.',
    color: '#f0b86c',
    eraFirstVisible: '100',
    path: [
      { lat: 48.2108, lng: 16.3730 },
      { lat: 48.2119, lng: 16.3707 },
      { lat: 48.2128, lng: 16.3688 },
      { lat: 48.2132, lng: 16.3676 },
    ],
  },
  {
    id: 'rennweg',
    modernName: 'Rennweg',
    antiqueName: 'Limes Frontier Highway',
    namedWhen: 'Documented c. 1400 (Roman road c. 100 CE)',
    whyNamed: 'Literally "running/race road" — named for medieval horse races staged along the straight arrow of the former Roman frontier highway.',
    story:
      'Originally built by Roman legionaries to march troops east from Vindobona past Erdberg’s amphitheater toward the provincial capital Carnuntum.',
    color: '#f7c878',
    eraFirstVisible: '100',
    path: [
      { lat: 48.2038, lng: 16.3765 },
      { lat: 48.2005, lng: 16.3820 },
      { lat: 48.1972, lng: 16.3895 },
      { lat: 48.1950, lng: 16.3970 },
      { lat: 48.1977, lng: 16.4050 },
    ],
  },
  {
    id: 'wollzeile',
    modernName: 'Wollzeile',
    antiqueName: 'Wollzeile (Wool Row)',
    namedWhen: 'Documented c. 1200 CE',
    whyNamed: 'Named after the dense row of wool-merchants, spinners, and dyers trading goods brought through the eastern Stubentor gate.',
    story:
      'One of Vienna’s oldest medieval commercial arteries, linking the eastern river approach straight into Stephansplatz.',
    color: '#e59a6e',
    eraFirstVisible: '1150',
    path: [
      { lat: 48.2085, lng: 16.3731 },
      { lat: 48.2086, lng: 16.3758 },
      { lat: 48.2081, lng: 16.3788 },
      { lat: 48.2078, lng: 16.3806 },
    ],
  },
  {
    id: 'tuchlauben',
    modernName: 'Tuchlauben',
    antiqueName: 'Tuchlauben (Cloth Arcades)',
    namedWhen: 'Documented c. 1200 CE',
    whyNamed: 'Means "cloth arbors" — medieval guilds sold fine wool and linen beneath shaded timber arcades lining this bend.',
    story:
      'Notice the gentle street curve toward Am Hof: early houses literally tucked along the Roman fortress perimeter and Babenberg court walls.',
    color: '#e3b36d',
    eraFirstVisible: '1150',
    path: [
      { lat: 48.2091, lng: 16.3700 },
      { lat: 48.2101, lng: 16.3702 },
      { lat: 48.2110, lng: 16.3698 },
      { lat: 48.2110, lng: 16.3680 },
    ],
  },
  {
    id: 'mariahilfer',
    modernName: 'Mariahilfer Straße',
    antiqueName: 'Kremser / Schönbrunner Straße',
    namedWhen: 'Named 1894 (chapel built 1660)',
    whyNamed: 'Named after the beloved Mariahilf pilgrimage chapel built outside the walls in 1660; historically also called the Imperial Road to Schönbrunn.',
    story:
      'Empress Maria Theresa’s gilded carriages swept down this ridge past Gumpendorf’s silk workshops toward the Linienwall gate and summer court.',
    color: '#f5d273',
    eraFirstVisible: '1745',
    path: [
      { lat: 48.2065, lng: 16.3652 },
      { lat: 48.2036, lng: 16.3592 },
      { lat: 48.1995, lng: 16.3518 },
      { lat: 48.1966, lng: 16.3422 },
      { lat: 48.1922, lng: 16.3282 },
      { lat: 48.1872, lng: 16.3145 },
      { lat: 48.1848, lng: 16.3122 },
    ],
  },
  {
    id: 'ringstrasse',
    modernName: 'Ringstraße',
    antiqueName: 'Empty Glacis Firing Field',
    namedWhen: 'Decreed Dec 1857, opened 1865',
    whyNamed: 'A sweeping circular "Ring Road" laid directly across the forbidden 450-meter firing field outside Vienna’s demolished star bastions.',
    story:
      'Individual stretches recall medieval gates and landmarks: Schottenring (1155 Irish abbey), Stubenring (medieval bathhouses), and Opernring.',
    color: '#f26a5a',
    eraFirstVisible: '1870',
    path: [
      { lat: 48.2169, lng: 16.3635 },
      { lat: 48.2141, lng: 16.3602 },
      { lat: 48.2096, lng: 16.3578 },
      { lat: 48.2055, lng: 16.3604 },
      { lat: 48.2028, lng: 16.3652 },
      { lat: 48.2016, lng: 16.3702 },
      { lat: 48.2028, lng: 16.3752 },
      { lat: 48.2065, lng: 16.3788 },
      { lat: 48.2102, lng: 16.3822 },
      { lat: 48.2138, lng: 16.3775 },
      { lat: 48.2165, lng: 16.3700 },
      { lat: 48.2169, lng: 16.3635 },
    ],
  },
];

export const HISTORIC_BUILDINGS: HistoricBuilding[] = [
  {
    id: 'b_hoher_markt',
    name: 'Hoher Markt Tribune Houses',
    historicalName: 'Praetorium / Officers’ Quarter',
    modernDistrict: 'District 1',
    coords: { lat: 48.2108, lng: 16.3730 },
    builtWhen: 'c. 100 CE',
    builtBy: 'Legio XIII & X Gemina',
    style: 'Roman military stone',
    whyBuilt: 'Luxury courtyard quarters for senior officers right beside the main crossroads of Vindobona.',
    hiddenDetail: 'Underground museum vaults preserve original Roman wall plaster and heated terracotta floor pipes.',
    eraFirstVisible: '100',
    kind: 'roman',
  },
  {
    id: 'b_michaelerplatz',
    name: 'Michaelerplatz Roman Excavations',
    historicalName: 'Canabae Quarter & Bathhouse',
    modernDistrict: 'District 1',
    coords: { lat: 48.2079, lng: 16.3666 },
    builtWhen: 'c. 100–200 CE',
    builtBy: 'Roman garrison & traders',
    style: 'Roman masonry & hypocaust',
    whyBuilt: 'Civilian houses, workshops, and a heated bathhouse servicing soldiers just outside the southwest gate.',
    hiddenDetail: 'Left permanently exposed in an open sunken plaza right beside the baroque palace entrance.',
    eraFirstVisible: '100',
    kind: 'roman',
  },
  {
    id: 'b_amphitheater',
    name: 'Erdberg Roman Amphitheater',
    historicalName: 'Arena of the Canabae',
    modernDistrict: 'District 3',
    coords: { lat: 48.1977, lng: 16.4050 },
    builtWhen: 'c. 100 CE',
    builtBy: 'Roman legionaries',
    style: 'Stone & earth oval arena',
    whyBuilt: 'Seated up to ~13,000 spectators for military drills, gladiatorial games, and public festivals.',
    hiddenDetail: 'Centuries later in 1192, England’s King Richard the Lionheart was captured in disguise nearby.',
    eraFirstVisible: '100',
    kind: 'roman',
  },
  {
    id: 'b_am_hof',
    name: 'Am Hof Ducal Court',
    historicalName: 'Babenberg Pfalz ("At the Court")',
    modernDistrict: 'District 1',
    coords: { lat: 48.2110, lng: 16.3680 },
    builtWhen: '1155 CE',
    builtBy: 'Duke Henry II Jasomirgott',
    style: 'Romanesque castle court',
    whyBuilt: 'First permanent ducal residence inside Vienna’s former Roman western fortress corner.',
    hiddenDetail: 'Today’s wide cobbled square keeps the exact courtyard outline of the 12th-century palace.',
    eraFirstVisible: '1150',
    kind: 'palace',
  },
  {
    id: 'b_schottenstift',
    name: 'Schottenstift Abbey',
    historicalName: 'Monastery of the "Scots"',
    modernDistrict: 'District 1',
    coords: { lat: 48.2121, lng: 16.3638 },
    builtWhen: '1155 CE (rebuilt 1638)',
    builtBy: 'Duke Henry II & Irish monks',
    style: 'Romanesque → Baroque',
    whyBuilt: 'Founded as a hospice and abbey for Benedictine monks from Ireland (medieval Latin "Scotia").',
    hiddenDetail: 'Because medieval Latin called Ireland "Scotia", both the abbey and Schottenring still honor Irish monks.',
    eraFirstVisible: '1150',
    kind: 'religious',
  },
  {
    id: 'b_stephansdom',
    name: "St. Stephen's Cathedral",
    historicalName: 'Stephansdom',
    modernDistrict: 'District 1',
    coords: { lat: 48.2085, lng: 16.3731 },
    builtWhen: '1147 / Gothic 1304–1433',
    builtBy: 'Duke Rudolf IV, W. Parler & H. Puchsbaum',
    style: 'Romanesque & High Gothic',
    whyBuilt: 'Consecrated deliberately outside the cramped Roman walls to proclaim Vienna’s rise as a major capital.',
    hiddenDetail: 'Contains ~230,000 glazed roof tiles and the Pummerin bell recast from captured 1683 Ottoman cannons.',
    eraFirstVisible: '1150',
    kind: 'religious',
  },
  {
    id: 'b_hofburg',
    name: 'Hofburg Imperial Palace',
    historicalName: 'Schweizerhof → Winter Residence',
    modernDistrict: 'District 1',
    coords: { lat: 48.2065, lng: 16.3652 },
    builtWhen: 'c. 1279–1913',
    builtBy: 'Ottokar II & Habsburg Emperors',
    style: 'Gothic, Renaissance & Baroque',
    whyBuilt: 'Began as a four-tower moated castle at the southwest bastion gate; grew into an 18-wing city within a city.',
    hiddenDetail: 'Houses 2,600 rooms spanning 600 years of competing imperial tastes—including Roman walls beneath it.',
    eraFirstVisible: '1400',
    kind: 'palace',
  },
  {
    id: 'b_karlskirche',
    name: 'Karlskirche',
    historicalName: 'St. Charles Church',
    modernDistrict: 'District 4',
    coords: { lat: 48.1982, lng: 16.3718 },
    builtWhen: '1716–1737',
    builtBy: 'Emperor Charles VI / J. B. Fischer von Erlach',
    style: 'High Baroque',
    whyBuilt: 'Vowed in 1713 to honor St. Charles Borromeo if the city was spared from the devastating Great Plague.',
    hiddenDetail: 'Its two giant spiral relief columns echo Trajan’s Column in Rome—celebrating imperial Roman heritage.',
    eraFirstVisible: '1745',
    kind: 'religious',
  },
  {
    id: 'b_schonbrunn',
    name: 'Schloss Schönbrunn',
    historicalName: 'Katterburg / Lustschloss',
    modernDistrict: 'District 13',
    coords: { lat: 48.1848, lng: 16.3122 },
    builtWhen: '1696–1700 / remodeled 1743–1749',
    builtBy: 'Fischer von Erlach & Nikolaus Pacassi (for Leopold I & Maria Theresa)',
    style: 'Baroque & Rococo',
    whyBuilt: 'Built to rival Versailles as the Habsburgs’ grand summer residence away from the tight walled city.',
    hiddenDetail: 'Famous "Schönbrunn Yellow" started as an affordable ochre lime-wash mimicking costly gold leaf.',
    eraFirstVisible: '1745',
    kind: 'palace',
  },
  {
    id: 'b_gloriette',
    name: 'Gloriette',
    historicalName: 'Schönbrunner Berg Belvedere',
    modernDistrict: 'District 13',
    coords: { lat: 48.1778, lng: 16.3079 },
    builtWhen: '1775',
    builtBy: 'J. F. Hetzendorf von Hohenberg (for Maria Theresa & Joseph II)',
    style: 'Early Neoclassical',
    whyBuilt: 'Crowned the hill behind the parterre as a triumphal monument to "Just War" and a royal breakfast hall.',
    hiddenDetail: 'Recycled large stone arcades salvaged from Emperor Maximilian II’s ruined Neugebäude villa.',
    eraFirstVisible: '1745',
    kind: 'civic',
  },
  {
    id: 'b_opera',
    name: 'Vienna State Opera',
    historicalName: 'K. k. Hof-Operntheater',
    modernDistrict: 'District 1',
    coords: { lat: 48.2030, lng: 16.3691 },
    builtWhen: '1861–1869',
    builtBy: 'E. van der Nüll & A. Sicard von Sicardsburg',
    style: 'Neo-Renaissance',
    whyBuilt: 'First monumental flagship completed along the brand-new Ringstraße boulevard after bastion demolition.',
    hiddenDetail: 'Mocked as "sunken" when street levels rose; tragic press ridicule drove both architects to early deaths before opening night.',
    eraFirstVisible: '1870',
    kind: 'cultural',
  },
  {
    id: 'b_rathaus',
    name: 'Vienna Rathaus (City Hall)',
    historicalName: 'Neues Rathaus',
    modernDistrict: 'District 1',
    coords: { lat: 48.2108, lng: 16.3574 },
    builtWhen: '1872–1883',
    builtBy: 'Friedrich von Schmidt',
    style: 'Neo-Gothic (Flemish civic)',
    whyBuilt: 'Asserted proud civic self-governance directly facing the imperial Hofburg across the Ringstraße.',
    hiddenDetail: 'The iron knight "Rathausmann" atop the 98 m spire wears size-63 boots and stands 3.4 meters tall.',
    eraFirstVisible: '1870',
    kind: 'civic',
  },
  {
    id: 'b_dc_tower',
    name: 'DC Tower 1',
    historicalName: 'Donau City (former floodplain)',
    modernDistrict: 'District 22',
    coords: { lat: 48.2319, lng: 16.4126 },
    builtWhen: '2010–2013',
    builtBy: 'Dominique Perrault',
    style: 'Contemporary glass monolith',
    whyBuilt: 'Anchored Vienna’s new skyscraper quarter across the flood-regulated Danube and Donauinsel.',
    hiddenDetail: 'At 250 m it is Austria’s tallest skyscraper—rippled glass evokes the nearby Danube current.',
    eraFirstVisible: '2026',
    kind: 'modern',
  },
];

export const HISTORICAL_RIDES: HistoricalRide[] = [
  {
    id: 'roman_frontier',
    title: 'Vindobona Horseback Patrol',
    shortLabel: '100 CE Horse',
    eraId: '100',
    mode: 'cavalry',
    modeLabel: 'Roman Horseback',
    durationSeconds: 46,
    color: '#ffab5e',
    summary: 'Start on horseback in 100 CE inside the 18.5-hectare limestone fortress where Legio X and Marcus Aurelius guarded the Danube.',
    path: [
      { lat: 48.2130, lng: 16.3746 }, // North Marc-Aurel-Str.
      { lat: 48.2108, lng: 16.3730 }, // Hoher Markt
      { lat: 48.2099, lng: 16.3686 }, // Graben NW corner
      { lat: 48.2087, lng: 16.3718 }, // Graben
      { lat: 48.2079, lng: 16.3666 }, // Michaelerplatz
      { lat: 48.2038, lng: 16.3765 }, // Rennweg start
      { lat: 48.1972, lng: 16.3895 }, // Rennweg mid
      { lat: 48.1977, lng: 16.4050 }, // Erdberg Amphitheater
    ],
    stops: [
      {
        id: 'rf_1',
        atFraction: 0.0,
        yearLabel: '100 CE',
        title: 'Mounted Patrol on Via Praetoria',
        streetName: 'Marc-Aurel-Straße',
        streetNameOrigin: 'Renamed 1886 for Emperor Marcus Aurelius (stationed and died here March 17, 180 CE).',
        narrative: 'Begin on horseback inside the 100 CE "White Base" fortress where Roman cavalry kept watch over the braided Danube frontier.',
        buildingId: 'b_hoher_markt',
        zoom: 16,
      },
      {
        id: 'rf_2',
        atFraction: 0.24,
        yearLabel: 'c. 100 CE',
        title: 'Along the Southern Trench',
        streetName: 'Graben',
        streetNameOrigin: 'Literally "ditch/trench" — tracing the filled-in southern defensive moat of the Roman castrum.',
        narrative: 'Every luxury café along today’s curve of Graben sits directly atop the gravel and earth packed into this deep military ditch.',
        buildingId: 'b_michaelerplatz',
        zoom: 16,
      },
      {
        id: 'rf_3',
        atFraction: 0.56,
        yearLabel: 'c. 100–200 CE',
        title: 'The Highway to Carnuntum',
        streetName: 'Rennweg',
        streetNameOrigin: '"Race/running road" — medieval horse races ran along this straight Roman Limes highway.',
        narrative: 'Leave the stone walls behind and trot southeast through the civilian town (canabae) of potters, bakers, and veteran families.',
        zoom: 14.8,
      },
      {
        id: 'rf_4',
        atFraction: 0.94,
        yearLabel: 'c. 100 CE',
        title: 'Erdberg Amphitheater',
        streetName: 'Erdberg (Canabae)',
        streetNameOrigin: 'Later medieval "Erdburch" (earth-fort), preserving memory of old Roman ramparts.',
        narrative: 'Arrive at the 13,000-seat stone arena outside the fort—where soldiers drilled and gladiators entertained the frontier.',
        buildingId: 'b_amphitheater',
        zoom: 15.2,
      },
    ],
  },
  {
    id: 'medieval_guilds',
    title: 'Medieval Market & Ransom Ride',
    shortLabel: '1400 Medieval',
    eraId: '1400',
    mode: 'cart',
    modeLabel: 'Merchant Horse Cart',
    durationSeconds: 44,
    color: '#e8b968',
    summary: 'Follow a merchant cart from Erdberg through medieval guild streets—Wollzeile and Tuchlauben—into the Babenberg ducal court.',
    path: [
      { lat: 48.1977, lng: 16.4050 }, // Erdberg
      { lat: 48.2040, lng: 16.3920 },
      { lat: 48.2078, lng: 16.3806 }, // Stubentor gate
      { lat: 48.2085, lng: 16.3731 }, // Stephansdom
      { lat: 48.2091, lng: 16.3700 }, // Graben/Tuchlauben
      { lat: 48.2110, lng: 16.3680 }, // Am Hof
      { lat: 48.2121, lng: 16.3638 }, // Schottenstift
    ],
    stops: [
      {
        id: 'mg_1',
        atFraction: 0.0,
        yearLabel: '1192 CE',
        title: 'Inn of the Lionheart',
        streetName: 'Erdberg',
        streetNameOrigin: 'Medieval "Erdburch" — site of King Richard the Lionheart’s capture in disguise.',
        narrative: 'England’s massive ~23-ton silver ransom paid directly for Vienna’s expanded Gothic curtain walls ahead of us.',
        buildingId: 'b_amphitheater',
        zoom: 14.8,
      },
      {
        id: 'mg_2',
        atFraction: 0.42,
        yearLabel: 'c. 1200 CE',
        title: 'Wool Row into Stephansplatz',
        streetName: 'Wollzeile',
        streetNameOrigin: 'Medieval "Wool Row" — street of dyers and merchants entering through Stubentor gate.',
        narrative: 'Pass beneath the rising Gothic spire of St. Stephen’s, originally consecrated outside the older walls in 1147.',
        buildingId: 'b_stephansdom',
        zoom: 16,
      },
      {
        id: 'mg_3',
        atFraction: 0.72,
        yearLabel: 'c. 1200 CE',
        title: 'Beneath the Cloth Arcades',
        streetName: 'Tuchlauben',
        streetNameOrigin: '"Cloth arbors" — covered guild arcades selling fine Flemish and Austrian wool.',
        narrative: 'Wind past timber stalls curving directly into the spacious Babenberg court square of Am Hof.',
        buildingId: 'b_am_hof',
        zoom: 16,
      },
      {
        id: 'mg_4',
        atFraction: 0.96,
        yearLabel: '1155 CE',
        title: 'The "Scottish" (Irish) Abbey',
        streetName: 'Freyung / Schottenstift',
        streetNameOrigin: 'Named for Irish monks ("Scoti" in medieval Latin) invited by Duke Henry II in 1155.',
        narrative: 'Stop at the abbey outside the old Roman wall—later giving its name to the northern Schottenring boulevard.',
        buildingId: 'b_schottenstift',
        zoom: 16,
      },
    ],
  },
  {
    id: 'imperial_schonbrunn',
    title: 'Imperial Road to Schönbrunn',
    shortLabel: '1745 Baroque',
    eraId: '1745',
    mode: 'carriage',
    modeLabel: 'Imperial Carriage',
    durationSeconds: 50,
    color: '#f5d273',
    summary: 'Glide in Maria Theresa’s gilded carriage from Hofburg down Mariahilfer Straße, past Gumpendorf’s silk looms, to Schönbrunn & Gloriette.',
    path: [
      { lat: 48.2065, lng: 16.3652 }, // Hofburg
      { lat: 48.2036, lng: 16.3592 }, // MuseumsQuartier
      { lat: 48.1995, lng: 16.3518 }, // Mariahilfer Straße
      { lat: 48.1966, lng: 16.3422 }, // Gürtel / Linienwall Gate
      { lat: 48.1922, lng: 16.3282 },
      { lat: 48.1872, lng: 16.3145 }, // Schlossbrücke
      { lat: 48.1848, lng: 16.3122 }, // Schönbrunn Palace
      { lat: 48.1778, lng: 16.3079 }, // Gloriette Hill
    ],
    stops: [
      {
        id: 'is_1',
        atFraction: 0.0,
        yearLabel: '1745',
        title: 'Leaving the Hofburg',
        streetName: 'Hofburg / Heldenplatz',
        streetNameOrigin: 'Literally "Court Fortress" — imperial winter seat grown from a 1279 moated castle.',
        narrative: 'Depart the crowded fortified Inner City across the empty 450 m Glacis firing zone toward the sunlit western ridge.',
        buildingId: 'b_hofburg',
        zoom: 15.2,
      },
      {
        id: 'is_2',
        atFraction: 0.34,
        yearLabel: '1660 / 1745',
        title: 'Mariahilfer Straße & Gumpendorf',
        streetName: 'Mariahilfer Straße',
        streetNameOrigin: 'Named for the 1660 Mariahilf chapel; main avenue skirting silk-weaving Gumpendorf (1130).',
        narrative: 'Pass through the outer 1704 Linienwall earthwork gate—where today’s sweeping Gürtel boulevard stands—into coach inns and looms.',
        zoom: 14.3,
      },
      {
        id: 'is_3',
        atFraction: 0.78,
        yearLabel: '1743–1749',
        title: 'Schloss Schönbrunn',
        streetName: 'Schönbrunner Schloßstraße',
        streetNameOrigin: 'From "Schöner Brunnen" (Beautiful Spring), discovered by Emperor Matthias in 1612.',
        narrative: 'Enter Maria Theresa’s 1,441-room yellow summer residence—built to rival Versailles and painted ochre instead of costly gold leaf.',
        buildingId: 'b_schonbrunn',
        zoom: 15.5,
      },
      {
        id: 'is_4',
        atFraction: 0.98,
        yearLabel: '1775',
        title: 'Gloriette Hilltop Vista',
        streetName: 'Schönbrunner Berg',
        streetNameOrigin: 'Baroque hilltop terrace anchoring the palace’s grand north–south sightline.',
        narrative: 'Look back across the Wien River toward Penzing, Gumpendorf, and the distant spire of St. Stephen’s Cathedral.',
        buildingId: 'b_gloriette',
        zoom: 15.5,
      },
    ],
  },
  {
    id: 'ringstrasse_grand',
    title: 'Ringstraße Grand Tram Loop',
    shortLabel: '1870 Ringstraße',
    eraId: '1870',
    mode: 'tram',
    modeLabel: 'Ringstraße Tram',
    durationSeconds: 48,
    color: '#e65545',
    summary: 'Circle the monumental boulevard paved over the erased Glacis firing zone—passing the State Opera, Hofburg, Rathaus, and Schottenring.',
    path: [
      { lat: 48.2102, lng: 16.3822 }, // Stubenring / Urania
      { lat: 48.2065, lng: 16.3788 }, // Parkring
      { lat: 48.2028, lng: 16.3752 }, // Schubertring
      { lat: 48.2016, lng: 16.3702 }, // Kärntner Ring
      { lat: 48.2030, lng: 16.3691 }, // State Opera
      { lat: 48.2055, lng: 16.3604 }, // Burgring
      { lat: 48.2108, lng: 16.3574 }, // Rathaus
      { lat: 48.2141, lng: 16.3602 }, // Universitätsring
      { lat: 48.2169, lng: 16.3635 }, // Schottenring
      { lat: 48.2138, lng: 16.3775 }, // Franz-Josefs-Kai
      { lat: 48.2102, lng: 16.3822 },
    ],
    stops: [
      {
        id: 'rg_1',
        atFraction: 0.0,
        yearLabel: '1857',
        title: 'From Firing Field to Boulevard',
        streetName: 'Stubenring & Parkring',
        streetNameOrigin: '"Stuben" recalls medieval public bathhouses outside Stubentor gate.',
        narrative: 'Emperor Franz Joseph’s decree "Es ist mein Wille" tore down the brick star bastions, turning the empty Glacis into green boulevards.',
        zoom: 14.8,
      },
      {
        id: 'rg_2',
        atFraction: 0.34,
        yearLabel: '1861–1869',
        title: 'Vienna State Opera',
        streetName: 'Opernring / Kärntner Ring',
        streetNameOrigin: 'Named for the grand opera and the ancient trade road leading south to Carinthia.',
        narrative: 'Glide past the Ringstraße’s first landmark palace—where harsh press ridicule broke both architects before opening night.',
        buildingId: 'b_opera',
        zoom: 15.6,
      },
      {
        id: 'rg_3',
        atFraction: 0.60,
        yearLabel: '1872–1883',
        title: 'Civic Pride at the Rathaus',
        streetName: 'Dr.-Karl-Renner-Ring',
        streetNameOrigin: 'Ring segment facing Parliament and the towering neo-Gothic City Hall.',
        narrative: 'Built in Flemish Gothic style to rival the imperial Hofburg across the street as a symbol of elected municipal power.',
        buildingId: 'b_rathaus',
        zoom: 15.6,
      },
      {
        id: 'rg_4',
        atFraction: 0.84,
        yearLabel: '1155 / 1870',
        title: 'Schottenring & Danube Kai',
        streetName: 'Schottenring',
        streetNameOrigin: 'Honors the 1155 Irish-Scottish abbey (Schottenstift) nearby.',
        narrative: 'Return along Franz-Josefs-Kai overlooking the Donaukanal—the very historic arm where Roman grain barges once docked.',
        buildingId: 'b_schottenstift',
        zoom: 15.2,
      },
    ],
  },
  {
    id: 'modern_danube_drive',
    title: 'Modern Ring to Donau City EV Drive',
    shortLabel: 'Today Electric EV',
    eraId: '2026',
    mode: 'car',
    modeLabel: 'Electric Car (EV)',
    durationSeconds: 42,
    color: '#61b4d1',
    summary: 'Glide silently in a modern electric car along the Ringstraße past Parliament into Austria’s UN Danube quarter.',
    path: [
      { lat: 48.2030, lng: 16.3691 }, // State Opera
      { lat: 48.2055, lng: 16.3604 }, // Burgring / Hofburg
      { lat: 48.2108, lng: 16.3574 }, // Rathaus
      { lat: 48.2169, lng: 16.3635 }, // Schottenring
      { lat: 48.2138, lng: 16.3775 }, // Franz-Josefs-Kai
      { lat: 48.2195, lng: 16.3915 }, // Praterstern approach
      { lat: 48.2265, lng: 16.4045 }, // Reichsbrücke crossing
      { lat: 48.2319, lng: 16.4126 }, // Donau City
    ],
    stops: [
      {
        id: 'md_1',
        atFraction: 0.0,
        yearLabel: '1869 / Today',
        title: 'Opernring Zero-Emission Start',
        streetName: 'Opernring',
        streetNameOrigin: 'Paved across the former defensive Glacis; named for the 1869 Court Opera.',
        narrative: 'Roll silently past the State Opera House in a modern electric car where Habsburg bastion walls stood until 1857.',
        buildingId: 'b_opera',
        zoom: 15.4,
      },
      {
        id: 'md_2',
        atFraction: 0.34,
        yearLabel: '1883 / Today',
        title: 'Rathaus & Parliament Corridor',
        streetName: 'Universitätsring',
        streetNameOrigin: 'Traces the civic stretch linking Parliament, City Hall, and the University of Vienna.',
        narrative: 'Cruise past the 98-meter Rathaus spire crowned by its 3.4-meter iron Rathausmann.',
        buildingId: 'b_rathaus',
        zoom: 15.4,
      },
      {
        id: 'md_3',
        atFraction: 0.68,
        yearLabel: '1875 / 1988',
        title: 'Crossing the Regulated Danube',
        streetName: 'Lassallestraße & Reichsbrücke',
        streetNameOrigin: 'Main eastern avenue crossing the 1870s straightened Danube channel and the 21 km Donauinsel flood shield.',
        narrative: 'Cross above the Donauinsel bypass channel—engineered to divert extreme Alpine floods away from historic Vienna.',
        zoom: 14.4,
      },
      {
        id: 'md_4',
        atFraction: 0.96,
        yearLabel: '2013 / Today',
        title: 'Donau City Skyline',
        streetName: 'Donau-City-Straße',
        streetNameOrigin: 'Modern waterfront quarter built atop a decked-over highway beside the UN Vienna International Centre.',
        narrative: 'Arrive beneath Dominique Perrault’s 250-meter DC Tower 1—2,240× removed in scale from Roman Vindobona.',
        buildingId: 'b_dc_tower',
        zoom: 15.2,
      },
    ],
  },
];
