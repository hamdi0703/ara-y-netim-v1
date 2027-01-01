import * as React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  CircleDashed,
  Save,
  XCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge, Input, cn } from '@/components/ui/TemelOge';
import {
  DOGRULAMA_SINIRLARI,
  EKSPERTIZ_KONTROL_DURUMLARI,
  EKSPERTIZ_KONTROL_KATEGORILERI,
  EKSPERTIZ_KONTROL_SABLONLARI,
} from '@/core/sabitler';
import type {
  EkspertizKontrolDurumu,
  EkspertizKontrolKalemi,
  EkspertizKontrolKategorisi,
} from '@/core/tipler';

export interface EkspertizKontrolListesiProps {
  kategori: EkspertizKontrolKategorisi;
  kontroller: Record<string, EkspertizKontrolKalemi>;
  onKalemKaydet: (
    kod: string,
    durum: EkspertizKontrolDurumu,
    not?: string,
  ) => Promise<void>;
}

/**
 * Kontrol durumuna karşılık gelen Lucide ikonunu döndürür.
 * Ne yapar: Sorunsuz, Gözlem, Kusurlu ve Kontrol Edilmedi durumlarını renk + ikonla ayırır.
 * Neye bağlı: lucide-react ikonlarına.
 * Nasıl çalışır: Durum koduna göre uygun sembolü döndürür.
 */
function kontrolDurumIkonu(durum: EkspertizKontrolDurumu): React.ReactElement {
  switch (durum) {
    case 'sorunsuz':
      return <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
    case 'gozlem':
      return <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
    case 'kusurlu':
      return <XCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
    default:
      return <CircleDashed className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
  }
}

/**
 * Motor/Mekanik, Şasi/Podye/Direkler (marşpiyeller dahil) ve Alt Takım/Elektronik kontrol listesi bileşeni.
 * Ne yapar: Seçili kategorideki tüm kontrol kalemlerini özet istatistikleriyle listeler ve tek dokunuşla günceller.
 * Neye bağlı: EKSPERTIZ_KONTROL_SABLONLARI, EKSPERTIZ_KONTROL_DURUMLARI ve onKalemKaydet geri çağırımına.
 * Nasıl çalışır: Durum düğmesine tıklandığında anında kaydeder; isteğe bağlı not alanı ile detay tutulabilir.
 */
