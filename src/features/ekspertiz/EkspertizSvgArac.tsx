import type * as React from 'react';
import {
  ekspertizDurumEtiketiGetir,
  ekspertizDurumKisaKodGetir,
  ekspertizParcaAdiGetir,
} from '@/core/sabitler';
import type {
  EkspertizDurumu,
  EkspertizKaydi,
  EkspertizParcaKodu,
  EtkinTema,
} from '@/core/tipler';

export interface EkspertizSvgAracProps {
  parcaDurumlari: Record<EkspertizParcaKodu, EkspertizDurumu>;
  parcaKayitHaritasi: Partial<Record<EkspertizParcaKodu, EkspertizKaydi>>;
  seciliParca: EkspertizParcaKodu;
  etkinTema: EtkinTema;
  onParcaSec: (parca: EkspertizParcaKodu) => void;
}

interface ParcaGeometri {
  readonly kod: EkspertizParcaKodu;
  readonly d: string;
  readonly etiketX: number;
  readonly etiketY: number;
}

/**
 * 13 standart kaporta parçasının gerçekçi üstten görünüş vektör geometrileri (viewBox: 0 0 320 520).
 * Farlar, stop lambaları, aynalar, camlar ve tekerlekler görsel derinlik katmanı olarak ayrı çizilir.
 */
const PARCA_GEOMETRILERI: readonly ParcaGeometri[] = [
  {
    kod: 'on_tampon',
    d: 'M 88 38 C 118 24 202 24 232 38 C 248 46 254 58 256 72 L 64 72 C 66 58 72 46 88 38 Z',
    etiketX: 160,
    etiketY: 54,
  },
  {
    kod: 'kaput',
    d: 'M 84 77 L 236 77 L 241 168 C 216 160 104 160 79 168 Z',
    etiketX: 160,
    etiketY: 124,
  },
  {
    kod: 'tavan',
    d: 'M 94 218 C 118 212 202 212 226 218 L 224 334 C 200 340 120 340 96 334 Z',
    etiketX: 160,
    etiketY: 276,
  },
  {
    kod: 'bagaj',
    d: 'M 84 378 C 110 386 210 386 236 378 L 232 444 L 88 444 Z',
    etiketX: 160,
    etiketY: 414,
  },
  {
    kod: 'arka_tampon',
    d: 'M 66 449 L 254 449 C 252 466 244 479 226 485 C 194 495 126 495 94 485 C 76 479 68 466 66 449 Z',
    etiketX: 160,
    etiketY: 472,
  },
  {
    kod: 'sol_on_camurluk',
    d: 'M 60 77 L 79 77 L 75 170 L 50 170 C 48 134 51 100 60 77 Z',
    etiketX: 64,
    etiketY: 126,
  },
  {
    kod: 'sag_on_camurluk',
    d: 'M 241 77 L 260 77 C 269 100 272 134 270 170 L 245 170 Z',
    etiketX: 256,
    etiketY: 126,
  },
  {
    kod: 'sol_on_kapi',
    d: 'M 49 175 L 79 175 L 87 218 L 87 272 L 47 272 C 46 238 47 204 49 175 Z',
    etiketX: 66,
    etiketY: 226,
  },
  {
    kod: 'sag_on_kapi',
    d: 'M 241 175 L 271 175 C 273 204 274 238 273 272 L 233 272 L 233 218 Z',
    etiketX: 254,
    etiketY: 226,
  },
  {
    kod: 'sol_arka_kapi',
    d: 'M 47 277 L 87 277 L 87 336 L 78 368 L 50 368 C 47 338 46 306 47 277 Z',
    etiketX: 66,
    etiketY: 322,
  },
  {
    kod: 'sag_arka_kapi',
    d: 'M 233 277 L 273 277 C 274 306 273 338 270 368 L 242 368 L 233 336 Z',
    etiketX: 254,
    etiketY: 322,
  },
  {
    kod: 'sol_arka_camurluk',
    d: 'M 51 373 L 79 373 L 83 444 L 62 444 C 54 422 50 398 51 373 Z',
    etiketX: 66,
    etiketY: 410,
  },
  {
    kod: 'sag_arka_camurluk',
    d: 'M 241 373 L 269 373 C 270 398 266 422 258 444 L 237 444 Z',
    etiketX: 254,
    etiketY: 410,
  },
];

