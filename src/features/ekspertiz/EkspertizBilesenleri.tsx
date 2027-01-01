import * as React from 'react';
import { ekspertizDurumEtiketiGetir, ekspertizParcaAdiGetir, EKSPERTIZ_DURUMLARI } from '@/core/sabitler';
import type { EkspertizDurumu, EkspertizParcaKodu, EtkinTema } from '@/core/tipler';
import { ekspertizHaritasiOlustur, ekspertizOzetiHesapla } from '@/calc/genelHesaplar';
import { HataDurumu, YuklemeDurumu } from '@/components/common/DurumVeBaslik';
import { Badge, cn } from '@/components/ui/TemelOge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { METINLER } from '@/core/metinler';
import { ekspertizParcaDurumuKaydet, useEkspertiz } from '@/data/aracEkRepo';
import { useTema } from '@/features/tema/TemaSaglayici';

export interface EkspertizSvgAracProps {
  parcaDurumlari: Record<EkspertizParcaKodu, EkspertizDurumu>;
  seciliParca: EkspertizParcaKodu;
  etkinTema: EtkinTema;
  onParcaSec: (parca: EkspertizParcaKodu) => void;
}

interface ParcaGeometri {
  readonly kod: EkspertizParcaKodu;
  readonly d: string;
}

/** 13 standart araç parçasının üstten görünüş vektör geometrileri (viewBox: 0 0 260 440). */
const PARCA_GEOMETRILERI: readonly ParcaGeometri[] = [
  {
    kod: 'on_tampon',
    d: 'M 72 20 Q 130 8 188 20 Q 204 26 208 44 L 52 44 Q 56 26 72 20 Z',
  },
  {
    kod: 'kaput',
    d: 'M 74 48 L 186 48 L 190 132 L 70 132 Z',
  },
  {
    kod: 'tavan',
    d: 'M 76 168 L 184 168 L 184 282 L 76 282 Z',
  },
  {
    kod: 'bagaj',
    d: 'M 72 316 L 188 316 L 184 392 L 76 392 Z',
  },
  {
    kod: 'arka_tampon',
    d: 'M 54 396 L 206 396 Q 202 418 184 424 Q 130 434 76 424 Q 58 418 54 396 Z',
  },
  {
    kod: 'sol_on_camurluk',
    d: 'M 48 48 L 68 48 L 66 138 L 40 138 Q 40 82 48 48 Z',
  },
  {
    kod: 'sag_on_camurluk',
    d: 'M 192 48 L 212 48 Q 220 82 220 138 L 194 138 Z',
  },
  {
    kod: 'sol_on_kapi',
    d: 'M 40 142 L 70 142 L 70 222 L 38 222 Z',
  },
  {
    kod: 'sag_on_kapi',
    d: 'M 190 142 L 220 142 L 222 222 L 190 222 Z',
  },
  {
    kod: 'sol_arka_kapi',
    d: 'M 38 226 L 70 226 L 70 306 L 40 306 Z',
  },
  {
    kod: 'sag_arka_kapi',
    d: 'M 190 226 L 222 226 L 220 306 L 190 306 Z',
  },
  {
    kod: 'sol_arka_camurluk',
    d: 'M 40 310 L 68 310 L 70 392 L 50 392 Q 40 356 40 310 Z',
  },
  {
    kod: 'sag_arka_camurluk',
    d: 'M 192 310 L 220 310 Q 220 356 210 392 L 190 392 Z',
  },
];

/**
 * Parça durumuna ve etkin temaya göre SVG dolgu rengini döndürür.
 * Ne yapar: Orijinal, Boyalı (sarı/amber) ve Değişen (kırmızı) parçaları her iki temada net ayırt eder.
 * Neye bağlı: EkspertizDurumu ve EtkinTema değerlerine.
 * Nasıl çalışır: Açık ve koyu temaya özel yüksek kontrastlı dolgu kodlarını verir.
 */
function parcaDolguRengi(durum: EkspertizDurumu, tema: EtkinTema): string {
  if (durum === 'boyali') {
    return tema === 'koyu' ? '#d97706' : '#fbbf24';
  }
  if (durum === 'degisen') {
    return tema === 'koyu' ? '#dc2626' : '#ef4444';
  }
  return tema === 'koyu' ? '#1e293b' : '#e2e8f0';
}

/**
 * Etkileşimli üstten görünüş SVG araç ekspertiz şeması bileşeni.
 * Ne yapar: 13 standart araç parçasını çizerek dokunma veya klavye ile parça seçimi yaptırır.
 * Neye bağlı: PARCA_GEOMETRILERI, parcaDurumlari, seciliParca, etkinTema ve onParcaSec geri çağırımına.
 * Nasıl çalışır: Her parça erişilebilir buton rolü taşır; seçili parça Okyanus Mavisi kalın kenarlıkla vurgulanır.
 */
