import * as React from 'react';
import { Archive, Download, Upload } from 'lucide-react';
import { bugunIsoTarih, tarihBicimlendir } from '@/calc/bicimlendir';
import { OnayPenceresi } from '@/components/common/FormVeOnay';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { useToast } from '@/components/ui/ToastSistemi';
import { METINLER } from '@/core/metinler';
import type { DogrulanmisYedek } from '@/core/tipler';
import { sonYedekTarihiKaydet, sonYedekTarihiOku } from '@/data/tercihler';
import { yedekVerisiniGeriYukle, yedekZipDogrula, yedekZipOlustur } from '@/data/yedeklemeRepo';
import { useAktifArac } from '@/features/araclar/AktifAracSaglayici';

/**
 * Ayarlar sayfasında tam ZIP yedekleme ve ön doğrulamalı atomik geri yükleme kartı.
 * Ne yapar: Tüm 6 tablo + belgeleri tek ZIP olarak indirir; geri yüklemede önce ZIP'i doğrular, onay alır ve tek transaction'da yazar.
 * Neye bağlı: src/data/yedeklemeRepo.ts, src/data/tercihler.ts ve OnayPenceresi bileşenine.
 * Nasıl çalışır: Bozuk ZIP veya eksik belgede mevcut veriye hiç dokunmadan Türkçe hata gösterir.
 */
