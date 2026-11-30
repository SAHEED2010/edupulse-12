'use client';

import * as React from 'react';
import Link from 'next/link';
import { Search, ArrowRight, X, AlertTriangle, ShieldCheck, HelpCircle } from 'lucide-react';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { Priority, Entity } from '@/types/data-contract';

interface PrioritiesClientProps {
  priorities: Priority[];
  entities: Entity[];
}

interface RankedPriority extends Priority {
  canonicalRank?: number;
}

type TabKey = 'comparable' | 'provisional' | 'unavailable';

export function PrioritiesClient({ priorities, entities }: PrioritiesClientProps) {
  const [activeTab, setActiveTab] = React.useState<TabKey>('comparable');
  const [searchQuery, setSearchQuery] = React.useState('');
  const [tierFilter, setTierFilter] = React.useState<string>('all');
  const [currentPage, setCurrentPage] = React.useState(1);
  const pageSize = 20;
  const tabListRef = React.useRef<HTMLDivElement>(null);

  // Entity map
  const entityMap = React.useMemo(() => {
    const map = new Map<string, string>();
    for (const e of entities) {
      map.set(e.code.toUpperCase(), e.name);
    }
    return map;
  }, [entities]);

  // Comparable cohort: sorted strictly by score descending and assigned canonical 1-based ranks
  // Invariant: original rank is preserved across all searching, filtering, and pagination.
  const comparableList = React.useMemo<RankedPriority[]>(() => {
    return priorities
      .filter((p) => p.status === 'comparable')
      .sort((a, b) => (b.score ?? 0) - (a.score ?? 0))
      .map((item, index) => ({
        ...item,
        canonicalRank: index + 1,
      }));
  }, [priorities]);

  // Provisional cohort (1 or 2 dimensions): sorted alphabetically by entity name
  const provisionalList = React.useMemo<RankedPriority[]>(() => {
    return priorities
      .filter((p) => p.status === 'provisional')
      .sort((a, b) => {
        const nameA = entityMap.get(a.entityCode.toUpperCase()) ?? a.entityCode;
        const nameB = entityMap.get(b.entityCode.toUpperCase()) ?? b.entityCode;
        return nameA.localeCompare(nameB);
      });
  }, [priorities, entityMap]);

  // Unavailable cohort (0 dimensions): sorted alphabetically
  const unavailableList = React.useMemo<RankedPriority[]>(() => {
    return priorities
      .filter((p) => p.status === 'unavailable')
      .sort((a, b) => {
        const nameA = entityMap.get(a.entityCode.toUpperCase()) ?? a.entityCode;
        const nameB = entityMap.get(b.entityCode.toUpperCase()) ?? b.entityCode;
        return nameA.localeCompare(nameB);
      });
  }, [priorities, entityMap]);

  // Dynamically derive available tiers from the comparable cohort
  const availableTiers = React.useMemo(() => {
    const tiers = new Set<string>();
    for (const p of comparableList) {
      if (p.tier) tiers.add(p.tier);
    }
    return Array.from(tiers);
  }, [comparableList]);

  // Select list based on active tab
  const currentList = React.useMemo(() => {
    if (activeTab === 'comparable') return comparableList;
    if (activeTab === 'provisional') return provisionalList;
    return unavailableList;
  }, [activeTab, comparableList, provisionalList, unavailableList]);

  // Filter based on search query and dynamic tier selection
  const filtered = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return currentList.filter((item) => {
      const name = entityMap.get(item.entityCode.toUpperCase()) ?? item.entityCode;
      const matchesSearch =
        !q ||
        name.toLowerCase().includes(q) ||
        item.entityCode.toLowerCase().includes(q);

      const matchesTier =
        activeTab !== 'comparable' ||
        tierFilter === 'all' ||
        item.tier === tierFilter;

      return matchesSearch && matchesTier;
    });
  }, [currentList, searchQuery, tierFilter, activeTab, entityMap]);

  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, tierFilter, activeTab]);

  const totalPages = Math.ceil(filtered.length / pageSize) || 1;
  const paginated = React.useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, currentPage, pageSize]);

  // Keyboard navigation for accessible tabs (Left/Right arrows)
  const tabsList: TabKey[] = React.useMemo(() => {
    const tabs: TabKey[] = ['comparable', 'provisional'];
    if (unavailableList.length > 0) {
      tabs.push('unavailable');
    }
    return tabs;
  }, [unavailableList.length]);

  const handleTabKeyDown = (e: React.KeyboardEvent, currentKey: TabKey) => {
    const currentIndex = tabsList.indexOf(currentKey);
    let nextIndex = -1;

    if (e.key === 'ArrowRight') {
      e.preventDefault();
      nextIndex = (currentIndex + 1) % tabsList.length;
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      nextIndex = (currentIndex - 1 + tabsList.length) % tabsList.length;
    }

    if (nextIndex >= 0) {
      const nextKey = tabsList[nextIndex];
      setActiveTab(nextKey);
      setTierFilter('all');
      const nextBtn = tabListRef.current?.querySelector<HTMLButtonElement>(`#tab-${nextKey}`);
      nextBtn?.focus();
    }
  };

  return (
    <div className="space-y-6">
      {/* Accessible Tab Switcher */}
      <div
        ref={tabListRef}
        role="tablist"
        aria-label="Priority evaluation cohorts"
        className="flex flex-wrap border-b border-whisper-rule"
      >
        <button
          id="tab-comparable"
          role="tab"
          aria-selected={activeTab === 'comparable'}
          aria-controls="panel-priorities"
          tabIndex={activeTab === 'comparable' ? 0 : -1}
          onKeyDown={(e) => handleTabKeyDown(e, 'comparable')}
          onClick={() => {
            setActiveTab('comparable');
            setTierFilter('all');
          }}
          className={`px-2 sm:px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors flex items-center gap-2 ${
            activeTab === 'comparable'
              ? 'border-forest text-forest font-semibold'
              : 'border-transparent text-secondary-ink hover:text-charcoal'
          }`}
        >
          <span>Complete data</span>
          <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-paper border border-whisper-rule">
            {comparableList.length}
          </span>
        </button>

        <button
          id="tab-provisional"
          role="tab"
          aria-selected={activeTab === 'provisional'}
          aria-controls="panel-priorities"
          tabIndex={activeTab === 'provisional' ? 0 : -1}
          onKeyDown={(e) => handleTabKeyDown(e, 'provisional')}
          onClick={() => {
            setActiveTab('provisional');
            setTierFilter('all');
          }}
          className={`px-2 sm:px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors flex items-center gap-2 ${
            activeTab === 'provisional'
              ? 'border-forest text-forest font-semibold'
              : 'border-transparent text-secondary-ink hover:text-charcoal'
          }`}
        >
          <span>Partial data</span>
          <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-paper border border-whisper-rule">
            {provisionalList.length}
          </span>
        </button>

        {unavailableList.length > 0 && (
          <button
            id="tab-unavailable"
            role="tab"
            aria-selected={activeTab === 'unavailable'}
            aria-controls="panel-priorities"
            tabIndex={activeTab === 'unavailable' ? 0 : -1}
            onKeyDown={(e) => handleTabKeyDown(e, 'unavailable')}
            onClick={() => {
              setActiveTab('unavailable');
              setTierFilter('all');
            }}
            className={`px-2 sm:px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors flex items-center gap-2 ${
              activeTab === 'unavailable'
                ? 'border-forest text-forest font-semibold'
                : 'border-transparent text-secondary-ink hover:text-charcoal'
            }`}
          >
            <span>Unavailable</span>
            <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-paper border border-whisper-rule">
              {unavailableList.length}
            </span>
          </button>
        )}
      </div>

      {/* Cohort Methodology & Guardrail Banner */}
      {activeTab === 'comparable' ? (
        <div className="p-3.5 rounded bg-[#EAF3EE] border border-[#BBDAC7] text-xs text-status-complete flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-status-complete" aria-hidden="true" />
          <div>
            <strong className="font-semibold text-charcoal">Complete evidence: </strong>
            These {comparableList.length} countries and territories have all three indicators: learning shortfall, share without formal education and out-of-school child counts. Larger populations can influence the count component. Scores are relative to this group.
          </div>
        </div>
      ) : activeTab === 'provisional' ? (
        <div className="p-3.5 rounded bg-[#FEF3C7] border border-[#FCD34D] text-xs text-status-caution flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-status-caution" aria-hidden="true" />
          <div>
            <strong className="font-semibold text-charcoal">Incomplete evidence: </strong>
            These {provisionalList.length} entities lack one or more required indicators ({provisionalList.filter(p => p.available === 2).length} with 2/3 dimensions, {provisionalList.filter(p => p.available === 1).length} with 1/3 dimensions). In accordance with the documented methodology, provisional entities are never ranked directly against complete entities, as partial composite scores would produce misleading policy priorities.
          </div>
        </div>
      ) : (
        <div className="p-3.5 rounded bg-paper border border-whisper-rule text-xs text-secondary-ink flex items-start gap-2.5">
          <HelpCircle className="w-4 h-4 shrink-0 mt-0.5 text-secondary-ink" aria-hidden="true" />
          <div>
            <strong className="font-semibold text-charcoal">Unavailable Assessments: </strong>
            These {unavailableList.length} entities have 0 observed dimensions in the baseline period. Multi-criteria need assessment cannot be computed without verified baseline indicator data.
          </div>
        </div>
      )}

      <p className="text-xs text-secondary-ink">The three component indices use a 0–100 scale, not percentages of children. They are equally weighted in the overall score.</p>
      {/* Controls Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-secondary-ink pointer-events-none" aria-hidden="true" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search country or code..."
            aria-label="Search countries by name or ISO code"
            className="w-full pl-9 pr-8 py-2 text-sm bg-surface border border-whisper-rule rounded focus:outline-none focus:ring-2 focus:ring-forest focus:border-forest text-charcoal placeholder:text-secondary-ink"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              aria-label="Clear search query"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-secondary-ink hover:text-charcoal p-0.5"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        {activeTab === 'comparable' && availableTiers.length > 0 && (
          <select
            value={tierFilter}
            onChange={(e) => setTierFilter(e.target.value)}
            aria-label="Filter by priority tier"
            className="text-xs bg-surface border border-whisper-rule rounded px-2.5 py-2 text-charcoal focus:outline-none focus:ring-1 focus:ring-forest"
          >
            <option value="all">All Tiers ({comparableList.length})</option>
            {availableTiers.map((tier) => {
              const count = comparableList.filter((p) => p.tier === tier).length;
              return (
                <option key={tier} value={tier}>
                  {tier} ({count})
                </option>
              );
            })}
          </select>
        )}
      </div>

      {/* Tab Panel & Table */}
      <div
        id="panel-priorities"
        role="tabpanel"
        aria-labelledby={`tab-${activeTab}`}
      >
        {filtered.length === 0 ? (
          <div className="rounded border border-whisper-rule bg-surface p-12 text-center text-sm text-secondary-ink">
            No records match your query.
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[70px]">Rank</TableHead>
                <TableHead className="w-[200px]">Entity</TableHead>
                <TableHead className="w-[70px]">ISO</TableHead>
                <TableHead className="w-[150px]">Priority Status</TableHead>
                <TableHead className="text-right w-[110px]">Score (0–100)</TableHead>
                <TableHead className="text-right">Learning index</TableHead>
                <TableHead className="text-right">Access index</TableHead>
                <TableHead className="text-right">Out-of-school index</TableHead>
                <TableHead className="w-[80px] text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginated.map((item) => {
                const countryName = entityMap.get(item.entityCode.toUpperCase()) ?? item.entityCode;

                return (
                  <TableRow key={item.entityCode} className="hover:bg-paper/60 transition-colors">
                    <TableCell className="font-mono text-xs font-semibold text-secondary-ink">
                      {item.canonicalRank ? (
                        <span>#{item.canonicalRank}</span>
                      ) : (
                        <span className="text-secondary-ink/60" title="Provisional/unavailable records are not ranked">—</span>
                      )}
                    </TableCell>
                    <TableCell className="font-medium text-charcoal">
                      <Link
                        href={`/explore/${item.entityCode.toLowerCase()}`}
                        className="hover:text-forest transition-colors font-semibold"
                      >
                        {countryName}
                      </Link>
                    </TableCell>
                    <TableCell className="font-mono text-xs text-secondary-ink">
                      {item.entityCode}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          item.status === 'comparable'
                            ? item.tier === 'Critical Priority'
                              ? 'critical'
                              : item.tier === 'High Priority'
                              ? 'caution'
                              : 'default'
                            : 'unavailable'
                        }
                      >
                        {item.status === 'comparable'
                          ? (item.tier ?? 'Comparable')
                          : item.status === 'provisional'
                          ? `Provisional (${item.available}/3)`
                          : 'Unavailable (0/3)'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs font-bold tabular-nums text-charcoal">
                      {item.score !== null ? (
                        item.score.toFixed(1)
                      ) : (
                        <span className="text-secondary-ink font-normal" title="Score not calculated due to incomplete indicator coverage">—</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs tabular-nums text-secondary-ink">
                      {item.components.learning_deficit_norm !== null
                        ? `${(item.components.learning_deficit_norm * 100).toFixed(1)}`
                        : '—'}
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs tabular-nums text-secondary-ink">
                      {item.components.no_formal_edu_norm !== null
                        ? `${(item.components.no_formal_edu_norm * 100).toFixed(1)}`
                        : '—'}
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs tabular-nums text-secondary-ink">
                      {item.components.oos_burden_norm !== null
                        ? `${(item.components.oos_burden_norm * 100).toFixed(1)}`
                        : '—'}
                    </TableCell>
                    <TableCell className="text-right">
                      <Link
                        href={`/explore/${item.entityCode.toLowerCase()}`}
                        className="inline-flex items-center gap-1 text-xs font-medium text-forest hover:underline"
                      >
                        View <ArrowRight className="w-3 h-3" aria-hidden="true" />
                      </Link>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </div>

      {/* Accessible Pagination Controls */}
      {totalPages > 1 && (
        <nav aria-label="Priorities pagination" className="flex items-center justify-between pt-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            aria-label="Go to previous page"
          >
            Previous
          </Button>
          <span className="text-xs text-secondary-ink">
            Page {currentPage} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            aria-label="Go to next page"
          >
            Next
          </Button>
        </nav>
      )}
    </div>
  );
}
