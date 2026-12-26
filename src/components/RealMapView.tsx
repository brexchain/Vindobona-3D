/// <reference types="google.maps" />
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AdvancedMarker,
  APILoadingStatus,
  APIProvider,
  Map as GoogleMap,
  RenderingType,
  useApiLoadingStatus,
  useMap,
} from '@vis.gl/react-google-maps';
import { normalizeHeadingDeg, shortestAngleDeltaDeg } from '../utils/dioramaGeoSync';
import { hasHardwareWebGL } from '../utils/webglSupport';
import { CameraFocusId, EraId, LandmarkRecord } from '../data/historyData';
import {
  AnimatedActorKind,
  ERA_ANIMATED_ROUTES,
  ERA_GEO_OVERLAYS,
  LANDMARK_GEO_COORDS,
  MAP_CAMERA_PRESETS,
} from '../data/geoData';
import {
  AntiqueStreet,
  HistoricBuilding,
  HistoricalRide,
} from '../data/historicalRides';
import {
  getActiveRideStop,
  getVisibleBuildingsForEra,
  getVisibleStreetsForEra,
  RideVehicleType,
  splitPathAtFraction,
} from '../utils/rideRules';
import {
  formatCoordinates,
  LatLngLiteral,
  samplePolylineAtFraction,
} from '../utils/geoMath';
import { CompassWidget } from './CompassWidget';
import {
  Building2,
  Car,
  Church,
  Columns3,
  Crown,
  Landmark,
  Layers,
  Map as MapIcon,
  Mountain,
  Music2,
  Navigation,
  Satellite,
  Ship,
  Signpost,
  TrainFront,
} from 'lucide-react';

type MapStyleId = 'terrain' | 'hybrid' | 'roadmap';

interface RealMapViewProps {
  activeEra: EraId;
  activeFocus: CameraFocusId;
  focusTrigger: number;
  visibleLandmarks: LandmarkRecord[];
  selectedLandmarkId: string | null;
  selectedBuildingId: string | null;
  selectedStreetId: string | null;
  onSelectLandmark: (landmark: LandmarkRecord) => void;
  onSelectBuilding: (building: HistoricBuilding) => void;
  onSelectStreet: (street: AntiqueStreet) => void;
  activeRide: HistoricalRide | null;
  rideProgress: number;
  heroVehicle?: RideVehicleType;
  onScrubRideProgress: (t: number) => void;
  rideFollowCamera: boolean;
  onRiderCoordsChange: (coords: LatLngLiteral | null) => void;
  showLabels: boolean;
  animationPaused: boolean;
  hudHidden: boolean;
  chronicleOpen?: boolean;
  ridePanelOpen?: boolean;
  quotaExceeded?: boolean;
  mapFocusTarget?: { coords: LatLngLiteral; zoom: number; trigger: number } | null;
  mapStyle?: MapStyleId;
  onChangeMapStyle?: (style: MapStyleId) => void;
  mapBaseOpacity?: number;
  onChangeMapBaseOpacity?: (opacity: number) => void;
}

const DEFAULT_CENTER: LatLngLiteral = { lat: 48.2098, lng: 16.371 };
const DEFAULT_ZOOM = 14.8;

/** Generous bounding box around Austria/Vienna for the cartographic veil (zIndex: 0). */
const VEIL_BOUNDS: LatLngLiteral[] = [
  { lat: 46.2, lng: 13.0 },
  { lat: 50.2, lng: 13.0 },
  { lat: 50.2, lng: 20.0 },
  { lat: 46.2, lng: 20.0 },
];

/** Landmarks that share the exact spot with a rich building dossier to avoid double pins. */
const LANDMARK_BUILDING_OVERRIDES: Record<string, string> = {
  stephansdom: 'b_stephansdom',
  schonbrunn: 'b_schonbrunn',
  gloriette: 'b_gloriette',
  donau_city: 'b_dc_tower',
};

/** Custom polyline fractions so antique street plaques sit clear of dense buildings. */
const STREET_LABEL_FRACTION: Record<string, number> = {
  marc_aurel: 0.85,
  wipplinger: 0.78,
  graben: 0.35,
  wollzeile: 0.72,
  tuchlauben: 0.55,
  rennweg: 0.5,
  mariahilfer: 0.45,
  ringstrasse: 0.5,
};

function MapLoadingWatcher({
  onStatusError,
}: {
  onStatusError: (msg: string | null) => void;
}) {
  const status = useApiLoadingStatus();
  useEffect(() => {
    if (status === APILoadingStatus.AUTH_FAILURE) {
      onStatusError(
        'Google Maps authorization failed. Check API key settings or switch to 3D Diorama.',
      );
    } else if (status === APILoadingStatus.FAILED) {
      onStatusError(
        'Unable to load Google Maps right now. You can continue exploring in 3D Diorama mode.',
      );
    } else if (status === APILoadingStatus.LOADED) {
      onStatusError(null);
    }
  }, [status, onStatusError]);
  return null;
}

/** Subtle WGS84 orientation graticule lines rendered above the dimmed terrain veil (zIndex: 1). */
const GRATICULE_LATS = [48.16, 48.18, 48.2, 48.22, 48.24, 48.26, 48.28];
const GRATICULE_LNGS = [16.26, 16.3, 16.34, 16.38, 16.42, 16.46];

/**
 * Softly dims the Google Maps terrain tiles using a zIndex: 0 cartographic veil
 * plus delicate WGS84 graticule hairlines so our historical atlas is the hero
 * while real terrain stays faintly visible for orientation and navigation.
 */
