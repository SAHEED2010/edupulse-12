import * as React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { DataClassificationBadge, type DataClassificationKind } from '@/components/common/DataClassificationBadge';
import { cn } from '@/lib/utils';

export interface StatCardProps {
  label: string;
  value: string;
  unit?: string;
  year?: number | null;
  scope?: string;
  sourceTitle?: string;
  kind?: DataClassificationKind;
  className?: string;
}

export function StatCard({
  label,
  value,
  unit,
  year,
  scope,
  sourceTitle,
  kind = 'observed',
  className,
}: StatCardProps) {
  return (
    <Card className={cn('border border-whisper-rule bg-surface p-5', className)}>
      <CardContent className="p-0 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-medium text-secondary-ink tracking-tight uppercase">
            {label}
          </p>
          <DataClassificationBadge kind={kind} year={year} />
        </div>

        <div className="flex flex-wrap items-baseline gap-1.5 min-w-0">
          <span className="text-xl sm:text-2xl font-bold tracking-tight text-charcoal tabular-nums break-all">
            {value}
          </span>
          {unit && (
            <span className="text-xs sm:text-sm font-medium text-secondary-ink font-mono shrink-0">
              {unit}
            </span>
          )}
        </div>

        <div className="pt-2 border-t border-whisper-rule flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[11px] text-secondary-ink">
          <span>{scope ?? 'Baseline cohort'}</span>
          {sourceTitle && (
            <span className="truncate max-w-[200px]" title={sourceTitle}>
              Source: {sourceTitle}
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
