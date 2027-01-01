import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Vitest birim test yapılandırması.
 * Ne yapar: IndexedDB sahteleme kurulumu ve @/ yol çözümlemesiyle test ortamını hazırlar.
 * Neye bağlı: vitest, src/test/setup.ts ve fake-indexeddb paketine.
 * Nasıl çalışır: Test dosyalarını tarar, her testten önce kurulum dosyasını yükler.
 */
export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  test: {
    globals: true,
    environment: 'node',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.ts', 'src/**/*.test.tsx'],
  },
});
