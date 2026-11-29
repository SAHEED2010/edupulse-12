'use client';

import * as React from 'react';
import Link from 'next/link';
import { Search, ArrowRight, X, AlertTriangle, ShieldCheck } from 'lucide-react';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { Priority, Entity } from '@/types/data-contract';

interface PrioritiesClientProps {
  priorities: Priority[];
  entities: Entity[];
}

export function PrioritiesClient({ priorities, entities }: PrioritiesClientProps) {
  const [activeTab, setActiveTab] = React.useState<'comparable' | 'provisional'>('comparable');
  const [searchQuery, setSearchQuery] = React.useState('');
  const [tierFilter, setTierFilter] = React.useState<'all' | 'critical' | 'high' | 'moderate'>('all');
  const [currentPage, setCurrentPage] = React.useState(1);
  const pageSize = 20;

  // Entity map
  const entityMap = React.useMemo(() => {
    const map = new Map<string, string>();
    for (const e of entities) {
      map.set(e.code.toUpperCase(), e.name);
    }
    return map;
  }, [entities]);

  // Comparable vs Provisional lists
  const comparableList = React.useMemo(() => {
    return priorities
      .filter((p) => p.status === 'comparable')
      .sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
  }, [priorities]);

  const provisionalList = React.useMemo(() => {
    return priorities
      .filter((p) => p.status === 'provisional')
      .sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
  }, [priorities]);

  const currentList = activeTab === 'comparable' ? comparableList : provisionalList;

  const filtered = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return currentList.filter((item) => {
      const name = entityMap.get(item.entityCode.toUpperCase()) ?? item.entityCode;
      const matchesSearch =
        !q ||
        name.toLowerCase().includes(q) ||
        item.entityCode.toLowerCase().includes(q);

      let matchesTier = true;
      if (activeTab === 'comparable' && tierFilter !== 'all') {
        if (tierFilter === 'critical') matchesTier = item.tier === 'Critical Priority';
        else if (tierFilter === 'high') matchesTier = item.tier === 'High Priority';
        else if (tierFilter === 'moderate') matchesTier = (item.tier ?? '').includes('Moderate');
      }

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

  return (
    <div className="space-y-6">
      {/* Tab Switcher */}
      <div className="flex border-b border-whisper-rule">
        <button
          onClick={() => {
            setActiveTab('comparable');
            setTierFilter('all');
          }}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors flex items-center gap-2 ${
            activeTab === 'comparable'
              ? 'border-forest text-forest font-semibold'
              : 'border-transparent text-secondary-ink hover:text-charcoal'
          }`}
        >
          <span>Comparable Cohort</span>
          <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-paper border border-whisper-rule">
            {comparableList.length}
          </span>
        </button>

        <button
          onClick={() => {
            setActiveTab('provisional');
            setTierFilter('all');
          }}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors flex items-center gap-2 ${
            activeTab === 'provisional'
              ? 'border-forest text-forest font-semibold'
              : 'border-transparent text-secondary-ink hover:text-charcoal'
          }`}
        >
          <span>Provisional Records</span>
          <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-paper border border-whisper-rule">
            {provisionalList.length}
          </span>
        </button>
      </div>

      {/* Methodological Cohort Disclaimer */}
      {activeTab === 'comparable' ? (
        <div className="p-3.5 rounded bg-[#EAF3EE] border border-[#BBDAC7] text-xs text-status-complete flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-status-complete" />
          <div>
            <strong className="font-semibold text-charcoal">Complete Comparable Cohort: </strong>
            These 106 sovereign entities possess verified observations across all three core dimensions: learning deficit below 14.0 yrs LAYS, no-formal education share, and log10 out-of-school population scale. Rank is fully comparable across this cohort.
          </div>
        </div>
      ) : (
        <div className="p-3.5 rounded bg-[#FEF3C7] border border-[#FCD34D] text-xs text-status-caution flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-status-caution" />
          <div>
            <strong className="font-semibold text-charcoal">Non-Negotiable Research Guardrail: </strong>
            These 95 entities lack one or more required indicators. In accordance with the methodology, provisional entities are never ranked directly against complete entities, as partial scores would produce misleading policy priorities.
          </div>
        </div>
      )}

      {/* Controls Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-secondary-ink pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search country or code..."
            className="w-full pl-9 pr-8 py-2 text-sm bg-surface border border-whisper-rule rounded focus:outline-none focus:ring-2 focus:ring-forest focus:border-forest text-charcoal placeholder:text-secondary-ink"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-secondary-ink hover:text-charcoal p-0.5"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {activeTab === 'comparable' && (
          <select
            value={tierFilter}
            onChange={(e) =>
              setTierFilter(e.target.value as 'all' | 'critical' | 'high' | 'moderate')
            }
            className="text-xs bg-surface border border-whisper-rule rounded px-2.5 py-2 text-charcoal focus:outline-none focus:ring-1 focus:ring-forest"
          >
            <option value="all">All Tiers ({comparableList.length})</option>
            <option value="critical">Critical Priority (&ge; 40)</option>
            <option value="high">High Priority (25–39)</option>
            <option value="moderate">Moderate / Lower (&lt; 25)</option>
          </select>
        )}
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="rounded border border-whisper-rule bg-surface p-12 text-center text-sm text-secondary-ink">
          No records match your query.
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              {activeTab === 'comparable' && <TableHead className="w-[60px]">Rank</TableHead>}
              <TableHead className="w-[200px]">Entity</TableHead>
              <TableHead className="w-[70px]">ISO</TableHead>
              <TableHead className="w-[150px]">Priority Tier</TableHead>
              <TableHead className="text-right w-[110px]">Composite Score</TableHead>
              <TableHead className="text-right">Learning Deficit</TableHead>
              <TableHead className="text-right">No Formal Edu</TableHead>
              <TableHead className="text-right">OOS Burden</TableHead>
              <TableHead className="w-[80px] text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginated.map((item, idx) => {
              const rank = activeTab === 'comparable' ? (currentPage - 1) * pageSize + idx + 1 : null;
              const countryName = entityMap.get(item.entityCode.toUpperCase()) ?? item.entityCode;

              return (
                <TableRow key={item.entityCode} className="hover:bg-paper/60 transition-colors">
                  {activeTab === 'comparable' && (
                    <TableCell className="font-mono text-xs font-semibold text-secondary-ink">
                      #{rank}
                    </TableCell>
                  )}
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
                      {item.status === 'comparable' ? (item.tier ?? 'Unassigned') : `${item.available}/3 dimensions`}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right font-mono text-xs font-bold tabular-nums text-charcoal">
                    {item.score !== null ? item.score.toFixed(1) : '—'}
                  </TableCell>
                  <TableCell className="text-right font-mono text-xs tabular-nums text-secondary-ink">
                    {item.components.learning_deficit_norm !== null
                      ? `${(item.components.learning_deficit_norm * 100).toFixed(1)}%`
                      : '—'}
                  </TableCell>
                  <TableCell className="text-right font-mono text-xs tabular-nums text-secondary-ink">
                    {item.components.no_formal_edu_norm !== null
                      ? `${(item.components.no_formal_edu_norm * 100).toFixed(1)}%`
                      : '—'}
                  </TableCell>
                  <TableCell className="text-right font-mono text-xs tabular-nums text-secondary-ink">
                    {item.components.oos_burden_norm !== null
                      ? `${(item.components.oos_burden_norm * 100).toFixed(1)}%`
                      : '—'}
                  </TableCell>
                  <TableCell className="text-right">
                    <Link
                      href={`/explore/${item.entityCode.toLowerCase()}`}
                      className="inline-flex items-center gap-1 text-xs font-medium text-forest hover:underline"
                    >
                      View <ArrowRight className="w-3 h-3" />
                    </Link>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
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
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
