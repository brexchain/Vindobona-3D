import { CameraFocusId, EraId } from './historyData';
import { LatLngLiteral } from '../utils/geoMath';

export interface EraGeoPolygon {
  id: string;
  label: string;
  paths: LatLngLiteral[];
  fillColor: string;
  fillOpacity: number;
  strokeColor: string;
  strokeOpacity: number;
  strokeWeight: number;
  zIndex?: number;
}

export interface EraGeoPolyline {
  id: string;
  label: string;
  path: LatLngLiteral[];
  strokeColor: string;
  strokeOpacity: number;
  strokeWeight: number;
  dashed?: boolean;
  zIndex?: number;
}

export type AnimatedActorKind =
  | 'cavalry'
  | 'cart'
  | 'carriage'
  | 'car'
  | 'boat'
  | 'tram';

export interface AnimatedRouteDef {
  id: string;
  label: string;
  kind: AnimatedActorKind;
  path: LatLngLiteral[];
  count: number;
  cycleSeconds: number;
  loop?: boolean;
  pingPong?: boolean;
  phaseOffset?: number;
}

export interface EraGeoOverlay {
  polygons: EraGeoPolygon[];
  polylines: EraGeoPolyline[];
  legend: { label: string; color: string; kind: 'fill' | 'line' }[];
}

/**
 * True WGS84 coordinates for key historical landmarks and former villages in Vienna.
 */
export const LANDMARK_GEO_COORDS: Record<string, LatLngLiteral> = {
  vindobona_core: { lat: 48.2116, lng: 16.3735 }, // Hoher Markt (Vindobona center)
  stephansdom: { lat: 48.2085, lng: 16.3731 },    // St. Stephen's Cathedral
  schonbrunn: { lat: 48.1848, lng: 16.3122 },     // Schloss Schönbrunn
  gloriette: { lat: 48.1778, lng: 16.3079 },      // Gloriette Hill
  gumpendorf: { lat: 48.1947, lng: 16.3490 },     // Gumpendorf (6th District)
  penzing: { lat: 48.1904, lng: 16.3046 },        // Penzing (14th District)
  erdberg: { lat: 48.1977, lng: 16.4050 },        // Erdberg (3rd District / Arena site)
  ottakring: { lat: 48.2124, lng: 16.3145 },      // Ottakring (16th District)
  grinzing: { lat: 48.2554, lng: 16.3422 },       // Grinzing (19th District)
  donau_city: { lat: 48.2319, lng: 16.4126 },     // Donau City (22nd District)
};

export const MAP_CAMERA_PRESETS: Record<
  CameraFocusId,
  { center: LatLngLiteral; zoom: number }
> = {
  overview: { center: { lat: 48.212, lng: 16.356 }, zoom: 12.2 },
  inner_city: { center: { lat: 48.2098, lng: 16.371 }, zoom: 15.0 },
  schonbrunn: { center: { lat: 48.1835, lng: 16.3115 }, zoom: 15.0 },
  villages: { center: { lat: 48.196, lng: 16.332 }, zoom: 13.3 },
  danube: { center: { lat: 48.226, lng: 16.394 }, zoom: 13.1 },
};

// --- REAL-WORLD HISTORICAL & TOPOGRAPHICAL GEOMETRIES (WGS84) ---

/** Regulated Danube River main channel through Vienna */
const DANUBE_MAIN: LatLngLiteral[] = [
  { lat: 48.2730, lng: 16.3520 },
  { lat: 48.2605, lng: 16.3645 },
  { lat: 48.2512, lng: 16.3752 },
  { lat: 48.2410, lng: 16.3895 },
  { lat: 48.2308, lng: 16.4040 },
  { lat: 48.2205, lng: 16.4192 },
  { lat: 48.2102, lng: 16.4335 },
  { lat: 48.1995, lng: 16.4470 },
  { lat: 48.1890, lng: 16.4620 },
];

/** Donaukanal — follows the historic southern Danube main arm right past Vindobona */
const DONAUKANAL: LatLngLiteral[] = [
  { lat: 48.2555, lng: 16.3698 },
  { lat: 48.2450, lng: 16.3652 },
  { lat: 48.2332, lng: 16.3650 },
  { lat: 48.2225, lng: 16.3672 },
  { lat: 48.2158, lng: 16.3728 },
  { lat: 48.2116, lng: 16.3822 },
  { lat: 48.2038, lng: 16.3965 },
  { lat: 48.1960, lng: 16.4125 },
  { lat: 48.1885, lng: 16.4320 },
  { lat: 48.1852, lng: 16.4535 },
];

/** Wien River — flowing east from Wienerwald past Penzing, Schönbrunn & Gumpendorf */
const WIEN_RIVER: LatLngLiteral[] = [
  { lat: 48.1960, lng: 16.2660 },
  { lat: 48.1930, lng: 16.2830 },
  { lat: 48.1900, lng: 16.3015 },
  { lat: 48.1880, lng: 16.3145 },
  { lat: 48.1888, lng: 16.3295 },
  { lat: 48.1920, lng: 16.3420 },
  { lat: 48.1968, lng: 16.3538 },
  { lat: 48.2008, lng: 16.3680 },
  { lat: 48.2055, lng: 16.3788 },
  { lat: 48.2105, lng: 16.3840 }, // Confluence with Donaukanal (Urania)
];

