import * as React from 'react';
import { AlertCircle, CheckCircle2, Info } from 'lucide-react';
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
          'flex items-start gap-3 p-4 rounded border border-[#BBDAC7] bg-[#EAF3EE] text-charcoal text-sm',
          className
        )}
        role="status"
        aria-live="polite"
      >
        <CheckCircle2 className="w-5 h-5 text-status-complete shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-semibold text-status-complete">
            Analytical Data Pipeline Connected (Schema v{data.schemaVersion})
          </p>
          <p className="text-secondary-ink text-xs leading-relaxed">
            Methodology: {data.methodologyVersion} &bull; {data.entities.length} entities &bull; {data.observations.length.toLocaleString()} historical observations &bull; {data.priorities.length} priority evaluations.
          </p>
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
        <p className="font-semibold text-charcoal">
          Analytical Export Dependency Notice
        </p>
        <p className="text-secondary-ink text-xs leading-relaxed">
          {statusResult.error}
        </p>
        <p className="text-xs text-secondary-ink italic">
          Data contract schema: contracts/education-export.schema.json (v1.0.0). Synthetic or hardcoded fallback figures are suppressed per AGENTS.md.
        </p>
      </div>
    </div>
  );
}
