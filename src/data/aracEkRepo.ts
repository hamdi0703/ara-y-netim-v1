import { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { METINLER } from '@/core/metinler';
import { BELGE_SINIRLARI } from '@/core/sabitler';
import type { Belge, VeriSorguDurumu, YeniBelgeVerisi, EkspertizDurumu, EkspertizKaydi, EkspertizKontrolDurumu, EkspertizParcaKodu, EkspertizRaporu, YeniEkspertizRaporuVerisi } from '@/core/tipler';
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
 * Tüm araçların ekspertiz parça kayıtlarını toplu olarak getirir.
 * Ne yapar: Garajım sayfasında araç başına N+1 sorgu yapmadan mini ekspertiz özeti üretilmesini sağlar.
 * Neye bağlı: db.ekspertiz tablosuna.
 * Nasıl çalışır: Tablodaki tüm kayıtları tek seferde dizi olarak döndürür.
 */
export async function tumEkspertizKayitlariniGetir(): Promise<EkspertizKaydi[]> {
  return db.ekspertiz.toArray();
}

/**
 * Belirli bir araca ait tüm ekspertiz parça kayıtlarını getirir.
 * Ne yapar: `ekspertiz` tablosunu `arac_id` ile filtreler.
 * Neye bağlı: db.ekspertiz tablosuna (Dexie sürüm 2+).
 * Nasıl çalışır: Eşleşen ekspertiz kayıtlarını dizi olarak döndürür.
 */
export async function aracinEkspertiziniGetir(
  aracId: number,
): Promise<EkspertizKaydi[]> {
  return db.ekspertiz.where('arac_id').equals(aracId).toArray();
}

export interface EkspertizParcaEkDetay {
  mikron?: number | null;
  not?: string;
}

/**
 * Bir aracın belirli bir parçası için ekspertiz durumunu, boya kalınlığını (mikron) ve notunu atomik olarak kaydeder veya günceller.
 * Ne yapar: Aynı araç ve parça için tek kayıt tutar (5 durum + isteğe bağlı mikron ve not).
 * Neye bağlı: db.ekspertiz tablosuna.
 * Nasıl çalışır: Transaction içinde mevcut parça kaydını arar; varsa günceller, yoksa yeni kayıt ekler.
 */
export async function ekspertizParcaDurumuKaydet(
  aracId: number,
  parca: EkspertizParcaKodu,
  durum: EkspertizDurumu,
  detay?: EkspertizParcaEkDetay,
): Promise<number> {
  return db.transaction('rw', db.ekspertiz, async () => {
    const mevcutlar = await db.ekspertiz
      .where('arac_id')
      .equals(aracId)
      .toArray();
    const mevcut = mevcutlar.find((k) => k.parca === parca);
    const guncelNot =
      detay?.not !== undefined ? detay.not.trim() : mevcut?.not;
    const guncelMikron =
      detay?.mikron !== undefined ? detay.mikron : (mevcut?.mikron ?? null);

    if (mevcut) {
      await db.ekspertiz.update(mevcut.id, {
        durum,
        mikron: guncelMikron,
        not: guncelNot ?? '',
      });
      return mevcut.id;
    }
    return db.ekspertiz.add({
      arac_id: aracId,
      parca,
      durum,
      mikron: guncelMikron,
      not: guncelNot ?? '',
    });
  });
}

/**
 * Tüm araçların ekspertiz kayıtlarını reaktif olarak izleyen veri katmanı hook'u.
 * Ne yapar: Garaj kartlarındaki mini ekspertiz sağlık rozetlerini canlı günceller.
 * Neye bağlı: useLiveQuery ve tumEkspertizKayitlariniGetir fonksiyonuna.
 * Nasıl çalışır: Tablodaki herhangi bir değişimde güncel diziyi döndürür.
 */
export function useTumEkspertizler(
  yenilemeAnahtari: number = 0,
): VeriSorguDurumu<EkspertizKaydi[]> {
  const [hata, setHata] = useState<string | null>(null);

  useEffect(() => {
    setHata(null);
  }, [yenilemeAnahtari]);

  const sonuc = useLiveQuery(async () => {
    try {
      const kayitlar = await tumEkspertizKayitlariniGetir();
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
  }, [yenilemeAnahtari]);

  return {
    veri: sonuc ?? [],
    yukleniyor: sonuc === undefined && hata === null,
    hata,
  };
}

/**
 * Belirli bir araca ait genel ekspertiz raporunu (üst bilgiler ve kaporta dışı kontroller) getirir.
 * Ne yapar: `ekspertiz_raporlari` tablosundan `arac_id` eşleşen raporu okur.
 * Neye bağlı: db.ekspertiz_raporlari tablosuna (Dexie sürüm 3).
 * Nasıl çalışır: Kayıt varsa EkspertizRaporu, yoksa null döndürür.
 */
export async function aracinEkspertizRaporunuGetir(
  aracId: number,
): Promise<EkspertizRaporu | null> {
  const kayit = await db.ekspertiz_raporlari
    .where('arac_id')
    .equals(aracId)
    .first();
  return kayit ?? null;
}

/**
 * Bir aracın genel ekspertiz rapor üst bilgilerini (tarih, firma, km, Tramer, genel not) kaydeder veya günceller.
 * Ne yapar: Araç başına tek rapor kaydını atomik olarak oluşturur ya da üst bilgi alanlarını günceller.
 * Neye bağlı: db.ekspertiz_raporlari tablosuna.
 * Nasıl çalışır: Mevcut rapor varsa kontrol kalemlerini koruyarak üst bilgileri günceller, yoksa yeni kayıt ekler.
 */
export async function ekspertizRaporUstBilgiKaydet(
  aracId: number,
  ustBilgi: Pick<
    YeniEkspertizRaporuVerisi,
    'tarih' | 'firma' | 'km' | 'tramer_tutari' | 'genel_not'
  >,
): Promise<number> {
  return db.transaction('rw', db.ekspertiz_raporlari, async () => {
    const mevcut = await db.ekspertiz_raporlari
      .where('arac_id')
      .equals(aracId)
      .first();
    const temiz = {
      tarih: ustBilgi.tarih.trim(),
      firma: ustBilgi.firma.trim(),
      km: ustBilgi.km,
      tramer_tutari: ustBilgi.tramer_tutari,
      genel_not: ustBilgi.genel_not.trim(),
    };
    if (mevcut) {
      await db.ekspertiz_raporlari.update(mevcut.id, temiz);
      return mevcut.id;
    }
    return db.ekspertiz_raporlari.add({
      arac_id: aracId,
      ...temiz,
      kontroller: {},
    });
  });
}

/**
 * Bir aracın kaporta dışı kontrol kalemlerinden tek birini (motor, şasi/podye, alt takım/elektronik) kaydeder.
 * Ne yapar: Seçili kalemin durumunu ve notunu raporun `kontroller` haritasına atomik olarak işler.
 * Neye bağlı: db.ekspertiz_raporlari tablosuna.
 * Nasıl çalışır: Araç için henüz rapor yoksa varsayılan boş üst bilgilerle oluşturur ve kalemi ekler.
 */
export async function ekspertizKontrolKalemiKaydet(
  aracId: number,
  kod: string,
  durum: EkspertizKontrolDurumu,
  not?: string,
): Promise<number> {
  return db.transaction('rw', db.ekspertiz_raporlari, async () => {
    const mevcut = await db.ekspertiz_raporlari
      .where('arac_id')
      .equals(aracId)
      .first();
    const temizNot = not !== undefined ? not.trim() : undefined;

    if (mevcut) {
      const mevcutKalem = mevcut.kontroller[kod];
      const yeniKontroller = {
        ...mevcut.kontroller,
        [kod]: {
          kod,
          durum,
          not: temizNot !== undefined ? temizNot : (mevcutKalem?.not ?? ''),
        },
      };
      await db.ekspertiz_raporlari.update(mevcut.id, {
        kontroller: yeniKontroller,
      });
      return mevcut.id;
    }

    return db.ekspertiz_raporlari.add({
      arac_id: aracId,
      tarih: '',
      firma: '',
      km: null,
      tramer_tutari: null,
      genel_not: '',
      kontroller: {
        [kod]: {
          kod,
          durum,
          not: temizNot ?? '',
        },
      },
    });
  });
}

/**
 * Belirli bir aracın genel ekspertiz raporunu reaktif olarak izleyen hook.
 * Ne yapar: Ekspertiz üst bilgisi ve kontrol kalemlerini canlı olarak bileşenlere sunar.
 * Neye bağlı: useLiveQuery ve aracinEkspertizRaporunuGetir fonksiyonuna.
 * Nasıl çalışır: Geçerli araç kimliği için rapor kaydını yükleme ve hata durumuyla döndürür.
 */
export function useEkspertizRaporu(
  aracId: number | null,
  yenilemeAnahtari: number = 0,
): VeriSorguDurumu<EkspertizRaporu | null> {
  const [hata, setHata] = useState<string | null>(null);

  useEffect(() => {
    setHata(null);
  }, [aracId, yenilemeAnahtari]);

  const sonuc = useLiveQuery(async () => {
    if (aracId === null || !Number.isInteger(aracId) || aracId <= 0) {
      return null;
    }
    try {
      const rapor = await aracinEkspertizRaporunuGetir(aracId);
      setHata(null);
      return rapor;
    } catch (yakalananHata) {
      setHata(
        yakalananHata instanceof Error
          ? yakalananHata.message
          : METINLER.genel.beklenmeyenHata,
      );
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
