import type * as React from 'react';
import { SayfaBaslik } from '@/components/common/DurumVeBaslik';
import { METINLER } from '@/core/metinler';
import { KayitlarYonetimBolumu } from '@/features/kayitlar/KayitlarYonetimBolumu';

/**
 * Yakıt, masraf ve hatırlatma kayıtlarının yönetildiği Kayıtlar sayfası.
 * Ne yapar: Sayfa başlığını ve filtreli kayıt yönetim bölümünü bir araya getirir.
 * Neye bağlı: SayfaBaslik, KayitlarYonetimBolumu ve METINLER sabitlerine.
 * Nasıl çalışır: Yalnızca sayfa yerleşimini düzenler; tüm iş mantığı KayitlarYonetimBolumu içindedir.
 */
export function KayitlarSayfa(): React.ReactElement {
  return (
    <div className="space-y-6">
      <SayfaBaslik
        baslik={METINLER.kayitlar.baslik}
        altBaslik={METINLER.kayitlar.altBaslik}
      />
      <KayitlarYonetimBolumu />
    </div>
  );
}