export function EkspertizKontrolListesi({
  kategori,
  kontroller,
  onKalemKaydet,
}: EkspertizKontrolListesiProps): React.ReactElement {
  const kategoriMeta = EKSPERTIZ_KONTROL_KATEGORILERI.find(
    (k) => k.deger === kategori,
  );
  const kalemler = React.useMemo(
    () => EKSPERTIZ_KONTROL_SABLONLARI.filter((s) => s.kategori === kategori),
    [kategori],
  );

  const [notTaslaklari, setNotTaslaklari] = React.useState<
    Record<string, string>
  >({});
  const [acikNotKodu, setAcikNotKodu] = React.useState<string | null>(null);
  const [kaydedilenKod, setKaydedilenKod] = React.useState<string | null>(null);

  const ozet = React.useMemo(() => {
    let sorunsuz = 0;
    let gozlem = 0;
    let kusurlu = 0;
    let bekleyen = 0;
    for (const kalem of kalemler) {
      const durum = kontroller[kalem.kod]?.durum ?? 'kontrol_edilmedi';
      if (durum === 'sorunsuz') sorunsuz += 1;
      else if (durum === 'gozlem') gozlem += 1;
      else if (durum === 'kusurlu') kusurlu += 1;
      else bekleyen += 1;
    }
    return { sorunsuz, gozlem, kusurlu, bekleyen };
  }, [kalemler, kontroller]);

  const durumDegistir = async (
    kod: string,
    durum: EkspertizKontrolDurumu,
  ): Promise<void> => {
    setKaydedilenKod(kod);
    try {
      await onKalemKaydet(kod, durum);
    } finally {
      setKaydedilenKod(null);
    }
  };

  const notuKaydet = async (
    kod: string,
    mevcutDurum: EkspertizKontrolDurumu,
  ): Promise<void> => {
    setKaydedilenKod(kod);
    try {
      const metin = notTaslaklari[kod] ?? kontroller[kod]?.not ?? '';
      await onKalemKaydet(kod, mevcutDurum, metin);
      setAcikNotKodu(null);
    } finally {
      setKaydedilenKod(null);
    }
  };

  return (
    <Card>
      <CardHeader className="flex-row flex-wrap items-start justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <CardTitle>{kategoriMeta?.etiket ?? 'Kontroller'}</CardTitle>
          {kategoriMeta?.aciklama && (
            <CardDescription>{kategoriMeta.aciklama}</CardDescription>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant="success">
            <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
            {ozet.sorunsuz} Sorunsuz
          </Badge>
          {ozet.gozlem > 0 && (
            <Badge variant="warning">
              <AlertTriangle className="h-3 w-3" aria-hidden="true" />
              {ozet.gozlem} Gözlem
            </Badge>
          )}
          {ozet.kusurlu > 0 && (
            <Badge variant="danger">
              <XCircle className="h-3 w-3" aria-hidden="true" />
              {ozet.kusurlu} Kusurlu
            </Badge>
          )}
          {ozet.bekleyen > 0 && (
            <Badge variant="muted">{ozet.bekleyen} Bekliyor</Badge>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        {kalemler.map((sablon) => {
          const kayit = kontroller[sablon.kod];
          const durum: EkspertizKontrolDurumu =
            kayit?.durum ?? 'kontrol_edilmedi';
          const notMetin = notTaslaklari[sablon.kod] ?? kayit?.not ?? '';
          const notAcik = acikNotKodu === sablon.kod;

          return (
            <div
              key={sablon.kod}
              className={cn(
                'rounded-2xl border p-4 transition-colors space-y-3',
                durum === 'sorunsuz' && 'border-success/30 bg-success-soft/40',
                durum === 'gozlem' && 'border-warning/35 bg-warning-soft/45',
                durum === 'kusurlu' && 'border-danger/35 bg-danger-soft/45',
                durum === 'kontrol_edilmedi' && 'border-border bg-card',
              )}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-foreground">
                    {sablon.etiket}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {sablon.aciklama}
                  </p>
                </div>

                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="min-h-9 h-9 px-2.5 text-xs"
                  onClick={() => {
                    if (!notAcik) {
                      setNotTaslaklari((onceki) => ({
                        ...onceki,
                        [sablon.kod]: kayit?.not ?? '',
                      }));
                      setAcikNotKodu(sablon.kod);
                    } else {
                      setAcikNotKodu(null);
                    }
                  }}
                >
                  {kayit?.not ? 'Notu Düzenle' : 'Not Ekle'}
                </Button>
              </div>

              <div
                role="group"
                aria-label={`${sablon.etiket} durum seçimi`}
                className="grid grid-cols-2 gap-1.5 sm:grid-cols-4"
              >
                {EKSPERTIZ_KONTROL_DURUMLARI.map((secenek) => {
                  const aktif = durum === secenek.deger;
                  return (
                    <button
                      key={secenek.deger}
                      type="button"
                      disabled={kaydedilenKod === sablon.kod}
                      aria-pressed={aktif}
                      onClick={() => {
                        void durumDegistir(sablon.kod, secenek.deger);
                      }}
                      className={cn(
                        'inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border px-2 py-1.5 text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                        !aktif &&
                          'border-border bg-card text-muted-foreground hover:bg-secondary hover:text-foreground',
                        aktif &&
                          secenek.deger === 'sorunsuz' &&
                          'border-success bg-success text-white',
                        aktif &&
                          secenek.deger === 'gozlem' &&
                          'border-warning bg-warning text-white',
                        aktif &&
                          secenek.deger === 'kusurlu' &&
                          'border-danger bg-danger text-white',
                        aktif &&
                          secenek.deger === 'kontrol_edilmedi' &&
                          'border-foreground/30 bg-secondary text-foreground',
                      )}
                    >
                      {kontrolDurumIkonu(secenek.deger)}
                      <span className="truncate">{secenek.etiket}</span>
                    </button>
                  );
                })}
              </div>

              {kayit?.not && !notAcik && (
                <p className="rounded-xl bg-card/80 px-3 py-2 text-xs text-muted-foreground border border-border/70">
                  <span className="font-semibold text-foreground">Not: </span>
                  {kayit.not}
                </p>
              )}

              {notAcik && (
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center pt-1">
                  <Input
                    value={notMetin}
                    maxLength={DOGRULAMA_SINIRLARI.maxEkspertizNotUzunlugu}
                    placeholder="Kısa tespit veya bakım notu yazın..."
                    onChange={(e) =>
                      setNotTaslaklari((onceki) => ({
                        ...onceki,
                        [sablon.kod]: e.target.value,
                      }))
                    }
                  />
                  <Button
                    type="button"
                    size="sm"
                    disabled={kaydedilenKod === sablon.kod}
                    onClick={() => {
                      void notuKaydet(sablon.kod, durum);
                    }}
                  >
                    <Save className="h-4 w-4" aria-hidden="true" />
                    <span>Kaydet</span>
                  </Button>
                </div>
              )}
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
