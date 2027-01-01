import type * as React from 'react';
import { SayfaBaslik } from '@/components/common/DurumVeBaslik';
import { METINLER } from '@/core/metinler';
import { RaporlarPaneli } from '@/features/raporlar/RaporlarPaneli';

/**
 * Tüketim ve harcama analizlerinin yer aldığı Raporlar sayfası.
 * Ne yapar: Sayfa başlığını ve Recharts grafiklerini barındıran RaporlarPaneli bileşenini birleştirir.
 * Neye bağlı: SayfaBaslik, RaporlarPaneli ve METINLER sabitlerine.
 * Nasıl çalışır: Yalnızca sayfa düzenini tanımlar.
 */
export function RaporlarSayfa(): React.ReactElement {
  return (
    <div className="space-y-6">
      <SayfaBaslik
        baslik={METINLER.raporlar.baslik}
        altBaslik={METINLER.raporlar.altBaslik}
      />
      <RaporlarPaneli />
    </div>
  );
}
