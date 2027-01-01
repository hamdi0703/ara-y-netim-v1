import { TURKCE_AY_KISA, TURKCE_AY_TAM } from '@/core/sabitler';
import type { KayitDonemFiltresi } from '@/core/tipler';

/**
 * Türkçe para, sayı, birim ve tarih biçimlendirme yardımcıları.
 * Ne yapar: TL para birimi, Türkçe ondalık sayılar ve `gg.aa.yyyy` tarih gösterimini standartlaştırır.
 * Neye bağlı: Intl.NumberFormat (`tr-TR`) ve src/core/sabitler.ts ay listelerine.
 * Nasıl çalışır: Saf fonksiyonlar olarak geçersiz değerlerde güvenli varsayılan metin döndürür.
 */

/**
 * Sayıyı Türkçe sayı biçiminde formatlar.
 * Ne yapar: Binlik nokta ve ondalık virgül kullanarak sayıyı biçimlendirir.
 * Neye bağlı: Intl.NumberFormat (`tr-TR`) API'sine.
 * Nasıl çalışır: İstenen ondalık basamak sayısıyla `tr-TR` formatı uygular.
 */
export function sayiBicimlendir(
  deger: number,
  ondalikBasamak: number = 2,
): string {
  const guvenli = Number.isFinite(deger) ? deger : 0;
  return new Intl.NumberFormat('tr-TR', {
    minimumFractionDigits: ondalikBasamak,
    maximumFractionDigits: ondalikBasamak,
  }).format(guvenli);
}

/**
 * Parasal tutarı Türkçe biçimde ve `TL` birimiyle formatlar.
 * Ne yapar: Örneğin `1850.5` değerini `1.850,50 TL` biçimine çevirir.
 * Neye bağlı: sayiBicimlendir fonksiyonuna.
 * Nasıl çalışır: İki ondalık basamaklı Türkçe sayıya ` TL` ekler.
 */
export function tlBicimlendir(tutar: number): string {
  return `${sayiBicimlendir(tutar, 2)} TL`;
}

/**
 * Litre miktarını Türkçe biçimde formatlar.
 * Ne yapar: Örneğin `42.5` değerini `42,50 L` biçimine dönüştürür.
 * Neye bağlı: sayiBicimlendir fonksiyonuna.
 * Nasıl çalışır: İki ondalık basamakla litre birimi ekler.
 */
export function litreBicimlendir(litre: number): string {
  return `${sayiBicimlendir(litre, 2)} L`;
}

/**
 * 100 km başına yakıt tüketimini Türkçe biçimde formatlar.
 * Ne yapar: Örneğin `6.45` değerini `6,45 L/100 km` biçimine çevirir.
 * Neye bağlı: sayiBicimlendir fonksiyonuna.
 * Nasıl çalışır: İki ondalık basamakla `L/100 km` birimini birleştirir.
 */
export function tuketimBicimlendir(tuketim100Km: number): string {
  return `${sayiBicimlendir(tuketim100Km, 2)} L/100 km`;
}

/**
 * Kilometre başı yakıt maliyetini Türkçe biçimde formatlar.
 * Ne yapar: Örneğin `2.85` değerini `2,85 TL/km` biçimine çevirir.
 * Neye bağlı: sayiBicimlendir fonksiyonuna.
 * Nasıl çalışır: İki ondalık basamakla `TL/km` birimini birleştirir.
 */
export function kmBasiMaliyetBicimlendir(maliyet: number): string {
  return `${sayiBicimlendir(maliyet, 2)} TL/km`;
}

/**
 * ISO tarih metnini (`YYYY-AA-GG`) Türkçe `gg.aa.yyyy` biçimine çevirir.
 * Ne yapar: Veritabanında ISO saklanan tarihleri arayüzde `gg.aa.yyyy` gösterir.
 * Neye bağlı: Standart metin ayrıştırmasına.
 * Nasıl çalışır: Geçerli `YYYY-AA-GG` deseni varsa `GG.AA.YYYY` döndürür; boşsa `—` verir.
 */
export function tarihBicimlendir(isoTarih: string): string {
  if (!isoTarih) {
    return '—';
  }
  const parcalar = isoTarih.split('-');
  if (parcalar.length !== 3) {
    return isoTarih;
  }
  const [yil, ay, gun] = parcalar;
  if (!yil || !ay || !gun) {
    return isoTarih;
  }
  return `${gun.padStart(2, '0')}.${ay.padStart(2, '0')}.${yil}`;
}

