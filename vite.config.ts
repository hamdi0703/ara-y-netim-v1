import path from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Vite ve PWA derleme yapılandırması.
 * Ne yapar: React, Tailwind CSS v4, @/ yol takma adı, kod bölme ve çevrimdışı PWA eklentisini yapılandırır.
 * Neye bağlı: @vitejs/plugin-react, @tailwindcss/vite, vite-plugin-pwa ve public/ içindeki yerel ikonlara.
 * Nasıl çalışır: `registerType: 'prompt'` ile yeni sürüm bildirimi sunar; yerel fontları (.woff2, .ttf) Workbox ile önbelleğe alır.
 */
export default defineConfig({
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'prompt',
      includeAssets: [
        'favicon.svg',
        'apple-touch-icon.png',
        'pwa-192x192.png',
        'pwa-512x512.png',
        'pwa-maskable-512x512.png',
      ],
      manifest: {
        name: 'OtoTakip — Araç Takip',
        short_name: 'OtoTakip',
        description:
          'Yakıt, bakım, masraf, ekspertiz, belgeler ve önemli araç tarihlerini internetsiz ve tek yerden takip edin.',
        lang: 'tr',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'portrait',
        theme_color: '#0369a1',
        background_color: '#f8fafc',
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
          },
          {
            src: 'pwa-maskable-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff,woff2,ttf}'],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        cleanupOutdatedCaches: true,
      },
    }),
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          recharts: ['recharts'],
          jspdf: ['jspdf'],
          jszip: ['jszip'],
        },
      },
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
