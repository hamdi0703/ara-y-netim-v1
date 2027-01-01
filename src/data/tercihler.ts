import { DEPOLAMA_ANAHTARLARI } from '@/core/sabitler';
import type { DepolamaDurumu, GarajGorunumModu, TemaModu } from '@/core/tipler';

const GECERLI_TEMALAR: readonly TemaModu[] = ['sistem', 'acik', 'koyu'];
const GECERLI_GARAJ_GORUNUMLERI: readonly GarajGorunumModu[] = ['kart', 'liste'];

/**
 * Kayıtlı tema tercihini yerel depolamadan güvenli biçimde okur.
 * Ne yapar: Kullanıcının tema seçimini döndürür; ilk açılışta modern açık tema varsayılan olarak gelir.
 * Neye bağlı: DEPOLAMA_ANAHTARLARI.tema sabitine ve window.localStorage erişimine.
 * Nasıl çalışır: Depolama erişim hatalarını yakalar ve yalnızca geçerli TemaModu değerlerini kabul eder.
 */
export function temaTercihiOku(): TemaModu {
  try {
    const deger = window.localStorage.getItem(DEPOLAMA_ANAHTARLARI.tema);
    if (deger && GECERLI_TEMALAR.includes(deger as TemaModu)) {
      return deger as TemaModu;
    }
    return 'acik';
  } catch {
    return 'acik';
  }
}

/**
 * Masaüstü sol kenar çubuğunun daraltılmış olup olmadığını okur.
 * Ne yapar: Kullanıcının sol menü genişlik tercihini oturumlar arasında hatırlar.
 * Neye bağlı: DEPOLAMA_ANAHTARLARI.yanMenuDaraltildi sabitine ve localStorage erişimine.
 * Nasıl çalışır: `'1'` kayıtlıysa `true`, aksi halde `false` döndürür.
 */
export function yanMenuDaraltildiOku(): boolean {
  try {
    return (
      window.localStorage.getItem(DEPOLAMA_ANAHTARLARI.yanMenuDaraltildi) === '1'
    );
  } catch {
    return false;
  }
}

/**
 * Masaüstü sol kenar çubuğu daraltma tercihini kaydeder.
 * Ne yapar: Menü durumunu tarayıcıda kalıcı hale getirir.
 * Neye bağlı: DEPOLAMA_ANAHTARLARI.yanMenuDaraltildi sabitine.
 * Nasıl çalışır: Boolean değeri `'1'` veya `'0'` olarak saklar.
 */
export function yanMenuDaraltildiKaydet(daraltildi: boolean): void {
  try {
    window.localStorage.setItem(
      DEPOLAMA_ANAHTARLARI.yanMenuDaraltildi,
      daraltildi ? '1' : '0',
    );
  } catch {
    // Depolama erişimi kısıtlıysa devam edilir
  }
}

/**
 * Garajım sayfası görünüm tercihini (`kart` veya `liste`) okur.
 * Ne yapar: Kullanıcının son seçtiği görünüm modunu getirir; varsayılan `kart` modudur.
 * Neye bağlı: DEPOLAMA_ANAHTARLARI.garajGorunumModu sabitine.
 * Nasıl çalışır: Geçerli bir mod yoksa `'kart'` döndürür.
 */
export function garajGorunumModuOku(): GarajGorunumModu {
  try {
    const deger = window.localStorage.getItem(
      DEPOLAMA_ANAHTARLARI.garajGorunumModu,
    );
    if (deger && GECERLI_GARAJ_GORUNUMLERI.includes(deger as GarajGorunumModu)) {
      return deger as GarajGorunumModu;
    }
    return 'kart';
  } catch {
    return 'kart';
  }
}

/**
 * Garajım sayfası görünüm tercihini kaydeder.
 * Ne yapar: Kart/Liste seçiminin sayfa yenilemelerinde korunmasını sağlar.
 * Neye bağlı: DEPOLAMA_ANAHTARLARI.garajGorunumModu sabitine.
 * Nasıl çalışır: Seçilen modu localStorage içine yazar.
 */
export function garajGorunumModuKaydet(mod: GarajGorunumModu): void {
  try {
    window.localStorage.setItem(DEPOLAMA_ANAHTARLARI.garajGorunumModu, mod);
  } catch {
    // Depolama erişimi kısıtlıysa devam edilir
  }
}

