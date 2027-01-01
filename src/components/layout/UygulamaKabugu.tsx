import * as React from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import {
  AltMenu,
  HizliEkleDugmesi,
  HizliIslemMenusu,
  UstBar,
  YanMenu,
} from '@/components/layout/GezinmeMenuleri';
import { useToast } from '@/components/ui/ToastSistemi';
import { METINLER } from '@/core/metinler';
import { aracDetayYolu } from '@/core/sabitler';
import { yanMenuDaraltildiKaydet, yanMenuDaraltildiOku } from '@/data/tercihler';
import { useAktifArac } from '@/features/araclar/AktifAracSaglayici';
import { AracFormDialog } from '@/features/araclar/AracFormDialog';
import { PwaGuncellemeBildirimi } from '@/features/bildirimler/UygulamaBildirimleri';
import { HatirlatmaFormDialog } from '@/features/hatirlatmalar/HatirlatmaFormDialog';
import { MasrafFormDialog } from '@/features/kayitlar/MasrafFormDialog';
import { YakitFormDialog } from '@/features/kayitlar/YakitFormDialog';

/**
 * Tüm sayfaları çevreleyen modern dashboard uygulama kabuğu.
 * Ne yapar: Masaüstünde daraltılabilir sol menü ve üst bar, mobilde alt menü + yüzen `+` düğmesi ile hızlı kayıt formlarını yönetir.
 * Neye bağlı: react-router-dom, useAktifArac, useToast, src/data/tercihler ve hızlı kayıt pencerelerine.
 * Nasıl çalışır: Sol menü daraltma tercihini saklar; hızlı kayıtlar tamamlandığında Toast bildirimi verir.
 */
export function UygulamaKabugu(): React.ReactElement {
  const navigate = useNavigate();
  const toast = useToast();
  const { araclar, aktifAracId, aktifAracSec } = useAktifArac();
  const [daraltildi, setDaraltildi] = React.useState<boolean>(() =>
    yanMenuDaraltildiOku(),
  );
  const [hizliMenuAcik, setHizliMenuAcik] = React.useState(false);
  const [hizliAracEkleAcik, setHizliAracEkleAcik] = React.useState(false);
  const [hizliYakitEkleAcik, setHizliYakitEkleAcik] = React.useState(false);
  const [hizliMasrafEkleAcik, setHizliMasrafEkleAcik] = React.useState(false);
  const [hizliHatirlatmaAcik, setHizliHatirlatmaAcik] = React.useState(false);

  const daraltDegistir = (): void => {
    setDaraltildi((onceki) => {
      const yeni = !onceki;
      yanMenuDaraltildiKaydet(yeni);
      return yeni;
    });
  };

  const aracEklendi = (yeniAracId: number): void => {
    aktifAracSec(yeniAracId);
    navigate(aracDetayYolu(yeniAracId));
  };

  return (
    <div className="min-h-dvh bg-background text-foreground flex flex-col md:flex-row">
      <PwaGuncellemeBildirimi />
      <YanMenu
        daraltildi={daraltildi}
        onDaraltDegistir={daraltDegistir}
        onHizliEkleAc={() => setHizliMenuAcik(true)}
      />

      <div className="flex flex-1 flex-col min-w-0">
        <UstBar
          araclar={araclar}
          aktifAracId={aktifAracId}
          onAktifAracDegis={(id) => {
            aktifAracSec(id);
            toast.bilgi(METINLER.toast.varsayilanDegisti);
          }}
          onHizliEkleAc={() => setHizliMenuAcik(true)}
        />

        <main className="flex-1 min-w-0 pb-[calc(6.5rem+env(safe-area-inset-bottom))] md:pb-12">
          <div className="mx-auto w-full max-w-6xl px-4 pt-5 sm:px-6 sm:pt-7">
            <Outlet />
          </div>
        </main>
      </div>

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
