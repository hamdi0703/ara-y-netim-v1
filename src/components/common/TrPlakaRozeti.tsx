import type * as React from 'react';
import { cn } from '@/components/ui/TemelOge';
import { METINLER } from '@/core/metinler';

export interface TrPlakaRozetiProps {
  plaka: string;
  boyut?: 'sm' | 'md';
  className?: string;
}

/**
 * Gerçekçi mavi TR şeritli modern Türk araç plaka rozeti bileşeni.
 * Ne yapar: Plakayı kartlarda ve araç detay başlığında yüksek kontrastlı resmi plaka görünümünde gösterir.
 * Neye bağlı: METINLER.genel.plakasiz sabitine ve cn yardımcısına.
 * Nasıl çalışır: Plaka boşsa sade nötr bir etiket, doluysa solunda mavi TR bantlı plaka kutusu oluşturur.
 */
export function TrPlakaRozeti({
  plaka,
  boyut = 'md',
  className,
}: TrPlakaRozetiProps): React.ReactElement {
  const temizPlaka = plaka.trim();

  if (!temizPlaka) {
    return (
      <span
        className={cn(
          'inline-flex items-center rounded-lg border border-dashed border-border bg-secondary/60 px-2.5 py-1 text-xs font-medium text-muted-foreground',
          className,
        )}
      >
        {METINLER.genel.plakasiz}
      </span>
    );
  }

  return (
    <span
      className={cn(
        'inline-flex items-stretch overflow-hidden rounded-lg border border-slate-300 bg-white text-slate-900 shadow-2xs dark:border-slate-600 dark:bg-slate-100',
        boyut === 'sm' ? 'h-6 text-[11px]' : 'h-7 text-xs',
        className,
      )}
    >
      <span
        className={cn(
          'flex items-center justify-center bg-[#0047a0] font-bold tracking-tight text-white select-none',
          boyut === 'sm' ? 'px-1.5 text-[9px]' : 'px-1.5 text-[10px]',
        )}
        aria-hidden="true"
      >
        TR
      </span>
      <span
        className={cn(
          'flex items-center font-bold tracking-wider uppercase whitespace-nowrap',
          boyut === 'sm' ? 'px-2' : 'px-2.5',
        )}
      >
        {temizPlaka}
      </span>
    </span>
  );
}
