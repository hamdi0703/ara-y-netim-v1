import * as React from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { AltMenu, HizliEkleDugmesi, HizliIslemMenusu, YanMenu } from '@/components/layout/GezinmeMenuleri';
import { aracDetayYolu } from '@/core/sabitler';
import { useAktifArac } from '@/features/araclar/AktifAracSaglayici';
import { AracFormDialog } from '@/features/araclar/AracFormDialog';
import { PwaGuncellemeBildirimi } from '@/features/bildirimler/UygulamaBildirimleri';
import { HatirlatmaFormDialog } from '@/features/hatirlatmalar/HatirlatmaFormDialog';
import { MasrafFormDialog } from '@/features/kayitlar/MasrafFormDialog';
import { YakitFormDialog } from '@/features/kayitlar/YakitFormDialog';

/**
 * Tüm sayfaları çevreleyen duyarlı (mobil öncelikli) uygulama kabuğu.
 * Ne yapar: Telefonda alt menü, geniş ekranda yan menü, yüzen `+` düğmesi ve tüm hızlı kayıt formlarını yönetir.
 * Neye bağlı: react-router-dom, useAktifArac, HizliIslemMenusu ve araç/yakıt/masraf/hatırlatma form pencerelerine.
 * Nasıl çalışır: `+` düğmesinden seçilen işleme göre ilgili modalı aktif araç ön seçili olarak açar.
 */
export function UygulamaKabugu(): React.ReactElement {
  const navigate = useNavigate();
  const { araclar, aktifAracId, aktifAracSec } = useAktifArac();
  const [hizliMenuAcik, setHizliMenuAcik] = React.useState(false);
  const [hizliAracEkleAcik, setHizliAracEkleAcik] = React.useState(false);
  const [hizliYakitEkleAcik, setHizliYakitEkleAcik] = React.useState(false);
  const [hizliMasrafEkleAcik, setHizliMasrafEkleAcik] = React.useState(false);
  const [hizliHatirlatmaAcik, setHizliHatirlatmaAcik] = React.useState(false);

  const aracEklendi = (yeniAracId: number): void => {
    aktifAracSec(yeniAracId);
    navigate(aracDetayYolu(yeniAracId));
  };

  return (
    <div className="min-h-dvh bg-background text-foreground flex flex-col md:flex-row">
      <PwaGuncellemeBildirimi />
      <YanMenu onHizliEkleAc={() => setHizliMenuAcik(true)} />

      <main className="flex-1 min-w-0 pb-[calc(6.5rem+env(safe-area-inset-bottom))] md:pb-12">
        <div className="mx-auto w-full max-w-4xl px-4 pt-5 sm:px-6 sm:pt-7">
          <Outlet />
        </div>
      </main>

      <AltMenu />
      <HizliEkleDugmesi onClick={() => setHizliMenuAcik(true)} />

      <HizliIslemMenusu
        acik={hizliMenuAcik}
        onAcikDegis={setHizliMenuAcik}
        aracVarMi={araclar.length > 0}
        onAracEkleSec={() => setHizliAracEkleAcik(true)}
        onYakitEkleSec={() => setHizliYakitEkleAcik(true)}
        onMasrafEkleSec={() => setHizliMasrafEkleAcik(true)}
        onHatirlatmaEkleSec={() => setHizliHatirlatmaAcik(true)}
      />

      <AracFormDialog
        acik={hizliAracEkleAcik}
        onAcikDegis={setHizliAracEkleAcik}
        onBasarili={aracEklendi}
      />

      <YakitFormDialog
        acik={hizliYakitEkleAcik}
        onAcikDegis={setHizliYakitEkleAcik}
        araclar={araclar}
        varsayilanAracId={aktifAracId}
      />

      <MasrafFormDialog
        acik={hizliMasrafEkleAcik}
        onAcikDegis={setHizliMasrafEkleAcik}
        araclar={araclar}
        varsayilanAracId={aktifAracId}
      />

      <HatirlatmaFormDialog
        acik={hizliHatirlatmaAcik}
        onAcikDegis={setHizliHatirlatmaAcik}
        araclar={araclar}
        varsayilanAracId={aktifAracId}
      />
    </div>
  );
}
