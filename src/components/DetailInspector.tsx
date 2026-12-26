import { EraId, LandmarkRecord } from '../data/historyData';
import { AntiqueStreet, HistoricBuilding } from '../data/historicalRides';
import { LANDMARK_GEO_COORDS } from '../data/geoData';
import { formatCoordinates } from '../utils/geoMath';
import { Landmark, MapPin, Signpost, X } from 'lucide-react';

export type InspectedSelection =
  | { type: 'landmark'; data: LandmarkRecord }
  | { type: 'building'; data: HistoricBuilding }
  | { type: 'street'; data: AntiqueStreet }
  | null;

interface DetailInspectorProps {
  selection: InspectedSelection;
  activeEra: EraId;
  onClose: () => void;
  quotaExceeded?: boolean;
}

export function DetailInspector({
  selection,
  activeEra,
  onClose,
  quotaExceeded = false,
}: DetailInspectorProps) {
  if (!selection) return null;

  const topClass = quotaExceeded ? 'top-[206px]' : 'top-[166px]';

  if (selection.type === 'building') {
    const b = selection.data;
    return (
      <aside
        aria-label={`Building dossier for ${b.name}`}
        className={`pointer-events-auto fixed left-5 z-30 w-[min(344px,calc(100vw-2.5rem))] rounded-xl border border-[#d8b154]/35 p-4 shadow-2xl md:left-7 ${topClass}`}
        style={{ backgroundColor: 'rgba(15, 20, 26, 0.94)' }}
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#d8b154]">
              <Landmark className="h-3.5 w-3.5 shrink-0" />
              <span>{b.historicalName}</span>
              <span className="text-white/30">·</span>
              <span className="text-[#f4f1ea]/65">{b.modernDistrict}</span>
            </div>
            <h3
              className="mt-0.5 text-xl font-semibold leading-tight text-[#f4f1ea]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {b.name}
            </h3>
            <div className="mt-1 inline-flex items-center gap-1.5 font-mono text-[11px] text-[#7fc7e3] tabular-nums">
              <MapPin className="h-3 w-3 shrink-0" />
              <span>{formatCoordinates(b.coords.lat, b.coords.lng)}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${b.name} details`}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[#f4f1ea]/65 hover:bg-white/10 hover:text-[#f4f1ea]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Construction Metadata */}
        <dl className="mt-3 grid grid-cols-1 gap-1.5 rounded-lg border border-white/10 bg-white/4 px-3 py-2 text-xs">
          <div className="flex justify-between gap-2">
            <dt className="text-[#f4f1ea]/55">Built</dt>
            <dd className="text-right font-mono font-medium text-[#f5df9c] tabular-nums">
              {b.builtWhen}
            </dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-[#f4f1ea]/55">By Whom</dt>
            <dd className="text-right text-[#f4f1ea]/92">{b.builtBy}</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-[#f4f1ea]/55">Style</dt>
            <dd className="text-right text-[#f4f1ea]/82">{b.style}</dd>
          </div>
        </dl>

        <p className="mt-2.5 text-[13px] leading-relaxed text-[#f4f1ea]/86">
          {b.whyBuilt}
        </p>

        <div className="mt-2.5 border-t border-white/10 pt-2 text-xs leading-relaxed text-[#f4f1ea]/70">
          <span className="font-medium text-[#d8b154]">Hidden detail: </span>
          {b.hiddenDetail}
        </div>
      </aside>
    );
  }

  if (selection.type === 'street') {
    const s = selection.data;
    return (
      <aside
        aria-label={`Street history for ${s.modernName}`}
        className={`pointer-events-auto fixed left-5 z-30 w-[min(344px,calc(100vw-2.5rem))] rounded-xl border border-[#d8b154]/35 p-4 shadow-2xl md:left-7 ${topClass}`}
        style={{ backgroundColor: 'rgba(15, 20, 26, 0.94)' }}
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#d8b154]">
              <Signpost className="h-3.5 w-3.5 shrink-0" />
              <span>Antique Street History</span>
            </div>
            <h3
              className="mt-0.5 text-xl font-semibold leading-tight text-[#f4f1ea]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {s.modernName}
            </h3>
            <div className="mt-0.5 text-xs text-[#f4f1ea]/65">
              Formerly: <span className="text-[#f5df9c]">{s.antiqueName}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${s.modernName} details`}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[#f4f1ea]/65 hover:bg-white/10 hover:text-[#f4f1ea]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-2.5 rounded-lg border border-[#d8b154]/25 bg-[#d8b154]/8 px-3 py-2 text-xs leading-relaxed">
          <div className="font-mono text-[11px] text-[#d8b154] tabular-nums">
            Named: {s.namedWhen}
          </div>
          <p className="mt-1 text-[#f4f1ea]/90">{s.whyNamed}</p>
        </div>

        <p className="mt-2.5 text-[13px] leading-relaxed text-[#f4f1ea]/80">
          {s.story}
        </p>
      </aside>
    );
  }

  // Fallback: Area / Village Landmark
  const lm = selection.data;
  const eraNote = lm.eraNotes[activeEra] || lm.summary;
  const coords = LANDMARK_GEO_COORDS[lm.id];

  return (
    <aside
      aria-label={`Details for ${lm.name}`}
      className={`pointer-events-auto fixed left-5 z-30 w-[min(320px,calc(100vw-2.5rem))] rounded-xl border border-white/14 p-4 shadow-2xl md:left-7 ${topClass}`}
      style={{ backgroundColor: 'rgba(15, 20, 26, 0.94)' }}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="text-[11px] font-medium text-[#d8b154]">
            {lm.historicalName}
            <span className="mx-1.5 text-white/30">·</span>
            <span className="text-[#f4f1ea]/65">{lm.modernDistrict}</span>
          </div>
          <h3
            className="mt-0.5 text-xl font-semibold text-[#f4f1ea]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {lm.name}
          </h3>
          {coords && (
            <div className="mt-1 inline-flex items-center gap-1.5 font-mono text-[11px] text-[#7fc7e3] tabular-nums">
              <MapPin className="h-3 w-3 shrink-0" />
              <span>{formatCoordinates(coords.lat, coords.lng)}</span>
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={`Close ${lm.name} details`}
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[#f4f1ea]/65 hover:bg-white/10 hover:text-[#f4f1ea]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      <p className="mt-2 text-[13px] leading-relaxed text-[#f4f1ea]/84">{eraNote}</p>
      <div className="mt-3 border-t border-white/10 pt-2.5 text-xs leading-relaxed text-[#f4f1ea]/68">
        <span className="font-medium text-[#d8b154]">Did you know? </span>
        {lm.hiddenDetail}
      </div>
    </aside>
  );
}
