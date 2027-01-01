import * as React from 'react';
import { TEMA_RENKLERI } from '@/core/sabitler';
import type { EtkinTema, TemaModu } from '@/core/tipler';
import { temaTercihiKaydet, temaTercihiOku } from '@/data/tercihler';

export interface TemaBaglamDegeri {
  temaModu: TemaModu;
  etkinTema: EtkinTema;
  temaModuAyarla: (yeniMod: TemaModu) => void;
}

const TemaBaglami = React.createContext<TemaBaglamDegeri | null>(null);

/**
 * Sistemin o an koyu temada olup olmadığını medya sorgusuyla ölçer.
 * Ne yapar: `prefers-color-scheme: dark` eşleşmesine göre `koyu` veya `acik` döndürür.
 * Neye bağlı: Tarayıcı `window.matchMedia` API'sine.
 * Nasıl çalışır: Ortamda matchMedia yoksa güvenli varsayılan olarak `acik` döner.
 */
function sistemTemasiniOku(): EtkinTema {
  if (typeof window === 'undefined' || !window.matchMedia) {
    return 'acik';
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'koyu'
    : 'acik';
}

/**
 * Etkin temayı HTML kök elemanına ve PWA theme-color meta etiketine uygular.
 * Ne yapar: `.dark` sınıfını ve tarayıcı üst çubuk rengini günceller.
 * Neye bağlı: document.documentElement ve TEMA_RENKLERI sabitlerine.
 * Nasıl çalışır: Koyu temada `.dark` sınıfını ekler, açık temada kaldırır.
 */
function belgeyeTemaUygula(etkinTema: EtkinTema): void {
  const kok = document.documentElement;
  const koyuMu = etkinTema === 'koyu';
  kok.classList.toggle('dark', koyuMu);

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute(
      'content',
      koyuMu ? TEMA_RENKLERI.zeminKoyu : TEMA_RENKLERI.vurguAcik,
    );
  }
}

/**
 * Uygulama genelinde açık, koyu ve sistem temasını yöneten sağlayıcı bileşen.
 * Ne yapar: Kullanıcının tema tercihini saklar, sistem tema değişimlerini canlı izler ve DOM'a uygular.
 * Neye bağlı: src/data/tercihler.ts ve tarayıcı medya sorgusu olaylarına.
 * Nasıl çalışır: `TemaBaglami` üzerinden alt bileşenlere güncel tema durumu ve değiştirici fonksiyon sunar.
 */
export function TemaSaglayici({
  children,
}: {
  children: React.ReactNode;
}): React.ReactElement {
  const [temaModu, setTemaModu] = React.useState<TemaModu>(() =>
    temaTercihiOku(),
  );
  const [sistemTemasi, setSistemTemasi] = React.useState<EtkinTema>(() =>
    sistemTemasiniOku(),
  );

  React.useEffect(() => {
    if (!window.matchMedia) {
      return undefined;
    }
    const sorgu = window.matchMedia('(prefers-color-scheme: dark)');
    const degisimDinle = (olay: MediaQueryListEvent): void => {
      setSistemTemasi(olay.matches ? 'koyu' : 'acik');
    };
    sorgu.addEventListener('change', degisimDinle);
    return () => sorgu.removeEventListener('change', degisimDinle);
  }, []);

  const etkinTema: EtkinTema =
    temaModu === 'sistem' ? sistemTemasi : temaModu;

  React.useEffect(() => {
    belgeyeTemaUygula(etkinTema);
  }, [etkinTema]);

  const temaModuAyarla = React.useCallback((yeniMod: TemaModu): void => {
    setTemaModu(yeniMod);
    temaTercihiKaydet(yeniMod);
  }, []);

  const deger = React.useMemo<TemaBaglamDegeri>(
    () => ({ temaModu, etkinTema, temaModuAyarla }),
    [temaModu, etkinTema, temaModuAyarla],
  );

  return (
    <TemaBaglami.Provider value={deger}>{children}</TemaBaglami.Provider>
  );
}

/**
 * Tema bağlamına erişim sağlayan özel hook.
 * Ne yapar: Geçerli tema modunu, etkin temayı ve değiştirme fonksiyonunu döndürür.
 * Neye bağlı: TemaSaglayici içine sarılmış bir bileşen ağacına.
 * Nasıl çalışır: Bağlam yoksa geliştirici hatası fırlatarak yanlış kullanımı önler.
 */
export function useTema(): TemaBaglamDegeri {
  const baglam = React.useContext(TemaBaglami);
  if (!baglam) {
    throw new Error('useTema yalnızca TemaSaglayici içinde kullanılabilir.');
  }
  return baglam;
}
