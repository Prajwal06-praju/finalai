'use client';

import { useState } from 'react';
import { MapPin, ExternalLink, Star, Sparkles } from 'lucide-react';

const FILTERS = ['All', 'Popular', 'Historical', 'Temples', 'Nature', 'Adventure'];

export default function PlacesSection({ places = [], wikiData = {}, loading, error, isDemo }) {
  const [filter, setFilter] = useState('All');

  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <div key={n} className="h-56 animate-pulse rounded-2xl bg-slate-200" />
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

  const filtered = places.filter((p) => {
    if (filter === 'All') return true;
    if (filter === 'Popular') return p.popular;
    return p.category === filter;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                filter === f
                  ? 'bg-navy-900 text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
        {isDemo && (
          <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
            Sample Data (Demo Mode)
          </span>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-600">
          No attractions matched the &ldquo;{filter}&rdquo; filter. Try selecting &ldquo;All&rdquo;.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((place) => {
            const wiki = wikiData[place.id] || wikiData[place.name];
            return (
              <div
                key={place.id}
                className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
              >
                <div>
                  {wiki?.image ? (
                    <img
                      src={wiki.image}
                      alt={place.name}
                      className="no-print h-40 w-full object-cover"
                    />
                  ) : (
                    <div className="no-print flex h-24 items-center justify-center bg-gradient-to-r from-navy-900 to-brand-700 px-4 text-center text-xs font-medium text-blue-100">
                      {place.category} Spot
                    </div>
                  )}

                  <div className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-heading text-base font-bold text-navy-950">
                        {place.name}
                      </h3>
                      <span className="shrink-0 rounded-md bg-brand-50 px-2 py-0.5 text-[11px] font-semibold text-brand-700">
                        {place.category}
                      </span>
                    </div>

                    <div className="mt-1.5 flex items-center gap-2">
                      {place.popular ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700">
                          <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                          Popular
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                          <Sparkles className="h-3 w-3" />
                          Local / Hidden Gem
                        </span>
                      )}
                    </div>

                    {wiki?.description && (
                      <p className="mt-2 text-xs leading-relaxed text-slate-600">
                        {wiki.description}
                      </p>
                    )}

                    <p className="mt-2 flex items-start gap-1 text-xs text-slate-500">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span>{place.address}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 border-t border-slate-100 px-4 py-2.5 text-xs font-semibold">
                  {place.mapUrl && (
                    <a
                      href={place.mapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-brand-700 hover:underline"
                    >
                      <span>View Map</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                  {(wiki?.pageUrl || place.website) && (
                    <a
                      href={place.website || wiki?.pageUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-navy-800 hover:underline"
                    >
                      <span>{place.website ? 'Official Site' : 'Wikipedia'}</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
