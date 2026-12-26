import {
  HISTORICAL_RIDES,
  HistoricalRide,
} from '../data/historicalRides';
import {
  formatRideDistance,
  getActiveRideStop,
  getBuildingById,
} from '../utils/rideRules';
import {
  formatCoordinates,
  LatLngLiteral,
  polylineLengthMeters,
} from '../utils/geoMath';
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  Landmark,
  Pause,
  Play,
  RotateCcw,
  Route,
  Signpost,
  X,
} from 'lucide-react';

interface RidePlayerPanelProps {
  open: boolean;
  onClose: () => void;
  activeRide: HistoricalRide | null;
  onSelectRide: (ride: HistoricalRide) => void;
  progress: number;
  onScrubProgress: (t: number) => void;
  playing: boolean;
  onTogglePlay: () => void;
  onRestart: () => void;
  followCamera: boolean;
  onToggleFollow: () => void;
  riderCoords: LatLngLiteral | null;
  onInspectBuilding: (buildingId: string) => void;
  quotaExceeded?: boolean;
}

export function RidePlayerPanel({
  open,
  onClose,
  activeRide,
  onSelectRide,
  progress,
  onScrubProgress,
  playing,
  onTogglePlay,
  onRestart,
  followCamera,
  onToggleFollow,
  riderCoords,
  onInspectBuilding,
  quotaExceeded = false,
}: RidePlayerPanelProps) {
  if (!open) return null;

  const totalMeters = activeRide ? polylineLengthMeters(activeRide.path) : 0;
  const traveledMeters = totalMeters * progress;
  const activeStopInfo = activeRide ? getActiveRideStop(activeRide, progress) : null;
  const activeBuilding = activeStopInfo?.stop.buildingId
    ? getBuildingById(activeStopInfo.stop.buildingId)
    : null;

  return (
    <aside
      aria-label="Guided historical street rides"
      className={`pointer-events-auto fixed left-5 z-30 flex max-h-[calc(100vh-348px)] w-[min(368px,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-xl border border-[#d8b154]/35 shadow-2xl md:left-7 ${
        quotaExceeded ? 'top-[202px]' : 'top-[162px]'
      }`}
      style={{ backgroundColor: 'rgba(15, 20, 26, 0.94)' }}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b border-white/10 px-3.5 py-2">
        <div className="flex items-center gap-2">
          <Route className="h-4 w-4 text-[#d8b154]" />
          <h2
            className="text-base font-semibold leading-none text-[#f4f1ea]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Guided Street Rides
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close guided rides panel"
          className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[#f4f1ea]/65 transition-colors hover:bg-white/10 hover:text-[#f4f1ea]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="chronicle-scroll flex-1 overflow-y-auto px-3.5 py-2.5">
        {/* Ride Selector Pills */}
        <div className="grid grid-cols-2 gap-1.5">
          {HISTORICAL_RIDES.map((ride) => {
            const selected = activeRide?.id === ride.id;
            return (
              <button
                key={ride.id}
                type="button"
                onClick={() => onSelectRide(ride)}
                className={`rounded-md border px-2 py-1.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d8b154] ${
                  selected
                    ? 'border-[#d8b154] bg-[#d8b154]/18 text-[#f4f1ea]'
                    : 'border-white/12 bg-white/4 text-[#f4f1ea]/75 hover:border-white/28 hover:text-[#f4f1ea]'
                }`}
              >
                <div className="font-mono text-[10px] font-semibold leading-tight text-[#d8b154] tabular-nums">
                  {ride.shortLabel}
                </div>
                <div className="truncate text-[10.5px] font-medium leading-tight">
                  {ride.modeLabel}
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Ride Controls & Narrative */}
        {activeRide && activeStopInfo && (
          <div className="mt-2.5 border-t border-white/10 pt-2">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h3
                  className="truncate text-lg font-semibold leading-tight text-[#f4f1ea]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {activeRide.title}
                </h3>
                <p className="text-[10.5px] text-[#f4f1ea]/60 tabular-nums">
                  {formatRideDistance(traveledMeters)} / {formatRideDistance(totalMeters)}
                  {riderCoords && (
                    <>
                      <span className="mx-1.5 text-white/30">·</span>
                      <span className="font-mono text-[#7fc7e3]">
                        {formatCoordinates(riderCoords.lat, riderCoords.lng)}
                      </span>
                    </>
                  )}
                </p>
              </div>
            </div>

            {/* Progress Scrubber */}
            <div className="mt-2">
              <input
                type="range"
                min={0}
                max={1000}
                value={Math.round(progress * 1000)}
                aria-label="Ride progress along historic street route"
                onChange={(e) => onScrubProgress(Number(e.target.value) / 1000)}
                className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-[#d8b154]"
              />
              <div className="mt-1 flex items-center justify-between gap-1">
                {activeRide.stops.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => onScrubProgress(s.atFraction)}
                    className={`rounded px-1.5 py-0.5 font-mono text-[10px] leading-none tabular-nums transition-colors ${
                      idx === activeStopInfo.index
                        ? 'bg-[#d8b154] font-semibold text-[#13181e]'
                        : 'text-[#f4f1ea]/60 hover:bg-white/10 hover:text-[#f4f1ea]'
                    }`}
                    title={s.title}
                  >
                    {idx + 1}
                  </button>
                ))}
              </div>
            </div>

            {/* Playback Buttons */}
            <div className="mt-2 flex items-center justify-between gap-1.5">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    const prevIdx = Math.max(0, activeStopInfo.index - 1);
                    onScrubProgress(activeRide.stops[prevIdx].atFraction);
                  }}
                  aria-label="Previous ride stop"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-white/12 text-[#f4f1ea]/80 hover:border-[#d8b154]/60 hover:text-[#d8b154]"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={onTogglePlay}
                  className="inline-flex h-7 items-center gap-1.5 rounded-md bg-[#d8b154] px-2.5 text-[11px] font-semibold text-[#13181e] transition-colors hover:bg-[#e5c36b]"
                >
                  {playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                  <span>{playing ? 'Pause Ride' : progress >= 0.99 ? 'Ride Again' : 'Start Ride'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const nextIdx = Math.min(
                      activeRide.stops.length - 1,
                      activeStopInfo.index + 1,
                    );
                    onScrubProgress(activeRide.stops[nextIdx].atFraction);
                  }}
                  aria-label="Next ride stop"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-white/12 text-[#f4f1ea]/80 hover:border-[#d8b154]/60 hover:text-[#d8b154]"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={onRestart}
                  aria-label="Restart ride"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-white/12 text-[#f4f1ea]/70 hover:border-white/30 hover:text-[#f4f1ea]"
                >
                  <RotateCcw className="h-3 w-3" />
                </button>
              </div>

              <button
                type="button"
                onClick={onToggleFollow}
                aria-pressed={followCamera}
                className={`inline-flex h-7 items-center gap-1 rounded-md border px-2 text-[10.5px] font-medium transition-colors ${
                  followCamera
                    ? 'border-[#d8b154]/70 bg-[#d8b154]/14 text-[#d8b154]'
                    : 'border-white/12 text-[#f4f1ea]/68 hover:text-[#f4f1ea]'
                }`}
                title="Automatically follow the rider on the map"
              >
                <Compass className="h-3 w-3" />
                <span>Follow</span>
              </button>
            </div>

            {/* Active Stop Street & Narrative Card */}
            <div className="mt-2.5 rounded-lg border border-white/12 bg-white/4 p-2.5">
              <div className="flex items-center justify-between gap-2 text-[10px] font-medium">
                <span className="font-mono text-[#d8b154] tabular-nums">
                  Stop {activeStopInfo.index + 1} of {activeRide.stops.length} · {activeStopInfo.stop.yearLabel}
                </span>
              </div>
              <h4 className="mt-0.5 text-[13px] font-semibold leading-snug text-[#f4f1ea]">
                {activeStopInfo.stop.title}
              </h4>
              <p className="mt-1 text-[11.5px] leading-snug text-[#f4f1ea]/82">
                {activeStopInfo.stop.narrative}
              </p>

              {/* Street Naming Origin */}
              <div className="mt-2 flex items-start gap-2 rounded-md border border-[#d8b154]/25 bg-[#d8b154]/8 px-2 py-1.5">
                <Signpost className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#d8b154]" />
                <div className="text-[10.5px] leading-snug">
                  <span className="font-semibold text-[#f5df9c]">
                    {activeStopInfo.stop.streetName}:{' '}
                  </span>
                  <span className="text-[#f4f1ea]/82">
                    {activeStopInfo.stop.streetNameOrigin}
                  </span>
                </div>
              </div>

              {/* Associated Building Dossier Link */}
              {activeBuilding && (
                <button
                  type="button"
                  onClick={() => onInspectBuilding(activeBuilding.id)}
                  className="mt-1.5 flex w-full items-start gap-2 rounded-md border border-white/12 bg-white/4 px-2 py-1.5 text-left transition-colors hover:border-[#d8b154]/55 hover:bg-white/8"
                >
                  <Landmark className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#7fc7e3]" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[11px] font-semibold leading-tight text-[#f4f1ea]">
                      {activeBuilding.name}
                    </div>
                    <div className="truncate text-[10px] leading-tight text-[#f4f1ea]/65">
                      Built {activeBuilding.builtWhen} · {activeBuilding.builtBy}
                    </div>
                  </div>
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
