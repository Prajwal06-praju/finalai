'use client';

import { useState } from 'react';
import { Calendar, IndianRupee, Eye, ArrowRight, X, Sparkles } from 'lucide-react';
import tripPlans from '@/data/tripPlans.json';

export default function TripIdeas({ onSelectPlan }) {
  const [viewingPlan, setViewingPlan] = useState(null);

  return (
    <section className="no-print mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
            <Sparkles className="h-3.5 w-3.5" />
            Ready-Made Trip Plans
          </span>
          <h2 className="mt-2 font-heading text-2xl font-bold text-navy-950 sm:text-3xl">
            Popular Indian Weekend &amp; Holiday Getaways
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Preview a curated day-by-day plan or load it directly into the planner.
          </p>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {tripPlans.map((plan) => (
          <div
            key={plan.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-brand-300 hover:shadow-md"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-navy-900 px-2.5 py-0.5 text-xs font-semibold text-white">
                  <Calendar className="h-3 w-3" />
                  {plan.days} Days
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700">
                  <IndianRupee className="h-3 w-3" />
                  {plan.budgetLevel}
                </span>
              </div>

              <h3 className="mt-3 font-heading text-lg font-bold text-navy-950">
                {plan.title}
              </h3>
              <p className="mt-1 text-sm text-slate-600">{plan.tagline}</p>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {plan.highlights.map((h) => (
                  <span
                    key={h}
                    className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                  >
                    {h}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setViewingPlan(plan)}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-navy-900 transition hover:bg-slate-50"
              >
                <Eye className="h-3.5 w-3.5" />
                <span>View Plan</span>
              </button>
              <button
                type="button"
                onClick={() => onSelectPlan(plan)}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-brand-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-brand-700"
              >
                <span>Plan This Trip</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal for View Plan */}
      {viewingPlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/70 p-4 backdrop-blur-sm">
          <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <h3 className="font-heading text-xl font-bold text-navy-950">
                  {viewingPlan.title}
                </h3>
                <p className="mt-0.5 text-sm text-slate-600">
                  {viewingPlan.days} Days &bull; {viewingPlan.budgetLevel} Budget &bull; {viewingPlan.destination.name}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewingPlan(null)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                aria-label="Close plan modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              {viewingPlan.dayPlans.map((d) => (
                <div key={d.day} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <h4 className="font-heading text-sm font-bold text-navy-900">
                    Day {d.day}: {d.title}
                  </h4>
                  <ul className="mt-2 space-y-1.5 text-sm text-slate-700">
                    <li><strong>Morning:</strong> {d.morning}</li>
                    <li><strong>Afternoon:</strong> {d.afternoon}</li>
                    <li><strong>Evening:</strong> {d.evening}</li>
                  </ul>
                  <p className="mt-2 rounded-lg bg-brand-50 px-3 py-1.5 text-xs font-medium text-brand-800">
                    Tip: {d.tip}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 flex justify-end gap-3 border-t border-slate-200 pt-4">
              <button
                type="button"
                onClick={() => setViewingPlan(null)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  onSelectPlan(viewingPlan);
                  setViewingPlan(null);
                }}
                className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
              >
                Plan This Trip
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
