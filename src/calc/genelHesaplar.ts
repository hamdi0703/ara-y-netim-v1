import { plakaNormalizeEt } from '@/core/semalar';
import type { Arac, AracBagliSayilar, EkspertizDurumu, EkspertizKaydi, EkspertizOzeti, EkspertizParcaKodu, EkspertizRaporu, GarajOzetIstatistikleri, Hatirlatma, Masraf, YakitKaydi } from '@/core/tipler';
import { EKSPERTIZ_PARCALARI, YEDEK_AYARLARI } from '@/core/sabitler';
import { bugunIsoTarih, gunFarkiHesapla, sayiBicimlendir } from '@/calc/bicimlendir';
import { dikkatGerektirenHatirlatmalariGetir } from '@/calc/hatirlatmaHesaplari';
import { buAyinMasrafToplami, buAyinYakitToplami } from '@/calc/raporHesaplari';

/**
 * Araç markası ve modelinden okunaklı tam ad oluşturur.
 * Ne yapar: Kart ve sayfa başlıkları için araç adını birleştirir.
 * Neye bağlı: Arac nesnesinin marka ve model alanlarına.
 * Nasıl çalışır: Marka ve modeli kırpıp tek boşlukla birleştirir.
 */
export function aracTamAdiOlustur(
  arac: Pick<Arac, 'marka' | 'model'>,
): string {
  return `${arac.marka.trim()} ${arac.model.trim()}`.trim();
}

/**
 * Ham Türk plaka metnini standart boşluklu büyük harf biçimine getirir.
 * Ne yapar: Örneğin `34abc123` girdisini `34 ABC 123` biçimine dönüştürür.
 * Neye bağlı: src/core/semalar.ts içindeki plakaNormalizeEt fonksiyonuna.
 * Nasıl çalışır: İl kodu, harf grubu ve rakam grubu yakalanırsa tek boşlukla ayırır; yoksa normalize metni döndürür.
 */
export function plakaDuzenle(hamPlaka: string): string {
  const normalize = plakaNormalizeEt(hamPlaka);
  if (!normalize) {
    return '';
  }
  const eslesme = normalize.match(/^(\d{2})\s*([A-Z]{1,3})\s*(\d{2,4})$/);
  if (!eslesme) {
    return normalize;
  }
  const [, ilKodu, harfler, rakamlar] = eslesme;
  return `${ilKodu} ${harfler} ${rakamlar}`;
}

/**
 * Kilometre değerini Türkçe binlik ayırıcı ve birimle biçimlendirir.
 * Ne yapar: Sayısal kilometreyi örneğin `85.400 km` metnine dönüştürür.
 * Neye bağlı: Standart Intl.NumberFormat (`tr-TR`) biçimlendiricisine.
 * Nasıl çalışır: Negatif değerleri 0'a sabitler, tam sayıya yuvarlar ve `km` ekler.
 */
export function kmBicimlendir(km: number): string {
  const guvenliKm = Number.isFinite(km) ? Math.max(0, Math.round(km)) : 0;
  return `${new Intl.NumberFormat('tr-TR').format(guvenliKm)} km`;
}

/**
 * Aracın model yılına göre yaşını hesaplar.
 * Ne yapar: Detay ekranı için aracın kaç yaşında olduğunu verir.
 * Neye bağlı: Model yılına ve isteğe bağlı referans yıla.
 * Nasıl çalışır: Referans yıldan model yılını çıkarır; gelecek model yılı için 0 döndürür.
 */
export function aracYasiHesapla(
  modelYili: number,
  referansYil: number = new Date().getFullYear(),
): number {
  return Math.max(0, referansYil - modelYili);
}

/**
 * Bir araca bağlı tüm alt tablolardaki toplam kayıt sayısını hesaplar.
 * Ne yapar: Silme onay penceresinde ve detay özetinde toplam kayıt sayısını verir.
 * Neye bağlı: AracBagliSayilar nesnesine.
 * Nasıl çalışır: Yakıt, masraf, hatırlatma ve belge sayılarını toplar.
 */
