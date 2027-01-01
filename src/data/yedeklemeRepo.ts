import JSZip from 'jszip';
import { METINLER } from '@/core/metinler';
import { YEDEK_AYARLARI } from '@/core/sabitler';
import { yedekJsonSemasi } from '@/core/semalar';
import type { Belge, DogrulanmisYedek, YedekBelgeMeta, YedekJsonVerisi } from '@/core/tipler';
import { db } from '@/data/db';

/**
 * Dosya adını ZIP arşivi içinde güvenli ve benzersiz bir yola dönüştürür.
 * Ne yapar: Yol geçişi (`../`) ve geçersiz dosya sistemi karakterlerini temizler.
 * Neye bağlı: YEDEK_AYARLARI.dosyalarKlasoru sabitine.
 * Nasıl çalışır: Yalnızca güvenli karakterleri koruyarak `dosyalar/<id>-<ad>` üretir.
 */
function guvenliYedekDosyaYolu(id: number, ad: string): string {
  const temizAd = ad
    .trim()
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .replace(/\.{2,}/g, '.')
    .slice(0, 64);
  return `${YEDEK_AYARLARI.dosyalarKlasoru}/${id}-${temizAd || 'belge'}`;
}

/**
 * Tüm 6 Dexie tablosunu ve belge Blob dosyalarını şema sürümüyle birlikte tek bir ZIP arşivine paketler.
 * Ne yapar: Tam yerel yedek dosyası (.zip) üretir.
 * Neye bağlı: jszip, src/data/db.ts ve YEDEK_AYARLARI sabitlerine.
 * Nasıl çalışır: Tüm tabloları tutarlı okur, `yedek.json` ve `dosyalar/*` girdilerini sıkıştırıp Blob döndürür.
 */
export async function yedekZipOlustur(): Promise<Blob> {
  const [araclar, yakitKayitlari, masraflar, hatirlatmalar, belgeler, ekspertiz] =
    await db.transaction(
      'r',
      [
        db.araclar,
        db.yakit_kayitlari,
        db.masraflar,
        db.hatirlatmalar,
        db.belgeler,
        db.ekspertiz,
      ],
      async () =>
        Promise.all([
          db.araclar.toArray(),
          db.yakit_kayitlari.toArray(),
          db.masraflar.toArray(),
          db.hatirlatmalar.toArray(),
          db.belgeler.toArray(),
          db.ekspertiz.toArray(),
        ]),
    );

  const zip = new JSZip();
  const belgeMetaListesi: YedekBelgeMeta[] = [];

  for (const belge of belgeler) {
    const dosyaYolu = guvenliYedekDosyaYolu(belge.id, belge.ad);
    const tampon = await belge.dosya.arrayBuffer();
    zip.file(dosyaYolu, tampon);
    belgeMetaListesi.push({
      id: belge.id,
      arac_id: belge.arac_id,
      tur: belge.tur,
      ad: belge.ad,
      eklenme_tarihi: belge.eklenme_tarihi,
      dosyaYolu,
      mimeTipi: belge.dosya.type || 'application/octet-stream',
    });
  }

  const yedekVerisi: YedekJsonVerisi = {
    uygulama: 'OtoTakip',
    semaSurumu: YEDEK_AYARLARI.semaSurumu,
    olusturulmaTarihi: new Date().toISOString(),
    tablolar: {
      araclar,
      yakit_kayitlari: yakitKayitlari,
      masraflar,
      hatirlatmalar,
      belgeler: belgeMetaListesi,
      ekspertiz,
    },
  };

  zip.file(
    YEDEK_AYARLARI.yedekJsonDosyaAdi,
    JSON.stringify(yedekVerisi, null, 2),
  );

  const zipBaytlari = await zip.generateAsync({
    type: 'uint8array',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
  });

  return new Blob([zipBaytlari], { type: 'application/zip' });
}

/**
 * Seçilen ZIP yedek dosyasını veritabanına dokunmadan bellekte eksiksiz doğrular.
 * Ne yapar: ZIP yapısını, `yedek.json` şema sürümünü, Zod şemasını ve belge dosyalarının varlığını kontrol eder.
 * Neye bağlı: jszip, yedekJsonSemasi ve METINLER.yedekleme sabitlerine.
 * Nasıl çalışır: Herhangi bir bozukluk veya eksik dosyada mevcut veriye dokunmadan anlaşılır Türkçe hata fırlatır.
 */
