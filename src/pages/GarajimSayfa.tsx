import * as React from 'react';
import { Plus } from 'lucide-react';
import { SayfaBaslik } from '@/components/common/DurumVeBaslik';
import { Button } from '@/components/ui/Button';
import { METINLER } from '@/core/metinler';
import type { Arac } from '@/core/tipler';
import { useAktifArac } from '@/features/araclar/AktifAracSaglayici';
import { AracFormDialog } from '@/features/araclar/AracFormDialog';
import { AracListesi, AracSilOnay } from '@/features/araclar/AracListeBilesenleri';

/**
 * Tüm araçların listelendiği ve yönetildiği Garajım sayfası.
 * Ne yapar: Araç ekleme, listeleme, düzenleme, onaylı silme ve varsayılan araç seçimi akışlarını yönetir.
 * Neye bağlı: useAktifArac, SayfaBaslik, AracListesi, AracFormDialog ve AracSilOnay bileşenlerine.
 * Nasıl çalışır: Modal durumlarını yerel olarak tutar; tüm veritabanı işlemleri ilgili alt bileşenlerce yürütülür.
 */
export function GarajimSayfa(): React.ReactElement {
  const { araclar, aktifAracId, yukleniyor, hata, aktifAracSec, yenile } =
    useAktifArac();

  const [formAcik, setFormAcik] = React.useState(false);
  const [duzenlenecekArac, setDuzenlenecekArac] = React.useState<Arac | null>(
    null,
  );
  const [silinecekArac, setSilinecekArac] = React.useState<Arac | null>(null);

  const yeniAracAc = (): void => {
    setDuzenlenecekArac(null);
    setFormAcik(true);
  };

  const duzenleAc = (arac: Arac): void => {
    setDuzenlenecekArac(arac);
    setFormAcik(true);
  };

  return (
    <div className="space-y-6">
      <SayfaBaslik
        baslik={METINLER.garajim.baslik}
        altBaslik={
          araclar.length > 0
            ? `${araclar.length} araç kayıtlı. ${METINLER.garajim.altBaslik}`
            : METINLER.garajim.altBaslik
        }
        aksiyon={
          <Button onClick={yeniAracAc}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{METINLER.garajim.yeniAracDugme}</span>
          </Button>
        }
      />

      <AracListesi
        araclar={araclar}
        aktifAracId={aktifAracId}
        yukleniyor={yukleniyor}
        hata={hata}
        onYenile={yenile}
        onYeniAracAc={yeniAracAc}
        onSeciliYap={aktifAracSec}
        onDuzenle={duzenleAc}
        onSil={(arac) => setSilinecekArac(arac)}
      />

      <AracFormDialog
        acik={formAcik}
        onAcikDegis={(acik) => {
          setFormAcik(acik);
          if (!acik) {
            setDuzenlenecekArac(null);
          }
        }}
        duzenlenecekArac={duzenlenecekArac}
        onBasarili={(aracId) => {
          if (!duzenlenecekArac) {
            aktifAracSec(aracId);
          }
        }}
      />

      <AracSilOnay
        arac={silinecekArac}
        onKapat={() => setSilinecekArac(null)}
      />
    </div>
  );
}
