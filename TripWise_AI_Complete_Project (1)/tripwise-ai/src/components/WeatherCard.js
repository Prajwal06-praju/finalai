import { Sun, Cloud, CloudRain, CloudSun, Wind, Droplets, Thermometer } from 'lucide-react';

function WeatherIcon({ icon, className = 'h-6 w-6' }) {
  if (icon === 'sun') return <Sun className={`${className} text-amber-500`} />;
  if (icon === 'rain' || icon === 'storm') return <CloudRain className={`${className} text-brand-600`} />;
  if (icon === 'cloud') return <Cloud className={`${className} text-slate-500`} />;
  return <CloudSun className={`${className} text-amber-500`} />;
}

export default function WeatherCard({ weather, loading, error }) {
  if (loading) {
    return <div className="h-44 animate-pulse rounded-2xl bg-slate-200" />;
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
        Weather forecast unavailable: {error}
      </div>
    );
  }

  if (!weather) return null;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="font-heading text-lg font-bold text-navy-950">
            Destination Weather &amp; Forecast
          </h3>
          <p className="text-xs text-slate-500">
            {weather.withinWindow
              ? `Showing Open-Meteo forecast for your selected trip dates.`
              : `Trip dates are beyond the 16-day forecast window (available through ${weather.maxForecastDate}). Showing next 7 days as a guide.`}
          </p>
        </div>
        {weather.current && (
          <div className="flex items-center gap-3 rounded-xl bg-brand-50 px-4 py-2">
            <WeatherIcon icon={weather.current.icon} className="h-7 w-7" />
            <div>
              <p className="font-heading text-lg font-bold text-navy-950">
                {weather.current.temperature}&deg;C
              </p>
              <p className="text-xs text-slate-600">{weather.current.label}</p>
            </div>
            <div className="ml-2 border-l border-blue-200 pl-3 text-[11px] text-slate-600 space-y-0.5">
              <p className="flex items-center gap-1">
                <Thermometer className="h-3 w-3" /> Feels {weather.current.feelsLike}&deg;C
              </p>
              <p className="flex items-center gap-1">
                <Droplets className="h-3 w-3" /> {weather.current.humidity}% RH
              </p>
              <p className="flex items-center gap-1">
                <Wind className="h-3 w-3" /> {weather.current.windSpeed} km/h
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Daily Forecast Cards */}
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
        {weather.forecast.map((day) => (
          <div
            key={day.date}
            className="flex flex-col items-center rounded-xl border border-slate-100 bg-slate-50 p-3 text-center"
          >
            <p className="text-xs font-semibold text-navy-900">{day.date}</p>
            <div className="my-2">
              <WeatherIcon icon={day.icon} className="h-6 w-6" />
            </div>
            <p className="text-xs font-bold text-navy-950">
              {day.maxTemp}&deg; / {day.minTemp}&deg;C
            </p>
            <p className="mt-0.5 text-[11px] text-brand-700">Rain {day.rainChance}%</p>
          </div>
        ))}
      </div>

      {/* Weather Packing Tips */}
      {weather.tips && weather.tips.length > 0 && (
        <div className="mt-4 rounded-xl bg-navy-900 p-3.5 text-xs text-blue-100">
          <strong className="text-white">Weather Packing Tips:</strong>{' '}
          {weather.tips.join(' ')}
        </div>
      )}
    </div>
  );
}