/**
 * Seçilen tema tercihini yerel depolamaya kaydeder.
 * Ne yapar: Tema modunun sayfa yenilemeleri arasında kalıcı olmasını sağlar.
 * Neye bağlı: DEPOLAMA_ANAHTARLARI.tema sabitine ve window.localStorage erişimine.
 * Nasıl çalışır: `localStorage.setItem` çağırır; gizli mod gibi kısıtlı ortamlarda sessizce devam eder.
 */
export function temaTercihiKaydet(tema: TemaModu): void {
  try {
    window.localStorage.setItem(DEPOLAMA_ANAHTARLARI.tema, tema);
  } catch {
    // Depolama erişimi kısıtlıysa uygulama çalışmaya devam eder
  }
}

/**
 * Kayıtlı seçili/aktif araç kimliğini yerel depolamadan okur.
 * Ne yapar: Kullanıcının son seçtiği veya varsayılan yaptığı aracın sayısal kimliğini döndürür.
 * Neye bağlı: DEPOLAMA_ANAHTARLARI.aktifAracId sabitine ve window.localStorage erişimine.
 * Nasıl çalışır: Pozitif tam sayıya dönüştürülemeyen veya eksik değerlerde null döndürür.
 */
export function aktifAracIdOku(): number | null {
  try {
    const ham = window.localStorage.getItem(DEPOLAMA_ANAHTARLARI.aktifAracId);
    if (!ham) {
      return null;
    }
    const sayisal = Number(ham);
    return Number.isInteger(sayisal) && sayisal > 0 ? sayisal : null;
  } catch {
    return null;
  }
}

/**
 * Seçili/aktif araç kimliğini yerel depolamaya yazar veya temizler.
 * Ne yapar: Aktif araç seçimini tarayıcıda kalıcı hale getirir.
 * Neye bağlı: DEPOLAMA_ANAHTARLARI.aktifAracId sabitine ve window.localStorage erişimine.
 * Nasıl çalışır: `null` gelirse anahtarı siler, pozitif sayı gelirse metin olarak kaydeder.
 */
export function aktifAracIdKaydet(aracId: number | null): void {
  try {
    if (aracId === null) {
      window.localStorage.removeItem(DEPOLAMA_ANAHTARLARI.aktifAracId);
    } else {
      window.localStorage.setItem(
        DEPOLAMA_ANAHTARLARI.aktifAracId,
        String(aracId),
      );
    }
  } catch {
    // Depolama erişimi kısıtlıysa uygulama çalışmaya devam eder
  }
}

/**
 * En son ZIP yedeğinin alındığı ISO tarihini (`YYYY-AA-GG`) okur.
 * Ne yapar: 30 günlük yedekleme hatırlatması için son yedek zamanını verir.
 * Neye bağlı: DEPOLAMA_ANAHTARLARI.sonYedekTarihi sabitine ve localStorage erişimine.
 * Nasıl çalışır: Kayıtlı değer yoksa `null` döndürür.
 */
export function sonYedekTarihiOku(): string | null {
  try {
    return (
      window.localStorage.getItem(DEPOLAMA_ANAHTARLARI.sonYedekTarihi) || null
    );
  } catch {
    return null;
  }
}

/**
 * Son ZIP yedeği tarihini (`YYYY-AA-GG`) kaydeder ve hatırlatma kapatma bayrağını sıfırlar.
 * Ne yapar: Yedek alındığında hatırlatma sayacını yeniden başlatır.
 * Neye bağlı: DEPOLAMA_ANAHTARLARI sabitlerine ve localStorage erişimine.
 * Nasıl çalışır: ISO tarih metnini yazar ve erteleme kaydını siler.
 */
export function sonYedekTarihiKaydet(isoTarih: string): void {
  try {
    window.localStorage.setItem(DEPOLAMA_ANAHTARLARI.sonYedekTarihi, isoTarih);
    window.localStorage.removeItem(
      DEPOLAMA_ANAHTARLARI.yedekHatirlatmaKapatildi,
    );
  } catch {
    // Depolama erişimi kısıtlıysa devam edilir
  }
}

/**
 * Yedekleme hatırlatma kartının bugün için kapatılıp kapatılmadığını okur.
 * Ne yapar: Kullanıcının kapattığı hatırlatmanın hemen tekrar görünmesini önler.
 * Neye bağlı: DEPOLAMA_ANAHTARLARI.yedekHatirlatmaKapatildi sabitine.
 * Nasıl çalışır: Kayıtlı kapatma ISO tarihini döndürür.
 */
