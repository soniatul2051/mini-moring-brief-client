'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BarChart3, ListChecks } from 'lucide-react';

export function Header() {
  const pathname = usePathname();

  const linkClass = (active: boolean) =>
    `inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
      active
        ? 'bg-slate-900 text-white'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="text-base font-semibold tracking-tight text-slate-900">
          Mini Morning Brief
        </Link>
        <nav aria-label="Main navigation" className="flex items-center gap-2">
          <Link href="/" className={linkClass(pathname === '/')}>
            <BarChart3 className="h-4 w-4" aria-hidden="true" />
            <span>Morning Brief</span>
          </Link>
          <Link href="/watchlist" className={linkClass(pathname === '/watchlist')}>
            <ListChecks className="h-4 w-4" aria-hidden="true" />
            <span>Watchlist</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
