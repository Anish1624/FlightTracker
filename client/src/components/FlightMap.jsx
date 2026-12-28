import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { Compass, Gauge, Mountain, Radio } from 'lucide-react';
import { formatIstTime } from '../utils/formatTime.js';

export default function FlightMap({ flight, heightClass = 'h-72 sm:h-80' }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);

  const hasLive =
    flight?.live &&
    Number.isFinite(flight.live.lat) &&
    Number.isFinite(flight.live.lng);

  const hasDepCoords =
    Number.isFinite(flight?.departure?.lat) &&
    Number.isFinite(flight?.departure?.lng);

  const hasArrCoords =
    Number.isFinite(flight?.arrival?.lat) &&
    Number.isFinite(flight?.arrival?.lng);

  useEffect(() => {
    if (!containerRef.current) return;
    if (!hasLive && !hasDepCoords && !hasArrCoords) return;

    if (mapRef.current) {
      mapRef.current.remove();
      mapRef.current = null;
    }

    const initialCenter = hasLive
      ? [flight.live.lat, flight.live.lng]
      : hasDepCoords
      ? [flight.departure.lat, flight.departure.lng]
      : [flight.arrival.lat, flight.arrival.lng];

    const map = L.map(containerRef.current, {
      center: initialCenter,
      zoom: 6,
      zoomControl: true,
      scrollWheelZoom: false,
    });
    mapRef.current = map;

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map);

    const boundsPoints = [];

    if (hasDepCoords) {
      const depLatLng = [flight.departure.lat, flight.departure.lng];
      boundsPoints.push(depLatLng);
      L.circleMarker(depLatLng, {
        radius: 7,
        color: '#38BDF8',
        weight: 2,
        fillColor: '#080D1A',
        fillOpacity: 1,
      })
        .bindPopup(
          `<div style="font-size:12px"><strong>${flight.departure.iata}</strong> • ${flight.departure.city}<br/><span style="opacity:0.8">Origin Airport</span></div>`
        )
        .addTo(map);
    }

    if (hasArrCoords) {
      const arrLatLng = [flight.arrival.lat, flight.arrival.lng];
      boundsPoints.push(arrLatLng);
      L.circleMarker(arrLatLng, {
        radius: 7,
        color: '#22C55E',
        weight: 2,
        fillColor: '#080D1A',
        fillOpacity: 1,
      })
        .bindPopup(
          `<div style="font-size:12px"><strong>${flight.arrival.iata}</strong> • ${flight.arrival.city}<br/><span style="opacity:0.8">Destination Airport</span></div>`
        )
        .addTo(map);
    }

    if (hasDepCoords && hasArrCoords) {
      L.polyline(
        [
          [flight.departure.lat, flight.departure.lng],
          [flight.arrival.lat, flight.arrival.lng],
        ],
        {
          color: '#38BDF8',
          weight: 2,
          opacity: 0.45,
          dashArray: '6 8',
        }
      ).addTo(map);
    }

    if (hasLive) {
      const liveLatLng = [flight.live.lat, flight.live.lng];
      boundsPoints.push(liveLatLng);

      if (hasDepCoords) {
        L.polyline(
          [
            [flight.departure.lat, flight.departure.lng],
            liveLatLng,
          ],
          {
            color: '#38BDF8',
            weight: 3,
            opacity: 0.9,
          }
        ).addTo(map);
      }

      const heading = Number.isFinite(flight.live.dir) ? flight.live.dir : 0;
      const planeIcon = L.divIcon({
        className: 'custom-plane-marker',
        html: `<div style="transform: rotate(${heading}deg); width: 32px; height: 32px; display:flex; align-items:center; justify-content:center; filter: drop-shadow(0 0 8px rgba(56,189,248,0.85));">
          <svg viewBox="0 0 24 24" width="26" height="26" fill="#38BDF8" stroke="#080D1A" stroke-width="1.2">
            <path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/>
          </svg>
        </div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });

      L.marker(liveLatLng, { icon: planeIcon })
        .bindPopup(
          `<div style="font-size:12px">
            <strong>${flight.flightNumber}</strong> (${flight.airline?.name})<br/>
            Lat: ${flight.live.lat.toFixed(3)}, Lng: ${flight.live.lng.toFixed(3)}<br/>
            ${flight.live.alt !== null ? `Alt: ${flight.live.alt} m • ` : ''}
            ${flight.live.speed !== null ? `Speed: ${flight.live.speed} km/h` : ''}
          </div>`
        )
        .addTo(map);
    }

    if (boundsPoints.length >= 2) {
      map.fitBounds(boundsPoints, { padding: [36, 36], maxZoom: 8 });
    } else if (boundsPoints.length === 1) {
      map.setView(boundsPoints[0], 7);
    }

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [flight, hasLive, hasDepCoords, hasArrCoords]);

  if (!hasLive && !hasDepCoords && !hasArrCoords) {
    return (
      <div className="glass-subtle rounded-xl p-4 text-xs text-[#A7B3C8]">
        Live aircraft coordinates and airport coordinates are not available for this flight.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-700/70 bg-[#080D1A]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 bg-[#0D1628] px-4 py-2.5 text-xs">
        <div className="flex items-center gap-2 font-semibold text-[#F5F7FF]">
          <Radio
            className={`h-3.5 w-3.5 ${
              hasLive ? 'animate-pulse text-[#22C55E]' : 'text-[#A7B3C8]'
            }`}
          />
          <span>
            {hasLive
              ? 'Live ADS-B Aircraft Position'
              : 'Airport Route Map (Live ADS-B Coordinates Unavailable)'}
          </span>
        </div>

        {hasLive && flight.live.updatedUtc && (
          <span className="font-mono-code text-[11px] text-[#A7B3C8]">
            Telemetry: {formatIstTime(flight.live.updatedUtc)}
          </span>
        )}
      </div>

      <div ref={containerRef} className={`dark-map-tiles w-full ${heightClass}`} />

      {hasLive && (
        <div className="grid grid-cols-2 gap-2 border-t border-slate-800/80 bg-[#0D1628] p-3 sm:grid-cols-4">
          <div className="rounded-lg bg-[#111D32]/80 px-3 py-2">
            <div className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-[#A7B3C8]">
              <Compass className="h-3 w-3 text-[#38BDF8]" />
              <span>Coordinates</span>
            </div>
            <div className="mt-0.5 font-mono-code text-xs font-semibold text-[#F5F7FF]">
              {flight.live.lat.toFixed(2)}°, {flight.live.lng.toFixed(2)}°
            </div>
          </div>

          <div className="rounded-lg bg-[#111D32]/80 px-3 py-2">
            <div className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-[#A7B3C8]">
              <Mountain className="h-3 w-3 text-[#38BDF8]" />
              <span>Altitude</span>
            </div>
            <div className="mt-0.5 font-mono-code text-xs font-semibold text-[#F5F7FF]">
              {flight.live.alt !== null ? `${flight.live.alt.toLocaleString()} m` : 'Unavailable'}
            </div>
          </div>

          <div className="rounded-lg bg-[#111D32]/80 px-3 py-2">
            <div className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-[#A7B3C8]">
              <Gauge className="h-3 w-3 text-[#38BDF8]" />
              <span>Ground Speed</span>
            </div>
            <div className="mt-0.5 font-mono-code text-xs font-semibold text-[#F5F7FF]">
              {flight.live.speed !== null ? `${flight.live.speed} km/h` : 'Unavailable'}
            </div>
          </div>

          <div className="rounded-lg bg-[#111D32]/80 px-3 py-2">
            <div className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-[#A7B3C8]">
              <Compass className="h-3 w-3 text-[#38BDF8]" />
              <span>Heading</span>
            </div>
            <div className="mt-0.5 font-mono-code text-xs font-semibold text-[#F5F7FF]">
              {flight.live.dir !== null ? `${Math.round(flight.live.dir)}°` : 'Unavailable'}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