interface ParcaStilPaleti {
  dolgu: string;
  kenar: string;
  rozetArka: string;
  rozetYazi: string;
}

/**
 * 5 kaporta durumu ve etkin tema için yüksek kontrastlı SVG renk paletini üretir.
 * Ne yapar: Orijinal, Lokal Boyalı, Boyalı, Sök-Tak ve Değişen parçaları net biçimde ayırt eder.
 * Neye bağlı: EkspertizDurumu ve EtkinTema değerlerine.
 * Nasıl çalışır: Açık ve koyu tema için dolgu, kenarlık ve rozet kontrast renklerini döndürür.
 */
function parcaStiliGetir(
  durum: EkspertizDurumu,
  tema: EtkinTema,
): ParcaStilPaleti {
  const koyu = tema === 'koyu';
  switch (durum) {
    case 'lokal_boyali':
      return {
        dolgu: koyu ? '#0369a1' : '#bae6fd',
        kenar: koyu ? '#38bdf8' : '#0284c7',
        rozetArka: '#0284c7',
        rozetYazi: '#ffffff',
      };
    case 'boyali':
      return {
        dolgu: koyu ? '#b45309' : '#fde68a',
        kenar: koyu ? '#fbbf24' : '#d97706',
        rozetArka: '#d97706',
        rozetYazi: '#ffffff',
      };
    case 'sok_tak':
      return {
        dolgu: koyu ? '#6d28d9' : '#ddd6fe',
        kenar: koyu ? '#a78bfa' : '#7c3aed',
        rozetArka: '#7c3aed',
        rozetYazi: '#ffffff',
      };
    case 'degisen':
      return {
        dolgu: koyu ? '#b91c1c' : '#fecaca',
        kenar: koyu ? '#f87171' : '#dc2626',
        rozetArka: '#dc2626',
        rozetYazi: '#ffffff',
      };
    default:
      return {
        dolgu: koyu ? '#1e293b' : '#f1f5f9',
        kenar: koyu ? '#475569' : '#94a3b8',
        rozetArka: koyu ? '#334155' : '#64748b',
        rozetYazi: '#ffffff',
      };
  }
}

/**
 * Gerçekçi detaylara sahip etkileşimli 13 parçalı üstten görünüş SVG araç ekspertiz şeması.
 * Ne yapar: Far, stop, ayna, cam ve tekerlek detaylarıyla kaporta parçalarını görselleştirir; dokunma/klavye ile seçim yaptırır.
 * Neye bağlı: PARCA_GEOMETRILERI, parcaDurumlari, parcaKayitHaritasi, seciliParca ve onParcaSec geri çağırımına.
 * Nasıl çalışır: İşlem görmüş parçalarda durum kodu (`LB`, `B`, `ST`, `D`) rozeti gösterir; seçili parçayı Okyanus Mavisi ile vurgular.
 */
