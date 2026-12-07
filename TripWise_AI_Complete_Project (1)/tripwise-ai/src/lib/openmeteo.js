import { getCached, setCached, THIRTY_MINUTES_MS } from './cache';

const WMO_LABELS = {
  0: { label: 'Clear Sky', icon: 'sun' },
  1: { label: 'Mainly Clear', icon: 'sun' },
  2: { label: 'Partly Cloudy', icon: 'cloud-sun' },
  3: { label: 'Overcast', icon: 'cloud' },
  45: { label: 'Foggy', icon: 'cloud' },
  48: { label: 'Depositing Rime Fog', icon: 'cloud' },
  51: { label: 'Light Drizzle', icon: 'rain' },
  53: { label: 'Moderate Drizzle', icon: 'rain' },
  55: { label: 'Dense Drizzle', icon: 'rain' },
  61: { label: 'Slight Rain', icon: 'rain' },
  63: { label: 'Moderate Rain', icon: 'rain' },
  65: { label: 'Heavy Rain', icon: 'rain' },
  71: { label: 'Slight Snow', icon: 'cloud' },
  80: { label: 'Rain Showers', icon: 'rain' },
  81: { label: 'Moderate Showers', icon: 'rain' },
  82: { label: 'Violent Showers', icon: 'rain' },
  95: { label: 'Thunderstorm', icon: 'storm' },
};

export function describeWeatherCode(code) {
  return WMO_LABELS[code] || { label: 'Variable Weather', icon: 'cloud-sun' };
}

export async function fetchWeatherForecast({ lat, lng, startDate, endDate }) {
  const cacheKey = `weather:${lat.toFixed(3)},${lng.toFixed(3)}:${startDate}:${endDate}`;
  const cached = getCached(cacheKey);
  if (cached) return { ...cached, cached: true };

  const url = new URL('https://api.open-meteo.com/v1/forecast');
  url.searchParams.set('latitude', String(lat));
  url.searchParams.set('longitude', String(lng));
  url.searchParams.set('current', 'temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m');
  url.searchParams.set('daily', 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max');
  url.searchParams.set('timezone', 'Asia/Kolkata');
  url.searchParams.set('forecast_days', '16');

  const res = await fetch(url.toString(), {
    headers: { 'User-Agent': 'TripWiseAI/1.1' },
    next: { revalidate: 1800 },
  });

  if (!res.ok) {
    throw new Error(`Open-Meteo returned HTTP ${res.status}`);
  }

  const data = await res.json();

  const current = data.current
    ? {
        temperature: Math.round(data.current.temperature_2m),
        feelsLike: Math.round(data.current.apparent_temperature),
        humidity: data.current.relative_humidity_2m,
        windSpeed: Math.round(data.current.wind_speed_10m),
        ...describeWeatherCode(data.current.weather_code),
      }
    : null;

  const dailyAll = [];
  if (data.daily && Array.isArray(data.daily.time)) {
    for (let i = 0; i < data.daily.time.length; i++) {
      const dateStr = data.daily.time[i];
      dailyAll.push({
        date: dateStr,
        maxTemp: Math.round(data.daily.temperature_2m_max[i]),
        minTemp: Math.round(data.daily.temperature_2m_min[i]),
        rainChance: data.daily.precipitation_probability_max?.[i] ?? 0,
        ...describeWeatherCode(data.daily.weather_code[i]),
      });
    }
  }

  // Filter to trip dates if within 16-day window
  let tripForecast = dailyAll;
  let withinWindow = true;
  if (startDate && endDate) {
    const matched = dailyAll.filter((d) => d.date >= startDate && d.date <= endDate);
    if (matched.length > 0) {
      tripForecast = matched;
    } else {
      withinWindow = false;
      tripForecast = dailyAll.slice(0, 7);
    }
  } else {
    tripForecast = dailyAll.slice(0, 7);
  }

  // Weather tips per Section 5.2.6 of report
  const tips = [];
  const hasHighRain = tripForecast.some((d) => d.rainChance >= 60);
  const hasHighHeat = tripForecast.some((d) => d.maxTemp >= 34);
  const hasCoolNight = tripForecast.some((d) => d.minTemp <= 15);

  if (hasHighRain) tips.push('Carry rain gear (umbrella or raincoat) — rain chance reaches 60% or higher.');
  if (hasHighHeat) tips.push('Carry drinking water, sunscreen, and a cap — daytime highs reach 34°C+.');
  if (hasCoolNight) tips.push('Pack a light jacket or sweater — nighttime temperatures drop to 15°C or below.');
  if (tips.length === 0) tips.push('Weather looks comfortable; pack breathable cottons and comfortable walking shoes.');

  const result = {
    current,
    forecast: tripForecast,
    withinWindow,
    maxForecastDate: dailyAll[dailyAll.length - 1]?.date || null,
    tips,
    source: 'Open-Meteo (Live)',
  };

  setCached(cacheKey, result, THIRTY_MINUTES_MS);
  return result;
}
