'use client';

import { useState, useEffect, useCallback } from 'react';
import dynamic from 'next/dynamic';
import {
  Compass,
  Calendar,
  Users,
  Wallet,
  Car,
  Sparkles,
  BookmarkCheck,
  Printer,
  Map as MapIcon,
  Camera,
  BedDouble,
  Utensils,
  Bus,
  Bike,
  Calculator,
  LayoutDashboard,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import PlaceInput from './PlaceInput';
import TripIdeas from './TripIdeas';
import MapLinks from './MapLinks';
import PlacesSection from './PlacesSection';
import StaysSection from './StaysSection';
import FoodSection from './FoodSection';
import TransportSection from './TransportSection';
import RentalsSection from './RentalsSection';
import BudgetSection from './BudgetSection';
import WeatherCard from './WeatherCard';
import ItinerarySection from './ItinerarySection';
import ChatWidget from './ChatWidget';
import { useAuth } from './AuthProvider';
import { saveUserTrip } from '@/lib/trips';
import { getDefaultAssumptions, calculateTripBudget } from '@/lib/budget';

const MapView = dynamic(() => import('./MapView'), {
  ssr: false,
  loading: () => <div className="h-[360px] w-full animate-pulse rounded-2xl bg-slate-200" />,
});

function getTodayStr() {
  const d = new Date();
  return d.toISOString().split('T')[0];
}

function addDaysStr(baseStr, days) {
  const d = new Date(baseStr);
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

function diffDaysInclusive(startStr, endStr) {
  const s = new Date(startStr);
  const e = new Date(endStr);
  const ms = e.getTime() - s.getTime();
  return Math.floor(ms / (1000 * 60 * 60 * 24)) + 1;
}

export default function TripPlanner() {
  const { user, isConfigured, signIn } = useAuth();

  // Form state
  const [fromPlace, setFromPlace] = useState(null);
  const [toPlace, setToPlace] = useState(null);
  const [startDate, setStartDate] = useState(() => addDaysStr(getTodayStr(), 1));
  const [endDate, setEndDate] = useState(() => addDaysStr(getTodayStr(), 4));
  const [travellers, setTravellers] = useState(4);
  const [budgetLevel, setBudgetLevel] = useState('Budget');
  const [travelMode, setTravelMode] = useState('Compare both');
  const [formErrors, setFormErrors] = useState({});
  const [formNotice, setFormNotice] = useState('');

  // Active plan state
  const [activeTrip, setActiveTrip] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [assumptions, setAssumptions] = useState(() => getDefaultAssumptions('Budget'));

  // API section states
  const [routeData, setRouteData] = useState(null);
  const [routeError, setRouteError] = useState('');
  const [placesState, setPlacesState] = useState({ items: [], loading: false, error: '', isDemo: false });
  const [staysState, setStaysState] = useState({ items: [], loading: false, error: '', isDemo: false });
  const [foodState, setFoodState] = useState({ items: [], loading: false, error: '', isDemo: false });
  const [rentalsState, setRentalsState] = useState({ items: [], loading: false, error: '', isDemo: false });
  const [transportData, setTransportData] = useState(null);
  const [weatherState, setWeatherState] = useState({ data: null, loading: false, error: '' });
  const [wikiData, setWikiData] = useState({});
  const [itineraryState, setItineraryState] = useState({ data: null, loading: false, error: '' });

  const [planning, setPlanning] = useState(false);
  const [savingTrip, setSavingTrip] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');

  const runTripPlan = useCallback(async (params) => {
    const {
      from,
      to,
      startDate: sDate,
      endDate: eDate,
      travellers: pax,
      budgetLevel: bLevel,
      travelMode: tMode,
    } = params;

    const days = diffDaysInclusive(sDate, eDate);
    setPlanning(true);
    setSaveMessage('');
    setRouteError('');
    setWikiData({});
    setItineraryState({ data: null, loading: false, error: '' });
    setAssumptions(getDefaultAssumptions(bLevel));

    setActiveTrip({
      from,
      to,
      fromName: from.name,
      destName: to.name,
      startDate: sDate,
      endDate: eDate,
      days,
      travellers: pax,
      budgetLevel: bLevel,
      travelMode: tMode,
    });
    setActiveTab('overview');

    setPlacesState({ items: [], loading: true, error: '', isDemo: false });
    setStaysState({ items: [], loading: true, error: '', isDemo: false });
    setFoodState({ items: [], loading: true, error: '', isDemo: false });
    setRentalsState({ items: [], loading: true, error: '', isDemo: false });
    setWeatherState({ data: null, loading: true, error: '' });

    // 1. Route
    let distKm = 150;
    try {
      const rRes = await fetch('/api/route', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ from, to }),
      });
      const rJson = await rRes.json();
      if (!rRes.ok) {
        setRouteError(rJson.error || 'No driving route found.');
        setRouteData(null);
      } else {
        setRouteData(rJson);
        distKm = rJson.distanceKm || 150;
      }
    } catch {
      setRouteError('Failed to calculate driving route.');
      setRouteData(null);
    } finally {
      setPlanning(false);
    }

    // 2. Fetch transport, places, stays, food, rentals, weather concurrently
    const qLat = encodeURIComponent(to.lat);
    const qLng = encodeURIComponent(to.lng);
    const qDest = encodeURIComponent(to.name);

    const transportPromise = fetch(`/api/transport?distanceKm=${distKm}`)
      .then((r) => r.json())
      .then((d) => setTransportData(d))
      .catch(() => setTransportData(null));

    const placesPromise = fetch(`/api/places?lat=${qLat}&lng=${qLng}&dest=${qDest}`)
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error || 'Places unavailable');
        setPlacesState({ items: d.items || [], loading: false, error: '', isDemo: Boolean(d.isDemo) });
        return d.items || [];
      })
      .catch((err) => {
        setPlacesState({ items: [], loading: false, error: err.message, isDemo: false });
        return [];
      });

    const staysPromise = fetch(`/api/stays?lat=${qLat}&lng=${qLng}&dest=${qDest}`)
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error || 'Stays unavailable');
        setStaysState({ items: d.items || [], loading: false, error: '', isDemo: Boolean(d.isDemo) });
      })
      .catch((err) => {
        setStaysState({ items: [], loading: false, error: err.message, isDemo: false });
      });

    const foodPromise = fetch(`/api/food?lat=${qLat}&lng=${qLng}&dest=${qDest}`)
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error || 'Restaurants unavailable');
        setFoodState({ items: d.items || [], loading: false, error: '', isDemo: Boolean(d.isDemo) });
        return d.items || [];
      })
      .catch((err) => {
        setFoodState({ items: [], loading: false, error: err.message, isDemo: false });
        return [];
      });

    const rentalsPromise = fetch(`/api/rentals?lat=${qLat}&lng=${qLng}&dest=${qDest}`)
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error || 'Rentals unavailable');
        setRentalsState({ items: d.items || [], loading: false, error: '', isDemo: Boolean(d.isDemo) });
      })
      .catch((err) => {
        setRentalsState({ items: [], loading: false, error: err.message, isDemo: false });
      });

    const weatherPromise = fetch(
      `/api/weather?lat=${qLat}&lng=${qLng}&startDate=${encodeURIComponent(sDate)}&endDate=${encodeURIComponent(eDate)}`
    )
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error || 'Weather unavailable');
        setWeatherState({ data: d, loading: false, error: '' });
      })
      .catch((err) => {
        setWeatherState({ data: null, loading: false, error: err.message });
      });

    const [, loadedPlaces, loadedFood] = await Promise.all([
      transportPromise,
      placesPromise,
      foodPromise,
      staysPromise,
      rentalsPromise,
      weatherPromise,
    ]);

    // 3. Load Wikipedia photos/descriptions after places arrive
    if (loadedPlaces.length > 0) {
      fetch('/api/wiki', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: loadedPlaces }),
      })
        .then((r) => r.json())
        .then((d) => {
          if (d.results) setWikiData(d.results);
        })
        .catch(() => {});
    }

    // 4. Generate AI itinerary grounded in real places
    setItineraryState({ data: null, loading: true, error: '' });
    try {
      const itRes = await fetch('/api/itinerary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fromName: from.name,
          destName: to.name,
          days,
          travellers: pax,
          budgetLevel: bLevel,
          places: loadedPlaces,
          restaurants: loadedFood,
        }),
      });
      const itJson = await itRes.json();
      if (!itRes.ok) {
        setItineraryState({ data: null, loading: false, error: itJson.error || 'Could not generate itinerary.' });
      } else {
        setItineraryState({ data: itJson, loading: false, error: '' });
      }
    } catch {
      setItineraryState({ data: null, loading: false, error: 'Failed to load AI itinerary.' });
    }
  }, []);

  // Load saved trip from sessionStorage (Section 5.2.8)
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem('tripwise_open_trip');
      if (!raw) return;
      sessionStorage.removeItem('tripwise_open_trip');
      const saved = JSON.parse(raw);
      const today = getTodayStr();
      const datesExpired = !saved.startDate || saved.startDate < today;

      setFromPlace(saved.from || null);
      setToPlace(saved.to || null);
      setTravellers(saved.travellers || 2);
      setBudgetLevel(saved.budgetLevel || 'Standard');
      setTravelMode(saved.travelMode || 'Compare both');

      if (datesExpired) {
        setStartDate('');
        setEndDate('');
        setFormNotice('Your saved trip dates have passed. Please choose new travel dates and click Plan My Trip.');
      } else {
        setStartDate(saved.startDate);
        setEndDate(saved.endDate);
        if (saved.from && saved.to) {
          runTripPlan({
            from: saved.from,
            to: saved.to,
            startDate: saved.startDate,
            endDate: saved.endDate,
            travellers: saved.travellers || 2,
            budgetLevel: saved.budgetLevel || 'Standard',
            travelMode: saved.travelMode || 'Compare both',
          });
        }
      }
    } catch {
      // Ignore invalid session storage
    }
  }, [runTripPlan]);

  const validateAndSubmit = (e) => {
    e.preventDefault();
    setFormNotice('');
    const errors = {};
    const today = getTodayStr();

    if (!fromPlace) {
      errors.from = 'Please search and select a starting location from the suggestions.';
    }
    if (!toPlace) {
      errors.to = 'Please search and select a destination from the suggestions.';
    }
    if (
      fromPlace &&
      toPlace &&
      Math.abs(fromPlace.lat - toPlace.lat) < 0.001 &&
      Math.abs(fromPlace.lng - toPlace.lng) < 0.001
    ) {
      errors.to = 'Destination must be different from your starting location.';
    }

    if (!startDate || startDate < today) {
      errors.startDate = 'Start date cannot be in the past.';
    }
    if (!endDate || endDate < startDate) {
      errors.endDate = 'End date must be on or after the start date.';
    } else if (startDate) {
      const days = diffDaysInclusive(startDate, endDate);
      if (days > 30) {
        errors.endDate = 'Trips can be at most 30 days long.';
      }
    }

    const pax = Number(travellers);
    if (!Number.isInteger(pax) || pax < 1 || pax > 20) {
      errors.travellers = 'Travellers must be between 1 and 20.';
    }

    setFormErrors(errors);
    if (Object.keys(errors).length > 0) return;

    runTripPlan({
      from: fromPlace,
      to: toPlace,
      startDate,
      endDate,
      travellers: pax,
      budgetLevel,
      travelMode,
    });
  };

  const handleLoadQuickDemo = () => {
    const tumkur = { name: 'Tumakuru (Tumkur), Karnataka, India', lat: 13.3379, lng: 77.1173 };
    const chikmagalur = { name: 'Chikmagalur, Karnataka, India', lat: 13.3161, lng: 75.772 };
    const sDate = addDaysStr(getTodayStr(), 1);
    const eDate = addDaysStr(getTodayStr(), 4);

    setFromPlace(tumkur);
    setToPlace(chikmagalur);
    setStartDate(sDate);
    setEndDate(eDate);
    setTravellers(4);
    setBudgetLevel('Budget');
    setTravelMode('Compare both');
    setFormErrors({});
    setFormNotice('');

    runTripPlan({
      from: tumkur,
      to: chikmagalur,
      startDate: sDate,
      endDate: eDate,
      travellers: 4,
      budgetLevel: 'Budget',
      travelMode: 'Compare both',
    });
  };

  const handleSelectReadyPlan = (plan) => {
    const sDate = addDaysStr(getTodayStr(), 2);
    const eDate = addDaysStr(getTodayStr(), 2 + plan.days - 1);
    setToPlace(plan.destination);
    setStartDate(sDate);
    setEndDate(eDate);
    setBudgetLevel(plan.budgetLevel);
    setFormErrors({});
    setFormNotice(`Selected "${plan.title}". Choose your starting location above and click Plan My Trip.`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRegenerateItinerary = async () => {
    if (!activeTrip) return;
    setItineraryState({ data: null, loading: true, error: '' });
    try {
      const res = await fetch('/api/itinerary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fromName: activeTrip.fromName,
          destName: activeTrip.destName,
          days: activeTrip.days,
          travellers: activeTrip.travellers,
          budgetLevel: activeTrip.budgetLevel,
          places: placesState.items,
          restaurants: foodState.items,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setItineraryState({ data: null, loading: false, error: json.error || 'Rate limit or API error.' });
      } else {
        setItineraryState({ data: json, loading: false, error: '' });
      }
    } catch {
      setItineraryState({ data: null, loading: false, error: 'Network error while regenerating.' });
    }
  };

  const handleSaveTrip = async () => {
    if (!activeTrip) return;
    if (!isConfigured) {
      setSaveMessage('Firebase is not configured yet. Add Firebase keys in .env.local to enable saving trips.');
      return;
    }
    if (!user) {
      try {
        await signIn();
      } catch (err) {
        setSaveMessage(err.message || 'Sign in cancelled.');
        return;
      }
    }
    if (!user) return;

    setSavingTrip(true);
    setSaveMessage('');
    try {
      await saveUserTrip(user.uid, {
        ...activeTrip,
        distanceKm: routeData?.distanceKm || 0,
        durationMinutes: routeData?.durationMinutes || 0,
      });
      setSaveMessage('Trip saved to your account! View it anytime in My Trips.');
    } catch (err) {
      setSaveMessage(err.message || 'Could not save trip.');
    } finally {
      setSavingTrip(false);
    }
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'map', label: 'Route & Map', icon: MapIcon },
    { id: 'places', label: `Attractions (${placesState.items.length})`, icon: Camera },
    { id: 'stays', label: `Stays & Hotels (${staysState.items.length})`, icon: BedDouble },
    { id: 'food', label: `Food & Dining (${foodState.items.length})`, icon: Utensils },
    ...(activeTrip?.travelMode !== 'Own vehicle'
      ? [
          { id: 'transport', label: 'Transport', icon: Bus },
          { id: 'rentals', label: 'Bike & Car Rentals', icon: Bike },
        ]
      : []),
    { id: 'budget', label: 'Budget', icon: Calculator },
    { id: 'itinerary', label: 'AI Itinerary', icon: Sparkles },
  ];

  const budgetSummary = activeTrip
    ? calculateTripBudget({
        distanceKm: routeData?.distanceKm || 0,
        days: activeTrip.days,
        travellers: activeTrip.travellers,
        budgetLevel: activeTrip.budgetLevel,
        assumptions,
      })
    : null;

  return (
    <div>
      {/* Hero & Input Form */}
      <section className="no-print bg-gradient-to-br from-navy-950 via-navy-900 to-brand-700 pb-14 pt-10 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-blue-200 backdrop-blur-sm">
              <Compass className="h-3.5 w-3.5 text-blue-300" />
              India-First Smart Travel Planner
            </span>
            <h1 className="mt-3 font-heading text-3xl font-extrabold tracking-tight sm:text-5xl">
              Plan Your Entire Trip &amp; Compare Real Budgets in Seconds
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-blue-100/90 sm:text-base">
              TripWise AI brings together OpenStreetMap routes, nearby attractions, stays, restaurants, bus &amp; train estimates, live weather, and a Gemini AI itinerary in one place — no login required to plan.
            </p>
          </div>

          {/* Trip Form Card */}
          <form
            onSubmit={validateAndSubmit}
            className="mt-8 rounded-2xl border border-white/15 bg-white p-5 text-navy-950 shadow-2xl sm:p-7"
          >
            {formNotice && (
              <div className="mb-4 flex items-center gap-2 rounded-xl border border-blue-200 bg-brand-50 px-4 py-2.5 text-xs font-medium text-navy-900">
                <AlertTriangle className="h-4 w-4 shrink-0 text-brand-600" />
                <span>{formNotice}</span>
              </div>
            )}

            <div className="grid gap-4 md:grid-cols-2">
              <PlaceInput
                id="from-place"
                label="Starting Location"
                placeholder="e.g., Bengaluru or Tumkur"
                value={fromPlace}
                onSelect={setFromPlace}
                error={formErrors.from}
              />
              <PlaceInput
                id="to-place"
                label="Destination"
                placeholder="e.g., Chikmagalur, Coorg, Goa"
                value={toPlace}
                onSelect={setToPlace}
                error={formErrors.to}
              />
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <div>
                <label htmlFor="start-date" className="block text-xs font-semibold uppercase tracking-wider text-navy-900 mb-1.5">
                  Start Date
                </label>
                <div className="relative">
                  <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-600" />
                  <input
                    id="start-date"
                    type="date"
                    value={startDate}
                    min={getTodayStr()}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-navy-950 outline-none focus:border-brand-600"
                  />
                </div>
                {formErrors.startDate && <p className="mt-1 text-xs text-red-600">{formErrors.startDate}</p>}
              </div>

              <div>
                <label htmlFor="end-date" className="block text-xs font-semibold uppercase tracking-wider text-navy-900 mb-1.5">
                  End Date
                </label>
                <div className="relative">
                  <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-600" />
                  <input
                    id="end-date"
                    type="date"
                    value={endDate}
                    min={startDate || getTodayStr()}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-navy-950 outline-none focus:border-brand-600"
                  />
                </div>
                {formErrors.endDate && <p className="mt-1 text-xs text-red-600">{formErrors.endDate}</p>}
              </div>

              <div>
                <label htmlFor="travellers" className="block text-xs font-semibold uppercase tracking-wider text-navy-900 mb-1.5">
                  Travellers (1–20)
                </label>
                <div className="relative">
                  <Users className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-600" />
                  <input
                    id="travellers"
                    type="number"
                    min={1}
                    max={20}
                    value={travellers}
                    onChange={(e) => setTravellers(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-navy-950 outline-none focus:border-brand-600"
                  />
                </div>
                {formErrors.travellers && <p className="mt-1 text-xs text-red-600">{formErrors.travellers}</p>}
              </div>

              <div>
                <label htmlFor="budget-level" className="block text-xs font-semibold uppercase tracking-wider text-navy-900 mb-1.5">
                  Budget Level
                </label>
                <div className="relative">
                  <Wallet className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-600" />
                  <select
                    id="budget-level"
                    value={budgetLevel}
                    onChange={(e) => setBudgetLevel(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-navy-950 outline-none focus:border-brand-600"
                  >
                    <option value="Budget">Budget</option>
                    <option value="Standard">Standard</option>
                    <option value="Luxury">Luxury</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="travel-mode" className="block text-xs font-semibold uppercase tracking-wider text-navy-900 mb-1.5">
                  Travel Mode
                </label>
                <div className="relative">
                  <Car className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-600" />
                  <select
                    id="travel-mode"
                    value={travelMode}
                    onChange={(e) => setTravelMode(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-navy-950 outline-none focus:border-brand-600"
                  >
                    <option value="Compare both">Compare both</option>
                    <option value="Own vehicle">Own vehicle</option>
                    <option value="Public transport">Public transport</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-end gap-3">
              <button
                type="submit"
                disabled={planning}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-7 py-3 text-sm font-bold text-white shadow-lg shadow-brand-600/30 transition hover:bg-brand-700 disabled:opacity-60 sm:w-auto"
              >
                {planning ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Planning Trip...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    <span>Plan My Trip</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Active Trip Results Section */}
      {activeTrip && (
        <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
          {/* Trip Banner */}
          <div className="no-print rounded-2xl border border-navy-800 bg-navy-950 p-5 text-white shadow-lg">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-blue-300">
                  Trip Plan Ready
                </p>
                <h2 className="mt-1 font-heading text-xl font-bold sm:text-2xl">
                  {activeTrip.fromName.split(',')[0]} &rarr; {activeTrip.destName.split(',')[0]}
                </h2>
                <p className="mt-1 text-xs text-blue-100/85 sm:text-sm">
                  {activeTrip.startDate} to {activeTrip.endDate} ({activeTrip.days} days) &bull;{' '}
                  {activeTrip.travellers} traveller(s) &bull; {activeTrip.budgetLevel} &bull;{' '}
                  {routeData ? `${routeData.distanceKm} km one-way (${routeData.roundTripKm} km round trip)` : 'Calculating route...'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleSaveTrip}
                  disabled={savingTrip}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-brand-500 disabled:opacity-60"
                >
                  <BookmarkCheck className="h-4 w-4" />
                  <span>{savingTrip ? 'Saving...' : user ? 'Save Trip' : 'Sign in & Save'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/20"
                >
                  <Printer className="h-4 w-4" />
                  <span>Print / Save PDF</span>
                </button>
              </div>
            </div>

            {saveMessage && (
              <p className="mt-3 rounded-lg bg-white/10 px-3 py-2 text-xs text-blue-100">
                {saveMessage}
              </p>
            )}
          </div>

          {/* 9-Tab Bar */}
          <div className="no-print mt-6 flex gap-2 overflow-x-auto pb-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition ${
                    isActive
                      ? 'bg-navy-950 text-white shadow-sm'
                      : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Tab Panels (interactive screen view) */}
          <div className="no-print mt-6">
            {activeTab === 'overview' && (
              <div className="space-y-6">
                {/* KPI Summary Row */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                    <p className="text-xs font-medium text-slate-500">Driving Distance</p>
                    <p className="mt-1 font-heading text-2xl font-bold text-navy-950">
                      {routeData ? `${routeData.distanceKm} km` : '—'}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {routeData ? `Round trip: ${routeData.roundTripKm} km` : routeError || 'Loading...'}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                    <p className="text-xs font-medium text-slate-500">Est. Drive Time</p>
                    <p className="mt-1 font-heading text-2xl font-bold text-navy-950">
                      {routeData ? `${Math.floor(routeData.durationMinutes / 60)}h ${routeData.durationMinutes % 60}m` : '—'}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {routeData?.source || 'One-way road estimate'}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                    <p className="text-xs font-medium text-slate-500">Own Vehicle Est.</p>
                    <p className="mt-1 font-heading text-2xl font-bold text-navy-950">
                      {budgetSummary ? `₹${budgetSummary.ownVehicle.total.toLocaleString('en-IN')}` : '—'}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {budgetSummary ? `₹${budgetSummary.ownVehicle.perPerson.toLocaleString('en-IN')} / person` : ''}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                    <p className="text-xs font-medium text-slate-500">Public Transport Est.</p>
                    <p className="mt-1 font-heading text-2xl font-bold text-brand-700">
                      {budgetSummary ? `₹${budgetSummary.publicTransport.total.toLocaleString('en-IN')}` : '—'}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {budgetSummary ? `₹${budgetSummary.publicTransport.perPerson.toLocaleString('en-IN')} / person` : ''}
                    </p>
                  </div>
                </div>

                <WeatherCard
                  weather={weatherState.data}
                  loading={weatherState.loading}
                  error={weatherState.error}
                />
              </div>
            )}

            {activeTab === 'map' && (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-heading text-lg font-bold text-navy-950">
                      Interactive Route &amp; Destination Map
                    </h3>
                    {routeData && (
                      <p className="text-xs text-slate-600">
                        One-way: <strong>{routeData.distanceKm} km</strong> &bull; Round-trip:{' '}
                        <strong>{routeData.roundTripKm} km</strong> &bull; Driving time:{' '}
                        <strong>
                          {Math.floor(routeData.durationMinutes / 60)} hr {routeData.durationMinutes % 60} min
                        </strong>{' '}
                        ({routeData.source})
                      </p>
                    )}
                  </div>
                </div>

                {routeError && (
                  <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                    {routeError}
                  </div>
                )}

                <MapView
                  from={activeTrip.from}
                  to={activeTrip.to}
                  routeGeometry={routeData?.geometry || []}
                  places={placesState.items}
                  stays={staysState.items}
                  restaurants={foodState.items}
                />
                <MapLinks from={activeTrip.from} to={activeTrip.to} />
              </div>
            )}

            {activeTab === 'places' && (
              <PlacesSection
                places={placesState.items}
                wikiData={wikiData}
                loading={placesState.loading}
                error={placesState.error}
                isDemo={placesState.isDemo}
              />
            )}

            {activeTab === 'stays' && (
              <StaysSection
                stays={staysState.items}
                loading={staysState.loading}
                error={staysState.error}
                isDemo={staysState.isDemo}
              />
            )}

            {activeTab === 'food' && (
              <FoodSection
                restaurants={foodState.items}
                loading={foodState.loading}
                error={foodState.error}
                isDemo={foodState.isDemo}
              />
            )}

            {activeTab === 'transport' && (
              <TransportSection
                transport={transportData}
                fromName={activeTrip.fromName}
                destName={activeTrip.destName}
                startDate={activeTrip.startDate}
                endDate={activeTrip.endDate}
              />
            )}

            {activeTab === 'rentals' && (
              <RentalsSection
                transport={transportData}
                rentalShops={rentalsState.items}
                isDemo={rentalsState.isDemo}
              />
            )}

            {activeTab === 'budget' && (
              <BudgetSection
                distanceKm={routeData?.distanceKm || 0}
                days={activeTrip.days}
                travellers={activeTrip.travellers}
                budgetLevel={activeTrip.budgetLevel}
                travelMode={activeTrip.travelMode}
                assumptions={assumptions}
                onChangeAssumptions={setAssumptions}
                transport={transportData}
              />
            )}

            {activeTab === 'itinerary' && (
              <ItinerarySection
                itinerary={itineraryState.data}
                loading={itineraryState.loading}
                error={itineraryState.error}
                onRegenerate={handleRegenerateItinerary}
                daysCount={activeTrip.days}
              />
            )}
          </div>

          {/* Print-Only Full Document Layout (Section 5.2.9 of report) */}
          <div className="print-only space-y-6">
            <div className="border-b-2 border-slate-800 pb-3">
              <h1 className="text-2xl font-bold text-black">
                TripWise AI – Trip Plan: {activeTrip.fromName} to {activeTrip.destName}
              </h1>
              <p className="text-sm text-slate-700">
                Dates: {activeTrip.startDate} to {activeTrip.endDate} ({activeTrip.days} days) | Travellers: {activeTrip.travellers} | Budget: {activeTrip.budgetLevel} | Distance: {routeData?.distanceKm || 0} km one-way
              </p>
            </div>
            <BudgetSection
              distanceKm={routeData?.distanceKm || 0}
              days={activeTrip.days}
              travellers={activeTrip.travellers}
              budgetLevel={activeTrip.budgetLevel}
              travelMode={activeTrip.travelMode}
              assumptions={assumptions}
              onChangeAssumptions={setAssumptions}
              transport={transportData}
            />
            <ItinerarySection
              itinerary={itineraryState.data}
              loading={false}
              error={itineraryState.error}
              onRegenerate={() => {}}
              daysCount={activeTrip.days}
            />
            <PlacesSection places={placesState.items.slice(0, 12)} wikiData={wikiData} loading={false} error="" />
            <StaysSection stays={staysState.items.slice(0, 8)} loading={false} error="" />
            <FoodSection restaurants={foodState.items.slice(0, 8)} loading={false} error="" />
          </div>
        </section>
      )}

      {/* Key Features Section */}
      {!activeTrip && (
        <section className="no-print mx-auto max-w-7xl px-4 pt-12 sm:px-6">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Calculator,
                title: 'Own Vehicle vs Public Cost',
                desc: 'Compare fuel, tolls, bus/train tickets, stay, food, and local rides side by side.',
              },
              {
                icon: MapIcon,
                title: 'Interactive Leaflet Map',
                desc: 'Visualise driving routes, attractions, stays, and restaurants on OpenStreetMap.',
              },
              {
                icon: Sparkles,
                title: 'Grounded AI Itinerary',
                desc: 'Gemini AI builds day-wise plans strictly from real places found for your trip.',
              },
              {
                icon: ShieldCheck,
                title: 'Honest Estimates & Free',
                desc: 'All fares are clearly labelled as estimates with direct official booking links.',
              },
            ].map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-3 font-heading text-base font-bold text-navy-950">
                    {feat.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{feat.desc}</p>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 6 Ready-Made Trip Plans */}
      <TripIdeas onSelectPlan={handleSelectReadyPlan} />

      {/* Floating AI Travel Chat Assistant */}
      <ChatWidget
        tripContext={
          activeTrip
            ? {
                fromName: activeTrip.fromName,
                destName: activeTrip.destName,
                distanceKm: routeData?.distanceKm,
                days: activeTrip.days,
                travellers: activeTrip.travellers,
                budgetLevel: activeTrip.budgetLevel,
                places: placesState.items,
                stays: staysState.items,
                restaurants: foodState.items,
              }
            : {}
        }
      />
    </div>
  );
}
