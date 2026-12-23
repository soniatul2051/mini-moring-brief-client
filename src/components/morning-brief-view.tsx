'use client';

import Link from 'next/link';
import { Calendar, RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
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
    <section aria-labelledby="brief-heading" className="space-y-6">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 id="brief-heading" className="text-2xl font-semibold tracking-tight text-slate-900">
            Morning Brief
          </h1>
          <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600">
            <span>
              Data date:{' '}
              <strong className="font-medium text-slate-900">
                {brief ? brief.date : selectedDate || '—'}
              </strong>
            </span>
            <span>
              Watchlist stocks:{' '}
              <strong className="font-medium text-slate-900">
                {brief ? brief.watchlistCount : '—'}
              </strong>
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="brief-date-picker" className="sr-only">
            Select trading date
          </label>
          <div className="relative flex items-center">
            <Calendar
              className="pointer-events-none absolute left-2.5 h-4 w-4 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="brief-date-picker"
              type="date"
              value={selectedDate}
              min={minDate}
              max={maxDate}
              onChange={(e) => handleDateChange(e.target.value)}
              className="h-10 rounded-md border border-slate-300 bg-white pl-8 pr-3 text-sm text-slate-900 focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-500"
            />
          </div>
          {!isLatest && maxDate && (
            <button
              type="button"
              onClick={() => void loadBrief(maxDate)}
              className="h-10 rounded-md border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Latest
            </button>
          )}
        </div>
      </div>

      {loading && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3" aria-busy="true">
          {[1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="h-56 animate-pulse rounded-lg border border-slate-200 bg-white p-4"
            >
              <div className="h-5 w-24 rounded bg-slate-200" />
              <div className="mt-2 h-4 w-40 rounded bg-slate-100" />
              <div className="mt-6 h-8 w-32 rounded bg-slate-200" />
              <div className="mt-6 h-4 w-full rounded bg-slate-100" />
            </div>
          ))}
        </div>
      )}

      {!loading && error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-900"
        >
          <p className="font-medium">{error.message}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void loadBrief(selectedDate || undefined)}
              className="inline-flex items-center gap-1.5 rounded-md border border-red-300 bg-white px-3 py-1.5 text-sm font-medium text-red-800 hover:bg-red-100"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Retry</span>
            </button>
            {error.isDateNotFound && maxDate && (
              <button
                type="button"
                onClick={() => void loadBrief(maxDate)}
                className="rounded-md bg-slate-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-slate-800"
              >
                Load latest trading date ({maxDate})
              </button>
            )}
          </div>
        </div>
      )}

      {!loading && !error && brief && brief.cards.length === 0 && (
        <div className="rounded-lg border border-slate-200 bg-white p-8 text-center">
          <h2 className="text-base font-semibold text-slate-900">Your watchlist is empty</h2>
          <p className="mt-1 text-sm text-slate-600">
            Select stocks on the Watchlist page to generate your Morning Brief.
          </p>
          <Link
            href="/watchlist"
            className="mt-4 inline-flex items-center rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
          >
            Manage Watchlist
          </Link>
        </div>
      )}

      {!loading && !error && brief && brief.cards.length > 0 && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {brief.cards.map((card) => (
            <BriefCard key={card.symbol} card={card} />
          ))}
        </div>
      )}
    </section>
  );
}