export function EkspertizSvgArac({
  parcaDurumlari,
  parcaKayitHaritasi,
  seciliParca,
  etkinTema,
  onParcaSec,
}: EkspertizSvgAracProps): React.ReactElement {
  const koyu = etkinTema === 'koyu';
  const govdeArka = koyu ? '#0f172a' : '#e2e8f0';
  const camUst = koyu ? '#1e293b' : '#bfdbfe';
  const camAlt = koyu ? '#0f172a' : '#93c5fd';
  const camKenar = koyu ? '#475569' : '#64748b';
  const tekerDolgu = koyu ? '#020617' : '#334155';
  const seciliKenar = koyu ? '#38bdf8' : '#0369a1';
  const yonMetin = koyu ? '#94a3b8' : '#64748b';
  const aynaDolgu = koyu ? '#334155' : '#cbd5e1';

  return (
    <div className="flex flex-col items-center w-full">
      <svg
        viewBox="0 0 320 524"
        role="group"
        aria-label="Gerçekçi üstten görünüş 13 parçalı araç ekspertiz şeması"
        className="w-full max-w-[300px] h-auto select-none"
      >
        <defs>
          <linearGradient id="ototakip-cam-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={camUst} stopOpacity="0.92" />
            <stop offset="100%" stopColor={camAlt} stopOpacity="0.72" />
          </linearGradient>
          <radialGradient id="ototakip-zemin-golge" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#0f172a" stopOpacity={koyu ? '0.45' : '0.14'} />
            <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Yön göstergeleri */}
        <text
          x="160"
          y="15"
          textAnchor="middle"
          fontSize="11"
          fontWeight="700"
          letterSpacing="1.6"
          fill={yonMetin}
        >
          ÖN
        </text>
        <text
          x="160"
          y="518"
          textAnchor="middle"
          fontSize="11"
          fontWeight="700"
          letterSpacing="1.6"
          fill={yonMetin}
        >
          ARKA
        </text>
        <text
          x="14"
          y="265"
          textAnchor="middle"
          fontSize="10"
          fontWeight="700"
          letterSpacing="1.2"
          fill={yonMetin}
          transform="rotate(-90 14 265)"
        >
          SOL
        </text>
        <text
          x="306"
          y="265"
          textAnchor="middle"
          fontSize="10"
          fontWeight="700"
          letterSpacing="1.2"
          fill={yonMetin}
          transform="rotate(90 306 265)"
        >
          SAĞ
        </text>

        {/* Yumuşak zemin gölgesi */}
        <ellipse
          cx="160"
          cy="266"
          rx="126"
          ry="236"
          fill="url(#ototakip-zemin-golge)"
          pointerEvents="none"
        />

        {/* 4 Tekerlek çıkıntısı (dekoratif) */}
        <g pointerEvents="none">
          <rect x="38" y="96" width="14" height="58" rx="6" fill={tekerDolgu} />
          <rect x="268" y="96" width="14" height="58" rx="6" fill={tekerDolgu} />
          <rect x="38" y="376" width="14" height="58" rx="6" fill={tekerDolgu} />
          <rect x="268" y="376" width="14" height="58" rx="6" fill={tekerDolgu} />
        </g>

        {/* Sol ve sağ yan aynalar (dekoratif) */}
        <g pointerEvents="none">
          <path
            d="M 48 182 L 26 190 C 22 192 22 200 28 202 L 48 198 Z"
            fill={aynaDolgu}
            stroke={camKenar}
            strokeWidth="1.2"
          />
          <path
            d="M 272 182 L 294 190 C 298 192 298 200 292 202 L 272 198 Z"
            fill={aynaDolgu}
            stroke={camKenar}
            strokeWidth="1.2"
          />
        </g>

        {/* Araç gövde taban çerçevesi */}
        <rect
          x="52"
          y="34"
          width="216"
          height="454"
          rx="62"
          fill={govdeArka}
          opacity="0.65"
          pointerEvents="none"
        />

        {/* Ön cam, arka cam ve yan cam şeritleri (dekoratif) */}
        <g pointerEvents="none">
          <path
            d="M 82 172 C 108 164 212 164 238 172 L 226 213 C 202 208 118 208 94 213 Z"
            fill="url(#ototakip-cam-grad)"
            stroke={camKenar}
            strokeWidth="1.3"
          />
          <path
            d="M 96 339 C 120 344 200 344 224 339 L 235 373 C 210 380 110 380 85 373 Z"
            fill="url(#ototakip-cam-grad)"
            stroke={camKenar}
            strokeWidth="1.3"
          />
          {/* Cam parlama çizgisi */}
          <path
            d="M 104 176 L 138 176 L 122 207 L 98 207 Z"
            fill="#ffffff"
            opacity={koyu ? '0.07' : '0.35'}
          />
        </g>

        {/* 13 Etkileşimli Kaporta Parçası */}
        {PARCA_GEOMETRILERI.map((parca) => {
          const durum = parcaDurumlari[parca.kod];
          const kayit = parcaKayitHaritasi[parca.kod];
          const seciliMi = seciliParca === parca.kod;
          const parcaAdi = ekspertizParcaAdiGetir(parca.kod);
          const durumAdi = ekspertizDurumEtiketiGetir(durum);
          const kisaKod = ekspertizDurumKisaKodGetir(durum);
          const stil = parcaStiliGetir(durum, etkinTema);
          const mikronMetin =
            typeof kayit?.mikron === 'number' && kayit.mikron > 0
              ? `${kayit.mikron} µm`
              : null;

          return (
            <g
              key={parca.kod}
              role="button"
              tabIndex={0}
              aria-label={`${parcaAdi}: ${durumAdi}${mikronMetin ? `, ${mikronMetin}` : ''}`}
              aria-pressed={seciliMi}
              onClick={() => onParcaSec(parca.kod)}
              onKeyDown={(olay) => {
                if (olay.key === 'Enter' || olay.key === ' ') {
                  olay.preventDefault();
                  onParcaSec(parca.kod);
                }
              }}
              className="cursor-pointer group focus:outline-none"
            >
              <title>
                {`${parcaAdi} — ${durumAdi}${mikronMetin ? ` (${mikronMetin})` : ''}`}
              </title>

              <path
                d={parca.d}
                fill={stil.dolgu}
                stroke={seciliMi ? seciliKenar : stil.kenar}
                strokeWidth={seciliMi ? 3.2 : 1.4}
                strokeLinejoin="round"
                className="transition-all duration-150 group-hover:brightness-95"
              />

              {/* İşlem görmüş veya mikron ölçülmüş parçada okunaklı mini rozet */}
              {durum !== 'orijinal' && (
                <g pointerEvents="none">
                  <rect
                    x={parca.etiketX - 11}
                    y={parca.etiketY - 8}
                    width="22"
                    height="16"
                    rx="8"
                    fill={stil.rozetArka}
                  />
                  <text
                    x={parca.etiketX}
                    y={parca.etiketY + 3.5}
                    textAnchor="middle"
                    fontSize="8.5"
                    fontWeight="700"
                    fill={stil.rozetYazi}
                  >
                    {kisaKod}
                  </text>
                </g>
              )}

              {durum === 'orijinal' && mikronMetin && (
                <text
                  x={parca.etiketX}
                  y={parca.etiketY + 3}
                  textAnchor="middle"
                  fontSize="8.5"
                  fontWeight="600"
                  fill={yonMetin}
                  pointerEvents="none"
                >
                  {kayit?.mikron}
                </text>
              )}
            </g>
          );
        })}

        {/* Ön farlar ve arka stoplar (en üst ince detay katmanı, tıklamayı engellemez) */}
        <g pointerEvents="none">
          <path
            d="M 78 44 Q 95 36 112 40 L 106 50 Q 90 48 76 54 Z"
            fill={koyu ? '#e0f2fe' : '#ffffff'}
            stroke={camKenar}
            strokeWidth="0.9"
            opacity="0.9"
          />
          <path
            d="M 242 44 Q 225 36 208 40 L 214 50 Q 230 48 244 54 Z"
            fill={koyu ? '#e0f2fe' : '#ffffff'}
            stroke={camKenar}
            strokeWidth="0.9"
            opacity="0.9"
          />
          <path
            d="M 76 468 Q 92 476 110 474 L 106 464 Q 90 465 78 458 Z"
            fill="#ef4444"
            opacity="0.82"
          />
          <path
            d="M 244 468 Q 228 476 210 474 L 214 464 Q 230 465 242 458 Z"
            fill="#ef4444"
            opacity="0.82"
          />
          {/* Kaput orta karakter çizgisi */}
          <line
            x1="120"
            y1="88"
            x2="114"
            y2="152"
            stroke={camKenar}
            strokeWidth="0.7"
            opacity="0.3"
          />
          <line
            x1="200"
            y1="88"
            x2="206"
            y2="152"
            stroke={camKenar}
            strokeWidth="0.7"
            opacity="0.3"
          />
        </g>
      </svg>
    </div>
  );
}
