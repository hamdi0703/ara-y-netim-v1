import JSZip from 'jszip';
import { METINLER } from '@/core/metinler';
import { YEDEK_AYARLARI } from '@/core/sabitler';
import { yedekJsonSemasi } from '@/core/semalar';
import type { Arac, Belge, DogrulanmisYedek, YedekAracMeta, YedekBelgeMeta, YedekJsonVerisi } from '@/core/tipler';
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
 * Araç fotoğrafı için MIME tipine uygun güvenli ZIP dosya yolu üretir.
 * Ne yapar: Araç fotoğraflarını `arac_fotograflari/` klasöründe çakışmasız saklamak için yol oluşturur.
 * Neye bağlı: YEDEK_AYARLARI.aracFotograflariKlasoru sabitine.
 * Nasıl çalışır: MIME tipinden uzantı belirleyip `arac_fotograflari/arac-<id>.<uzanti>` döndürür.
 */
function guvenliAracFotografYolu(aracId: number, mimeTipi: string): string {
  const uzanti =
    mimeTipi === 'image/png'
      ? 'png'
      : mimeTipi === 'image/webp'
        ? 'webp'
        : 'jpg';
  return `${YEDEK_AYARLARI.aracFotograflariKlasoru}/arac-${aracId}.${uzanti}`;
}

/**
 * Tüm 7 Dexie tablosunu, araç fotoğraflarını ve belge Blob dosyalarını şema sürümü 3 ile tek bir ZIP arşivine paketler.
 * Ne yapar: Tam yerel yedek dosyası (.zip) üretir.
 * Neye bağlı: jszip, src/data/db.ts ve YEDEK_AYARLARI sabitlerine.
 * Nasıl çalışır: Tüm tabloları tutarlı okur, `yedek.json`, `dosyalar/*` ve `arac_fotograflari/*` girdilerini sıkıştırıp Blob döndürür.
 */
export async function yedekZipOlustur(): Promise<Blob> {
  const [
    araclar,
    yakitKayitlari,
    masraflar,
    hatirlatmalar,
    belgeler,
    ekspertiz,
    ekspertizRaporlari,
  ] = await db.transaction(
    'r',
    [
      db.araclar,
      db.yakit_kayitlari,
      db.masraflar,
      db.hatirlatmalar,
      db.belgeler,
      db.ekspertiz,
      db.ekspertiz_raporlari,
    ],
    async () =>
      Promise.all([
        db.araclar.toArray(),
        db.yakit_kayitlari.toArray(),
        db.masraflar.toArray(),
        db.hatirlatmalar.toArray(),
        db.belgeler.toArray(),
        db.ekspertiz.toArray(),
        db.ekspertiz_raporlari.toArray(),
      ]),
  );

  const zip = new JSZip();
  const aracMetaListesi: YedekAracMeta[] = [];

  for (const arac of araclar) {
    const meta: YedekAracMeta = {
      id: arac.id,
      marka: arac.marka,
      model: arac.model,
      yil: arac.yil,
      plaka: arac.plaka,
      yakit_turu: arac.yakit_turu,
      guncel_km: arac.guncel_km,
      ...(arac.kasa_tipi ? { kasa_tipi: arac.kasa_tipi } : {}),
      ...(arac.renk ? { renk: arac.renk } : {}),
    };

    if (arac.fotograf && arac.fotograf.size > 0) {
      const mimeTipi = arac.fotograf.type || 'image/jpeg';
      const fotografYolu = guvenliAracFotografYolu(arac.id, mimeTipi);
      const tampon = await arac.fotograf.arrayBuffer();
      zip.file(fotografYolu, tampon);
      meta.fotografYolu = fotografYolu;
      meta.fotografMimeTipi = mimeTipi;
    }

    aracMetaListesi.push(meta);
  }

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
      araclar: aracMetaListesi,
      yakit_kayitlari: yakitKayitlari,
      masraflar,
      hatirlatmalar,
      belgeler: belgeMetaListesi,
      ekspertiz,
      ekspertiz_raporlari: ekspertizRaporlari,
    },
  };

  zip.file(
    YEDEK_AYARLARI.yedekJsonDosyaAdi,
    JSON.stringify(yedekVerisi, null, 2),
  );

  const zipTampon = await zip.generateAsync({
    type: 'arraybuffer',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
  });

  return new Blob([zipTampon], { type: 'application/zip' });
}

