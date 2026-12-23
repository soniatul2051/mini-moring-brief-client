import { AlertOctagon, AlertTriangle, Info } from 'lucide-react';
import type { BriefFlag, FlagLevel } from '@/lib/types';

const LEVEL_STYLES: Record<FlagLevel, string> = {
  critical:
    'border-red-200 bg-red-50 text-red-800 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300',
  caution:
    'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/50 dark:text-amber-300',
  info:
    'border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-900/60 dark:bg-blue-950/50 dark:text-blue-300',
};

const LEVEL_TEXT: Record<FlagLevel, string> = {
  critical: 'Critical',
  caution: 'Caution',
  info: 'Info',
};

function LevelIcon({ level }: { level: FlagLevel }) {
  if (level === 'critical') {
    return <AlertOctagon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
  }
  if (level === 'caution') {
    return <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
  }
  return <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
}

export function FlagBadge({ flag }: { flag: BriefFlag }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium ${LEVEL_STYLES[flag.level]}`}
    >
      <LevelIcon level={flag.level} />
      <span>{LEVEL_TEXT[flag.level]}:</span>
      <span>{flag.label}</span>
    </span>
  );
}
