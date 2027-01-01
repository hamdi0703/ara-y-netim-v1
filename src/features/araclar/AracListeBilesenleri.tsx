import * as React from 'react';
import { ChevronRight, Pencil, Star, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { aracTamAdiOlustur, kmBicimlendir, toplamBagliKayitSayisi } from '@/calc/genelHesaplar';
import { Ikon, BosDurum, HataDurumu, YuklemeDurumu } from '@/components/common/DurumVeBaslik';
import { Badge, cn } from '@/components/ui/TemelOge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardFooter } from '@/components/ui/Card';
import { METINLER } from '@/core/metinler';
import { aracDetayYolu, yakitTuruEtiketiGetir } from '@/core/sabitler';
import type { Arac, AracBagliSayilar } from '@/core/tipler';
import { OnayPenceresi } from '@/components/common/FormVeOnay';
import { aracBagliKayitSayilariniGetir, aracSil } from '@/data/araclarRepo';

export interface AracKartiProps {
  arac: Arac;
  seciliMi: boolean;
  onSeciliYap: (aracId: number) => void;
  onDuzenle: (arac: Arac) => void;
  onSil: (arac: Arac) => void;
}

/**
 * Garajım listesinde tek bir aracı özetleyen etkileşimli kart bileşeni.
 * Ne yapar: Araç bilgilerini gösterir; karta tıklanınca detay sayfasına gider, alt satırda düzenle/sil/varsayılan aksiyonlarını sunar.
 * Neye bağlı: react-router-dom (Link), src/calc/aracHesaplari.ts, src/core sabitleri ve UI bileşenlerine.
 * Nasıl çalışır: 360 px genişlikte taşma yapmayan esnek düzen ve en az 44 px düğmelerle çalışır.
 */
export function AracKarti({
  arac,
  seciliMi,
  onSeciliYap,
  onDuzenle,
  onSil,
}: AracKartiProps): React.ReactElement {
  const tamAd = aracTamAdiOlustur(arac);

  return (
    <Card
      className={cn(
        'flex flex-col justify-between transition-colors duration-150',
        seciliMi && 'border-primary/50 ring-1 ring-primary/20',
      )}
    >
      <Link
        to={aracDetayYolu(arac.id)}
        onClick={() => onSeciliYap(arac.id)}
        className="group block rounded-t-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <CardContent className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                <Ikon ad="car" className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h2 className="truncate text-base font-bold text-foreground group-hover:text-primary transition-colors duration-150">
                  {tamAd}
                </h2>
                <p className="mt-0.5 truncate text-xs text-muted-foreground">
                  {arac.yil} • {arac.plaka || METINLER.genel.plakasiz}
                </p>
              </div>
            </div>

            <ChevronRight
              className="mt-1 h-5 w-5 shrink-0 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-primary"
              aria-hidden="true"
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Badge variant="secondary">
              {yakitTuruEtiketiGetir(arac.yakit_turu)}
            </Badge>
            <Badge variant="outline">{kmBicimlendir(arac.guncel_km)}</Badge>
            {seciliMi && (
              <Badge variant="default">
                <Star className="h-3 w-3 fill-current" aria-hidden="true" />
                {METINLER.garajim.seciliRozet}
              </Badge>
            )}
          </div>
        </CardContent>
      </Link>

      <CardFooter className="border-t border-border/70 pt-3 pb-3.5 justify-between gap-2">
        <Button
          variant={seciliMi ? 'soft' : 'ghost'}
          size="sm"
          onClick={() => onSeciliYap(arac.id)}
          aria-pressed={seciliMi}
          className="px-3"
        >
          <Star
            className={cn('h-4 w-4', seciliMi && 'fill-current')}
            aria-hidden="true"
          />
          <span>
            {seciliMi
              ? METINLER.garajim.seciliDurum
              : METINLER.garajim.seciliYap}
          </span>
        </Button>

        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            aria-label={`${tamAd} aracını düzenle`}
            title={METINLER.genel.duzenle}
            onClick={() => onDuzenle(arac)}
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label={`${tamAd} aracını sil`}
            title={METINLER.genel.sil}
            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
            onClick={() => onSil(arac)}
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}

export interface AracListesiProps {
  araclar: Arac[];
  aktifAracId: number | null;
  yukleniyor: boolean;
  hata: string | null;
  onYenile: () => void;
  onYeniAracAc: () => void;
  onSeciliYap: (aracId: number) => void;
  onDuzenle: (arac: Arac) => void;
  onSil: (arac: Arac) => void;
}

/**
 * Garajım sayfasındaki araç listesi bölümü (yükleme, hata, boş ve dolu durumları).
 * Ne yapar: Duruma göre iskelet yükleme, hata kartı, boş durum veya araç kartı ızgarası render eder.
 * Neye bağlı: AracKarti, BosDurum, YuklemeDurumu, HataDurumu ve METINLER sabitlerine.
 * Nasıl çalışır: Tüm araçları görünür ve etkileşimli bir 1/2 sütunlu grid içinde sıralar.
 */
export function AracListesi({
  araclar,
  aktifAracId,
  yukleniyor,
  hata,
  onYenile,
  onYeniAracAc,
  onSeciliYap,
  onDuzenle,
  onSil,
}: AracListesiProps): React.ReactElement {
  if (yukleniyor) {
    return <YuklemeDurumu kartSayisi={2} />;
  }

  if (hata) {
    return <HataDurumu mesaj={hata} onTekrarDene={onYenile} />;
  }

  if (araclar.length === 0) {
    return (
      <BosDurum
        ikon="car"
        baslik={METINLER.garajim.bosBaslik}
        aciklama={METINLER.garajim.bosAciklama}
        aksiyonMetni={METINLER.garajim.bosDugme}
        onAksiyon={onYeniAracAc}
      />
    );
  }

  return (
    <section aria-label="Kayıtlı araçlar" className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {araclar.map((arac) => (
        <AracKarti
          key={arac.id}
          arac={arac}
          seciliMi={arac.id === aktifAracId}
          onSeciliYap={onSeciliYap}
          onDuzenle={onDuzenle}
          onSil={onSil}
        />
      ))}
    </section>
  );
}

export interface AracSilOnayProps {
  arac: Arac | null;
  onKapat: () => void;
  onSilindi?: (silinenAracId: number) => void;
}

/**
 * Bir aracı bağlı tüm kayıtlarıyla birlikte silmek için onay penceresi bileşeni.
 * Ne yapar: Araca ait yakıt, masraf, hatırlatma ve belge sayılarını gösterir; onaylanınca atomik silme yapar.
 * Neye bağlı: OnayPenceresi, src/data/araclarRepo.ts ve src/calc/aracHesaplari.ts fonksiyonlarına.
 * Nasıl çalışır: `arac` prop'u dolduğunda bağlı sayıları okur, onayda `aracSil` çağırıp sonucu bildirir.
 */
export function AracSilOnay({
  arac,
  onKapat,
  onSilindi,
}: AracSilOnayProps): React.ReactElement {
  const [bagliSayilar, setBagliSayilar] =
    React.useState<AracBagliSayilar | null>(null);
  const [siliniyor, setSiliniyor] = React.useState(false);
  const [hataMesaji, setHataMesaji] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!arac) {
      setBagliSayilar(null);
      setHataMesaji(null);
      return;
    }

    let iptalEdildi = false;
    setHataMesaji(null);

    void aracBagliKayitSayilariniGetir(arac.id)
      .then((sayilar) => {
        if (!iptalEdildi) {
          setBagliSayilar(sayilar);
        }
      })
      .catch(() => {
        if (!iptalEdildi) {
          setBagliSayilar(null);
        }
      });

    return () => {
      iptalEdildi = true;
    };
  }, [arac]);

  const silmeyiOnayla = async (): Promise<void> => {
    if (!arac) {
      return;
    }
    setSiliniyor(true);
    setHataMesaji(null);
    try {
      const silinecekId = arac.id;
      await aracSil(silinecekId);
      onKapat();
      onSilindi?.(silinecekId);
    } catch (hata) {
      setHataMesaji(
        hata instanceof Error ? hata.message : METINLER.genel.beklenmeyenHata,
      );
    } finally {
      setSiliniyor(false);
    }
  };

  const aracAdi = arac ? aracTamAdiOlustur(arac) : '';
  const toplamBagli = bagliSayilar ? toplamBagliKayitSayisi(bagliSayilar) : 0;

  return (
    <OnayPenceresi
      acik={Boolean(arac)}
      onAcikDegis={(acik) => {
        if (!acik && !siliniyor) {
          onKapat();
        }
      }}
      baslik={
        aracAdi
          ? `"${aracAdi}" aracını silmek istiyor musunuz?`
          : METINLER.garajim.silmeBaslik
      }
      aciklama={METINLER.garajim.silmeUyariGenel}
      onayMetni={METINLER.garajim.silmeOnayDugme}
      yukleniyor={siliniyor}
      yukleniyorMetni={METINLER.garajim.siliniyor}
      tehlikeli
      onOnayla={silmeyiOnayla}
    >
      {bagliSayilar && (
        <div className="rounded-xl border border-border bg-secondary/60 p-3.5 text-xs text-foreground space-y-1.5">
          <p className="font-semibold">
            {toplamBagli > 0
              ? `Bu araçla birlikte silinecek toplam ${toplamBagli} bağlı kayıt:`
              : 'Bu araca bağlı ek yakıt, masraf, hatırlatma veya belge kaydı bulunmuyor.'}
          </p>
          {toplamBagli > 0 && (
            <ul className="grid grid-cols-2 gap-1.5 text-muted-foreground">
              <li>Yakıt kaydı: {bagliSayilar.yakitSayisi}</li>
              <li>Masraf: {bagliSayilar.masrafSayisi}</li>
              <li>Hatırlatma: {bagliSayilar.hatirlatmaSayisi}</li>
              <li>Belge: {bagliSayilar.belgeSayisi}</li>
            </ul>
          )}
        </div>
      )}

      {hataMesaji && (
        <p role="alert" className="text-xs font-medium text-destructive">
          {hataMesaji}
        </p>
      )}
    </OnayPenceresi>
  );
}
