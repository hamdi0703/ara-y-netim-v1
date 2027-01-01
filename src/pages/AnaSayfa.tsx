import * as React from 'react';
import { Link } from 'react-router-dom';
import { Ikon, SayfaBaslik } from '@/components/common/DurumVeBaslik';
import { Button } from '@/components/ui/Button';
import { METINLER } from '@/core/metinler';
import { ROTALAR, UYGULAMA_BILGISI } from '@/core/sabitler';
import { useHatirlatmalar, useMasraflar, useYakitKayitlari } from '@/data/altKayitlarRepo';
import { AktifAracOzetKarti } from '@/features/anasayfa/AktifAracOzetKarti';
import { OzetMetriklerBolumu, SonKayitlarBolumu, YaklasanHatirlatmalarKarti } from '@/features/anasayfa/AnaSayfaOzetBolumleri';
import { useAktifArac } from '@/features/araclar/AktifAracSaglayici';
import { AracFormDialog } from '@/features/araclar/AracFormDialog';
import { SistemUyarilariBolumu } from '@/features/bildirimler/UygulamaBildirimleri';
import { HatirlatmaFormDialog } from '@/features/hatirlatmalar/HatirlatmaFormDialog';
import { YakitFormDialog } from '@/features/kayitlar/YakitFormDialog';

/**
 * Uygulamanın başlangıç (Ana Sayfa) ekranı.
 * Ne yapar: Ayarlar erişimini, aktif araç kartını, yaklaşan hatırlatmaları, aylık harcama ve tüketim özetini, son kayıtları bir araya getirir.
 * Neye bağlı: useAktifArac, src/data/altKayitlarRepo.ts hook'ları ve Ana Sayfa bölüm bileşenlerine.
 * Nasıl çalışır: Araç yoksa ilk aracı ekleme akışını, araç varsa aktif aracın canlı özetlerini gösterir.
 */
export function AnaSayfa(): React.ReactElement {
  const {
    araclar,
    aktifArac,
    aktifAracId,
    yukleniyor,
    hata,
    aktifAracSec,
    yenile,
  } = useAktifArac();

  const { veri: aktifYakitlar } = useYakitKayitlari(aktifAracId);
  const { veri: aktifMasraflar } = useMasraflar(aktifAracId);
  const { veri: tumHatirlatmalar } = useHatirlatmalar();

  const [aracFormAcik, setAracFormAcik] = React.useState(false);
  const [yakitFormAcik, setYakitFormAcik] = React.useState(false);
  const [hatirlatmaFormAcik, setHatirlatmaFormAcik] = React.useState(false);

  return (
    <div className="space-y-6">
      <SayfaBaslik
        baslik={UYGULAMA_BILGISI.ad}
        altBaslik={METINLER.anaSayfa.altBaslik}
        aksiyon={
          <Button
            asChild
            variant="outline"
            size="icon"
            aria-label={METINLER.genel.ayarlarAc}
            title={METINLER.ayarlar.baslik}
          >
            <Link to={ROTALAR.ayarlar}>
              <Ikon ad="settings" className="h-5 w-5" />
            </Link>
          </Button>
        }
      />

      <AktifAracOzetKarti
        araclar={araclar}
        aktifArac={aktifArac}
        yukleniyor={yukleniyor}
        hata={hata}
        onYenile={yenile}
        onAktifAracDegis={aktifAracSec}
        onIlkAracEkle={() => setAracFormAcik(true)}
      />

      <SistemUyarilariBolumu aracSayisi={araclar.length} />

      {aktifArac && (
        <>
          <YaklasanHatirlatmalarKarti
            hatirlatmalar={tumHatirlatmalar}
            araclar={araclar}
            onHatirlatmaEkle={() => setHatirlatmaFormAcik(true)}
          />

          <OzetMetriklerBolumu
            yakitKayitlari={aktifYakitlar}
            masraflar={aktifMasraflar}
          />

          <SonKayitlarBolumu
            yakitKayitlari={aktifYakitlar}
            masraflar={aktifMasraflar}
            onYakitEkle={() => setYakitFormAcik(true)}
          />
        </>
      )}

      <AracFormDialog
        acik={aracFormAcik}
        onAcikDegis={setAracFormAcik}
        onBasarili={(yeniId) => aktifAracSec(yeniId)}
      />

      <YakitFormDialog
        acik={yakitFormAcik}
        onAcikDegis={setYakitFormAcik}
        araclar={araclar}
        varsayilanAracId={aktifAracId}
      />

      <HatirlatmaFormDialog
        acik={hatirlatmaFormAcik}
        onAcikDegis={setHatirlatmaFormAcik}
        araclar={araclar}
        varsayilanAracId={aktifAracId}
      />
    </div>
  );
}
