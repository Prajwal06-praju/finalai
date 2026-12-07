import priceEstimates from '@/data/priceEstimates.json';
import { getCached, setCached, SIX_HOURS_MS } from './cache';

const GEOAPIFY_BASE = 'https://api.geoapify.com/v2/places';
const OVERPASS_BASE = 'https://overpass-api.de/api/interpreter';

function inferAttractionTag(name = '', categories = []) {
  const text = `${name} ${categories.join(' ')}`.toLowerCase();
  if (/(temple|church|mosque|shrine|cathedral|basilica|monastery|pilgrimage|place_of_worship)/.test(text)) {
    return 'Temples';
  }
  if (/(fort|palace|museum|heritage|monument|ruins|historic|castle|archaeological)/.test(text)) {
    return 'Historical';
  }
  if (/(peak|trek|adventure|hill|climb|rafting|zip|safari|kayak|viewpoint|waterfall)/.test(text)) {
    return 'Adventure';
  }
  return 'Nature';
}

function inferStayBand(name = '', categories = [], rawProps = {}) {
  const text = `${name} ${categories.join(' ')}`.toLowerCase();
  const stars = Number(rawProps?.accommodation?.stars || rawProps?.stars || 0);
  if (stars >= 4 || /(resort|luxury|palace|taj|oberoi|marriott|radisson|hyatt|club)/.test(text)) {
    return 'Luxury';
  }
  if (/(hostel|dorm|backpacker|pg|dharamshala|lodge|budget|inn|homestay|guest_house)/.test(text) || stars === 1 || stars === 2) {
    return 'Budget';
  }
  return 'Standard';
}

function makeOsmSearchUrl(name, lat, lng) {
  if (lat && lng) {
    return `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=16/${lat}/${lng}`;
  }
  return `https://www.google.com/search?q=${encodeURIComponent(name)}`;
}

async function queryGeoapify({ categories, lat, lng, radiusMeters, limit }) {
  const apiKey = process.env.GEOAPIFY_API_KEY?.trim();
  if (!apiKey) return null;

  const url = new URL(GEOAPIFY_BASE);
  url.searchParams.set('categories', categories);
  url.searchParams.set('filter', `circle:${lng},${lat},${radiusMeters}`);
  url.searchParams.set('bias', `proximity:${lng},${lat}`);
  url.searchParams.set('limit', String(limit));
  url.searchParams.set('apiKey', apiKey);

  const res = await fetch(url.toString(), {
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) return null;
  const data = await res.json();
  return data.features || [];
}

async function queryOverpass(ql) {
  const endpoints = [
    OVERPASS_BASE,
    'https://overpass.kumi.systems/api/interpreter',
  ];
  for (const endpoint of endpoints) {
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Accept: 'application/json',
          'User-Agent': 'TripWiseAI/1.1',
        },
        body: `data=${encodeURIComponent(ql)}`,
      });
      if (!res.ok) continue;
      const data = await res.json();
      if (Array.isArray(data.elements)) return data.elements;
    } catch {
      // Try next mirror
    }
  }
  return null;
}

