import { Bike, Car, ExternalLink, MapPin } from 'lucide-react';

export default function RentalsSection({ transport, rentalShops = [], isDemo }) {
  const rentals = transport?.rentals || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-heading text-lg font-bold text-navy-950">
          Scooter, Bike &amp; Car Rental Estimates
        </h3>
        {isDemo && (
          <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
            Sample Shops (Demo Mode)
          </span>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {rentals.map((r) => (
          <div key={r.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {r.id === 'car' ? (
                  <Car className="h-5 w-5 text-brand-600" />
                ) : (
                  <Bike className="h-5 w-5 text-brand-600" />
                )}
                <h4 className="font-heading text-sm font-bold text-navy-950">{r.name}</h4>
              </div>
              <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-slate-600">
                Estimate
              </span>
            </div>
            <p className="mt-3 text-base font-bold text-navy-950">
              ₹{r.dailyRateMin} – ₹{r.dailyRateMax}{' '}
              <span className="text-xs font-normal text-slate-500">/ day</span>
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Seats: {r.seats} &bull; Approx. mileage: {r.mileageKmPerL} km/l
            </p>
            <a
              href={r.bookingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:underline"
            >
              <span>Check on {r.bookingLabel}</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        ))}
      </div>

      <div>
        <h4 className="font-heading text-base font-bold text-navy-950">
          Nearby Rental Shops (within 15 km)
        </h4>
        {rentalShops.length === 0 ? (
          <p className="mt-2 text-sm text-slate-600">
            No mapped rental shops found in OpenStreetMap for this destination. Use the official links above to check availability.
          </p>
        ) : (
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {rentalShops.map((shop) => (
              <div
                key={shop.id}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-3.5"
              >
                <div>
                  <p className="text-sm font-bold text-navy-950">{shop.name}</p>
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                    <MapPin className="h-3.5 w-3.5" />
                    <span>{shop.address}</span>
                  </p>
                </div>
                {shop.mapUrl && (
                  <a
                    href={shop.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:underline"
                  >
                    <span>Map</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
