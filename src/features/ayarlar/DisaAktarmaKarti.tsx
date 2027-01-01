import * as React from 'react';
import { FileDown, FileSpreadsheet } from 'lucide-react';
import { aracTamAdiOlustur } from '@/calc/genelHesaplar';
import { bugunIsoTarih } from '@/calc/bicimlendir';
import { csvDosyasiIndir, kayitlarCsvMetniOlustur } from '@/calc/dosyaDisaAktar';
import { aracGecmisiPdfOlustur, pdfDosyasiIndir } from '@/calc/pdfOlustur';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select';
import { useToast } from '@/components/ui/ToastSistemi';
import { METINLER } from '@/core/metinler';
import { aracinMasraflariniGetir, aracinYakitKayitlariniGetir, tumMasraflariGetir, tumYakitKayitlariniGetir } from '@/data/altKayitlarRepo';
import { aracinEkspertizRaporunuGetir, aracinEkspertiziniGetir } from '@/data/aracEkRepo';
import { useAktifArac } from '@/features/araclar/AktifAracSaglayici';

/**
 * Ayarlar sayfasında Excel uyumlu CSV ve Türkçe karakter destekli PDF dışa aktarma kartı.
 * Ne yapar: Tüm kayıtları UTF-8 BOM CSV olarak, seçili aracın geçmişini gömülü fontlu PDF olarak indirir.
 * Neye bağlı: src/calc/csvOlustur.ts, src/calc/pdfOlustur.ts, useAktifArac ve veri katmanı fonksiyonlarına.
 * Nasıl çalışır: Tamamen yerel çalışır, internet gerektirmez ve hata durumunda anlaşılır mesaj verir.
 */
export function DisaAktarmaKarti(): React.ReactElement {
  const toast = useToast();
  const { araclar, aktifAracId } = useAktifArac();
  const [seciliAracId, setSeciliAracId] = React.useState<number | null>(
    aktifAracId,
  );
  const [islemde, setIslemde] = React.useState<'csv' | 'pdf' | null>(null);
  const [hataMesaji, setHataMesaji] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (araclar.length === 0) {
      setSeciliAracId(null);
      return;
    }
    if (
      seciliAracId === null ||
      !araclar.some((arac) => arac.id === seciliAracId)
    ) {
      setSeciliAracId(aktifAracId ?? araclar[0]?.id ?? null);
    }
  }, [araclar, aktifAracId, seciliAracId]);

  const csvIndirTiklandi = async (): Promise<void> => {
    setIslemde('csv');
    setHataMesaji(null);
    try {
      const [yakitlar, masraflar] = await Promise.all([
        tumYakitKayitlariniGetir(),
        tumMasraflariGetir(),
      ]);
      const csvMetni = kayitlarCsvMetniOlustur(araclar, yakitlar, masraflar);
      csvDosyasiIndir(csvMetni, `ototakip-kayitlar-${bugunIsoTarih()}.csv`);
      toast.basari('Kayıtlar CSV dosyası indirildi.');
    } catch (hata) {
      setHataMesaji(
        hata instanceof Error ? hata.message : METINLER.genel.beklenmeyenHata,
      );
    } finally {
      setIslemde(null);
    }
  };

  const pdfIndirTiklandi = async (): Promise<void> => {
    const arac = araclar.find((a) => a.id === seciliAracId);
    if (!arac) {
      return;
    }
    setIslemde('pdf');
    setHataMesaji(null);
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
    } catch (hata) {
      setHataMesaji(
        hata instanceof Error ? hata.message : METINLER.genel.beklenmeyenHata,
      );
    } finally {
      setIslemde(null);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{METINLER.disaAktar.baslik}</CardTitle>
        <CardDescription>{METINLER.disaAktar.aciklama}</CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="outline"
            disabled={islemde !== null || araclar.length === 0}
            onClick={() => {
              void csvIndirTiklandi();
            }}
          >
            <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
            <span>
              {islemde === 'csv'
                ? METINLER.genel.hazirlaniyor
                : METINLER.disaAktar.csvDugme}
            </span>
          </Button>
        </div>

        {araclar.length > 0 && seciliAracId !== null && (
          <div className="flex flex-col gap-2.5 pt-1 sm:flex-row sm:items-center">
            <div className="w-full sm:max-w-xs">
              <Select
                value={String(seciliAracId)}
                onValueChange={(deger) => setSeciliAracId(Number(deger))}
              >
                <SelectTrigger aria-label="PDF raporu için araç seçin">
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

            <Button
              disabled={islemde !== null}
              onClick={() => {
                void pdfIndirTiklandi();
              }}
            >
              <FileDown className="h-4 w-4" aria-hidden="true" />
              <span>
                {islemde === 'pdf'
                  ? METINLER.genel.hazirlaniyor
                  : METINLER.disaAktar.pdfDugme}
              </span>
            </Button>
          </div>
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
  );
}
