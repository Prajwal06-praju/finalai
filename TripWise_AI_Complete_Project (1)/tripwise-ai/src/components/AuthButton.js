'use client';

import { useState } from 'react';
import { LogIn, LogOut, User } from 'lucide-react';
import { useAuth } from './AuthProvider';

export default function AuthButton() {
  const { user, loading, isConfigured, signIn, logout } = useAuth();
  const [busy, setBusy] = useState(false);

  if (!isConfigured) {
    return null;
  }

  if (loading) {
    return (
      <div className="h-9 w-28 animate-pulse rounded-lg bg-white/10" aria-hidden="true" />
    );
  }

  if (user) {
    return (
      <div className="flex items-center gap-2">
        <div className="hidden sm:flex items-center gap-2 rounded-lg bg-white/10 px-3 py-1.5 text-sm text-white">
          {user.photoURL ? (
            <img
              src={user.photoURL}
              alt={user.displayName || 'User'}
              className="h-5 w-5 rounded-full object-cover"
            />
          ) : (
            <User className="h-4 w-4 text-blue-300" />
          )}
          <span className="max-w-[120px] truncate font-medium">
            {user.displayName || user.email}
          </span>
        </div>
        <button
          type="button"
          onClick={async () => {
            setBusy(true);
            try {
              await logout();
            } finally {
              setBusy(false);
            }
          }}
          disabled={busy}
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-white/20 disabled:opacity-60"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign out</span>
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={async () => {
        setBusy(true);
        try {
          await signIn();
        } catch (err) {
          alert(err.message || 'Sign-in failed.');
        } finally {
          setBusy(false);
        }
      }}
      disabled={busy}
      className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-500 disabled:opacity-60"
    >
      <LogIn className="h-4 w-4" />
      <span>{busy ? 'Signing in...' : 'Sign in with Google'}</span>
    </button>
  );
}
