'use client';

import { useState, useEffect, useRef } from 'react';
import { MapPin, Search, Loader2, CheckCircle2 } from 'lucide-react';

export default function PlaceInput({
  id,
  label,
  placeholder,
  value,
  onSelect,
  error,
}) {
  const [query, setQuery] = useState(value?.name || '');
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [fetchErr, setFetchErr] = useState('');
  const wrapperRef = useRef(null);
  const debounceRef = useRef(null);

  useEffect(() => {
    setQuery(value?.name || '');
  }, [value]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const searchPlaces = async (textToSearch) => {
    const q = (textToSearch ?? query).trim();
    if (q.length < 2) {
      setSuggestions([]);
      setOpen(false);
      return;
    }

    setLoading(true);
    setFetchErr('');
    try {
      const res = await fetch(`/api/geocode?q=${encodeURIComponent(q)}`);
      const data = await res.json();
      if (!res.ok) {
        setFetchErr(data.error || 'Could not search places.');
        setSuggestions([]);
      } else {
        setSuggestions(data.suggestions || []);
        setOpen(true);
        if ((data.suggestions || []).length === 0) {
          setFetchErr('No matching Indian places found. Try another spelling.');
        }
      }
    } catch {
      setFetchErr('Network error while searching places.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const val = e.target.value;
    setQuery(val);
    if (value && val !== value.name) {
      onSelect(null);
    }
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (val.trim().length >= 3) {
      debounceRef.current = setTimeout(() => {
        searchPlaces(val);
      }, 380);
    } else {
      setSuggestions([]);
      setOpen(false);
    }
  };

  return (
    <div ref={wrapperRef} className="relative">
      <label htmlFor={id} className="block text-xs font-semibold uppercase tracking-wider text-navy-900 mb-1.5">
        {label}
      </label>
      <div className="flex gap-1.5">
        <div className="relative flex-1">
          <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-600" />
          <input
            id={id}
            type="text"
            value={query}
            placeholder={placeholder}
            onChange={handleInputChange}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                searchPlaces(query);
              }
            }}
            className={`w-full rounded-xl border bg-white py-2.5 pl-9 pr-8 text-sm text-navy-950 placeholder-slate-400 outline-none transition focus:ring-2 ${
              error
                ? 'border-red-500 focus:ring-red-200'
                : value
                ? 'border-emerald-500 focus:ring-emerald-100'
                : 'border-slate-300 focus:border-brand-600 focus:ring-brand-100'
            }`}
          />
          {value && (
            <CheckCircle2 className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-600" />
          )}
        </div>
        <button
          type="button"
          onClick={() => searchPlaces(query)}
          disabled={loading}
          className="inline-flex items-center justify-center gap-1 rounded-xl bg-navy-900 px-3.5 py-2.5 text-xs font-semibold text-white transition hover:bg-navy-800 disabled:opacity-60"
          title="Search place"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
          <span className="hidden sm:inline">Find</span>
        </button>
      </div>

      {error && <p className="mt-1 text-xs font-medium text-red-600">{error}</p>}
      {!error && fetchErr && <p className="mt-1 text-xs text-amber-700">{fetchErr}</p>}

      {open && suggestions.length > 0 && (
        <ul className="absolute z-30 mt-1.5 max-h-56 w-full overflow-auto rounded-xl border border-slate-200 bg-white py-1 shadow-xl">
          {suggestions.map((item, idx) => (
            <li key={`${item.name}-${idx}`}>
              <button
                type="button"
                onClick={() => {
                  setQuery(item.name);
                  onSelect(item);
                  setOpen(false);
                  setFetchErr('');
                }}
                className="flex w-full items-start gap-2 px-3.5 py-2.5 text-left text-sm text-navy-900 transition hover:bg-brand-50"
              >
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                <span>{item.name}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
