import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="no-print border-t border-slate-200 bg-navy-950 text-blue-100/80">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-heading text-base font-bold text-white">
              TripWise AI – AI-Powered Smart Travel Planning and Budget Optimization System
            </p>
            <p className="mt-1 text-xs text-blue-200/75">
              Prices and fares shown are estimates. Verify live availability on official booking portals (IRCTC, KSRTC, RedBus).
            </p>
          </div>
          <div className="flex flex-wrap gap-4 text-xs font-medium text-blue-200">
            <Link href="/" className="hover:text-white">Planner</Link>
            <Link href="/trips" className="hover:text-white">My Trips</Link>
            <Link href="/about" className="hover:text-white">About &amp; Data Sources</Link>
          </div>
        </div>
        <div className="mt-5 border-t border-navy-800 pt-4 text-[11px] text-blue-200/65">
          Data &amp; Map Attributions: Map data &copy; OpenStreetMap contributors | Routing by OpenRouteService | Places by Geoapify | Weather by Open-Meteo | Photos &amp; Summaries by Wikipedia &amp; Wikimedia Commons | AI by Google Gemini.
        </div>
      </div>
    </footer>
  );
}
