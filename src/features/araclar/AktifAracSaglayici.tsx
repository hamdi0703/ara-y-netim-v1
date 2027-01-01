import * as React from 'react';
import type { Arac } from '@/core/tipler';
import { useAracListesi } from '@/data/araclarRepo';
import { aktifAracIdKaydet, aktifAracIdOku } from '@/data/tercihler';

export interface AktifAracBaglamDegeri {
  araclar: Arac[];
  aktifArac: Arac | null;
  aktifAracId: number | null;
  yukleniyor: boolean;
  hata: string | null;
  aktifAracSec: (aracId: number | null) => void;
  yenile: () => void;
}

const AktifAracBaglami = React.createContext<AktifAracBaglamDegeri | null>(null);

/**
 * Garajdaki tüm araçları ve seçili/varsayılan aracı uygulama genelinde paylaşan sağlayıcı.
 * Ne yapar: Canlı araç listesini dinler, seçili aracı localStorage ile uyumlu tutar.
 * Neye bağlı: src/data/araclarRepo.ts (useAracListesi) ve src/data/tercihler.ts modüllerine.
 * Nasıl çalışır: İlk araç eklendiğinde otomatik seçer; seçili araç silinirse kalan ilk araca geçer.
 */
export function AktifAracSaglayici({
  children,
}: {
  children: React.ReactNode;
}): React.ReactElement {
  const [yenilemeAnahtari, setYenilemeAnahtari] = React.useState(0);
  const { veri: araclar, yukleniyor, hata } = useAracListesi(yenilemeAnahtari);
  const [aktifAracId, setAktifAracId] = React.useState<number | null>(() =>
    aktifAracIdOku(),
  );

  const aktifAracSec = React.useCallback((aracId: number | null): void => {
    setAktifAracId(aracId);
    aktifAracIdKaydet(aracId);
  }, []);

  const yenile = React.useCallback((): void => {
    setYenilemeAnahtari((onceki) => onceki + 1);
  }, []);

  React.useEffect(() => {
    if (yukleniyor) {
      return;
    }

    if (araclar.length === 0) {
      if (aktifAracId !== null) {
        aktifAracSec(null);
      }
      return;
    }

    const mevcutMu =
      aktifAracId !== null && araclar.some((arac) => arac.id === aktifAracId);
    if (!mevcutMu) {
      const ilkArac = araclar[0];
      if (ilkArac) {
        aktifAracSec(ilkArac.id);
      }
    }
  }, [araclar, aktifAracId, yukleniyor, aktifAracSec]);

  const aktifArac = React.useMemo<Arac | null>(() => {
    if (aktifAracId === null) {
      return araclar[0] ?? null;
    }
    return araclar.find((arac) => arac.id === aktifAracId) ?? araclar[0] ?? null;
  }, [araclar, aktifAracId]);

  const deger = React.useMemo<AktifAracBaglamDegeri>(
    () => ({
      araclar,
      aktifArac,
      aktifAracId: aktifArac ? aktifArac.id : null,
      yukleniyor,
      hata,
      aktifAracSec,
      yenile,
    }),
    [araclar, aktifArac, yukleniyor, hata, aktifAracSec, yenile],
  );

  return (
    <AktifAracBaglami.Provider value={deger}>
      {children}
    </AktifAracBaglami.Provider>
  );
}

/**
 * Garaj araç listesi ve seçili araç bilgisine erişim sağlayan özel hook.
 * Ne yapar: Bileşenlere araç listesi, seçili araç ve seçim güncelleme işlevini döndürür.
 * Neye bağlı: AktifAracSaglayici içine sarılmış bir bileşen ağacına.
 * Nasıl çalışır: Sağlayıcı dışında çağrılırsa açık bir hata fırlatır.
 */
export function useAktifArac(): AktifAracBaglamDegeri {
  const baglam = React.useContext(AktifAracBaglami);
  if (!baglam) {
    throw new Error(
      'useAktifArac yalnızca AktifAracSaglayici içinde kullanılabilir.',
    );
  }
  return baglam;
}
