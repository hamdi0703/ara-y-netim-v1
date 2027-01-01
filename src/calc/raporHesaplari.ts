import { ayAdiGetir } from '@/calc/bicimlendir';
import { MASRAF_KATEGORILERI } from '@/core/sabitler';
import type { AylikHarcamaNoktasi, BirlesikKayitOgesi, KategoriDagilimOgesi, Masraf, YakitKaydi, YillikHarcamaNoktasi } from '@/core/tipler';

/**
 * Raporlar ve Ana Sayfa özetleri için saf harcama ve kayıt hesaplama fonksiyonları.
 * Ne yapar: Aylık/yıllık masraf dağılımı, kategori payları, bu ay toplamları ve son kayıt listesini hesaplar.
 * Neye bağlı: MASRAF_KATEGORILERI, ayAdiGetir ve src/core/tipler.ts sözleşmelerine.
 * Nasıl çalışır: Veritabanına dokunmadan gelen dizileri özetler ve grafiklere hazır seriler döndürür.
 */

/**
 * Verilen yıl ve aydaki (varsayılan bu ay) toplam masraf tutarını hesaplar.
 * Ne yapar: Ana Sayfa'daki "Bu Ayın Harcaması" kartı için masrafları toplar.
 * Neye bağlı: Masraf kayıt dizisine ve referans tarihe.
 * Nasıl çalışır: Tarih öneki `YYYY-AA` eşleşen masrafların tutarlarını toplar.
 */
export function buAyinMasrafToplami(
  masraflar: readonly Masraf[],
  referans: Date = new Date(),
): number {
  const onEk = `${referans.getFullYear()}-${String(referans.getMonth() + 1).padStart(2, '0')}`;
  return masraflar.reduce(
    (toplam, kayit) =>
      kayit.tarih.startsWith(onEk) ? toplam + kayit.tutar : toplam,
    0,
  );
}

/**
 * Verilen yıl ve aydaki (varsayılan bu ay) toplam yakıt tutarını hesaplar.
 * Ne yapar: Ana Sayfa özetinde yakıt bilgisini masraftan ayrı şeffaf biçimde gösterebilmek için toplar.
 * Neye bağlı: YakitKaydi dizisine ve referans tarihe.
 * Nasıl çalışır: Tarih öneki `YYYY-AA` eşleşen yakıt kayıtlarının tutarlarını toplar.
 */
export function buAyinYakitToplami(
  yakitKayitlari: readonly YakitKaydi[],
  referans: Date = new Date(),
): number {
  const onEk = `${referans.getFullYear()}-${String(referans.getMonth() + 1).padStart(2, '0')}`;
  return yakitKayitlari.reduce(
    (toplam, kayit) =>
      kayit.tarih.startsWith(onEk) ? toplam + kayit.tutar : toplam,
    0,
  );
}

/**
 * Masraf kayıtlarının bulunduğu benzersiz yılları yeniden eskiye sıralayarak döndürür.
 * Ne yapar: Aylık harcama grafiğindeki yıl seçici seçeneklerini üretir.
 * Neye bağlı: Masraf kayıt dizisine.
 * Nasıl çalışır: Tarihlerin ilk 4 karakterini sayıya çevirip azalan sırada benzersiz dizi döndürür.
 */
export function mevcutMasrafYillariniGetir(
  masraflar: readonly Masraf[],
  varsayilanYil: number = new Date().getFullYear(),
): number[] {
  const yillar = new Set<number>();
  for (const kayit of masraflar) {
    const yil = Number(kayit.tarih.slice(0, 4));
    if (Number.isInteger(yil) && yil >= 1950) {
      yillar.add(yil);
    }
  }
  if (yillar.size === 0) {
    yillar.add(varsayilanYil);
  }
  return Array.from(yillar).sort((a, b) => b - a);
}

/**
 * Seçilen yılın 12 ayı için aylık masraf toplamlarını hesaplar.
 * Ne yapar: Recharts aylık harcama çubuk grafiği için 12 aylık veri serisi oluşturur.
 * Neye bağlı: Masraf dizisine ve ayAdiGetir yardımcısına.
 * Nasıl çalışır: Ocak-Aralık arası her ay için toplam tutar ve kayıt adedini toplar.
 */
export function aylikMasrafDagilimiHesapla(
  masraflar: readonly Masraf[],
  yil: number,
): AylikHarcamaNoktasi[] {
  const noktalar: AylikHarcamaNoktasi[] = Array.from(
    { length: 12 },
    (_, indeks) => ({
      ayIndeks: indeks,
      ayEtiketi: ayAdiGetir(indeks, true),
      toplamTutar: 0,
      kayitSayisi: 0,
    }),
  );

  const yilOnEk = `${yil}-`;
  for (const kayit of masraflar) {
    if (!kayit.tarih.startsWith(yilOnEk)) {
      continue;
    }
    const ayIndeks = Number(kayit.tarih.slice(5, 7)) - 1;
    const hedef = noktalar[ayIndeks];
    if (hedef) {
      hedef.toplamTutar += kayit.tutar;
      hedef.kayitSayisi += 1;
    }
  }

  return noktalar;
}