/** Donauinsel (21 km artificial flood-control island, completed 1988) */
const DONAUINSEL: LatLngLiteral[] = [
  { lat: 48.2735, lng: 16.3555 },
  { lat: 48.2608, lng: 16.3685 },
  { lat: 48.2485, lng: 16.3832 },
  { lat: 48.2345, lng: 16.4025 },
  { lat: 48.2218, lng: 16.4215 },
  { lat: 48.2095, lng: 16.4388 },
  { lat: 48.1972, lng: 16.4550 },
];

/** Approximate footprint of the Roman Legionary Castrum Vindobona (~18.5 ha)
 *  Bounded by Salzgries (N), Rotenturmstraße (E), Graben / Naglergasse (S), Tiefer Graben (W). */
const ROMAN_CASTRUM: LatLngLiteral[] = [
  { lat: 48.2133, lng: 16.3679 },
  { lat: 48.2140, lng: 16.3708 },
  { lat: 48.2128, lng: 16.3749 },
  { lat: 48.2105, lng: 16.3752 },
  { lat: 48.2094, lng: 16.3712 },
  { lat: 48.2099, lng: 16.3686 },
  { lat: 48.2116, lng: 16.3672 },
];

/** Roman Civilian Town (Canabae) extending SE toward Rennweg / Erdberg amphitheater */
const ROMAN_CANABAE: LatLngLiteral[] = [
  { lat: 48.2124, lng: 16.3749 },
  { lat: 48.2100, lng: 16.3802 },
  { lat: 48.2045, lng: 16.3895 },
  { lat: 48.1992, lng: 16.4005 },
  { lat: 48.1950, lng: 16.4070 },
  { lat: 48.1922, lng: 16.4025 },
  { lat: 48.1952, lng: 16.3910 },
  { lat: 48.1998, lng: 16.3802 },
  { lat: 48.2056, lng: 16.3700 },
  { lat: 48.2094, lng: 16.3712 },
];

/** Roman stone aqueduct approaching from the Wienerwald springs (south-west) */
const ROMAN_AQUEDUCT: LatLngLiteral[] = [
  { lat: 48.1520, lng: 16.2690 },
  { lat: 48.1635, lng: 16.2830 },
  { lat: 48.1745, lng: 16.2980 },
  { lat: 48.1835, lng: 16.3180 },
  { lat: 48.1920, lng: 16.3400 },
  { lat: 48.2005, lng: 16.3575 },
  { lat: 48.2098, lng: 16.3688 },
];

/** Early Babenberg expanded city core (c. 1150, embracing Am Hof & early Stephanskirche) */
const BABENBERG_1150: LatLngLiteral[] = [
  { lat: 48.2145, lng: 16.3665 },
  { lat: 48.2142, lng: 16.3748 },
  { lat: 48.2116, lng: 16.3788 },
  { lat: 48.2072, lng: 16.3765 },
  { lat: 48.2058, lng: 16.3708 },
  { lat: 48.2078, lng: 16.3652 },
  { lat: 48.2112, lng: 16.3642 },
];

/** Full medieval Gothic stone curtain wall (c. 1400, Lionheart ransom wall) */
const MEDIEVAL_WALL_1400: LatLngLiteral[] = [
  { lat: 48.2156, lng: 16.3650 },
  { lat: 48.2145, lng: 16.3740 },
  { lat: 48.2115, lng: 16.3798 },
  { lat: 48.2066, lng: 16.3794 },
  { lat: 48.2026, lng: 16.3740 },
  { lat: 48.2018, lng: 16.3672 },
  { lat: 48.2046, lng: 16.3612 },
  { lat: 48.2092, lng: 16.3596 },
  { lat: 48.2134, lng: 16.3615 },
];

/** 1683 Star-Bastion inner fortress (11 Renaissance bastions, slightly wider sawtooth ring) */
const BASTIONS_1683: LatLngLiteral[] = [
  { lat: 48.2162, lng: 16.3648 },
  { lat: 48.2156, lng: 16.3690 },
  { lat: 48.2148, lng: 16.3738 },
  { lat: 48.2128, lng: 16.3778 },
  { lat: 48.2112, lng: 16.3806 },
  { lat: 48.2088, lng: 16.3810 },
  { lat: 48.2060, lng: 16.3800 },
  { lat: 48.2035, lng: 16.3774 },
  { lat: 48.2018, lng: 16.3736 },
  { lat: 48.2012, lng: 16.3694 },
  { lat: 48.2020, lng: 16.3652 },
  { lat: 48.2042, lng: 16.3614 },
  { lat: 48.2072, lng: 16.3592 },
  { lat: 48.2108, lng: 16.3590 },
  { lat: 48.2142, lng: 16.3612 },
];

/** Outer edge of the forbidden empty ~450 m Glacis firing zone (now Ringstraße belt!) */
const GLACIS_1683: LatLngLiteral[] = [
  { lat: 48.2192, lng: 16.3642 },
  { lat: 48.2180, lng: 16.3738 },
  { lat: 48.2145, lng: 16.3818 },
  { lat: 48.2090, lng: 16.3845 },
  { lat: 48.2022, lng: 16.3828 },
  { lat: 48.1982, lng: 16.3765 },
  { lat: 48.1972, lng: 16.3665 },
  { lat: 48.1995, lng: 16.3585 },
  { lat: 48.2046, lng: 16.3542 },
  { lat: 48.2116, lng: 16.3536 },
  { lat: 48.2168, lng: 16.3580 },
];

