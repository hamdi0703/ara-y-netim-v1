import * as React from 'react';
import { useNavigate } from 'react-router-dom';
import { aracTamAdiOlustur } from '@/calc/genelHesaplar';
import { BosDurum, HataDurumu, YuklemeDurumu } from '@/components/common/DurumVeBaslik';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select';
import { METINLER } from '@/core/metinler';
import { ROTALAR } from '@/core/sabitler';
import { useMasraflar, useYakitKayitlari } from '@/data/altKayitlarRepo';
import { useAktifArac } from '@/features/araclar/AktifAracSaglayici';
import { HarcamaGrafigiKarti } from '@/features/raporlar/HarcamaGrafigiKarti';
import { KategoriDagilimKarti } from '@/features/raporlar/KategoriDagilimKarti';
import { TuketimGrafigiKarti } from '@/features/raporlar/TuketimGrafigiKarti';

/**
 * Raporlar sayfasında araç seçici ve üç grafik kartını bir araya getiren panel bileşeni.
 * Ne yapar: Seçili araç için aylık/yıllık masraf, kategori dağılımı ve yakıt tüketimi grafiklerini yönetir.
 * Neye bağlı: useAktifArac, useYakitKayitlari, useMasraflar ve 3 Recharts grafik kartına.
 * Nasıl çalışır: Yükleme, hata ve boş araç durumlarını kontrol ederek her grafiği canlı veriyle besler.
 */
export function RaporlarPaneli(): React.ReactElement {
  const navigate = useNavigate();
  const { araclar, aktifAracId, yukleniyor: araclarYukleniyor } = useAktifArac();

  const [seciliAracId, setSeciliAracId] = React.useState<number | null>(
    aktifAracId,
  );
  const [yenilemeAnahtari, setYenilemeAnahtari] = React.useState(0);

  React.useEffect(() => {
    if (araclar.length === 0) {
      setSeciliAracId(null);
      return;
    }
    const mevcutMu =
      seciliAracId !== null && araclar.some((a) => a.id === seciliAracId);
    if (!mevcutMu) {
      setSeciliAracId(aktifAracId ?? araclar[0]?.id ?? null);
    }
  }, [araclar, aktifAracId, seciliAracId]);

  const {
    veri: yakitKayitlari,
    yukleniyor: yakitYukleniyor,
    hata: yakitHata,
  } = useYakitKayitlari(seciliAracId, yenilemeAnahtari);
  const {
    veri: masraflar,
    yukleniyor: masrafYukleniyor,
    hata: masrafHata,
  } = useMasraflar(seciliAracId, yenilemeAnahtari);

  if (araclarYukleniyor) {
    return <YuklemeDurumu kartSayisi={2} />;
  }

  if (araclar.length === 0) {
    return (
      <BosDurum
        ikon="chart"
        baslik={METINLER.raporlar.bosAracBaslik}
        aciklama={METINLER.raporlar.bosAracAciklama}
        aksiyonMetni={METINLER.raporlar.bosDugme}
        onAksiyon={() => navigate(ROTALAR.garajim)}
      />
    );
  }

  const yukleniyor = yakitYukleniyor || masrafYukleniyor;
  const hata = yakitHata ?? masrafHata;

  return (
    <div className="space-y-5">
      {araclar.length > 1 && seciliAracId !== null && (
        <div className="max-w-xs">
          <Select
            value={String(seciliAracId)}
            onValueChange={(deger) => setSeciliAracId(Number(deger))}
          >
            <SelectTrigger aria-label="Raporlanacak aracı seçin">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {araclar.map((arac) => (
                <SelectItem key={arac.id} value={String(arac.id)}>
                  {aracTamAdiOlustur(arac)}
                  {arac.plaka ? ` (${arac.plaka})` : ''}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {yukleniyor ? (
        <YuklemeDurumu kartSayisi={2} />
      ) : hata ? (
        <HataDurumu
          mesaj={hata}
          onTekrarDene={() => setYenilemeAnahtari((onceki) => onceki + 1)}
        />
      ) : (
        <div className="space-y-5">
          <HarcamaGrafigiKarti masraflar={masraflar} />
          <KategoriDagilimKarti masraflar={masraflar} />
          <TuketimGrafigiKarti yakitKayitlari={yakitKayitlari} />
        </div>
      )}
    </div>
  );
}
