import { LatLngLiteral } from './geoMath';

/**
 * Calibrated anchor aligning the Three.js Vienna Basin diorama with true WGS84 coordinates.
 * Inner City / Vindobona castrum center sits at world (4, -2) = 48.2116° N, 16.3712° E.
 * +X = East, -X = West, -Z = North, +Z = South.
 * Scale: 1 world unit = 120 meters.
 */
export const ANCHOR_WORLD_X = 4;
export const ANCHOR_WORLD_Z = -2;
export const ANCHOR_LAT = 48.2116;
export const ANCHOR_LNG = 16.3712;
export const METERS_PER_WORLD_UNIT = 120;

// At 48.21° N: 1° lat ≈ 111,195 m, 1° lng ≈ 74,185 m
export const LNG_PER_WORLD_UNIT = METERS_PER_WORLD_UNIT / 74185; // ~0.0016176° E per +1 X
export const LAT_PER_WORLD_UNIT = -METERS_PER_WORLD_UNIT / 111195; // ~-0.0010792° N per +1 Z (South)

/**
 * Converts a Three.js diorama world position (x, z) to WGS84 (lat, lng).
 */
export function worldXZToLatLng(x: number, z: number): LatLngLiteral {
  return {
    lat: ANCHOR_LAT + (z - ANCHOR_WORLD_Z) * LAT_PER_WORLD_UNIT,
    lng: ANCHOR_LNG + (x - ANCHOR_WORLD_X) * LNG_PER_WORLD_UNIT,
  };
}

/**
 * Inverse projection: converts real WGS84 (lat, lng) into Three.js diorama (x, z).
 */
export function latLngToWorldXZ(lat: number, lng: number): { x: number; z: number } {
  return {
    x: ANCHOR_WORLD_X + (lng - ANCHOR_LNG) / LNG_PER_WORLD_UNIT,
    z: ANCHOR_WORLD_Z + (lat - ANCHOR_LAT) / LAT_PER_WORLD_UNIT,
  };
}

/**
 * Matches horizontal ground meters-per-pixel between Three.js PerspectiveCamera and Web Mercator Google Maps.
 */
export function cameraDistanceToMapZoom(
  distance: number,
  viewportHeight = 800,
  fovDeg = 42,
): number {
  const clampedDist = Math.max(12, Math.min(180, distance));
  const safeHeight = Math.max(320, viewportHeight);
  const tanHalfFov = Math.tan(((fovDeg * 0.5) * Math.PI) / 180);
  const worldMetersPerPixel = (2 * clampedDist * tanHalfFov * METERS_PER_WORLD_UNIT) / safeHeight;
  // Web Mercator meters per pixel at lat 48.2116° N = 156543.03392 * cos(lat) / 2^zoom ≈ 104315 / 2^zoom
  const metersAtZoom0 = 156543.03392 * Math.cos((ANCHOR_LAT * Math.PI) / 180);
  const rawZoom = Math.log2(metersAtZoom0 / worldMetersPerPixel);
  return Math.max(11.4, Math.min(16.2, Number(rawZoom.toFixed(2))));
}

/**
 * Computes true geographic compass heading [0, 360) for a Three.js camera looking from (camX, camZ) to (targetX, targetZ).
 * 0° = North (-Z), 90° = East (+X), 180° = South (+Z), 270° = West (-X).
 */
export function computeCameraHeadingDeg(
  camX: number,
  camZ: number,
  targetX: number,
  targetZ: number,
): number {
  const vx = targetX - camX;
  const vz = targetZ - camZ;
  if (Math.hypot(vx, vz) < 1e-5) return 0;
  const deg = (Math.atan2(vx, -vz) * 180) / Math.PI;
  return ((deg % 360) + 360) % 360;
}

/**
 * Computes camera tilt in degrees from vertical (0° = straight top-down, 90° = horizontal).
 */
export function computeCameraTiltDeg(
  camY: number,
  targetY: number,
  horizontalDist: number,
): number {
  const dy = Math.max(0.01, camY - targetY);
  const tilt = (Math.atan2(Math.max(0, horizontalDist), dy) * 180) / Math.PI;
  return Math.max(0, Math.min(85, tilt));
}

export type CardinalDirection = 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW';

const CARDINALS: CardinalDirection[] = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];

export function getCardinalDirection(headingDeg: number): CardinalDirection {
  const normalized = ((headingDeg % 360) + 360) % 360;
  const index = Math.round(normalized / 45) % 8;
  return CARDINALS[index];
}

export function formatCompassReading(headingDeg: number): string {
  const normalized = Math.round(((headingDeg % 360) + 360) % 360) % 360;
  const padded = String(normalized).padStart(3, '0');
  return `${padded}° ${getCardinalDirection(normalized)}`;
}
