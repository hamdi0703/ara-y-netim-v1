import Dexie, { type EntityTable } from 'dexie';
import type { Arac, Belge, EkspertizKaydi, EkspertizRaporu, Hatirlatma, Masraf, YakitKaydi } from '@/core/tipler';

/**
 * OtoTakip yerel IndexedDB veritabanı sınıfı (Dexie, sürüm 3).
 * Ne yapar: Uygulamanın 7 ana tablosunu (araclar, yakit_kayitlari, masraflar, hatirlatmalar, belgeler, ekspertiz, ekspertiz_raporlari) tanımlar.
 * Neye bağlı: dexie paketine ve src/core/tipler.ts kayıt tiplerine.
 * Nasıl çalışır: Sürüm 1 ve 2 şemalarını koruyarak sürüm 3'te `ekspertiz_raporlari` tablosunu ekler; mevcut kullanıcı verileri korunur.
 */
export class OtoTakipDB extends Dexie {
  araclar!: EntityTable<Arac, 'id'>;
  yakit_kayitlari!: EntityTable<YakitKaydi, 'id'>;
  masraflar!: EntityTable<Masraf, 'id'>;
  hatirlatmalar!: EntityTable<Hatirlatma, 'id'>;
  belgeler!: EntityTable<Belge, 'id'>;
  ekspertiz!: EntityTable<EkspertizKaydi, 'id'>;
  ekspertiz_raporlari!: EntityTable<EkspertizRaporu, 'id'>;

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

    this.version(3).stores({
      araclar: '++id, marka, model, yil, plaka, yakit_turu, guncel_km, kasa_tipi, renk',
      yakit_kayitlari: '++id, arac_id, tarih, km, litre, tutar, tam_depo',
      masraflar: '++id, arac_id, tarih, km, kategori, tutar, not',
      hatirlatmalar: '++id, arac_id, tur, hedef_tarih, hedef_km, tamamlandi',
      belgeler: '++id, arac_id, tur, ad, eklenme_tarihi',
      ekspertiz: '++id, arac_id, parca, durum',
      ekspertiz_raporlari: '++id, &arac_id, tarih',
    });
  }
}

export const db = new OtoTakipDB();
