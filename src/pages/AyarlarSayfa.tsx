import type * as React from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SayfaBaslik } from '@/components/common/DurumVeBaslik';
import { Button } from '@/components/ui/Button';
import { METINLER } from '@/core/metinler';
import { ROTALAR } from '@/core/sabitler';
import { DisaAktarmaKarti } from '@/features/ayarlar/DisaAktarmaKarti';
import { TemaSeciciKarti, UygulamaBilgiKarti } from '@/features/ayarlar/GenelAyarKartlari';
import { YedeklemeKarti } from '@/features/ayarlar/YedeklemeKarti';

/**
 * Tema, yedekleme, dışa aktarma, kalıcı depolama ve gizlilik ayarları sayfası.
 * Ne yapar: Ana Sayfa'ya dönüş bağlantısı ile 4 ayar kartını düzenli bir düzende sunar.
 * Neye bağlı: react-router-dom, SayfaBaslik ve src/features/ayarlar bileşenlerine.
 * Nasıl çalışır: Yalnızca sayfa düzenini oluşturur.
 */
export function AyarlarSayfa(): React.ReactElement {
  return (
    <div className="space-y-6">
      <div>
        <Button asChild variant="ghost" className="-ml-2">
          <Link to={ROTALAR.anaSayfa}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{METINLER.anaSayfa.baslik}</span>
          </Link>
        </Button>
      </div>

      <SayfaBaslik
        baslik={METINLER.ayarlar.baslik}
        altBaslik={METINLER.ayarlar.altBaslik}
      />

      <TemaSeciciKarti />
      <YedeklemeKarti />
      <DisaAktarmaKarti />
      <UygulamaBilgiKarti />
    </div>
  );
}