export function toplamBagliKayitSayisi(sayilar: AracBagliSayilar): number {
  return (
    sayilar.yakitSayisi +
    sayilar.masrafSayisi +
    sayilar.hatirlatmaSayisi +
    sayilar.belgeSayisi
  );
}

/**
 * Bir aracın ekspertiz kayıtlarını tüm 13 standart parça için durum haritasına dönüştürür.
 * Ne yapar: Kaydı girilmemiş parçaları varsayılan olarak `orijinal` kabul eden tam bir harita üretir.
 * Neye bağlı: EKSPERTIZ_PARCALARI sabit listesine ve EkspertizKaydi tipine.
 * Nasıl çalışır: Önce tüm parçaları `orijinal` başlatır, ardından veritabanı kayıtlarını üzerine yazar.
 */
export function ekspertizHaritasiOlustur(
  kayitlar: readonly EkspertizKaydi[],
): Record<EkspertizParcaKodu, EkspertizDurumu> {
  const harita = {} as Record<EkspertizParcaKodu, EkspertizDurumu>;
  for (const parca of EKSPERTIZ_PARCALARI) {
    harita[parca.deger] = 'orijinal';
  }
  for (const kayit of kayitlar) {
    harita[kayit.parca] = kayit.durum;
  }
  return harita;
}

/**
 * Bir aracın ekspertiz durumunu 5 durum, ortalama boya kalınlığı ve deterministik kondisyon puanıyla özetler.
 * Ne yapar: Ekspertiz ekranı, Garaj kartı mini rozeti ve PDF raporu için kapsamlı parça/kondisyon istatistiklerini hesaplar.
 * Neye bağlı: ekspertizHaritasiOlustur, EKSPERTIZ_PARCALARI ve isteğe bağlı EkspertizRaporu nesnesine.
 * Nasıl çalışır: 13 parçayı tarar, mikron ortalamasını hesaplar ve kaporta + mekanik/şasi kontrollerinden 0–100 puan üretir.
 */
export function ekspertizOzetiHesapla(
  kayitlar: readonly EkspertizKaydi[],
  rapor?: EkspertizRaporu | null,
): EkspertizOzeti {
  const harita = ekspertizHaritasiOlustur(kayitlar);
  let orijinalSayisi = 0;
  let lokalBoyaliSayisi = 0;
  let boyaliSayisi = 0;
  let degisenSayisi = 0;
  let sokTakSayisi = 0;
  const lokalBoyaliParcalar: EkspertizParcaKodu[] = [];
  const boyaliParcalar: EkspertizParcaKodu[] = [];
  const degisenParcalar: EkspertizParcaKodu[] = [];
  const sokTakParcalar: EkspertizParcaKodu[] = [];

  for (const parca of EKSPERTIZ_PARCALARI) {
    const durum = harita[parca.deger];
    if (durum === 'lokal_boyali') {
      lokalBoyaliSayisi += 1;
      lokalBoyaliParcalar.push(parca.deger);
    } else if (durum === 'boyali') {
      boyaliSayisi += 1;
      boyaliParcalar.push(parca.deger);
    } else if (durum === 'degisen') {
      degisenSayisi += 1;
      degisenParcalar.push(parca.deger);
    } else if (durum === 'sok_tak') {
      sokTakSayisi += 1;
      sokTakParcalar.push(parca.deger);
    } else {
      orijinalSayisi += 1;
    }
  }

  let mikronToplam = 0;
  let mikronOlculenSayisi = 0;
  for (const kayit of kayitlar) {
    if (
      typeof kayit.mikron === 'number' &&
      Number.isFinite(kayit.mikron) &&
      kayit.mikron > 0
    ) {
      mikronToplam += kayit.mikron;
      mikronOlculenSayisi += 1;
    }
  }
  const ortalamaMikron =
    mikronOlculenSayisi > 0 ? Math.round(mikronToplam / mikronOlculenSayisi) : null;

  // Deterministik yerel kondisyon puanı (0–100)
  let puan = 100;
  for (const parca of EKSPERTIZ_PARCALARI) {
    const durum = harita[parca.deger];
    const kritikParcaMi = parca.deger === 'tavan' || parca.deger === 'kaput';
    const carpan = kritikParcaMi ? 1.5 : 1;
    if (durum === 'lokal_boyali') {
      puan -= 2 * carpan;
    } else if (durum === 'boyali') {
      puan -= 4 * carpan;
    } else if (durum === 'sok_tak') {
      puan -= 5 * carpan;
    } else if (durum === 'degisen') {
      puan -= 7 * carpan;
    }
  }

  if (rapor?.kontroller) {
    for (const kalem of Object.values(rapor.kontroller)) {
      if (kalem.durum === 'gozlem') {
        puan -= 2;
      } else if (kalem.durum === 'kusurlu') {
        puan -= 6;
      }
    }
  }

  const kondisyonPuani = Math.max(0, Math.min(100, Math.round(puan)));

  return {
    orijinalSayisi,
    lokalBoyaliSayisi,
    boyaliSayisi,
    degisenSayisi,
    sokTakSayisi,
    lokalBoyaliParcalar,
    boyaliParcalar,
    degisenParcalar,
    sokTakParcalar,
    ortalamaMikron,
    mikronOlculenSayisi,
    kondisyonPuani,
  };
}

