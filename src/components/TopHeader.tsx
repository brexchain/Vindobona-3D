import { HistoricalEra } from '../data/historyData';
import { formatAreaGrowthBadge } from '../utils/historyRules';
import { Box, Eye, EyeOff, Map as MapIcon, Pause, Play } from 'lucide-react';

export type AtlasViewMode = 'map' | '3d';

interface TopHeaderProps {
  era: HistoricalEra;
  viewMode: AtlasViewMode;
  onChangeViewMode: (mode: AtlasViewMode) => void;
  streetMapDataEnabled: boolean;
  onToggleStreetMapData: () => void;
  showLabels: boolean;
  onToggleLabels: () => void;
  animationPaused: boolean;
  onToggleMotion: () => void;
  hudHidden: boolean;
  quotaExceeded?: boolean;
}

export function TopHeader({
  era,
  viewMode,
  onChangeViewMode,
  streetMapDataEnabled,
  onToggleStreetMapData,
  showLabels,
  onToggleLabels,
  animationPaused,
  onToggleMotion,
  hudHidden,
  quotaExceeded = false,
}: TopHeaderProps) {
  if (hudHidden) {
    return null;
  }

  return (
    <header
      className={`pointer-events-none fixed inset-x-0 z-20 flex flex-col gap-2 px-4 pt-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4 md:px-7 md:pt-5 ${
        quotaExceeded ? 'top-10' : 'top-0'
      }`}
    >
      <div
        className="pointer-events-auto w-full max-w-lg rounded-lg border border-white/12 px-3.5 py-2.5 shadow-lg sm:w-auto sm:px-4 sm:py-3"
        style={{ backgroundColor: 'rgba(19, 24, 30, 0.88)' }}
      >
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-medium text-[#d8b154] tabular-nums">
          <span className="font-mono">{era.shortLabel}</span>
          <span aria-hidden="true" className="text-white/35">·</span>
          <span>{era.cityName}</span>
          <span aria-hidden="true" className="text-white/35">·</span>
          <span className="font-mono text-[#f4f1ea]/80">{era.areaLabel}</span>
          <span aria-hidden="true" className="text-white/35">·</span>
          <span className="font-mono text-[#f4f1ea]/80">{era.populationLabel}</span>
        </div>
        <h1
          className="mt-1 text-2xl font-semibold leading-tight tracking-tight text-[#f4f1ea] md:text-[28px]"
          style={{ fontFamily: 'var(--font-display)', textWrap: 'balance' }}
        >
          {era.eraTitle}
        </h1>
        <p className="mt-1 text-xs leading-relaxed text-[#f4f1ea]/76 md:text-[13px]">
          {era.subtitle}
        </p>
        <div className="mt-2 flex items-center gap-2 text-[11px] text-[#f4f1ea]/60">
          <span className="whitespace-nowrap shrink-0">Scale: {formatAreaGrowthBadge(era.id)}</span>
          <span aria-hidden="true" className="shrink-0">·</span>
          <span className="truncate">{era.transportLabel}</span>
        </div>
      </div>

      <div className="pointer-events-auto flex flex-wrap items-center justify-end gap-2">
        <label
          className="inline-flex h-10 cursor-pointer select-none items-center gap-2 rounded-lg border border-white/14 px-3 text-xs font-medium text-[#f4f1ea] shadow-lg transition-colors hover:border-[#d8b154]/60"
          style={{ backgroundColor: 'rgba(19, 24, 30, 0.88)' }}
        >
          <input
            type="checkbox"
            checked={streetMapDataEnabled}
            onChange={onToggleStreetMapData}
            aria-label="Street map data"
            className="h-3.5 w-3.5 cursor-pointer rounded accent-[#d8b154]"
          />
          <span className="whitespace-nowrap">Street map data</span>
        </label>

        {streetMapDataEnabled && (
          <div
            role="group"
            aria-label="Atlas view mode"
            className="inline-flex h-10 items-center rounded-lg border border-white/14 p-1 shadow-lg"
            style={{ backgroundColor: 'rgba(19, 24, 30, 0.88)' }}
          >
            <button
              type="button"
              onClick={() => onChangeViewMode('3d')}
              aria-pressed={viewMode === '3d'}
              className={`inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-md px-3 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d8b154] ${
                viewMode === '3d'
                  ? 'bg-[#d8b154] text-[#13181e]'
                  : 'text-[#f4f1ea]/80 hover:text-[#f4f1ea]'
              }`}
            >
              <Box className="h-3.5 w-3.5" />
              <span>3D Diorama</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeViewMode('map')}
              aria-pressed={viewMode === 'map'}
              className={`inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-md px-3 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d8b154] ${
                viewMode === 'map'
                  ? 'bg-[#d8b154] text-[#13181e]'
                  : 'text-[#f4f1ea]/80 hover:text-[#f4f1ea]'
              }`}
            >
              <MapIcon className="h-3.5 w-3.5" />
              <span>Street Map</span>
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={onToggleLabels}
          aria-pressed={showLabels}
          aria-label={showLabels ? 'Hide map pins' : 'Show map pins'}
          className="inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/14 px-3.5 text-xs font-medium text-[#f4f1ea] transition-colors hover:border-[#d8b154]/60 hover:text-[#d8b154] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d8b154]"
          style={{ backgroundColor: 'rgba(19, 24, 30, 0.84)' }}
        >
          {showLabels ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
          <span className="hidden sm:inline">{showLabels ? 'Pins On' : 'Pins Off'}</span>
        </button>

        <button
          type="button"
          onClick={onToggleMotion}
          aria-pressed={!animationPaused}
          aria-label={animationPaused ? 'Resume motion' : 'Pause motion'}
          className="inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/14 px-3.5 text-xs font-medium text-[#f4f1ea] transition-colors hover:border-[#d8b154]/60 hover:text-[#d8b154] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d8b154]"
          style={{ backgroundColor: 'rgba(19, 24, 30, 0.84)' }}
        >
          {animationPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
          <span className="hidden sm:inline">{animationPaused ? 'Play Motion' : 'Pause Motion'}</span>
        </button>
      </div>
    </header>
  );
}
