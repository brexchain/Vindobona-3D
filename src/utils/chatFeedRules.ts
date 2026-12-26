import { EraId } from '../data/historyData';
import { HABSBURG_REPUBLIC_CHAPTERS } from '../data/habsburgRepublicData';
import { HistoricalRide, RideStop } from '../data/historicalRides';
import {
  formatAreaGrowthBadge,
  getEraById,
  getRelevantSchonbrunnPhase,
} from './historyRules';
import {
  getBuildingById,
  getVehicleDisplayName,
  RideVehicleType,
} from './rideRules';

export type ChatMessageKind = 'era' | 'fact' | 'schonbrunn' | 'habsburg' | 'ride';

export interface ChatMessage {
  id: string;
  kind: ChatMessageKind;
  kicker: string;
  title: string;
  body: string;
  subnote?: string;
  eraId?: EraId;
  actionBuildingId?: string;
  actionLabel?: string;
}

const ERA_TO_HABSBURG_CHAPTER: Partial<Record<EraId, string>> = {
  '1400': 'hr_rise',
  '1683': 'hr_baroque',
  '1745': 'hr_baroque',
  '1870': 'hr_1918_first_republic',
  '2026': 'hr_1938_1955',
};

/**
 * Generates curated conversational story chatboxes when entering a century in Auto Tour or Timeline mode.
 */
export function buildEraChatMessages(eraId: EraId): ChatMessage[] {
  const era = getEraById(eraId);
  const firstFact = era.hiddenFacts[0];
  const messages: ChatMessage[] = [
    {
      id: `era_${era.id}_intro`,
      kind: 'era',
      eraId: era.id,
      kicker: `${era.shortLabel} · ${era.cityName} · ${era.areaLabel}`,
      title: era.eraTitle,
      body: era.storyLead,
      subnote: era.figureHighlight
        ? `${era.figureHighlight.name} (${era.figureHighlight.years}) — ${era.figureHighlight.note}`
        : `${era.nameNote} · Scale: ${formatAreaGrowthBadge(era.id)}`,
    },
  ];

  if (era.id === '1400' || era.id === '1683' || era.id === '1745') {
    const schon = getRelevantSchonbrunnPhase(era.id);
    messages.push({
      id: `era_${era.id}_schonbrunn`,
      kind: 'schonbrunn',
      eraId: era.id,
      kicker: `Schönbrunn · ${schon.year}`,
      title: schon.title,
      body: schon.summary,
      subnote: `Surroundings: ${schon.surroundings}`,
      actionBuildingId: era.id === '1745' ? 'b_schonbrunn' : undefined,
      actionLabel: era.id === '1745' ? 'Inspect Schönbrunn' : undefined,
    });
  } else if (era.id === '1870' || era.id === '2026') {
    const chapterId = ERA_TO_HABSBURG_CHAPTER[era.id];
    const chapter = HABSBURG_REPUBLIC_CHAPTERS.find((c) => c.id === chapterId);
    if (chapter) {
      messages.push({
        id: `era_${era.id}_habsburg_${chapter.id}`,
        kind: 'habsburg',
        eraId: era.id,
        kicker: `Habsburgs & Republic · ${chapter.years}`,
        title: chapter.title,
        body: chapter.turningPoint,
        subnote: `${chapter.viennaMilestone} · ${chapter.keyFigures}`,
      });
    }
  } else if (firstFact) {
    messages.push({
      id: `era_${era.id}_fact_0`,
      kind: 'fact',
      eraId: era.id,
      kicker: `Hidden Vienna · ${firstFact.location}`,
      title: firstFact.title,
      body: firstFact.detail,
      subnote: era.villageStatus[1]
        ? `${era.villageStatus[1].name} (${era.villageStatus[1].historicalSpelling}): ${era.villageStatus[1].status}`
        : undefined,
    });
  }

  return messages;
}

/**
 * Generates an extra follow-up hidden-fact or Habsburg/Republic chatbox mid-stay during Auto Tour.
 */
export function buildEraSecondaryFactMessage(eraId: EraId): ChatMessage | null {
  const era = getEraById(eraId);
  if (eraId === '1400' || eraId === '2026') {
    const chapterId = eraId === '2026' ? 'hr_modern_republic' : 'hr_rise';
    const chapter = HABSBURG_REPUBLIC_CHAPTERS.find((c) => c.id === chapterId);
    if (chapter) {
      return {
        id: `era_${era.id}_habsburg_extra_${chapter.id}`,
        kind: 'habsburg',
        eraId: era.id,
        kicker: `Habsburgs & Republic · ${chapter.years}`,
        title: chapter.title,
        body: chapter.story,
        subnote: `Milestone: ${chapter.viennaMilestone}`,
      };
    }
  }

  const fact = era.hiddenFacts[1] ?? era.hiddenFacts[0];
  if (!fact) return null;
  return {
    id: `era_${era.id}_fact_extra_${fact.title}`,
    kind: 'fact',
    eraId: era.id,
    kicker: `${era.shortLabel} · ${fact.location}`,
    title: fact.title,
    body: fact.detail,
    subnote: `Surrounding districts: ${era.villageStatus
      .slice(0, 3)
      .map((v) => `${v.name} (${v.status})`)
      .join(' · ')}`,
  };
}

/**
 * Builds a live street-ride chatbox as the vehicle (Horse, Carriage, Tram, or EV) passes a stop.
 */
export function buildRideStopChatMessage(
  ride: HistoricalRide,
  stopIndex: number,
  stop: RideStop,
  vehicle: RideVehicleType,
): ChatMessage {
  const vehicleTag = getVehicleDisplayName(vehicle);
  const building = stop.buildingId ? getBuildingById(stop.buildingId) : null;

  return {
    id: `ride_${ride.id}_stop_${stop.id}`,
    kind: 'ride',
    eraId: ride.eraId,
    kicker: `${vehicleTag} · Stop ${stopIndex + 1}/${ride.stops.length} · ${stop.yearLabel}`,
    title: `${stop.streetName} — ${stop.title}`,
    body: stop.narrative,
    subnote: `Why named: ${stop.streetNameOrigin}`,
    actionBuildingId: building?.id,
    actionLabel: building
      ? `${building.name} (built ${building.builtWhen})`
      : undefined,
  };
}

/**
 * Appends new chatboxes without duplicating existing message IDs, keeping at most `maxItems`.
 */
export function appendUniqueChatMessages(
  existing: ChatMessage[],
  incoming: ChatMessage[],
  maxItems = 24,
): ChatMessage[] {
  const seen = new Set(existing.map((m) => m.id));
  const next = [...existing];
  for (const item of incoming) {
    if (!seen.has(item.id)) {
      seen.add(item.id);
      next.push(item);
    }
  }
  if (next.length > maxItems) {
    return next.slice(next.length - maxItems);
  }
  return next;
}
