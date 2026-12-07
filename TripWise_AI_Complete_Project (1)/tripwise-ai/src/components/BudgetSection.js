'use client';

import { useMemo } from 'react';
import { Car, Bus, Award, SlidersHorizontal, RotateCcw } from 'lucide-react';
import { calculateTripBudget, getDefaultAssumptions } from '@/lib/budget';

function fmt(n) {
  return `₹${Number(n || 0).toLocaleString('en-IN')}`;
}

export default function BudgetSection({
  distanceKm,
  days,
  travellers,
  budgetLevel,
  travelMode,
  assumptions,
  onChangeAssumptions,
  transport,
}) {
  const budget = useMemo(
    () =>
      calculateTripBudget({
        distanceKm,
        days,
        travellers,
        budgetLevel,
        assumptions,
      }),
    [distanceKm, days, travellers, budgetLevel, assumptions]
  );

  const updateField = (key, value) => {
    onChangeAssumptions((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const resetDefaults = () => {
    onChangeAssumptions(getDefaultAssumptions(budgetLevel));
  };

  const showOwn = travelMode === 'Compare both' || travelMode === 'Own vehicle';
  const showPublic = travelMode === 'Compare both' || travelMode === 'Public transport';

  const { cheaperMode, savings } = budget.comparison;

  return (
    <div className="space-y-6">
      {/* Winner Banner */}
      {travelMode === 'Compare both' && (
        <div className="flex flex-col gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
              <Award className="h-5 w-5" />
            </div>
            <div>
              <p className="font-heading text-base font-bold text-emerald-950">
                {cheaperMode === 'own'
                  ? `Own Vehicle is cheaper by ${fmt(savings)}`
                  : cheaperMode === 'public'
                  ? `Public Transport is cheaper by ${fmt(savings)}`
                  : 'Both travel modes cost roughly the same'}
              </p>
              <p className="text-xs text-emerald-800">
                Includes round-trip travel ({budget.meta.roundTripDistance} km), local travel, {budget.meta.nights} night(s) stay, food, entry tickets, and {assumptions.miscPercent}% miscellaneous.
              </p>
            </div>
          </div>
          <span className="self-start rounded-full bg-white px-3 py-1 text-xs font-semibold text-emerald-800 shadow-sm sm:self-center">
            All figures are estimates
          </span>
        </div>
      )}

      {/* Side-by-Side Comparison Cards */}
      <div className={`grid gap-5 ${showOwn && showPublic ? 'lg:grid-cols-2' : 'grid-cols-1'}`}>
        {showOwn && (
          <div
            className={`rounded-2xl border bg-white p-5 shadow-sm ${
              travelMode === 'Compare both' && cheaperMode === 'own'
                ? 'border-emerald-500 ring-2 ring-emerald-100'
                : 'border-slate-200'
            }`}
          >
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy-900 text-white">
                  <Car className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-heading text-base font-bold text-navy-950">
                    Own Vehicle ({budget.ownVehicle.vehicleType})
                  </h3>
                  <p className="text-xs text-slate-500">
                    {budget.ownVehicle.vehicles} vehicle(s) &bull; {budget.ownVehicle.totalKm} total km
                  </p>
                </div>
              </div>
              {travelMode === 'Compare both' && cheaperMode === 'own' && (
                <span className="rounded-full bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white">
                  Cheaper Option
                </span>
              )}
            </div>

            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-600">Fuel (round trip + local)</dt>
                <dd className="font-semibold text-navy-950">{fmt(budget.ownVehicle.fuelCost)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">Highway Tolls (round trip)</dt>
                <dd className="font-semibold text-navy-950">{fmt(budget.ownVehicle.tollCost)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">
                  Stay ({budget.meta.rooms} room &times; {budget.meta.nights} night)
                </dt>
                <dd className="font-semibold text-navy-950">{fmt(budget.ownVehicle.stayCost)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">Food ({budget.meta.days} days)</dt>
                <dd className="font-semibold text-navy-950">{fmt(budget.ownVehicle.foodCost)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">Entry Tickets &amp; Activities</dt>
                <dd className="font-semibold text-navy-950">{fmt(budget.ownVehicle.entryTicketCost)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">Parking &amp; Miscellaneous ({assumptions.miscPercent}%)</dt>
                <dd className="font-semibold text-navy-950">{fmt(budget.ownVehicle.miscCost)}</dd>
              </div>
            </dl>

            <div className="mt-4 flex items-end justify-between border-t border-slate-200 pt-4">
              <div>
                <p className="text-xs font-medium uppercase text-slate-500">Estimated Total</p>
                <p className="font-heading text-2xl font-extrabold text-navy-950">
                  {fmt(budget.ownVehicle.total)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-500">Per Person</p>
                <p className="font-heading text-lg font-bold text-brand-700">
                  {fmt(budget.ownVehicle.perPerson)}
                </p>
              </div>
            </div>
          </div>
        )}

        {showPublic && (
          <div
            className={`rounded-2xl border bg-white p-5 shadow-sm ${
              travelMode === 'Compare both' && cheaperMode === 'public'
                ? 'border-emerald-500 ring-2 ring-emerald-100'
                : 'border-slate-200'
            }`}
          >
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white">
                  <Bus className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-heading text-base font-bold text-navy-950">
                    Public Transport
                  </h3>
                  <p className="text-xs text-slate-500">
                    {budget.publicTransport.chosenOption.name}
                  </p>
                </div>
              </div>
              {travelMode === 'Compare both' && cheaperMode === 'public' && (
                <span className="rounded-full bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white">
                  Cheaper Option
                </span>
              )}
            </div>

            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-600">Outward &amp; Return Tickets ({budget.meta.travellers} pax)</dt>
                <dd className="font-semibold text-navy-950">{fmt(budget.publicTransport.ticketCost)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">
                  {budget.publicTransport.rentScooter
                    ? `Rented Scooter (${budget.publicTransport.scootersCount} + fuel)`
                    : `Local Rides (${budget.publicTransport.chosenLocalRide.name})`}
                </dt>
                <dd className="font-semibold text-navy-950">{fmt(budget.publicTransport.localCost)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">
                  Stay ({budget.meta.rooms} room &times; {budget.meta.nights} night)
                </dt>
                <dd className="font-semibold text-navy-950">{fmt(budget.publicTransport.stayCost)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">Food ({budget.meta.days} days)</dt>
                <dd className="font-semibold text-navy-950">{fmt(budget.publicTransport.foodCost)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">Entry Tickets &amp; Activities</dt>
                <dd className="font-semibold text-navy-950">{fmt(budget.publicTransport.entryTicketCost)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">Miscellaneous ({assumptions.miscPercent}%)</dt>
                <dd className="font-semibold text-navy-950">{fmt(budget.publicTransport.miscCost)}</dd>
              </div>
            </dl>

            <div className="mt-4 flex items-end justify-between border-t border-slate-200 pt-4">
              <div>
                <p className="text-xs font-medium uppercase text-slate-500">Estimated Total</p>
                <p className="font-heading text-2xl font-extrabold text-navy-950">
                  {fmt(budget.publicTransport.total)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-500">Per Person</p>
                <p className="font-heading text-lg font-bold text-brand-700">
                  {fmt(budget.publicTransport.perPerson)}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Interactive Assumptions Editor */}
      <div className="no-print rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-brand-600" />
            <h3 className="font-heading text-base font-bold text-navy-950">
              Customize Cost Assumptions (Updates Instantly)
            </h3>
          </div>
          <button
            type="button"
            onClick={resetDefaults}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Defaults</span>
          </button>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700">Own Vehicle Type</label>
            <select
              value={assumptions.ownVehicleType}
              onChange={(e) => updateField('ownVehicleType', e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-navy-950"
            >
              <option value="car">Car (5 seats, ₹{assumptions.tollPerKm}/km toll)</option>
              <option value="bike">Two-Wheeler (2 seats, ₹0 toll)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {assumptions.ownVehicleType === 'bike' ? 'Bike Mileage (km/l)' : 'Car Mileage (km/l)'}
            </label>
            <input
              type="number"
              min="1"
              value={assumptions.ownVehicleType === 'bike' ? assumptions.bikeMileage : assumptions.carMileage}
              onChange={(e) =>
                updateField(
                  assumptions.ownVehicleType === 'bike' ? 'bikeMileage' : 'carMileage',
                  Math.max(1, Number(e.target.value) || 0)
                )
              }
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-navy-950"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">Fuel Price (₹/litre)</label>
            <input
              type="number"
              min="0"
              value={assumptions.fuelPrice}
              onChange={(e) => updateField('fuelPrice', Math.max(0, Number(e.target.value) || 0))}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-navy-950"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">Room Price / Night (₹)</label>
            <input
              type="number"
              min="0"
              value={assumptions.roomPrice}
              onChange={(e) => updateField('roomPrice', Math.max(0, Number(e.target.value) || 0))}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-navy-950"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">Food / Person / Day (₹)</label>
            <input
              type="number"
              min="0"
              value={assumptions.foodPerPersonPerDay}
              onChange={(e) =>
                updateField('foodPerPersonPerDay', Math.max(0, Number(e.target.value) || 0))
              }
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-navy-950"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">Tickets / Person / Day (₹)</label>
            <input
              type="number"
              min="0"
              value={assumptions.ticketPerPersonPerDay}
              onChange={(e) =>
                updateField('ticketPerPersonPerDay', Math.max(0, Number(e.target.value) || 0))
              }
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-navy-950"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">Bus / Train Class</label>
            <select
              value={assumptions.transportOptionId}
              onChange={(e) => updateField('transportOptionId', e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-navy-950"
            >
              {(transport?.intercity || []).map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.name} (₹{opt.oneWayAvgFare} est.)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">Local Travel Mode</label>
            <select
              value={assumptions.rentScooter ? 'scooter_rent' : assumptions.localRideId}
              onChange={(e) => {
                if (e.target.value === 'scooter_rent') {
                  updateField('rentScooter', true);
                } else {
                  onChangeAssumptions((prev) => ({
                    ...prev,
                    rentScooter: false,
                    localRideId: e.target.value,
                  }));
                }
              }}
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-navy-950"
            >
              {(transport?.localRides || []).map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
              <option value="scooter_rent">Rented Scooter (₹500/day + fuel)</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}
