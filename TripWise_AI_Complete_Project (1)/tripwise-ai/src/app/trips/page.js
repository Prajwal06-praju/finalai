'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Bookmark, Trash2, ArrowUpRight, LogIn, Loader2, Calendar, Users } from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import { getUserTrips, deleteUserTrip } from '@/lib/trips';

export default function MyTripsPage() {
  const router = useRouter();
  const { user, loading: authLoading, isConfigured, signIn } = useAuth();
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) {
      setTrips([]);
      return;
    }

    let mounted = true;
    setLoading(true);
    setError('');
    getUserTrips(user.uid)
      .then((list) => {
        if (mounted) setTrips(list);
      })
      .catch((err) => {
        if (mounted) setError(err.message || 'Could not load saved trips.');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [user]);

  const handleOpenTrip = (trip) => {
    sessionStorage.setItem('tripwise_open_trip', JSON.stringify(trip));
    router.push('/');
  };

  const handleDeleteTrip = async (tripId) => {
    if (!user) return;
    try {
      await deleteUserTrip(user.uid, tripId);
      setTrips((prev) => prev.filter((t) => t.id !== tripId));
    } catch (err) {
      alert(err.message || 'Failed to delete trip.');
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-950 text-white">
          <Bookmark className="h-5 w-5 text-blue-300" />
        </div>
        <div>
          <h1 className="font-heading text-2xl font-bold text-navy-950">My Saved Trips</h1>
          <p className="text-sm text-slate-600">
            Stored securely under your Google account in Firebase Cloud Firestore.
          </p>
        </div>
      </div>

      {!isConfigured ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
          <p className="font-bold">Firebase Authentication &amp; Firestore Not Configured</p>
          <p className="mt-1">
            To enable Google Sign-In and Saved Trips, add your Firebase Spark-plan keys to <code className="rounded bg-amber-100 px-1.5 py-0.5">.env.local</code> (or Vercel Environment Variables). Trip planning on the Home page works without signing in.
          </p>
        </div>
      ) : authLoading ? (
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>Checking account status...</span>
        </div>
      ) : !user ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <h2 className="font-heading text-lg font-bold text-navy-950">
            Sign in to view your saved trips
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Each user can only access and manage their own saved trips.
          </p>
          <button
            type="button"
            onClick={() => signIn().catch((e) => alert(e.message))}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
          >
            <LogIn className="h-4 w-4" />
            <span>Sign in with Google</span>
          </button>
        </div>
      ) : loading ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {[1, 2].map((n) => (
            <div key={n} className="h-36 animate-pulse rounded-2xl bg-slate-200" />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      ) : trips.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <p className="text-sm text-slate-600">
            You have no saved trips yet. Plan a trip on the Home page and click &ldquo;Save Trip&rdquo;.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {trips.map((trip) => (
            <div
              key={trip.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-heading text-base font-bold text-navy-950">
                    {trip.fromName?.split(',')[0]} &rarr; {trip.destName?.split(',')[0]}
                  </h3>
                  <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700">
                    {trip.budgetLevel}
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-brand-600" />
                    {trip.startDate} to {trip.endDate} ({trip.days}d)
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3.5 w-3.5 text-brand-600" />
                    {trip.travellers} traveller(s)
                  </span>
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  Mode: {trip.travelMode} &bull; {trip.distanceKm} km one-way
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => handleOpenTrip(trip)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-800"
                >
                  <span>Open Trip</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteTrip(trip.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
