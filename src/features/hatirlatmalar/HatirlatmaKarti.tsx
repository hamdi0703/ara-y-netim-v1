import type * as React from 'react';
import { AlertCircle, AlertTriangle, Calendar, CalendarPlus, CheckCircle2, Clock, Pencil, RotateCcw, Trash2 } from 'lucide-react';
import { aracTamAdiOlustur } from '@/calc/genelHesaplar';
import { hatirlatmaIcsMetniOlustur, icsDosyasiIndir } from '@/calc/dosyaDisaAktar';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { cn } from '@/components/ui/TemelOge';
import { METINLER } from '@/core/metinler';
import { hatirlatmaTuruEtiketiGetir } from '@/core/sabitler';
import type { Arac, Hatirlatma, HatirlatmaDurumBilgisi, HatirlatmaDurumKodu } from '@/core/tipler';

export interface HatirlatmaKartiProps {
  hatirlatma: Hatirlatma;
  durum: HatirlatmaDurumBilgisi;
  arac?: Arac;
  aracAdiGoster?: boolean;
  onTamamlandiDegistir: (hatirlatma: Hatirlatma) => void;
  onDuzenle?: (hatirlatma: Hatirlatma) => void;
  onSil?: (hatirlatma: Hatirlatma) => void;
}

interface DurumGorunumu {
  readonly kartKenarlik: string;
  readonly rozetSinif: string;
  readonly ikon: React.ReactElement;
}

/**
 * Hatırlatma durum koduna göre yüksek kontrastlı renk, kenarlık ve ikon döndürür.
 * Ne yapar: Gecikti ve Son 7 Gün için kırmızı, Yaklaşıyor için sarı, Planlandı/Tamamlandı için sakin görsel dil sağlar.
 * Neye bağlı: lucide-react ikonları ve HatirlatmaDurumKodu tipine.
 * Nasıl çalışır: Yalnızca renge güvenmeden her durum için ayrı ikon ve metin etiketi üretir.
 */
function durumGorunumuGetir(kod: HatirlatmaDurumKodu): DurumGorunumu {
  switch (kod) {
    case 'gecikti':
      return {
        kartKenarlik:
          'border-red-500/50 bg-red-50/60 dark:border-red-500/45 dark:bg-red-950/25',
        rozetSinif:
          'bg-red-100 text-red-800 dark:bg-red-950/80 dark:text-red-200 border border-red-300 dark:border-red-800',
        ikon: <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
      };
    case 'acil':
      return {
        kartKenarlik:
          'border-red-500/45 bg-red-50/45 dark:border-red-500/40 dark:bg-red-950/20',
        rozetSinif:
          'bg-red-100 text-red-800 dark:bg-red-950/80 dark:text-red-200 border border-red-300 dark:border-red-800',
        ikon: <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
      };
    case 'yaklasiyor':
      return {
        kartKenarlik:
          'border-amber-500/50 bg-amber-50/65 dark:border-amber-500/45 dark:bg-amber-950/25',
        rozetSinif:
          'bg-amber-100 text-amber-900 dark:bg-amber-950/80 dark:text-amber-200 border border-amber-300 dark:border-amber-800',
        ikon: <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
      };
    case 'tamamlandi':
      return {
        kartKenarlik: 'border-border/70 opacity-75',
        rozetSinif:
          'bg-emerald-100 text-emerald-900 dark:bg-emerald-950/70 dark:text-emerald-200 border border-emerald-300 dark:border-emerald-800',
        ikon: <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
      };
    case 'planlandi':
      return {
        kartKenarlik: 'border-border',
        rozetSinif:
          'bg-secondary text-secondary-foreground border border-border',
        ikon: <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
      };
  }
}

/**
 * Tek bir hatırlatmayı durum rengi, ikonu, yazısı ve aksiyonlarıyla gösteren kart bileşeni.
 * Ne yapar: Sarı/kırmızı uyarıları net sunar; tamamlandı işaretleme ve tarihli olanlarda `.ics` takvim indirmeyi sağlar.
 * Neye bağlı: src/calc/icsOlustur.ts, hatirlatmaTuruEtiketiGetir ve UI Card/Button bileşenlerine.
 * Nasıl çalışır: Tüm düğmelerde en az 44 px dokunma alanı korur, 360 px genişlikte sararak taşmayı önler.
 */
export function HatirlatmaKarti({
  hatirlatma,
  durum,
  arac,
  aracAdiGoster = false,
  onTamamlandiDegistir,
  onDuzenle,
  onSil,
}: HatirlatmaKartiProps): React.ReactElement {
  const gorunum = durumGorunumuGetir(durum.kod);
  const turEtiketi = hatirlatmaTuruEtiketiGetir(hatirlatma.tur);

  const takvimeEkleTiklandi = (): void => {
    if (!hatirlatma.hedef_tarih) {
      return;
    }
    const icsIcerik = hatirlatmaIcsMetniOlustur(hatirlatma, arac);
    const dosyaAdi = `ototakip-${hatirlatma.tur}-${hatirlatma.hedef_tarih}.ics`;
    icsDosyasiIndir(icsIcerik, dosyaAdi);
  };

  return (
    <Card className={cn('transition-colors duration-150', gorunum.kartKenarlik)}>
      <CardContent className="p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold leading-none',
                  gorunum.rozetSinif,
                )}
              >
                {gorunum.ikon}
                <span>{durum.etiket}</span>
              </span>
              <h3
                className={cn(
                  'text-sm font-bold text-foreground',
                  hatirlatma.tamamlandi && 'line-through text-muted-foreground',
                )}
              >
                {turEtiketi}
              </h3>
            </div>

            {hatirlatma.aciklama && (
              <p className="text-xs font-medium text-foreground/90 break-words">
                {hatirlatma.aciklama}
              </p>
            )}

            <p className="text-xs text-muted-foreground leading-relaxed">
              {durum.detayMetni}
            </p>

            {aracAdiGoster && arac && (
              <p className="truncate text-xs font-medium text-muted-foreground">
                {aracTamAdiOlustur(arac)}
                {arac.plaka ? ` (${arac.plaka})` : ''}
              </p>
            )}
          </div>

          {(onDuzenle || onSil) && (
            <div className="flex shrink-0 items-center gap-1">
              {onDuzenle && (
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`${turEtiketi} hatırlatmasını düzenle`}
                  title={METINLER.genel.duzenle}
                  onClick={() => onDuzenle(hatirlatma)}
                >
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                </Button>
              )}
              {onSil && (
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`${turEtiketi} hatırlatmasını sil`}
                  title={METINLER.genel.sil}
                  className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                  onClick={() => onSil(hatirlatma)}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </Button>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <Button
            variant={hatirlatma.tamamlandi ? 'outline' : 'soft'}
            size="sm"
            onClick={() => onTamamlandiDegistir(hatirlatma)}
          >
            {hatirlatma.tamamlandi ? (
              <>
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>{METINLER.hatirlatmalar.geriAl}</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>{METINLER.hatirlatmalar.tamamlandiIsaretle}</span>
              </>
            )}
          </Button>

          {hatirlatma.hedef_tarih && (
            <Button
              variant="outline"
              size="sm"
              onClick={takvimeEkleTiklandi}
            >
              <CalendarPlus className="h-4 w-4" aria-hidden="true" />
              <span>{METINLER.hatirlatmalar.takvimeEkle} (.ics)</span>
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
