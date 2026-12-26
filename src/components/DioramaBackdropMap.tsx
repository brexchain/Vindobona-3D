/// <reference types="google.maps" />
import { useEffect, useRef } from 'react';
import {
  APIProvider,
  Map as GoogleMap,
  useMap,
} from '@vis.gl/react-google-maps';
import { LatLngLiteral } from '../utils/geoMath';

export type BackdropMapStyle = 'terrain' | 'hybrid' | 'roadmap';

interface DioramaBackdropMapProps {
  center: LatLngLiteral;
  zoom: number;
  heading?: number;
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

const GRATICULE_LATS = [48.16, 48.18, 48.2, 48.22, 48.24, 48.26, 48.28];
const GRATICULE_LNGS = [16.26, 16.3, 16.34, 16.38, 16.42, 16.46];

function BackdropController({
  center,
  zoom,
  heading = 0,
  mapStyle,
  mapBaseOpacity,
  onRotatableChange,
}: DioramaBackdropMapProps) {
  const map = useMap();
  const veilRef = useRef<google.maps.Polygon | null>(null);
  const graticuleRef = useRef<google.maps.Polyline[]>([]);

  useEffect(() => {
    if (!map) return;
    map.setMapTypeId(mapStyle);
    onRotatableChange?.(false);
  }, [map, mapStyle, onRotatableChange]);

  useEffect(() => {
    if (!map) return;
    map.panTo(center);
    if (Math.abs((map.getZoom() ?? zoom) - zoom) >= 0.08) {
      map.setZoom(zoom);
    }
  }, [map, center, zoom]);

  useEffect(() => {
    if (!map) return;
    const normHeading = ((heading % 360) + 360) % 360;
    if (typeof map.setHeading === 'function') {
      map.setHeading(normHeading);
    }
  }, [map, heading]);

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
              { lat: 48.12, lng },
              { lat: 48.32, lng },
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
 * Quiet, dimmed Google Maps terrain backdrop rendered directly beneath the
 * transparent 3D diorama canvas for real-world orientation and navigation.
 */
export function DioramaBackdropMap({
  center,
  zoom,
  heading = 0,
  mapStyle,
  mapBaseOpacity,
  onRotatableChange,
}: DioramaBackdropMapProps) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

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
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          defaultCenter={center}
          defaultZoom={zoom}
          defaultHeading={heading}
          mapTypeId={mapStyle}
          gestureHandling="none"
          disableDefaultUI={true}
          clickableIcons={false}
          className="h-full w-full"
        >
          <BackdropController
            center={center}
            zoom={zoom}
            heading={heading}
            mapStyle={mapStyle}
            mapBaseOpacity={mapBaseOpacity}
            onRotatableChange={onRotatableChange}
          />
        </GoogleMap>
      </APIProvider>
    </div>
  );
}
