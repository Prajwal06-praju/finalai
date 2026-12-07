import { Bus, Train, ExternalLink, Navigation } from 'lucide-react';

export default function TransportSection({ transport, fromName, destName, startDate, endDate }) {
  if (!transport) return null;

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-blue-200 bg-brand-50 px-4 py-3 text-xs text-navy-900">
        <strong>Note on Fares:</strong> Bus and train fares are estimated from the {transport.distanceKm} km route distance. Live seat availability and exact ticket prices must be checked on official portals (IRCTC, KSRTC, RedBus).
      </div>

      {/* Outward & Return Intercity Options */}
      <div>
        <h3 className="font-heading text-lg font-bold text-navy-950">
          Bus &amp; Train Options (Outward: {startDate} &amp; Return: {endDate})
        </h3>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          {transport.intercity.map((opt) => (
            <div
              key={opt.id}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  {opt.mode === 'Train' ? (
                    <Train className="h-5 w-5 text-brand-600" />
                  ) : (
                    <Bus className="h-5 w-5 text-brand-600" />
                  )}
                  <div>
                    <h4 className="font-heading text-sm font-bold text-navy-950">
                      {opt.name}
                    </h4>
                    <p className="text-xs text-slate-500">
                      {fromName.split(',')[0]} &harr; {destName.split(',')[0]} &bull; Est. {opt.estimatedTime} each way
                    </p>
                  </div>
                </div>
                <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-slate-600">
                  Estimate
                </span>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-3 text-xs">
                <div>
                  <span className="text-slate-500">One-Way Fare</span>
                  <p className="font-bold text-navy-950">
                    ₹{opt.oneWayMinFare} – ₹{opt.oneWayMaxFare}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">Round-Trip Avg</span>
                  <p className="font-bold text-brand-700">
                    ₹{opt.roundTripAvgFare} / person
                  </p>
                </div>
              </div>

              <div className="mt-3 flex justify-end">
                <a
                  href={opt.bookingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-navy-800"
                >
                  <span>{opt.bookingLabel}</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Local Transport Rates */}
      <div>
        <h3 className="font-heading text-lg font-bold text-navy-950">
          Local Transport at Destination
        </h3>
        <div className="mt-3 grid gap-4 sm:grid-cols-3">
          {transport.localRides.map((ride) => (
            <div
              key={ride.id}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className="flex items-center gap-2">
                <Navigation className="h-4 w-4 text-brand-600" />
                <h4 className="font-heading text-sm font-bold text-navy-950">
                  {ride.name}
                </h4>
              </div>
              <p className="mt-2 text-xs text-slate-600">
                Typical rate: <strong>₹{ride.minRatePerKm} – ₹{ride.maxRatePerKm} / km</strong>
              </p>
              <p className="mt-1 text-xs font-semibold text-navy-900">
                5 km ride: {ride.sample5KmText}
              </p>
              <a
                href={ride.bookingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:underline"
              >
                <span>Open {ride.bookingLabel}</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
