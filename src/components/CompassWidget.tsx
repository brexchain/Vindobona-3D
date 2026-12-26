import { Compass } from 'lucide-react';
import { getCardinalDirection } from '../utils/dioramaGeoSync';

interface CompassWidgetProps {
  headingDeg: number;
  tiltDeg?: number;
  onResetNorth?: () => void;
  showReset?: boolean;
  className?: string;
}

/**
 * Geographic compass rose & live bearing readout.
 * 0° = North (N), 90° = East (E), 180° = South (S), 270° = West (W).
 */
export function CompassWidget({
  headingDeg,
  tiltDeg,
  onResetNorth,
  showReset = true,
  className = '',
}: CompassWidgetProps) {
  const normalized = Math.round(((headingDeg % 360) + 360) % 360) % 360;
  const cardinal = getCardinalDirection(normalized);
  const padded = String(normalized).padStart(3, '0');
  const isNorthAligned = normalized <= 2 || normalized >= 358;

  return (
    <div
      className={`pointer-events-auto inline-flex items-center gap-2.5 rounded-lg border border-white/14 px-2.5 py-1.5 shadow-lg ${className}`}
      style={{ backgroundColor: 'rgba(15, 20, 26, 0.88)' }}
      aria-label={`Compass heading ${padded} degrees ${cardinal}`}
    >
      {/* Dial button: click to snap North-Up */}
      <button
        type="button"
        onClick={onResetNorth}
        disabled={!onResetNorth || (isNorthAligned && showReset)}
        title={
          isNorthAligned
            ? 'Aligned true Geographic North (000° N)'
            : 'Click to snap back to true North (000° N)'
        }
        aria-label="Compass rose — snap to geographic North"
        className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d8b154] ${
          isNorthAligned
            ? 'border-[#d8b154]/55 bg-[#1b222b] cursor-default'
            : 'border-[#d8b154] bg-[#222a34] cursor-pointer hover:bg-[#2a3440]'
        }`}
      >
        {/* Cardinal rim markers */}
        <span className="pointer-events-none absolute -top-0.5 text-[7px] font-bold text-[#f4f1ea]/45">
          N
        </span>
        <span className="pointer-events-none absolute right-0.5 text-[6px] font-semibold text-[#f4f1ea]/30">
          E
        </span>
        <span className="pointer-events-none absolute -bottom-0.5 text-[6px] font-semibold text-[#f4f1ea]/30">
          S
        </span>
        <span className="pointer-events-none absolute left-0.5 text-[6px] font-semibold text-[#f4f1ea]/30">
          W
        </span>

        {/* Rotating needle pointing toward geographic North (-headingDeg) */}
        <svg
          viewBox="0 0 24 24"
          className="h-5 w-5 transition-transform duration-150 ease-out"
          style={{ transform: `rotate(${-normalized}deg)` }}
          aria-hidden="true"
        >
          <polygon points="12,2.5 14.8,12 12,10.5 9.2,12" fill="#e05246" />
          <polygon points="12,21.5 14.5,12 12,13.5 9.5,12" fill="#9fb0c2" opacity="0.65" />
          <circle cx="12" cy="12" r="1.4" fill="#d8b154" />
        </svg>
      </button>

      {/* Digital Compass Reading */}
      <div className="flex flex-col leading-tight">
        <div className="flex items-center gap-1.5 font-mono text-xs font-semibold text-[#f4f1ea] tabular-nums">
          <Compass className="h-3 w-3 text-[#d8b154]" aria-hidden="true" />
          <span>{padded}°</span>
          <span className="text-[#d8b154]">{cardinal}</span>
        </div>
        <div className="mt-0.5 flex items-center gap-1.5 text-[10px] text-[#f4f1ea]/65 tabular-nums">
          <span>{isNorthAligned ? 'True North-Up' : 'Tap dial → N'}</span>
          {typeof tiltDeg === 'number' && (
            <>
              <span aria-hidden="true" className="text-white/25">·</span>
              <span>Tilt {Math.round(tiltDeg)}°</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