export function yedekHatirlatmaKapatmaTarihiOku(): string | null {
  try {
    return (
      window.localStorage.getItem(
        DEPOLAMA_ANAHTARLARI.yedekHatirlatmaKapatildi,
      ) || null
    );
  } catch {
    return null;
  }
}

/**
 * Yedekleme hatırlatmasının kapatıldığı günü kaydeder.
 * Ne yapar: Hatırlatma şeridini geçici olarak gizler.
 * Neye bağlı: DEPOLAMA_ANAHTARLARI.yedekHatirlatmaKapatildi sabitine.
 * Nasıl çalışır: Kapatma gününü `YYYY-AA-GG` biçiminde saklar.
 */
export function yedekHatirlatmaKapatmaTarihiKaydet(isoTarih: string): void {
  try {
    window.localStorage.setItem(
      DEPOLAMA_ANAHTARLARI.yedekHatirlatmaKapatildi,
      isoTarih,
    );
  } catch {
    // Depolama erişimi kısıtlıysa devam edilir
  }
}

/**
 * iPhone Ana Ekrana Ekle rehberinin kullanıcı tarafından kapatılıp kapatılmadığını okur.
 * Ne yapar: Kapatılmış iOS bilgi kartının tekrar gösterilmesini engeller.
 * Neye bağlı: DEPOLAMA_ANAHTARLARI.iosRehberKapatildi sabitine.
 * Nasıl çalışır: `'1'` değeri kayıtlıysa `true` döndürür.
 */
export function iosRehberKapatildiMi(): boolean {
  try {
    return (
      window.localStorage.getItem(DEPOLAMA_ANAHTARLARI.iosRehberKapatildi) ===
      '1'
    );
  } catch {
    return false;
  }
}

/**
 * iPhone Ana Ekrana Ekle rehberinin kapatıldığını kaydeder.
 * Ne yapar: iOS kurulum uyarısını kalıcı olarak gizler.
 * Neye bağlı: DEPOLAMA_ANAHTARLARI.iosRehberKapatildi sabitine.
 * Nasıl çalışır: localStorage içine `'1'` yazar.
 */
export function iosRehberKapatKaydet(): void {
  try {
    window.localStorage.setItem(DEPOLAMA_ANAHTARLARI.iosRehberKapatildi, '1');
  } catch {
    // Depolama erişimi kısıtlıysa devam edilir
  }
}

/**
 * Tarayıcıdan kalıcı depolama (navigator.storage.persist) izni ister.
 * Ne yapar: İşletim sisteminin yer darlığında IndexedDB verilerini otomatik silmesini engellemeye çalışır.
 * Neye bağlı: Tarayıcı `navigator.storage.persist` API'sine.
 * Nasıl çalışır: API destekleniyorsa izin ister ve sonucu boolean olarak döndürür.
 */
export async function kaliciDepolamaIste(): Promise<boolean> {
  try {
    if (
      typeof navigator === 'undefined' ||
      !navigator.storage ||
      typeof navigator.storage.persist !== 'function'
    ) {
      return false;
    }
    return await navigator.storage.persist();
  } catch {
    return false;
  }
}

/**
 * Tarayıcının kalıcı depolama durumunu ve tahmini kullanım/kota bilgisini okur.
 * Ne yapar: Ayarlar sayfasında cihaz depolama durumunu şeffaf biçimde göstermek için veri toplar.
 * Neye bağlı: Tarayıcı `navigator.storage.persisted` ve `navigator.storage.estimate` API'lerine.
 * Nasıl çalışır: Desteklenmeyen ortamlarda güvenli varsayılan nesne döndürür.
 */
export async function depolamaDurumuOku(): Promise<DepolamaDurumu> {
  try {
    if (typeof navigator === 'undefined' || !navigator.storage) {
      return {
        destekleniyor: false,
        kaliciMi: false,
        kullanilanBayt: null,
        kotaBayt: null,
      };
    }

    const kaliciMi =
      typeof navigator.storage.persisted === 'function'
        ? await navigator.storage.persisted()
        : false;

    const tahmin =
      typeof navigator.storage.estimate === 'function'
        ? await navigator.storage.estimate()
        : undefined;

    return {
      destekleniyor: true,
      kaliciMi,
      kullanilanBayt: typeof tahmin?.usage === 'number' ? tahmin.usage : null,
      kotaBayt: typeof tahmin?.quota === 'number' ? tahmin.quota : null,
    };
  } catch {
    return {
      destekleniyor: false,
      kaliciMi: false,
      kullanilanBayt: null,
      kotaBayt: null,
    };
  }
}
