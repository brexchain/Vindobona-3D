import { useRef, useState } from 'react';
import {
  Compass,
  Maximize2,
  Minus,
  Plus,
  RotateCcw,
  RotateCw,
} from 'lucide-react';
import {
  computeCompassDialAngleDeg,
  getCardinalDirection,
  normalizeHeadingDeg,
} from '../utils/dioramaGeoSync';

interface CompassWidgetProps {
  headingDeg: number;
  tiltDeg?: number;
  onChangeHeading?: (headingDeg: number) => void;
  onResetNorth?: () => void;
  onZoomIn?: () => void;
  onZoomOut?: () => void;
  onWideOverview?: () => void;
  onToggleTilt?: () => void;
  className?: string;
}

const CARDINAL_STOPS: { label: 'N' | 'E' | 'S' | 'W'; deg: number; title: string }[] = [
  { label: 'N', deg: 0, title: 'Turn view North (000°)' },
  { label: 'E', deg: 90, title: 'Turn view East (090°)' },
  { label: 'S', deg: 180, title: 'Turn view South (180°)' },
  { label: 'W', deg: 270, title: 'Turn view West (270°)' },
];

/**
 * Interactive 360° Geographic Compass Rose + Seamless Zoom Controls.
 * Dragging the dial or clicking N/E/S/W/±45° rotates both the 3D diorama
 * and underlying map while keeping geographic directions synchronized.
 */