/** 1704 Linienwall outer earthwork rampart (follows today's sweeping Gürtel boulevard!) */
const LINIENWALL_1745: LatLngLiteral[] = [
  { lat: 48.2348, lng: 16.3568 }, // Döblinger Gürtel / Donaukanal
  { lat: 48.2292, lng: 16.3485 }, // Währinger Gürtel
  { lat: 48.2202, lng: 16.3428 }, // Hernalser Gürtel
  { lat: 48.2108, lng: 16.3396 }, // Lerchenfelder Gürtel
  { lat: 48.2018, lng: 16.3382 }, // Neubaugürtel
  { lat: 48.1956, lng: 16.3372 }, // Mariahilfer Gürtel (Westbahnhof)
  { lat: 48.1870, lng: 16.3422 }, // Margaretengürtel
  { lat: 48.1820, lng: 16.3550 }, // Wiedner Gürtel (Matzleinsdorf)
  { lat: 48.1835, lng: 16.3740 }, // Südtiroler / Arsenal edge
  { lat: 48.1890, lng: 16.3945 }, // Landstraßer Gürtel
  { lat: 48.1945, lng: 16.4092 }, // St. Marx / Erdberg gate
  { lat: 48.2045, lng: 16.3965 }, // Donaukanal bank
  { lat: 48.2118, lng: 16.3822 },
  { lat: 48.2165, lng: 16.3728 },
  { lat: 48.2238, lng: 16.3665 },
];

/** Schönbrunn Imperial Palace & Formal Park estate (UNESCO core) */
const SCHONBRUNN_ESTATE: LatLngLiteral[] = [
  { lat: 48.1882, lng: 16.3030 },
  { lat: 48.1880, lng: 16.3168 },
  { lat: 48.1846, lng: 16.3198 },
  { lat: 48.1758, lng: 16.3158 },
  { lat: 48.1746, lng: 16.3026 },
  { lat: 48.1802, lng: 16.2982 },
];

/** Katterburg watermill meadow (smaller 1400/1683 footprint) */
const KATTERBURG_MEADOW: LatLngLiteral[] = [
  { lat: 48.1870, lng: 16.3090 },
  { lat: 48.1870, lng: 16.3152 },
  { lat: 48.1828, lng: 16.3150 },
  { lat: 48.1828, lng: 16.3090 },
];

/** Ringstraße boulevard loop (opened 1865) */
const RINGSTRASSE_LOOP: LatLngLiteral[] = [
  { lat: 48.2169, lng: 16.3635 }, // Schottenring
  { lat: 48.2141, lng: 16.3602 }, // Universitätsring
  { lat: 48.2096, lng: 16.3578 }, // Dr.-Karl-Renner-Ring (Rathaus/Parliament)
  { lat: 48.2055, lng: 16.3604 }, // Burgring
  { lat: 48.2028, lng: 16.3652 }, // Opernring (Opera)
  { lat: 48.2016, lng: 16.3702 }, // Kärntner Ring
  { lat: 48.2028, lng: 16.3752 }, // Schubertring
  { lat: 48.2065, lng: 16.3788 }, // Parkring
  { lat: 48.2102, lng: 16.3822 }, // Stubenring / Urania
  { lat: 48.2138, lng: 16.3775 }, // Franz-Josefs-Kai
  { lat: 48.2165, lng: 16.3700 },
  { lat: 48.2169, lng: 16.3635 },
];

/** Greater Vienna 1892 expansion boundary (merging Penzing, Hietzing, Ottakring, Grinzing, etc.) */
const GREATER_VIENNA_1870: LatLngLiteral[] = [
  { lat: 48.2680, lng: 16.3320 },
  { lat: 48.2600, lng: 16.3620 },
  { lat: 48.2410, lng: 16.3780 },
  { lat: 48.2210, lng: 16.4100 },
  { lat: 48.1940, lng: 16.4250 },
  { lat: 48.1650, lng: 16.4050 },
  { lat: 48.1580, lng: 16.3550 },
  { lat: 48.1660, lng: 16.3020 },
  { lat: 48.1860, lng: 16.2720 },
  { lat: 48.2140, lng: 16.2760 },
  { lat: 48.2440, lng: 16.2980 },
];

/** Modern 23-district Vienna simplified urban envelope */
const MODERN_VIENNA_2026: LatLngLiteral[] = [
  { lat: 48.3050, lng: 16.3400 },
  { lat: 48.2950, lng: 16.4100 },
  { lat: 48.2700, lng: 16.4950 },
  { lat: 48.2280, lng: 16.5450 },
  { lat: 48.1720, lng: 16.5250 },
  { lat: 48.1320, lng: 16.4450 },
  { lat: 48.1220, lng: 16.3550 },
  { lat: 48.1350, lng: 16.2720 },
  { lat: 48.1680, lng: 16.2150 },
  { lat: 48.2180, lng: 16.2050 },
  { lat: 48.2680, lng: 16.2650 },
  { lat: 48.2980, lng: 16.3080 },
];

