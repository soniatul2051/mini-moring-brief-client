import type { BriefResponse, Instrument, WatchlistItem } from './types';

function getApiBaseUrl(): string {
  const url = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
  return url.replace(/\/+$/, '');
}

export class ApiClientError extends Error {
  public readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
    this.name = 'ApiClientError';
  }
}

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    cache: 'no-store',
  });

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    try {
      const data = (await response.json()) as { error?: { message?: string } };
      if (data.error?.message) {
        message = data.error.message;
      }
    } catch {
      // Ignore JSON parse errors on non-JSON error responses.
    }
    throw new ApiClientError(response.status, message);
  }

  return (await response.json()) as T;
}

export async function fetchBrief(date?: string): Promise<BriefResponse> {
  const query = date ? `?date=${encodeURIComponent(date)}` : '';
  return requestJson<BriefResponse>(`/brief${query}`);
}

export async function fetchInstruments(): Promise<Instrument[]> {
  const data = await requestJson<{ instruments: Instrument[] }>('/instruments');
  return data.instruments;
}

export async function fetchWatchlist(): Promise<WatchlistItem[]> {
  const data = await requestJson<{ watchlist: WatchlistItem[] }>('/watchlist');
  return data.watchlist;
}

export async function addToWatchlist(symbol: string): Promise<WatchlistItem> {
  const data = await requestJson<{ item: WatchlistItem }>('/watchlist', {
    method: 'POST',
    body: JSON.stringify({ symbol }),
  });
  return data.item;
}

export async function removeFromWatchlist(symbol: string): Promise<void> {
  await requestJson<{ symbol: string; removed: boolean }>(
    `/watchlist/${encodeURIComponent(symbol)}`,
    { method: 'DELETE' }
  );
}
