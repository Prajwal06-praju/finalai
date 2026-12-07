import { ShieldCheck, Database, Globe, AlertCircle } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 space-y-8">
      <div>
        <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
          BCA Final Year Project (2026–2027)
        </span>
        <h1 className="mt-3 font-heading text-3xl font-extrabold text-navy-950">
          About TripWise AI
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          TripWise AI – AI-Powered Smart Travel Planning and Budget Optimization System is an India-first web application built with Next.js, React, Tailwind CSS, Leaflet, OpenStreetMap, Firebase, and the Google Gemini API.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 text-navy-950">
            <Globe className="h-5 w-5 text-brand-600" />
            <h2 className="font-heading text-base font-bold">Open Data &amp; APIs Used</h2>
          </div>
          <ul className="mt-3 space-y-1.5 text-xs text-slate-600 list-disc pl-4">
            <li><strong>Maps &amp; Tiles:</strong> Leaflet &amp; OpenStreetMap contributors</li>
            <li><strong>Place Search &amp; Driving Route:</strong> OpenRouteService (HeiGIT)</li>
            <li><strong>Attractions, Stays, Food, Rentals:</strong> Geoapify Places API</li>
            <li><strong>Weather &amp; 16-Day Forecast:</strong> Open-Meteo (free, no API key)</li>
            <li><strong>Photos &amp; Summaries:</strong> Wikipedia &amp; Wikimedia Commons</li>
            <li><strong>AI Itinerary &amp; Chat:</strong> Google Gemini API</li>
          </ul>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 text-navy-950">
            <AlertCircle className="h-5 w-5 text-amber-600" />
            <h2 className="font-heading text-base font-bold">Honest Limitations</h2>
          </div>
          <ul className="mt-3 space-y-1.5 text-xs text-slate-600 list-disc pl-4">
            <li>All hotel, bus, train, cab, and rental prices are estimates, not live fares.</li>
            <li>Live seat or room availability is not shown; official links are provided for booking.</li>
            <li>Place search and planning focus on destinations within India.</li>
            <li>Weather forecasts are available up to 16 days ahead.</li>
            <li>AI itineraries cover up to the first 7 days and use only real places found by the system.</li>
          </ul>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 text-navy-950">
            <Database className="h-5 w-5 text-brand-600" />
            <h2 className="font-heading text-base font-bold">Data Storage &amp; Security</h2>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-600">
            Trip planning requires no login. When you sign in with Google and save a trip, only the core trip parameters (locations, coordinates, dates, travellers, budget level, travel mode, distance) are stored in Cloud Firestore under <code className="rounded bg-slate-100 px-1">users/&#123;userId&#125;/trips/&#123;tripId&#125;</code>. Firestore security rules restrict read/write access strictly to the owner.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 text-navy-950">
            <ShieldCheck className="h-5 w-5 text-emerald-600" />
            <h2 className="font-heading text-base font-bold">Privacy &amp; AI Notice</h2>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-600">
            All secret API keys stay on the server inside environment variables. Messages sent in the AI Travel Assistant are forwarded to Google Gemini solely to answer travel planning questions. You can delete any saved trip at any time from My Trips.
          </p>
        </div>
      </div>
    </div>
  );
}
