import demoCities from '@/data/demoCities.json';
import { getCached, setCached, SIX_HOURS_MS } from './cache';

const ORS_BASE = 'https://api.openrouteservice.org';
const NOMINATIM_BASE = 'https://nominatim.openstreetmap.org/search';
const OSRM_BASE = 'https://router.project-osrm.org/route/v1/driving';

function haversineKm(lat1, lng1, lat2, lng2) {
  const toRad = (d) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export async function geocodeIndia(query) {
  const q = (query || '').trim();
  if (q.length < 2) return { suggestions: [], isDemo: false };

  const cacheKey = `geocode:${q.toLowerCase()}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  const apiKey = process.env.OPENROUTESERVICE_API_KEY?.trim();

  // 1. Primary: OpenRouteService (when API key is configured)
  if (apiKey) {
    try {
      const url = new URL(`${ORS_BASE}/geocode/search`);
      url.searchParams.set('api_key', apiKey);
      url.searchParams.set('text', q);
      url.searchParams.set('boundary.country', 'IND');
      url.searchParams.set('size', '5');

      const res = await fetch(url.toString(), {
        headers: { Accept: 'application/json' },
      });

      if (res.ok) {
        const data = await res.json();
        const suggestions = (data.features || []).slice(0, 5).map((f) => ({
          name: f.properties?.label || f.properties?.name || q,
          shortName: f.properties?.name || q,
          lat: f.geometry?.coordinates?.[1],
          lng: f.geometry?.coordinates?.[0],
        }));

        if (suggestions.length > 0) {
          const out = { suggestions, isDemo: false, source: 'OpenRouteService' };
          setCached(cacheKey, out, SIX_HOURS_MS);
          return out;
        }
      }
    } catch {
      // Fall through to OpenStreetMap Nominatim
    }
  }

  // 2. Free Live Fallback for ALL of India: OpenStreetMap Nominatim (no key required)
  try {
    const nomUrl = new URL(NOMINATIM_BASE);
    nomUrl.searchParams.set('q', q);
    nomUrl.searchParams.set('countrycodes', 'in');
    nomUrl.searchParams.set('format', 'json');
    nomUrl.searchParams.set('addressdetails', '1');
    nomUrl.searchParams.set('limit', '5');

    const res = await fetch(nomUrl.toString(), {
      headers: {
        'User-Agent': 'TripWiseAI/1.1 (BCA Final Year Project)',
        Accept: 'application/json',
      },
    });

    if (res.ok) {
      const items = await res.json();
      if (Array.isArray(items) && items.length > 0) {
        const suggestions = items.slice(0, 5).map((item) => ({
          name: item.display_name,
          shortName: item.name || item.display_name.split(',')[0],
          lat: Number(item.lat),
          lng: Number(item.lon),
        }));
        const out = { suggestions, isDemo: false, source: 'OpenStreetMap Nominatim' };
        setCached(cacheKey, out, SIX_HOURS_MS);
        return out;
      }
    }
  } catch {
    // Fall through to local fallback if offline
  }

  // 3. Offline fallback
  const lower = q.toLowerCase();
  const matched = demoCities.cities
    .filter(
      (c) =>
        c.name.toLowerCase().includes(lower) ||
        c.shortName.toLowerCase().includes(lower)
    )
    .slice(0, 5);

  const out = { suggestions: matched, isDemo: true };
  setCached(cacheKey, out, SIX_HOURS_MS);
  return out;
}

export async function getDrivingRoute(from, to) {
  const cacheKey = `route:${from.lat.toFixed(4)},${from.lng.toFixed(4)}->${to.lat.toFixed(4)},${to.lng.toFixed(4)}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  const apiKey = process.env.OPENROUTESERVICE_API_KEY?.trim();

  // 1. Primary: OpenRouteService (when API key is configured)
  if (apiKey) {
    try {
      const res = await fetch(`${ORS_BASE}/v2/directions/driving-car/geojson`, {
        method: 'POST',
        headers: {
          Authorization: apiKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          coordinates: [
            [from.lng, from.lat],
            [to.lng, to.lat],
          ],
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const feature = data.features?.[0];
        const summary = feature?.properties?.summary;
        const coords = feature?.geometry?.coordinates || [];

        if (summary && coords.length > 0) {
          const distanceKm = Math.round((summary.distance / 1000) * 10) / 10;
          const durationMinutes = Math.round(summary.duration / 60);
          const geometry = coords.map(([lng, lat]) => [lat, lng]);

          const out = {
            distanceKm,
            roundTripKm: Math.round(distanceKm * 2 * 10) / 10,
            durationMinutes,
            geometry,
            isDemo: false,
            source: 'OpenRouteService (Live)',
          };
          setCached(cacheKey, out, SIX_HOURS_MS);
          return out;
        }
      }
    } catch {
      // Fall through to OSRM
    }
  }

  // 2. Free Live Fallback for ALL of India: OSRM Public Driving Router (no key required)
  try {
    const osrmUrl = `${OSRM_BASE}/${from.lng},${from.lat};${to.lng},${to.lat}?overview=full&geometries=geojson`;
    const res = await fetch(osrmUrl, {
      headers: { 'User-Agent': 'TripWiseAI/1.1' },
    });

    if (res.ok) {
      const data = await res.json();
      const route = data.routes?.[0];
      const coords = route?.geometry?.coordinates || [];
      if (route && coords.length > 0) {
        const distanceKm = Math.round((route.distance / 1000) * 10) / 10;
        const durationMinutes = Math.round(route.duration / 60);
        const geometry = coords.map(([lng, lat]) => [lat, lng]);

        const out = {
          distanceKm,
          roundTripKm: Math.round(distanceKm * 2 * 10) / 10,
          durationMinutes,
          geometry,
          isDemo: false,
          source: 'OpenStreetMap OSRM (Live)',
        };
        setCached(cacheKey, out, SIX_HOURS_MS);
        return out;
      }
    }
  } catch {
    // Fall through to Haversine estimate if offline
  }

  // 3. Offline fallback
  const straightKm = haversineKm(from.lat, from.lng, to.lat, to.lng);
  const estRoadKm = Math.max(5, Math.round(straightKm * 1.28 * 10) / 10);
  const estMinutes = Math.max(15, Math.round((estRoadKm / 48) * 60));

  const geometry = [];
  const steps = 12;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const curve = Math.sin(t * Math.PI) * 0.03;
    geometry.push([
      from.lat + (to.lat - from.lat) * t + curve,
      from.lng + (to.lng - from.lng) * t - curve,
    ]);
  }

  const out = {
    distanceKm: estRoadKm,
    roundTripKm: Math.round(estRoadKm * 2 * 10) / 10,
    durationMinutes: estMinutes,
    geometry,
    isDemo: true,
    source: 'Estimated Road Distance (Offline Fallback)',
  };
  setCached(cacheKey, out, SIX_HOURS_MS);
  return out;
}
