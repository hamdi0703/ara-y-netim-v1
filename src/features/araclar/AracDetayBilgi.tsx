import type * as React from 'react';
import { FileDown, Pencil, Star, Trash2 } from 'lucide-react';
import { aracTamAdiOlustur, aracYasiHesapla, kmBicimlendir } from '@/calc/genelHesaplar';
import { Ikon } from '@/components/common/DurumVeBaslik';
import { Badge, cn } from '@/components/ui/TemelOge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardFooter } from '@/components/ui/Card';
import { METINLER } from '@/core/metinler';
import { yakitTuruEtiketiGetir } from '@/core/sabitler';
import type { Arac } from '@/core/tipler';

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
 * Araç detay sayfasındaki ana teknik bilgi, PDF dışa aktarma ve yönetim kartı.
 * Ne yapar: Aracın teknik bilgilerini düzenli sunar; varsayılan seçimi, Türkçe PDF indir, düzenle ve sil düğmeleri verir.
 * Neye bağlı: src/calc/aracHesaplari.ts, yakitTuruEtiketiGetir ve UI Card/Button bileşenlerine.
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

  const ozellikler = [
    {
      etiket: 'Plaka',
      deger: arac.plaka || METINLER.genel.plakasiz,
    },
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
  ];

  return (
    <Card>
      <CardContent className="p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
              <Ikon ad="car" className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <h1 className="truncate text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                {tamAd}
              </h1>
              <p className="mt-0.5 text-sm text-muted-foreground">
                {arac.plaka || METINLER.genel.plakasiz}
              </p>
            </div>
          </div>

          {seciliMi && (
            <Badge variant="default">
              <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              {METINLER.garajim.seciliDurum}
            </Badge>
          )}
        </div>

        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {ozellikler.map((ozellik) => (
            <div
              key={ozellik.etiket}
              className="rounded-xl border border-border/80 bg-secondary/40 px-4 py-3 min-w-0"
            >
              <dt className="text-xs font-medium text-muted-foreground">
                {ozellik.etiket}
              </dt>
              <dd className="mt-1 truncate text-sm font-semibold text-foreground">
                {ozellik.deger}
              </dd>
            </div>
          ))}
        </dl>
      </CardContent>

      <CardFooter className="border-t border-border/70 pt-4 pb-4 flex-wrap justify-between gap-2.5">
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
