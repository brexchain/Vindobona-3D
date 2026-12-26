import {
  CAMERA_PRESETS,
  CameraFocusId,
  EraId,
  HISTORICAL_ERAS,
} from '../data/historyData';
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  Compass,
  Play,
  Route,
  Square,
} from 'lucide-react';

interface TimelineDockProps {
  activeEra: EraId;
  onSelectEra: (eraId: EraId) => void;
  activeFocus: CameraFocusId;
  onSelectFocus: (focusId: CameraFocusId) => void;
  chronicleOpen: boolean;
  onToggleChronicle: () => void;
  ridePanelOpen?: boolean;
  onToggleRides?: () => void;
  autoTourActive: boolean;
  onToggleAutoTour: () => void;
  hudHidden: boolean;
  onToggleHud: () => void;
}

export function TimelineDock({
  activeEra,
  onSelectEra,
  activeFocus,
  onSelectFocus,
  chronicleOpen,
  onToggleChronicle,
  ridePanelOpen = false,
  onToggleRides,
  autoTourActive,
  onToggleAutoTour,
  hudHidden,
  onToggleHud,
}: TimelineDockProps) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-3 z-30 flex flex-col items-center px-3 md:bottom-5">
      {/* Collapse / Expand toggle tab anchored directly on top edge */}
      <button
        type="button"
        onClick={onToggleHud}
        aria-expanded={!hudHidden}
        aria-label={hudHidden ? 'Show timeline controls' : 'Hide timeline controls'}
        className="pointer-events-auto mb-1.5 inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/15 px-3.5 text-[11px] font-medium text-[#f4f1ea]/85 transition-colors hover:border-[#d8b154]/60 hover:text-[#d8b154] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d8b154]"
        style={{ backgroundColor: 'rgba(19, 24, 30, 0.88)' }}
      >
        {hudHidden ? (
          <>
            <ChevronUp className="h-3.5 w-3.5" />
            <span>Show Controls</span>
          </>
        ) : (
          <>
            <ChevronDown className="h-3.5 w-3.5" />
            <span>Hide Controls</span>
          </>
        )}
      </button>

      {!hudHidden && (
        <nav
          aria-label="Vienna historical timeline and camera controls"
          className="pointer-events-auto w-full max-w-[1040px] rounded-xl border border-white/12 p-2 shadow-2xl md:p-2.5"
          style={{ backgroundColor: 'rgba(19, 24, 30, 0.90)' }}
        >
          {/* Row 1: Century / Era Tabs */}
          <div
            role="tablist"
            aria-label="Historical eras"
            className="flex items-center gap-1 overflow-x-auto pb-2"
          >
            {HISTORICAL_ERAS.map((era) => {
              const selected = era.id === activeEra;
              return (
                <button
                  key={era.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => onSelectEra(era.id)}
                  className={`flex min-w-[78px] flex-1 flex-col items-center justify-center rounded-lg px-2.5 py-2 text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d8b154] md:min-w-[96px] ${
                    selected
                      ? 'bg-[#d8b154] text-[#13181e]'
                      : 'text-[#f4f1ea]/80 hover:bg-white/8 hover:text-[#f4f1ea]'
                  }`}
                >
                  <span className="whitespace-nowrap font-mono text-xs font-semibold tabular-nums">
                    {era.shortLabel}
                  </span>
                  <span
                    className={`mt-0.5 hidden truncate text-[10px] sm:block ${
                      selected ? 'text-[#13181e]/80 font-medium' : 'text-[#f4f1ea]/50'
                    }`}
                  >
                    {era.cityName.split(' ')[0]}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Hairline divider */}
          <div className="h-px w-full bg-white/10" />

          {/* Row 2: Camera Focus Presets + Story Drawer + Auto Tour */}
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-1 items-center gap-1 overflow-x-auto">
              <span className="mr-1 hidden items-center gap-1 text-[11px] text-[#f4f1ea]/45 md:inline-flex">
                <Compass className="h-3.5 w-3.5" />
                View
              </span>
              {CAMERA_PRESETS.map((preset) => {
                const isActive = preset.id === activeFocus;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onSelectFocus(preset.id)}
                    aria-pressed={isActive}
                    className={`h-9 shrink-0 whitespace-nowrap rounded-lg px-3 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d8b154] ${
                      isActive
                        ? 'bg-white/16 text-[#f4f1ea]'
                        : 'text-[#f4f1ea]/72 hover:bg-white/8 hover:text-[#f4f1ea]'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={onToggleAutoTour}
                aria-pressed={autoTourActive}
                className={`inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d8b154] ${
                  autoTourActive
                    ? 'border-[#d8b154] bg-[#d8b154]/18 text-[#d8b154]'
                    : 'border-white/12 text-[#f4f1ea]/85 hover:border-white/30'
                }`}
              >
                {autoTourActive ? (
                  <>
                    <Square className="h-3 w-3 fill-current" />
                    <span>Stop Tour</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3 w-3 fill-current" />
                    <span>Auto Tour</span>
                  </>
                )}
              </button>

              {onToggleRides && (
                <button
                  type="button"
                  onClick={onToggleRides}
                  aria-expanded={ridePanelOpen}
                  className={`inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d8b154] ${
                    ridePanelOpen
                      ? 'border-[#d8b154] bg-[#d8b154] text-[#13181e]'
                      : 'border-[#d8b154]/60 bg-[#d8b154]/14 text-[#f5df9c] hover:bg-[#d8b154] hover:text-[#13181e]'
                  }`}
                >
                  <Route className="h-3.5 w-3.5" />
                  <span>Ride Streets</span>
                </button>
              )}

              <button
                type="button"
                onClick={onToggleChronicle}
                aria-expanded={chronicleOpen}
                className={`inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d8b154] ${
                  chronicleOpen
                    ? 'bg-[#d8b154] text-[#13181e]'
                    : 'bg-[#f4f1ea] text-[#13181e] hover:bg-[#d8b154]'
                }`}
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>{chronicleOpen ? 'Close Story' : 'Story & Facts'}</span>
              </button>
            </div>
          </div>
        </nav>
      )}
    </div>
  );
}
