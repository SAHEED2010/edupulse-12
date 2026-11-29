'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BarChart3,
  Compass,
  GraduationCap,
  Calculator,
  FileText,
  AlertCircle,
  Menu,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface NavItem {
  title: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  description?: string;
}

export const NAV_ITEMS: NavItem[] = [
  {
    title: 'Overview',
    href: '/dashboard',
    icon: BarChart3,
    description: 'Global baseline & education access metrics',
  },
  {
    title: 'Explorer',
    href: '/explore',
    icon: Compass,
    description: 'Country profiles & historical indicators',
  },
  {
    title: 'Priorities',
    href: '/priorities',
    icon: AlertCircle,
    description: 'Comparable & provisional priority cohorts',
  },
  {
    title: 'Learning',
    href: '/learning',
    icon: GraduationCap,
    description: 'Learning-adjusted years & model insights',
  },
  {
    title: 'Resource Planner',
    href: '/planner',
    icon: Calculator,
    description: 'Sustainable material allocation & scenario modeling',
  },
  {
    title: 'Methodology',
    href: '/methodology',
    icon: FileText,
    description: 'Data provenance, definitions & research limitations',
  },
];

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  // Close mobile menu on escape key
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  // Close mobile menu on route change
  React.useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  return (
    <div className="min-h-[100dvh] flex flex-col bg-paper text-charcoal">
      {/* 64px Top Bar */}
      <header className="h-[64px] border-b border-whisper-rule bg-surface sticky top-0 z-40 px-4 md:px-8 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            className="md:hidden p-2 rounded text-secondary-ink hover:text-charcoal hover:bg-paper focus:outline-none focus:ring-2 focus:ring-forest"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
          <Link
            href="/"
            className="flex items-baseline gap-2 font-semibold text-lg text-charcoal hover:text-forest transition-colors"
          >
            <span className="tracking-tight text-xl font-bold">EduPulse 12</span>
            <span className="hidden sm:inline-block text-xs font-normal text-secondary-ink border-l border-whisper-rule pl-2">
              Educational Intelligence & Sustainable Allocation
            </span>
          </Link>
        </div>

        <div className="flex items-center gap-4 text-xs font-mono text-secondary-ink">
          <span className="hidden md:inline-block bg-paper px-2 py-1 rounded border border-whisper-rule">
            SDG 12 + SDG 4
          </span>
          <span className="bg-paper px-2 py-1 rounded border border-whisper-rule">
            v1.0.0
          </span>
        </div>
      </header>

      {/* Main Container */}
      <div className="flex-1 flex w-full max-w-content mx-auto">
        {/* 232px Desktop Sidebar */}
        <aside className="hidden md:block w-[232px] shrink-0 border-r border-whisper-rule bg-surface/50 p-4">
          <nav className="space-y-1" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => {
              const isActive =
                item.href === '/'
                  ? pathname === '/'
                  : pathname === item.href || pathname?.startsWith(`${item.href}/`);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-2.5 px-3 py-2 text-sm rounded transition-colors',
                    isActive
                      ? 'bg-forest-selected text-forest font-semibold border-l-2 border-forest pl-2.5'
                      : 'text-secondary-ink hover:text-charcoal hover:bg-paper'
                  )}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.title}</span>
                </Link>
              );
            })}
          </nav>

          <div className="mt-8 pt-4 border-t border-whisper-rule px-3 text-xs text-secondary-ink space-y-2">
            <p className="font-semibold text-charcoal">Design & Scope</p>
            <p className="leading-relaxed">
              Analytical decision-support platform for NGOs and planning authorities. Offline data architecture.
            </p>
          </div>
        </aside>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div
            className="md:hidden fixed inset-0 top-[64px] z-50 bg-charcoal/20 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          >
            <nav
              className="w-64 max-w-[80vw] h-full bg-surface border-r border-whisper-rule p-4 space-y-1 shadow-lg"
              onClick={(e) => e.stopPropagation()}
              aria-label="Mobile navigation"
            >
              <div className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-secondary-ink">
                Navigation
              </div>
              {NAV_ITEMS.map((item) => {
                const isActive =
                  item.href === '/'
                    ? pathname === '/'
                    : pathname === item.href || pathname?.startsWith(`${item.href}/`);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      'flex items-center gap-2.5 px-3 py-2.5 text-sm rounded transition-colors',
                      isActive
                        ? 'bg-forest-selected text-forest font-semibold border-l-2 border-forest pl-2.5'
                        : 'text-secondary-ink hover:text-charcoal hover:bg-paper'
                    )}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.title}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        )}

        {/* Content Area */}
        <main
          id="main-content"
          className="flex-1 p-4 md:p-8 min-w-0"
          tabIndex={-1}
        >
          {children}
        </main>
      </div>

      {/* Accessible Footer */}
      <footer className="border-t border-whisper-rule bg-surface py-6 px-4 md:px-8 text-xs text-secondary-ink">
        <div className="max-w-content mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>
            EduPulse 12 &copy; 2026. Aligned with UN SDG 12 (Responsible Consumption) & SDG 4 (Quality Education).
          </p>
          <div className="flex items-center gap-4">
            <Link href="/methodology" className="hover:text-forest underline underline-offset-2">
              Research Methodology & Limitations
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