/** Imperial carriage route: Hofburg -> Mariahilfer Straße -> Schloss Schönbrunn */
const HOFBURG_TO_SCHONBRUNN_ROUTE: LatLngLiteral[] = [
  { lat: 48.2065, lng: 16.3652 }, // Hofburg
  { lat: 48.2036, lng: 16.3592 }, // MuseumsQuartier
  { lat: 48.1995, lng: 16.3518 }, // Mariahilfer Straße
  { lat: 48.1966, lng: 16.3422 }, // Mariahilfer Gürtel (Linienwall gate)
  { lat: 48.1922, lng: 16.3282 }, // Rudolfsheim / Fünfhaus
  { lat: 48.1872, lng: 16.3145 }, // Schlossbrücke
  { lat: 48.1848, lng: 16.3122 }, // Schönbrunn Cour d'honneur
];

/** Western supply road linking Penzing -> Gumpendorf -> Inner City gate */
const VILLAGE_TRADE_ROAD: LatLngLiteral[] = [
  { lat: 48.1904, lng: 16.3046 }, // Penzing
  { lat: 48.1912, lng: 16.3240 },
  { lat: 48.1947, lng: 16.3490 }, // Gumpendorf
  { lat: 48.2010, lng: 16.3595 },
  { lat: 48.2072, lng: 16.3660 }, // Inner City gate
];

/** Roman Limes frontier road along the terrace above the Danube */
const ROMAN_LIMES_ROAD: LatLngLiteral[] = [
  { lat: 48.2260, lng: 16.3420 },
  { lat: 48.2180, lng: 16.3585 },
  { lat: 48.2116, lng: 16.3735 }, // Vindobona Porta Principalis
  { lat: 48.2055, lng: 16.3865 },
  { lat: 48.1977, lng: 16.4050 }, // Erdberg amphitheater
  { lat: 48.1895, lng: 16.4235 },
];

/** Helper to generate an approximate circular village footprint polygon */
function villageFootprint(
  center: LatLngLiteral,
  radiusMeters: number,
  segments = 16,
): LatLngLiteral[] {
  const latDeg = radiusMeters / 111132.92;
  const lngDeg = radiusMeters / (111319.49 * Math.cos((center.lat * Math.PI) / 180));
  const ring: LatLngLiteral[] = [];
  for (let i = 0; i < segments; i++) {
    const a = (i / segments) * Math.PI * 2;
    // Slight organic wobble so medieval hamlets look natural
    const wobble = 1 + Math.sin(a * 3) * 0.08 + Math.cos(a * 2) * 0.06;
    ring.push({
      lat: center.lat + Math.sin(a) * latDeg * wobble,
      lng: center.lng + Math.cos(a) * lngDeg * wobble,
    });
  }
  return ring;
}

const VILLAGE_POLYS = {
  gumpendorf: villageFootprint(LANDMARK_GEO_COORDS.gumpendorf, 360),
  penzing: villageFootprint(LANDMARK_GEO_COORDS.penzing, 340),
  erdberg: villageFootprint(LANDMARK_GEO_COORDS.erdberg, 390),
  ottakring: villageFootprint(LANDMARK_GEO_COORDS.ottakring, 350),
  grinzing: villageFootprint(LANDMARK_GEO_COORDS.grinzing, 370),
};

const RIVER_POLYLINES: EraGeoPolyline[] = [
  {
    id: 'danube_main',
    label: 'Danube River',
    path: DANUBE_MAIN,
    strokeColor: '#3b7ea1',
    strokeOpacity: 0.72,
    strokeWeight: 4,
    zIndex: 2,
  },
  {
    id: 'donaukanal',
    label: 'Donaukanal (historic main arm)',
    path: DONAUKANAL,
    strokeColor: '#4895b8',
    strokeOpacity: 0.85,
    strokeWeight: 3,
    zIndex: 3,
  },
  {
    id: 'wien_river',
    label: 'Wien River (Vedunia)',
    path: WIEN_RIVER,
    strokeColor: '#56a3b5',
    strokeOpacity: 0.82,
    strokeWeight: 2.5,
    zIndex: 3,
  },
];

