import type * as React from 'react';
import { BilgiIpucu } from '@/components/common/BilgiIpucu';
import { Card, CardContent } from '@/components/ui/Card';
import { cn } from '@/components/ui/TemelOge';

export type KpiVurguTonu = 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';

export interface KpiKartiProps {
  baslik: string;
  deger: string;
  altMetin?: string;
  ikon: React.ReactNode;
  ton?: KpiVurguTonu;
  ipucuMetni?: string;
  rozet?: React.ReactNode;
  className?: string;
}

const TON_SINIFLARI: Record<KpiVurguTonu, string> = {
  primary: 'bg-accent text-accent-foreground',
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
  danger: 'bg-danger-soft text-danger',
  info: 'bg-info-soft text-info',
  neutral: 'bg-secondary text-muted-foreground',
};

/**
 * Dashboard sayfalarında temel metrikleri tek biçimde sunan modern KPI özet kartı.
 * Ne yapar: Renkli ikon kutusu, başlık, opsiyonel (i) ipucu, öne çıkan sayısal değer ve alt açıklamayı sergiler.
 * Neye bağlı: Card, BilgiIpucu ve global anlamsal renk token'larına.
 * Nasıl çalışır: 360 px genişlikte taşma yapmadan okunaklı hiyerarşi sağlar.
 */
export function KpiKarti({
  baslik,
  deger,
  altMetin,
  ikon,
  ton = 'primary',
  ipucuMetni,
  rozet,
  className,
}: KpiKartiProps): React.ReactElement {
  return (
    <Card className={cn('transition-shadow duration-150 hover:yukseltilmis-golge', className)}>
      <CardContent className="flex items-start justify-between gap-3 p-4 sm:p-5">
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex items-center gap-1">
            <p className="truncate text-xs font-semibold text-muted-foreground">
              {baslik}
            </p>
            {ipucuMetni && (
              <BilgiIpucu
                baslik={baslik}
                metin={ipucuMetni}
                etiket={`${baslik} hakkında bilgi`}
                hiza="sol"
              />
            )}
          </div>
          <p className="truncate text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            {deger}
          </p>
          {altMetin && (
            <p className="truncate text-xs text-muted-foreground">{altMetin}</p>
          )}
          {rozet && <div className="pt-0.5">{rozet}</div>}
        </div>

        <div
          className={cn(
            'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl',
            TON_SINIFLARI[ton],
          )}
          aria-hidden="true"
        >
          {ikon}
        </div>
      </CardContent>
    </Card>
  );
}
