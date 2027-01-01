import { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { METINLER } from '@/core/metinler';
import { BELGE_SINIRLARI } from '@/core/sabitler';
import type { Belge, VeriSorguDurumu, YeniBelgeVerisi, EkspertizDurumu, EkspertizKaydi, EkspertizParcaKodu } from '@/core/tipler';
import { db } from '@/data/db';

/**
 * Belge dosyasının izin verilen boyut ve dosya tipine uygunluğunu doğrular.
 * Ne yapar: 10 MB sınırı ile PDF/fotoğraf MIME türlerini kontrol eder.
 * Neye bağlı: BELGE_SINIRLARI ve METINLER.belgeler sabitlerine.
 * Nasıl çalışır: Geçersiz durumda kullanıcı dostu Türkçe hata fırlatır.
 */
export function belgeDosyasiniDogrula(dosya: Blob): void {
  if (dosya.size <= 0) {
    throw new Error('Seçilen dosya boş olduğu için kaydedilemedi.');
  }
  if (dosya.size > BELGE_SINIRLARI.maxBoyutBayt) {
    throw new Error(METINLER.belgeler.boyutAsildiHata);
  }
  const mime = dosya.type.toLowerCase();
  if (mime && !BELGE_SINIRLARI.izinliMimeTipleri.includes(mime)) {
    throw new Error(METINLER.belgeler.gecersizTurHata);
  }
}

/**
 * Bir hatanın tarayıcı depolama kotası aşımı (QuotaExceededError) olup olmadığını saptar.
 * Ne yapar: IndexedDB yazım hatalarından depolama doluluğunu ayırt eder.
 * Neye bağlı: Standart DOMException ve Dexie hata adına.
 * Nasıl çalışır: Hata adı veya iç hata (inner) özelliklerini kontrol eder.
 */
function depolamaDoluHatasiMi(hata: unknown): boolean {
  if (!hata || typeof hata !== 'object') {
    return false;
  }
  const kayit = hata as { name?: string; inner?: { name?: string } };
  return (
    kayit.name === 'QuotaExceededError' ||
    kayit.inner?.name === 'QuotaExceededError'
  );
}

/**
 * Belirli bir araca ait belgeleri yeniden eskiye sıralı olarak getirir.
 * Ne yapar: `belgeler` tablosunu `arac_id` ile filtreler.
 * Neye bağlı: db.belgeler tablosuna.
 * Nasıl çalışır: Eklenme tarihi ve kimliğe göre azalan sırada belge listesi döndürür.
 */
export async function aracinBelgeleriniGetir(aracId: number): Promise<Belge[]> {
  const kayitlar = await db.belgeler
    .where('arac_id')
    .equals(aracId)
    .toArray();
  return kayitlar.sort(
    (a, b) =>
      b.eklenme_tarihi.localeCompare(a.eklenme_tarihi) || b.id - a.id,
  );
}

/**
 * Araca yeni bir PDF veya fotoğraf belgesini IndexedDB'ye Blob olarak kaydeder.
 * Ne yapar: Boyut/tip doğrulaması yapar ve depolama doluysa anlaşılır Türkçe hata verir.
 * Neye bağlı: belgeDosyasiniDogrula ve db.belgeler tablosuna.
 * Nasıl çalışır: Belge adını kırparak kaydeder; `QuotaExceededError` durumunda özel Türkçe hata fırlatır.
 */
export async function belgeKaydet(veri: YeniBelgeVerisi): Promise<number> {
  belgeDosyasiniDogrula(veri.dosya);
  try {
    return await db.belgeler.add({
      ...veri,
      ad: veri.ad.trim(),
    });
  } catch (hata) {
    if (depolamaDoluHatasiMi(hata)) {
      throw new Error(METINLER.belgeler.depolamaDoluHata);
    }
    throw hata;
  }
}

/**
 * Verilen kimlikteki belgeyi kalıcı olarak siler.
 * Ne yapar: `belgeler` tablosundan belge kaydını ve Blob içeriğini kaldırır.
 * Neye bağlı: db.belgeler tablosuna.
 * Nasıl çalışır: Dexie `delete` ile satırı siler.
 */
export async function belgeSil(id: number): Promise<void> {
  await db.belgeler.delete(id);
}

/**
 * Belirli bir araca ait belgeleri reaktif olarak izleyen veri katmanı hook'u.
 * Ne yapar: Bileşenlerin Dexie'ye doğrudan erişmeden belgeleri canlı listelemesini sağlar.
 * Neye bağlı: useLiveQuery ve aracinBelgeleriniGetir fonksiyonuna.
 * Nasıl çalışır: Yükleme ve hata durumlarını standart VeriSorguDurumu sözleşmesiyle döndürür.
 */
export function useBelgeler(
  aracId: number | null,
  yenilemeAnahtari: number = 0,
): VeriSorguDurumu<Belge[]> {
  const [hata, setHata] = useState<string | null>(null);

  useEffect(() => {
    setHata(null);
  }, [aracId, yenilemeAnahtari]);

  const sonuc = useLiveQuery(async () => {
    if (aracId === null || !Number.isInteger(aracId) || aracId <= 0) {
      return [];
    }
    try {
      const kayitlar = await aracinBelgeleriniGetir(aracId);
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

/**
 * Belirli bir araca ait tüm ekspertiz parça kayıtlarını getirir.
 * Ne yapar: `ekspertiz` tablosunu `arac_id` ile filtreler.
 * Neye bağlı: db.ekspertiz tablosuna (Dexie sürüm 2).
 * Nasıl çalışır: Eşleşen ekspertiz kayıtlarını dizi olarak döndürür.
 */
export async function aracinEkspertiziniGetir(
  aracId: number,
): Promise<EkspertizKaydi[]> {
  return db.ekspertiz.where('arac_id').equals(aracId).toArray();
}

/**
 * Bir aracın belirli bir parçası için ekspertiz durumunu atomik olarak kaydeder veya günceller.
 * Ne yapar: Aynı araç ve parça için tek kayıt tutar (orijinal, boyalı veya değişen).
 * Neye bağlı: db.ekspertiz tablosuna.
 * Nasıl çalışır: Transaction içinde mevcut parça kaydını arar; varsa günceller, yoksa yeni kayıt ekler.
 */
export async function ekspertizParcaDurumuKaydet(
  aracId: number,
  parca: EkspertizParcaKodu,
  durum: EkspertizDurumu,
): Promise<number> {
  return db.transaction('rw', db.ekspertiz, async () => {
    const mevcutlar = await db.ekspertiz
      .where('arac_id')
      .equals(aracId)
      .toArray();
    const mevcut = mevcutlar.find((k) => k.parca === parca);
    if (mevcut) {
      await db.ekspertiz.update(mevcut.id, { durum });
      return mevcut.id;
    }
    return db.ekspertiz.add({ arac_id: aracId, parca, durum });
  });
}

/**
 * Bir aracın ekspertiz kayıtlarını reaktif olarak izleyen veri katmanı hook'u.
 * Ne yapar: SVG ekspertiz şemasının veritabanındaki değişiklikleri anında göstermesini sağlar.
 * Neye bağlı: useLiveQuery ve aracinEkspertiziniGetir fonksiyonuna.
 * Nasıl çalışır: Geçerli araç kimliği için canlı sorgu çalıştırır, yükleme ve hata durumunu döndürür.
 */
export function useEkspertiz(
  aracId: number | null,
  yenilemeAnahtari: number = 0,
): VeriSorguDurumu<EkspertizKaydi[]> {
  const [hata, setHata] = useState<string | null>(null);

  useEffect(() => {
    setHata(null);
  }, [aracId, yenilemeAnahtari]);

  const sonuc = useLiveQuery(async () => {
    if (aracId === null || !Number.isInteger(aracId) || aracId <= 0) {
      return [];
    }
    try {
      const kayitlar = await aracinEkspertiziniGetir(aracId);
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
