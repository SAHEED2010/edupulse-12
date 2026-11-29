import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

export const badgeVariants = cva(
  'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-xs font-medium border tabular-nums',
  {
    variants: {
      variant: {
        default: 'bg-paper text-charcoal border-whisper-rule',
        complete:
          'bg-[#EAF3EE] text-status-complete border-[#BBDAC7]',
        caution:
          'bg-[#FEF3C7] text-status-caution border-[#FCD34D]',
        critical:
          'bg-[#FEE2E2] text-status-critical border-[#FCA5A5]',
        unavailable:
          'bg-paper text-status-unavailable border-whisper-rule',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant, className }))} {...props} />
  );
}