export const ERA_GEO_OVERLAYS: Record<EraId, EraGeoOverlay> = {
  '100': {
    polygons: [
      {
        id: 'castrum_100',
        label: 'Roman Castrum Vindobona (18.5 ha)',
        paths: ROMAN_CASTRUM,
        fillColor: '#d97742',
        fillOpacity: 0.34,
        strokeColor: '#ffd29d',
        strokeOpacity: 0.95,
        strokeWeight: 3,
        zIndex: 6,
      },
      {
        id: 'canabae_early',
        label: 'Early wooden canabae & arena area',
        paths: VILLAGE_POLYS.erdberg,
        fillColor: '#c9a26b',
        fillOpacity: 0.2,
        strokeColor: '#e6c893',
        strokeOpacity: 0.75,
        strokeWeight: 2,
        zIndex: 4,
      },
    ],
    polylines: [
      ...RIVER_POLYLINES,
      {
        id: 'limes_road_100',
        label: 'Roman Limes Frontier Road',
        path: ROMAN_LIMES_ROAD,
        strokeColor: '#f0b86c',
        strokeOpacity: 0.8,
        strokeWeight: 2.5,
        dashed: true,
        zIndex: 5,
      },
    ],
    legend: [
      { label: 'Roman castrum (18.5 ha)', color: '#d97742', kind: 'fill' },
      { label: 'Limes road', color: '#f0b86c', kind: 'line' },
      { label: 'Historic waterways', color: '#4895b8', kind: 'line' },
    ],
  },
  '180': {
    polygons: [
      {
        id: 'canabae_180',
        label: 'Civilian Town (Canabae)',
        paths: ROMAN_CANABAE,
        fillColor: '#d99e4c',
        fillOpacity: 0.22,
        strokeColor: '#f0c987',
        strokeOpacity: 0.78,
        strokeWeight: 2,
        zIndex: 4,
      },
      {
        id: 'castrum_180',
        label: 'Imperial HQ Castrum Vindobona',
        paths: ROMAN_CASTRUM,
        fillColor: '#d97742',
        fillOpacity: 0.4,
        strokeColor: '#ffdfb3',
        strokeOpacity: 1,
        strokeWeight: 3,
        zIndex: 6,
      },
    ],
    polylines: [
      ...RIVER_POLYLINES,
      {
        id: 'aqueduct_180',
        label: 'Roman Stone Aqueduct',
        path: ROMAN_AQUEDUCT,
        strokeColor: '#7fd1e6',
        strokeOpacity: 0.92,
        strokeWeight: 3,
        dashed: true,
        zIndex: 6,
      },
      {
        id: 'limes_road_180',
        label: 'Roman Limes Road',
        path: ROMAN_LIMES_ROAD,
        strokeColor: '#f0b86c',
        strokeOpacity: 0.8,
        strokeWeight: 2.5,
        dashed: true,
        zIndex: 5,
      },
    ],
    legend: [
      { label: 'Imperial castrum HQ', color: '#d97742', kind: 'fill' },
      { label: 'Canabae town (~120 ha)', color: '#d99e4c', kind: 'fill' },
      { label: 'Roman aqueduct', color: '#7fd1e6', kind: 'line' },
    ],
  },
  '1150': {
    polygons: [
      {
        id: 'babenberg_core',
        label: 'Wienne (Babenberg Court)',
        paths: BABENBERG_1150,
        fillColor: '#c95c3c',
        fillOpacity: 0.34,
        strokeColor: '#ffcab3',
        strokeOpacity: 0.95,
        strokeWeight: 3,
        zIndex: 6,
      },
      {
        id: 'v_gump_1150',
        label: 'Gumpindorf (1130)',
        paths: VILLAGE_POLYS.gumpendorf,
        fillColor: '#a3894c',
        fillOpacity: 0.28,
        strokeColor: '#e0c684',
        strokeOpacity: 0.85,
        strokeWeight: 2,
        zIndex: 4,
      },
      {
        id: 'v_penz_1150',
        label: 'Penzingen (1130)',
        paths: VILLAGE_POLYS.penzing,
        fillColor: '#a3894c',
        fillOpacity: 0.28,
        strokeColor: '#e0c684',
        strokeOpacity: 0.85,
        strokeWeight: 2,
        zIndex: 4,
      },
      {
        id: 'v_erdb_1150',
        label: 'Erdburch',
        paths: VILLAGE_POLYS.erdberg,
        fillColor: '#a3894c',
        fillOpacity: 0.28,
        strokeColor: '#e0c684',
        strokeOpacity: 0.85,
        strokeWeight: 2,
        zIndex: 4,
      },
      {
        id: 'v_otta_1150',
        label: 'Otachringen',
        paths: VILLAGE_POLYS.ottakring,
        fillColor: '#769158',
        fillOpacity: 0.26,
        strokeColor: '#b5cf94',
        strokeOpacity: 0.82,
        strokeWeight: 2,
        zIndex: 4,
      },
      {
        id: 'v_grin_1150',
        label: 'Grinzinger (1114)',
        paths: VILLAGE_POLYS.grinzing,
        fillColor: '#769158',
        fillOpacity: 0.26,
        strokeColor: '#b5cf94',
        strokeOpacity: 0.82,
        strokeWeight: 2,
        zIndex: 4,
      },
    ],
    polylines: [
      ...RIVER_POLYLINES,
      {
        id: 'trade_road_1150',
        label: 'Western Village Trade Road',
        path: VILLAGE_TRADE_ROAD,
        strokeColor: '#e8c474',
        strokeOpacity: 0.85,
        strokeWeight: 2.5,
        dashed: true,
        zIndex: 5,
      },
    ],
    legend: [
      { label: 'Babenberg core (~165 ha)', color: '#c95c3c', kind: 'fill' },
      { label: 'Independent villages', color: '#a3894c', kind: 'fill' },
      { label: 'Western trade road', color: '#e8c474', kind: 'line' },
    ],
  },
  '1400': {
    polygons: [
      {
        id: 'gothic_wall_1400',
        label: 'Gothic Walled City (~280 ha)',
        paths: MEDIEVAL_WALL_1400,
        fillColor: '#b84f3b',
        fillOpacity: 0.34,
        strokeColor: '#ffccb8',
        strokeOpacity: 0.95,
        strokeWeight: 3,
        zIndex: 6,
      },
      {
        id: 'katterburg_1400',
        label: 'Katterburg Mill Estate',
        paths: KATTERBURG_MEADOW,
        fillColor: '#739957',
        fillOpacity: 0.32,
        strokeColor: '#c3e6a3',
        strokeOpacity: 0.9,
        strokeWeight: 2,
        zIndex: 5,
      },
      {
        id: 'v_gump_1400',
        label: 'Gumpendorf',
        paths: VILLAGE_POLYS.gumpendorf,
        fillColor: '#a3894c',
        fillOpacity: 0.25,
        strokeColor: '#e0c684',
        strokeOpacity: 0.8,
        strokeWeight: 1.8,
      },
      {
        id: 'v_penz_1400',
        label: 'Penzing',
        paths: VILLAGE_POLYS.penzing,
        fillColor: '#a3894c',
        fillOpacity: 0.25,
        strokeColor: '#e0c684',
        strokeOpacity: 0.8,
        strokeWeight: 1.8,
      },
      {
        id: 'v_otta_1400',
        label: 'Ottakring',
        paths: VILLAGE_POLYS.ottakring,
        fillColor: '#769158',
        fillOpacity: 0.24,
        strokeColor: '#b5cf94',
        strokeOpacity: 0.8,
        strokeWeight: 1.8,
      },
      {
        id: 'v_grin_1400',
        label: 'Grinzing',
        paths: VILLAGE_POLYS.grinzing,
        fillColor: '#769158',
        fillOpacity: 0.24,
        strokeColor: '#b5cf94',
        strokeOpacity: 0.8,
        strokeWeight: 1.8,
      },
      {
        id: 'v_erdb_1400',
        label: 'Erdberg',
        paths: VILLAGE_POLYS.erdberg,
        fillColor: '#a3894c',
        fillOpacity: 0.25,
        strokeColor: '#e0c684',
        strokeOpacity: 0.8,
        strokeWeight: 1.8,
      },
    ],
    polylines: [
      ...RIVER_POLYLINES,
      {
        id: 'trade_road_1400',
        label: 'Village Market Road',
        path: VILLAGE_TRADE_ROAD,
        strokeColor: '#e8c474',
        strokeOpacity: 0.85,
        strokeWeight: 2.5,
        dashed: true,
        zIndex: 5,
      },
    ],
    legend: [
      { label: 'Gothic curtain wall', color: '#b84f3b', kind: 'fill' },
      { label: 'Katterburg mill', color: '#739957', kind: 'fill' },
      { label: 'Outer wine/farm villages', color: '#a3894c', kind: 'fill' },
    ],
  },
  '1683': {
    polygons: [
      {
        id: 'glacis_1683',
        label: 'Empty Glacis Firing Field (~450 m)',
        paths: GLACIS_1683,
        fillColor: '#8d9e64',
        fillOpacity: 0.24,
        strokeColor: '#d9e3a8',
        strokeOpacity: 0.88,
        strokeWeight: 2,
        zIndex: 4,
      },
      {
        id: 'bastions_1683',
        label: '11-Bastion Star Fortress',
        paths: BASTIONS_1683,
        fillColor: '#c44b38',
        fillOpacity: 0.42,
        strokeColor: '#ffd4be',
        strokeOpacity: 1,
        strokeWeight: 3,
        zIndex: 6,
      },
      {
        id: 'schon_ruin_1683',
        label: 'Ruined 1642 Lustschloss',
        paths: KATTERBURG_MEADOW,
        fillColor: '#9e5347',
        fillOpacity: 0.34,
        strokeColor: '#e6a397',
        strokeOpacity: 0.9,
        strokeWeight: 2,
        zIndex: 5,
      },
    ],
    polylines: [
      ...RIVER_POLYLINES,
      {
        id: 'kahlenberg_relief_1683',
        label: '1683 Relief Army Advance (from Kahlenberg)',
        path: [
          { lat: 48.2760, lng: 16.3335 },
          { lat: 48.2554, lng: 16.3422 },
          { lat: 48.2340, lng: 16.3490 },
          { lat: 48.2190, lng: 16.3560 },
        ],
        strokeColor: '#f5b041',
        strokeOpacity: 0.95,
        strokeWeight: 3.5,
        dashed: true,
        zIndex: 7,
      },
    ],
    legend: [
      { label: 'Star bastions (~310 ha)', color: '#c44b38', kind: 'fill' },
      { label: 'Forbidden Glacis zone', color: '#8d9e64', kind: 'fill' },
      { label: 'Kahlenberg relief route', color: '#f5b041', kind: 'line' },
    ],
  },
  '1745': {
    polygons: [
      {
        id: 'linienwall_1745',
        label: 'Linienwall Outer Rampart (1704, ~4,050 ha)',
        paths: LINIENWALL_1745,
        fillColor: '#d8b154',
        fillOpacity: 0.14,
        strokeColor: '#f5df9c',
        strokeOpacity: 0.9,
        strokeWeight: 2.5,
        zIndex: 3,
      },
      {
        id: 'inner_baroque_1745',
        label: 'Inner Residenzstadt',
        paths: BASTIONS_1683,
        fillColor: '#c45e38',
        fillOpacity: 0.34,
        strokeColor: '#ffd4be',
        strokeOpacity: 0.95,
        strokeWeight: 2.5,
        zIndex: 5,
      },
      {
        id: 'schonbrunn_1745',
        label: 'Schloss Schönbrunn & Park',
        paths: SCHONBRUNN_ESTATE,
        fillColor: '#d8b154',
        fillOpacity: 0.38,
        strokeColor: '#fff0bd',
        strokeOpacity: 1,
        strokeWeight: 3,
        zIndex: 6,
      },
      {
        id: 'v_penz_1745',
        label: 'Penzing (outside gate)',
        paths: VILLAGE_POLYS.penzing,
        fillColor: '#a3894c',
        fillOpacity: 0.24,
        strokeColor: '#e0c684',
        strokeOpacity: 0.85,
        strokeWeight: 1.8,
        zIndex: 4,
      },
    ],
    polylines: [
      ...RIVER_POLYLINES,
      {
        id: 'imperial_road_1745',
        label: 'Imperial Carriage Road (Hofburg ↔ Schönbrunn)',
        path: HOFBURG_TO_SCHONBRUNN_ROUTE,
        strokeColor: '#f5d273',
        strokeOpacity: 0.95,
        strokeWeight: 3.5,
        zIndex: 7,
      },
    ],
    legend: [
      { label: 'Linienwall (today’s Gürtel)', color: '#d8b154', kind: 'line' },
      { label: 'Schönbrunn estate', color: '#d8b154', kind: 'fill' },
      { label: 'Hofburg ↔ Schönbrunn road', color: '#f5d273', kind: 'line' },
    ],
  },
  '1870': {
    polygons: [
      {
        id: 'greater_vienna_1870',
        label: 'Merged Greater Vienna (~178 km²)',
        paths: GREATER_VIENNA_1870,
        fillColor: '#4f8ca3',
        fillOpacity: 0.14,
        strokeColor: '#98d1e6',
        strokeOpacity: 0.86,
        strokeWeight: 2,
        zIndex: 2,
      },
      {
        id: 'schonbrunn_1870',
        label: 'Schönbrunn & Gloriette',
        paths: SCHONBRUNN_ESTATE,
        fillColor: '#d8b154',
        fillOpacity: 0.3,
        strokeColor: '#f5df9c',
        strokeOpacity: 0.95,
        strokeWeight: 2.5,
        zIndex: 5,
      },
    ],
    polylines: [
      ...RIVER_POLYLINES,
      {
        id: 'ringstrasse_1870',
        label: 'Ringstraße Boulevard (1865)',
        path: RINGSTRASSE_LOOP,
        strokeColor: '#f2c14e',
        strokeOpacity: 0.96,
        strokeWeight: 3.5,
        zIndex: 7,
      },
      {
        id: 'guertel_1870',
        label: 'Gürtel (former Linienwall)',
        path: LINIENWALL_1745.slice(0, 11),
        strokeColor: '#c9a66b',
        strokeOpacity: 0.82,
        strokeWeight: 2.5,
        dashed: true,
        zIndex: 5,
      },
    ],
    legend: [
      { label: 'Ringstraße loop', color: '#f2c14e', kind: 'line' },
      { label: 'Merged districts (1892)', color: '#4f8ca3', kind: 'fill' },
      { label: 'Former Linienwall / Gürtel', color: '#c9a66b', kind: 'line' },
    ],
  },
  '2026': {
    polygons: [
      {
        id: 'modern_vienna_2026',
        label: 'Modern Vienna — 23 Districts (414.8 km²)',
        paths: MODERN_VIENNA_2026,
        fillColor: '#3b82a3',
        fillOpacity: 0.08,
        strokeColor: '#7fc7e3',
        strokeOpacity: 0.78,
        strokeWeight: 2,
        zIndex: 1,
      },
      {
        id: 'castrum_ghost_2026',
        label: 'Original Roman Core (0.7% of area)',
        paths: ROMAN_CASTRUM,
        fillColor: '#d97742',
        fillOpacity: 0.28,
        strokeColor: '#ffd29d',
        strokeOpacity: 0.9,
        strokeWeight: 2,
        zIndex: 6,
      },
      {
        id: 'schonbrunn_2026',
        label: 'UNESCO Schönbrunn Park',
        paths: SCHONBRUNN_ESTATE,
        fillColor: '#d8b154',
        fillOpacity: 0.28,
        strokeColor: '#f5df9c',
        strokeOpacity: 0.95,
        strokeWeight: 2.5,
        zIndex: 5,
      },
    ],
    polylines: [
      ...RIVER_POLYLINES,
      {
        id: 'donauinsel_2026',
        label: 'Donauinsel (21 km flood shield)',
        path: DONAUINSEL,
        strokeColor: '#5ec99a',
        strokeOpacity: 0.95,
        strokeWeight: 4,
        zIndex: 5,
      },
      {
        id: 'ringstrasse_2026',
        label: 'Ringstraße Tram Loop',
        path: RINGSTRASSE_LOOP,
        strokeColor: '#e65545',
        strokeOpacity: 0.92,
        strokeWeight: 3,
        zIndex: 7,
      },
    ],
    legend: [
      { label: 'Roman Vindobona (18.5 ha)', color: '#d97742', kind: 'fill' },
      { label: 'Ringstraße tram', color: '#e65545', kind: 'line' },
      { label: 'Donauinsel flood shield', color: '#5ec99a', kind: 'line' },
    ],
  },
};