function MapBaseVeil({ mapBaseOpacity }: { mapBaseOpacity: number }) {
  const map = useMap();
  const veilRef = useRef<google.maps.Polygon | null>(null);
  const graticuleRef = useRef<google.maps.Polyline[]>([]);

  useEffect(() => {
    if (!map) return;
    const fillOpacity = Math.max(0, Math.min(1, 1 - mapBaseOpacity));
    if (!veilRef.current) {
      veilRef.current = new google.maps.Polygon({
        paths: VEIL_BOUNDS,
        fillColor: '#10161d',
        fillOpacity,
        strokeWeight: 0,
        zIndex: 0,
        clickable: false,
        map,
      });
    } else {
      veilRef.current.setOptions({ fillOpacity });
    }
  }, [map, mapBaseOpacity]);

  useEffect(() => {
    if (!map) return;
    if (graticuleRef.current.length === 0) {
      for (const lat of GRATICULE_LATS) {
        graticuleRef.current.push(
          new google.maps.Polyline({
            path: [
              { lat, lng: 16.18 },
              { lat, lng: 16.54 },
            ],
            strokeColor: '#c9b48a',
            strokeOpacity: 0.12,
            strokeWeight: 1,
            zIndex: 1,
            clickable: false,
            map,
          }),
        );
      }
      for (const lng of GRATICULE_LNGS) {
        graticuleRef.current.push(
          new google.maps.Polyline({
            path: [
              { lat: 48.12, lng },
              { lat: 48.32, lng },
            ],
            strokeColor: '#c9b48a',
            strokeOpacity: 0.12,
            strokeWeight: 1,
            zIndex: 1,
            clickable: false,
            map,
          }),
        );
      }
    }
    return () => {
      for (const line of graticuleRef.current) line.setMap(null);
      graticuleRef.current = [];
      veilRef.current?.setMap(null);
      veilRef.current = null;
    };
  }, [map]);

  return null;
}

function EraVectorOverlays({
  activeEra,
  visibleStreets,
  selectedStreetId,
  activeRide,
  rideProgress,
}: {
  activeEra: EraId;
  visibleStreets: AntiqueStreet[];
  selectedStreetId: string | null;
  activeRide: HistoricalRide | null;
  rideProgress: number;
}) {
  const map = useMap();
  const polygonsRef = useRef<google.maps.Polygon[]>([]);
  const polylinesRef = useRef<google.maps.Polyline[]>([]);
  const rideLinesRef = useRef<google.maps.Polyline[]>([]);

  useEffect(() => {
    if (!map) return;

    for (const poly of polygonsRef.current) poly.setMap(null);
    for (const line of polylinesRef.current) line.setMap(null);
    polygonsRef.current = [];
    polylinesRef.current = [];

    const overlay = ERA_GEO_OVERLAYS[activeEra];

    for (const p of overlay.polygons) {
      const polygon = new google.maps.Polygon({
        paths: p.paths,
        fillColor: p.fillColor,
        fillOpacity: Math.min(0.55, p.fillOpacity + 0.1),
        strokeColor: p.strokeColor,
        strokeOpacity: 1,
        strokeWeight: p.strokeWeight,
        zIndex: (p.zIndex ?? 3) + 2,
        clickable: false,
        map,
      });
      polygonsRef.current.push(polygon);
    }

    for (const l of overlay.polylines) {
      const lineOptions: google.maps.PolylineOptions = {
        path: l.path,
        strokeColor: l.strokeColor,
        strokeOpacity: l.dashed ? 0 : Math.min(1, l.strokeOpacity + 0.1),
        strokeWeight: l.strokeWeight + 0.5,
        zIndex: (l.zIndex ?? 4) + 2,
        clickable: false,
        map,
      };
      if (l.dashed) {
        lineOptions.icons = [
          {
            icon: {
              path: 'M 0,-1 0,1',
              strokeOpacity: l.strokeOpacity,
              strokeColor: l.strokeColor,
              scale: Math.max(2.5, l.strokeWeight),
            },
            offset: '0',
            repeat: '12px',
          },
        ];
      }
      polylinesRef.current.push(new google.maps.Polyline(lineOptions));
    }

    // Antique Named Streets (vivid highlight above the veil)
    for (const st of visibleStreets) {
      const isSelected = st.id === selectedStreetId;
      const line = new google.maps.Polyline({
        path: st.path,
        strokeColor: isSelected ? '#fff3c4' : st.color,
        strokeOpacity: isSelected ? 1 : 0.85,
        strokeWeight: isSelected ? 6 : 3.5,
        zIndex: isSelected ? 12 : 10,
        clickable: false,
        map,
      });
      polylinesRef.current.push(line);
    }

    return () => {
      for (const poly of polygonsRef.current) poly.setMap(null);
      for (const line of polylinesRef.current) line.setMap(null);
      polygonsRef.current = [];
      polylinesRef.current = [];
    };
  }, [map, activeEra, visibleStreets, selectedStreetId]);

  // Dedicated high-frequency ride trail overlay
  useEffect(() => {
    if (!map) return;
    for (const line of rideLinesRef.current) line.setMap(null);
    rideLinesRef.current = [];

    if (!activeRide) return;
    const { completed, remaining } = splitPathAtFraction(activeRide.path, rideProgress);

    if (remaining.length >= 2) {
      rideLinesRef.current.push(
        new google.maps.Polyline({
          path: remaining,
          strokeColor: activeRide.color,
          strokeOpacity: 0,
          strokeWeight: 4,
          zIndex: 13,
          clickable: false,
          icons: [
            {
              icon: {
                path: 'M 0,-1 0,1',
                strokeOpacity: 0.65,
                strokeColor: activeRide.color,
                scale: 3.5,
              },
              offset: '0',
              repeat: '14px',
            },
          ],
          map,
        }),
      );
    }

    if (completed.length >= 2) {
      rideLinesRef.current.push(
        new google.maps.Polyline({
          path: completed,
          strokeColor: '#ffe79e',
          strokeOpacity: 1,
          strokeWeight: 5.5,
          zIndex: 14,
          clickable: false,
          map,
        }),
      );
    }

    return () => {
      for (const line of rideLinesRef.current) line.setMap(null);
      rideLinesRef.current = [];
    };
  }, [map, activeRide, rideProgress]);

  return null;
}

