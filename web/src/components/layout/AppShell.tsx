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
  ChevronRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface NavItem {
  title: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  step: string;
  badge?: string;
}

export const NAV_ITEMS: NavItem[] = [
  {
    title: 'Overview',
    href: '/dashboard',
    icon: BarChart3,
    step: '01',
  },
  {
    title: 'Country Explorer',
    href: '/explore',
    icon: Compass,
    step: '02',
  },
  {
    title: 'Priorities',
    href: '/priorities',
    icon: AlertCircle,
    step: '03',
  },
  {
    title: 'Learning',
    href: '/learning',
    icon: GraduationCap,
    step: '04',
  },
  {
    title: 'Resource Planner',
    href: '/planner',
    icon: Calculator,
    step: '05',
  },
  {
    title: 'Methodology',
    href: '/methodology',
    icon: FileText,
    step: 'Ethics',
  },
];

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const menuButton = React.useRef<HTMLButtonElement>(null);

  // Close mobile menu on Escape key
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false);
        menuButton.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  // Close mobile menu on route change
  React.useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  // Find active navigation item
  const currentNavItem = NAV_ITEMS.find((item) =>
    pathname === item.href || (item.href !== '/' && pathname?.startsWith(`${item.href}/`))
  );

  return (
    <div className="min-h-[100dvh] flex flex-col bg-paper text-charcoal">
      {/* 64px Top Bar */}
      <header className="h-[64px] border-b border-whisper-rule bg-surface sticky top-0 z-40 px-4 md:px-8 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            type="button"
            ref={menuButton}
            className="md:hidden p-2 rounded text-secondary-ink hover:text-charcoal hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>

          <Link
            href="/"
            className="flex items-center gap-2 text-charcoal hover:text-forest transition-colors"
          >
            <span className="tracking-tight text-lg sm:text-xl font-bold">EduPulse 12</span>
            <span className="hidden xl:inline-block text-xs font-normal text-secondary-ink border-l border-whisper-rule pl-2">
              Education and resource planning
            </span>
          </Link>

          {currentNavItem && (
            <div className="hidden lg:flex items-center gap-1.5 text-xs text-secondary-ink pl-2 border-l border-whisper-rule">
              <span>Platform</span>
              <ChevronRight className="w-3.5 h-3.5 text-strong-rule" aria-hidden="true" />
              <span className="font-medium text-charcoal">{currentNavItem.title}</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3 text-xs font-mono text-secondary-ink">
          <span className="hidden sm:inline-flex items-center gap-1.5 bg-paper px-2.5 py-1 rounded border border-whisper-rule">
            <span className="w-1.5 h-1.5 rounded-full bg-forest" aria-hidden="true" />
            SDG 12 &bull; SDG 4
          </span>
          <span className="bg-paper px-2 py-1 rounded border border-whisper-rule">
            SDG 12
          </span>
        </div>
      </header>

      {/* Main Container */}
      <div className="flex-1 flex w-full max-w-content mx-auto">
        {/* 232px Desktop Sidebar */}
        <aside className="hidden md:flex flex-col justify-between w-[232px] shrink-0 border-r border-whisper-rule bg-surface/40 px-2.5 py-4">
          <div className="space-y-6">
            <div>
              <p className="px-2.5 pb-2 text-[11px] font-semibold uppercase tracking-wider text-secondary-ink">
                Explore EduPulse
              </p>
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
                        'flex items-center justify-between px-2.5 py-2 text-sm rounded transition-colors group',
                        isActive
                          ? 'bg-forest-selected text-forest font-semibold border-l-2 border-forest pl-2'
                          : 'text-secondary-ink hover:text-charcoal hover:bg-paper'
                      )}
                      aria-current={isActive ? 'page' : undefined}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <Icon className={cn('w-4 h-4 shrink-0', isActive ? 'text-forest' : 'text-secondary-ink group-hover:text-charcoal')} />
                        <span className="whitespace-nowrap">{item.title}</span>
                      </div>
                      {item.badge ? (
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-forest text-white shrink-0 whitespace-nowrap">
                          {item.badge}
                        </span>
                      ) : (
                        <span className="text-[10px] font-mono text-secondary-ink/70 shrink-0">
                          {item.step}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </nav>
            </div>

            <div className="px-3 pt-3 border-t border-whisper-rule space-y-1.5 text-xs text-secondary-ink">
              <p className="font-semibold text-charcoal">About the evidence</p>
              <p className="text-[11px] leading-relaxed text-secondary-ink">
                Historical education data helps inform planning. Textbook scenarios are hypothetical.
              </p>
            </div>
          </div>

          <div className="px-3 pt-4 border-t border-whisper-rule text-[11px] text-secondary-ink font-mono">
            Historical evidence · 2015–2020
          </div>
        </aside>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div
            className="md:hidden fixed inset-0 top-[64px] z-50 bg-charcoal/30 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          >
            <nav
              className="w-64 max-w-[80vw] h-full bg-surface border-r border-whisper-rule p-4 space-y-2 shadow-xl overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
              id="mobile-navigation"
              aria-label="Mobile navigation"
            >
              <p className="px-3 text-xs font-semibold uppercase tracking-wider text-secondary-ink">
                Explore EduPulse
              </p>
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
                      'flex items-center justify-between px-3 py-2.5 text-sm rounded transition-colors',
                      isActive
                        ? 'bg-forest-selected text-forest font-semibold border-l-2 border-forest pl-2.5'
                        : 'text-secondary-ink hover:text-charcoal hover:bg-paper'
                    )}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.title}</span>
                    </div>
                    <span className="text-[10px] font-mono text-secondary-ink">
                      {item.step}
                    </span>
                  </Link>
                );
              })}
            </nav>
          </div>
        )}

        {/* Content Area */}
        <main
          id="main-content"
          className="flex-1 p-4 sm:p-6 md:p-8 min-w-0"
          tabIndex={-1}
        >
          {children}
        </main>
      </div>

      {/* Accessible Editorial Footer */}
      <footer className="border-t border-whisper-rule bg-surface py-6 px-4 md:px-8 text-xs text-secondary-ink">
        <div className="max-w-content mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>
            EduPulse 12 &copy; 2026 &bull; Responsible Consumption & Production (SDG 12) &bull; Quality Education (SDG 4).
          </p>
          <div className="flex items-center gap-4 text-xs">
            <Link href="/methodology" className="hover:text-forest underline underline-offset-2">
              Research Transparency & Limitations
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
