import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CameraFocusId,
  EraId,
  LANDMARKS,
  LandmarkRecord,
} from './data/historyData';
import {
  AntiqueStreet,
  HISTORICAL_RIDES,
  HistoricBuilding,
  HistoricalRide,
} from './data/historicalRides';
import {
  getAdjacentEraId,
  getCameraPresetById,
  getEraById,
  getNextTourEraId,
  getVisibleLandmarksForEra,
  isEraAtLeast,
} from './utils/historyRules';
import {
  getActiveRideStop,
  getAutoVehicleForEra,
  getBuildingById,
  getStreetById,
  resolveRideVehicle,
  RideCameraView,
  RideSpeedMultiplier,
  RideVehicleType,
} from './utils/rideRules';
import {
  formatTriangleCount,
  TERRAIN_LOD_TIERS,
  TerrainLodTier,
} from './utils/terrainLodRules';
import {
  appendUniqueChatMessages,
  buildEraChatMessages,
  buildEraSecondaryFactMessage,
  buildRideStopChatMessage,
  ChatMessage,
} from './utils/chatFeedRules';
import { formatCoordinates, LatLngLiteral, samplePolylineAtFraction } from './utils/geoMath';
import {
  cameraDistanceToMapZoom,
  latLngToWorldXZ,
  worldXZToLatLng,
} from './utils/dioramaGeoSync';
import { ProjectedLabel, ViennaScene } from './scene/ViennaScene';
import { AtlasViewMode, TopHeader } from './components/TopHeader';
import { TimelineDock } from './components/TimelineDock';
import { ChronicleSheet, ChronicleTab } from './components/ChronicleSheet';
import { DetailInspector, InspectedSelection } from './components/DetailInspector';
import { RidePlayerPanel } from './components/RidePlayerPanel';
import { RealMapView } from './components/RealMapView';
import { BackdropMapStyle, DioramaBackdropMap } from './components/DioramaBackdropMap';
import { CompassWidget } from './components/CompassWidget';
import { TourChatFeed } from './components/TourChatFeed';
import { Map as MapIcon, Mountain, Satellite } from 'lucide-react';