export interface MapCameraCommand {
  id: number;
  zoomDelta?: number;
  targetZoom?: number;
  targetCenter?: LatLngLiteral;
  targetHeading?: number;
  targetTilt?: number;
  animate?: boolean;
}

function MapCameraController({
  activeFocus,
  focusTrigger,
  selectedLandmarkId,
  selectedBuilding,
  selectedStreet,
  activeRide,
  riderPos,
  rideFollowCamera,
  mapFocusTarget,
  mapStyle,
  vectorCapable,
  cameraCommand,
  onCursorMove,
  onCenterChange,
  onZoomChange,
  onHeadingChange,
  onTiltChange,
}: {
  activeFocus: CameraFocusId;
  focusTrigger: number;
  selectedLandmarkId: string | null;
  selectedBuilding: HistoricBuilding | null;
  selectedStreet: AntiqueStreet | null;
  activeRide: HistoricalRide | null;
  riderPos: LatLngLiteral | null;
  rideFollowCamera: boolean;
  mapFocusTarget?: { coords: LatLngLiteral; zoom: number; trigger: number } | null;
  mapStyle: MapStyleId;
  vectorCapable: boolean;
  cameraCommand: MapCameraCommand | null;
  onCursorMove: (coords: LatLngLiteral | null) => void;
  onCenterChange: (coords: LatLngLiteral) => void;
  onZoomChange: (zoom: number) => void;
  onHeadingChange: (heading: number) => void;
  onTiltChange: (tilt: number) => void;
}) {
  const map = useMap();
  const lastTriggerRef = useRef<number>(-1);
  const lastTargetTriggerRef = useRef<number>(-1);
  const lastLandmarkRef = useRef<string | null>(null);
  const lastBuildingIdRef = useRef<string | null>(null);
  const lastStreetIdRef = useRef<string | null>(null);
  const lastFollowPanRef = useRef<number>(0);
  const lastCmdIdRef = useRef<number>(-1);
  const lastEffectiveStyleRef = useRef<MapStyleId | null>(null);
  const tweenFrameRef = useRef<number>(0);
  const desiredHeadingRef = useRef<number>(0);
  const desiredTiltRef = useRef<number>(0);

  const cursorCallbackRef = useRef(onCursorMove);
  const centerCallbackRef = useRef(onCenterChange);
  const zoomCallbackRef = useRef(onZoomChange);
  const headingCallbackRef = useRef(onHeadingChange);
  const tiltCallbackRef = useRef(onTiltChange);

  useEffect(() => {
    cursorCallbackRef.current = onCursorMove;
    centerCallbackRef.current = onCenterChange;
    zoomCallbackRef.current = onZoomChange;
    headingCallbackRef.current = onHeadingChange;
    tiltCallbackRef.current = onTiltChange;
  });

  const syncEffectiveMapStyle = useCallback(
    (headingVal: number, tiltVal: number) => {
      if (!map) return;
      const norm = normalizeHeadingDeg(headingVal);
      const isTurned = norm > 1.2 && norm < 358.8;
      const isTilted = tiltVal > 1.2;
      const nextStyle: MapStyleId =
        vectorCapable && mapStyle === 'terrain' && (isTurned || isTilted)
          ? 'roadmap'
          : mapStyle;
      if (lastEffectiveStyleRef.current !== nextStyle) {
        lastEffectiveStyleRef.current = nextStyle;
        map.setMapTypeId(nextStyle);
      }
    },
    [map, mapStyle, vectorCapable],
  );

  useEffect(() => {
    if (!map) return;
    map.setOptions({
      isFractionalZoomEnabled: true,
      minZoom: 9.5,
      maxZoom: 19,
      ...(vectorCapable
        ? {
            headingInteractionEnabled: true,
            tiltInteractionEnabled: true,
          }
        : {}),
    });
    syncEffectiveMapStyle(desiredHeadingRef.current, desiredTiltRef.current);
  }, [map, vectorCapable, syncEffectiveMapStyle]);

  useEffect(() => {
    if (!map) return;
    const moveListener = map.addListener(
      'mousemove',
      (e: google.maps.MapMouseEvent) => {
        if (e.latLng) {
          cursorCallbackRef.current({ lat: e.latLng.lat(), lng: e.latLng.lng() });
        }
      },
    );
    const outListener = map.addListener('mouseout', () => {
      cursorCallbackRef.current(null);
    });
    const zoomListener = map.addListener('zoom_changed', () => {
      const z = map.getZoom();
      if (typeof z === 'number') zoomCallbackRef.current(z);
    });
    const headingListener = map.addListener('heading_changed', () => {
      const h = map.getHeading();
      if (typeof h === 'number') {
        desiredHeadingRef.current = h;
        headingCallbackRef.current(h);
      }
    });
    const tiltListener = map.addListener('tilt_changed', () => {
      const t = map.getTilt();
      if (typeof t === 'number') {
        desiredTiltRef.current = t;
        tiltCallbackRef.current(t);
      }
    });
    const idleListener = map.addListener('idle', () => {
      const c = map.getCenter();
      if (c) centerCallbackRef.current({ lat: c.lat(), lng: c.lng() });
      const z = map.getZoom();
      if (typeof z === 'number') zoomCallbackRef.current(z);
      const h = map.getHeading();
      if (typeof h === 'number') headingCallbackRef.current(h);
      const t = map.getTilt();
      if (typeof t === 'number') tiltCallbackRef.current(t);
    });
    return () => {
      moveListener.remove();
      outListener.remove();
      zoomListener.remove();
      headingListener.remove();
      tiltListener.remove();
      idleListener.remove();
      cancelAnimationFrame(tweenFrameRef.current);
    };
  }, [map]);

  // Execute smooth compass turn, tilt toggle, and seamless fractional zoom commands
  useEffect(() => {
    if (!map || !cameraCommand || cameraCommand.id === lastCmdIdRef.current) return;
    lastCmdIdRef.current = cameraCommand.id;
    cancelAnimationFrame(tweenFrameRef.current);

    const c = map.getCenter();
    const startCenter: LatLngLiteral = c
      ? { lat: c.lat(), lng: c.lng() }
      : DEFAULT_CENTER;
    const startZoom = map.getZoom() ?? DEFAULT_ZOOM;
    const startHeading = map.getHeading() ?? desiredHeadingRef.current ?? 0;
    const startTilt = map.getTilt() ?? desiredTiltRef.current ?? 0;

    const endCenter = cameraCommand.targetCenter ?? startCenter;
    const rawEndZoom =
      cameraCommand.targetZoom !== undefined
        ? cameraCommand.targetZoom
        : cameraCommand.zoomDelta !== undefined
          ? startZoom + cameraCommand.zoomDelta
          : startZoom;
    const endZoom = Math.max(9.5, Math.min(18.5, rawEndZoom));
    const endHeading =
      cameraCommand.targetHeading !== undefined
        ? normalizeHeadingDeg(cameraCommand.targetHeading)
        : startHeading;
    const endTilt =
      cameraCommand.targetTilt !== undefined
        ? Math.max(0, Math.min(55, cameraCommand.targetTilt))
        : startTilt;

    desiredHeadingRef.current = endHeading;
    desiredTiltRef.current = endTilt;
    syncEffectiveMapStyle(endHeading, endTilt);

    const applyCamera = (next: google.maps.CameraOptions) => {
      const canVectorRotate =
        vectorCapable &&
        typeof map.getRenderingType === 'function' &&
        map.getRenderingType() === google.maps.RenderingType.VECTOR;

      const safeOptions: google.maps.CameraOptions = canVectorRotate
        ? next
        : { center: next.center, zoom: next.zoom };

      if (typeof map.moveCamera === 'function') {
        map.moveCamera(safeOptions);
      } else {
        if (safeOptions.center) map.setCenter(safeOptions.center);
        if (typeof safeOptions.zoom === 'number') map.setZoom(safeOptions.zoom);
      }
    };

    if (cameraCommand.animate === false || !vectorCapable) {
      applyCamera({
        center: endCenter,
        zoom: endZoom,
        heading: endHeading,
        tilt: endTilt,
      });
      zoomCallbackRef.current(endZoom);
      headingCallbackRef.current(map.getHeading() ?? 0);
      tiltCallbackRef.current(map.getTilt() ?? 0);
      return;
    }

    const dHeading = shortestAngleDeltaDeg(startHeading, endHeading);
    const startTime = performance.now();
    const duration = 260;

    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const ease = 1 - Math.pow(1 - t, 3);
      const curCenter = {
        lat: startCenter.lat + (endCenter.lat - startCenter.lat) * ease,
        lng: startCenter.lng + (endCenter.lng - startCenter.lng) * ease,
      };
      const curZoom = startZoom + (endZoom - startZoom) * ease;
      const curHeading = normalizeHeadingDeg(startHeading + dHeading * ease);
      const curTilt = startTilt + (endTilt - startTilt) * ease;
      applyCamera({
        center: curCenter,
        zoom: curZoom,
        heading: curHeading,
        tilt: curTilt,
      });
      if (t < 1) {
        tweenFrameRef.current = requestAnimationFrame(step);
      } else {
        zoomCallbackRef.current(endZoom);
        headingCallbackRef.current(endHeading);
        tiltCallbackRef.current(endTilt);
      }
    };
    tweenFrameRef.current = requestAnimationFrame(step);
  }, [map, cameraCommand, vectorCapable, syncEffectiveMapStyle]);

  // Preset/era trigger
  useEffect(() => {
    if (!map) return;
    if (focusTrigger === lastTriggerRef.current) return;
    lastTriggerRef.current = focusTrigger;
    const preset = MAP_CAMERA_PRESETS[activeFocus];
    if (typeof map.moveCamera === 'function') {
      map.moveCamera({ center: preset.center, zoom: preset.zoom });
    } else {
      map.panTo(preset.center);
      map.setZoom(preset.zoom);
    }
  }, [map, activeFocus, focusTrigger]);

  // Explicit external focus target (e.g., jumping to a street from Streets tab)
  useEffect(() => {
    if (!map || !mapFocusTarget) return;
    if (mapFocusTarget.trigger === lastTargetTriggerRef.current) return;
    lastTargetTriggerRef.current = mapFocusTarget.trigger;
    map.panTo(mapFocusTarget.coords);
    map.setZoom(mapFocusTarget.zoom);
  }, [map, mapFocusTarget]);

  // Focus selected village/landmark
  useEffect(() => {
    if (!map) return;
    if (!selectedLandmarkId || selectedLandmarkId === lastLandmarkRef.current) {
      lastLandmarkRef.current = selectedLandmarkId;
      return;
    }
    lastLandmarkRef.current = selectedLandmarkId;
    const coords = LANDMARK_GEO_COORDS[selectedLandmarkId];
    if (coords) {
      map.panTo(coords);
      if ((map.getZoom() ?? 13) < 14.5) map.setZoom(15.2);
    }
  }, [map, selectedLandmarkId]);

  // Focus selected historic building
  useEffect(() => {
    if (!map) return;
    const bid = selectedBuilding?.id ?? null;
    if (!bid || bid === lastBuildingIdRef.current) {
      lastBuildingIdRef.current = bid;
      return;
    }
    lastBuildingIdRef.current = bid;
    if (selectedBuilding) {
      map.panTo(selectedBuilding.coords);
      if ((map.getZoom() ?? 13) < 15.2) map.setZoom(15.6);
    }
  }, [map, selectedBuilding]);

  // Focus selected antique street
  useEffect(() => {
    if (!map) return;
    const sid = selectedStreet?.id ?? null;
    if (!sid || sid === lastStreetIdRef.current) {
      lastStreetIdRef.current = sid;
      return;
    }
    lastStreetIdRef.current = sid;
    if (selectedStreet) {
      const mid = samplePolylineAtFraction(selectedStreet.path, 0.5).position;
      map.panTo(mid);
      map.setZoom(15.6);
    }
  }, [map, selectedStreet]);

  // Follow moving rider smoothly during an active guided ride
  useEffect(() => {
    if (!map || !activeRide || !riderPos || !rideFollowCamera) return;
    const now = performance.now();
    if (now - lastFollowPanRef.current < 320) return;
    lastFollowPanRef.current = now;
    map.panTo(riderPos);
  }, [map, activeRide, riderPos, rideFollowCamera]);

  return null;
}

