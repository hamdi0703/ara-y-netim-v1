import * as React from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { sayiBicimlendir, tlBicimlendir } from '@/calc/bicimlendir';
import { masrafKategoriDagilimiHesapla } from '@/calc/raporHesaplari';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { METINLER } from '@/core/metinler';
import { GRAFIK_TEMALARI } from '@/core/sabitler';
import type { KategoriDagilimOgesi, Masraf } from '@/core/tipler';
import { useTema } from '@/features/tema/TemaSaglayici';

export interface KategoriDagilimKartiProps {
  masraflar: Masraf[];
}

interface KategoriTooltipProps {
  active?: boolean;
  payload?: Array<{ payload?: KategoriDagilimOgesi }>;
  arkaPlan: string;
  kenarlik: string;
  metin: string;
}

/**
 * Masraf kategori dağılımı grafiği için temaya uyumlu Türkçe tooltip bileşeni.
 * Ne yapar: Üzerine gelinen kategorinin adını, TL tutarını ve yüzde payını gösterir.
 * Neye bağlı: tlBicimlendir, sayiBicimlendir ve tema renklerine.
 * Nasıl çalışır: Aktif veri noktası varsa okunaklı bilgi kutusu döndürür.
 */
function KategoriTooltip({
  active,
  payload,
  arkaPlan,
  kenarlik,
  metin,
}: KategoriTooltipProps): React.ReactElement | null {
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
      <p className="mt-1 font-bold">{tlBicimlendir(veri.tutar)}</p>
      <p className="opacity-75">
        %{sayiBicimlendir(veri.yuzde, 1)} ({veri.kayitSayisi} kayıt)
      </p>
    </div>
  );
}

/**
 * Yalnızca masraf kategorilerinin payını Recharts halka grafiği ve döküm listesiyle gösteren kart.
 * Ne yapar: Bakım, yağ, lastik, tamir, sigorta ve diğer harcamalarının oranlarını görselleştirir.
 * Neye bağlı: recharts, masrafKategoriDagilimiHesapla, GRAFIK_TEMALARI ve useTema bağlamına.
 * Nasıl çalışır: Koyu ve açık temada yüksek kontrastlı kategori renklerini ve erişilebilir metin listesini birlikte sunar.
 */
export function KategoriDagilimKarti({
  masraflar,
}: KategoriDagilimKartiProps): React.ReactElement | null {
  const { etkinTema } = useTema();
  const palet = GRAFIK_TEMALARI[etkinTema];

  const dagilim = React.useMemo(
    () => masrafKategoriDagilimiHesapla(masraflar),
    [masraflar],
  );

  if (dagilim.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{METINLER.raporlar.kategoriBaslik}</CardTitle>
        <CardDescription>{METINLER.raporlar.kategoriAltBaslik}</CardDescription>
      </CardHeader>

      <CardContent className="grid grid-cols-1 items-center gap-6 md:grid-cols-2">
        <div className="h-60 w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={dagilim}
                dataKey="tutar"
                nameKey="etiket"
                cx="50%"
                cy="50%"
                innerRadius={56}
                outerRadius={92}
                paddingAngle={2}
              >
                {dagilim.map((oge) => (
                  <Cell
                    key={oge.kategori}
                    fill={etkinTema === 'koyu' ? oge.renkKoyu : oge.renkAcik}
                    stroke={etkinTema === 'koyu' ? '#111827' : '#ffffff'}
                    strokeWidth={2}
                  />
                ))}
              </Pie>
              <Tooltip
                content={
                  <KategoriTooltip
                    arkaPlan={palet.tooltipArkaPlan}
                    kenarlik={palet.tooltipKenarlik}
                    metin={palet.tooltipMetin}
                  />
                }
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <ul className="space-y-2.5">
          {dagilim.map((oge) => (
            <li
              key={oge.kategori}
              className="flex items-center justify-between gap-3 rounded-xl bg-secondary/45 px-3.5 py-2.5 text-sm"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className="h-3 w-3 shrink-0 rounded-full"
                  style={{
                    backgroundColor:
                      etkinTema === 'koyu' ? oge.renkKoyu : oge.renkAcik,
                  }}
                  aria-hidden="true"
                />
                <span className="truncate font-medium text-foreground">
                  {oge.etiket}
                </span>
              </div>
              <div className="shrink-0 text-right">
                <p className="font-bold text-foreground">
                  {tlBicimlendir(oge.tutar)}
                </p>
                <p className="text-xs text-muted-foreground">
                  %{sayiBicimlendir(oge.yuzde, 1)}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
