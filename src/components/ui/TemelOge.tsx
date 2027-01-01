import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import * as React from 'react';
import * as LabelPrimitive from '@radix-ui/react-label';
import { cva, type VariantProps } from 'class-variance-authority';

/**
 * Tailwind CSS sınıf isimlerini koşullu olarak birleştirir ve çakışmaları çözer.
 * Ne yapar: Bileşenlerin dinamik stil sınıflarını güvenli biçimde birleştirir.
 * Neye bağlı: clsx ve tailwind-merge paketlerine.
 * Nasıl çalışır: clsx çıktısını tailwind-merge süzgecinden geçirir.
 */
export function cn(...siniflar: ClassValue[]): string {
  return twMerge(clsx(siniflar));
}

/**
 * Tek satırlı form metin/sayı girdi bileşeni.
 * Ne yapar: En az 44 px yüksekliğinde, klavye odak halkalı ve temaya uyumlu girdi alanı sunar.
 * Neye bağlı: cn yardımcısına ve HTML input özelliklerine.
 * Nasıl çalışır: Ref iletir; hata durumunda `aria-invalid` ile görsel vurgu sağlar.
 */
export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, type = 'text', ...props }, ref) => (
  <input
    ref={ref}
    type={type}
    className={cn(
      'flex min-h-11 w-full rounded-xl border border-input bg-card px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 aria-[invalid=true]:border-destructive',
      className,
    )}
    {...props}
  />
));
Input.displayName = 'Input';

/**
 * Erişilebilir form alan etiketi bileşeni.
 * Ne yapar: Form girdilerini anlamlı metinle ilişkilendirir.
 * Neye bağlı: @radix-ui/react-label ve cn yardımcısına.
 * Nasıl çalışır: `htmlFor` bağlantısıyla tıklandığında ilgili girdiye odaklanır.
 */
export const Label = React.forwardRef<
  React.ComponentRef<typeof LabelPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root>
>(({ className, ...props }, ref) => (
  <LabelPrimitive.Root
    ref={ref}
    className={cn(
      'text-sm font-medium text-foreground leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-60',
      className,
    )}
    {...props}
  />
));
Label.displayName = 'Label';

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold leading-none whitespace-nowrap',
  {
    variants: {
      variant: {
        default: 'bg-accent text-accent-foreground',
        secondary: 'bg-secondary text-secondary-foreground',
        outline: 'border border-border bg-card text-foreground',
        muted: 'bg-muted text-muted-foreground',
        success:
          'border border-success/25 bg-success-soft text-success-foreground',
        warning:
          'border border-warning/30 bg-warning-soft text-warning-foreground',
        danger:
          'border border-danger/25 bg-danger-soft text-danger-foreground',
        info: 'border border-info/25 bg-info-soft text-info-foreground',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

/**
 * Kısa durum ve kategori etiketi (rozet) bileşeni.
 * Ne yapar: Yakıt türü, plaka, seçili durum veya aşama bilgisi gibi kısa etiketleri vurgular.
 * Neye bağlı: class-variance-authority ve cn yardımcısına.
 * Nasıl çalışır: Seçilen varyanta göre yüksek kontrastlı yuvarlak etiket döndürür.
 */
export function Badge({
  className,
  variant,
  ...props
}: BadgeProps): React.ReactElement {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}