function ActorBadge({
  kind,
  headingDeg,
  isHero = false,
}: {
  kind: AnimatedActorKind;
  headingDeg: number;
  isHero?: boolean;
}) {
  const palette: Record<
    AnimatedActorKind,
    { bg: string; border: string; fg: string; label: string }
  > = {
    cavalry: { bg: '#9e4122', border: '#ffd29d', fg: '#fff1db', label: 'Mounted rider' },
    cart: { bg: '#75562e', border: '#f0cf7f', fg: '#fff5d9', label: 'Horse cart' },
    carriage: { bg: '#e3bb58', border: '#3e2d0b', fg: '#1e1808', label: 'Imperial carriage' },
    boat: { bg: '#1e5270', border: '#8bd1f2', fg: '#e6f7ff', label: 'River vessel' },
    tram: { bg: '#c9342a', border: '#ffffff', fg: '#ffffff', label: 'Vienna tram' },
    car: { bg: '#a82e24', border: '#ffd2c8', fg: '#ffffff', label: 'Touring car' },
  };
  const style = palette[kind];

  return (
    <div
      style={{
        backgroundColor: style.bg,
        borderColor: style.border,
        color: style.fg,
        boxShadow: isHero
          ? '0 0 0 5px rgba(245, 210, 115, 0.32), 0 6px 18px rgba(0, 0, 0, 0.55)'
          : '0 3px 10px rgba(0, 0, 0, 0.45)',
      }}
      className={`pointer-events-none flex items-center justify-center rounded-full border-2 ${
        isHero ? 'h-9 w-9' : 'h-7 w-7'
      }`}
      aria-label={style.label}
    >
      {kind === 'boat' ? (
        <Ship className={isHero ? 'h-4 w-4' : 'h-3.5 w-3.5'} />
      ) : kind === 'tram' ? (
        <TrainFront className={isHero ? 'h-4 w-4' : 'h-3.5 w-3.5'} />
      ) : kind === 'car' ? (
        <Car className={isHero ? 'h-4 w-4' : 'h-3.5 w-3.5'} />
      ) : kind === 'carriage' ? (
        <Crown className={isHero ? 'h-4 w-4' : 'h-3.5 w-3.5'} />
      ) : (
        <Navigation
          className={isHero ? 'h-4 w-4' : 'h-3.5 w-3.5'}
          style={{ transform: `rotate(${Math.round(headingDeg)}deg)` }}
        />
      )}
    </div>
  );
}

