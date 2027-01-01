import type * as React from 'react';
import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { aracTamAdiOlustur, kmBicimlendir } from '@/calc/genelHesaplar';
import { BosDurum, HataDurumu, Ikon, YuklemeDurumu } from '@/components/common/DurumVeBaslik';
import { Badge } from '@/components/ui/TemelOge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardFooter } from '@/components/ui/Card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select';
import { METINLER } from '@/core/metinler';
import { ROTALAR, aracDetayYolu, yakitTuruEtiketiGetir } from '@/core/sabitler';
import type { Arac } from '@/core/tipler';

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
 * Ana Sayfa'nın üst bölümünde seçili aracın özetini ve hızlı geçişini sunan bileşen.
 * Ne yapar: Yükleme/hata/boş durumlarını yönetir; araç varsa güncel özetini ve hızlı araç seçiciyi gösterir.
 * Neye bağlı: src/calc/aracHesaplari.ts, src/core sabitleri ve UI Card/Select/Button bileşenlerine.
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

  return (
    <Card className="overflow-hidden border-primary/25">
      <CardContent className="p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge variant="default">{METINLER.anaSayfa.seciliAracEtiket}</Badge>

          {araclar.length > 1 && (
            <div className="w-full sm:w-56">
              <Select
                value={String(aktifArac.id)}
                onValueChange={(deger) => onAktifAracDegis(Number(deger))}
              >
                <SelectTrigger aria-label="Seçili aracı değiştir">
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

        <div className="flex items-center gap-3.5 min-w-0">
          <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-xs">
            <Ikon ad="car" className="h-6 w-6" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-xl font-bold tracking-tight text-foreground">
              {tamAd}
            </h2>
            <p className="mt-0.5 truncate text-sm text-muted-foreground">
              {aktifArac.yil} • {aktifArac.plaka || METINLER.genel.plakasiz}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-secondary/60 px-3.5 py-3 min-w-0">
            <p className="text-xs text-muted-foreground">Güncel Kilometre</p>
            <p className="mt-1 truncate text-sm font-bold text-foreground">
              {kmBicimlendir(aktifArac.guncel_km)}
            </p>
          </div>
          <div className="rounded-xl bg-secondary/60 px-3.5 py-3 min-w-0">
            <p className="text-xs text-muted-foreground">Yakıt Türü</p>
            <p className="mt-1 truncate text-sm font-bold text-foreground">
              {yakitTuruEtiketiGetir(aktifArac.yakit_turu)}
            </p>
          </div>
        </div>
      </CardContent>

      <CardFooter className="border-t border-border/70 pt-3.5 pb-4 flex-wrap justify-between gap-2">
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
