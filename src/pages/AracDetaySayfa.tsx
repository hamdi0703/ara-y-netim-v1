import * as React from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { aracTamAdiOlustur } from '@/calc/genelHesaplar';
import { bugunIsoTarih } from '@/calc/bicimlendir';
import { aracGecmisiPdfOlustur, pdfDosyasiIndir } from '@/calc/pdfOlustur';
import { BosDurum, HataDurumu, YuklemeDurumu } from '@/components/common/DurumVeBaslik';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/ToastSistemi';
import { METINLER } from '@/core/metinler';
import { ROTALAR } from '@/core/sabitler';
import { aracinMasraflariniGetir, aracinYakitKayitlariniGetir } from '@/data/altKayitlarRepo';
import { useAracBagliSayilar, useAracDetay } from '@/data/araclarRepo';
import { aracinEkspertizRaporunuGetir, aracinEkspertiziniGetir } from '@/data/aracEkRepo';
import { useAktifArac } from '@/features/araclar/AktifAracSaglayici';
import { AracDetayBilgi } from '@/features/araclar/AracDetayBilgi';
import { AracDetayIslemler } from '@/features/araclar/AracDetayIslemler';
import { AracFormDialog } from '@/features/araclar/AracFormDialog';
import { AracSilOnay } from '@/features/araclar/AracListeBilesenleri';

/**
 * Tek bir aracın ayrıntılarını, belgelerini, ekspertizini, PDF raporunu ve kayıtlarını gösteren detay sayfası.
 * Ne yapar: URL parametresindeki araç kimliğine göre araç bilgilerini, 5 sekmeli kayıt/belge/ekspertiz yönetimini ve PDF indirmeyi sunar.
 * Neye bağlı: react-router-dom, src/data repo fonksiyonları, pdfOlustur ve araç detay bileşenlerine.
 * Nasıl çalışır: Araca girildiğinde o aracı aktif seçer; silme tamamlandığında Garajım sayfasına döner.
 */
export function AracDetaySayfa(): React.ReactElement {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const toast = useToast();
  const { araclar, aktifAracId, aktifAracSec } = useAktifArac();

  const sayisalId = id ? Number(id) : NaN;
  const gecerliId =
    Number.isInteger(sayisalId) && sayisalId > 0 ? sayisalId : null;

  const [yenilemeAnahtari, setYenilemeAnahtari] = React.useState(0);
  const { veri: arac, yukleniyor, hata } = useAracDetay(
    gecerliId,
    yenilemeAnahtari,
  );
  const { veri: bagliSayilar, yukleniyor: sayilarYukleniyor } =
    useAracBagliSayilar(gecerliId);

  const [duzenleAcik, setDuzenleAcik] = React.useState(false);
  const [silAcik, setSilAcik] = React.useState(false);
  const [pdfHazirlaniyor, setPdfHazirlaniyor] = React.useState(false);
  const [pdfHata, setPdfHata] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (arac && aktifAracId !== arac.id) {
      aktifAracSec(arac.id);
    }
  }, [arac, aktifAracId, aktifAracSec]);

  const pdfIndirTiklandi = async (): Promise<void> => {
    if (!arac) {
      return;
    }
    setPdfHazirlaniyor(true);
    setPdfHata(null);
    try {
      const [yakitKayitlari, masraflar, ekspertiz, ekspertizRaporu] =
        await Promise.all([
          aracinYakitKayitlariniGetir(arac.id),
          aracinMasraflariniGetir(arac.id),
          aracinEkspertiziniGetir(arac.id),
          aracinEkspertizRaporunuGetir(arac.id),
        ]);
      const pdfBaytlari = await aracGecmisiPdfOlustur({
        arac,
        yakitKayitlari,
        masraflar,
        ekspertiz,
        ekspertizRaporu,
      });
      const temizAd = aracTamAdiOlustur(arac)
        .toLocaleLowerCase('tr-TR')
        .replace(/[^a-z0-9]+/g, '-');
      pdfDosyasiIndir(
        pdfBaytlari,
        `ototakip-${temizAd || arac.id}-${bugunIsoTarih()}.pdf`,
      );
      toast.basari(METINLER.toast.pdfHazir);
    } catch (yakalanan) {
      setPdfHata(
        yakalanan instanceof Error
          ? yakalanan.message
          : METINLER.genel.beklenmeyenHata,
      );
    } finally {
      setPdfHazirlaniyor(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <Button asChild variant="ghost" className="-ml-2">
          <Link to={ROTALAR.garajim}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{METINLER.garajim.baslik}</span>
          </Link>
        </Button>
      </div>

      {yukleniyor ? (
        <YuklemeDurumu kartSayisi={2} />
      ) : hata ? (
        <HataDurumu
          mesaj={hata}
          onTekrarDene={() => setYenilemeAnahtari((onceki) => onceki + 1)}
        />
      ) : !arac ? (
        <BosDurum
          ikon="car"
          baslik={METINLER.garajim.aracBulunamadiBaslik}
          aciklama={METINLER.garajim.aracBulunamadiAciklama}
          aksiyonMetni={METINLER.garajim.garajaDon}
          onAksiyon={() => navigate(ROTALAR.garajim)}
        />
      ) : (
        <>
          <AracDetayBilgi
            arac={arac}
            seciliMi={arac.id === aktifAracId}
            pdfHazirlaniyor={pdfHazirlaniyor}
            onSeciliYap={() => aktifAracSec(arac.id)}
            onPdfIndir={() => {
              void pdfIndirTiklandi();
            }}
            onDuzenle={() => setDuzenleAcik(true)}
            onSil={() => setSilAcik(true)}
          />

          {pdfHata && (
            <p
              role="alert"
              className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive"
            >
              {pdfHata}
            </p>
          )}

          <AracDetayIslemler
            arac={arac}
            araclar={araclar}
            sayilar={bagliSayilar}
            yukleniyor={sayilarYukleniyor}
          />

          <AracFormDialog
            acik={duzenleAcik}
            onAcikDegis={setDuzenleAcik}
            duzenlenecekArac={arac}
          />

          <AracSilOnay
            arac={silAcik ? arac : null}
            onKapat={() => setSilAcik(false)}
            onSilindi={() => navigate(ROTALAR.garajim, { replace: true })}
          />
        </>
      )}
    </div>
  );
}