/**
 * Tüm masrafları yıllara göre gruplayarak yıllık harcama serisi oluşturur.
 * Ne yapar: Recharts yıllık harcama çubuk grafiği için kronolojik yıl toplamlarını hesaplar.
 * Neye bağlı: Masraf kayıt dizisine.
 * Nasıl çalışır: Kayıtları yıl bazında toplar ve eskiden yeniye sıralar.
 */
export function yillikMasrafDagilimiHesapla(
  masraflar: readonly Masraf[],
): YillikHarcamaNoktasi[] {
  const harita = new Map<number, { toplamTutar: number; kayitSayisi: number }>();

  for (const kayit of masraflar) {
    const yil = Number(kayit.tarih.slice(0, 4));
    if (!Number.isInteger(yil)) {
      continue;
    }
    const mevcut = harita.get(yil) ?? { toplamTutar: 0, kayitSayisi: 0 };
    mevcut.toplamTutar += kayit.tutar;
    mevcut.kayitSayisi += 1;
    harita.set(yil, mevcut);
  }

  return Array.from(harita.entries())
    .sort(([yilA], [yilB]) => yilA - yilB)
    .map(([yil, ozet]) => ({
      yil,
      yilEtiketi: String(yil),
      toplamTutar: ozet.toplamTutar,
      kayitSayisi: ozet.kayitSayisi,
    }));
}

/**
 * Yalnızca masraf kategorilerinin toplam tutar ve yüzde dağılımını hesaplar.
 * Ne yapar: Raporlar'daki kategori dağılım grafiği için 6 masraf kategorisini (yakıt hariç) özetler.
 * Neye bağlı: MASRAF_KATEGORILERI sabit listesine.
 * Nasıl çalışır: Harcama yapılmış kategorileri büyükten küçüğe sıralar ve yüzde paylarını hesaplar.
 */
export function masrafKategoriDagilimiHesapla(
  masraflar: readonly Masraf[],
): KategoriDagilimOgesi[] {
  const genelToplam = masraflar.reduce((t, k) => t + k.tutar, 0);
  if (genelToplam <= 0) {
    return [];
  }

  const sonuc: KategoriDagilimOgesi[] = [];

  for (const tanim of MASRAF_KATEGORILERI) {
    let tutar = 0;
    let kayitSayisi = 0;
    for (const kayit of masraflar) {
      if (kayit.kategori === tanim.deger) {
        tutar += kayit.tutar;
        kayitSayisi += 1;
      }
    }
    if (tutar > 0) {
      sonuc.push({
        kategori: tanim.deger,
        etiket: tanim.etiket,
        tutar,
        yuzde: (tutar / genelToplam) * 100,
        kayitSayisi,
        renkAcik: tanim.renkAcik,
        renkKoyu: tanim.renkKoyu,
      });
    }
  }

  return sonuc.sort((a, b) => b.tutar - a.tutar);
}

/**
 * Yakıt ve masraf kayıtlarını tek bir kronolojik listede (en yeni üstte) birleştirir.
 * Ne yapar: Ana Sayfa'daki "Son Kayıtlar" ve Kayıtlar sayfasındaki "Tümü" görünümü için birleşik akış oluşturur.
 * Neye bağlı: YakitKaydi ve Masraf kayıt dizilerine.
 * Nasıl çalışır: Tarihe göre yeniden eskiye sıralar; limit verilirse ilk N kaydı döndürür.
 */
export function birlesikKayitlariOlustur(
  yakitKayitlari: readonly YakitKaydi[],
  masraflar: readonly Masraf[],
  limit?: number,
): BirlesikKayitOgesi[] {
  const birlesik: BirlesikKayitOgesi[] = [
    ...yakitKayitlari.map<BirlesikKayitOgesi>((kayit) => ({
      tur: 'yakit',
      tarih: kayit.tarih,
      id: kayit.id,
      kayit,
    })),
    ...masraflar.map<BirlesikKayitOgesi>((kayit) => ({
      tur: 'masraf',
      tarih: kayit.tarih,
      id: kayit.id,
      kayit,
    })),
  ];

  birlesik.sort((a, b) => {
    const tarihFarki = b.tarih.localeCompare(a.tarih);
    if (tarihFarki !== 0) {
      return tarihFarki;
    }
    return b.id - a.id;
  });

  return typeof limit === 'number' ? birlesik.slice(0, limit) : birlesik;
}
