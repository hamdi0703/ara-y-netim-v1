import { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { METINLER } from '@/core/metinler';
import type { Belge, Hatirlatma, Masraf, VeriSorguDurumu, YakitKaydi, YeniBelgeVerisi, YeniHatirlatmaVerisi, YeniMasrafVerisi, YeniYakitKaydiVerisi } from '@/core/tipler';
import { db } from '@/data/db';

/**
 * Alt tablolar (yakıt, masraf, hatırlatma, belge) için veri erişim fonksiyonları ve reaktif hook'lar.
 * Ne yapar: Bileşenlerin Dexie'ye doğrudan erişmeden tüm CRUD, atomik km güncelleme ve canlı sorgu işlemlerini yürütmesini sağlar.
 * Neye bağlı: src/data/db.ts, dexie-react-hooks ve src/core/tipler.ts tanımlarına.
 * Nasıl çalışır: Yakıt ve masraf yazımlarında girilen km araç km'sinden büyükse aynı transaction içinde `araclar.guncel_km` alanını günceller.
 */

/**
 * Transaction içinde aracın güncel kilometresini yalnızca daha büyük bir değer girildiyse yükseltir.
 * Ne yapar: Girilen km > arac.guncel_km ise araç kaydını günceller.
 * Neye bağlı: db.araclar tablosuna (aktif bir Dexie rw transaction içinde çağrılır).
 * Nasıl çalışır: Mevcut aracı okur, km daha büyükse `update` ile yazar; küçük veya eşitse dokunmaz.
 */
async function aracKmGerekirseYukselt(
  aracId: number,
  girilenKm: number,
): Promise<void> {
  const arac = await db.araclar.get(aracId);
  if (arac && girilenKm > arac.guncel_km) {
    await db.araclar.update(aracId, { guncel_km: girilenKm });
  }
}

/* =========================== YAKIT KAYITLARI =========================== */

/**
 * Tüm yakıt kayıtlarını yeniden eskiye sıralı olarak getirir.
 * Ne yapar: `yakit_kayitlari` tablosundaki tüm kayıtları okur.
 * Neye bağlı: db.yakit_kayitlari tablosuna.
 * Nasıl çalışır: Tarihe ve kimliğe göre azalan sıralı dizi döndürür.
 */
export async function tumYakitKayitlariniGetir(): Promise<YakitKaydi[]> {
  const kayitlar = await db.yakit_kayitlari.toArray();
  return kayitlar.sort(
    (a, b) => b.tarih.localeCompare(a.tarih) || b.id - a.id,
  );
}

/**
 * Belirli bir araca ait yakıt kayıtlarını yeniden eskiye sıralı olarak getirir.
 * Ne yapar: `yakit_kayitlari` tablosunu `arac_id` ile filtreler.
 * Neye bağlı: db.yakit_kayitlari tablosuna.
 * Nasıl çalışır: Eşleşen yakıt kayıtlarını tarihe göre yeniden eskiye döndürür.
 */
export async function aracinYakitKayitlariniGetir(
  aracId: number,
): Promise<YakitKaydi[]> {
  const kayitlar = await db.yakit_kayitlari
    .where('arac_id')
    .equals(aracId)
    .toArray();
  return kayitlar.sort(
    (a, b) => b.tarih.localeCompare(a.tarih) || b.id - a.id,
  );
}

/**
 * Yeni bir yakıt kaydı ekler ve gerekirse aracın güncel kilometresini yükseltir.
 * Ne yapar: Yakıt kaydını yazar; girilen km araç güncel km'sinden büyükse aracı da günceller.
 * Neye bağlı: db.yakit_kayitlari ve db.araclar tablolarına.
 * Nasıl çalışır: Tek bir Dexie `rw` transaction içinde ekleme ve km güncellemesini atomik yapar.
 */
export async function yakitKaydiEkle(
  veri: YeniYakitKaydiVerisi,
): Promise<number> {
  return db.transaction('rw', [db.yakit_kayitlari, db.araclar], async () => {
    const yeniId = await db.yakit_kayitlari.add(veri);
    await aracKmGerekirseYukselt(veri.arac_id, veri.km);
    return yeniId;
  });
}

/**
 * Mevcut bir yakıt kaydını günceller ve gerekirse aracın güncel kilometresini yükseltir.
 * Ne yapar: Verilen kimlikteki yakıt kaydını günceller; km büyükse aracın kilometresini eşitler.
 * Neye bağlı: db.yakit_kayitlari ve db.araclar tablolarına.
 * Nasıl çalışır: Atomik `rw` transaction içinde kaydı günceller, kayıt yoksa hata fırlatır.
 */
export async function yakitKaydiGuncelle(
  id: number,
  veri: Partial<YeniYakitKaydiVerisi>,
): Promise<void> {
  await db.transaction('rw', [db.yakit_kayitlari, db.araclar], async () => {
    const mevcut = await db.yakit_kayitlari.get(id);
    if (!mevcut) {
      throw new Error('Güncellenecek yakıt kaydı bulunamadı.');
    }
    await db.yakit_kayitlari.update(id, veri);
    const hedefAracId = veri.arac_id ?? mevcut.arac_id;
    const hedefKm = veri.km ?? mevcut.km;
    await aracKmGerekirseYukselt(hedefAracId, hedefKm);
  });
}

/**
 * Verilen kimlikteki yakıt kaydını kalıcı olarak siler.
 * Ne yapar: `yakit_kayitlari` tablosundan ilgili satırı kaldırır.
 * Neye bağlı: db.yakit_kayitlari tablosuna.
 * Nasıl çalışır: Dexie `delete` çağrısıyla kaydı siler.
 */
export async function yakitKaydiSil(id: number): Promise<void> {
  await db.yakit_kayitlari.delete(id);
}

/**
 * Yakıt kayıtlarını reaktif olarak izleyen veri katmanı hook'u.
 * Ne yapar: Tüm araçların veya tek bir aracın yakıt kayıtlarını yükleme ve hata durumuyla sunar.
 * Neye bağlı: useLiveQuery, tumYakitKayitlariniGetir ve aracinYakitKayitlariniGetir fonksiyonlarına.
 * Nasıl çalışır: `aracId` verilirse o araca göre, verilmezse tüm kayıtları canlı dinler.
 */
export function useYakitKayitlari(
  aracId?: number | null,
  yenilemeAnahtari: number = 0,
): VeriSorguDurumu<YakitKaydi[]> {
  const [hata, setHata] = useState<string | null>(null);

  useEffect(() => {
    setHata(null);
  }, [aracId, yenilemeAnahtari]);

  const sonuc = useLiveQuery(async () => {
    try {
      const kayitlar =
        typeof aracId === 'number' && aracId > 0
          ? await aracinYakitKayitlariniGetir(aracId)
          : await tumYakitKayitlariniGetir();
      setHata(null);
      return kayitlar;
    } catch (yakalananHata) {
      setHata(
        yakalananHata instanceof Error
          ? yakalananHata.message
          : METINLER.genel.beklenmeyenHata,
      );
      return [];
    }
  }, [aracId, yenilemeAnahtari]);

  return {
    veri: sonuc ?? [],
    yukleniyor: sonuc === undefined && hata === null,
    hata,
  };
}

/* =========================== MASRAFLAR =========================== */

/**
 * Tüm masraf kayıtlarını yeniden eskiye sıralı olarak getirir.
 * Ne yapar: `masraflar` tablosundaki tüm kayıtları okur.
 * Neye bağlı: db.masraflar tablosuna.
 * Nasıl çalışır: Tarihe ve kimliğe göre azalan sıralı dizi döndürür.
 */
export async function tumMasraflariGetir(): Promise<Masraf[]> {
  const kayitlar = await db.masraflar.toArray();
  return kayitlar.sort(
    (a, b) => b.tarih.localeCompare(a.tarih) || b.id - a.id,
  );
}

/**
 * Belirli bir araca ait masraf kayıtlarını yeniden eskiye sıralı olarak getirir.
 * Ne yapar: `masraflar` tablosunu `arac_id` ile filtreler.
 * Neye bağlı: db.masraflar tablosuna.
 * Nasıl çalışır: Eşleşen masraf kayıtlarını tarihe göre yeniden eskiye döndürür.
 */
export async function aracinMasraflariniGetir(
  aracId: number,
): Promise<Masraf[]> {
  const kayitlar = await db.masraflar
    .where('arac_id')
    .equals(aracId)
    .toArray();
  return kayitlar.sort(
    (a, b) => b.tarih.localeCompare(a.tarih) || b.id - a.id,
  );
}

/**
 * Yeni bir masraf kaydı ekler ve gerekirse aracın güncel kilometresini yükseltir.
 * Ne yapar: Masraf kaydını temizleyip yazar; girilen km büyükse aracın kilometresini günceller.
 * Neye bağlı: db.masraflar ve db.araclar tablolarına.
 * Nasıl çalışır: Tek bir Dexie `rw` transaction içinde ekleme ve km güncellemesini atomik yapar.
 */
export async function masrafEkle(veri: YeniMasrafVerisi): Promise<number> {
  const temizVeri: YeniMasrafVerisi = {
    ...veri,
    not: veri.not.trim(),
  };
  return db.transaction('rw', [db.masraflar, db.araclar], async () => {
    const yeniId = await db.masraflar.add(temizVeri);
    await aracKmGerekirseYukselt(temizVeri.arac_id, temizVeri.km);
    return yeniId;
  });
}

/**
 * Mevcut bir masraf kaydını günceller ve gerekirse aracın güncel kilometresini yükseltir.
 * Ne yapar: Verilen kimlikteki masrafı günceller; km büyükse aracın kilometresini eşitler.
 * Neye bağlı: db.masraflar ve db.araclar tablolarına.
 * Nasıl çalışır: Atomik `rw` transaction içinde kaydı günceller; kayıt yoksa hata fırlatır.
 */
export async function masrafGuncelle(
  id: number,
  veri: Partial<YeniMasrafVerisi>,
): Promise<void> {
  const temizVeri: Partial<YeniMasrafVerisi> = { ...veri };
  if (typeof veri.not === 'string') {
    temizVeri.not = veri.not.trim();
  }
  await db.transaction('rw', [db.masraflar, db.araclar], async () => {
    const mevcut = await db.masraflar.get(id);
    if (!mevcut) {
      throw new Error('Güncellenecek masraf kaydı bulunamadı.');
    }
    await db.masraflar.update(id, temizVeri);
    const hedefAracId = temizVeri.arac_id ?? mevcut.arac_id;
    const hedefKm = temizVeri.km ?? mevcut.km;
    await aracKmGerekirseYukselt(hedefAracId, hedefKm);
  });
}

/**
 * Verilen kimlikteki masraf kaydını kalıcı olarak siler.
 * Ne yapar: `masraflar` tablosundan ilgili kaydı kaldırır.
 * Neye bağlı: db.masraflar tablosuna.
 * Nasıl çalışır: Dexie `delete` çağrısıyla kaydı siler.
 */
export async function masrafSil(id: number): Promise<void> {
  await db.masraflar.delete(id);
}

/**
 * Masraf kayıtlarını reaktif olarak izleyen veri katmanı hook'u.
 * Ne yapar: Tüm araçların veya tek bir aracın masraf kayıtlarını yükleme ve hata durumuyla sunar.
 * Neye bağlı: useLiveQuery, tumMasraflariGetir ve aracinMasraflariniGetir fonksiyonlarına.
 * Nasıl çalışır: Veritabanı değişikliklerini otomatik yansıtır.
 */
export function useMasraflar(
  aracId?: number | null,
  yenilemeAnahtari: number = 0,
): VeriSorguDurumu<Masraf[]> {
  const [hata, setHata] = useState<string | null>(null);

  useEffect(() => {
    setHata(null);
  }, [aracId, yenilemeAnahtari]);

  const sonuc = useLiveQuery(async () => {
    try {
      const kayitlar =
        typeof aracId === 'number' && aracId > 0
          ? await aracinMasraflariniGetir(aracId)
          : await tumMasraflariGetir();
      setHata(null);
      return kayitlar;
    } catch (yakalananHata) {
      setHata(
        yakalananHata instanceof Error
          ? yakalananHata.message
          : METINLER.genel.beklenmeyenHata,
      );
      return [];
    }
  }, [aracId, yenilemeAnahtari]);

  return {
    veri: sonuc ?? [],
    yukleniyor: sonuc === undefined && hata === null,
    hata,
  };
}

/* =========================== HATIRLATMALAR =========================== */

/**
 * Tüm hatırlatmaları getirir.
 * Ne yapar: `hatirlatmalar` tablosundaki tüm kayıtları okur.
 * Neye bağlı: db.hatirlatmalar tablosuna.
 * Nasıl çalışır: Tüm hatırlatma kayıtlarını dizi olarak döndürür.
 */
export async function tumHatirlatmalariGetir(): Promise<Hatirlatma[]> {
  return db.hatirlatmalar.toArray();
}

/**
 * Belirli bir araca ait hatırlatmaları getirir.
 * Ne yapar: `hatirlatmalar` tablosunu `arac_id` ile filtreler.
 * Neye bağlı: db.hatirlatmalar tablosuna.
 * Nasıl çalışır: Eşleşen hatırlatma kayıtlarını dizi olarak döndürür.
 */
export async function aracinHatirlatmalariniGetir(
  aracId: number,
): Promise<Hatirlatma[]> {
  return db.hatirlatmalar.where('arac_id').equals(aracId).toArray();
}

/**
 * Yeni bir hatırlatma kaydı ekler.
 * Ne yapar: Hatırlatmayı temizleyerek `hatirlatmalar` tablosuna yazar ve kimliğini döndürür.
 * Neye bağlı: db.hatirlatmalar tablosuna.
 * Nasıl çalışır: İsteğe bağlı açıklamayı kırparak IndexedDB'ye kaydeder.
 */
export async function hatirlatmaEkle(
  veri: YeniHatirlatmaVerisi,
): Promise<number> {
  const temizAciklama = veri.aciklama?.trim();
  const kayit: YeniHatirlatmaVerisi = {
    arac_id: veri.arac_id,
    tur: veri.tur,
    hedef_tarih: veri.hedef_tarih.trim(),
    hedef_km: veri.hedef_km,
    tamamlandi: veri.tamamlandi,
    ...(temizAciklama ? { aciklama: temizAciklama } : {}),
  };
  return db.hatirlatmalar.add(kayit);
}

/**
 * Mevcut bir hatırlatmayı günceller.
 * Ne yapar: Verilen kimlikteki hatırlatmanın alanlarını günceller.
 * Neye bağlı: db.hatirlatmalar tablosuna.
 * Nasıl çalışır: Kayıt bulunamazsa hata fırlatır, bulunursa yeni değerleri yazar.
 */
export async function hatirlatmaGuncelle(
  id: number,
  veri: Partial<YeniHatirlatmaVerisi>,
): Promise<void> {
  const guncel: Partial<YeniHatirlatmaVerisi> = { ...veri };
  if (typeof veri.hedef_tarih === 'string') {
    guncel.hedef_tarih = veri.hedef_tarih.trim();
  }
  if (typeof veri.aciklama === 'string') {
    guncel.aciklama = veri.aciklama.trim();
  }
  const etkilenen = await db.hatirlatmalar.update(id, guncel);
  if (etkilenen === 0) {
    throw new Error('Güncellenecek hatırlatma bulunamadı.');
  }
}

/**
 * Bir hatırlatmanın tamamlanma durumunu değiştirir.
 * Ne yapar: Hatırlatmayı tamamlandı olarak işaretler veya tekrar aktif hale getirir.
 * Neye bağlı: db.hatirlatmalar tablosuna.
 * Nasıl çalışır: Yalnızca `tamamlandi` alanını günceller.
 */
export async function hatirlatmaTamamlandiDegistir(
  id: number,
  tamamlandi: boolean,
): Promise<void> {
  const etkilenen = await db.hatirlatmalar.update(id, { tamamlandi });
  if (etkilenen === 0) {
    throw new Error('Hatırlatma bulunamadı.');
  }
}

/**
 * Verilen kimlikteki hatırlatmayı kalıcı olarak siler.
 * Ne yapar: `hatirlatmalar` tablosundan ilgili kaydı kaldırır.
 * Neye bağlı: db.hatirlatmalar tablosuna.
 * Nasıl çalışır: Dexie `delete` çağrısıyla kaydı siler.
 */
export async function hatirlatmaSil(id: number): Promise<void> {
  await db.hatirlatmalar.delete(id);
}

/**
 * Hatırlatmaları reaktif olarak izleyen veri katmanı hook'u.
 * Ne yapar: Tüm araçların veya tek bir aracın hatırlatmalarını canlı olarak döndürür.
 * Neye bağlı: useLiveQuery, tumHatirlatmalariGetir ve aracinHatirlatmalariniGetir fonksiyonlarına.
 * Nasıl çalışır: Hatırlatma eklendiğinde, tamamlandığında veya silindiğinde arayüzü anında günceller.
 */
export function useHatirlatmalar(
  aracId?: number | null,
  yenilemeAnahtari: number = 0,
): VeriSorguDurumu<Hatirlatma[]> {
  const [hata, setHata] = useState<string | null>(null);

  useEffect(() => {
    setHata(null);
  }, [aracId, yenilemeAnahtari]);

  const sonuc = useLiveQuery(async () => {
    try {
      const kayitlar =
        typeof aracId === 'number' && aracId > 0
          ? await aracinHatirlatmalariniGetir(aracId)
          : await tumHatirlatmalariGetir();
      setHata(null);
      return kayitlar;
    } catch (yakalananHata) {
      setHata(
        yakalananHata instanceof Error
          ? yakalananHata.message
          : METINLER.genel.beklenmeyenHata,
      );
      return [];
    }
  }, [aracId, yenilemeAnahtari]);

  return {
    veri: sonuc ?? [],
    yukleniyor: sonuc === undefined && hata === null,
    hata,
  };
}

/* =========================== BELGELER (3. Aşama Hazırlığı) =========================== */

/**
 * Belirli bir araca ait belgeleri getirir.
 * Ne yapar: `belgeler` tablosunu `arac_id` ile filtreler.
 * Neye bağlı: db.belgeler tablosuna.
 * Nasıl çalışır: Eşleşen belge kayıtlarını Blob içeriğiyle birlikte döndürür.
 */
export async function aracinBelgeleriniGetir(aracId: number): Promise<Belge[]> {
  return db.belgeler.where('arac_id').equals(aracId).toArray();
}

/**
 * Yeni bir belge kaydı ekler.
 * Ne yapar: `belgeler` tablosuna Blob içeren belge kaydı yazar ve id döndürür.
 * Neye bağlı: db.belgeler tablosuna.
 * Nasıl çalışır: Verilen belge kaydını IndexedDB'ye kaydeder.
 */
export async function belgeEkle(veri: YeniBelgeVerisi): Promise<number> {
  return db.belgeler.add(veri);
}