const LANDMARK_TO_BUILDING: Record<string, string> = {
  stephansdom: 'b_stephansdom',
  schonbrunn: 'b_schonbrunn',
  gloriette: 'b_gloriette',
  donau_city: 'b_dc_tower',
};

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<ViennaScene | null>(null);
  const labelElsRef = useRef<Map<string, HTMLButtonElement>>(new Map());
  const lastPostedRideStopRef = useRef<string | null>(null);

  const [streetMapDataEnabled, setStreetMapDataEnabled] = useState(false);
  const [viewMode, setViewMode] = useState<AtlasViewMode>('3d');
  const [mapStyle, setMapStyle] = useState<BackdropMapStyle>('terrain');
  const [mapBaseOpacity, setMapBaseOpacity] = useState(0.24);
  const [backdropCenter, setBackdropCenter] = useState<LatLngLiteral>(() =>
    worldXZToLatLng(4, -2),
  );
  const [backdropZoom, setBackdropZoom] = useState<number>(14.2);
  const [backdropHeading, setBackdropHeading] = useState<number>(0);
  const [backdropTilt, setBackdropTilt] = useState<number>(40);
  const [activeEra, setActiveEra] = useState<EraId>('100');
  const [activeFocus, setActiveFocus] = useState<CameraFocusId>('inner_city');
  const [focusTrigger, setFocusTrigger] = useState(0);
  const [mapFocusTarget, setMapFocusTarget] = useState<{
    coords: LatLngLiteral;
    zoom: number;
    trigger: number;
  } | null>(null);

  const [chronicleOpen, setChronicleOpen] = useState(false);
  const [chronicleTab, setChronicleTab] = useState<ChronicleTab>('story');
  const [selection, setSelection] = useState<InspectedSelection>(null);

  const [ridePanelOpen, setRidePanelOpen] = useState(false);
  const [activeRide, setActiveRide] = useState<HistoricalRide | null>(null);
  const [rideProgress, setRideProgress] = useState(0);
  const [ridePlaying, setRidePlaying] = useState(false);
  const [rideFollowCamera, setRideFollowCamera] = useState(true);
  const [rideVehicleAuto, setRideVehicleAuto] = useState(true);
  const [manualRideVehicle, setManualRideVehicle] = useState<RideVehicleType>('horse');
  const [rideSpeed, setRideSpeed] = useState<RideSpeedMultiplier>(1);
  const [rideCameraView, setRideCameraView] = useState<RideCameraView>('inside');
  const [riderCoords, setRiderCoords] = useState<LatLngLiteral | null>(null);
  const [activeLodTier, setActiveLodTier] = useState<TerrainLodTier>(TERRAIN_LOD_TIERS[0]);

  const rideVehicle = useMemo(
    () => resolveRideVehicle(rideVehicleAuto, manualRideVehicle, activeEra),
    [rideVehicleAuto, manualRideVehicle, activeEra],
  );

  const [showLabels, setShowLabels] = useState(true);
  const [animationPaused, setAnimationPaused] = useState(false);
  const [autoTourActive, setAutoTourActive] = useState(true);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() =>
    buildEraChatMessages('100'),
  );
  const [hudHidden, setHudHidden] = useState(false);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [quotaExceeded, setQuotaExceeded] = useState(false);

  const currentEraObj = useMemo(() => getEraById(activeEra), [activeEra]);
  const visibleLandmarks = useMemo(
    () => getVisibleLandmarksForEra(activeEra),
    [activeEra],
  );

  // Derive active landmark/building/street IDs cleanly
  const selectedLandmarkId =
    selection?.type === 'landmark' ? selection.data.id : null;
  const selectedBuildingId =
    selection?.type === 'building' ? selection.data.id : null;
  const selectedStreetId =
    selection?.type === 'street' ? selection.data.id : null;

  const pushChatMessages = useCallback((incoming: ChatMessage[]) => {
    if (incoming.length === 0) return;
    setChatMessages((prev) => appendUniqueChatMessages(prev, incoming, 24));
  }, []);

  // Listen for Case A Demo Key quota exhaustion events dispatched from main.tsx
  useEffect(() => {
    const onQuotaExceeded = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  // Advance active street ride smoothly at chosen speed multiplier
  useEffect(() => {
    if (!ridePanelOpen || !ridePlaying || !activeRide || animationPaused) return;
    let lastTime = performance.now();
    const id = window.setInterval(() => {
      const now = performance.now();
      const dt = Math.min(0.25, (now - lastTime) / 1000);
      lastTime = now;
      setRideProgress((prev) => {
        const next = prev + (dt * rideSpeed) / activeRide.durationSeconds;
        if (next >= 1) {
          setRidePlaying(false);
          return 1;
        }
        return next;
      });
    }, 60);
    return () => window.clearInterval(id);
  }, [ridePanelOpen, ridePlaying, activeRide, animationPaused, rideSpeed]);

  // Keep WGS84 rider coordinates updated in 3D mode and dispatch ride-stop chatboxes
  useEffect(() => {
    if (!ridePanelOpen || !activeRide) {
      lastPostedRideStopRef.current = null;
      if (viewMode === '3d') {
        setRiderCoords(null);
      }
      return;
    }

    if (viewMode === '3d') {
      const sample = samplePolylineAtFraction(activeRide.path, rideProgress);
      setRiderCoords(sample.position);
    }

    const { index, stop } = getActiveRideStop(activeRide, rideProgress);
    const stopKey = `${activeRide.id}_${stop.id}_${rideVehicle}`;
    if (lastPostedRideStopRef.current !== stopKey) {
      lastPostedRideStopRef.current = stopKey;
      pushChatMessages([buildRideStopChatMessage(activeRide, index, stop, rideVehicle)]);
    }
  }, [ridePanelOpen, activeRide, rideProgress, rideVehicle, viewMode, pushChatMessages]);

  const applyProjectedLabels = useCallback((labels: ProjectedLabel[]) => {
    for (const lbl of labels) {
      const el = labelElsRef.current.get(lbl.id);
      if (!el) continue;
      if (!lbl.visible) {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
      } else {
        el.style.opacity = '1';
        el.style.pointerEvents = 'auto';
        el.style.transform = `translate3d(${lbl.x.toFixed(1)}px, ${lbl.y.toFixed(1)}px, 0) translate(-50%, -100%)`;
      }
    }
  }, []);

  // Initialize Three.js WebGL scene only when 3D Diorama mode is active
  useEffect(() => {
    if (viewMode !== '3d') return;
    const container = mountRef.current;
    if (!container) return;

    setWebglError(null);
    try {
      const scene = new ViennaScene(
        container,
        {
          onLabelsProjected: applyProjectedLabels,
          onWebglError: (msg) => setWebglError(msg),
          onLodChange: (tier) => setActiveLodTier(tier),
          onCameraTargetChange: (tx, tz, dist, headingDeg, tiltDeg, vh) => {
            setBackdropCenter(worldXZToLatLng(tx, tz));
            setBackdropZoom(cameraDistanceToMapZoom(dist, vh));
            setBackdropHeading(headingDeg);
            setBackdropTilt(tiltDeg);
          },
        },
        { transparentOverlay: streetMapDataEnabled },
      );
      scene.setEra(activeEra, true);
      scene.setAnimationPaused(animationPaused);
      const preset = getCameraPresetById(activeFocus);
      scene.focusCamera(preset.position, preset.target, true);
      sceneRef.current = scene;
    } catch (err) {
      setWebglError(
        err instanceof Error ? err.message : 'Unable to initialize 3D WebGL view.',
      );
    }

    return () => {
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
    // Only mount/dispose Three.js when toggling viewMode
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewMode, applyProjectedLabels]);

  // Dynamically toggle transparent Google Maps overlay vs opaque 3D terrain without recreating WebGL
  useEffect(() => {
    sceneRef.current?.setBackdropEnabled(streetMapDataEnabled);
  }, [streetMapDataEnabled]);

  // Sync era changes to the 3D scene and document metadata
  useEffect(() => {
    sceneRef.current?.setEra(activeEra);
    document.body.dataset.era = activeEra;
  }, [activeEra]);

  // Sync motion pause state
  useEffect(() => {
    sceneRef.current?.setAnimationPaused(animationPaused);
  }, [animationPaused]);

  // Sync 3D street-ride carriage/car, speed, and camera vantage cleanly into Three.js
  useEffect(() => {
    if (viewMode !== '3d' || !sceneRef.current) return;
    sceneRef.current.setRideState({
      activeRide: ridePanelOpen ? activeRide : null,
      progress: rideProgress,
      playing: ridePlaying,
      vehicle: rideVehicle,
      speed: rideSpeed,
      cameraView: rideCameraView,
      followCamera: rideFollowCamera && ridePanelOpen && Boolean(activeRide),
    });
  }, [
    viewMode,
    ridePanelOpen,
    activeRide,
    rideProgress,
    ridePlaying,
    rideVehicle,
    rideSpeed,
    rideCameraView,
    rideFollowCamera,
  ]);

  const handleToggleStreetMapData = useCallback(() => {
    setStreetMapDataEnabled((prev) => {
      const next = !prev;
      if (!next && viewMode === 'map') {
        setViewMode('3d');
      }
      return next;
    });
  }, [viewMode]);

  const handleSelectEra = useCallback(
    (eraId: EraId, focusOverride?: CameraFocusId) => {
      setActiveEra(eraId);
      const era = getEraById(eraId);
      const nextFocus = focusOverride ?? era.recommendedFocus;
      setActiveFocus(nextFocus);
      setFocusTrigger((prev) => prev + 1);
      const preset = getCameraPresetById(nextFocus);
      sceneRef.current?.focusCamera(preset.position, preset.target);
      setSelection(null);
      pushChatMessages(buildEraChatMessages(eraId));
    },
    [pushChatMessages],
  );

  const handleSelectFocus = useCallback((focusId: CameraFocusId) => {
    setActiveFocus(focusId);
    setFocusTrigger((prev) => prev + 1);
    const preset = getCameraPresetById(focusId);
    sceneRef.current?.focusCamera(preset.position, preset.target);
  }, []);

  const handleSelectLandmark = useCallback((lm: LandmarkRecord) => {
    setRidePlaying(false);
    setRidePanelOpen(false);
    setChronicleOpen(false);
    const matchingBuildingId = LANDMARK_TO_BUILDING[lm.id];
    const building = matchingBuildingId ? getBuildingById(matchingBuildingId) : null;
    if (building) {
      setSelection({ type: 'building', data: building });
    } else {
      setSelection({ type: 'landmark', data: lm });
    }
    sceneRef.current?.focusCamera(lm.cameraPosition, lm.cameraTarget);
  }, []);

  const handleSelectBuilding = useCallback((building: HistoricBuilding) => {
    setRidePlaying(false);
    setRidePanelOpen(false);
    setChronicleOpen(false);
    setSelection({ type: 'building', data: building });
  }, []);

  const handleSelectStreet = useCallback((street: AntiqueStreet) => {
    setRidePlaying(false);
    setRidePanelOpen(false);
    setChronicleOpen(false);
    setSelection({ type: 'street', data: street });
  }, []);

  const handleSelectRide = useCallback((ride: HistoricalRide) => {
    setAutoTourActive(false);
    setChronicleOpen(false);
    setSelection(null);
    setActiveEra(ride.eraId);
    setActiveRide(ride);
    setManualRideVehicle(getAutoVehicleForEra(ride.eraId));
    setRideProgress(0);
    setRidePlaying(true);
    setRideFollowCamera(true);
    setRidePanelOpen(true);
    lastPostedRideStopRef.current = null;
    const startPos = samplePolylineAtFraction(ride.path, 0).position;
    setMapFocusTarget({
      coords: startPos,
      zoom: ride.stops[0]?.zoom ?? 15.6,
      trigger: Date.now(),
    });
  }, []);

  const handleToggleRides = useCallback(() => {
    setChronicleOpen(false);
    setSelection(null);
    setRidePanelOpen((prev) => {
      const opening = !prev;
      if (opening) {
        setAutoTourActive(false);
        if (!activeRide) {
          const defaultRide = HISTORICAL_RIDES[0];
          setActiveRide(defaultRide);
          setActiveEra(defaultRide.eraId);
          setManualRideVehicle(getAutoVehicleForEra(defaultRide.eraId));
          setRideProgress(0);
          setRidePlaying(true);
          setRideFollowCamera(true);
          lastPostedRideStopRef.current = null;
          const startPos = samplePolylineAtFraction(defaultRide.path, 0).position;
          setMapFocusTarget({
            coords: startPos,
            zoom: defaultRide.stops[0]?.zoom ?? 15.6,
            trigger: Date.now(),
          });
        } else {
          setRideFollowCamera(true);
        }
      } else {
        setRidePlaying(false);
      }
      return opening;
    });
  }, [activeRide]);

  const handleInspectBuildingById = useCallback(
    (buildingId: string) => {
      const b = getBuildingById(buildingId);
      if (!b) return;
      setAutoTourActive(false);
      setChronicleOpen(false);
      setRidePlaying(false);
      setRidePanelOpen(false);
      if (!isEraAtLeast(activeEra, b.eraFirstVisible)) {
        setActiveEra(b.eraFirstVisible);
      }
      setSelection({ type: 'building', data: b });
      if (viewMode === '3d') {
        const w = latLngToWorldXZ(b.coords.lat, b.coords.lng);
        sceneRef.current?.focusCamera([w.x + 12, 18, w.z + 16], [w.x, 1.5, w.z]);
      } else {
        setMapFocusTarget({ coords: b.coords, zoom: 16, trigger: Date.now() });
      }
    },
    [activeEra, viewMode],
  );

  const handleFocusStreetById = useCallback(
    (streetId: string) => {
      const st = getStreetById(streetId);
      if (!st) return;
      setAutoTourActive(false);
      setChronicleOpen(false);
      setRidePlaying(false);
      setRidePanelOpen(false);
      if (!isEraAtLeast(activeEra, st.eraFirstVisible)) {
        setActiveEra(st.eraFirstVisible);
      }
      setSelection({ type: 'street', data: st });
      const mid = samplePolylineAtFraction(st.path, 0.5).position;
      if (viewMode === '3d') {
        const w = latLngToWorldXZ(mid.lat, mid.lng);
        sceneRef.current?.focusCamera([w.x + 10, 22, w.z + 18], [w.x, 1.2, w.z]);
      } else {
        setMapFocusTarget({ coords: mid, zoom: 15.8, trigger: Date.now() });
      }
    },
    [activeEra, viewMode],
  );

  const handleJumpFromChronicle = useCallback(
    (eraId: EraId, focus?: CameraFocusId) => {
      setAutoTourActive(false);
      handleSelectEra(eraId, focus);
    },
    [handleSelectEra],
  );

  // Auto-tour advances smoothly through centuries while dispatching story & hidden-fact chatboxes
  useEffect(() => {
    if (!autoTourActive || animationPaused || ridePanelOpen || chronicleOpen) return;

    const midFactTimer = window.setTimeout(() => {
      const extra = buildEraSecondaryFactMessage(activeEra);
      if (extra) pushChatMessages([extra]);
    }, 3200);

    const advanceTimer = window.setTimeout(() => {
      const next = getNextTourEraId(activeEra);
      const era = getEraById(next);
      setActiveEra(next);
      setActiveFocus(era.recommendedFocus);
      setFocusTrigger((n) => n + 1);
      const preset = getCameraPresetById(era.recommendedFocus);
      sceneRef.current?.focusCamera(preset.position, preset.target);
      pushChatMessages(buildEraChatMessages(next));
    }, 7000);

    return () => {
      window.clearTimeout(midFactTimer);
      window.clearTimeout(advanceTimer);
    };
  }, [
    autoTourActive,
    animationPaused,
    ridePanelOpen,
    chronicleOpen,
    activeEra,
    pushChatMessages,
  ]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (e.key === 'ArrowRight') {
        setAutoTourActive(false);
        handleSelectEra(getAdjacentEraId(activeEra, 1));
      } else if (e.key === 'ArrowLeft') {
        setAutoTourActive(false);
        handleSelectEra(getAdjacentEraId(activeEra, -1));
      } else if (e.key === 'h' || e.key === 'H') {
        setHudHidden((prev) => !prev);
      } else if (e.key === 'Escape') {
        setChronicleOpen(false);
        setRidePlaying(false);
        setRidePanelOpen(false);
        setSelection(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeEra, handleSelectEra]);

  const effectiveCoords = riderCoords ?? backdropCenter;

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#121820]">
      {/* Mandatory Demo Key quota notice banner (Case A) */}
      {quotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {/* Primary View: 3D Diorama (pure 3D terrain on load; or transparent over Google Maps when Street map data is checked) */}
      {streetMapDataEnabled && viewMode === 'map' ? (
        <div className="absolute inset-0 z-0 h-full w-full">
          <RealMapView
            activeEra={activeEra}
            activeFocus={activeFocus}
            focusTrigger={focusTrigger}
            visibleLandmarks={visibleLandmarks}
            selectedLandmarkId={selectedLandmarkId}
            selectedBuildingId={selectedBuildingId}
            selectedStreetId={selectedStreetId}
            onSelectLandmark={handleSelectLandmark}
            onSelectBuilding={handleSelectBuilding}
            onSelectStreet={handleSelectStreet}
            activeRide={ridePanelOpen ? activeRide : null}
            rideProgress={rideProgress}
            heroVehicle={rideVehicle}
            onScrubRideProgress={(t) => {
              setRideProgress(t);
              setRidePlaying(false);
              if (activeRide) {
                const pos = samplePolylineAtFraction(activeRide.path, t).position;
                setMapFocusTarget({ coords: pos, zoom: 15.6, trigger: Date.now() });
              }
            }}
            rideFollowCamera={rideFollowCamera}
            onRiderCoordsChange={setRiderCoords}
            showLabels={showLabels}
            animationPaused={animationPaused}
            hudHidden={hudHidden}
            chronicleOpen={chronicleOpen}
            ridePanelOpen={ridePanelOpen}
            quotaExceeded={quotaExceeded}
            mapFocusTarget={mapFocusTarget}
            mapStyle={mapStyle}
            onChangeMapStyle={setMapStyle}
            mapBaseOpacity={mapBaseOpacity}
            onChangeMapBaseOpacity={setMapBaseOpacity}
          />
        </div>
      ) : (
        <>
          {/* Optional Google Maps Terrain Orientation Backdrop (only mounted when Street map data checkbox is checked) */}
          {streetMapDataEnabled && (
            <div className="pointer-events-none absolute inset-0 z-0 h-full w-full">
              <DioramaBackdropMap
                center={backdropCenter}
                zoom={backdropZoom}
                heading={backdropHeading}
                tilt={backdropTilt}
                mapStyle={mapStyle}
                mapBaseOpacity={mapBaseOpacity}
              />
            </div>
          )}

          {/* Three.js 3D Vienna Historical Diorama */}
          <div ref={mountRef} className="absolute inset-0 z-[5] h-full w-full" />

          {/* Secondary Terrain Backdrop Controls (visible only when Street map data is enabled) */}
          {!hudHidden && streetMapDataEnabled && (
            <div
              className={`pointer-events-auto fixed right-5 z-20 flex items-center gap-2 rounded-lg border border-white/10 px-2 py-1 shadow-md md:right-7 ${
                quotaExceeded ? 'top-[108px] md:top-[112px]' : 'top-[70px] md:top-[72px]'
              }`}
              style={{ backgroundColor: 'rgba(15, 20, 26, 0.78)' }}
              role="group"
              aria-label="Secondary background map controls"
            >
              <label className="inline-flex items-center gap-2 pl-1 text-[10.5px] text-[#f4f1ea]/70">
                <span className="whitespace-nowrap">Backdrop</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(mapBaseOpacity * 100)}
                  aria-label="Terrain backdrop opacity percentage"
                  onChange={(e) => setMapBaseOpacity(Number(e.target.value) / 100)}
                  className="h-1 w-16 cursor-pointer appearance-none rounded-full bg-white/18 accent-[#b7b1a4]"
                />
                <span className="w-8 text-right font-mono text-[10px] text-[#f4f1ea]/80 tabular-nums">
                  {Math.round(mapBaseOpacity * 100)}%
                </span>
              </label>

              <div className="hidden h-4 w-px bg-white/12 sm:block" />

              <div className="hidden items-center gap-0.5 sm:flex">
                {(
                  [
                    { id: 'terrain', label: 'Terrain', icon: Mountain },
                    { id: 'hybrid', label: 'Sat', icon: Satellite },
                    { id: 'roadmap', label: 'Streets', icon: MapIcon },
                  ] as const
                ).map(({ id, label, icon: Icon }) => {
                  const active = mapStyle === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setMapStyle(id)}
                      aria-pressed={active}
                      className={`inline-flex h-7 items-center gap-1 whitespace-nowrap rounded-md px-2 text-[10.5px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d8b154] ${
                        active
                          ? 'bg-white/14 text-[#f4f1ea]'
                          : 'text-[#f4f1ea]/55 hover:bg-white/6 hover:text-[#f4f1ea]/85'
                      }`}
                    >
                      <Icon className="h-3 w-3" />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Bottom WGS84 Coordinate Readout & Interactive Compass */}
          {!hudHidden && !chronicleOpen && (
            <div className="pointer-events-none fixed bottom-[188px] left-5 right-5 z-20 flex flex-wrap items-end justify-between gap-2 md:bottom-[196px] md:left-7 md:right-7">
              {!ridePanelOpen ? (
                <div
                  className="pointer-events-auto inline-flex items-center gap-2 rounded-lg border border-white/12 px-3 py-1.5 font-mono text-[11px] text-[#f4f1ea] shadow-md tabular-nums"
                  style={{ backgroundColor: 'rgba(15, 20, 26, 0.84)' }}
                  aria-label="Current WGS84 diorama center coordinates and active mesh detail"
                >
                  <span className="text-[#d8b154]">Center</span>
                  <span className="text-[#f4f1ea]/92">
                    {formatCoordinates(effectiveCoords.lat, effectiveCoords.lng)}
                  </span>
                  <span aria-hidden="true" className="hidden text-white/25 sm:inline">
                    ·
                  </span>
                  <span
                    data-testid="terrain-lod-readout"
                    className="hidden text-[#7fc7e3] sm:inline"
                  >
                    {activeLodTier.shortLabel}
                  </span>
                  <span aria-hidden="true" className="hidden text-white/25 md:inline">
                    ·
                  </span>
                  <span className="hidden text-[#f4f1ea]/55 md:inline">
                    {formatTriangleCount(activeLodTier.triangleCount)}
                  </span>
                </div>
              ) : (
                <div />
              )}

              <CompassWidget
                headingDeg={backdropHeading}
                tiltDeg={backdropTilt}
                onChangeHeading={(deg) => {
                  setRideFollowCamera(false);
                  sceneRef.current?.setHeading(deg);
                }}
                onResetNorth={() => {
                  setRideFollowCamera(false);
                  sceneRef.current?.snapToNorth();
                }}
                onToggleTilt={() => {
                  setRideFollowCamera(false);
                  sceneRef.current?.setTilt(backdropTilt < 24 ? 44 : 16);
                }}
                onZoomIn={() => {
                  setRideFollowCamera(false);
                  sceneRef.current?.zoomByFactor(0.74);
                }}
                onZoomOut={() => {
                  setRideFollowCamera(false);
                  sceneRef.current?.zoomByFactor(1.38);
                }}
                onWideOverview={() => {
                  setRideFollowCamera(false);
                  setActiveFocus('overview');
                  sceneRef.current?.focusCamera([-4, 155, 138], [-4, 1, -2]);
                }}
              />
            </div>
          )}

          {webglError && (
            <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#13181e]/95 p-6 text-center">
              <div className="max-w-sm rounded-xl border border-white/15 bg-[#1a2129] p-6">
                <h2
                  className="text-2xl font-semibold text-[#f4f1ea]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  3D View Unavailable
                </h2>
                <p className="mt-2 text-sm text-[#f4f1ea]/75">{webglError}</p>
              </div>
            </div>
          )}

          {showLabels && !hudHidden && (
            <div
              aria-label="Interactive 3D map landmarks"
              className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
            >
              {LANDMARKS.map((lm) => {
                const isSelected =
                  selectedLandmarkId === lm.id ||
                  (selectedBuildingId !== null && LANDMARK_TO_BUILDING[lm.id] === selectedBuildingId);
                const isPalace = lm.kind === 'palace';
                const isModern = lm.kind === 'modern';
                return (
                  <button
                    key={lm.id}
                    type="button"
                    ref={(node) => {
                      if (node) labelElsRef.current.set(lm.id, node);
                      else labelElsRef.current.delete(lm.id);
                    }}
                    onClick={() => handleSelectLandmark(lm)}
                    style={{
                      opacity: 0,
                      backgroundColor: isSelected
                        ? '#d8b154'
                        : isPalace
                          ? 'rgba(54, 42, 16, 0.88)'
                          : 'rgba(19, 24, 30, 0.84)',
                    }}
                    className={`fixed left-0 top-0 flex flex-col items-center rounded-md border px-2 py-1 text-[11px] font-medium whitespace-nowrap shadow-md transition-colors hover:border-[#d8b154] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d8b154] ${
                      isSelected
                        ? 'border-[#d8b154] text-[#13181e]'
                        : isPalace
                          ? 'border-[#d8b154]/60 text-[#f5df9c]'
                          : isModern
                            ? 'border-[#4f8ca3]/70 text-[#d8eef5]'
                            : 'border-white/20 text-[#f4f1ea]'
                    }`}
                  >
                    <span>{lm.name}</span>
                  </button>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Minimal Top Header */}
      <TopHeader
        era={currentEraObj}
        viewMode={viewMode}
        onChangeViewMode={(nextMode) => {
          setViewMode(nextMode);
          setFocusTrigger((n) => n + 1);
        }}
        streetMapDataEnabled={streetMapDataEnabled}
        onToggleStreetMapData={handleToggleStreetMapData}
        showLabels={showLabels}
        onToggleLabels={() => setShowLabels((prev) => !prev)}
        animationPaused={animationPaused}
        onToggleMotion={() => setAnimationPaused((prev) => !prev)}
        hudHidden={hudHidden}
        quotaExceeded={quotaExceeded}
      />

      {/* Live Auto Tour & 3D Ride Historical Chatboxes */}
      {!hudHidden && !chronicleOpen && (
        <TourChatFeed
          messages={chatMessages}
          autoTourActive={autoTourActive}
          isRiding={ridePanelOpen && Boolean(activeRide)}
          dockSide={ridePanelOpen ? 'right' : 'left'}
          quotaExceeded={quotaExceeded}
          onInspectBuilding={handleInspectBuildingById}
        />
      )}

      {/* Guided 3D & Map Street Ride Player */}
      {!hudHidden && (
        <RidePlayerPanel
          open={ridePanelOpen}
          onClose={() => {
            setRidePlaying(false);
            setRidePanelOpen(false);
          }}
          activeRide={activeRide}
          onSelectRide={handleSelectRide}
          progress={rideProgress}
          onScrubProgress={(t) => {
            setRideProgress(t);
            setRidePlaying(false);
            if (activeRide) {
              const pos = samplePolylineAtFraction(activeRide.path, t).position;
              setMapFocusTarget({ coords: pos, zoom: 15.6, trigger: Date.now() });
            }
          }}
          playing={ridePlaying}
          onTogglePlay={() => {
            if (rideProgress >= 0.99) setRideProgress(0);
            setRidePlaying((prev) => !prev);
          }}
          onRestart={() => {
            setRideProgress(0);
            setRidePlaying(true);
            setRideFollowCamera(true);
            if (activeRide) {
              const pos = samplePolylineAtFraction(activeRide.path, 0).position;
              setMapFocusTarget({ coords: pos, zoom: 15.6, trigger: Date.now() });
            }
          }}
          followCamera={rideFollowCamera}
          onToggleFollow={() => setRideFollowCamera((prev) => !prev)}
          vehicle={rideVehicle}
          vehicleAutoByEra={rideVehicleAuto}
          onToggleVehicleAuto={() => setRideVehicleAuto((prev) => !prev)}
          onChangeVehicle={(nextVehicle) => {
            setRideVehicleAuto(false);
            setManualRideVehicle(nextVehicle);
          }}
          speed={rideSpeed}
          onChangeSpeed={setRideSpeed}
          cameraView={rideCameraView}
          onChangeCameraView={(nextView) => {
            setRideCameraView(nextView);
            setRideFollowCamera(true);
          }}
          showCameraViewSwitch={viewMode === '3d'}
          riderCoords={riderCoords}
          onInspectBuilding={handleInspectBuildingById}
          quotaExceeded={quotaExceeded}
        />
      )}

      {/* Unified Building Dossier / Antique Street / Village Popover */}
      {!hudHidden && !ridePanelOpen && (
        <DetailInspector
          selection={selection}
          activeEra={activeEra}
          onClose={() => setSelection(null)}
          quotaExceeded={quotaExceeded}
        />
      )}

      {/* Expandable Story, Antique Streets, Buildings, Facts, Schönbrunn & Size Sheet */}
      {!hudHidden && (
        <ChronicleSheet
          era={currentEraObj}
          open={chronicleOpen}
          onClose={() => setChronicleOpen(false)}
          onJumpToEra={handleJumpFromChronicle}
          onFocusStreet={handleFocusStreetById}
          onFocusBuilding={handleInspectBuildingById}
          onPostChatMessage={(msg) => pushChatMessages([msg])}
          activeTab={chronicleTab}
          onChangeTab={setChronicleTab}
        />
      )}

      {/* Unified Collapsible Bottom Timeline Dock */}
      <TimelineDock
        activeEra={activeEra}
        onSelectEra={(eraId) => {
          setAutoTourActive(false);
          setRidePlaying(false);
          setRidePanelOpen(false);
          handleSelectEra(eraId);
        }}
        activeFocus={activeFocus}
        onSelectFocus={handleSelectFocus}
        chronicleOpen={chronicleOpen}
        onToggleChronicle={() => {
          setSelection(null);
          setRidePlaying(false);
          setRidePanelOpen(false);
          setChronicleOpen((prev) => !prev);
        }}
        ridePanelOpen={ridePanelOpen}
        onToggleRides={handleToggleRides}
        autoTourActive={autoTourActive}
        onToggleAutoTour={() => {
          setAutoTourActive((prev) => {
            const next = !prev;
            if (next) {
              setRidePlaying(false);
              setRidePanelOpen(false);
              setChronicleOpen(false);
            }
            return next;
          });
        }}
        hudHidden={hudHidden}
        onToggleHud={() => setHudHidden((prev) => !prev)}
      />
    </main>
  );
}
