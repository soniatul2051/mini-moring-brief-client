import { formatInrPrice, formatSignedPct, formatVolumeRatio } from '@/lib/format';
import type { StockBriefCard } from '@/lib/types';
import { FlagBadge } from './flag-badge';

function getDayChangeColor(value: number | null): string {
  if (value === null || value === 0) {
    return 'text-slate-500';
  }
  return value > 0 ? 'text-emerald-700' : 'text-red-700';
}

export function BriefCard({ card }: { card: StockBriefCard }) {
  return (
    <article className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">{card.symbol}</h2>
            <p className="text-sm text-slate-600">{card.name}</p>
          </div>
          <span className="shrink-0 rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
            {card.sector}
          </span>
        </div>

        <div className="mt-4 flex items-baseline justify-between border-t border-slate-100 pt-3">
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500">Close</p>
            <p className="text-xl font-semibold tabular-nums text-slate-900">
              {formatInrPrice(card.close)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs uppercase tracking-wide text-slate-500">Day Change</p>
            <p className={`text-lg font-semibold tabular-nums ${getDayChangeColor(card.dayChangePct)}`}>
              {formatSignedPct(card.dayChangePct)}
            </p>
          </div>
        </div>

        <dl className="mt-3 grid grid-cols-3 gap-2 border-t border-slate-100 pt-3 text-sm">
          <div>
            <dt className="text-xs text-slate-500">Vol Ratio</dt>
            <dd className="font-medium tabular-nums text-slate-800">
              {formatVolumeRatio(card.volumeRatio)}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">20D High</dt>
            <dd className="font-medium tabular-nums text-slate-800">
              {formatInrPrice(card.prev20High)}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">20D Low</dt>
            <dd className="font-medium tabular-nums text-slate-800">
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
          <p className="mt-3 rounded border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700">
            {card.statusMessage}
          </p>
        )}
      </div>

      <p className="mt-4 border-t border-slate-100 pt-3 text-sm leading-relaxed text-slate-700">
        {card.sentence}
      </p>
    </article>
  );
}
