'use client';

import { Check, Plus, RefreshCw, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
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
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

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

  const handleToggle = async (symbol: string, isCurrentlySelected: boolean) => {
    if (pendingSymbols.has(symbol)) {
      return;
    }

    setActionError(null);
    setPendingSymbols((prev) => new Set(prev).add(symbol));

    try {
      if (isCurrentlySelected) {
        await removeFromWatchlist(symbol);
        setSelectedSymbols((prev) => {
          const next = new Set(prev);
          next.delete(symbol);
          return next;
        });
      } else {
        await addToWatchlist(symbol);
        setSelectedSymbols((prev) => new Set(prev).add(symbol));
      }
    } catch (err) {
      const msg =
        err instanceof ApiClientError
          ? err.message
          : `Failed to update ${symbol} on watchlist.`;
      setActionError(msg);
    } finally {
      setPendingSymbols((prev) => {
        const next = new Set(prev);
        next.delete(symbol);
        return next;
      });
    }
  };

  return (
    <section aria-labelledby="watchlist-heading" className="space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h1 id="watchlist-heading" className="text-2xl font-semibold tracking-tight text-slate-900">
          Watchlist
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Select stocks to include in your Morning Brief ({selectedSymbols.size} selected).
        </p>
      </div>

      {actionError && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900"
        >
          {actionError}
        </div>
      )}

      {loading && (
        <div className="space-y-2" aria-busy="true">
          {[1, 2, 3, 4].map((idx) => (
            <div
              key={idx}
              className="h-16 animate-pulse rounded-lg border border-slate-200 bg-white"
            />
          ))}
        </div>
      )}

      {!loading && error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-900"
        >
          <p className="font-medium">{error}</p>
          <button
            type="button"
            onClick={() => void loadData()}
            className="mt-3 inline-flex items-center gap-1.5 rounded-md border border-red-300 bg-white px-3 py-1.5 text-sm font-medium text-red-800 hover:bg-red-100"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Retry</span>
          </button>
        </div>
      )}

      {!loading && !error && instruments.length === 0 && (
        <div className="rounded-lg border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
          No instruments available in the database. Run the CSV importer first.
        </div>
      )}

      {!loading && !error && instruments.length > 0 && (
        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
          <ul className="divide-y divide-slate-200">
            {instruments.map((instrument) => {
              const isSelected = selectedSymbols.has(instrument.symbol);
              const isPending = pendingSymbols.has(instrument.symbol);

              return (
                <li
                  key={instrument.symbol}
                  className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-slate-900">{instrument.symbol}</span>
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                        {instrument.sector}
                      </span>
                      {isSelected && (
                        <span className="inline-flex items-center gap-1 rounded bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-800">
                          <Check className="h-3 w-3" aria-hidden="true" />
                          Selected
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 truncate text-sm text-slate-600">{instrument.name}</p>
                  </div>

                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => void handleToggle(instrument.symbol, isSelected)}
                    className={`inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-md px-3.5 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                      isSelected
                        ? 'border border-red-200 bg-white text-red-700 hover:bg-red-50'
                        : 'bg-slate-900 text-white hover:bg-slate-800'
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
