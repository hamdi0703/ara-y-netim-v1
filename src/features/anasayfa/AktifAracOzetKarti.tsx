import type * as React from 'react';
import { ChevronRight, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { aracTamAdiOlustur, kmBicimlendir } from '@/calc/genelHesaplar';
import { BosDurum, HataDurumu, YuklemeDurumu } from '@/components/common/DurumVeBaslik';
import { TrPlakaRozeti } from '@/components/common/TrPlakaRozeti';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardFooter } from '@/components/ui/Card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select';
import { Badge } from '@/components/ui/TemelOge';
import { METINLER } from '@/core/metinler';
import { ROTALAR, aracDetayYolu, aracRengiBilgisiGetir, kasaTipiEtiketiGetir, yakitTuruEtiketiGetir } from '@/core/sabitler';
import type { Arac } from '@/core/tipler';
import { AracKapakGorseli } from '@/features/araclar/KasaTipiGorseli';

export interface AktifAracOzetKartiProps {
  araclar: Arac[];
  aktifArac: Arac | null;
  yukleniyor: boolean;
  hata: string | null;
  onYenile: () => void;
  onAktifAracDegis: (aracId: number) => void;
  onIlkAracEkle: () => void;
}

/**
 * Ana Sayfa'nın üst bölümünde seçili aracın fotoğraf/kasa görselini, TR plakasını ve hızlı geçişini sunan modern kart.
 * Ne yapar: Yükleme/hata/boş durumlarını yönetir; araç varsa güncel özetini ve hızlı araç seçiciyi gösterir.
 * Neye bağlı: AracKapakGorseli, TrPlakaRozeti, src/calc/genelHesaplar.ts ve UI bileşenlerine.
 * Nasıl çalışır: Birden fazla araç varsa üstte tek dokunuşla araç değiştirme listesi açar.
 */
export function AktifAracOzetKarti({
  araclar,
  aktifArac,
  yukleniyor,
  hata,
  onYenile,
  onAktifAracDegis,
  onIlkAracEkle,
}: AktifAracOzetKartiProps): React.ReactElement {
  if (yukleniyor) {
    return <YuklemeDurumu kartSayisi={1} />;
  }

  if (hata) {
    return <HataDurumu mesaj={hata} onTekrarDene={onYenile} />;
  }

  if (!aktifArac) {
    return (
      <BosDurum
        ikon="car"
        baslik={METINLER.anaSayfa.bosBaslik}
        aciklama={METINLER.anaSayfa.bosAciklama}
        aksiyonMetni={METINLER.anaSayfa.bosDugme}
        onAksiyon={onIlkAracEkle}
      />
    );
  }

  const tamAd = aracTamAdiOlustur(aktifArac);
  const renkBilgisi = aracRengiBilgisiGetir(aktifArac.renk);

  return (
    <Card className="overflow-hidden border-primary/20">
      <div className="grid grid-cols-1 md:grid-cols-12">
        <div className="md:col-span-4">
          <AracKapakGorseli
            fotograf={aktifArac.fotograf}
            kasaTipi={aktifArac.kasa_tipi}
            renk={aktifArac.renk}
            aracAdi={tamAd}
            yukseklikSinifi="h-40 md:h-full md:min-h-[195px]"
          />
        </div>

        <CardContent className="p-5 sm:p-6 space-y-4 md:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Badge variant="default">
              <Star className="h-3 w-3 fill-current" aria-hidden="true" />
              <span>{METINLER.anaSayfa.seciliAracEtiket}</span>
            </Badge>

            {araclar.length > 1 && (
              <div className="w-full sm:w-56">
                <Select
                  value={String(aktifArac.id)}
                  onValueChange={(deger) => onAktifAracDegis(Number(deger))}
                >
                  <SelectTrigger
                    aria-label="Seçili aracı değiştir"
                    className="min-h-10 h-10 text-xs"
                  >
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
          </div>

          <div className="space-y-2 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="truncate text-xl font-bold tracking-tight text-foreground">
                {tamAd}
              </h2>
              <Badge variant="secondary">{aktifArac.yil}</Badge>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <TrPlakaRozeti plaka={aktifArac.plaka} boyut="sm" />
              <span className="text-xs text-muted-foreground">
                {kasaTipiEtiketiGetir(aktifArac.kasa_tipi)}
                {renkBilgisi ? ` · ${renkBilgisi.etiket}` : ''}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-border/70 bg-secondary/45 px-3.5 py-2.5 min-w-0">
              <p className="text-[11px] font-medium text-muted-foreground">
                Güncel Kilometre
              </p>
              <p className="mt-0.5 truncate text-sm font-bold text-foreground">
                {kmBicimlendir(aktifArac.guncel_km)}
              </p>
            </div>
            <div className="rounded-xl border border-border/70 bg-secondary/45 px-3.5 py-2.5 min-w-0">
              <p className="text-[11px] font-medium text-muted-foreground">
                Yakıt Türü
              </p>
              <p className="mt-0.5 truncate text-sm font-bold text-foreground">
                {yakitTuruEtiketiGetir(aktifArac.yakit_turu)}
              </p>
            </div>
          </div>
        </CardContent>
      </div>

      <CardFooter className="border-t border-border/70 bg-secondary/20 pt-3.5 pb-3.5 flex-wrap justify-between gap-2">
        <Button asChild variant="default">
          <Link to={aracDetayYolu(aktifArac.id)}>
            <span>{METINLER.anaSayfa.detayaGit}</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link to={ROTALAR.garajim}>
            <span>
              {METINLER.anaSayfa.garajaGit} ({araclar.length})
            </span>
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