/**
 * Yerel saat dilimine göre bugünün ISO tarih metnini (`YYYY-AA-GG`) döndürür.
 * Ne yapar: Form varsayılan tarihleri ve hatırlatma gün farkları için güncel günü üretir.
 * Neye bağlı: Date API'sine.
 * Nasıl çalışır: Yıl, ay ve günü yerel saatten sıfır dolgulu olarak birleştirir.
 */
export function bugunIsoTarih(referans: Date = new Date()): string {
  const yil = referans.getFullYear();
  const ay = String(referans.getMonth() + 1).padStart(2, '0');
  const gun = String(referans.getDate()).padStart(2, '0');
  return `${yil}-${ay}-${gun}`;
}

/**
 * İki ISO tarih (`YYYY-AA-GG`) arasındaki tam gün farkını (`hedef - baslangic`) hesaplar.
 * Ne yapar: Hatırlatmalarda kalan veya geciken gün sayısını yaz saati hatası olmadan bulur.
 * Neye bağlı: Date.UTC fonksiyonuna.
 * Nasıl çalışır: Her iki tarihi UTC gece yarısına çevirip 86.400.000 ms'ye böler.
 */
export function gunFarkiHesapla(
  hedefIsoTarih: string,
  referansIsoTarih: string,
): number | null {
  const h = hedefIsoTarih.split('-').map(Number);
  const r = referansIsoTarih.split('-').map(Number);
  if (
    h.length !== 3 ||
    r.length !== 3 ||
    h.some((s) => !Number.isFinite(s)) ||
    r.some((s) => !Number.isFinite(s))
  ) {
    return null;
  }
  const hedefMs = Date.UTC(h[0] ?? 0, (h[1] ?? 1) - 1, h[2] ?? 1);
  const referansMs = Date.UTC(r[0] ?? 0, (r[1] ?? 1) - 1, r[2] ?? 1);
  return Math.round((hedefMs - referansMs) / 86_400_000);
}

/**
 * Verilen ay indeksi (0-11) için kısa veya tam Türkçe ay adını döndürür.
 * Ne yapar: Rapor eksenleri ve dönem başlıkları için ay etiketi verir.
 * Neye bağlı: TURKCE_AY_KISA ve TURKCE_AY_TAM sabitlerine.
 * Nasıl çalışır: İndekse karşılık gelen ay adını seçer.
 */
export function ayAdiGetir(ayIndeks: number, kisa: boolean = true): string {
  const liste = kisa ? TURKCE_AY_KISA : TURKCE_AY_TAM;
  return liste[ayIndeks] ?? '';
}

/**
 * Bir ISO tarihin seçili kayıt dönem filtresine uyup uymadığını kontrol eder.
 * Ne yapar: Kayıtlar sayfasında "Bu Ay", "Son 3 Ay" ve "Bu Yıl" filtrelemesini sağlar.
 * Neye bağlı: KayitDonemFiltresi tipine ve bugunIsoTarih yardımcısına.
 * Nasıl çalışır: Referans tarihe göre tarih metnini karşılaştırarak boolean döndürür.
 */
export function tarihDonemIcindeMi(
  isoTarih: string,
  donem: KayitDonemFiltresi,
  referans: Date = new Date(),
): boolean {
  if (donem === 'tumu') {
    return true;
  }
  const parcalar = isoTarih.split('-').map(Number);
  if (parcalar.length !== 3) {
    return false;
  }
  const yil = parcalar[0] ?? 0;
  const ay = parcalar[1] ?? 0;

  const refYil = referans.getFullYear();
  const refAy = referans.getMonth() + 1;

  if (donem === 'bu_ay') {
    return yil === refYil && ay === refAy;
  }
  if (donem === 'bu_yil') {
    return yil === refYil;
  }

  // son_3_ay: son 90 gün içinde (bugün dahil)
  const sinirTarih = new Date(
    referans.getFullYear(),
    referans.getMonth() - 3,
    referans.getDate(),
  );
  const sinirIso = bugunIsoTarih(sinirTarih);
  return isoTarih >= sinirIso;
}
