/**
 * Pure deterministic terrain & hydrography math for the Vienna Basin 3D diorama.
 * Right-handed Y-up coordinate space.
 * Inner City / Vindobona sits near (4, 0, -2); Danube curves along the north/east;
 * Wienerwald hills rise along the west/northwest; Schönbrunn Gloriette ridge sits at (-34, 9.5, 36).
 */

export const WORLD_RADIUS = 160;
export const WATER_LEVEL = -0.7;

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/** Z coordinate of the regulated main Danube channel center for a given X */
export function danubeMainZ(x: number): number {
  return -44.5 + (x - 4) * 1.06 + Math.sin(x * 0.04) * 1.2;
}

/** Z coordinate of the Donaukanal (older Roman/medieval navigable arm hugging Inner City) */
export function donaukanalZ(x: number): number {
  if (x < 0) {
    return -10.3 + x * 1.3;
  }
  return -7.2 + (x - 4) * 0.54 + Math.sin(x * 0.05) * 0.5;
}

/** Z coordinate of the Wien River flowing W→E past Penzing, Schönbrunn north, and Gumpendorf, joining Donaukanal east of First District */
export function wienRiverZ(x: number): number {
  if (x < 10) {
    return 17.8 - (x + 20) * 0.12 + Math.sin((x + 42) * 0.06) * 0.8;
  }
  const t = smoothstep(10, 22, x);
  const wienEnd = 17.8 - 30 * 0.12 + Math.sin(52 * 0.06) * 0.8;
  return wienEnd * (1 - t) + donaukanalZ(x) * t;
}

/** Distance to closest point on the regulated Danube axis */
export function distanceToDanubeMain(x: number, z: number): number {
  return Math.abs(z - danubeMainZ(x)) / 1.46;
}

/** Distance to Donaukanal */
export function distanceToDonaukanal(x: number, z: number): number {
  return Math.abs(z - donaukanalZ(x)) / 1.22;
}

/** Distance to Wien River (only west of confluence around x=22) */
export function distanceToWienRiver(x: number, z: number): number {
  if (x > 23) return 999;
  return Math.abs(z - wienRiverZ(x)) / 1.02;
}

function hashNoise2D(x: number, z: number): number {
  const n1 = Math.sin(x * 0.075 + z * 0.045) * Math.cos(z * 0.08 - x * 0.03);
  const n2 = Math.sin(x * 0.19 - z * 0.13) * 0.4;
  const n3 = Math.cos(x * 0.03 + z * 0.035 + 1.2) * 0.6;
  return n1 * 0.5 + n2 * 0.25 + n3 * 0.25;
}

