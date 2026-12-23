'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BarChart3, ListChecks, Menu, TrendingUp, X } from 'lucide-react';
import { useState } from 'react';
import { ThemeToggle } from './theme-toggle';

export function Header() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const linkClass = (active: boolean) =>
    `inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
      active
        ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-950'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-950/95">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex min-w-0 items-center gap-2 text-base font-semibold tracking-tight text-slate-900 dark:text-slate-100"
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-950">
            <TrendingUp className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="truncate">Mini Morning Brief</span>
        </Link>

        <div className="flex items-center gap-2">
          <nav aria-label="Main navigation" className="hidden items-center gap-1.5 sm:flex">
            <Link href="/" className={linkClass(pathname === '/')}>
              <BarChart3 className="h-4 w-4" aria-hidden="true" />
              <span>Morning Brief</span>
            </Link>
            <Link href="/watchlist" className={linkClass(pathname === '/watchlist')}>
              <ListChecks className="h-4 w-4" aria-hidden="true" />
              <span>Watchlist</span>
            </Link>
          </nav>

          <ThemeToggle />

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 sm:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          id="mobile-nav"
          aria-label="Mobile navigation"
          className="border-t border-slate-200 bg-white px-4 py-2 dark:border-slate-800 dark:bg-slate-950 sm:hidden"
        >
          <div className="flex flex-col gap-1">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className={linkClass(pathname === '/')}
            >
              <BarChart3 className="h-4 w-4" aria-hidden="true" />
              <span>Morning Brief</span>
            </Link>
            <Link
              href="/watchlist"
              onClick={() => setMobileMenuOpen(false)}
              className={linkClass(pathname === '/watchlist')}
            >
              <ListChecks className="h-4 w-4" aria-hidden="true" />
              <span>Watchlist</span>
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
