import * as React from 'react';
import { cn } from '@/components/ui/TemelOge';
import { aracRengiBilgisiGetir, kasaTipiEtiketiGetir } from '@/core/sabitler';
import type { AracKasaTipi, AracRenkKodu } from '@/core/tipler';

export interface KasaSiluetSvgProps {
  kasaTipi?: AracKasaTipi;
  renkHex?: string;
  className?: string;
}

/**
 * Kasa tipine özel (Sedan, Hatchback, SUV, Pickup, Ticari, Coupe) modern yan profil vektör araç çizimi.
 * Ne yapar: Fotoğraf yüklenmemiş araçlar için kasa tipini ve rengini yansıtan şık görsel sunar.
 * Neye bağlı: AracKasaTipi değerine ve renk HEX koduna.
 * Nasıl çalışır: Seçili kasa tipine karşılık gelen sade ve modern SVG gövde + jant çizimini döndürür.
 */
export function KasaSiluetSvg({
  kasaTipi = 'sedan',
  renkHex = '#0369a1',
  className,
}: KasaSiluetSvgProps): React.ReactElement {
  const govde = (() => {
    switch (kasaTipi) {
      case 'hatchback':
        return {
          body: 'M 26 68 L 28 52 C 30 46 38 42 54 40 L 76 26 C 84 21 96 20 124 20 C 142 20 156 26 166 40 L 176 46 C 180 50 181 58 180 68 Z',
          window: 'M 64 40 L 82 28 C 88 25 98 24 122 24 C 138 24 148 29 156 40 Z',
        };
      case 'suv':
        return {
          body: 'M 22 68 L 24 48 C 26 42 36 39 54 37 L 70 20 C 78 16 94 15 138 15 C 154 15 166 20 174 36 L 182 44 C 185 48 185 58 184 68 Z',
          window: 'M 64 37 L 76 23 C 82 20 94 19 136 19 C 150 19 158 24 164 37 Z',
        };
      case 'pickup':
        return {
          body: 'M 20 68 L 22 48 C 24 43 34 40 54 38 L 68 22 C 74 18 86 17 112 17 C 118 17 122 21 124 38 L 182 38 C 185 40 186 52 185 68 Z',
          window: 'M 62 38 L 73 24 C 78 21 86 21 110 21 C 114 21 116 25 118 38 Z',
        };
      case 'ticari':
        return {
          body: 'M 22 68 L 24 44 C 26 36 36 33 50 32 L 62 16 C 68 13 82 12 158 12 C 170 12 178 17 180 28 L 183 48 C 184 56 184 62 183 68 Z',
          window: 'M 56 32 L 66 19 C 72 17 82 16 108 16 L 108 32 Z',
        };
      case 'coupe':
        return {
          body: 'M 20 68 L 22 54 C 25 46 38 43 60 41 L 84 26 C 96 20 116 20 136 25 L 160 41 L 178 46 C 184 49 185 58 184 68 Z',
          window: 'M 70 41 L 88 29 C 98 25 116 25 134 29 L 150 41 Z',
        };
      default:
        // sedan
        return {
          body: 'M 18 68 L 20 52 C 23 45 36 42 56 40 L 78 25 C 88 20 106 19 128 21 C 142 23 152 31 160 40 L 178 44 C 184 47 186 56 185 68 Z',
          window: 'M 66 40 L 84 28 C 92 24 108 23 126 25 C 138 27 146 33 152 40 Z',
        };
    }
  })();

  return (
    <svg
      viewBox="0 0 206 90"
      aria-hidden="true"
      className={cn('w-full h-auto', className)}
    >
      {/* Zemin gölgesi */}
      <ellipse cx="103" cy="76" rx="82" ry="6" fill="#0f172a" opacity="0.12" />
      {/* Gövde */}
      <path
        d={govde.body}
        fill={renkHex}
        stroke="#0f172a"
        strokeOpacity="0.22"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* Cam */}
      <path
        d={govde.window}
        fill="#e0f2fe"
        fillOpacity="0.88"
        stroke="#0f172a"
        strokeOpacity="0.16"
        strokeWidth="1"
      />
      {/* Far ve stop vurgusu */}
      <rect x="22" y="50" width="9" height="4" rx="2" fill="#fef08a" />
      <rect x="174" y="49" width="8" height="4" rx="2" fill="#ef4444" />
      {/* Ön ve arka tekerlekler */}
      <circle cx="56" cy="68" r="13" fill="#1e293b" />
      <circle cx="56" cy="68" r="7" fill="#cbd5e1" />
      <circle cx="56" cy="68" r="2.8" fill="#475569" />
      <circle cx="150" cy="68" r="13" fill="#1e293b" />
      <circle cx="150" cy="68" r="7" fill="#cbd5e1" />
      <circle cx="150" cy="68" r="2.8" fill="#475569" />
    </svg>
  );
}

export interface AracKapakGorseliProps {
  fotograf?: Blob | null;
  kasaTipi?: AracKasaTipi;
  renk?: AracRenkKodu;
  aracAdi: string;
  yukseklikSinifi?: string;
  className?: string;
  ustKatman?: React.ReactNode;
}

/**
 * Araç kartı ve araç detay başlığında fotoğraf veya kasa tipi illüstrasyonu gösteren kapak bileşeni.
 * Ne yapar: IndexedDB'deki yerel fotoğrafı gösterir; fotoğraf yoksa kasa tipine ve renge özel şık görsel sunar.
 * Neye bağlı: KasaSiluetSvg, aracRengiBilgisiGetir ve tarayıcı URL.createObjectURL API'sine.
 * Nasıl çalışır: Blob değiştikçe nesne URL'sini üretir ve bellek sızıntısını önlemek için temizler.
 */
export function AracKapakGorseli({
  fotograf,
  kasaTipi,
  renk,
  aracAdi,
  yukseklikSinifi = 'h-36 sm:h-40',
  className,
  ustKatman,
}: AracKapakGorseliProps): React.ReactElement {
  const [fotoUrl, setFotoUrl] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!fotograf || fotograf.size <= 0) {
      setFotoUrl(null);
      return undefined;
    }
    const url = URL.createObjectURL(fotograf);
    setFotoUrl(url);
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [fotograf]);

  const renkBilgisi = aracRengiBilgisiGetir(renk);
  const siluetHex =
    renkBilgisi && renkBilgisi.deger !== 'beyaz' && renkBilgisi.deger !== 'gumus'
      ? renkBilgisi.hex
      : renkBilgisi?.deger === 'gumus'
        ? '#94a3b8'
        : renkBilgisi?.deger === 'beyaz'
          ? '#e2e8f0'
          : '#0369a1';

  return (
    <div
      className={cn(
        'relative overflow-hidden bg-gradient-to-br from-sky-50 via-slate-50 to-slate-100 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800',
        yukseklikSinifi,
        className,
      )}
    >
      {fotoUrl ? (
        <>
          <img
            src={fotoUrl}
            alt={`${aracAdi} fotoğrafı`}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/35 via-transparent to-slate-950/15"
            aria-hidden="true"
          />
        </>
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center px-6 py-4">
          <KasaSiluetSvg
            kasaTipi={kasaTipi}
            renkHex={siluetHex}
            className="max-w-[175px] drop-shadow-xs transition-transform duration-300 group-hover:scale-[1.03]"
          />
          <span className="mt-1 text-[11px] font-medium text-muted-foreground">
            {kasaTipiEtiketiGetir(kasaTipi)}
            {renkBilgisi ? ` · ${renkBilgisi.etiket}` : ''}
          </span>
        </div>
      )}

      {ustKatman}
    </div>
  );
}
