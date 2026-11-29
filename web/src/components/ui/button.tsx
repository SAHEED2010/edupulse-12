import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

export const buttonVariants = cva(
  'inline-flex items-center justify-center font-medium rounded transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 select-none active:translate-y-[1px]',
  {
    variants: {
      variant: {
        primary: 'bg-forest text-white hover:bg-forest-hover shadow-none',
        secondary:
          'bg-surface text-charcoal border border-whisper-rule hover:bg-paper hover:border-strong-rule',
        outline:
          'bg-transparent text-forest border border-forest hover:bg-forest-selected',
        ghost: 'bg-transparent text-charcoal hover:bg-paper',
        link: 'text-forest underline-offset-4 hover:underline p-0 h-auto',
      },
      size: {
        default: 'h-[44px] px-4 py-2 text-[15px]',
        sm: 'h-9 px-3 text-sm',
        lg: 'h-12 px-6 text-base',
        icon: 'h-[44px] w-[44px]',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'default',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);

Button.displayName = 'Button';
