import type * as React from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { aracTamAdiOlustur, kmBicimlendir } from '@/calc/genelHesaplar';
import { litreBicimlendir, tarihBicimlendir, tlBicimlendir } from '@/calc/bicimlendir';
import { Ikon } from '@/components/common/DurumVeBaslik';
import { Badge } from '@/components/ui/TemelOge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { METINLER } from '@/core/metinler';
import type { Arac, YakitKaydi, Masraf } from '@/core/tipler';
import { masrafKategorisiEtiketiGetir } from '@/core/sabitler';

export interface YakitKayitKartiProps {
  kayit: YakitKaydi;
  arac?: Arac;
  aracAdiGoster?: boolean;
  onDuzenle?: (kayit: YakitKaydi) => void;
  onSil?: (kayit: YakitKaydi) => void;
}

/**
 * Tek bir yakıt kaydını Türkçe biçimde gösteren kart bileşeni.
 * Ne yapar: Tarih (gg.aa.yyyy), tutar (TL), litre, kilometre ve tam/yarım depo bilgisini sunar.
 * Neye bağlı: src/calc/bicimlendir.ts, src/calc/aracHesaplari.ts ve UI Card/Button/Badge bileşenlerine.
 * Nasıl çalışır: 360 px genişlikte taşma olmadan düzenle ve sil düğmelerini en az 44 px alanla yerleştirir.
 */
export function YakitKayitKarti({
  kayit,
  arac,
  aracAdiGoster = false,
  onDuzenle,
  onSil,
}: YakitKayitKartiProps): React.ReactElement {
  return (
    <Card>
      <CardContent className="p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
              <Ikon ad="fuel" className="h-5 w-5" />
            </div>

            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-bold text-foreground">
                  {tlBicimlendir(kayit.tutar)}
                </p>
                <Badge variant={kayit.tam_depo ? 'default' : 'secondary'}>
                  {kayit.tam_depo
                    ? METINLER.kayitlar.tamDepoRozet
                    : METINLER.kayitlar.yarimDolumRozet}
                </Badge>
              </div>

              <p className="text-xs text-muted-foreground">
                {tarihBicimlendir(kayit.tarih)} • {litreBicimlendir(kayit.litre)}{' '}
                • {kmBicimlendir(kayit.km)}
              </p>

              {aracAdiGoster && arac && (
                <p className="truncate text-xs font-medium text-foreground/80">
                  {aracTamAdiOlustur(arac)}
                  {arac.plaka ? ` (${arac.plaka})` : ''}
                </p>
              )}
            </div>
          </div>

          {(onDuzenle || onSil) && (
            <div className="flex shrink-0 items-center gap-1">
              {onDuzenle && (
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`${tarihBicimlendir(kayit.tarih)} yakıt kaydını düzenle`}
                  title={METINLER.genel.duzenle}
                  onClick={() => onDuzenle(kayit)}
                >
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                </Button>
              )}
              {onSil && (
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`${tarihBicimlendir(kayit.tarih)} yakıt kaydını sil`}
                  title={METINLER.genel.sil}
                  className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                  onClick={() => onSil(kayit)}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </Button>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export interface MasrafKayitKartiProps {
  kayit: Masraf;
  arac?: Arac;
  aracAdiGoster?: boolean;
  onDuzenle?: (kayit: Masraf) => void;
  onSil?: (kayit: Masraf) => void;
}

/**
 * Tek bir masraf kaydını kategori, tutar (TL), tarih (gg.aa.yyyy) ve notuyla gösteren kart bileşeni.
 * Ne yapar: Masraf detaylarını okunaklı sunar ve düzenle/sil düğmeleri sağlar.
 * Neye bağlı: src/calc/bicimlendir.ts, masrafKategorisiEtiketiGetir ve UI Card/Badge/Button bileşenlerine.
 * Nasıl çalışır: Uzun notları satır kaydırarak dar ekranlarda yatay taşmayı engeller.
 */
export function MasrafKayitKarti({
  kayit,
  arac,
  aracAdiGoster = false,
  onDuzenle,
  onSil,
}: MasrafKayitKartiProps): React.ReactElement {
  const kategoriEtiketi = masrafKategorisiEtiketiGetir(kayit.kategori);

  return (
    <Card>
      <CardContent className="p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-foreground">
              <Ikon ad="wrench" className="h-5 w-5" />
            </div>

            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-bold text-foreground">
                  {tlBicimlendir(kayit.tutar)}
                </p>
                <Badge variant="outline">{kategoriEtiketi}</Badge>
              </div>

              <p className="text-xs text-muted-foreground">
                {tarihBicimlendir(kayit.tarih)} • {kmBicimlendir(kayit.km)}
              </p>

              {kayit.not && (
                <p className="text-xs text-foreground/90 break-words leading-relaxed">
                  {kayit.not}
                </p>
              )}

              {aracAdiGoster && arac && (
                <p className="truncate text-xs font-medium text-muted-foreground">
                  {aracTamAdiOlustur(arac)}
                  {arac.plaka ? ` (${arac.plaka})` : ''}
                </p>
              )}
            </div>
          </div>

          {(onDuzenle || onSil) && (
            <div className="flex shrink-0 items-center gap-1">
              {onDuzenle && (
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`${kategoriEtiketi} masrafını düzenle`}
                  title={METINLER.genel.duzenle}
                  onClick={() => onDuzenle(kayit)}
                >
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                </Button>
              )}
              {onSil && (
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`${kategoriEtiketi} masrafını sil`}
                  title={METINLER.genel.sil}
                  className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                  onClick={() => onSil(kayit)}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </Button>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
