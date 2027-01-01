import Dexie, { type EntityTable } from 'dexie';
import type { Arac, Belge, EkspertizKaydi, Hatirlatma, Masraf, YakitKaydi } from '@/core/tipler';

/**
 * OtoTakip yerel IndexedDB veritabanı sınıfı (Dexie, sürüm 2).
 * Ne yapar: Uygulamanın 6 ana tablosunu (araclar, yakit_kayitlari, masraflar, hatirlatmalar, belgeler, ekspertiz) tanımlar.
 * Neye bağlı: dexie paketine ve src/core/tipler.ts kayıt tiplerine.
 * Nasıl çalışır: Sürüm 1 şemasını koruyarak sürüm 2'de `ekspertiz` tablosunu ekler; mevcut kullanıcı verileri korunur.
 */
export class OtoTakipDB extends Dexie {
  araclar!: EntityTable<Arac, 'id'>;
  yakit_kayitlari!: EntityTable<YakitKaydi, 'id'>;
  masraflar!: EntityTable<Masraf, 'id'>;
  hatirlatmalar!: EntityTable<Hatirlatma, 'id'>;
  belgeler!: EntityTable<Belge, 'id'>;
  ekspertiz!: EntityTable<EkspertizKaydi, 'id'>;

  constructor(ad: string = 'OtoTakipDB') {
    super(ad);

    this.version(1).stores({
      araclar: '++id, marka, model, yil, plaka, yakit_turu, guncel_km',
      yakit_kayitlari: '++id, arac_id, tarih, km, litre, tutar, tam_depo',
      masraflar: '++id, arac_id, tarih, km, kategori, tutar, not',
      hatirlatmalar: '++id, arac_id, tur, hedef_tarih, hedef_km, tamamlandi',
      belgeler: '++id, arac_id, tur, ad, eklenme_tarihi',
    });

    this.version(2).stores({
      araclar: '++id, marka, model, yil, plaka, yakit_turu, guncel_km',
      yakit_kayitlari: '++id, arac_id, tarih, km, litre, tutar, tam_depo',
      masraflar: '++id, arac_id, tarih, km, kategori, tutar, not',
      hatirlatmalar: '++id, arac_id, tur, hedef_tarih, hedef_km, tamamlandi',
      belgeler: '++id, arac_id, tur, ad, eklenme_tarihi',
      ekspertiz: '++id, arac_id, parca, durum',
    });
  }
}

export const db = new OtoTakipDB();
