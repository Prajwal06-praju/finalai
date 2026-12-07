'use client';

import { useEffect, useRef } from 'react';
import 'leaflet/dist/leaflet.css';

export default function MapView({
  from,
  to,
  routeGeometry = [],
  places = [],
  stays = [],
  restaurants = [],
}) {
  const containerRef = useRef(null);
  const mapInstanceRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current || !from || !to) return;

    let isMounted = true;

    (async () => {
      const L = (await import('leaflet')).default;
      if (!isMounted || !containerRef.current) return;

      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }

      const map = L.map(containerRef.current, {
        scrollWheelZoom: false,
      });
      mapInstanceRef.current = map;

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 18,
      }).addTo(map);

      const boundsPoints = [
        [from.lat, from.lng],
        [to.lat, to.lng],
      ];

      // Route polyline
      if (Array.isArray(routeGeometry) && routeGeometry.length > 1) {
        L.polyline(routeGeometry, {
          color: '#2563eb',
          weight: 4,
          opacity: 0.85,
        }).addTo(map);
      }

      // Start marker (emerald green)
      L.circleMarker([from.lat, from.lng], {
        radius: 9,
        fillColor: '#10b981',
        color: '#ffffff',
        weight: 2.5,
        fillOpacity: 1,
      })
        .bindPopup(`<strong>Start:</strong> ${from.name}`)
        .addTo(map);

      // Destination marker (red)
      L.circleMarker([to.lat, to.lng], {
        radius: 9,
        fillColor: '#ef4444',
        color: '#ffffff',
        weight: 2.5,
        fillOpacity: 1,
      })
        .bindPopup(`<strong>Destination:</strong> ${to.name}`)
        .addTo(map);

      // Attractions (blue)
      places.slice(0, 15).forEach((p) => {
        if (typeof p.lat === 'number' && typeof p.lng === 'number') {
          L.circleMarker([p.lat, p.lng], {
            radius: 6,
            fillColor: '#2563eb',
            color: '#ffffff',
            weight: 1.5,
            fillOpacity: 0.9,
          })
            .bindPopup(`<strong>Attraction:</strong> ${p.name}<br/>${p.category}`)
            .addTo(map);
        }
      });

      // Stays (purple)
      stays.slice(0, 10).forEach((s) => {
        if (typeof s.lat === 'number' && typeof s.lng === 'number') {
          L.circleMarker([s.lat, s.lng], {
            radius: 5,
            fillColor: '#7c3aed',
            color: '#ffffff',
            weight: 1.5,
            fillOpacity: 0.85,
          })
            .bindPopup(`<strong>Stay (${s.band}):</strong> ${s.name}`)
            .addTo(map);
        }
      });

      // Restaurants (amber)
      restaurants.slice(0, 10).forEach((r) => {
        if (typeof r.lat === 'number' && typeof r.lng === 'number') {
          L.circleMarker([r.lat, r.lng], {
            radius: 5,
            fillColor: '#d97706',
            color: '#ffffff',
            weight: 1.5,
            fillOpacity: 0.85,
          })
            .bindPopup(`<strong>Dining:</strong> ${r.name}`)
            .addTo(map);
        }
      });

      map.fitBounds(boundsPoints, { padding: [36, 36] });
    })();

    return () => {
      isMounted = false;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [from, to, routeGeometry, places, stays, restaurants]);

  return (
    <div
      ref={containerRef}
      className="h-[360px] w-full rounded-2xl border border-slate-200 bg-slate-100 sm:h-[440px]"
      aria-label="Interactive trip route map"
    />
  );
}
