import { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { plakaDuzenle } from '@/calc/genelHesaplar';
import { METINLER } from '@/core/metinler';
import type { Arac, AracBagliSayilar, VeriSorguDurumu, YeniAracVerisi } from '@/core/tipler';
import { db } from '@/data/db';

const BOS_BAGLI_SAYILAR: AracBagliSayilar = {
  yakitSayisi: 0,
  masrafSayisi: 0,
  hatirlatmaSayisi: 0,
  belgeSayisi: 0,
};

/**
 * Veritabanındaki tüm araçları en yeni eklenen üstte olacak şekilde getirir.
 * Ne yapar: `araclar` tablosundaki tüm kayıtları okur.
 * Neye bağlı: src/data/db.ts içindeki Dexie veritabanına.
 * Nasıl çalışır: Tabloyu kimliğe göre ters sıralayarak dizi döndürür.
 */
export async function tumAraclariGetir(): Promise<Arac[]> {
  return db.araclar.orderBy('id').reverse().toArray();
}

/**
 * Belirtilen kimliğe sahip tek bir aracı getirir.
 * Ne yapar: `araclar` tablosundan kimliğe göre araç kaydı okur.
 * Neye bağlı: src/data/db.ts veritabanına.
 * Nasıl çalışır: Kayıt bulunursa Arac nesnesi, yoksa undefined döndürür.
 */
export async function aracGetir(id: number): Promise<Arac | undefined> {
  return db.araclar.get(id);
}

/**
 * Yeni bir aracı veritabanına ekler ve oluşan kimliği döndürür.
 * Ne yapar: Araç bilgilerini normalize ederek `araclar` tablosuna kaydeder.
 * Neye bağlı: db.araclar tablosuna ve plakaDuzenle hesap yardımcısına.
 * Nasıl çalışır: Metin alanlarını kırpar, plakayı standartlaştırır ve eklenen kaydın id değerini döndürür.
 */
export async function aracEkle(veri: YeniAracVerisi): Promise<number> {
  const temizVeri: YeniAracVerisi = {
    marka: veri.marka.trim(),
    model: veri.model.trim(),
    yil: veri.yil,
    plaka: plakaDuzenle(veri.plaka),
    yakit_turu: veri.yakit_turu,
    guncel_km: veri.guncel_km,
    ...(veri.kasa_tipi ? { kasa_tipi: veri.kasa_tipi } : {}),
    ...(veri.renk ? { renk: veri.renk } : {}),
    ...(veri.fotograf !== undefined ? { fotograf: veri.fotograf } : {}),
  };
  const yeniId = await db.araclar.add(temizVeri);
  return yeniId;
}

/**
 * Mevcut bir aracın bilgilerini günceller.
 * Ne yapar: Verilen kimlikteki araç kaydının değişen alanlarını günceller.
 * Neye bağlı: db.araclar tablosuna ve plakaDuzenle yardımcısına.
 * Nasıl çalışır: Gelen alanları temizleyip `db.araclar.update` ile yazar; araç yoksa hata fırlatır.
 */
export async function aracGuncelle(
  id: number,
  veri: Partial<YeniAracVerisi>,
): Promise<void> {
  const guncelAlanlar: Partial<YeniAracVerisi> = { ...veri };
  if (typeof veri.marka === 'string') {
    guncelAlanlar.marka = veri.marka.trim();
  }
  if (typeof veri.model === 'string') {
    guncelAlanlar.model = veri.model.trim();
  }
  if (typeof veri.plaka === 'string') {
    guncelAlanlar.plaka = plakaDuzenle(veri.plaka);
  }
  const etkilenen = await db.araclar.update(id, guncelAlanlar);
  if (etkilenen === 0) {
    throw new Error(METINLER.garajim.aracBulunamadiBaslik);
  }
}

/**
 * Bir araca bağlı yakıt, masraf, hatırlatma ve belge kayıtlarının sayılarını getirir.
 * Ne yapar: Onay penceresi ve araç detay özeti için alt tablolardaki kayıt adetlerini sayar.
 * Neye bağlı: db.yakit_kayitlari, db.masraflar, db.hatirlatmalar ve db.belgeler tablolarına.
 * Nasıl çalışır: Dört alt tabloyu paralel olarak `arac_id` indeksiyle sayar ve tek nesnede döndürür.
 */
export async function aracBagliKayitSayilariniGetir(
  aracId: number,
): Promise<AracBagliSayilar> {
  const [yakitSayisi, masrafSayisi, hatirlatmaSayisi, belgeSayisi] =
    await Promise.all([
      db.yakit_kayitlari.where('arac_id').equals(aracId).count(),
      db.masraflar.where('arac_id').equals(aracId).count(),
      db.hatirlatmalar.where('arac_id').equals(aracId).count(),
      db.belgeler.where('arac_id').equals(aracId).count(),
    ]);

  return {
    yakitSayisi,
    masrafSayisi,
    hatirlatmaSayisi,
    belgeSayisi,
  };
}

/**
 * Aracı ve araca bağlı tüm alt tablo kayıtlarını atomik işlemle kalıcı olarak siler.
 * Ne yapar: Aracı silerken yakıt, masraf, hatırlatma ve belge kayıtlarını da temizler.
 * Neye bağlı: db üzerindeki 5 tabloya ve Dexie transaction mekanizmasına.
 * Nasıl çalışır: Tek bir `rw` işlem bloğunda 4 alt tabloda `arac_id` eşleşenleri, sonra aracı siler.
 */
export async function aracSil(id: number): Promise<void> {
  await db.transaction(
    'rw',
    [
      db.araclar,
      db.yakit_kayitlari,
      db.masraflar,
      db.hatirlatmalar,
      db.belgeler,
      db.ekspertiz,
      db.ekspertiz_raporlari,
    ],
    async () => {
      await db.yakit_kayitlari.where('arac_id').equals(id).delete();
      await db.masraflar.where('arac_id').equals(id).delete();
      await db.hatirlatmalar.where('arac_id').equals(id).delete();
      await db.belgeler.where('arac_id').equals(id).delete();
      await db.ekspertiz.where('arac_id').equals(id).delete();
      await db.ekspertiz_raporlari.where('arac_id').equals(id).delete();
      await db.araclar.delete(id);
    },
  );
}

/**
 * Tüm araç listesini reaktif olarak izleyen veri katmanı hook'u.
 * Ne yapar: Bileşenlerin Dexie'ye doğrudan erişmeden canlı araç listesini, yükleme ve hata durumunu almasını sağlar.
 * Neye bağlı: useLiveQuery ve tumAraclariGetir fonksiyonuna.
 * Nasıl çalışır: Veritabanı değiştikçe listeyi otomatik günceller; hata olursa kullanıcı dostu mesaj döndürür.
 */
export function useAracListesi(yenilemeAnahtari: number = 0): VeriSorguDurumu<Arac[]> {
  const [hata, setHata] = useState<string | null>(null);

  useEffect(() => {
    setHata(null);
  }, [yenilemeAnahtari]);

  const sonuc = useLiveQuery(async () => {
    try {
      const kayitlar = await tumAraclariGetir();
      setHata(null);
      return kayitlar;
    } catch (yakalananHata) {
      const mesaj =
        yakalananHata instanceof Error
          ? yakalananHata.message
          : METINLER.genel.beklenmeyenHata;
      setHata(mesaj);
      return [];
    }
  }, [yenilemeAnahtari]);

  return {
    veri: sonuc ?? [],
    yukleniyor: sonuc === undefined && hata === null,
    hata,
  };
}

/**
 * Tek bir aracın detay bilgisini reaktif olarak izleyen veri katmanı hook'u.
 * Ne yapar: Verilen araç kimliği için güncel Arac kaydını, yükleme ve hata durumunu döndürür.
 * Neye bağlı: useLiveQuery ve aracGetir fonksiyonuna.
 * Nasıl çalışır: Geçersiz kimlikte sorgu yapmaz; geçerli kimlikte kayıt değişimlerini canlı izler.
 */
export function useAracDetay(
  aracId: number | null,
  yenilemeAnahtari: number = 0,
): VeriSorguDurumu<Arac | null> {
  const [hata, setHata] = useState<string | null>(null);

  useEffect(() => {
    setHata(null);
  }, [aracId, yenilemeAnahtari]);

  const sonuc = useLiveQuery(async () => {
    if (aracId === null || !Number.isInteger(aracId) || aracId <= 0) {
      return null;
    }
    try {
      const kayit = await aracGetir(aracId);
      setHata(null);
      return kayit ?? null;
    } catch (yakalananHata) {
      const mesaj =
        yakalananHata instanceof Error
          ? yakalananHata.message
          : METINLER.genel.beklenmeyenHata;
      setHata(mesaj);
      return null;
    }
  }, [aracId, yenilemeAnahtari]);

  return {
    veri: sonuc ?? null,
    yukleniyor: sonuc === undefined && hata === null,
    hata,
  };
}

/**
 * Bir araca bağlı alt tablo kayıt sayılarını reaktif olarak izleyen hook.
 * Ne yapar: Araç detayında yakıt, masraf, hatırlatma ve belge adetlerini canlı gösterir.
 * Neye bağlı: useLiveQuery ve aracBagliKayitSayilariniGetir fonksiyonuna.
 * Nasıl çalışır: Alt tablolarda değişiklik oldukça sayıları otomatik yeniler.
 */
export function useAracBagliSayilar(
  aracId: number | null,
): VeriSorguDurumu<AracBagliSayilar> {
  const [hata, setHata] = useState<string | null>(null);

  const sonuc = useLiveQuery(async () => {
    if (aracId === null || !Number.isInteger(aracId) || aracId <= 0) {
      return BOS_BAGLI_SAYILAR;
    }
    try {
      const sayilar = await aracBagliKayitSayilariniGetir(aracId);
      setHata(null);
      return sayilar;
    } catch (yakalananHata) {
      const mesaj =
        yakalananHata instanceof Error
          ? yakalananHata.message
          : METINLER.genel.beklenmeyenHata;
      setHata(mesaj);
      return BOS_BAGLI_SAYILAR;
    }
  }, [aracId]);

  return {
    veri: sonuc ?? BOS_BAGLI_SAYILAR,
    yukleniyor: sonuc === undefined && hata === null,
    hata,
  };
}
