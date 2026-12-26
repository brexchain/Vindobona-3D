import { EraId } from '../data/historyData';
import {
  ANTIQUE_STREETS,
  AntiqueStreet,
  HISTORIC_BUILDINGS,
  HISTORICAL_RIDES,
  HistoricBuilding,
  HistoricalRide,
  RideStop,
} from '../data/historicalRides';
import { isEraAtLeast } from './historyRules';
import { polylineLengthMeters } from './geoMath';

export function getRideById(id: string | null): HistoricalRide | null {
  if (!id) return null;
  return HISTORICAL_RIDES.find((r) => r.id === id) ?? null;
}

export function getStreetById(id: string): AntiqueStreet | null {
  return ANTIQUE_STREETS.find((s) => s.id === id) ?? null;
}

export function getBuildingById(id: string | null | undefined): HistoricBuilding | null {
  if (!id) return null;
  return HISTORIC_BUILDINGS.find((b) => b.id === id) ?? null;
}

export function getVisibleStreetsForEra(eraId: EraId): AntiqueStreet[] {
  return ANTIQUE_STREETS.filter((s) => isEraAtLeast(eraId, s.eraFirstVisible));
}

export function getVisibleBuildingsForEra(eraId: EraId): HistoricBuilding[] {
  return HISTORIC_BUILDINGS.filter((b) => isEraAtLeast(eraId, b.eraFirstVisible));
}

/**
 * Returns the active RideStop and its index for a normalized ride progress t in [0, 1].
 */
export function getActiveRideStop(
  ride: HistoricalRide,
  progress: number,
): { index: number; stop: RideStop } {
  const clamped = Math.max(0, Math.min(1, progress));
  let activeIndex = 0;
  for (let i = 0; i < ride.stops.length; i++) {
    if (clamped >= ride.stops[i].atFraction - 0.005) {
      activeIndex = i;
    }
  }
  return { index: activeIndex, stop: ride.stops[activeIndex] };
}

/**
 * Splits a polyline path into completed and remaining portions at fraction t in [0, 1].
 */
export function splitPathAtFraction<T extends { lat: number; lng: number }>(
  path: T[],
  rawT: number,
): { completed: { lat: number; lng: number }[]; remaining: { lat: number; lng: number }[] } {
  const t = Math.max(0, Math.min(1, rawT));
  if (path.length < 2) {
    return { completed: path.map((p) => ({ lat: p.lat, lng: p.lng })), remaining: [] };
  }

  const segLens: number[] = [];
  let total = 0;
  for (let i = 1; i < path.length; i++) {
    const len = polylineLengthMeters([path[i - 1], path[i]]);
    segLens.push(len);
    total += len;
  }

  if (total === 0) {
    return { completed: [path[0]], remaining: path.slice(1) };
  }

  const target = t * total;
  let acc = 0;
  const completed: { lat: number; lng: number }[] = [{ lat: path[0].lat, lng: path[0].lng }];

  for (let i = 0; i < segLens.length; i++) {
    const segLen = segLens[i];
    if (acc + segLen >= target) {
      const localT = segLen > 0 ? Math.max(0, Math.min(1, (target - acc) / segLen)) : 0;
      const a = path[i];
      const b = path[i + 1];
      const mid = {
        lat: a.lat + (b.lat - a.lat) * localT,
        lng: a.lng + (b.lng - a.lng) * localT,
      };
      completed.push(mid);
      const remaining = [mid, ...path.slice(i + 1).map((p) => ({ lat: p.lat, lng: p.lng }))];
      return { completed, remaining };
    }
    acc += segLen;
    completed.push({ lat: path[i + 1].lat, lng: path[i + 1].lng });
  }

  return { completed, remaining: [] };
}

export function formatRideDistance(meters: number): string {
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(2)} km`;
}