export function YedeklemeKarti(): React.ReactElement {
  const toast = useToast();
  const { yenile } = useAktifArac();
  const dosyaGirdiRef = React.useRef<HTMLInputElement | null>(null);

  const [sonYedekTarihi, setSonYedekTarihi] = React.useState<string | null>(() =>
    sonYedekTarihiOku(),
  );
  const [yedekAliniyor, setYedekAliniyor] = React.useState(false);
  const [dogrulaniyor, setDogrulaniyor] = React.useState(false);
  const [geriYukleniyor, setGeriYukleniyor] = React.useState(false);
  const [onayBekleyenYedek, setOnayBekleyenYedek] =
    React.useState<DogrulanmisYedek | null>(null);
  const [bilgiMesaji, setBilgiMesaji] = React.useState<string | null>(null);
  const [hataMesaji, setHataMesaji] = React.useState<string | null>(null);

  const yedekIndirTiklandi = async (): Promise<void> => {
    setYedekAliniyor(true);
    setBilgiMesaji(null);
    setHataMesaji(null);
    try {
      const zipBlob = await yedekZipOlustur();
      const bugun = bugunIsoTarih();
      const url = URL.createObjectURL(zipBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `ototakip-yedek-${bugun}.zip`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      sonYedekTarihiKaydet(bugun);
      setSonYedekTarihi(bugun);
      setBilgiMesaji(METINLER.yedekleme.basariliYedek);
      toast.basari(METINLER.yedekleme.basariliYedek);
    } catch (hata) {
      setHataMesaji(
        hata instanceof Error ? hata.message : METINLER.genel.beklenmeyenHata,
      );
    } finally {
      setYedekAliniyor(false);
    }
  };

  const yedekDosyasiSecildi = async (
    olay: React.ChangeEvent<HTMLInputElement>,
  ): Promise<void> => {
    const dosya = olay.target.files?.[0];
    olay.target.value = '';
    if (!dosya) {
      return;
    }

    setDogrulaniyor(true);
    setBilgiMesaji(null);
    setHataMesaji(null);
    try {
      const dogrulanmis = await yedekZipDogrula(dosya);
      setOnayBekleyenYedek(dogrulanmis);
    } catch (hata) {
      setHataMesaji(
        hata instanceof Error ? hata.message : METINLER.yedekleme.bozukZipHata,
      );
    } finally {
      setDogrulaniyor(false);
    }
  };

  const geriYuklemeyiOnayla = async (): Promise<void> => {
    if (!onayBekleyenYedek) {
      return;
    }
    setGeriYukleniyor(true);
    setHataMesaji(null);
    try {
      await yedekVerisiniGeriYukle(onayBekleyenYedek);
      const bugun = bugunIsoTarih();
      sonYedekTarihiKaydet(bugun);
      setSonYedekTarihi(bugun);
      setOnayBekleyenYedek(null);
      setBilgiMesaji(METINLER.yedekleme.basariliGeriYukle);
      toast.basari(METINLER.yedekleme.basariliGeriYukle);
      yenile();
    } catch (hata) {
      setOnayBekleyenYedek(null);
      setHataMesaji(
        hata instanceof Error ? hata.message : METINLER.genel.beklenmeyenHata,
      );
    } finally {
      setGeriYukleniyor(false);
    }
  };

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Archive className="h-5 w-5 text-primary" aria-hidden="true" />
            <span>{METINLER.yedekleme.baslik}</span>
          </CardTitle>
          <CardDescription>{METINLER.yedekleme.aciklama}</CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <p className="text-xs text-muted-foreground">
            Son yedek tarihi:{' '}
            <span className="font-semibold text-foreground">
              {sonYedekTarihi
                ? tarihBicimlendir(sonYedekTarihi)
                : 'Henüz yedek alınmadı'}
            </span>
          </p>

          <div className="flex flex-wrap gap-2.5">
            <Button
              disabled={yedekAliniyor || dogrulaniyor}
              onClick={() => {
                void yedekIndirTiklandi();
              }}
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>
                {yedekAliniyor
                  ? METINLER.genel.hazirlaniyor
                  : METINLER.yedekleme.yedekAlDugme}
              </span>
            </Button>

            <input
              ref={dosyaGirdiRef}
              type="file"
              accept=".zip,application/zip"
              onChange={(olay) => {
                void yedekDosyasiSecildi(olay);
              }}
              className="sr-only"
            />
            <Button
              variant="outline"
              disabled={yedekAliniyor || dogrulaniyor}
              onClick={() => dosyaGirdiRef.current?.click()}
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>
                {dogrulaniyor
                  ? 'Doğrulanıyor...'
                  : METINLER.yedekleme.geriYukleDugme}
              </span>
            </Button>
          </div>

          {bilgiMesaji && (
            <p
              role="status"
              className="rounded-xl border border-emerald-500/35 bg-emerald-50/70 px-3.5 py-2.5 text-xs font-medium text-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200"
            >
              {bilgiMesaji}
            </p>
          )}

          {hataMesaji && (
            <p
              role="alert"
              className="rounded-xl border border-destructive/35 bg-destructive/10 px-3.5 py-2.5 text-xs font-medium text-destructive"
            >
              {hataMesaji}
            </p>
          )}
        </CardContent>
      </Card>

      <OnayPenceresi
        acik={Boolean(onayBekleyenYedek)}
        onAcikDegis={(acik) => {
          if (!acik && !geriYukleniyor) {
            setOnayBekleyenYedek(null);
          }
        }}
        baslik={METINLER.yedekleme.onayBaslik}
        aciklama={METINLER.yedekleme.onayAciklama}
        onayMetni={METINLER.yedekleme.onayDugme}
        yukleniyor={geriYukleniyor}
        yukleniyorMetni="Geri yükleniyor..."
        tehlikeli
        onOnayla={geriYuklemeyiOnayla}
      >
        {onayBekleyenYedek && (
          <div className="rounded-xl border border-border bg-secondary/60 p-3.5 text-xs space-y-1.5">
            <p className="font-semibold text-foreground">
              Doğrulanan yedek içeriği (Şema v{onayBekleyenYedek.semaSurumu}):
            </p>
            <ul className="grid grid-cols-2 gap-1.5 text-muted-foreground">
              <li>Araç: {onayBekleyenYedek.araclar.length}</li>
              <li>Yakıt kaydı: {onayBekleyenYedek.yakit_kayitlari.length}</li>
              <li>Masraf: {onayBekleyenYedek.masraflar.length}</li>
              <li>Hatırlatma: {onayBekleyenYedek.hatirlatmalar.length}</li>
              <li>Belge dosyası: {onayBekleyenYedek.belgeler.length}</li>
              <li>Ekspertiz kaydı: {onayBekleyenYedek.ekspertiz.length}</li>
            </ul>
          </div>
        )}
      </OnayPenceresi>
    </>
  );
}