export const ERA_ANIMATED_ROUTES: Record<EraId, AnimatedRouteDef[]> = {
  '100': [
    {
      id: 'cav_100',
      label: 'Roman Cavalry Patrol',
      kind: 'cavalry',
      path: ROMAN_LIMES_ROAD,
      count: 2,
      cycleSeconds: 42,
      pingPong: true,
    },
    {
      id: 'boat_100',
      label: 'Danube Legion Barge',
      kind: 'boat',
      path: DONAUKANAL.slice(0, 8),
      count: 2,
      cycleSeconds: 56,
      pingPong: true,
    },
  ],
  '180': [
    {
      id: 'cav_180',
      label: 'Imperial Mounted Retinue',
      kind: 'cavalry',
      path: ROMAN_LIMES_ROAD,
      count: 3,
      cycleSeconds: 38,
      pingPong: true,
    },
    {
      id: 'cart_180',
      label: 'Supply Wagon (Aqueduct Corridor)',
      kind: 'cart',
      path: ROMAN_AQUEDUCT.slice(2),
      count: 1,
      cycleSeconds: 52,
      pingPong: true,
    },
    {
      id: 'boat_180',
      label: 'Frontier River Barge',
      kind: 'boat',
      path: DONAUKANAL.slice(0, 8),
      count: 2,
      cycleSeconds: 54,
      pingPong: true,
    },
  ],
  '1150': [
    {
      id: 'cart_1150',
      label: 'Village Horse Cart (Penzing ↔ Wienne)',
      kind: 'cart',
      path: VILLAGE_TRADE_ROAD,
      count: 2,
      cycleSeconds: 44,
      pingPong: true,
    },
    {
      id: 'boat_1150',
      label: 'Salt & Wine Barge',
      kind: 'boat',
      path: DONAUKANAL.slice(1, 8),
      count: 2,
      cycleSeconds: 50,
      pingPong: true,
    },
  ],
  '1400': [
    {
      id: 'cart_1400',
      label: 'Market Cart (Penzing ↔ City Gate)',
      kind: 'cart',
      path: VILLAGE_TRADE_ROAD,
      count: 2,
      cycleSeconds: 42,
      pingPong: true,
    },
    {
      id: 'cav_1400',
      label: 'Mounted Messenger',
      kind: 'cavalry',
      path: [
        { lat: 48.2085, lng: 16.3731 },
        { lat: 48.2015, lng: 16.3860 },
        { lat: 48.1977, lng: 16.4050 },
      ],
      count: 1,
      cycleSeconds: 32,
      pingPong: true,
    },
    {
      id: 'boat_1400',
      label: 'Danube Merchant Vessel',
      kind: 'boat',
      path: DONAUKANAL.slice(1, 8),
      count: 2,
      cycleSeconds: 52,
      pingPong: true,
    },
  ],
  '1683': [
    {
      id: 'cav_1683',
      label: 'Fortress Courier',
      kind: 'cavalry',
      path: GLACIS_1683,
      count: 2,
      cycleSeconds: 34,
      loop: true,
    },
    {
      id: 'cart_1683',
      label: 'Supply Wagon',
      kind: 'cart',
      path: VILLAGE_TRADE_ROAD,
      count: 2,
      cycleSeconds: 46,
      pingPong: true,
    },
    {
      id: 'boat_1683',
      label: 'Danube Supply Boat',
      kind: 'boat',
      path: DONAUKANAL.slice(1, 8),
      count: 2,
      cycleSeconds: 52,
      pingPong: true,
    },
  ],
  '1745': [
    {
      id: 'carriage_1745',
      label: 'Imperial Carriage (Hofburg ↔ Schönbrunn)',
      kind: 'carriage',
      path: HOFBURG_TO_SCHONBRUNN_ROUTE,
      count: 2,
      cycleSeconds: 40,
      pingPong: true,
    },
    {
      id: 'cart_1745',
      label: 'Silk & Market Wagon (Gumpendorf)',
      kind: 'cart',
      path: VILLAGE_TRADE_ROAD,
      count: 1,
      cycleSeconds: 48,
      pingPong: true,
    },
    {
      id: 'boat_1745',
      label: 'Danube Court Barge',
      kind: 'boat',
      path: DONAUKANAL.slice(1, 8),
      count: 2,
      cycleSeconds: 50,
      pingPong: true,
    },
  ],
  '1870': [
    {
      id: 'tram_1870',
      label: 'Horse Tram / Omnibus (Ringstraße)',
      kind: 'tram',
      path: RINGSTRASSE_LOOP,
      count: 2,
      cycleSeconds: 36,
      loop: true,
    },
    {
      id: 'carriage_1870',
      label: 'Royal Carriage (Hofburg ↔ Schönbrunn)',
      kind: 'carriage',
      path: HOFBURG_TO_SCHONBRUNN_ROUTE,
      count: 1,
      cycleSeconds: 42,
      pingPong: true,
    },
    {
      id: 'boat_1870',
      label: 'Danube Steamship',
      kind: 'boat',
      path: DANUBE_MAIN.slice(1, 8),
      count: 2,
      cycleSeconds: 50,
      pingPong: true,
    },
  ],
  '2026': [
    {
      id: 'tram_2026',
      label: 'Vienna Ringstraße Tram',
      kind: 'tram',
      path: RINGSTRASSE_LOOP,
      count: 3,
      cycleSeconds: 30,
      loop: true,
    },
    {
      id: 'boat_2026',
      label: 'Danube Passenger Vessel',
      kind: 'boat',
      path: DANUBE_MAIN.slice(1, 8),
      count: 2,
      cycleSeconds: 48,
      pingPong: true,
    },
    {
      id: 'boat_kanal_2026',
      label: 'Donaukanal Twin City Liner',
      kind: 'boat',
      path: DONAUKANAL.slice(2, 8),
      count: 1,
      cycleSeconds: 38,
      pingPong: true,
    },
  ],
};
