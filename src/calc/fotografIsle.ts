import { ARAC_FOTOGRAF_SINIRLARI } from '@/core/sabitler';

/**
 * Seçilen araç fotoğrafı dosyasının biçim ve boyut sınırlarına uygunluğunu doğrular.
 * Ne yapar: JPEG, PNG veya WebP olmayan ve üst giriş boyutunu aşan dosyaları reddeder.
 * Neye bağlı: ARAC_FOTOGRAF_SINIRLARI sabitlerine.
 * Nasıl çalışır: Uygunsuz durumda kullanıcı dostu Türkçe hata fırlatır.
 */
export function aracFotografiDogrula(dosya: Blob): void {
  if (dosya.size <= 0) {
    throw new Error('Seçilen fotoğraf dosyası boş.');
  }
  if (dosya.size > ARAC_FOTOGRAF_SINIRLARI.maxGirisBoyutBayt) {
    throw new Error(
      `Fotoğraf dosyası en fazla ${ARAC_FOTOGRAF_SINIRLARI.maxGirisBoyutMb} MB olabilir.`,
    );
  }
  const mime = dosya.type.toLowerCase();
  if (mime && !ARAC_FOTOGRAF_SINIRLARI.izinliMimeTipleri.includes(mime)) {
    throw new Error('Yalnızca JPEG, PNG veya WebP fotoğraf yüklenebilir.');
  }
}

/**
 * Araç fotoğrafını en-boy oranını koruyarak cihaz içinde çevrimdışı olarak küçültür ve sıkıştırır.
 * Ne yapar: IndexedDB depolama kotasını korumak için fotoğrafı en fazla 1200 px boyutuna indirger.
 * Neye bağlı: ARAC_FOTOGRAF_SINIRLARI ve tarayıcı Canvas / Image API'sine.
 * Nasıl çalışır: Resmi bellekte yükleyip canvas'a çizer ve yüksek kaliteli JPEG/WebP Blob döndürür; canvas yoksa orijinal Blob'u korur.
 */
export async function aracFotografiSikistir(dosya: Blob): Promise<Blob> {
  aracFotografiDogrula(dosya);

  if (
    typeof document === 'undefined' ||
    typeof URL === 'undefined' ||
    typeof Image === 'undefined'
  ) {
    return dosya;
  }

  const nesneUrl = URL.createObjectURL(dosya);
  try {
    const gorsel = await new Promise<HTMLImageElement>((coz, reddet) => {
      const img = new Image();
      img.onload = () => coz(img);
      img.onerror = () => reddet(new Error('Fotoğraf okunamadı.'));
      img.src = nesneUrl;
    });

    const maxKenar = ARAC_FOTOGRAF_SINIRLARI.maxPikselBoyut;
    let hedefGenislik = gorsel.naturalWidth || gorsel.width;
    let hedefYukseklik = gorsel.naturalHeight || gorsel.height;

    if (hedefGenislik <= 0 || hedefYukseklik <= 0) {
      return dosya;
    }

    if (hedefGenislik > maxKenar || hedefYukseklik > maxKenar) {
      const oran = Math.min(
        maxKenar / hedefGenislik,
        maxKenar / hedefYukseklik,
      );
      hedefGenislik = Math.max(1, Math.round(hedefGenislik * oran));
      hedefYukseklik = Math.max(1, Math.round(hedefYukseklik * oran));
    }

    const canvas = document.createElement('canvas');
    canvas.width = hedefGenislik;
    canvas.height = hedefYukseklik;
    const baglam = canvas.getContext('2d');
    if (!baglam) {
      return dosya;
    }

    baglam.drawImage(gorsel, 0, 0, hedefGenislik, hedefYukseklik);

    const hedefMime =
      dosya.type === 'image/webp' ? 'image/webp' : 'image/jpeg';

    const sikistirilmis = await new Promise<Blob | null>((coz) => {
      canvas.toBlob(
        (blob) => coz(blob),
        hedefMime,
        ARAC_FOTOGRAF_SINIRLARI.sikistirmaKalitesi,
      );
    });

    if (!sikistirilmis || sikistirilmis.size <= 0) {
      return dosya;
    }
    return sikistirilmis.size < dosya.size ? sikistirilmis : dosya;
  } finally {
    URL.revokeObjectURL(nesneUrl);
  }
}