export async function fetchAttractions({ lat, lng, destName }) {
  const cacheKey = `places:${lat.toFixed(3)},${lng.toFixed(3)}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  // 1. Primary: Geoapify (when key is set)
  const features = await queryGeoapify({
    categories: 'tourism.attraction,tourism.sights,natural,leisure.park,heritage',
    lat,
    lng,
    radiusMeters: 25000,
    limit: 30,
  });

  if (features && features.length > 0) {
    const items = features
      .filter((f) => f.properties?.name)
      .map((f, idx) => {
        const p = f.properties;
        const cats = p.categories || [];
        const hasWiki = Boolean(p.datasource?.raw?.wikipedia || p.datasource?.raw?.wikidata);
        return {
          id: p.place_id || `place-${idx}`,
          name: p.name,
          category: inferAttractionTag(p.name, cats),
          popular: hasWiki,
          lat: f.geometry?.coordinates?.[1],
          lng: f.geometry?.coordinates?.[0],
          address: p.formatted || p.address_line2 || destName,
          wikiTitle: p.datasource?.raw?.wikipedia?.replace(/^en:/, '') || p.name,
          website: p.website || p.datasource?.raw?.website || null,
          mapUrl: makeOsmSearchUrl(p.name, f.geometry?.coordinates?.[1], f.geometry?.coordinates?.[0]),
        };
      })
      .sort((a, b) => Number(b.popular) - Number(a.popular));

    const out = { items, isDemo: false, source: 'Geoapify Places (OpenStreetMap)' };
    setCached(cacheKey, out, SIX_HOURS_MS);
    return out;
  }

  // 2. Live OpenStreetMap Overpass fallback for ALL of India
  try {
    const ql = `[out:json][timeout:15];(
      node["tourism"~"attraction|viewpoint|museum|monument|waterfall"](around:25000,${lat},${lng});
      way["tourism"~"attraction|viewpoint|museum|monument"](around:25000,${lat},${lng});
      node["historic"](around:25000,${lat},${lng});
      node["natural"~"peak|waterfall|beach"](around:25000,${lat},${lng});
    );out center 30;`;
    const elements = await queryOverpass(ql);
    if (elements && elements.length > 0) {
      const seen = new Set();
      const items = [];
      for (const el of elements) {
        const tags = el.tags || {};
        const name = tags.name || tags['name:en'];
        if (!name || seen.has(name.toLowerCase())) continue;
        seen.add(name.toLowerCase());
        const elLat = el.lat ?? el.center?.lat;
        const elLng = el.lon ?? el.center?.lon;
        const hasWiki = Boolean(tags.wikipedia || tags.wikidata);
        items.push({
          id: `osm-place-${el.id}`,
          name,
          category: inferAttractionTag(name, [tags.tourism, tags.historic, tags.natural].filter(Boolean)),
          popular: hasWiki,
          lat: elLat,
          lng: elLng,
          address: tags['addr:full'] || tags['addr:street'] || destName,
          wikiTitle: tags.wikipedia?.replace(/^en:/, '') || name,
          website: tags.website || null,
          mapUrl: makeOsmSearchUrl(name, elLat, elLng),
        });
      }
      items.sort((a, b) => Number(b.popular) - Number(a.popular));
      if (items.length > 0) {
        const out = { items: items.slice(0, 30), isDemo: false, source: 'OpenStreetMap Overpass (Live)' };
        setCached(cacheKey, out, SIX_HOURS_MS);
        return out;
      }
    }
  } catch {
    // Fall through if Overpass times out
  }

  const out = { items: [], isDemo: true, source: 'No mapped attractions found nearby' };
  setCached(cacheKey, out, SIX_HOURS_MS);
  return out;
}

export async function fetchStays({ lat, lng, destName }) {
  const cacheKey = `stays:${lat.toFixed(3)},${lng.toFixed(3)}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  const features = await queryGeoapify({
    categories: 'accommodation.hotel,accommodation.guest_house,accommodation.hostel,accommodation.motel',
    lat,
    lng,
    radiusMeters: 10000,
    limit: 20,
  });

  if (features && features.length > 0) {
    const items = features
      .filter((f) => f.properties?.name)
      .map((f, idx) => {
        const p = f.properties;
        const band = inferStayBand(p.name, p.categories || [], p.datasource?.raw);
        const bandData = priceEstimates.stayBands[band];
        return {
          id: p.place_id || `stay-${idx}`,
          name: p.name,
          band,
          priceBandText: `₹${bandData.min.toLocaleString('en-IN')} – ₹${bandData.max.toLocaleString('en-IN')} / night`,
          estPrice: bandData.default,
          lat: f.geometry?.coordinates?.[1],
          lng: f.geometry?.coordinates?.[0],
          address: p.formatted || destName,
          website: p.website || p.datasource?.raw?.website || null,
          searchUrl: `https://www.google.com/search?q=${encodeURIComponent(`${p.name} ${destName.split(',')[0]} hotel booking`)}`,
        };
      });

    const out = { items, isDemo: false, source: 'Geoapify Places (OpenStreetMap)' };
    setCached(cacheKey, out, SIX_HOURS_MS);
    return out;
  }

  // Live OpenStreetMap Overpass fallback
  try {
    const ql = `[out:json][timeout:15];(
      node["tourism"~"hotel|guest_house|hostel|resort|motel"](around:10000,${lat},${lng});
      way["tourism"~"hotel|guest_house|hostel|resort|motel"](around:10000,${lat},${lng});
    );out center 20;`;
    const elements = await queryOverpass(ql);
    if (elements && elements.length > 0) {
      const seen = new Set();
      const items = [];
      for (const el of elements) {
        const tags = el.tags || {};
        const name = tags.name || tags['name:en'];
        if (!name || seen.has(name.toLowerCase())) continue;
        seen.add(name.toLowerCase());
        const elLat = el.lat ?? el.center?.lat;
        const elLng = el.lon ?? el.center?.lon;
        const band = inferStayBand(name, [tags.tourism].filter(Boolean), tags);
        const bandData = priceEstimates.stayBands[band];
        items.push({
          id: `osm-stay-${el.id}`,
          name,
          band,
          priceBandText: `₹${bandData.min.toLocaleString('en-IN')} – ₹${bandData.max.toLocaleString('en-IN')} / night`,
          estPrice: bandData.default,
          lat: elLat,
          lng: elLng,
          address: tags['addr:full'] || tags['addr:street'] || destName,
          website: tags.website || null,
          searchUrl: `https://www.google.com/search?q=${encodeURIComponent(`${name} ${destName.split(',')[0]} hotel booking`)}`,
        });
      }
      if (items.length > 0) {
        const out = { items: items.slice(0, 20), isDemo: false, source: 'OpenStreetMap Overpass (Live)' };
        setCached(cacheKey, out, SIX_HOURS_MS);
        return out;
      }
    }
  } catch {
    // Fall through
  }

  const out = { items: [], isDemo: true, source: 'No mapped stays found nearby' };
  setCached(cacheKey, out, SIX_HOURS_MS);
  return out;
}

