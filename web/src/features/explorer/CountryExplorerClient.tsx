'use client';

import * as React from 'react';
import Link from 'next/link';
import { Search, ArrowRight, X } from 'lucide-react';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatIndicatorValue } from '@/lib/data/formatters';
import type { EntityType } from '@/types/data-contract';

export interface EntitySummary {
  code: string;
  name: string;
  entityType: EntityType;
  oos: { value: number | null; year: number | null };
  noFormal: { value: number | null; year: number | null };
  lays: { value: number | null; year: number | null };
  priority: {
    tier: string | null;
    score: number | null;
    status: 'comparable' | 'provisional' | 'unavailable';
  } | null;
}

interface CountryExplorerClientProps {
  entities: EntitySummary[];
}

export function CountryExplorerClient({ entities }: CountryExplorerClientProps) {
  const [searchQuery, setSearchQuery] = React.useState('');
  const [typeFilter, setTypeFilter] = React.useState<'all' | EntityType>('all');
  const [tierFilter, setTierFilter] = React.useState<string>('all');
  const [currentPage, setCurrentPage] = React.useState(1);
  const pageSize = 20;

  // Dynamically derive available priority tiers from data
  const availableTiers = React.useMemo(() => {
    const set = new Set<string>();
    for (const e of entities) {
      if (e.priority?.status === 'comparable' && e.priority.tier) {
        set.add(e.priority.tier);
      }
    }
    return Array.from(set);
  }, [entities]);

  const filtered = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return entities.filter((e) => {
      // Search
      const matchesSearch =
        !q || e.name.toLowerCase().includes(q) || e.code.toLowerCase().includes(q);

      // Type filter
      const matchesType = typeFilter === 'all' || e.entityType === typeFilter;

      // Tier/Status filter
      let matchesTier = true;
      if (tierFilter === 'all') {
        matchesTier = true;
      } else if (tierFilter === 'provisional') {
        matchesTier = e.priority?.status === 'provisional';
      } else if (tierFilter === 'unavailable') {
        matchesTier = e.priority?.status === 'unavailable' || !e.priority;
      } else {
        matchesTier = e.priority?.status === 'comparable' && e.priority.tier === tierFilter;
      }

      return matchesSearch && matchesType && matchesTier;
    });
  }, [entities, searchQuery, typeFilter, tierFilter]);

  // Reset page on filter changes
  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, typeFilter, tierFilter]);

  const totalPages = Math.ceil(filtered.length / pageSize) || 1;
  const paginated = React.useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, currentPage, pageSize]);

  return (
    <div className="space-y-4">
      {/* Search and Filters Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-secondary-ink pointer-events-none" aria-hidden="true" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by country name or ISO code (e.g. Nigeria, NGA)..."
            aria-label="Search by country name or ISO code"
            className="w-full pl-9 pr-8 py-2 text-sm bg-surface border border-whisper-rule rounded focus:outline-none focus:ring-2 focus:ring-forest focus:border-forest text-charcoal placeholder:text-secondary-ink"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-secondary-ink hover:text-charcoal p-0.5"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Entity Type Filter */}
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as 'all' | EntityType)}
            aria-label="Filter by entity type"
            className="text-xs bg-surface border border-whisper-rule rounded px-2.5 py-2 text-charcoal focus:outline-none focus:ring-1 focus:ring-forest"
          >
            <option value="all">All Entities ({entities.length})</option>
            <option value="country_or_territory">Sovereign / Territories</option>
            <option value="aggregate">Global Aggregates</option>
          </select>

          {/* Priority Status / Tier Filter */}
          <select
            value={tierFilter}
            onChange={(e) => setTierFilter(e.target.value)}
            aria-label="Filter by priority status"
            className="text-xs bg-surface border border-whisper-rule rounded px-2.5 py-2 text-charcoal focus:outline-none focus:ring-1 focus:ring-forest"
          >
            <option value="all">All Priority Statuses</option>
            {availableTiers.map((tier) => (
              <option key={tier} value={tier}>
                {tier}
              </option>
            ))}
            <option value="provisional">Provisional Records</option>
            <option value="unavailable">Unavailable / Unassessed</option>
          </select>
        </div>
      </div>

      {/* Filter Results Counter */}
      <div className="flex items-center justify-between text-xs text-secondary-ink px-0.5">
        <span>
          Showing <strong className="text-charcoal">{filtered.length}</strong> {filtered.length === 1 ? 'entity' : 'entities'}
          {searchQuery ? ` matching "${searchQuery}"` : ''}
        </span>
        <span>
          Page {currentPage} of {totalPages}
        </span>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="rounded border border-whisper-rule bg-surface p-12 text-center space-y-3">
          <p className="text-sm font-medium text-charcoal">No entities match your criteria</p>
          <p className="text-xs text-secondary-ink max-w-sm mx-auto">
            Try adjusting your search terms, clearing active filters, or checking for alternate spelling.
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setSearchQuery('');
              setTypeFilter('all');
              setTierFilter('all');
            }}
          >
            Reset all filters
          </Button>
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[200px]">Entity</TableHead>
              <TableHead className="w-[70px]">ISO</TableHead>
              <TableHead className="w-[110px]">Type</TableHead>
              <TableHead className="text-right">Out-of-School</TableHead>
              <TableHead className="text-right">No Formal Edu</TableHead>
              <TableHead className="text-right">LAYS (Years)</TableHead>
              <TableHead className="w-[140px]">Priority Status</TableHead>
              <TableHead className="w-[80px] text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginated.map((item) => {
              const oosFormatted = formatIndicatorValue(item.oos.value, 'persons');
              const noFormalFormatted = formatIndicatorValue(item.noFormal.value, 'percent');
              const laysFormatted = formatIndicatorValue(item.lays.value, 'years', 2);

              return (
                <TableRow key={item.code} className="hover:bg-paper/60 transition-colors">
                  <TableCell className="font-medium text-charcoal">
                    <Link
                      href={`/explore/${item.code.toLowerCase()}`}
                      className="hover:text-forest transition-colors font-semibold"
                    >
                      {item.name}
                    </Link>
                  </TableCell>
                  <TableCell className="font-mono text-xs text-secondary-ink">
                    {item.code}
                  </TableCell>
                  <TableCell className="text-xs text-secondary-ink capitalize">
                    {item.entityType.replace(/_/g, ' ')}
                  </TableCell>
                  <TableCell className="text-right font-mono text-xs tabular-nums">
                    {item.oos.value !== null ? (
                      <div className="flex flex-col items-end">
                        <span className="text-charcoal font-medium">{oosFormatted.display}</span>
                        {item.oos.year && (
                          <span className="text-[10px] text-secondary-ink">
                            ({item.oos.year})
                          </span>
                        )}
                      </div>
                    ) : (
                      <span className="text-secondary-ink" title="Data not available">—</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right font-mono text-xs tabular-nums">
                    {item.noFormal.value !== null ? (
                      <div className="flex flex-col items-end">
                        <span className="text-charcoal font-medium">{noFormalFormatted.display}</span>
                        {item.noFormal.year && (
                          <span className="text-[10px] text-secondary-ink">
                            ({item.noFormal.year})
                          </span>
                        )}
                      </div>
                    ) : (
                      <span className="text-secondary-ink" title="Data not available">—</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right font-mono text-xs tabular-nums">
                    {item.lays.value !== null ? (
                      <div className="flex flex-col items-end">
                        <span className="text-charcoal font-medium">{laysFormatted.display}</span>
                        {item.lays.year && (
                          <span className="text-[10px] text-secondary-ink">
                            ({item.lays.year})
                          </span>
                        )}
                      </div>
                    ) : (
                      <span className="text-secondary-ink" title="Data not available">—</span>
                    )}
                  </TableCell>
                  <TableCell>
                    {item.priority ? (
                      <Badge
                        variant={
                          item.priority.status === 'comparable'
                            ? item.priority.tier === 'Critical Priority'
                              ? 'critical'
                              : item.priority.tier === 'High Priority'
                              ? 'caution'
                              : 'default'
                            : 'unavailable'
                        }
                      >
                        {item.priority.status === 'comparable'
                          ? (item.priority.tier ?? 'Comparable')
                          : item.priority.status === 'provisional'
                          ? 'Provisional'
                          : 'Unavailable'}
                      </Badge>
                    ) : (
                      <span className="text-secondary-ink/60 text-xs font-mono">—</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <Link
                      href={`/explore/${item.code.toLowerCase()}`}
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

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <nav aria-label="Country explorer pagination" className="flex items-center justify-between pt-2">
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
