import * as React from 'react';
import { Badge } from '@/components/ui/badge';
import { Eye, Sparkles, Sliders } from 'lucide-react';

export type DataClassificationKind = 'observed' | 'predicted' | 'scenario';

interface DataClassificationBadgeProps {
  kind: DataClassificationKind;
  year?: number | null;
  className?: string;
}

/**
 * Editorial badge strictly distinguishing observed historical evidence,
 * statistical ML predictions, and user-configured hypothetical planning scenarios.
 */
export function DataClassificationBadge({
  kind,
  year,
  className,
}: DataClassificationBadgeProps) {
  if (kind === 'observed') {
    return (
      <Badge
        variant="default"
        className={`bg-surface text-charcoal border-whisper-rule font-normal gap-1 ${className ?? ''}`}
      >
        <Eye className="w-3 h-3 text-forest" aria-hidden="true" />
        <span>Observed{year ? ` (${year})` : ''}</span>
      </Badge>
    );
  }

  if (kind === 'predicted') {
    return (
      <Badge
        variant="caution"
        className={`font-normal gap-1 ${className ?? ''}`}
      >
        <Sparkles className="w-3 h-3 text-status-caution" aria-hidden="true" />
        <span>ML Estimate (Model Fit)</span>
      </Badge>
    );
  }

  return (
    <Badge
      variant="default"
      className={`bg-forest-selected text-forest border-[#BBDAC7] font-normal gap-1 ${className ?? ''}`}
    >
      <Sliders className="w-3 h-3 text-forest" aria-hidden="true" />
      <span>Hypothetical Scenario</span>
    </Badge>
  );
}
