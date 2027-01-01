import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/components/ui/TemelOge';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 cursor-pointer select-none',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground shadow-xs hover:opacity-92',
        destructive:
          'bg-destructive text-destructive-foreground shadow-xs hover:opacity-92',
        outline:
          'border border-border bg-card text-foreground hover:bg-secondary',
        secondary:
          'bg-secondary text-secondary-foreground hover:bg-secondary/80',
        ghost: 'text-foreground hover:bg-secondary',
        soft: 'bg-accent text-accent-foreground hover:opacity-90',
      },
      size: {
        default: 'min-h-11 px-4 py-2.5',
        sm: 'min-h-11 px-3.5 text-xs',
        lg: 'min-h-12 px-6 text-base',
        icon: 'h-11 w-11 p-0',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

/**
 * Tasarım sisteminin erişilebilir ana düğme bileşeni.
 * Ne yapar: En az 44 px dokunma alanına sahip, klavye erişimli ve temaya uyumlu düğme sunar.
 * Neye bağlı: @radix-ui/react-slot, class-variance-authority ve cn yardımcısına.
 * Nasıl çalışır: Varyant ve boyut sınıflarını uygular; `asChild` ile alt bileşene stil aktarabilir.
 */
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, type = 'button', ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        ref={ref}
        type={asChild ? undefined : type}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    );
  },
);
Button.displayName = 'Button';

export { buttonVariants };
