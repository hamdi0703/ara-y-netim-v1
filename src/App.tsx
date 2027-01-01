import type * as React from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { UygulamaKabugu } from '@/components/layout/UygulamaKabugu';
import { ToastSaglayici } from '@/components/ui/ToastSistemi';
import { ROTALAR } from '@/core/sabitler';
import { AktifAracSaglayici } from '@/features/araclar/AktifAracSaglayici';
import { TemaSaglayici } from '@/features/tema/TemaSaglayici';
import { AnaSayfa } from '@/pages/AnaSayfa';
import { AracDetaySayfa } from '@/pages/AracDetaySayfa';
import { AyarlarSayfa } from '@/pages/AyarlarSayfa';
import { GarajimSayfa } from '@/pages/GarajimSayfa';
import { KayitlarSayfa } from '@/pages/KayitlarSayfa';
import { RaporlarSayfa } from '@/pages/RaporlarSayfa';

/**
 * OtoTakip uygulamasının kök bileşeni ve rota haritası.
 * Ne yapar: Tema ve aktif araç sağlayıcılarını kurar, tüm sayfaları HashRouter içinde bağlar.
 * Neye bağlı: react-router-dom (HashRouter), TemaSaglayici, AktifAracSaglayici ve src/pages sayfalarına.
 * Nasıl çalışır: Eşleşmeyen tüm rotaları güvenli biçimde Ana Sayfa'ya yönlendirir.
 */
export function App(): React.ReactElement {
  return (
    <TemaSaglayici>
      <ToastSaglayici>
        <AktifAracSaglayici>
          <HashRouter>
            <Routes>
              <Route element={<UygulamaKabugu />}>
                <Route path={ROTALAR.anaSayfa} element={<AnaSayfa />} />
                <Route path={ROTALAR.garajim} element={<GarajimSayfa />} />
                <Route
                  path={ROTALAR.aracDetayKalip}
                  element={<AracDetaySayfa />}
                />
                <Route path={ROTALAR.kayitlar} element={<KayitlarSayfa />} />
                <Route path={ROTALAR.raporlar} element={<RaporlarSayfa />} />
                <Route path={ROTALAR.ayarlar} element={<AyarlarSayfa />} />
                <Route
                  path="*"
                  element={<Navigate to={ROTALAR.anaSayfa} replace />}
                />
              </Route>
            </Routes>
          </HashRouter>
        </AktifAracSaglayici>
      </ToastSaglayici>
    </TemaSaglayici>
  );
}

export default App;