export async function fetchFood({ lat, lng, destName }) {
  const cacheKey = `food:${lat.toFixed(3)},${lng.toFixed(3)}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  const features = await queryGeoapify({
    categories: 'catering.restaurant,catering.cafe',
    lat,
    lng,
    radiusMeters: 10000,
    limit: 20,
  });

  if (features && features.length > 0) {
    const items = features
      .filter((f) => f.properties?.name)
      .map((f, idx) => {
        const p = f.properties;
        const cuisine =
          p.datasource?.raw?.cuisine?.replace(/;/g, ', ') ||
          (p.categories?.includes('catering.cafe') ? 'Cafe & Snacks' : 'Indian & Local');
        return {
          id: p.place_id || `food-${idx}`,
          name: p.name,
          cuisine,
          lat: f.geometry?.coordinates?.[1],
          lng: f.geometry?.coordinates?.[0],
          address: p.formatted || destName,
          website: p.website || p.datasource?.raw?.website || null,
          mapUrl: makeOsmSearchUrl(p.name, f.geometry?.coordinates?.[1], f.geometry?.coordinates?.[0]),
        };
      });

    const out = { items, isDemo: false, source: 'Geoapify Places (OpenStreetMap)' };
    setCached(cacheKey, out, SIX_HOURS_MS);
    return out;
  }

  // Live OpenStreetMap Overpass fallback
  try {
    const ql = `[out:json][timeout:15];(
      node["amenity"~"restaurant|cafe"](around:10000,${lat},${lng});
      way["amenity"~"restaurant|cafe"](around:10000,${lat},${lng});
    );out center 20;`;
    const elements = await queryOverpass(ql);
    if (elements && elements.length > 0) {
      const seen = new Set();
      const items = [];
      for (const el of elements) {
        const tags = el.tags || {};
        const name = tags.name || tags['name:en'];
        if (!name || seen.has(name.toLowerCase())) continue;
        seen.add(name.toLowerCase());
        const elLat = el.lat ?? el.center?.lat;
        const elLng = el.lon ?? el.center?.lon;
        items.push({
          id: `osm-food-${el.id}`,
          name,
          cuisine: tags.cuisine?.replace(/;/g, ', ') || (tags.amenity === 'cafe' ? 'Cafe & Snacks' : 'Indian & Local'),
          lat: elLat,
          lng: elLng,
          address: tags['addr:full'] || tags['addr:street'] || destName,
          website: tags.website || null,
          mapUrl: makeOsmSearchUrl(name, elLat, elLng),
        });
      }
      if (items.length > 0) {
        const out = { items: items.slice(0, 20), isDemo: false, source: 'OpenStreetMap Overpass (Live)' };
        setCached(cacheKey, out, SIX_HOURS_MS);
        return out;
      }
    }
  } catch {
    // Fall through
  }

  const out = { items: [], isDemo: true, source: 'No mapped restaurants found nearby' };
  setCached(cacheKey, out, SIX_HOURS_MS);
  return out;
}

export async function fetchRentals({ lat, lng, destName }) {
  const cacheKey = `rentals:${lat.toFixed(3)},${lng.toFixed(3)}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  const features = await queryGeoapify({
    categories: 'rental.car,rental.bicycle',
    lat,
    lng,
    radiusMeters: 15000,
    limit: 12,
  });

  if (features) {
    const items = features
      .filter((f) => f.properties?.name)
      .map((f, idx) => ({
        id: f.properties.place_id || `rental-${idx}`,
        name: f.properties.name,
        type: f.properties.categories?.includes('rental.bicycle') ? 'Two-Wheeler / Cycle' : 'Car Rental',
        address: f.properties.formatted || destName,
        mapUrl: makeOsmSearchUrl(f.properties.name, f.geometry?.coordinates?.[1], f.geometry?.coordinates?.[0]),
      }));

    const out = { items, isDemo: false, source: 'Geoapify Places (OpenStreetMap)' };
    setCached(cacheKey, out, SIX_HOURS_MS);
    return out;
  }

  try {
    const ql = `[out:json][timeout:12];node["amenity"~"car_rental|bicycle_rental"](around:15000,${lat},${lng});out 12;`;
    const elements = await queryOverpass(ql);
    const items = (elements || [])
      .filter((el) => el.tags?.name)
      .map((el) => ({
        id: `osm-rental-${el.id}`,
        name: el.tags.name,
        type: el.tags.amenity === 'bicycle_rental' ? 'Two-Wheeler / Cycle' : 'Car Rental',
        address: el.tags['addr:street'] || destName,
        mapUrl: makeOsmSearchUrl(el.tags.name, el.lat, el.lon),
      }));

    const out = { items, isDemo: false, source: 'OpenStreetMap Overpass (Live)' };
    setCached(cacheKey, out, SIX_HOURS_MS);
    return out;
  } catch {
    return { items: [], isDemo: false, source: 'OpenStreetMap Overpass (Live)' };
  }
}