export interface MikronYorumu {
  etiket: string;
  seviye: 'success' | 'info' | 'warning' | 'danger';
}

/**
 * Boya kalınlığı (mikron µm) ölçümünü referans aralıklara göre yorumlar.
 * Ne yapar: Girilen mikron değerinin fabrika, tek kat boya veya kalın işlem aralığında olduğunu bildirir.
 * Neye bağlı: Yalnızca sayısal mikron değerine.
 * Nasıl çalışır: Standart otomotiv boya kalınlığı eşiklerine göre etiket ve renk seviyesi döndürür.
 */
export function ekspertizMikronYorumla(
  mikron: number | null | undefined,
): MikronYorumu | null {
  if (typeof mikron !== 'number' || !Number.isFinite(mikron) || mikron <= 0) {
    return null;
  }
  if (mikron < 80) {
    return { etiket: 'İnce / Polisajlı', seviye: 'info' };
  }
  if (mikron <= 150) {
    return { etiket: 'Fabrika Aralığı', seviye: 'success' };
  }
  if (mikron <= 260) {
    return { etiket: 'Tek Kat Boya', seviye: 'warning' };
  }
  return { etiket: 'Kalın Boya / Macun', seviye: 'danger' };
}

/**
 * Garajım sayfasının üstündeki KPI özet kartları için filo istatistiklerini hesaplar.
 * Ne yapar: Toplam araç, toplam kilometre, bu ayki toplam harcama ve dikkat gerektiren hatırlatma adetini üretir.
 * Neye bağlı: buAyinMasrafToplami, buAyinYakitToplami ve dikkatGerektirenHatirlatmalariGetir fonksiyonlarına.
 * Nasıl çalışır: Saf diziler üzerinde tek geçişle özet istatistik nesnesi döndürür.
 */
export function garajOzetIstatistikleriHesapla(
  araclar: readonly Arac[],
  yakitKayitlari: readonly YakitKaydi[],
  masraflar: readonly Masraf[],
  hatirlatmalar: readonly Hatirlatma[],
  referansTarih: Date = new Date(),
): GarajOzetIstatistikleri {
  const toplamKm = araclar.reduce(
    (toplam, arac) => toplam + (Number.isFinite(arac.guncel_km) ? arac.guncel_km : 0),
    0,
  );
  const buAyToplamHarcama =
    buAyinMasrafToplami(masraflar, referansTarih) +
    buAyinYakitToplami(yakitKayitlari, referansTarih);

  const kmHaritasi = new Map(araclar.map((arac) => [arac.id, arac.guncel_km]));
  const dikkatListesi = dikkatGerektirenHatirlatmalariGetir(
    hatirlatmalar,
    kmHaritasi,
  );

  return {
    toplamArac: araclar.length,
    toplamKm,
    buAyToplamHarcama,
    dikkatHatirlatmaSayisi: dikkatListesi.length,
  };
}

