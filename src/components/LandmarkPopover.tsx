import { EraId, LandmarkRecord } from '../data/historyData';
import { LANDMARK_GEO_COORDS } from '../data/geoData';
import { formatCoordinates } from '../utils/geoMath';
import { MapPin, X } from 'lucide-react';

interface LandmarkPopoverProps {
  landmark: LandmarkRecord | null;
  activeEra: EraId;
  onClose: () => void;
}

export function LandmarkPopover({ landmark, activeEra, onClose }: LandmarkPopoverProps) {
  if (!landmark) return null;

  const eraNote = landmark.eraNotes[activeEra] || landmark.summary;
  const coords = LANDMARK_GEO_COORDS[landmark.id];

  return (
    <aside
      aria-label={`Details for ${landmark.name}`}
      className="pointer-events-auto fixed left-5 top-[156px] z-25 w-[min(320px,calc(100vw-2.5rem))] rounded-xl border border-white/14 p-4 shadow-2xl md:left-7"
      style={{ backgroundColor: 'rgba(19, 24, 30, 0.92)' }}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="text-[11px] font-medium text-[#d8b154]">
            {landmark.historicalName}
            <span className="mx-1.5 text-white/30">·</span>
            <span className="text-[#f4f1ea]/65">{landmark.modernDistrict}</span>
          </div>
          <h3
            className="mt-0.5 text-xl font-semibold text-[#f4f1ea]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {landmark.name}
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
          aria-label={`Close ${landmark.name} details`}
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[#f4f1ea]/65 hover:bg-white/10 hover:text-[#f4f1ea]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      <p className="mt-2 text-[13px] leading-relaxed text-[#f4f1ea]/84">{eraNote}</p>
      <div className="mt-3 border-t border-white/10 pt-2.5 text-xs leading-relaxed text-[#f4f1ea]/68">
        <span className="font-medium text-[#d8b154]">Did you know? </span>
        {landmark.hiddenDetail}
      </div>
    </aside>
  );
}
