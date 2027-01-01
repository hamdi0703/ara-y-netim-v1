import type * as React from 'react';
import { FileDown, Pencil, Star, Trash2 } from 'lucide-react';
import {
  aracTamAdiOlustur,
  aracYasiHesapla,
  kmBicimlendir,
} from '@/calc/genelHesaplar';
import { TrPlakaRozeti } from '@/components/common/TrPlakaRozeti';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardFooter } from '@/components/ui/Card';
import { Badge, cn } from '@/components/ui/TemelOge';
import { METINLER } from '@/core/metinler';
import {
  aracRengiBilgisiGetir,
  kasaTipiEtiketiGetir,
  yakitTuruEtiketiGetir,
} from '@/core/sabitler';
import type { Arac } from '@/core/tipler';
import { AracKapakGorseli } from '@/features/araclar/KasaTipiGorseli';

export interface AracDetayBilgiProps {
  arac: Arac;
  seciliMi: boolean;
  pdfHazirlaniyor?: boolean;
  onSeciliYap: () => void;
  onPdfIndir: () => void;
  onDuzenle: () => void;
  onSil: () => void;
}

/**
 * Araç detay sayfasındaki ana teknik bilgi, kapak görseli, TR plaka, PDF dışa aktarma ve yönetim kartı.
 * Ne yapar: Aracın fotoğraf/kasa görseli ile tüm teknik bilgilerini düzenli sunar; varsayılan seçimi, Türkçe PDF indir, düzenle ve sil düğmeleri verir.
 * Neye bağlı: AracKapakGorseli, TrPlakaRozeti, src/calc/genelHesaplar.ts ve src/core sabitlerine.
 * Nasıl çalışır: 360 px genişlikte sararak taşma yapmaz; tüm düğmelerde en az 44 px dokunma alanı korur.
 */
export function AracDetayBilgi({
  arac,
  seciliMi,
  pdfHazirlaniyor = false,
  onSeciliYap,
  onPdfIndir,
  onDuzenle,
  onSil,
}: AracDetayBilgiProps): React.ReactElement {
  const tamAd = aracTamAdiOlustur(arac);
  const aracYasi = aracYasiHesapla(arac.yil);
  const renkBilgisi = aracRengiBilgisiGetir(arac.renk);

  const ozellikler = [
    {
      etiket: 'Yakıt Türü',
      deger: yakitTuruEtiketiGetir(arac.yakit_turu),
    },
    {
      etiket: 'Güncel Kilometre',
      deger: kmBicimlendir(arac.guncel_km),
    },
    {
      etiket: 'Model Yılı',
      deger:
        aracYasi > 0 ? `${arac.yil} (${aracYasi} yaşında)` : `${arac.yil}`,
    },
    {
      etiket: 'Kasa & Renk',
      deger: `${kasaTipiEtiketiGetir(arac.kasa_tipi)}${renkBilgisi ? ` · ${renkBilgisi.etiket}` : ''}`,
    },
  ];

  return (
    <Card className="overflow-hidden">
      <div className="grid grid-cols-1 md:grid-cols-12">
        <div className="md:col-span-4">
          <AracKapakGorseli
            fotograf={arac.fotograf}
            kasaTipi={arac.kasa_tipi}
            renk={arac.renk}
            aracAdi={tamAd}
            yukseklikSinifi="h-44 md:h-full md:min-h-[210px]"
          />
        </div>

        <CardContent className="p-5 sm:p-6 space-y-5 md:col-span-8">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-2 min-w-0">
              <h1 className="truncate text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                {tamAd}
              </h1>
              <div className="flex flex-wrap items-center gap-2">
                <TrPlakaRozeti plaka={arac.plaka} />
                {seciliMi && (
                  <Badge variant="default">
                    <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                    <span>{METINLER.garajim.seciliDurum}</span>
                  </Badge>
                )}
              </div>
            </div>
          </div>

          <dl className="grid grid-cols-2 gap-3">
            {ozellikler.map((ozellik) => (
              <div
                key={ozellik.etiket}
                className="rounded-xl border border-border/80 bg-secondary/40 px-3.5 py-2.5 min-w-0"
              >
                <dt className="text-[11px] font-medium text-muted-foreground">
                  {ozellik.etiket}
                </dt>
                <dd className="mt-0.5 truncate text-sm font-semibold text-foreground">
                  {ozellik.deger}
                </dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </div>

      <CardFooter className="border-t border-border/70 bg-secondary/20 pt-3.5 pb-3.5 flex-wrap justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant={seciliMi ? 'soft' : 'outline'}
            onClick={onSeciliYap}
            aria-pressed={seciliMi}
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

          <Button
            variant="outline"
            disabled={pdfHazirlaniyor}
            onClick={onPdfIndir}
          >
            <FileDown className="h-4 w-4" aria-hidden="true" />
            <span>
              {pdfHazirlaniyor
                ? METINLER.genel.hazirlaniyor
                : METINLER.garajim.pdfIndir}
            </span>
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" onClick={onDuzenle}>
            <Pencil className="h-4 w-4" aria-hidden="true" />
            <span>{METINLER.genel.duzenle}</span>
          </Button>
          <Button variant="destructive" onClick={onSil}>
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>{METINLER.genel.sil}</span>
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