/**
 * Bayt cinsinden dosya veya depolama boyutunu okunaklı Türkçe metne çevirir.
 * Ne yapar: Örneğin `1536000` baytı `1,46 MB` olarak biçimlendirir.
 * Neye bağlı: sayiBicimlendir fonksiyonuna.
 * Nasıl çalışır: Boyut aralığına göre B, KB, MB veya GB birimi seçer.
 */
export function baytBicimlendir(bayt: number): string {
  const guvenli = Number.isFinite(bayt) ? Math.max(0, bayt) : 0;
  if (guvenli < 1024) {
    return `${Math.round(guvenli)} B`;
  }
  const kb = guvenli / 1024;
  if (kb < 1024) {
    return `${sayiBicimlendir(kb, 1)} KB`;
  }
  const mb = kb / 1024;
  if (mb < 1024) {
    return `${sayiBicimlendir(mb, 2)} MB`;
  }
  const gb = mb / 1024;
  return `${sayiBicimlendir(gb, 2)} GB`;
}

export interface YedekHatirlatmaSonucu {
  gosterilmeli: boolean;
  sebep: 'hic_alinmadi' | 'suresi_gecti' | null;
  gecenGun: number | null;
}

/**
 * Kullanıcıya uzun süredir yedek alınmadığına dair hatırlatma gösterilip gösterilmeyeceğini hesaplar.
 * Ne yapar: En az 1 araç varken hiç yedek alınmadıysa veya son yedekten 30+ gün geçtiyse uyarı önerir.
 * Neye bağlı: YEDEK_AYARLARI.hatirlatmaGun, gunFarkiHesapla ve bugunIsoTarih yardımcılarına.
 * Nasıl çalışır: Hatırlatma bugün kapatıldıysa göstermez; aksi halde geçen günü eşikle karşılaştırır.
 */
export function yedekHatirlatmaDurumuHesapla(
  sonYedekIsoTarih: string | null,
  aracSayisi: number,
  kapatmaIsoTarihi: string | null,
  bugunIso: string = bugunIsoTarih(),
): YedekHatirlatmaSonucu {
  if (aracSayisi <= 0) {
    return { gosterilmeli: false, sebep: null, gecenGun: null };
  }
  if (kapatmaIsoTarihi === bugunIso) {
    return { gosterilmeli: false, sebep: null, gecenGun: null };
  }
  if (!sonYedekIsoTarih) {
    return { gosterilmeli: true, sebep: 'hic_alinmadi', gecenGun: null };
  }

  const fark = gunFarkiHesapla(bugunIso, sonYedekIsoTarih);
  if (fark === null) {
    return { gosterilmeli: true, sebep: 'hic_alinmadi', gecenGun: null };
  }
  if (fark >= YEDEK_AYARLARI.hatirlatmaGun) {
    return { gosterilmeli: true, sebep: 'suresi_gecti', gecenGun: fark };
  }

  return { gosterilmeli: false, sebep: null, gecenGun: fark };
}

/**
 * Cihazın iPhone / iPad Safari tarayıcısında ve henüz ana ekrana eklenmemiş durumda olup olmadığını saptar.
 * Ne yapar: iOS kullanıcılarına "Paylaş → Ana Ekrana Ekle" rehberini göstermek için ortamı kontrol eder.
 * Neye bağlı: userAgent metni ve standalone mod bilgisine.
 * Nasıl çalışır: iOS kullanıcı aracısı eşleşip standalone mod kapalıysa `true` döndürür.
 */
export function iphoneKurulumRehberiGerekliMi(
  userAgent: string,
  standaloneModMu: boolean,
): boolean {
  if (standaloneModMu) {
    return false;
  }
  const iosMu = /iPhone|iPad|iPod/i.test(userAgent);
  return iosMu;
}
