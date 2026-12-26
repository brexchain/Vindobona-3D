import { CameraFocusId, EraId } from './historyData';

export interface HabsburgRepublicChapter {
  id: string;
  years: string;
  title: string;
  subtitle: string;
  eraId: EraId;
  focus: CameraFocusId;
  viennaMilestone: string;
  story: string;
  turningPoint: string;
  keyFigures: string;
}

export const HABSBURG_REPUBLIC_CHAPTERS: HabsburgRepublicChapter[] = [
  {
    id: 'hr_rise',
    years: '1278–1529',
    title: 'How the Habsburgs Claimed Vienna & Faced the First Siege',
    subtitle: 'From Swiss-Swabian counts to Danubian emperors',
    eraId: '1400',
    focus: 'inner_city',
    viennaMilestone: 'Gothic St. Stephen’s & Hofburg Castle',
    story:
      'After defeating King Ottokar II of Bohemia at the Battle of Marchfeld in 1278, Rudolf I established Habsburg rule in Vienna. Unlike warlike dynasties, the Habsburgs expanded across Europe primarily through strategic royal marriages—coining the motto "Bella gerant alii, tu felix Austria nube" ("Let others wage war; you, happy Austria, marry"). When Ottoman armies first reached Vienna’s medieval walls in 1529, the near-disaster forced the dynasty to convert the city into Europe’s premier star-bastion fortress.',
    turningPoint:
      'Marriage diplomacy unified Austria, Bohemia, Hungary, and Spain under Vienna’s Hofburg.',
    keyFigures: 'Rudolf I · Frederick III · Charles V · Ferdinand I',
  },
  {
    id: 'hr_baroque',
    years: '1683–1780',
    title: '1683 Victory, Baroque Splendor & Maria Theresa’s Reforms',
    subtitle: 'Turning siege scars into Schönbrunn and a modern bureaucracy',
    eraId: '1745',
    focus: 'schonbrunn',
    viennaMilestone: 'Schloss Schönbrunn & Karlskirche',
    story:
      'When the Polish-German-Habsburg relief army broke the 1683 Ottoman siege from Kahlenberg Ridge, Vienna exploded outward beyond its brick bastions. Nobles poured wealth into suburban summer palaces from Gumpendorf to Erdberg, while Empress Maria Theresa completed Schloss Schönbrunn as an accessible imperial capital, introduced mandatory primary schooling, taxed noble estates, and laid the legal spine of an enduring Central European state.',
    turningPoint:
      'Vienna transformed from an isolated border garrison into a confident imperial metropolis.',
    keyFigures: 'Prince Eugene of Savoy · Empress Maria Theresa · Joseph II',
  },
  {
    id: 'hr_1848_ring',
    years: '1804–1914',
    title: 'Empire of Austria, 1848 Uprising & the Ringstraße Monarchy',
    subtitle: 'Parliamentary tension beneath neo-Gothic facades',
    eraId: '1870',
    focus: 'inner_city',
    viennaMilestone: 'Ringstraße, Parliament & Rathaus',
    story:
      'As Napoleon dissolved the thousand-year Holy Roman Empire, Francis I proclaimed the hereditary Austrian Empire in 1804. After citizens and students rose in the 1848 revolution demanding a constitution, young Emperor Franz Joseph I demolished the city’s bastions in 1857 to build the Ringstraße—in part so cavalry could maneuver along wide boulevards, yet ironically framing grand palaces for the new Parliament and elected Rathaus opposite the Hofburg.',
    turningPoint:
      'The 1867 Ausgleich created Austria-Hungary, juggling eleven languages under one Vienna court.',
    keyFigures: 'Franz Joseph I · Klemens von Metternich · Karl Lueger',
  },
  {
    id: 'hr_1918_first_republic',
    years: '1918–1934',
    title: '1918 Collapse, End of 640 Years of Crown Rule & the First Republic',
    subtitle: 'An empire of 52 million becomes a small alpine republic overnight',
    eraId: '1870',
    focus: 'overview',
    viennaMilestone: 'Parliament Balcony Proclamation & Karl-Marx-Hof',
    story:
      'World War I shattered the Dual Monarchy’s fragile multi-ethnic fabric. On November 11, 1918, Emperor Charles I renounced participation in state affairs; the next day, Chancellor Karl Renner and the Provisional National Assembly stood on the steps of Vienna’s Parliament to proclaim the Democratic Republic (initially "German-Austria," later fixed as the Republic of Austria by the 1919 Treaty of Saint-Germain). Overnight, Vienna became an oversized imperial capital ("Wasserkopf") housing nearly a third of the new 6.5-million republic, sparking ambitious "Red Vienna" social housing before fierce political polarization fractured democracy in 1934.',
    turningPoint:
      'The 1919 Habsburg Law abolished aristocratic titles and exiled dynastic claimants who refused republic allegiance.',
    keyFigures: 'Karl Renner · Emperor Charles I · Otto Bauer · Karl Seitz',
  },
  {
    id: 'hr_1938_1955',
    years: '1938–1955',
    title: 'Anschluss, Four Allied Occupation Zones & the 1955 State Treaty',
    subtitle: '"Österreich ist frei!" — Winning sovereignty through neutrality',
    eraId: '2026',
    focus: 'overview',
    viennaMilestone: 'Upper Belvedere Balcony & Inner City Four-Power Patrol',
    story:
      'Nazi Germany’s March 1938 Anschluss erased Austria from the map for seven brutal years of dictatorship, war, and persecution. When Allied armies liberated Vienna in April 1945, the country—and Vienna itself—was divided into American, British, French, and Soviet sectors, with the First District rotating monthly among Allied "Four in a Jeep" patrols. After a decade of deadlock, Cold War diplomacy unlocked the Austrian State Treaty (Staatsvertrag): on May 15, 1955, Foreign Minister Leopold Figl stepped onto the balcony of Belvedere Palace and held up the signed treaty to tens of thousands cheering below: "Austria is free!"',
    turningPoint:
      'On October 26, 1955, Parliament passed the Constitutional Law of Perpetual Neutrality (still Austria’s National Day).',
    keyFigures: 'Karl Renner · Leopold Figl · Julius Raab · Adolf Schärf',
  },
  {
    id: 'hr_modern_republic',
    years: '1955–2026',
    title: 'Neutral Diplomatic Bridge, EU Member & Federal Republic Today',
    subtitle: 'How former imperial Vienna reinvented itself on the Danube',
    eraId: '2026',
    focus: 'danube',
    viennaMilestone: 'UNO-City (VIC), Donauinsel & Ringstraße',
    story:
      'Sovereignty and neutrality turned Austria’s Cold War frontier position into an asset: Vienna became the third United Nations headquarters (opening UNO-City beside the Donauinsel in 1979) alongside OPEC and the IAEA. After the Iron Curtain fell in 1989, Austrians voted overwhelmingly in a 1994 referendum to join the European Union (entering January 1, 1995), blending an alpine neutral federal republic of nine provinces (Bundesländer) with Vienna as both national capital and an open Central European crossroads.',
    turningPoint:
      'From royal marriage empire and four-power Cold War capital to high-livability democratic republic.',
    keyFigures: 'Bruno Kreisky · Franz Vranitzky · Modern Federal Parliament',
  },
];

export const AI_HISTORIAN_TOPICS: { id: string; label: string; prompt: string }[] = [
  {
    id: 'nov1918',
    label: 'Nov 12, 1918 Proclamation',
    prompt:
      'Tell the dramatic street-by-street story of how Vienna transitioned from Emperor Charles I stepping aside on Nov 11, 1918 to the proclamation of the First Austrian Republic on Nov 12, 1918 at Parliament.',
  },
  {
    id: 'staatsvertrag1955',
    label: '1955 State Treaty & Belvedere',
    prompt:
      'Explain how Austria convinced all four Allied powers (US, USSR, UK, France) to leave Vienna in 1955, leading to Leopold Figl’s "Österreich ist frei" speech and Perpetual Neutrality.',
  },
  {
    id: 'habsburg_marriages',
    label: 'Habsburg Marriage Empire',
    prompt:
      'Tell an engaging story with surprising details about how the Habsburgs built a global empire out of Vienna through marriage diplomacy rather than battlefield conquest.',
  },
  {
    id: 'red_vienna',
    label: 'Red Vienna After Empire',
    prompt:
      'Describe how Vienna transformed from a starving post-imperial capital in 1919 into the pioneering First Republic model of social housing, public baths, and Karl-Marx-Hof.',
  },
];
