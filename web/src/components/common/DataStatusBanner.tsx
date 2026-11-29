import * as React from 'react';
import { AlertCircle, CheckCircle2, Info, Database } from 'lucide-react';
import type { DataLoadResult } from '@/types/data-contract';
import { cn } from '@/lib/utils';

interface DataStatusBannerProps {
  statusResult: DataLoadResult;
  className?: string;
}

export function DataStatusBanner({
  statusResult,
  className,
}: DataStatusBannerProps) {
  if (statusResult.status === 'ready') {
    const { data } = statusResult;
    return (
      <div
        className={cn(
          'flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded border border-[#BBDAC7] bg-[#EAF3EE] text-charcoal text-sm',
          className
        )}
        role="status"
        aria-live="polite"
      >
        <div className="flex items-start sm:items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-status-complete shrink-0 mt-0.5 sm:mt-0" />
          <div className="space-y-0.5">
            <p className="font-semibold text-status-complete text-sm">
              Analytical Pipeline Connected (Data Contract v{data.schemaVersion})
            </p>
            <p className="text-secondary-ink text-xs leading-relaxed">
              Methodology: <span className="font-mono text-charcoal">{data.methodologyVersion}</span> &bull; {data.entities.length} entities &bull; {data.observations.length.toLocaleString()} observations &bull; {data.priorities.length} priority records &bull; {data.predictions.length} model predictions.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto text-[11px] font-mono text-secondary-ink shrink-0 bg-surface px-2.5 py-1 rounded border border-[#BBDAC7]">
          <Database className="w-3.5 h-3.5 text-forest" />
          <span>Validated JSON Export</span>
        </div>
      </div>
    );
  }

  if (statusResult.status === 'invalid') {
    return (
      <div
        className={cn(
          'flex items-start gap-3 p-4 rounded border border-[#FCA5A5] bg-[#FEE2E2] text-charcoal text-sm',
          className
        )}
        role="alert"
      >
        <AlertCircle className="w-5 h-5 text-status-critical shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-semibold text-status-critical">
            Data Contract Schema Mismatch
          </p>
          <p className="text-secondary-ink text-xs leading-relaxed">
            {statusResult.error}
          </p>
        </div>
      </div>
    );
  }

  // Unavailable state
  return (
    <div
      className={cn(
        'flex items-start gap-3 p-4 rounded border border-whisper-rule bg-surface text-charcoal text-sm',
        className
      )}
      role="status"
    >
      <Info className="w-5 h-5 text-secondary-ink shrink-0 mt-0.5" />
      <div className="space-y-1">
        <p className="font-semibold text-charcoal text-sm">
          Analytical Export Dependency Notice
        </p>
        <p className="text-secondary-ink text-xs leading-relaxed">
          {statusResult.error}
        </p>
        <p className="text-xs text-secondary-ink">
          Data contract schema: <code className="font-mono text-charcoal">contracts/education-export.schema.json (v1.0.0)</code>. Per AGENTS.md, missing data remains unavailable rather than generating synthetic figures.
        </p>
      </div>
    </div>
  );
}
