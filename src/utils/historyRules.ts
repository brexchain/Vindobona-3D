import {
  CAMERA_PRESETS,
  CameraPreset,
  EraId,
  HISTORICAL_ERAS,
  HistoricalEra,
  LandmarkRecord,
  LANDMARKS,
  SCHONBRUNN_TIMELINE,
  SchonbrunnPhase,
} from '../data/historyData';

export const ERA_ORDER: EraId[] = HISTORICAL_ERAS.map((e) => e.id);

export function getEraIndex(eraId: EraId): number {
  const idx = ERA_ORDER.indexOf(eraId);
  return idx >= 0 ? idx : 0;
}

export function getEraById(eraId: EraId): HistoricalEra {
  return HISTORICAL_ERAS[getEraIndex(eraId)];
}

export function getAdjacentEraId(eraId: EraId, delta: -1 | 1): EraId {
  const idx = getEraIndex(eraId);
  const next = Math.max(0, Math.min(ERA_ORDER.length - 1, idx + delta));
  return ERA_ORDER[next];
}

export function getNextTourEraId(eraId: EraId): EraId {
  const idx = getEraIndex(eraId);
  return ERA_ORDER[(idx + 1) % ERA_ORDER.length];
}

export function isEraAtLeast(current: EraId, target: EraId): boolean {
  return getEraIndex(current) >= getEraIndex(target);
}

/** How many times larger the given era is compared to Roman Vindobona (18.5 ha) */
export function getFootprintGrowthMultiple(eraId: EraId): number {
  const base = HISTORICAL_ERAS[0].areaHectares;
  const current = getEraById(eraId).areaHectares;
  return Math.round((current / base) * 10) / 10;
}

/** Logarithmic percentage [0..100] for visual footprint comparison bars */
export function getLogFootprintPercent(areaHectares: number): number {
  const minLog = Math.log10(10);
  const maxLog = Math.log10(45000);
  const clamped = Math.max(10, Math.min(45000, areaHectares));
  return Math.round(((Math.log10(clamped) - minLog) / (maxLog - minLog)) * 100);
}

export function getVisibleLandmarksForEra(eraId: EraId): LandmarkRecord[] {
  return LANDMARKS.filter((lm) => isEraAtLeast(eraId, lm.firstAppearsEra));
}

export function getCameraPresetById(id: string): CameraPreset {
  return CAMERA_PRESETS.find((p) => p.id === id) ?? CAMERA_PRESETS[0];
}

export function getRelevantSchonbrunnPhase(eraId: EraId): SchonbrunnPhase {
  const idx = getEraIndex(eraId);
  let matched = SCHONBRUNN_TIMELINE[0];
  for (const phase of SCHONBRUNN_TIMELINE) {
    if (getEraIndex(phase.eraId) <= idx) {
      matched = phase;
    }
  }
  return matched;
}

export function formatAreaGrowthBadge(eraId: EraId): string {
  const mult = getFootprintGrowthMultiple(eraId);
  if (mult <= 1.05) return '1× baseline';
  if (mult >= 100) return `${Math.round(mult).toLocaleString()}× Vindobona`;
  return `${mult.toFixed(1)}× Vindobona`;
}