/**
 * Seçilen ZIP yedek dosyasını veritabanına dokunmadan bellekte eksiksiz doğrular (v1, v2 ve v3 uyumlu).
 * Ne yapar: ZIP yapısını, `yedek.json` şema sürümünü, Zod şemasını, araç fotoğraflarını ve belge dosyalarının varlığını kontrol eder.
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
    tablolar.ekspertiz.every((k) => aracIdSeti.has(k.arac_id)) &&
    tablolar.ekspertiz_raporlari.every((k) => aracIdSeti.has(k.arac_id));

  if (!referanslarGecerli) {
    throw new Error(METINLER.yedekleme.bozukZipHata);
  }

  // Araç fotoğraflarını bellekte Blob olarak hazırla
  const hazirAraclar: Arac[] = [];
  for (const meta of tablolar.araclar) {
    let fotograf: Blob | undefined;
    if (meta.fotografYolu) {
      const fotoGirdisi = zip.file(meta.fotografYolu);
      if (!fotoGirdisi) {
        throw new Error(METINLER.yedekleme.eksikBelgeDosyasiHata);
      }
      const fotoTampon = await fotoGirdisi.async('arraybuffer');
      fotograf = new Blob([fotoTampon], {
        type: meta.fotografMimeTipi || 'image/jpeg',
      });
    }
    hazirAraclar.push({
      id: meta.id,
      marka: meta.marka,
      model: meta.model,
      yil: meta.yil,
      plaka: meta.plaka,
      yakit_turu: meta.yakit_turu,
      guncel_km: meta.guncel_km,
      ...(meta.kasa_tipi ? { kasa_tipi: meta.kasa_tipi } : {}),
      ...(meta.renk ? { renk: meta.renk } : {}),
      ...(fotograf ? { fotograf } : {}),
    });
  }

  // Tüm belge dosyalarını veritabanı transaction'ından ÖNCE bellekte Blob olarak hazırla
  const hazirBelgeler: Belge[] = [];
  for (const meta of tablolar.belgeler) {
    const dosyaGirdisi = zip.file(meta.dosyaYolu);
    if (!dosyaGirdisi) {
      throw new Error(METINLER.yedekleme.eksikBelgeDosyasiHata);
    }
    const dosyaTampon = await dosyaGirdisi.async('arraybuffer');
    const blob = new Blob([dosyaTampon], {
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
    araclar: hazirAraclar,
    yakit_kayitlari: tablolar.yakit_kayitlari,
    masraflar: tablolar.masraflar,
    hatirlatmalar: tablolar.hatirlatmalar,
    belgeler: hazirBelgeler,
    ekspertiz: tablolar.ekspertiz,
    ekspertiz_raporlari: tablolar.ekspertiz_raporlari,
  };
}

/**
 * Doğrulanmış yedeği tüm 7 tabloya tek bir atomik Dexie işlemi (transaction) içinde geri yükler.
 * Ne yapar: Mevcut verileri temizler ve yedekteki tüm kayıtlar ile belge/fotoğraf dosyalarını tek işlemde yazar.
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
      db.ekspertiz_raporlari,
    ],
    async () => {
      await db.araclar.clear();
      await db.yakit_kayitlari.clear();
      await db.masraflar.clear();
      await db.hatirlatmalar.clear();
      await db.belgeler.clear();
      await db.ekspertiz.clear();
      await db.ekspertiz_raporlari.clear();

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
      if (yedek.ekspertiz_raporlari.length > 0) {
        await db.ekspertiz_raporlari.bulkPut(yedek.ekspertiz_raporlari);
      }
    },
  );
}

/**
 * Veritabanındaki tüm 7 tablonun içeriğini atomik işlemle temizler.
 * Ne yapar: Test senaryoları ve tam sıfırlama işlemleri için tüm kayıtları siler.
 * Neye bağlı: src/data/db.ts tablolarına.
 * Nasıl çalışır: Tek `rw` transaction içinde 7 tabloyu boşaltır.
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
      db.ekspertiz_raporlari,
    ],
    async () => {
      await db.araclar.clear();
      await db.yakit_kayitlari.clear();
      await db.masraflar.clear();
      await db.hatirlatmalar.clear();
      await db.belgeler.clear();
      await db.ekspertiz.clear();
      await db.ekspertiz_raporlari.clear();
    },
  );
}