export function EkspertizSvgArac({
  parcaDurumlari,
  seciliParca,
  etkinTema,
  onParcaSec,
}: EkspertizSvgAracProps): React.ReactElement {
  const camDolgu = etkinTema === 'koyu' ? '#0f172a' : '#cbd5e1';
  const normalKenar = etkinTema === 'koyu' ? '#475569' : '#64748b';
  const seciliKenar = etkinTema === 'koyu' ? '#38bdf8' : '#0369a1';
  const yonMetin = etkinTema === 'koyu' ? '#94a3b8' : '#475569';

  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox="0 0 260 448"
        role="group"
        aria-label="Üstten görünüş araç ekspertiz şeması"
        className="w-full max-w-[260px] h-auto select-none"
      >
        <text
          x="130"
          y="10"
          textAnchor="middle"
          fontSize="10"
          fontWeight="600"
          fill={yonMetin}
        >
          ÖN
        </text>
        <text
          x="130"
          y="445"
          textAnchor="middle"
          fontSize="10"
          fontWeight="600"
          fill={yonMetin}
        >
          ARKA
        </text>

        {/* Ön ve arka camlar (dekoratif, tıklanmaz) */}
        <path
          d="M 74 136 L 186 136 L 180 164 L 80 164 Z"
          fill={camDolgu}
          stroke={normalKenar}
          strokeWidth="1.2"
          pointerEvents="none"
        />
        <path
          d="M 80 286 L 180 286 L 186 312 L 74 312 Z"
          fill={camDolgu}
          stroke={normalKenar}
          strokeWidth="1.2"
          pointerEvents="none"
        />

        {/* 13 Etkileşimli Kaporta Parçası */}
        {PARCA_GEOMETRILERI.map((parca) => {
          const durum = parcaDurumlari[parca.kod];
          const seciliMi = seciliParca === parca.kod;
          const parcaAdi = ekspertizParcaAdiGetir(parca.kod);
          const durumAdi = ekspertizDurumEtiketiGetir(durum);

          return (
            <path
              key={parca.kod}
              d={parca.d}
              role="button"
              tabIndex={0}
              aria-label={`${parcaAdi}: ${durumAdi}`}
              aria-pressed={seciliMi}
              fill={parcaDolguRengi(durum, etkinTema)}
              stroke={seciliMi ? seciliKenar : normalKenar}
              strokeWidth={seciliMi ? 3.2 : 1.5}
              strokeLinejoin="round"
              onClick={() => onParcaSec(parca.kod)}
              onKeyDown={(olay) => {
                if (olay.key === 'Enter' || olay.key === ' ') {
                  olay.preventDefault();
                  onParcaSec(parca.kod);
                }
              }}
              className="cursor-pointer transition-opacity duration-150 hover:opacity-85 focus:outline-none"
            >
              <title>{`${parcaAdi} (${durumAdi})`}</title>
            </path>
          );
        })}
      </svg>
    </div>
  );
}

export interface EkspertizBolumuProps {
  aracId: number;
}

/**
 * Bir aracın üstten görünüş SVG ekspertiz şemasını ve parça durum seçimini yöneten bölüm bileşeni.
 * Ne yapar: Parçaya dokunulduğunda Orijinal / Boyalı / Değişen seçim düğmelerini sunar ve Dexie v2'ye kaydeder.
 * Neye bağlı: useEkspertiz, ekspertizParcaDurumuKaydet, EkspertizSvgArac ve useTema bağlamına.
 * Nasıl çalışır: Renklerle birlikte sayısal özet ve metin etiketlerini göstererek tam erişilebilirlik sağlar.
 */
