'use client';

import { Sparkles, RefreshCw, Sun, Sunset, Moon, Lightbulb, AlertCircle } from 'lucide-react';

export default function ItinerarySection({
  itinerary,
  loading,
  error,
  onRegenerate,
  daysCount,
}) {
  if (loading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-sm font-medium text-brand-700">
          <RefreshCw className="h-4 w-4 animate-spin" />
          <span>Generating your day-wise AI itinerary using real destination places...</span>
        </div>
        {[1, 2, 3].map((n) => (
          <div key={n} className="h-36 animate-pulse rounded-2xl bg-slate-200" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
        <p className="font-semibold">{error}</p>
        <button
          type="button"
          onClick={onRegenerate}
          className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Try Again</span>
        </button>
      </div>
    );
  }

  if (!itinerary) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <Sparkles className="mx-auto h-8 w-8 text-brand-600" />
        <h3 className="mt-2 font-heading text-lg font-bold text-navy-950">
          Ready to Build Your Day-by-Day Itinerary
        </h3>
        <p className="mt-1 text-sm text-slate-600">
          TripWise AI arranges only the real attractions and restaurants found for your destination.
        </p>
        <button
          type="button"
          onClick={onRegenerate}
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
        >
          <Sparkles className="h-4 w-4" />
          <span>Generate AI Itinerary</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-heading text-lg font-bold text-navy-950">
            Day-Wise Travel Itinerary {daysCount > 7 ? '(First 7 Days)' : ''}
          </h3>
          <p className="text-xs text-slate-500">
            Grounded strictly in real OpenStreetMap / Geoapify places found for this trip.
          </p>
        </div>
        <button
          type="button"
          onClick={onRegenerate}
          className="no-print inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-navy-900 transition hover:bg-slate-50"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Regenerate</span>
        </button>
      </div>

      {itinerary.notice && (
        <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <span>{itinerary.notice}</span>
        </div>
      )}

      <div className="space-y-4">
        {(itinerary.days || []).map((day) => (
          <div
            key={day.day}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <h4 className="font-heading text-base font-bold text-navy-950">
                <span className="mr-2 rounded-lg bg-navy-900 px-2.5 py-1 text-xs font-bold text-white">
                  Day {day.day}
                </span>
                {day.title}
              </h4>
              {Array.isArray(day.placesToVisit) && day.placesToVisit.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {day.placesToVisit.map((p) => (
                    <span
                      key={p}
                      className="rounded-full bg-brand-50 px-2.5 py-0.5 text-[11px] font-semibold text-brand-700"
                    >
                      {p}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="flex items-center gap-1.5 text-xs font-bold uppercase text-amber-700">
                  <Sun className="h-3.5 w-3.5" /> Morning
                </p>
                <p className="mt-1 text-sm text-slate-700">{day.morning}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="flex items-center gap-1.5 text-xs font-bold uppercase text-brand-700">
                  <Sunset className="h-3.5 w-3.5" /> Afternoon
                </p>
                <p className="mt-1 text-sm text-slate-700">{day.afternoon}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="flex items-center gap-1.5 text-xs font-bold uppercase text-navy-800">
                  <Moon className="h-3.5 w-3.5" /> Evening
                </p>
                <p className="mt-1 text-sm text-slate-700">{day.evening}</p>
              </div>
            </div>

            {day.tip && (
              <p className="mt-3 flex items-center gap-2 rounded-xl bg-brand-50 px-3.5 py-2 text-xs font-medium text-brand-900">
                <Lightbulb className="h-4 w-4 shrink-0 text-brand-600" />
                <span>{day.tip}</span>
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