export function CompassWidget({
  headingDeg,
  tiltDeg,
  onChangeHeading,
  onResetNorth,
  onZoomIn,
  onZoomOut,
  onWideOverview,
  onToggleTilt,
  className = '',
}: CompassWidgetProps) {
  const dialRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);
  const movedRef = useRef(false);
  const startPointRef = useRef<{ x: number; y: number } | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const normalized = Math.round(normalizeHeadingDeg(headingDeg)) % 360;
  const cardinal = getCardinalDirection(normalized);
  const padded = String(normalized).padStart(3, '0');
  const isNorthAligned = normalized <= 2 || normalized >= 358;

  const setBearing = (deg: number) => {
    const next = normalizeHeadingDeg(deg);
    if (onChangeHeading) {
      onChangeHeading(next);
    } else if (next === 0 && onResetNorth) {
      onResetNorth();
    }
  };

  const applyPointerAngle = (clientX: number, clientY: number) => {
    const el = dialRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width * 0.5;
    const cy = rect.top + rect.height * 0.5;
    const dist = Math.hypot(clientX - cx, clientY - cy);
    if (dist < 4) return;
    const angle = computeCompassDialAngleDeg(clientX, clientY, cx, cy);
    setBearing(angle);
  };

  return (
    <div
      className={`pointer-events-auto inline-flex flex-wrap items-center gap-2 ${className}`}
    >
      {/* Seamless Zoom Controls */}
      {(onZoomIn || onZoomOut || onWideOverview) && (
        <div
          className="inline-flex items-center gap-0.5 rounded-lg border border-white/14 p-1 shadow-lg"
          style={{ backgroundColor: 'rgba(15, 20, 26, 0.88)' }}
          role="group"
          aria-label="Map zoom controls"
        >
          {onZoomOut && (
            <button
              type="button"
              onClick={onZoomOut}
              title="Zoom out smoothly toward Vienna basin"
              aria-label="Zoom out"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#f4f1ea]/85 transition-colors hover:bg-white/10 hover:text-[#f4f1ea] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d8b154]"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
          )}
          {onZoomIn && (
            <button
              type="button"
              onClick={onZoomIn}
              title="Zoom in smoothly"
              aria-label="Zoom in"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#f4f1ea]/85 transition-colors hover:bg-white/10 hover:text-[#f4f1ea] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d8b154]"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          )}
          {onWideOverview && (
            <button
              type="button"
              onClick={onWideOverview}
              title="Wide Vienna basin overview"
              aria-label="Wide Vienna basin zoom out"
              className="inline-flex h-8 items-center gap-1 rounded-md px-2 text-[10.5px] font-medium text-[#f4f1ea]/80 transition-colors hover:bg-white/10 hover:text-[#d8b154] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d8b154]"
            >
              <Maximize2 className="h-3 w-3" />
              <span className="hidden sm:inline">Basin</span>
            </button>
          )}
        </div>
      )}

      {/* Interactive 360° Turning Compass Instrument */}
      <div
        className="inline-flex items-center gap-2 rounded-lg border border-white/14 px-2 py-1.5 shadow-lg"
        style={{ backgroundColor: 'rgba(15, 20, 26, 0.88)' }}
        aria-label={`Interactive compass heading ${padded} degrees ${cardinal}`}
      >
        {/* Step Left (-45°) */}
        {onChangeHeading && (
          <button
            type="button"
            onClick={() => setBearing(normalized - 45)}
            title="Turn view 45° left"
            aria-label="Turn view 45 degrees counter-clockwise"
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[#f4f1ea]/75 transition-colors hover:bg-white/10 hover:text-[#d8b154] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d8b154]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        )}

        {/* Draggable 360° Compass Rose Dial */}
        <div
          ref={dialRef}
          role="slider"
          tabIndex={0}
          aria-label="Compass dial — drag to turn view, click to align North"
          aria-valuemin={0}
          aria-valuemax={359}
          aria-valuenow={normalized}
          aria-valuetext={`${padded}° ${cardinal}`}
          title="Drag around ring to turn view 360°, or tap center to snap North"
          onKeyDown={(e) => {
            if (!onChangeHeading) return;
            if (e.key === 'ArrowRight') {
              e.preventDefault();
              setBearing(normalized + 15);
            } else if (e.key === 'ArrowLeft') {
              e.preventDefault();
              setBearing(normalized - 15);
            } else if (e.key === 'Home' || e.key === 'n' || e.key === 'N') {
              e.preventDefault();
              onResetNorth ? onResetNorth() : setBearing(0);
            }
          }}
          onPointerDown={(e) => {
            if (!onChangeHeading) {
              onResetNorth?.();
              return;
            }
            draggingRef.current = true;
            movedRef.current = false;
            startPointRef.current = { x: e.clientX, y: e.clientY };
            setIsDragging(true);
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (!draggingRef.current || !onChangeHeading) return;
            if (startPointRef.current) {
              const travel = Math.hypot(
                e.clientX - startPointRef.current.x,
                e.clientY - startPointRef.current.y,
              );
              if (travel > 3) movedRef.current = true;
            }
            if (movedRef.current) {
              applyPointerAngle(e.clientX, e.clientY);
            }
          }}
          onPointerUp={(e) => {
            if (!draggingRef.current) return;
            draggingRef.current = false;
            setIsDragging(false);
            if (e.currentTarget.hasPointerCapture(e.pointerId)) {
              e.currentTarget.releasePointerCapture(e.pointerId);
            }
            if (!movedRef.current) {
              // Tapping a rim side turns toward it; tapping dead-center resets North
              const rect = e.currentTarget.getBoundingClientRect();
              const cx = rect.left + rect.width * 0.5;
              const cy = rect.top + rect.height * 0.5;
              const distFromCenter = Math.hypot(e.clientX - cx, e.clientY - cy);
              if (distFromCenter > rect.width * 0.24 && onChangeHeading) {
                applyPointerAngle(e.clientX, e.clientY);
              } else if (onResetNorth) {
                onResetNorth();
              } else {
                setBearing(0);
              }
            }
          }}
          className={`relative flex h-10 w-10 shrink-0 touch-none select-none items-center justify-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d8b154] ${
            isDragging
              ? 'cursor-grabbing border-[#f5d273] bg-[#293340]'
              : isNorthAligned
                ? 'cursor-grab border-[#d8b154]/60 bg-[#1b222b] hover:border-[#d8b154]'
                : 'cursor-grab border-[#d8b154] bg-[#222a34] hover:bg-[#2a3440]'
          }`}
        >
          <span className="pointer-events-none absolute -top-0.5 text-[7px] font-bold text-[#f4f1ea]/65">
            N
          </span>
          <span className="pointer-events-none absolute right-0.5 text-[6px] font-semibold text-[#f4f1ea]/45">
            E
          </span>
          <span className="pointer-events-none absolute -bottom-0.5 text-[6px] font-semibold text-[#f4f1ea]/45">
            S
          </span>
          <span className="pointer-events-none absolute left-0.5 text-[6px] font-semibold text-[#f4f1ea]/45">
            W
          </span>

          {/* Rotating needle pointing toward geographic North (-headingDeg) */}
          <svg
            viewBox="0 0 24 24"
            className={`h-5 w-5 ${isDragging ? '' : 'transition-transform duration-100 ease-out'}`}
            style={{ transform: `rotate(${-normalized}deg)` }}
            aria-hidden="true"
          >
            <polygon points="12,2.5 14.8,12 12,10.5 9.2,12" fill="#e05246" />
            <polygon points="12,21.5 14.5,12 12,13.5 9.5,12" fill="#9fb0c2" opacity="0.65" />
            <circle cx="12" cy="12" r="1.4" fill="#d8b154" />
          </svg>
        </div>

        {/* Step Right (+45°) */}
        {onChangeHeading && (
          <button
            type="button"
            onClick={() => setBearing(normalized + 45)}
            title="Turn view 45° right"
            aria-label="Turn view 45 degrees clockwise"
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[#f4f1ea]/75 transition-colors hover:bg-white/10 hover:text-[#d8b154] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d8b154]"
          >
            <RotateCw className="h-3.5 w-3.5" />
          </button>
        )}

        {/* Digital Bearing, Tilt & Quick Cardinal Buttons */}
        <div className="flex flex-col leading-tight">
          <div className="flex items-center gap-1.5 font-mono text-xs font-semibold text-[#f4f1ea] tabular-nums">
            <Compass className="h-3 w-3 text-[#d8b154]" aria-hidden="true" />
            <span>{padded}°</span>
            <span className="text-[#d8b154]">{cardinal}</span>
            {typeof tiltDeg === 'number' && (
              <>
                <span aria-hidden="true" className="text-white/25">·</span>
                {onToggleTilt ? (
                  <button
                    type="button"
                    onClick={onToggleTilt}
                    title="Toggle angled 3D tilt vs top-down view"
                    aria-label={`Toggle map tilt (currently ${Math.round(tiltDeg)} degrees)`}
                    className="rounded px-1 py-0.5 text-[10px] font-medium text-[#f4f1ea]/80 transition-colors hover:bg-white/10 hover:text-[#d8b154] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#d8b154]"
                  >
                    Tilt {Math.round(tiltDeg)}°
                  </button>
                ) : (
                  <span className="text-[10px] font-normal text-[#f4f1ea]/70">
                    Tilt {Math.round(tiltDeg)}°
                  </span>
                )}
              </>
            )}
          </div>

          {/* Direct N / E / S / W quick-turn buttons */}
          {onChangeHeading ? (
            <div
              className="mt-1 flex items-center gap-0.5"
              role="group"
              aria-label="Turn to cardinal direction"
            >
              {CARDINAL_STOPS.map((stop) => {
                const active =
                  stop.deg === 0
                    ? isNorthAligned
                    : Math.abs(normalized - stop.deg) <= 10;
                return (
                  <button
                    key={stop.label}
                    type="button"
                    onClick={() => {
                      if (stop.deg === 0 && onResetNorth) {
                        onResetNorth();
                      } else {
                        setBearing(stop.deg);
                      }
                    }}
                    title={stop.title}
                    aria-label={stop.title}
                    aria-pressed={active}
                    className={`inline-flex h-5 min-w-[22px] items-center justify-center rounded px-1 font-mono text-[10px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#d8b154] ${
                      active
                        ? 'bg-[#d8b154] text-[#13181e]'
                        : 'bg-white/6 text-[#f4f1ea]/72 hover:bg-white/14 hover:text-[#f4f1ea]'
                    }`}
                  >
                    {stop.label}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="mt-0.5 flex items-center gap-1.5 text-[10px] text-[#f4f1ea]/65 tabular-nums">
              <span>{isNorthAligned ? 'True North-Up' : 'Tap dial → N'}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
