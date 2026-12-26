export interface LatLngLiteral {
  lat: number;
  lng: number;
}

const EARTH_RADIUS_METERS = 6371000;

function toRadians(deg: number): number {
  return (deg * Math.PI) / 180;
}

function toDegrees(rad: number): number {
  return (rad * 180) / Math.PI;
}

/**
 * Formats WGS84 decimal degrees into a human-readable coordinate label,
 * e.g. "48.2085° N, 16.3731° E".
 */
export function formatCoordinates(
  lat: number,
  lng: number,
  decimals = 4,
): string {
  const latDir = lat >= 0 ? 'N' : 'S';
  const lngDir = lng >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(decimals)}° ${latDir}, ${Math.abs(lng).toFixed(decimals)}° ${lngDir}`;
}

/**
 * Computes great-circle distance in meters between two WGS84 points.
 */
export function haversineDistanceMeters(
  a: LatLngLiteral,
  b: LatLngLiteral,
): number {
  const dLat = toRadians(b.lat - a.lat);
  const dLng = toRadians(b.lng - a.lng);
  const lat1 = toRadians(a.lat);
  const lat2 = toRadians(b.lat);

  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const h =
    sinDLat * sinDLat +
    Math.cos(lat1) * Math.cos(lat2) * sinDLng * sinDLng;
  return 2 * EARTH_RADIUS_METERS * Math.asin(Math.min(1, Math.sqrt(h)));
}

/**
 * Computes total length in meters of an ordered polyline path.
 */
export function polylineLengthMeters(path: LatLngLiteral[]): number {
  let total = 0;
  for (let i = 1; i < path.length; i++) {
    total += haversineDistanceMeters(path[i - 1], path[i]);
  }
  return total;
}

/**
 * Computes initial compass bearing (0° = North, 90° = East) from point A to B.
 */
export function computeBearingDeg(
  from: LatLngLiteral,
  to: LatLngLiteral,
): number {
  const lat1 = toRadians(from.lat);
  const lat2 = toRadians(to.lat);
  const dLng = toRadians(to.lng - from.lng);
  const y = Math.sin(dLng) * Math.cos(lat2);
  const x =
    Math.cos(lat1) * Math.sin(lat2) -
    Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);
  return (toDegrees(Math.atan2(y, x)) + 360) % 360;
}

/**
 * Samples a polyline at normalized distance t in [0, 1] (wrapping if loop=true,
 * bouncing back and forth if pingPong=true). Returns interpolated WGS84 coordinates
 * and forward heading in degrees.
 */
export function samplePolylineAtFraction(
  path: LatLngLiteral[],
  rawT: number,
  options?: { loop?: boolean; pingPong?: boolean },
): { position: LatLngLiteral; headingDeg: number } {
  if (path.length === 0) {
    return { position: { lat: 48.2085, lng: 16.3731 }, headingDeg: 0 };
  }
  if (path.length === 1) {
    return { position: { ...path[0] }, headingDeg: 0 };
  }

  let t = rawT;
  let reversed = false;

  if (options?.loop) {
    t = ((rawT % 1) + 1) % 1;
  } else if (options?.pingPong) {
    const cycle = ((rawT % 2) + 2) % 2;
    if (cycle > 1) {
      t = 2 - cycle;
      reversed = true;
    } else {
      t = cycle;
    }
  } else {
    t = Math.max(0, Math.min(1, rawT));
  }

  const segLengths: number[] = [];
  let totalLen = 0;
  for (let i = 1; i < path.length; i++) {
    const len = haversineDistanceMeters(path[i - 1], path[i]);
    segLengths.push(len);
    totalLen += len;
  }

  if (totalLen === 0) {
    return { position: { ...path[0] }, headingDeg: 0 };
  }

  const targetDist = t * totalLen;
  let accumulated = 0;

  for (let i = 0; i < segLengths.length; i++) {
    const segLen = segLengths[i];
    if (accumulated + segLen >= targetDist || i === segLengths.length - 1) {
      const localT = segLen > 0 ? Math.max(0, Math.min(1, (targetDist - accumulated) / segLen)) : 0;
      const a = path[i];
      const b = path[i + 1];
      const position: LatLngLiteral = {
        lat: a.lat + (b.lat - a.lat) * localT,
        lng: a.lng + (b.lng - a.lng) * localT,
      };
      const headingDeg = reversed
        ? computeBearingDeg(b, a)
        : computeBearingDeg(a, b);
      return { position, headingDeg };
    }
    accumulated += segLen;
  }

  return {
    position: { ...path[path.length - 1] },
    headingDeg: computeBearingDeg(path[path.length - 2], path[path.length - 1]),
  };
}

/**
 * Estimates polygon area in hectares using local equirectangular projection.
 * Highly accurate at city scale (e.g., Vienna at ~48.2° N).
 */
export function polygonAreaHectares(ring: LatLngLiteral[]): number {
  if (ring.length < 3) return 0;

  const meanLatRad = toRadians(
    ring.reduce((sum, pt) => sum + pt.lat, 0) / ring.length,
  );
  const metersPerDegLat = 111132.92;
  const metersPerDegLng = 111319.49 * Math.cos(meanLatRad);

  let twiceArea = 0;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i];
    const b = ring[(i + 1) % ring.length];
    const ax = a.lng * metersPerDegLng;
    const ay = a.lat * metersPerDegLat;
    const bx = b.lng * metersPerDegLng;
    const by = b.lat * metersPerDegLat;
    twiceArea += ax * by - bx * ay;
  }

  const areaSqMeters = Math.abs(twiceArea) / 2;
  return areaSqMeters / 10000;
}

/**
 * Computes geographic bounding box enclosing a set of points.
 */
export function getBoundsForPoints(points: LatLngLiteral[]): {
  north: number;
  south: number;
  east: number;
  west: number;
} {
  let north = -90;
  let south = 90;
  let east = -180;
  let west = 180;

  for (const pt of points) {
    if (pt.lat > north) north = pt.lat;
    if (pt.lat < south) south = pt.lat;
    if (pt.lng > east) east = pt.lng;
    if (pt.lng < west) west = pt.lng;
  }

  return { north, south, east, west };
}
