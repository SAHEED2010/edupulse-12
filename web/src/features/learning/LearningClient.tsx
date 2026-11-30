'use client';

import * as React from 'react';
import Link from 'next/link';
import { Search, ArrowRight, X } from 'lucide-react';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { Prediction, Entity, ModelMetric } from '@/types/data-contract';

interface LearningClientProps {
  predictions: Prediction[];
  entities: Entity[];
  modelMetrics?: ModelMetric[];
}

export function LearningClient({ predictions, entities }: LearningClientProps) {
  const [searchQuery, setSearchQuery] = React.useState('');
  const [evalFilter, setEvalFilter] = React.useState<
    'all' | 'out_of_fold' | 'in_sample' | 'unlabelled_inference'
  >('all');
  const [currentPage, setCurrentPage] = React.useState(1);
  const pageSize = 20;

  const evalCounts = React.useMemo(() => {
    let outOfFold = 0;
    let inSample = 0;
    let unlabelledInference = 0;
    for (const p of predictions) {
      if (p.evaluation === 'out_of_fold') outOfFold++;
      else if (p.evaluation === 'in_sample') inSample++;
      else unlabelledInference++;
    }
    return { outOfFold, inSample, unlabelledInference };
  }, [predictions]);

  const entityMap = React.useMemo(() => {
    const map = new Map<string, string>();
    for (const e of entities) {
      map.set(e.code.toUpperCase(), e.name);
    }
    return map;
  }, [entities]);

  const filtered = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return predictions.filter((item) => {
      const name = entityMap.get(item.entityCode.toUpperCase()) ?? item.entityCode;
      const matchesSearch =
        !q ||
        name.toLowerCase().includes(q) ||
        item.entityCode.toLowerCase().includes(q);

      const matchesEval = evalFilter === 'all' || item.evaluation === evalFilter;

      return matchesSearch && matchesEval;
    });
  }, [predictions, searchQuery, evalFilter, entityMap]);

  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, evalFilter]);

  const totalPages = Math.ceil(filtered.length / pageSize) || 1;
  const paginated = React.useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, currentPage, pageSize]);

  return (
    <div className="space-y-6">
      {/* Search and Filters Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-secondary-ink pointer-events-none" aria-hidden="true" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search country..."
            aria-label="Search countries by name or ISO code"
            className="w-full pl-9 pr-8 py-2 text-sm bg-surface border border-whisper-rule rounded focus:outline-none focus:ring-2 focus:ring-forest focus:border-forest text-charcoal placeholder:text-secondary-ink"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-secondary-ink hover:text-charcoal p-0.5"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <select
            value={evalFilter}
            onChange={(e) =>
              setEvalFilter(
                e.target.value as 'all' | 'out_of_fold' | 'in_sample' | 'unlabelled_inference'
              )
            }
            aria-label="Filter predictions by evaluation category"
            className="w-full sm:w-auto max-w-full text-xs bg-surface border border-whisper-rule rounded px-2.5 py-2 text-charcoal focus:outline-none focus:ring-1 focus:ring-forest"
          >
            <option value="all">All Predictions ({predictions.length})</option>
            <option value="out_of_fold">
              Out-of-Fold Evaluation ({evalCounts.outOfFold})
            </option>
            <option value="in_sample">
              In-Sample Baseline Fit ({evalCounts.inSample})
            </option>
            <option value="unlabelled_inference">
              Unlabelled Inference ({evalCounts.unlabelledInference})
            </option>
          </select>
        </div>
      </div>

      <p className="text-xs text-secondary-ink">Held-out estimates are tested on countries excluded from their training fold. Estimates without recorded targets cannot be checked against actual outcomes.</p>
      {/* Counter */}
      <div className="flex items-center justify-between text-xs text-secondary-ink px-0.5">
        <span>
          Showing <strong className="text-charcoal">{filtered.length}</strong> {filtered.length === 1 ? 'record' : 'records'}
        </span>
        <span>
          Page {currentPage} of {totalPages}
        </span>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="rounded border border-whisper-rule bg-surface p-12 text-center text-sm text-secondary-ink">
          No prediction records match your query.
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[200px]">Entity</TableHead>
              <TableHead className="w-[70px]">ISO</TableHead>
              <TableHead className="text-right">Recorded years</TableHead>
              <TableHead className="text-right">Estimated years</TableHead>
              <TableHead className="text-right">Difference (years)</TableHead>
              <TableHead className="w-[200px]">Evaluation Category</TableHead>
              <TableHead className="w-[80px] text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginated.map((item) => {
              const countryName = entityMap.get(item.entityCode.toUpperCase()) ?? item.entityCode;
              return (
                <TableRow key={item.entityCode} className="hover:bg-paper/60 transition-colors">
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
                  <TableCell className="text-right font-mono text-xs tabular-nums">
                    {item.observedYears !== null ? (
                      <div className="flex flex-col items-end">
                        <span className="text-charcoal font-medium">
                          {item.observedYears.toFixed(2)} yrs
                        </span>
                        {item.observedYear && (
                          <span className="text-[10px] text-secondary-ink">
                            ({item.observedYear})
                          </span>
                        )}
                      </div>
                    ) : (
                      <span className="text-secondary-ink" title="Data not available">—</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right font-mono text-xs font-bold tabular-nums text-forest">
                    {item.estimatedYears !== null ? `${item.estimatedYears.toFixed(2)} yrs` : '—'}
                  </TableCell>
                  <TableCell className="text-right font-mono text-xs tabular-nums">
                    {item.residualYears !== null ? (
                      <span className="font-mono text-xs text-charcoal font-medium">
                        {item.residualYears > 0 ? '+' : ''}
                        {item.residualYears.toFixed(2)} yrs
                      </span>
                    ) : (
                      <span className="text-secondary-ink" title="Residual not calculated">—</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={item.evaluation !== 'unlabelled_inference' ? 'complete' : 'unavailable'}
                    >
                      {item.evaluation === 'out_of_fold'
                        ? 'Out-of-Fold Evaluation'
                        : item.evaluation === 'in_sample'
                        ? 'In-Sample Baseline Fit'
                        : 'Unlabelled Inference'}
                    </Badge>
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

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <nav aria-label="Predictions pagination" className="flex items-center justify-between pt-2">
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
