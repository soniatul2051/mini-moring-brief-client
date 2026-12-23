'use client';

import { Check, Plus, RefreshCw, Search, Trash2, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  addToWatchlist,
  ApiClientError,
  fetchInstruments,
  fetchWatchlist,
  removeFromWatchlist,
} from '@/lib/api';
import type { Instrument } from '@/lib/types';

export function WatchlistView() {
  const [instruments, setInstruments] = useState<Instrument[]>([]);
  const [selectedSymbols, setSelectedSymbols] = useState<Set<string>>(new Set());
  const [pendingSymbols, setPendingSymbols] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [allInstruments, watchlistItems] = await Promise.all([
        fetchInstruments(),
        fetchWatchlist(),
      ]);
      setInstruments(allInstruments);
      setSelectedSymbols(new Set(watchlistItems.map((item) => item.symbol)));
    } catch (err) {
      if (err instanceof ApiClientError) {
        setError(err.message);
      } else {
        setError('Unable to load instruments and watchlist. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const filteredInstruments = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) {
      return instruments;
    }
    return instruments.filter(
      (inst) =>
        inst.symbol.toLowerCase().includes(query) || inst.name.toLowerCase().includes(query)
    );
  }, [instruments, searchQuery]);

  const handleToggle = async (symbol: string, isCurrentlySelected: boolean) => {
    if (pendingSymbols.has(symbol)) {
      return;
    }

    setFeedback(null);
    setPendingSymbols((prev) => new Set(prev).add(symbol));

    try {
      if (isCurrentlySelected) {
        await removeFromWatchlist(symbol);
        setSelectedSymbols((prev) => {
          const next = new Set(prev);
          next.delete(symbol);
          return next;
        });
        setFeedback({ type: 'success', message: `${symbol} removed from watchlist.` });
      } else {
        await addToWatchlist(symbol);
        setSelectedSymbols((prev) => new Set(prev).add(symbol));
        setFeedback({ type: 'success', message: `${symbol} added to watchlist.` });
      }
    } catch (err) {
      const msg =
        err instanceof ApiClientError
          ? err.message
          : `Failed to update ${symbol} on watchlist.`;
      setFeedback({ type: 'error', message: msg });
    } finally {
      setPendingSymbols((prev) => {
        const next = new Set(prev);
        next.delete(symbol);
        return next;
      });
    }
  };

  return (
    <section aria-labelledby="watchlist-heading" className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1
            id="watchlist-heading"
            className="text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 sm:text-2xl"
          >
            Watchlist
          </h1>
          <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
            Select stocks to include in your Morning Brief ({selectedSymbols.size} of{' '}
            {instruments.length} selected).
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <label htmlFor="instrument-search" className="sr-only">
            Search by stock symbol or company name
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500"
            aria-hidden="true"
          />
          <input
            id="instrument-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search symbol or company..."
            className="h-9 w-full rounded-md border border-slate-300 bg-white pl-9 pr-8 text-sm text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {feedback && (
        <div
          role={feedback.type === 'error' ? 'alert' : 'status'}
          aria-live={feedback.type === 'error' ? 'assertive' : 'polite'}
          className={`flex items-center justify-between gap-2 rounded-lg border px-4 py-2.5 text-sm ${
            feedback.type === 'error'
              ? 'border-red-200 bg-red-50 text-red-900 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200'
              : 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-200'
          }`}
        >
          <span>{feedback.message}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Dismiss notification"
            className="rounded p-0.5 opacity-70 hover:opacity-100"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {loading && (
        <div className="space-y-2" aria-busy="true">
          {[1, 2, 3, 4].map((idx) => (
            <div
              key={idx}
              className="h-16 animate-pulse rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
            />
          ))}
        </div>
      )}

      {!loading && error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-900 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
        >
          <p className="font-medium">{error}</p>
          <button
            type="button"
            onClick={() => void loadData()}
            className="mt-3 inline-flex items-center gap-1.5 rounded-md border border-red-300 bg-white px-3 py-1.5 text-sm font-medium text-red-800 hover:bg-red-100 dark:border-red-800 dark:bg-slate-900 dark:text-red-200 dark:hover:bg-red-950"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Retry</span>
          </button>
        </div>
      )}

      {!loading && !error && instruments.length === 0 && (
        <div className="rounded-lg border border-slate-200 bg-white p-8 text-center text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
          No instruments available in the database. Run the CSV importer first.
        </div>
      )}

      {!loading && !error && instruments.length > 0 && filteredInstruments.length === 0 && (
        <div className="rounded-lg border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
            No matching instruments for &ldquo;{searchQuery}&rdquo;
          </p>
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="mt-3 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Clear search
          </button>
        </div>
      )}

      {!loading && !error && filteredInstruments.length > 0 && (
        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <ul className="divide-y divide-slate-200 dark:divide-slate-800">
            {filteredInstruments.map((instrument) => {
              const isSelected = selectedSymbols.has(instrument.symbol);
              const isPending = pendingSymbols.has(instrument.symbol);

              return (
                <li
                  key={instrument.symbol}
                  className={`flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between ${
                    isSelected ? 'bg-slate-50/70 dark:bg-slate-800/30' : ''
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                        {instrument.symbol}
                      </span>
                      <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {instrument.sector}
                      </span>
                      {isSelected ? (
                        <span className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-300">
                          <Check className="h-3 w-3" aria-hidden="true" />
                          Selected
                        </span>
                      ) : (
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          Not selected
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 truncate text-sm text-slate-600 dark:text-slate-400">
                      {instrument.name}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => void handleToggle(instrument.symbol, isSelected)}
                    className={`inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-md px-3.5 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                      isSelected
                        ? 'border border-red-200 bg-white text-red-700 hover:bg-red-50 dark:border-red-900/60 dark:bg-slate-900 dark:text-red-400 dark:hover:bg-red-950/40'
                        : 'bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-slate-200'
                    }`}
                  >
                    {isPending ? (
                      <span>{isSelected ? 'Removing...' : 'Adding...'}</span>
                    ) : isSelected ? (
                      <>
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                        <span>Remove</span>
                      </>
                    ) : (
                      <>
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        <span>Add</span>
                      </>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );
}
