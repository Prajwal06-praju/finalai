import { ExternalLink } from 'lucide-react';

export default function MapLinks({ from, to }) {
  const legend = [
    { label: 'Starting Point', color: 'bg-emerald-500' },
    { label: 'Destination', color: 'bg-red-500' },
    { label: 'Attractions', color: 'bg-brand-600' },
    { label: 'Stays', color: 'bg-violet-600' },
    { label: 'Restaurants', color: 'bg-amber-600' },
  ];

  const osmDirectionsUrl =
    from && to
      ? `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${from.lat}%2C${from.lng}%3B${to.lat}%2C${to.lng}`
      : null;

  return (
    <div className="mt-4 flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-4">
        {legend.map((item) => (
          <div key={item.label} className="flex items-center gap-1.5 text-xs font-medium text-slate-700">
            <span className={`h-3 w-3 rounded-full ${item.color}`} />
            <span>{item.label}</span>
          </div>
        ))}
      </div>
      {osmDirectionsUrl && (
        <a
          href={osmDirectionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700 hover:underline"
        >
          <span>Open Route on OpenStreetMap</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      )}
    </div>
  );
}
