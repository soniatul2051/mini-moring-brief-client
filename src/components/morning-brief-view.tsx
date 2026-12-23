'use client';

import Link from 'next/link';
import {
  AlertOctagon,
  AlertTriangle,
  Calendar,
  Info,
  ListChecks,
  RefreshCw,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ApiClientError, fetchBrief } from '@/lib/api';
import type { BriefResponse } from '@/lib/types';
import { BriefCard } from './brief-card';

export function MorningBriefView() {
  const [brief, setBrief] = useState<BriefResponse | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [availableDates, setAvailableDates] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<{ message: string; isDateNotFound: boolean } | null>(null);

  const loadBrief = useCallback(async (dateParam?: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchBrief(dateParam);
      setBrief(data);
      setSelectedDate(data.date);
      setAvailableDates(data.availableDates);
    } catch (err) {
      if (err instanceof ApiClientError) {
        setError({
          message: err.message,
          isDateNotFound: err.status === 404 && Boolean(dateParam),
        });
      } else {
        setError({
          message: 'Unable to load Morning Brief. Please check your connection and try again.',
          isDateNotFound: false,
        });
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadBrief();
  }, [loadBrief]);

  const alertCounts = useMemo(() => {
    const counts = { critical: 0, caution: 0, info: 0 };
    if (!brief) {
      return counts;
    }
    for (const card of brief.cards) {
      for (const flag of card.flags) {
        counts[flag.level] += 1;
      }
    }
    return counts;
  }, [brief]);

  const minDate = availableDates.length > 0 ? availableDates[availableDates.length - 1] : undefined;
  const maxDate = availableDates.length > 0 ? availableDates[0] : undefined;
  const isLatest = Boolean(maxDate && selectedDate === maxDate);

  const handleDateChange = (nextDate: string) => {
    setSelectedDate(nextDate);
    if (nextDate) {
      void loadBrief(nextDate);
    }
  };

  return (
    <section aria-labelledby="brief-heading" className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1
            id="brief-heading"
            className="text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 sm:text-2xl"
          >
            Morning Brief
          </h1>
          <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
            End-of-day watchlist summary and 20-trading-day move signals.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="brief-date-picker" className="sr-only">
            Select trading date
          </label>
          <div className="relative flex items-center">
            <Calendar
              className="pointer-events-none absolute left-2.5 h-4 w-4 text-slate-400 dark:text-slate-500"
              aria-hidden="true"
            />
            <input
              id="brief-date-picker"
              type="date"
              value={selectedDate}
              min={minDate}
              max={maxDate}
              onChange={(e) => handleDateChange(e.target.value)}
              className="h-9 rounded-md border border-slate-300 bg-white pl-8 pr-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>
          {!isLatest && maxDate && (
            <button
              type="button"
              onClick={() => void loadBrief(maxDate)}
              className="h-9 rounded-md border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Latest
            </button>
          )}
        </div>
      </div>

      <div
        aria-label="Brief overview"
        className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5"
      >
        <div className="rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Trading Date</p>
          <p className="mt-0.5 text-base font-semibold tabular-nums text-slate-900 dark:text-slate-100">
            {brief ? brief.date : selectedDate || '—'}
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-900">
          <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
            <ListChecks className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Watchlist</span>
          </p>
          <p className="mt-0.5 text-base font-semibold tabular-nums text-slate-900 dark:text-slate-100">
            {brief ? brief.watchlistCount : '—'}
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-900">
          <p className="flex items-center gap-1.5 text-xs font-medium text-red-700 dark:text-red-400">
            <AlertOctagon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Critical</span>
          </p>
          <p className="mt-0.5 text-base font-semibold tabular-nums text-slate-900 dark:text-slate-100">
            {brief ? alertCounts.critical : '—'}
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-900">
          <p className="flex items-center gap-1.5 text-xs font-medium text-amber-700 dark:text-amber-400">
            <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Caution</span>
          </p>
          <p className="mt-0.5 text-base font-semibold tabular-nums text-slate-900 dark:text-slate-100">
            {brief ? alertCounts.caution : '—'}
          </p>
        </div>

        <div className="col-span-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-900 sm:col-span-1">
          <p className="flex items-center gap-1.5 text-xs font-medium text-blue-700 dark:text-blue-400">
            <Info className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Info</span>
          </p>
          <p className="mt-0.5 text-base font-semibold tabular-nums text-slate-900 dark:text-slate-100">
            {brief ? alertCounts.info : '—'}
          </p>
        </div>
      </div>

      {loading && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3" aria-busy="true">
          {[1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="h-60 animate-pulse rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="h-5 w-24 rounded bg-slate-200 dark:bg-slate-800" />
              <div className="mt-2 h-4 w-40 rounded bg-slate-100 dark:bg-slate-800/70" />
              <div className="mt-6 h-8 w-32 rounded bg-slate-200 dark:bg-slate-800" />
              <div className="mt-6 h-12 w-full rounded bg-slate-100 dark:bg-slate-800/70" />
            </div>
          ))}
        </div>
      )}

      {!loading && error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-900 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
        >
          <p className="font-medium">{error.message}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void loadBrief(selectedDate || undefined)}
              className="inline-flex items-center gap-1.5 rounded-md border border-red-300 bg-white px-3 py-1.5 text-sm font-medium text-red-800 hover:bg-red-100 dark:border-red-800 dark:bg-slate-900 dark:text-red-200 dark:hover:bg-red-950"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Retry</span>
            </button>
            {error.isDateNotFound && maxDate && (
              <button
                type="button"
                onClick={() => void loadBrief(maxDate)}
                className="rounded-md bg-slate-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-slate-200"
              >
                Load latest trading date ({maxDate})
              </button>
            )}
          </div>
        </div>
      )}

      {!loading && !error && brief && brief.cards.length === 0 && (
        <div className="rounded-lg border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Your watchlist is empty
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Select stocks on the Watchlist page to generate your Morning Brief.
          </p>
          <Link
            href="/watchlist"
            className="mt-4 inline-flex items-center rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-slate-200"
          >
            Manage Watchlist
          </Link>
        </div>
      )}

      {!loading && !error && brief && brief.cards.length > 0 && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {brief.cards.map((card) => (
            <BriefCard key={card.symbol} card={card} />
          ))}
        </div>
      )}
    </section>
  );
}