export function EkspertizBolumu({
  aracId,
}: EkspertizBolumuProps): React.ReactElement {
  const { etkinTema } = useTema();
  const [yenilemeAnahtari, setYenilemeAnahtari] = React.useState(0);
  const { veri: kayitlar, yukleniyor, hata } = useEkspertiz(
    aracId,
    yenilemeAnahtari,
  );

  const [seciliParca, setSeciliParca] =
    React.useState<EkspertizParcaKodu>('kaput');
  const [kayitHatasi, setKayitHatasi] = React.useState<string | null>(null);

  const parcaHaritasi = React.useMemo(
    () => ekspertizHaritasiOlustur(kayitlar),
    [kayitlar],
  );
  const ozet = React.useMemo(
    () => ekspertizOzetiHesapla(kayitlar),
    [kayitlar],
  );

  const seciliDurum = parcaHaritasi[seciliParca];

  const durumDegistir = async (yeniDurum: EkspertizDurumu): Promise<void> => {
    setKayitHatasi(null);
    try {
      await ekspertizParcaDurumuKaydet(aracId, seciliParca, yeniDurum);
    } catch (yakalanan) {
      setKayitHatasi(
        yakalanan instanceof Error
          ? yakalanan.message
          : METINLER.genel.beklenmeyenHata,
      );
    }
  };

  if (yukleniyor) {
    return <YuklemeDurumu kartSayisi={1} />;
  }

  if (hata) {
    return (
      <HataDurumu
        mesaj={hata}
        onTekrarDene={() => setYenilemeAnahtari((onceki) => onceki + 1)}
      />
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{METINLER.ekspertiz.baslik}</CardTitle>
        <CardDescription>{METINLER.ekspertiz.aciklama}</CardDescription>
      </CardHeader>

      <CardContent className="grid grid-cols-1 items-start gap-6 md:grid-cols-2">
        <div className="flex flex-col items-center gap-4">
          <EkspertizSvgArac
            parcaDurumlari={parcaHaritasi}
            seciliParca={seciliParca}
            etkinTema={etkinTema}
            onParcaSec={setSeciliParca}
          />

          <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <span
                className="h-3 w-3 rounded-sm border border-border bg-slate-200 dark:bg-slate-700"
                aria-hidden="true"
              />
              Orijinal ({ozet.orijinalSayisi})
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="h-3 w-3 rounded-sm bg-amber-400 dark:bg-amber-600"
                aria-hidden="true"
              />
              Boyalı ({ozet.boyaliSayisi})
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="h-3 w-3 rounded-sm bg-red-500 dark:bg-red-600"
                aria-hidden="true"
              />
              Değişen ({ozet.degisenSayisi})
            </span>
          </div>
        </div>

        <div className="space-y-4 min-w-0">
          <div className="rounded-2xl border border-primary/30 bg-secondary/45 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  {METINLER.ekspertiz.seciliParcaEtiket}
                </p>
                <p className="text-base font-bold text-foreground">
                  {ekspertizParcaAdiGetir(seciliParca)}
                </p>
              </div>
              <Badge variant="outline">
                {ekspertizDurumEtiketiGetir(seciliDurum)}
              </Badge>
            </div>

            <div
              role="group"
              aria-label={`${ekspertizParcaAdiGetir(seciliParca)} durum seçimi`}
              className="grid grid-cols-3 gap-2"
            >
              {EKSPERTIZ_DURUMLARI.map((durum) => {
                const aktif = seciliDurum === durum.deger;
                return (
                  <Button
                    key={durum.deger}
                    type="button"
                    size="sm"
                    variant={aktif ? 'default' : 'outline'}
                    aria-pressed={aktif}
                    className={cn(
                      'w-full px-2',
                      aktif &&
                        durum.deger === 'boyali' &&
                        'bg-amber-500 text-slate-950 hover:bg-amber-500/90',
                      aktif &&
                        durum.deger === 'degisen' &&
                        'bg-destructive text-destructive-foreground',
                    )}
                    onClick={() => {
                      void durumDegistir(durum.deger);
                    }}
                  >
                    {durum.etiket}
                  </Button>
                );
              })}
            </div>

            {kayitHatasi && (
              <p role="alert" className="text-xs font-medium text-destructive">
                {kayitHatasi}
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-border p-4 space-y-2 text-xs">
            <p className="font-semibold text-foreground">İşlem Görmüş Parçalar</p>
            {ozet.boyaliParcalar.length === 0 &&
            ozet.degisenParcalar.length === 0 ? (
              <p className="text-muted-foreground">
                {METINLER.ekspertiz.tumOrijinalNot}
              </p>
            ) : (
              <div className="space-y-1.5 text-muted-foreground">
                {ozet.boyaliParcalar.length > 0 && (
                  <p>
                    <span className="font-semibold text-amber-700 dark:text-amber-300">
                      Boyalı:
                    </span>{' '}
                    {ozet.boyaliParcalar.map(ekspertizParcaAdiGetir).join(', ')}
                  </p>
                )}
                {ozet.degisenParcalar.length > 0 && (
                  <p>
                    <span className="font-semibold text-red-700 dark:text-red-300">
                      Değişen:
                    </span>{' '}
                    {ozet.degisenParcalar.map(ekspertizParcaAdiGetir).join(', ')}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
