import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';
import { formatInrPrice, formatSignedPct, formatVolumeRatio } from '@/lib/format';
import type { FlagLevel, StockBriefCard } from '@/lib/types';
import { FlagBadge } from './flag-badge';

function getDayChangeStyle(value: number | null): string {
  if (value === null || value === 0) {
    return 'text-slate-500 dark:text-slate-400';
  }
  return value > 0
    ? 'text-emerald-700 dark:text-emerald-400'
    : 'text-red-700 dark:text-red-400';
}

function getCardTopBorder(card: StockBriefCard): string {
  const levels = new Set<FlagLevel>(card.flags.map((f) => f.level));
  if (levels.has('critical')) {
    return 'border-t-2 border-t-red-600 dark:border-t-red-500';
  }
  if (levels.has('caution')) {
    return 'border-t-2 border-t-amber-500 dark:border-t-amber-400';
  }
  if (levels.has('info')) {
    return 'border-t-2 border-t-blue-600 dark:border-t-blue-500';
  }
  return '';
}

function DayChangeIcon({ value }: { value: number | null }) {
  if (value === null || value === 0) {
    return <Minus className="h-4 w-4 shrink-0" aria-hidden="true" />;
  }
  return value > 0 ? (
    <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
  ) : (
    <ArrowDownRight className="h-4 w-4 shrink-0" aria-hidden="true" />
  );
}

export function BriefCard({ card }: { card: StockBriefCard }) {
  return (
    <article
      className={`flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 ${getCardTopBorder(card)}`}
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-base font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              {card.symbol}
            </h2>
            <p className="truncate text-sm text-slate-600 dark:text-slate-400">{card.name}</p>
          </div>
          <span className="shrink-0 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
            {card.sector}
          </span>
        </div>

        <div className="mt-4 flex items-baseline justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Close
            </p>
            <p className="mt-0.5 text-xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
              {formatInrPrice(card.close)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Day Change
            </p>
            <p
              className={`mt-0.5 inline-flex items-center justify-end gap-0.5 text-lg font-semibold tabular-nums ${getDayChangeStyle(card.dayChangePct)}`}
            >
              <DayChangeIcon value={card.dayChangePct} />
              <span>{formatSignedPct(card.dayChangePct)}</span>
            </p>
          </div>
        </div>

        <dl className="mt-3 grid grid-cols-3 gap-2 rounded-md border border-slate-100 bg-slate-50/70 p-2.5 text-sm dark:border-slate-800 dark:bg-slate-950/50">
          <div className="min-w-0">
            <dt className="truncate text-xs text-slate-500 dark:text-slate-400">Vol Ratio</dt>
            <dd className="mt-0.5 font-medium tabular-nums text-slate-800 dark:text-slate-200">
              {formatVolumeRatio(card.volumeRatio)}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="truncate text-xs text-slate-500 dark:text-slate-400">20D High</dt>
            <dd className="mt-0.5 font-medium tabular-nums text-slate-800 dark:text-slate-200">
              {formatInrPrice(card.prev20High)}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="truncate text-xs text-slate-500 dark:text-slate-400">20D Low</dt>
            <dd className="mt-0.5 font-medium tabular-nums text-slate-800 dark:text-slate-200">
              {formatInrPrice(card.prev20Low)}
            </dd>
          </div>
        </dl>

        {card.flags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5" aria-label="Stock flags">
            {card.flags.map((flag) => (
              <FlagBadge key={flag.code} flag={flag} />
            ))}
          </div>
        )}

        {card.statusMessage && (
          <p className="mt-3 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300">
            {card.statusMessage}
          </p>
        )}
      </div>

      <p className="mt-4 border-t border-slate-100 pt-3 text-sm leading-relaxed text-slate-700 dark:border-slate-800 dark:text-slate-300">
        {card.sentence}
      </p>
    </article>
  );
}
