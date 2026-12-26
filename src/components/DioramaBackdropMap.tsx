/// <reference types="google.maps" />
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  APIProvider,
  Map as GoogleMap,
  RenderingType,
  useMap,
} from '@vis.gl/react-google-maps';
import { LatLngLiteral } from '../utils/geoMath';
import { normalizeHeadingDeg } from '../utils/dioramaGeoSync';
import { hasHardwareWebGL } from '../utils/webglSupport';

export type BackdropMapStyle = 'terrain' | 'hybrid' | 'roadmap';

interface DioramaBackdropMapProps {
  center: LatLngLiteral;
  zoom: number;
  heading?: number;
  tilt?: number;
  mapStyle: BackdropMapStyle;
  mapBaseOpacity: number;
  onRotatableChange?: (rotatable: boolean) => void;
}

const VEIL_BOUNDS: LatLngLiteral[] = [
  { lat: 46.2, lng: 13.0 },
  { lat: 50.2, lng: 13.0 },
  { lat: 50.2, lng: 20.0 },
  { lat: 46.2, lng: 20.0 },
];

const GRATICULE_LATS = [48.12, 48.14, 48.16, 48.18, 48.2, 48.22, 48.24, 48.26, 48.28, 48.3];
const GRATICULE_LNGS = [16.22, 16.26, 16.3, 16.34, 16.38, 16.42, 16.46, 16.5];

function BackdropController({
  center,
  zoom,
  heading = 0,
  tilt = 0,
  mapStyle,
  mapBaseOpacity,
  vectorCapable,
  onRotatableChange,
}: DioramaBackdropMapProps & { vectorCapable: boolean }) {
  const map = useMap();
  const veilRef = useRef<google.maps.Polygon | null>(null);
  const graticuleRef = useRef<google.maps.Polyline[]>([]);
  const lastStyleRef = useRef<BackdropMapStyle | null>(null);
  const [isVectorActive, setIsVectorActive] = useState<boolean>(vectorCapable);

  const normHeading = normalizeHeadingDeg(heading);
  const isTurnedOffNorth = normHeading > 1.2 && normHeading < 358.8;
  // Terrain tiles in Google Maps JS API are North-Up raster; upgrade to Vector roadmap while turned off-North so both maps turn together
  const effectiveStyle: BackdropMapStyle =
    vectorCapable && mapStyle === 'terrain' && isTurnedOffNorth ? 'roadmap' : mapStyle;

  useEffect(() => {
    if (!map) return;
    map.setOptions({
      isFractionalZoomEnabled: true,
      minZoom: 9.5,
      maxZoom: 19,
    });

    const syncRenderingType = () => {
      const vec =
        typeof map.getRenderingType === 'function' &&
        map.getRenderingType() === google.maps.RenderingType.VECTOR;
      setIsVectorActive(vec);
      onRotatableChange?.(vec);
    };

    syncRenderingType();
    const listener = map.addListener('renderingtype_changed', syncRenderingType);
    return () => listener.remove();
  }, [map, onRotatableChange]);

  useEffect(() => {
    if (!map) return;
    if (lastStyleRef.current !== effectiveStyle) {
      lastStyleRef.current = effectiveStyle;
      map.setMapTypeId(effectiveStyle);
    }
  }, [map, effectiveStyle]);

  // Atomic camera sync (center + fractional zoom, plus 360° heading + tilt when Vector is active)
  useEffect(() => {
    if (!map) return;
    const cameraOptions: google.maps.CameraOptions = isVectorActive
      ? {
          center,
          zoom,
          heading: normHeading,
          tilt: Math.max(0, Math.min(60, tilt)),
        }
      : {
          center,
          zoom,
        };
    if (typeof map.moveCamera === 'function') {
      map.moveCamera(cameraOptions);
    } else {
      map.setCenter(center);
      map.setZoom(zoom);
    }
  }, [map, center, zoom, normHeading, tilt, isVectorActive]);

  useEffect(() => {
    if (!map) return;
    // Soften non-rotatable Raster backdrop when 3D diorama rotates off-North so bearings never visually conflict
    const effectiveOpacity =
      !isVectorActive && isTurnedOffNorth ? Math.min(mapBaseOpacity, 0.04) : mapBaseOpacity;
    const fillOpacity = Math.max(0, Math.min(1, 1 - effectiveOpacity));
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
  }, [map, mapBaseOpacity, isVectorActive, isTurnedOffNorth]);

  useEffect(() => {
    if (!map) return;
    if (graticuleRef.current.length === 0) {
      for (const lat of GRATICULE_LATS) {
        graticuleRef.current.push(
          new google.maps.Polyline({
            path: [
              { lat, lng: 16.12 },
              { lat, lng: 16.6 },
            ],
            strokeColor: '#c9b48a',
            strokeOpacity: 0.14,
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
              { lat: 48.06, lng },
              { lat: 48.38, lng },
            ],
            strokeColor: '#c9b48a',
            strokeOpacity: 0.14,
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

/**
 * Quiet, dimmed Google Maps backdrop rendered directly beneath the transparent 3D diorama.
 * Syncs WGS84 center, fractional zoom, 360° compass heading, and oblique tilt atomically.
 */
export function DioramaBackdropMap({
  center,
  zoom,
  heading = 0,
  tilt = 0,
  mapStyle,
  mapBaseOpacity,
  onRotatableChange,
}: DioramaBackdropMapProps) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
  const vectorCapable = useMemo(() => hasHardwareWebGL(), []);

  if (!apiKey) {
    return <div className="h-full w-full bg-[#10161d]" />;
  }

  return (
    <div className="h-full w-full bg-[#10161d]" aria-hidden="true">
      <APIProvider
        apiKey={apiKey}
        libraries={['marker']}
        language="en"
        region="AT"
      >
        <GoogleMap
          mapId="DEMO_MAP_ID"
          renderingType={vectorCapable ? RenderingType.VECTOR : undefined}
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          defaultCenter={center}
          defaultZoom={zoom}
          defaultHeading={heading}
          defaultTilt={vectorCapable ? Math.min(60, tilt) : 0}
          mapTypeId={mapStyle}
          isFractionalZoomEnabled={true}
          minZoom={9.5}
          maxZoom={19}
          gestureHandling="none"
          disableDefaultUI={true}
          clickableIcons={false}
          className="h-full w-full"
        >
          <BackdropController
            center={center}
            zoom={zoom}
            heading={heading}
            tilt={tilt}
            mapStyle={mapStyle}
            mapBaseOpacity={mapBaseOpacity}
            vectorCapable={vectorCapable}
            onRotatableChange={onRotatableChange}
          />
        </GoogleMap>
      </APIProvider>
    </div>
  );
}
