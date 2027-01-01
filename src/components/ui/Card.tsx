import * as React from 'react';
import { cn } from '@/components/ui/TemelOge';

/**
 * Yuvarlak köşeli yüzey kartı kapsayıcı bileşeni.
 * Ne yapar: İçeriği kenarlıklı ve ferah boşluklu bir kart yüzeyi içinde gruplar.
 * Neye bağlı: cn sınıf birleştirici ve tema yüzey değişkenlerine.
 * Nasıl çalışır: Standart div özelliklerini aktarır ve temel kart stillerini uygular.
 */
export const Card = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      'rounded-2xl border border-border/90 bg-card text-card-foreground kart-golge min-w-0',
      className,
    )}
    {...props}
  />
));
Card.displayName = 'Card';

/**
 * Kart üst başlık bölümü.
 * Ne yapar: Kart başlığı ve açıklamasını düzenli aralıkla hizalar.
 * Neye bağlı: cn yardımcısına.
 * Nasıl çalışır: Dikey flex yerleşimiyle iç dolgu sağlar.
 */
export const CardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn('flex flex-col gap-1.5 p-5 sm:p-6', className)}
    {...props}
  />
));
CardHeader.displayName = 'CardHeader';

/**
 * Kart başlık metni bileşeni.
 * Ne yapar: Kartın ana başlığını tutarlı tipografiyle görüntüler.
 * Neye bağlı: cn yardımcısına.
 * Nasıl çalışır: `h3` etiketiyle yarım kalın başlık stili uygular.
 */
export const CardTitle = React.forwardRef<
  HTMLHeadingElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h3
    ref={ref}
    className={cn('text-base font-semibold tracking-tight leading-snug', className)}
    {...props}
  />
));
CardTitle.displayName = 'CardTitle';

/**
 * Kart yardımcı açıklama metni bileşeni.
 * Ne yapar: Kart başlığının altında ikincil kontrastlı açıklama gösterir.
 * Neye bağlı: cn yardımcısına.
 * Nasıl çalışır: `muted-foreground` rengiyle okunaklı alt metin sunar.
 */
export const CardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn('text-sm text-muted-foreground leading-relaxed', className)}
    {...props}
  />
));
CardDescription.displayName = 'CardDescription';

/**
 * Kart ana içerik bölümü.
 * Ne yapar: Kartın gövdesine dengeli iç boşluk verir.
 * Neye bağlı: cn yardımcısına.
 * Nasıl çalışır: Üst başlıkla uyumlu yan ve alt dolgu uygular.
 */
export const CardContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn('p-5 pt-0 sm:p-6 sm:pt-0', className)} {...props} />
));
CardContent.displayName = 'CardContent';

/**
 * Kart alt aksiyon bölümü.
 * Ne yapar: Kart içindeki düğme veya özet bilgileri alt satırda hizalar.
 * Neye bağlı: cn yardımcısına.
 * Nasıl çalışır: Yatay flex yerleşimi ve sarma desteği sunar.
 */
export const CardFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn('flex flex-wrap items-center gap-2 p-5 pt-0 sm:p-6 sm:pt-0', className)}
    {...props}
  />
));
CardFooter.displayName = 'CardFooter';
