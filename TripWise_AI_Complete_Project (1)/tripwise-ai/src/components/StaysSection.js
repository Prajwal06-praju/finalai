'use client';

import { useState } from 'react';
import { BedDouble, ExternalLink, MapPin } from 'lucide-react';

const BANDS = ['All', 'Budget', 'Standard', 'Luxury'];

export default function StaysSection({ stays = [], loading, error, isDemo }) {
  const [band, setBand] = useState('All');

  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((n) => (
          <div key={n} className="h-40 animate-pulse rounded-2xl bg-slate-200" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
        {error}
      </div>
    );
  }

  const filtered = stays.filter((s) => (band === 'All' ? true : s.band === band));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {BANDS.map((b) => (
            <button
              key={b}
              type="button"
              onClick={() => setBand(b)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                band === b
                  ? 'bg-navy-900 text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
              }`}
            >
              {b}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          {isDemo && (
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
              Sample Data (Demo Mode)
            </span>
          )}
          <span className="text-xs text-slate-500">
            Prices are estimates; check official portals for live room availability.
          </span>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-600">
          No stays found in the &ldquo;{band}&rdquo; category.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((stay) => (
            <div
              key={stay.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <BedDouble className="h-4 w-4 shrink-0 text-brand-600" />
                    <h3 className="font-heading text-base font-bold text-navy-950">
                      {stay.name}
                    </h3>
                  </div>
                  <span className="shrink-0 rounded-full bg-brand-50 px-2.5 py-0.5 text-[11px] font-semibold text-brand-700">
                    {stay.band}
                  </span>
                </div>

                <p className="mt-2 text-sm font-semibold text-navy-900">
                  {stay.priceBandText}{' '}
                  <span className="ml-1 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium uppercase text-slate-600">
                    Estimate
                  </span>
                </p>

                <p className="mt-2 flex items-start gap-1 text-xs text-slate-500">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                  <span>{stay.address}</span>
                </p>
              </div>

              <div className="mt-4 flex items-center gap-3 border-t border-slate-100 pt-3 text-xs font-semibold">
                {stay.website ? (
                  <a
                    href={stay.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-brand-700 hover:underline"
                  >
                    <span>Official Website</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                ) : (
                  <a
                    href={stay.searchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-brand-700 hover:underline"
                  >
                    <span>Check Rates &amp; Availability</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
