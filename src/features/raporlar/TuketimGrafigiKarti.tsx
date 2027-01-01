import * as React from 'react';
import { AlertCircle } from 'lucide-react';
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { kmBicimlendir } from '@/calc/genelHesaplar';
import { kmBasiMaliyetBicimlendir, litreBicimlendir, sayiBicimlendir, tarihBicimlendir, tuketimBicimlendir } from '@/calc/bicimlendir';
import { yakitTuketimiHesapla } from '@/calc/tuketimHesaplari';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { METINLER } from '@/core/metinler';
import { GRAFIK_TEMALARI } from '@/core/sabitler';
import type { TuketimAraligi, YakitKaydi } from '@/core/tipler';
import { useTema } from '@/features/tema/TemaSaglayici';

export interface TuketimGrafigiKartiProps {
  yakitKayitlari: YakitKaydi[];
}

interface TuketimNoktasi extends TuketimAraligi {
  tarihEtiketi: string;
}

interface TuketimTooltipProps {
  active?: boolean;
  payload?: Array<{ payload?: TuketimNoktasi }>;
  arkaPlan: string;
  kenarlik: string;
  metin: string;
}

/**
 * Yakıt tüketim çizgi grafiği için temaya uyumlu Türkçe tooltip bileşeni.
 * Ne yapar: İlgili tam dolum aralığının tarihini, L/100 km tüketimini, TL/km maliyetini, gidilen km ve litreyi gösterir.
 * Neye bağlı: src/calc/bicimlendir.ts ve kmBicimlendir yardımcılarına.
 * Nasıl çalışır: Yalnızca aktif nokta seçildiğinde ayrıntılı kutu döndürür.
 */
function TuketimTooltip({
  active,
  payload,
  arkaPlan,
  kenarlik,
  metin,
}: TuketimTooltipProps): React.ReactElement | null {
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
      className="rounded-xl border px-3 py-2 text-xs shadow-md space-y-0.5"
    >
      <p className="font-semibold">
        {tarihBicimlendir(veri.baslangicTarih)} →{' '}
        {tarihBicimlendir(veri.bitisTarih)}
      </p>
      <p className="font-bold">{tuketimBicimlendir(veri.tuketim100Km)}</p>
      <p>{kmBasiMaliyetBicimlendir(veri.kmBasiMaliyet)}</p>
      <p className="opacity-75">
        {kmBicimlendir(veri.gidilenKm)} • {litreBicimlendir(veri.toplamLitre)}
      </p>
    </div>
  );
}

/**
 * İki tam dolum arasındaki yakıt tüketim geçmişini Recharts çizgi grafiğiyle sunan kart.
 * Ne yapar: Hem genel ağırlıklı ortalamayı hem son dolum aralığını özetler ve her geçerli aralığı grafikte çizer.
 * Neye bağlı: recharts, yakitTuketimiHesapla, GRAFIK_TEMALARI ve useTema bağlamına.
 * Nasıl çalışır: Yetersiz veri, sıfır km veya geriye giden km varsa grafik yerine açık Türkçe neden gösterir.
 */
export function TuketimGrafigiKarti({
  yakitKayitlari,
}: TuketimGrafigiKartiProps): React.ReactElement {
  const { etkinTema } = useTema();
  const palet = GRAFIK_TEMALARI[etkinTema];

  const analiz = React.useMemo(
    () => yakitTuketimiHesapla(yakitKayitlari),
    [yakitKayitlari],
  );

  const noktalar = React.useMemo<TuketimNoktasi[]>(
    () =>
      analiz.araliklar.map((aralik) => ({
        ...aralik,
        tarihEtiketi: tarihBicimlendir(aralik.bitisTarih),
      })),
    [analiz.araliklar],
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>{METINLER.raporlar.tuketimBaslik}</CardTitle>
        <CardDescription>{METINLER.raporlar.tuketimAltBaslik}</CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {!analiz.gecerli ||
        analiz.genelOrtalamaTuketim === null ||
        analiz.genelKmBasiMaliyet === null ? (
          <div className="flex items-start gap-2.5 rounded-xl border border-border bg-secondary/50 p-4 text-sm text-muted-foreground leading-relaxed">
            <AlertCircle
              className="mt-0.5 h-5 w-5 shrink-0 text-primary"
              aria-hidden="true"
            />
            <p>{analiz.nedenMesaji}</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-secondary/55 px-4 py-3">
                <p className="text-xs text-muted-foreground">
                  {METINLER.anaSayfa.genelOrtalamaEtiket}
                </p>
                <p className="mt-1 text-base font-bold text-foreground">
                  {tuketimBicimlendir(analiz.genelOrtalamaTuketim)}
                </p>
                <p className="text-xs text-muted-foreground">
                  {kmBasiMaliyetBicimlendir(analiz.genelKmBasiMaliyet)}
                </p>
              </div>

              {analiz.sonAralik && (
                <div className="rounded-xl bg-secondary/55 px-4 py-3">
                  <p className="text-xs text-muted-foreground">
                    {METINLER.anaSayfa.sonDolumEtiket} (
                    {tarihBicimlendir(analiz.sonAralik.bitisTarih)})
                  </p>
                  <p className="mt-1 text-base font-bold text-foreground">
                    {tuketimBicimlendir(analiz.sonAralik.tuketim100Km)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {kmBasiMaliyetBicimlendir(analiz.sonAralik.kmBasiMaliyet)}
                  </p>
                </div>
              )}
            </div>

            {analiz.uyarilar.length > 0 && (
              <p className="rounded-xl border border-amber-500/40 bg-amber-50/70 px-3.5 py-2.5 text-xs text-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
                {analiz.uyarilar[0]}
              </p>
            )}

            <div className="h-64 w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={noktalar}
                  margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke={palet.izgara}
                  />
                  <XAxis
                    dataKey="tarihEtiketi"
                    tick={{ fill: palet.eksenMetin, fontSize: 11 }}
                    axisLine={{ stroke: palet.izgara }}
                    tickLine={false}
                  />
                  <YAxis
                    width={46}
                    tick={{ fill: palet.eksenMetin, fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(deger: number) =>
                      sayiBicimlendir(deger, 1)
                    }
                  />
                  <Tooltip
                    content={
                      <TuketimTooltip
                        arkaPlan={palet.tooltipArkaPlan}
                        kenarlik={palet.tooltipKenarlik}
                        metin={palet.tooltipMetin}
                      />
                    }
                  />
                  <Line
                    type="monotone"
                    dataKey="tuketim100Km"
                    stroke={palet.anaSeri}
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: palet.anaSeri, strokeWidth: 0 }}
                    activeDot={{ r: 6, fill: palet.ikincilSeri }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
