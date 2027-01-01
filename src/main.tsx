import '@/index.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from '@/App';

/**
 * Uygulama giriş noktası.
 * Ne yapar: React kökünü DOM'a bağlar ve uygulamayı StrictMode içinde başlatır.
 * Neye bağlı: react-dom/client, src/App.tsx ve src/index.css dosyalarına.
 * Nasıl çalışır: Service Worker kaydı ve "Güncelle" bildirimi UygulamaKabugu içindeki PwaGuncellemeBildirimi tarafından yönetilir.
 */
const kokEleman = document.getElementById('root');
if (!kokEleman) {
  throw new Error('Kök DOM öğesi (#root) bulunamadı.');
}

createRoot(kokEleman).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