function BuildingIcon({ kind }: { kind: HistoricBuilding['kind'] }) {
  switch (kind) {
    case 'roman':
      return <Columns3 className="h-3 w-3" />;
    case 'religious':
      return <Church className="h-3 w-3" />;
    case 'palace':
      return <Crown className="h-3 w-3" />;
    case 'cultural':
      return <Music2 className="h-3 w-3" />;
    case 'modern':
      return <Building2 className="h-3 w-3" />;
    default:
      return <Landmark className="h-3 w-3" />;
  }
}

interface ActorSnapshot {
  id: string;
  label: string;
  kind: AnimatedActorKind;
  position: LatLngLiteral;
  headingDeg: number;
}

function AmbientActors({
  activeEra,
  animationPaused,
  dimmed,
}: {
  activeEra: EraId;
  animationPaused: boolean;
  dimmed: boolean;
}) {
  const routes = useMemo(() => ERA_ANIMATED_ROUTES[activeEra], [activeEra]);
  const [elapsedSec, setElapsedSec] = useState(0);
  const prefersReducedMotion = useMemo(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  useEffect(() => {
    if (animationPaused || prefersReducedMotion || dimmed) return;
    let lastTime = performance.now();
    const id = window.setInterval(() => {
      const now = performance.now();
      const dt = Math.min(0.25, (now - lastTime) / 1000);
      lastTime = now;
      setElapsedSec((prev) => prev + dt);
    }, 120);
    return () => window.clearInterval(id);
  }, [animationPaused, prefersReducedMotion, dimmed]);

  if (dimmed) return null;

  const actors: ActorSnapshot[] = [];
  for (const route of routes) {
    for (let i = 0; i < route.count; i++) {
      const span = route.pingPong ? 2 : 1;
      const offset = (i / route.count) * span + (route.phaseOffset ?? 0);
      const t = elapsedSec / route.cycleSeconds + offset;
      const sample = samplePolylineAtFraction(route.path, t, {
        loop: route.loop,
        pingPong: route.pingPong,
      });
      actors.push({
        id: `${route.id}_${i}`,
        label: route.label,
        kind: route.kind,
        position: sample.position,
        headingDeg: sample.headingDeg,
      });
    }
  }

  return (
    <>
      {actors.map((actor) => (
        <AdvancedMarker
          key={actor.id}
          position={actor.position}
          title={actor.label}
          zIndex={24}
        >
          <ActorBadge kind={actor.kind} headingDeg={actor.headingDeg} />
        </AdvancedMarker>
      ))}
    </>
  );
}

export function RealMapView({
  activeEra,
  activeFocus,
  focusTrigger,
  visibleLandmarks,
  selectedLandmarkId,
  selectedBuildingId,
  selectedStreetId,
  onSelectLandmark,
  onSelectBuilding,
  onSelectStreet,
  activeRide,
  rideProgress,
  heroVehicle,
  onScrubRideProgress,
  rideFollowCamera,
  onRiderCoordsChange,
  showLabels,
  animationPaused,
  hudHidden,
  chronicleOpen = false,
  ridePanelOpen = false,
  quotaExceeded = false,
  mapFocusTarget = null,
  mapStyle: controlledMapStyle,
  onChangeMapStyle,
  mapBaseOpacity: controlledMapBaseOpacity,
  onChangeMapBaseOpacity,
}: RealMapViewProps) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
  const [internalMapStyle, setInternalMapStyle] = useState<MapStyleId>('terrain');
  const [internalMapBaseOpacity, setInternalMapBaseOpacity] = useState(0.24);
  const mapStyle = controlledMapStyle ?? internalMapStyle;
  const setMapStyle = onChangeMapStyle ?? setInternalMapStyle;
  const mapBaseOpacity = controlledMapBaseOpacity ?? internalMapBaseOpacity;
  const setMapBaseOpacity = onChangeMapBaseOpacity ?? setInternalMapBaseOpacity;
  const [cursorCoords, setCursorCoords] = useState<LatLngLiteral | null>(null);
  const [centerCoords, setCenterCoords] = useState<LatLngLiteral>(DEFAULT_CENTER);
  const [mapZoom, setMapZoom] = useState<number>(DEFAULT_ZOOM);
  const [mapHeading, setMapHeading] = useState<number>(0);
  const [mapTilt, setMapTilt] = useState<number>(0);
  const [cameraCommand, setCameraCommand] = useState<MapCameraCommand | null>(null);
  const cmdCounterRef = useRef<number>(0);
  const [loadError, setLoadError] = useState<string | null>(null);
  const vectorCapable = useMemo(() => hasHardwareWebGL(), []);

  const visibleStreets = useMemo(() => getVisibleStreetsForEra(activeEra), [activeEra]);
  const visibleBuildings = useMemo(() => getVisibleBuildingsForEra(activeEra), [activeEra]);

  const selectedBuilding = useMemo(
    () => visibleBuildings.find((b) => b.id === selectedBuildingId) ?? null,
    [visibleBuildings, selectedBuildingId],
  );
  const selectedStreet = useMemo(
    () => visibleStreets.find((s) => s.id === selectedStreetId) ?? null,
    [visibleStreets, selectedStreetId],
  );

  const heroRiderSample = useMemo(() => {
    if (!activeRide) return null;
    return samplePolylineAtFraction(activeRide.path, rideProgress);
  }, [activeRide, rideProgress]);

  const activeRideStopInfo = useMemo(() => {
    if (!activeRide) return null;
    return getActiveRideStop(activeRide, rideProgress);
  }, [activeRide, rideProgress]);

  useEffect(() => {
    onRiderCoordsChange(heroRiderSample?.position ?? null);
  }, [heroRiderSample, onRiderCoordsChange]);

  const handleCursorMove = useCallback((coords: LatLngLiteral | null) => {
    setCursorCoords(coords);
  }, []);

  const handleCenterChange = useCallback((coords: LatLngLiteral) => {
    setCenterCoords(coords);
  }, []);

  const handleZoomChange = useCallback((zoom: number) => {
    setMapZoom(zoom);
  }, []);

  const handleHeadingChange = useCallback((heading: number) => {
    setMapHeading(heading);
  }, []);

  const handleTiltChange = useCallback((tilt: number) => {
    setMapTilt(tilt);
  }, []);

  const sendCameraCommand = useCallback(
    (cmd: Omit<MapCameraCommand, 'id'>) => {
      cmdCounterRef.current += 1;
      setCameraCommand({ id: cmdCounterRef.current, ...cmd });
    },
    [],
  );

  const overlayLegend = ERA_GEO_OVERLAYS[activeEra].legend;
  const displayedCoords = heroRiderSample?.position ?? cursorCoords ?? centerCoords;

  // Hide landmarks that are superseded by exact-same-coordinate detailed building pins
  const distinctLandmarks = useMemo(() => {
    const hasHoherMarkt = visibleBuildings.some((b) => b.id === 'b_hoher_markt');
    return visibleLandmarks.filter((lm) => {
      if (lm.id === 'vindobona_core' && hasHoherMarkt && mapZoom >= 14.2) return false;
      const overrideId = LANDMARK_BUILDING_OVERRIDES[lm.id];
      return !overrideId || !visibleBuildings.some((b) => b.id === overrideId);
    });
  }, [visibleLandmarks, visibleBuildings, mapZoom]);

  if (!apiKey) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#141a20] p-6 text-center">
        <div className="max-w-md rounded-xl border border-white/15 bg-[#1a2129] p-6">
          <h2
            className="text-2xl font-semibold text-[#f4f1ea]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Terrain Backdrop Unavailable
          </h2>
          <p className="mt-2 text-sm text-[#f4f1ea]/75">
            The background terrain layer is unavailable. Switch to 3D Diorama
            to continue exploring Vienna’s historical eras.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full bg-[#121820]">
      <APIProvider
        apiKey={apiKey}
        libraries={['marker']}
        language="en"
        region="AT"
      >
        <MapLoadingWatcher onStatusError={setLoadError} />
        <GoogleMap
          mapId="DEMO_MAP_ID"
          renderingType={vectorCapable ? RenderingType.VECTOR : undefined}
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          defaultCenter={DEFAULT_CENTER}
          defaultZoom={DEFAULT_ZOOM}
          mapTypeId={mapStyle}
          isFractionalZoomEnabled={true}
          headingInteractionEnabled={vectorCapable}
          tiltInteractionEnabled={vectorCapable}
          minZoom={9.5}
          maxZoom={19}
          gestureHandling="greedy"
          disableDefaultUI={true}
          clickableIcons={false}
          className="h-full w-full"
        >
          <MapBaseVeil mapBaseOpacity={mapBaseOpacity} />
          <MapCameraController
            activeFocus={activeFocus}
            focusTrigger={focusTrigger}
            selectedLandmarkId={selectedLandmarkId}
            selectedBuilding={selectedBuilding}
            selectedStreet={selectedStreet}
            activeRide={activeRide}
            riderPos={heroRiderSample?.position ?? null}
            rideFollowCamera={rideFollowCamera}
            mapFocusTarget={mapFocusTarget}
            mapStyle={mapStyle}
            vectorCapable={vectorCapable}
            cameraCommand={cameraCommand}
            onCursorMove={handleCursorMove}
            onCenterChange={handleCenterChange}
            onZoomChange={handleZoomChange}
            onHeadingChange={handleHeadingChange}
            onTiltChange={handleTiltChange}
          />
          <EraVectorOverlays
            activeEra={activeEra}
            visibleStreets={visibleStreets}
            selectedStreetId={selectedStreetId}
            activeRide={activeRide}
            rideProgress={rideProgress}
          />
          <AmbientActors
            activeEra={activeEra}
            animationPaused={animationPaused}
            dimmed={Boolean(activeRide)}
          />

          {/* Antique street name plaques (clickable for etymology & date) */}
          {showLabels &&
            !hudHidden &&
            mapZoom >= 13.8 &&
            visibleStreets.map((st) => {
              const frac = STREET_LABEL_FRACTION[st.id] ?? 0.5;
              const mid = samplePolylineAtFraction(st.path, frac).position;
              const isSelected = st.id === selectedStreetId;
              return (
                <AdvancedMarker
                  key={`st_${st.id}`}
                  position={mid}
                  title={`${st.modernName} — click for street-name history`}
                  zIndex={isSelected ? 43 : 26}
                  onClick={() => onSelectStreet(st)}
                >
                  <div
                    className={`inline-flex cursor-pointer items-center gap-1 whitespace-nowrap rounded border px-1.5 py-0.5 text-[10px] font-medium shadow-md transition-colors hover:border-[#f5df9c] ${
                      isSelected
                        ? 'border-[#fff0bd] bg-[#d8b154] text-[#13181e]'
                        : 'border-[#d8b154]/55 bg-[#1b1710]/90 text-[#f5df9c]'
                    }`}
                  >
                    <Signpost className="h-2.5 w-2.5 shrink-0" />
                    <span>{st.modernName}</span>
                  </div>
                </AdvancedMarker>
              );
            })}

          {/* Historic Building Dossier pins (built when, by whom, why) */}
          {showLabels &&
            !hudHidden &&
            visibleBuildings.map((b) => {
              const isSelected = b.id === selectedBuildingId;
              const isPalace = b.kind === 'palace';
              const isRoman = b.kind === 'roman';
              const isModern = b.kind === 'modern';
              const offsetClass =
                b.id === 'b_hoher_markt' && mapZoom < 14.2
                  ? '-translate-y-4'
                  : b.id === 'b_stephansdom' && mapZoom < 14.2
                    ? 'translate-y-2'
                    : '';
              return (
                <AdvancedMarker
                  key={b.id}
                  position={b.coords}
                  title={`${b.name} (${b.builtWhen}) — ${b.builtBy}`}
                  zIndex={isSelected ? 44 : isPalace ? 33 : 31}
                  onClick={() => onSelectBuilding(b)}
                >
                  <div
                    className={`inline-flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-md border px-2 py-1 text-[10.5px] font-medium shadow-lg transition-colors hover:border-[#d8b154] ${offsetClass} ${
                      isSelected
                        ? 'border-[#fff3c4] bg-[#d8b154] text-[#13181e]'
                        : isPalace
                          ? 'border-[#d8b154]/80 bg-[#362810]/95 text-[#f7e5ad]'
                          : isRoman
                            ? 'border-[#ff9f5a]/75 bg-[#331b11]/92 text-[#ffd9ba]'
                            : isModern
                              ? 'border-[#61b4d1]/80 bg-[#132630]/95 text-[#daf2fa]'
                              : 'border-white/30 bg-[#151b23]/94 text-[#f4f1ea]'
                    }`}
                  >
                    <BuildingIcon kind={b.kind} />
                    <span>{b.name.replace(' (City Hall)', '').replace(' Imperial Palace', '')}</span>
                  </div>
                </AdvancedMarker>
              );
            })}

          {/* District / Village landmark pins (non-duplicated) */}
          {showLabels &&
            !hudHidden &&
            distinctLandmarks.map((lm) => {
              const coords = LANDMARK_GEO_COORDS[lm.id];
              if (!coords) return null;
              const isSelected = selectedLandmarkId === lm.id;
              return (
                <AdvancedMarker
                  key={lm.id}
                  position={coords}
                  title={`${lm.name} (${formatCoordinates(coords.lat, coords.lng)})`}
                  zIndex={isSelected ? 40 : 28}
                  onClick={() => onSelectLandmark(lm)}
                >
                  <div
                    className={`cursor-pointer rounded-md border px-2 py-0.5 text-[10.5px] font-medium whitespace-nowrap shadow-md transition-colors hover:border-[#d8b154] ${
                      isSelected
                        ? 'border-[#d8b154] bg-[#d8b154] text-[#13181e]'
                        : 'border-white/25 bg-[#13181e]/90 text-[#e8e3d9]'
                    }`}
                  >
                    <span>{lm.name}</span>
                  </div>
                </AdvancedMarker>
              );
            })}

          {/* Guided Ride stop beacons */}
          {activeRide &&
            activeRide.stops.map((stop, idx) => {
              const pos = samplePolylineAtFraction(activeRide.path, stop.atFraction).position;
              const isCurrent = activeRideStopInfo?.index === idx;
              return (
                <AdvancedMarker
                  key={stop.id}
                  position={pos}
                  title={`Stop ${idx + 1}: ${stop.title} (${stop.streetName})`}
                  zIndex={isCurrent ? 41 : 35}
                  onClick={() => onScrubRideProgress(stop.atFraction)}
                >
                  <div className="flex flex-col items-center -translate-y-4">
                    <div
                      className={`flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border-2 font-mono text-[10px] font-bold shadow-lg transition-transform hover:scale-110 ${
                        isCurrent
                          ? 'border-[#13181e] bg-[#f5d273] text-[#13181e]'
                          : 'border-[#f5d273] bg-[#1a1610]/95 text-[#f5d273]'
                      }`}
                    >
                      {idx + 1}
                    </div>
                    <div className="h-2.5 w-0.5 bg-[#f5d273]/85 shadow-sm" />
                  </div>
                </AdvancedMarker>
              );
            })}

          {/* Hero Guided Ride Moving Actor */}
          {activeRide && heroRiderSample && (
            <AdvancedMarker
              position={heroRiderSample.position}
              title={`${activeRide.title} — ${activeRide.modeLabel}`}
              zIndex={48}
            >
              <ActorBadge
                kind={
                  heroVehicle === 'horse'
                    ? 'cavalry'
                    : heroVehicle === 'ev'
                      ? 'car'
                      : (heroVehicle ?? activeRide.mode)
                }
                headingDeg={heroRiderSample.headingDeg}
                isHero
              />
            </AdvancedMarker>
          )}
        </GoogleMap>
      </APIProvider>

      {/* Non-blocking error notice if Maps fails */}
      {loadError && (
        <div
          className="fixed left-1/2 top-20 z-30 w-[min(460px,92vw)] -translate-x-1/2 rounded-lg border border-amber-400/40 px-4 py-2.5 text-center text-xs text-amber-100 shadow-lg"
          style={{ backgroundColor: 'rgba(42, 30, 12, 0.92)' }}
        >
          {loadError}
        </div>
      )}

      {/* Subtle secondary terrain backdrop controls (orientation layer) */}
      {!hudHidden && (
        <>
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

          {/* Bottom live WGS84 coordinate & legend bar */}
          {!chronicleOpen && (
            <div
              className={`pointer-events-none fixed bottom-[188px] right-5 z-20 flex flex-wrap items-end justify-between gap-2 md:bottom-[196px] md:right-7 ${
                ridePanelOpen ? 'left-[min(410px,50vw)]' : 'left-5 md:left-7'
              }`}
            >
              <div
                className="pointer-events-auto inline-flex items-center gap-2 rounded-lg border border-white/14 px-3 py-1.5 font-mono text-[11px] text-[#f4f1ea] shadow-md tabular-nums"
                style={{ backgroundColor: 'rgba(15, 20, 26, 0.90)' }}
                aria-label="Current WGS84 map coordinates"
              >
                <span className="text-[#d8b154]">
                  {heroRiderSample ? 'Rider' : cursorCoords ? 'Cursor' : 'Center'}
                </span>
                <span className="text-[#f4f1ea]/92">
                  {formatCoordinates(displayedCoords.lat, displayedCoords.lng)}
                </span>
                <span aria-hidden="true" className="hidden text-white/25 sm:inline">
                  ·
                </span>
                <span className="hidden text-[#f4f1ea]/55 sm:inline">WGS84</span>
              </div>

              <div className="flex flex-wrap items-end justify-end gap-2">
                <div
                  className="pointer-events-auto hidden items-center gap-3 rounded-lg border border-white/14 px-3 py-1.5 text-[11px] text-[#f4f1ea]/84 shadow-md lg:inline-flex"
                  style={{ backgroundColor: 'rgba(15, 20, 26, 0.90)' }}
                >
                  <Layers className="h-3.5 w-3.5 text-[#d8b154]" />
                  {overlayLegend.map((item) => (
                    <span
                      key={item.label}
                      className="inline-flex items-center gap-1.5 whitespace-nowrap"
                    >
                      {item.kind === 'fill' ? (
                        <span
                          className="inline-block h-2.5 w-2.5 rounded-xs border border-white/40"
                          style={{ backgroundColor: item.color }}
                        />
                      ) : (
                        <span
                          className="inline-block h-0.5 w-3.5 rounded-full"
                          style={{ backgroundColor: item.color }}
                        />
                      )}
                      <span>{item.label}</span>
                    </span>
                  ))}
                </div>

                <CompassWidget
                  headingDeg={mapHeading}
                  tiltDeg={vectorCapable ? mapTilt : undefined}
                  onChangeHeading={
                    vectorCapable
                      ? (deg) => sendCameraCommand({ targetHeading: deg, animate: true })
                      : undefined
                  }
                  onResetNorth={() =>
                    sendCameraCommand({ targetHeading: 0, targetTilt: 0, animate: true })
                  }
                  onToggleTilt={
                    vectorCapable
                      ? () =>
                          sendCameraCommand({
                            targetTilt: mapTilt > 12 ? 0 : 42,
                            animate: true,
                          })
                      : undefined
                  }
                  onZoomIn={() =>
                    sendCameraCommand({ zoomDelta: 0.75, animate: true })
                  }
                  onZoomOut={() =>
                    sendCameraCommand({ zoomDelta: -0.75, animate: true })
                  }
                  onWideOverview={() =>
                    sendCameraCommand({
                      targetCenter: MAP_CAMERA_PRESETS.overview.center,
                      targetZoom: 11.2,
                      animate: true,
                    })
                  }
                />
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
