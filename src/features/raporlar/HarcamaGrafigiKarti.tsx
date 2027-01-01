import * as React from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { sayiBicimlendir, tlBicimlendir } from '@/calc/bicimlendir';
import { aylikMasrafDagilimiHesapla, mevcutMasrafYillariniGetir, yillikMasrafDagilimiHesapla } from '@/calc/raporHesaplari';
import { BosDurum } from '@/components/common/DurumVeBaslik';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select';
import { cn } from '@/components/ui/TemelOge';
import { METINLER } from '@/core/metinler';
import { GRAFIK_TEMALARI } from '@/core/sabitler';
import type { Masraf } from '@/core/tipler';
import { useTema } from '@/features/tema/TemaSaglayici';

export interface HarcamaGrafigiKartiProps {
  masraflar: Masraf[];
}

type HarcamaGorunum = 'aylik' | 'yillik';

interface HarcamaTooltipOgesi {
  etiket: string;
  toplamTutar: number;
  kayitSayisi: number;
}

interface HarcamaTooltipProps {
  active?: boolean;
  payload?: Array<{ payload?: HarcamaTooltipOgesi }>;
  arkaPlan: string;
  kenarlik: string;
  metin: string;
}

/**
 * Harcama çubuk grafiği için açık ve koyu temada yüksek kontrastlı Türkçe tooltip bileşeni.
 * Ne yapar: Seçili ay veya yılın toplam TL tutarını ve kayıt sayısını gösterir.
 * Neye bağlı: tlBicimlendir ve tema renk props'larına.
 * Nasıl çalışır: Yalnızca aktif veri noktası varken kart döndürür.
 */
function HarcamaTooltip({
  active,
  payload,
  arkaPlan,
  kenarlik,
  metin,
}: HarcamaTooltipProps): React.ReactElement | null {
  const veri = payload?.[0]?.payload;
  if (!active || !veri) {
    return null;
  }
  return (
    <div
      style={{
        backgroundColor: arkaPlan,
        borderColor: kenarlik,
        color: metin,
      }}
      className="rounded-xl border px-3 py-2 text-xs shadow-md"
    >
      <p className="font-semibold">{veri.etiket}</p>
      <p className="mt-1 font-bold">{tlBicimlendir(veri.toplamTutar)}</p>
      <p className="opacity-75">{veri.kayitSayisi} masraf kaydı</p>
    </div>
  );
}

/**
 * Aylık ve yıllık masraf harcamalarını Recharts çubuk grafiğiyle gösteren kart bileşeni.
 * Ne yapar: Aylık (yıl seçicili) ve Yıllık görünümler arasında geçiş yaparak masraf toplamlarını çizer.
 * Neye bağlı: recharts, src/calc/raporHesaplari.ts, GRAFIK_TEMALARI ve useTema bağlamına.
 * Nasıl çalışır: Koyu ve açık tema için eksen, ızgara ve tooltip renklerini dinamik uyarlar.
 */
export function HarcamaGrafigiKarti({
  masraflar,
}: HarcamaGrafigiKartiProps): React.ReactElement {
  const { etkinTema } = useTema();
  const palet = GRAFIK_TEMALARI[etkinTema];

  const yillar = React.useMemo(
    () => mevcutMasrafYillariniGetir(masraflar),
    [masraflar],
  );
  const [gorunum, setGorunum] = React.useState<HarcamaGorunum>('aylik');
  const [seciliYil, setSeciliYil] = React.useState<number>(
    () => yillar[0] ?? new Date().getFullYear(),
  );

  React.useEffect(() => {
    if (!yillar.includes(seciliYil) && yillar[0]) {
      setSeciliYil(yillar[0]);
    }
  }, [yillar, seciliYil]);

  const grafikVerisi = React.useMemo<HarcamaTooltipOgesi[]>(() => {
    if (gorunum === 'aylik') {
      return aylikMasrafDagilimiHesapla(masraflar, seciliYil).map((nokta) => ({
        etiket: nokta.ayEtiketi,
        toplamTutar: nokta.toplamTutar,
        kayitSayisi: nokta.kayitSayisi,
      }));
    }
    return yillikMasrafDagilimiHesapla(masraflar).map((nokta) => ({
      etiket: nokta.yilEtiketi,
      toplamTutar: nokta.toplamTutar,
      kayitSayisi: nokta.kayitSayisi,
    }));
  }, [gorunum, masraflar, seciliYil]);

  const donemToplami = React.useMemo(
    () => grafikVerisi.reduce((t, oge) => t + oge.toplamTutar, 0),
    [grafikVerisi],
  );

  if (masraflar.length === 0) {
    return (
      <BosDurum
        ikon="chart"
        baslik={METINLER.raporlar.bosMasrafBaslik}
        aciklama={METINLER.raporlar.bosMasrafAciklama}
      />
    );
  }

  return (
    <Card>
      <CardHeader className="space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <CardTitle>{METINLER.raporlar.harcamaBaslik}</CardTitle>
            <CardDescription>
              {METINLER.raporlar.harcamaAltBaslik}
            </CardDescription>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              role="tablist"
              aria-label="Harcama görünümü"
              className="inline-flex rounded-xl border border-border bg-secondary/50 p-1"
            >
              {(
                [
                  { id: 'aylik', etiket: METINLER.raporlar.aylikSekme },
                  { id: 'yillik', etiket: METINLER.raporlar.yillikSekme },
                ] as const
              ).map((secenek) => {
                const aktif = gorunum === secenek.id;
                return (
                  <button
                    key={secenek.id}
                    type="button"
                    role="tab"
                    aria-selected={aktif}
                    onClick={() => setGorunum(secenek.id)}
                    className={cn(
                      'min-h-9 rounded-lg px-3 text-xs font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer',
                      aktif
                        ? 'bg-primary text-primary-foreground'
                        : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    {secenek.etiket}
                  </button>
                );
              })}
            </div>

            {gorunum === 'aylik' && (
              <div className="w-28">
                <Select
                  value={String(seciliYil)}
                  onValueChange={(deger) => setSeciliYil(Number(deger))}
                >
                  <SelectTrigger aria-label="Rapor yılı">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {yillar.map((yil) => (
                      <SelectItem key={yil} value={String(yil)}>
                        {yil}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          {gorunum === 'aylik' ? `${seciliYil} yılı toplamı:` : 'Genel toplam:'}{' '}
          <span className="font-bold text-foreground">
            {tlBicimlendir(donemToplami)}
          </span>
        </p>
      </CardHeader>

      <CardContent>
        <div className="h-64 w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={grafikVerisi}
              margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke={palet.izgara}
              />
              <XAxis
                dataKey="etiket"
                tick={{ fill: palet.eksenMetin, fontSize: 11 }}
                axisLine={{ stroke: palet.izgara }}
                tickLine={false}
              />
              <YAxis
                width={54}
                tick={{ fill: palet.eksenMetin, fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(deger: number) =>
                  deger >= 1000
                    ? `${sayiBicimlendir(deger / 1000, 1)}B`
                    : String(Math.round(deger))
                }
              />
              <Tooltip
                cursor={{ fill: palet.imlecArkaPlan }}
                content={
                  <HarcamaTooltip
                    arkaPlan={palet.tooltipArkaPlan}
                    kenarlik={palet.tooltipKenarlik}
                    metin={palet.tooltipMetin}
                  />
                }
              />
              <Bar
                dataKey="toplamTutar"
                fill={palet.anaSeri}
                radius={[8, 8, 0, 0]}
                maxBarSize={40}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
