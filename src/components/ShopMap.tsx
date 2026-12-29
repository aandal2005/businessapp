import { useState } from 'react';
import {
  AdvancedMarker,
  APIProvider,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
} from '@vis.gl/react-google-maps';
import { ExternalLink, MapPin } from 'lucide-react';
import type { ShopSettings } from '../types';

const MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

interface ShopMarkerProps {
  settings: ShopSettings;
}

function ShopLocationMarker({ settings }: ShopMarkerProps) {
  const [infoOpen, setInfoOpen] = useState(false);
  const [markerRef, marker] = useAdvancedMarkerRef();
  const position = { lat: settings.latitude, lng: settings.longitude };

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={position}
        title={settings.businessName}
        onClick={() => setInfoOpen(true)}
      >
        <Pin background="#1E3A8A" borderColor="#0F172A" glyphColor="#FFFFFF" />
      </AdvancedMarker>
      {infoOpen && marker && (
        <InfoWindow
          anchor={marker}
          maxWidth={260}
          onCloseClick={() => setInfoOpen(false)}
        >
          <div className="p-1 text-slate-900">
            <p className="font-semibold text-sm leading-snug mb-1">{settings.shortName}</p>
            <p className="text-xs text-slate-600 leading-relaxed mb-2">{settings.address}</p>
            <p className="text-xs text-slate-500">{settings.hours}</p>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

interface ShopMapProps {
  settings: ShopSettings;
  className?: string;
}

export function ShopMap({ settings, className = 'h-[380px]' }: ShopMapProps) {
  const hasValidCoords =
    Number.isFinite(settings.latitude) &&
    Number.isFinite(settings.longitude) &&
    settings.latitude >= -90 &&
    settings.latitude <= 90 &&
    settings.longitude >= -180 &&
    settings.longitude <= 180;

  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    settings.address && !settings.address.includes('Update exact shop address')
      ? settings.address
      : hasValidCoords
        ? `${settings.latitude},${settings.longitude}`
        : settings.address
  )}`;

  if (!MAPS_API_KEY || !hasValidCoords) {
    return (
      <div
        className={`w-full rounded-xl border border-slate-200 bg-slate-50 flex flex-col items-center justify-center p-8 text-center ${className}`}
      >
        <MapPin className="w-8 h-8 text-[#1E3A8A] mb-3" aria-hidden="true" />
        <p className="font-display text-lg font-semibold text-slate-900 mb-1">
          {settings.businessName}
        </p>
        <p className="text-sm text-slate-600 max-w-sm mb-5">{settings.address}</p>
        <a
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#1E3A8A] rounded-lg hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0"
        >
          Open in Google Maps
          <ExternalLink className="w-4 h-4" aria-hidden="true" />
        </a>
      </div>
    );
  }

  const center = { lat: settings.latitude, lng: settings.longitude };

  return (
    <div className="space-y-3">
      <div className={`w-full rounded-xl overflow-hidden border border-slate-200 bg-slate-100 ${className}`}>
        <APIProvider apiKey={MAPS_API_KEY} language="en" region="IN" libraries={['marker']}>
          <GoogleMap
            key={`${center.lat.toFixed(5)}-${center.lng.toFixed(5)}`}
            mapId="DEMO_MAP_ID"
            defaultCenter={center}
            defaultZoom={14}
            gestureHandling="cooperative"
            disableDefaultUI={false}
            streetViewControl={false}
            mapTypeControl={false}
            internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
            style={{ width: '100%', height: '100%' }}
          >
            <ShopLocationMarker settings={settings} />
          </GoogleMap>
        </APIProvider>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
        <span className="font-mono">
          {settings.latitude.toFixed(4)}° N, {settings.longitude.toFixed(4)}° E
        </span>
        <a
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 font-medium text-[#1E3A8A] hover:underline whitespace-nowrap shrink-0"
        >
          Get Directions on Google Maps
          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