export async function yedekZipDogrula(
  girdi: Blob | ArrayBuffer | Uint8Array,
): Promise<DogrulanmisYedek> {
  let zip: JSZip;
  try {
    const tampon = girdi instanceof Blob ? await girdi.arrayBuffer() : girdi;
    zip = await JSZip.loadAsync(tampon);
  } catch {
    throw new Error(METINLER.yedekleme.bozukZipHata);
  }

  const jsonDosyasi = zip.file(YEDEK_AYARLARI.yedekJsonDosyaAdi);
  if (!jsonDosyasi) {
    throw new Error(METINLER.yedekleme.eksikJsonHata);
  }

  let hamNesne: unknown;
  try {
    const metin = await jsonDosyasi.async('string');
    hamNesne = JSON.parse(metin) as unknown;
  } catch {
    throw new Error(METINLER.yedekleme.bozukZipHata);
  }

  // Şema sürümünü özel olarak kontrol et ki daha net hata verilebilsin
  if (
    hamNesne &&
    typeof hamNesne === 'object' &&
    'semaSurumu' in hamNesne &&
    typeof (hamNesne as { semaSurumu: unknown }).semaSurumu === 'number' &&
    !YEDEK_AYARLARI.desteklenenSemaSurumleri.includes(
      (hamNesne as { semaSurumu: number }).semaSurumu,
    )
  ) {
    throw new Error(METINLER.yedekleme.uyumsuzSurumHata);
  }

  const ayrisma = yedekJsonSemasi.safeParse(hamNesne);
  if (!ayrisma.success) {
    throw new Error(METINLER.yedekleme.bozukZipHata);
  }

  const { tablolar, semaSurumu, olusturulmaTarihi } = ayrisma.data;

  // Referans bütünlüğü: tüm alt kayıtlar mevcut bir arac_id'ye bağlı olmalı
  const aracIdSeti = new Set(tablolar.araclar.map((a) => a.id));
  const referanslarGecerli =
    tablolar.yakit_kayitlari.every((k) => aracIdSeti.has(k.arac_id)) &&
    tablolar.masraflar.every((k) => aracIdSeti.has(k.arac_id)) &&
    tablolar.hatirlatmalar.every((k) => aracIdSeti.has(k.arac_id)) &&
    tablolar.belgeler.every((k) => aracIdSeti.has(k.arac_id)) &&
    tablolar.ekspertiz.every((k) => aracIdSeti.has(k.arac_id));

  if (!referanslarGecerli) {
    throw new Error(METINLER.yedekleme.bozukZipHata);
  }

  // Tüm belge dosyalarını veritabanı transaction'ından ÖNCE bellekte Blob olarak hazırla
  const hazirBelgeler: Belge[] = [];
  for (const meta of tablolar.belgeler) {
    const dosyaGirdisi = zip.file(meta.dosyaYolu);
    if (!dosyaGirdisi) {
      throw new Error(METINLER.yedekleme.eksikBelgeDosyasiHata);
    }
    const dosyaBaytlari = await dosyaGirdisi.async('uint8array');
    const blob = new Blob([dosyaBaytlari], {
      type: meta.mimeTipi || 'application/octet-stream',
    });
    hazirBelgeler.push({
      id: meta.id,
      arac_id: meta.arac_id,
      tur: meta.tur,
      ad: meta.ad,
      dosya: blob,
      eklenme_tarihi: meta.eklenme_tarihi,
    });
  }

  return {
    semaSurumu,
    olusturulmaTarihi,
    araclar: tablolar.araclar,
    yakit_kayitlari: tablolar.yakit_kayitlari,
    masraflar: tablolar.masraflar,
    hatirlatmalar: tablolar.hatirlatmalar,
    belgeler: hazirBelgeler,
    ekspertiz: tablolar.ekspertiz,
  };
}

/**
 * Doğrulanmış yedeği tüm 6 tabloya tek bir atomik Dexie işlemi (transaction) içinde geri yükler.
 * Ne yapar: Mevcut verileri temizler ve yedekteki tüm kayıtlar ile belge dosyalarını tek işlemde yazar.
 * Neye bağlı: src/data/db.ts ve DogrulanmisYedek nesnesine.
 * Nasıl çalışır: Yazım sırasında hata oluşursa Dexie transaction'ı geri alır ve mevcut veriler hiç değişmez.
 */
export async function yedekVerisiniGeriYukle(
  yedek: DogrulanmisYedek,
): Promise<void> {
  await db.transaction(
    'rw',
    [
      db.araclar,
      db.yakit_kayitlari,
      db.masraflar,
      db.hatirlatmalar,
      db.belgeler,
      db.ekspertiz,
    ],
    async () => {
      await db.araclar.clear();
      await db.yakit_kayitlari.clear();
      await db.masraflar.clear();
      await db.hatirlatmalar.clear();
      await db.belgeler.clear();
      await db.ekspertiz.clear();

      if (yedek.araclar.length > 0) {
        await db.araclar.bulkPut(yedek.araclar);
      }
      if (yedek.yakit_kayitlari.length > 0) {
        await db.yakit_kayitlari.bulkPut(yedek.yakit_kayitlari);
      }
      if (yedek.masraflar.length > 0) {
        await db.masraflar.bulkPut(yedek.masraflar);
      }
      if (yedek.hatirlatmalar.length > 0) {
        await db.hatirlatmalar.bulkPut(yedek.hatirlatmalar);
      }
      if (yedek.belgeler.length > 0) {
        await db.belgeler.bulkPut(yedek.belgeler);
      }
      if (yedek.ekspertiz.length > 0) {
        await db.ekspertiz.bulkPut(yedek.ekspertiz);
      }
    },
  );
}

/**
 * Veritabanındaki tüm 6 tablonun içeriğini atomik işlemle temizler.
 * Ne yapar: Test senaryoları ve tam sıfırlama işlemleri için tüm kayıtları siler.
 * Neye bağlı: src/data/db.ts tablolarına.
 * Nasıl çalışır: Tek `rw` transaction içinde 6 tabloyu boşaltır.
 */
export async function tumVerileriSifirla(): Promise<void> {
  await db.transaction(
    'rw',
    [
      db.araclar,
      db.yakit_kayitlari,
      db.masraflar,
      db.hatirlatmalar,
      db.belgeler,
      db.ekspertiz,
    ],
    async () => {
      await db.araclar.clear();
      await db.yakit_kayitlari.clear();
      await db.masraflar.clear();
      await db.hatirlatmalar.clear();
      await db.belgeler.clear();
      await db.ekspertiz.clear();
    },
  );
}