/** Deterministic ground elevation at world (x, z). */
export function groundHeightAt(x: number, z: number): number {
  let h = 0.35;

  // Gentle basin undulations
  h += hashNoise2D(x, z) * 0.45;

  // Western Wienerwald hills (rising smoothly beyond x < -26)
  const westHill = smoothstep(-24, -108, x);
  h += westHill * (16 + Math.sin(z * 0.05) * 4.5 + Math.cos(z * 0.09 + 0.6) * 2.5);

  // Kahlenberg / Leopoldsberg ridge north-west of Grinzing
  const dxK = x + 18;
  const dzK = z + 56;
  const kahlenDist = Math.sqrt(dxK * dxK * 0.55 + dzK * dzK);
  h += Math.max(0, 1 - kahlenDist / 48) * 18.5;

  // Grinzing vineyard slope (north of Inner City, west of Danube)
  const dxG = x + 13.9;
  const dzG = z + 42.6;
  const grinDist = Math.sqrt(dxG * dxG * 0.6 + dzG * dzG);
  h += Math.max(0, 1 - grinDist / 26) * 4.0;

  // Schönbrunn Gloriette Ridge at (-35.1, 31) — keeps (-34, 38) elevated for ridge views
  const dxS = x + 34.5;
  const dzS = z - 34;
  const ridgeFactor = Math.exp(-(dxS * dxS) / 420 - (dzS * dzS) / 95);
  h += ridgeFactor * 10.2;

  // Broad flat plateau for Schönbrunn Palace courtyard around (-32.5, 22.8)
  const dxP = x + 32.5;
  const dzP = z - 22.8;
  const palaceFlat = Math.exp(-(dxP * dxP) / 145 - (dzP * dzP) / 68);
  h = h * (1 - palaceFlat * 0.85) + 0.85 * (palaceFlat * 0.85);

  // Keep Inner City / Vindobona terrace slightly elevated & flat (0.95m)
  const dxC = x - 4;
  const dzC = z + 2;
  const coreFlat = Math.exp(-(dxC * dxC) / 190 - (dzC * dzC) / 150);
  h = h * (1 - coreFlat * 0.92) + 0.95 * (coreFlat * 0.92);

  // Keep Gumpendorf gently elevated terrace (-9.7, 13.7)
  const dxGu = x + 9.7;
  const dzGu = z - 13.7;
  const gumpFlat = Math.exp(-(dxGu * dxGu) / 60 - (dzGu * dzGu) / 38);
  h = h * (1 - gumpFlat * 0.72) + 0.8 * (gumpFlat * 0.72);

  // Keep Penzing flat enough for village settlement (-37.2, 17.6)
  const dxPe = x + 37.2;
  const dzPe = z - 17.6;
  const penzFlat = Math.exp(-(dxPe * dxPe) / 60 - (dzPe * dzPe) / 40);
  h = h * (1 - penzFlat * 0.75) + 1.05 * (penzFlat * 0.75);

  // Keep Erdberg terrace flat (24.9, 10.9)
  const dxE = x - 24.9;
  const dzE = z - 10.9;
  const erdFlat = Math.exp(-(dxE * dxE) / 80 - (dzE * dzE) / 55);
  h = h * (1 - erdFlat * 0.8) + 0.65 * (erdFlat * 0.8);

  // Carve regulated Danube main channel bed
  const dDanube = distanceToDanubeMain(x, z);
  if (dDanube < 3.6) {
    const carve = 1 - smoothstep(1.5, 3.6, dDanube);
    h = h * (1 - carve) + -2.3 * carve;
  }

  // Carve Donaukanal arm
  const dKanal = distanceToDonaukanal(x, z);
  if (dKanal < 2.6 && x > -58) {
    const carve = 1 - smoothstep(1.0, 2.6, dKanal);
    h = h * (1 - carve) + -1.8 * carve;
  }

  // Carve Wien River stream bed
  const dWien = distanceToWienRiver(x, z);
  if (dWien < 2.2 && x < 23) {
    const carve = 1 - smoothstep(0.8, 2.2, dWien);
    h = h * (1 - carve) + -1.55 * carve;
  }

  // Flatten outer Donau City plain slightly
  if (z < danubeMainZ(x) - 4) {
    const plain = smoothstep(danubeMainZ(x) - 4, danubeMainZ(x) - 14, z);
    h = h * (1 - plain * 0.65) + 0.4 * (plain * 0.65);
  }

  // Subtle distant rim hills in far south/east so the horizon feels naturally enclosed
  const dist = Math.sqrt(x * x + z * z);
  const rim = smoothstep(95, 155, dist);
  h += rim * (3.5 + Math.sin(Math.atan2(z, x) * 5) * 2.0);

  return h;
}

/** True if point sits inside the active riverbeds (used to avoid planting trees/houses in water) */
export function isWaterPoint(x: number, z: number): boolean {
  if (distanceToDanubeMain(x, z) < 2.2) return true;
  if (x > -56 && distanceToDonaukanal(x, z) < 1.4) return true;
  if (x < 23 && distanceToWienRiver(x, z) < 1.1) return true;
  return false;
}

/** Exact building seat elevation (never below slight embankment above water) */
export function buildGroundY(x: number, z: number): number {
  return Math.max(0.25, groundHeightAt(x, z));
}
