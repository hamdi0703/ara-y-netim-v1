import type { BelgeTuru, EkspertizDurumu, EkspertizParcaKodu, EtkinTema, HatirlatmaTuru, HizliIslemOgesi, KayitDonemFiltresi, MasrafKategorisi, RenkliSecenekOgesi, SecenekOgesi, TemaSecenegi, YakitTuru, NavigasyonOgesi } from '@/core/tipler';

/**
 * Uygulamanın tek kaynak sabitleri (kimlik, renkler, tür listeleri, belge/ekspertiz/yedek kuralları).
 * Ne yapar: Kategori, tür, renk, sınır ve seçenek listelerini proje boyunca tek yerde tanımlar.
 * Neye bağlı: src/core/tipler.ts içindeki tip sözleşmelerine.
 * Nasıl çalışır: Salt okunur sabitler ve etiket/renk arama yardımcıları dışa aktarır.
 */

export const UYGULAMA_BILGISI = {
  ad: 'OtoTakip',
  altBaslik: 'Kişisel Araç Takip Defteri',
  surum: '3.0.0',
  asamaEtiketi: '3. Aşama — Belgeler, Ekspertiz, Yedekleme ve Yayın',
} as const;

export const TEMA_RENKLERI = {
  vurguAcik: '#0369a1',
  vurguKoyu: '#38bdf8',
  zeminAcik: '#f8fafc',
  zeminKoyu: '#0f172a',
} as const;

export const DEPOLAMA_ANAHTARLARI = {
  tema: 'ototakip_tema',
  aktifAracId: 'ototakip_aktif_arac_id',
  sonYedekTarihi: 'ototakip_son_yedek_tarihi',
  yedekHatirlatmaKapatildi: 'ototakip_yedek_hatirlatma_kapatildi',
  iosRehberKapatildi: 'ototakip_ios_rehber_kapatildi',
} as const;

export const DOGRULAMA_SINIRLARI = {
  minYil: 1950,
  yilGelecekPayi: 1,
  minKm: 0,
  maxKm: 9_999_999,
  minMetinUzunlugu: 1,
  maxMarkaUzunlugu: 50,
  maxModelUzunlugu: 60,
  maxPlakaUzunlugu: 15,
  maxLitre: 2_000,
  maxTutar: 100_000_000,
  maxNotUzunlugu: 300,
  maxHatirlatmaAciklama: 120,
  maxBelgeAdUzunlugu: 120,
} as const;

/** Belge yükleme boyut ve dosya tipi sınırları. */
export const BELGE_SINIRLARI = {
  maxBoyutMb: 10,
  maxBoyutBayt: 10 * 1024 * 1024,
  izinliMimeTipleri: [
    'application/pdf',
    'image/jpeg',
    'image/png',
    'image/webp',
  ] as readonly string[],
  kabulNiteligi: '.pdf,image/jpeg,image/png,image/webp',
} as const;

/** Yedekleme şema sürümü ve hatırlatma eşiği. */
export const YEDEK_AYARLARI = {
  semaSurumu: 2,
  desteklenenSemaSurumleri: [1, 2] as readonly number[],
  hatirlatmaGun: 30,
  yedekJsonDosyaAdi: 'yedek.json',
  dosyalarKlasoru: 'dosyalar',
} as const;

/** Hatırlatma sarı/kırmızı uyarı eşik değerleri. */
export const HATIRLATMA_ESIKLERI = {
  yaklasanGun: 30,
  acilGun: 7,
  yaklasanKm: 1_000,
} as const;

export const TURKCE_AY_KISA = [
  'Oca',
  'Şub',
  'Mar',
  'Nis',
  'May',
  'Haz',
  'Tem',
  'Ağu',
  'Eyl',
  'Eki',
  'Kas',
  'Ara',
] as const;

export const TURKCE_AY_TAM = [
  'Ocak',
  'Şubat',
  'Mart',
  'Nisan',
  'Mayıs',
  'Haziran',
  'Temmuz',
  'Ağustos',
  'Eylül',
  'Ekim',
  'Kasım',
  'Aralık',
] as const;

export const YAKIT_TURLERI: readonly SecenekOgesi<YakitTuru>[] = [
  { deger: 'benzin', etiket: 'Benzin' },
  { deger: 'dizel', etiket: 'Dizel' },
  { deger: 'lpg', etiket: 'LPG' },
  { deger: 'benzin_lpg', etiket: 'Benzin + LPG' },
  { deger: 'hibrit', etiket: 'Hibrit' },
  { deger: 'elektrikli', etiket: 'Elektrikli' },
] as const;

export const MASRAF_KATEGORILERI: readonly RenkliSecenekOgesi<MasrafKategorisi>[] =
  [
    {
      deger: 'bakim',
      etiket: 'Bakım',
      renkAcik: '#0369a1',
      renkKoyu: '#38bdf8',
    },
    {
      deger: 'yag',
      etiket: 'Yağ',
      renkAcik: '#0284c7',
      renkKoyu: '#7dd3fc',
    },
    {
      deger: 'lastik',
      etiket: 'Lastik',
      renkAcik: '#0f766e',
      renkKoyu: '#2dd4bf',
    },
    {
      deger: 'tamir',
      etiket: 'Tamir',
      renkAcik: '#b45309',
      renkKoyu: '#fbbf24',
    },
    {
      deger: 'sigorta',
      etiket: 'Sigorta',
      renkAcik: '#4338ca',
      renkKoyu: '#818cf8',
    },
    {
      deger: 'diger',
      etiket: 'Diğer',
      renkAcik: '#475569',
      renkKoyu: '#94a3b8',
    },
  ] as const;

export const HATIRLATMA_TURLERI: readonly SecenekOgesi<HatirlatmaTuru>[] = [
  { deger: 'sigorta', etiket: 'Sigorta' },
  { deger: 'kasko', etiket: 'Kasko' },
  { deger: 'muayene', etiket: 'Muayene' },
  { deger: 'yag_degisimi', etiket: 'Yağ Değişimi' },
  { deger: 'ozel', etiket: 'Özel' },
] as const;

export const BELGE_TURLERI: readonly SecenekOgesi<BelgeTuru>[] = [
  { deger: 'police', etiket: 'Poliçe' },
  { deger: 'fis', etiket: 'Fiş' },
  { deger: 'ruhsat', etiket: 'Ruhsat' },
  { deger: 'diger', etiket: 'Diğer' },
] as const;

export const EKSPERTIZ_PARCALARI: readonly SecenekOgesi<EkspertizParcaKodu>[] =
  [
    { deger: 'on_tampon', etiket: 'Ön Tampon' },
    { deger: 'kaput', etiket: 'Kaput' },
    { deger: 'tavan', etiket: 'Tavan' },
    { deger: 'bagaj', etiket: 'Bagaj Kapağı' },
    { deger: 'arka_tampon', etiket: 'Arka Tampon' },
    { deger: 'sol_on_camurluk', etiket: 'Sol Ön Çamurluk' },
    { deger: 'sag_on_camurluk', etiket: 'Sağ Ön Çamurluk' },
    { deger: 'sol_on_kapi', etiket: 'Sol Ön Kapı' },
    { deger: 'sag_on_kapi', etiket: 'Sağ Ön Kapı' },
    { deger: 'sol_arka_kapi', etiket: 'Sol Arka Kapı' },
    { deger: 'sag_arka_kapi', etiket: 'Sağ Arka Kapı' },
    { deger: 'sol_arka_camurluk', etiket: 'Sol Arka Çamurluk' },
    { deger: 'sag_arka_camurluk', etiket: 'Sağ Arka Çamurluk' },
  ] as const;

export const EKSPERTIZ_DURUMLARI: readonly RenkliSecenekOgesi<EkspertizDurumu>[] =
  [
    {
      deger: 'orijinal',
      etiket: 'Orijinal',
      renkAcik: '#e2e8f0',
      renkKoyu: '#334155',
    },
    {
      deger: 'boyali',
      etiket: 'Boyalı',
      renkAcik: '#f59e0b',
      renkKoyu: '#fbbf24',
    },
    {
      deger: 'degisen',
      etiket: 'Değişen',
      renkAcik: '#dc2626',
      renkKoyu: '#f87171',
    },
  ] as const;

export const KAYIT_DONEM_FILTRELERI: readonly SecenekOgesi<KayitDonemFiltresi>[] =
  [
    { deger: 'tumu', etiket: 'Tüm Tarihler' },
    { deger: 'bu_ay', etiket: 'Bu Ay' },
    { deger: 'son_3_ay', etiket: 'Son 3 Ay' },
    { deger: 'bu_yil', etiket: 'Bu Yıl' },
  ] as const;

export const TEMA_SECENEKLERI: readonly TemaSecenegi[] = [
  {
    deger: 'sistem',
    etiket: 'Sistem',
    aciklama: 'Cihazınızın açık veya koyu tema ayarına otomatik uyum sağlar.',
  },
  {
    deger: 'acik',
    etiket: 'Açık',
    aciklama: 'Gündüz kullanımı için aydınlık ve yüksek kontrastlı görünüm.',
  },
  {
    deger: 'koyu',
    etiket: 'Koyu',
    aciklama: 'Düşük ışıkta göz yormayan koyu yüzeyler.',
  },
] as const;

export const HIZLI_ISLEM_OGELERI: readonly HizliIslemOgesi[] = [
  {
    id: 'yakit_ekle',
    baslik: 'Yakıt Kaydı Ekle',
    aciklama: 'Yakıt alımı, litre, tutar ve tam depo bilgisi kaydedin.',
    ikon: 'fuel',
    aktif: true,
  },
  {
    id: 'masraf_ekle',
    baslik: 'Masraf Ekle',
    aciklama: 'Bakım, yağ, lastik, tamir veya sigorta harcaması girin.',
    ikon: 'wrench',
    aktif: true,
  },
  {
    id: 'hatirlatma_ekle',
    baslik: 'Hatırlatma Ekle',
    aciklama:
      'Sigorta, kasko, muayene, yağ değişimi veya özel hatırlatma oluşturun.',
    ikon: 'bell',
    aktif: true,
  },
  {
    id: 'arac_ekle',
    baslik: 'Yeni Araç Ekle',
    aciklama: 'Garajınıza yeni bir araç kaydedin.',
    ikon: 'car',
    aktif: true,
  },
] as const;

export interface GrafikTemaPaleti {
  readonly anaSeri: string;
  readonly ikincilSeri: string;
  readonly eksenMetin: string;
  readonly izgara: string;
  readonly tooltipArkaPlan: string;
  readonly tooltipKenarlik: string;
  readonly tooltipMetin: string;
  readonly imlecArkaPlan: string;
}

export const GRAFIK_TEMALARI: Record<EtkinTema, GrafikTemaPaleti> = {
  acik: {
    anaSeri: '#0369a1',
    ikincilSeri: '#0284c7',
    eksenMetin: '#334155',
    izgara: '#e2e8f0',
    tooltipArkaPlan: '#ffffff',
    tooltipKenarlik: '#cbd5e1',
    tooltipMetin: '#0f172a',
    imlecArkaPlan: 'rgba(3, 105, 161, 0.08)',
  },
  koyu: {
    anaSeri: '#38bdf8',
    ikincilSeri: '#7dd3fc',
    eksenMetin: '#cbd5e1',
    izgara: '#1e293b',
    tooltipArkaPlan: '#0f172a',
    tooltipKenarlik: '#334155',
    tooltipMetin: '#f8fafc',
    imlecArkaPlan: 'rgba(56, 189, 248, 0.12)',
  },
} as const;

/**
 * Verilen yakıt türü anahtarına karşılık gelen Türkçe etiketi döndürür.
 * Ne yapar: YakitTuru değerini kullanıcıya gösterilecek metne çevirir.
 * Neye bağlı: YAKIT_TURLERI sabit listesine.
 * Nasıl çalışır: Liste içinde eşleşen öğeyi bulur; bulunamazsa ham değeri döndürür.
 */
export function yakitTuruEtiketiGetir(tur: YakitTuru): string {
  const eslesen = YAKIT_TURLERI.find((oge) => oge.deger === tur);
  return eslesen ? eslesen.etiket : tur;
}

/**
 * Verilen masraf kategorisi anahtarına karşılık gelen Türkçe etiketi döndürür.
 * Ne yapar: MasrafKategorisi kodunu okunaklı etikete çevirir.
 * Neye bağlı: MASRAF_KATEGORILERI sabit listesine.
 * Nasıl çalışır: Eşleşen öğeyi bulur; bilinmeyen kodlarda `Diğer` döndürür.
 */
export function masrafKategorisiEtiketiGetir(kategori: MasrafKategorisi): string {
  const eslesen = MASRAF_KATEGORILERI.find((oge) => oge.deger === kategori);
  return eslesen ? eslesen.etiket : 'Diğer';
}

/**
 * Verilen masraf kategorisi ve etkin tema için grafik rengini döndürür.
 * Ne yapar: Kategori dağılım grafiğinde açık ve koyu temaya uyumlu renk verir.
 * Neye bağlı: MASRAF_KATEGORILERI sabit listesine ve EtkinTema değerine.
 * Nasıl çalışır: Temaya göre renkAcik veya renkKoyu özelliğini seçer.
 */
export function masrafKategorisiRengiGetir(
  kategori: MasrafKategorisi,
  etkinTema: EtkinTema,
): string {
  const eslesen = MASRAF_KATEGORILERI.find((oge) => oge.deger === kategori);
  if (!eslesen) {
    return etkinTema === 'koyu' ? '#94a3b8' : '#475569';
  }
  return etkinTema === 'koyu' ? eslesen.renkKoyu : eslesen.renkAcik;
}

/**
 * Verilen hatırlatma türüne karşılık gelen Türkçe etiketi döndürür.
 * Ne yapar: HatirlatmaTuru değerini başlık metnine çevirir.
 * Neye bağlı: HATIRLATMA_TURLERI sabit listesine.
 * Nasıl çalışır: Eşleşen öğeyi bulur; bulunamazsa `Özel` döndürür.
 */
export function hatirlatmaTuruEtiketiGetir(tur: HatirlatmaTuru): string {
  const eslesen = HATIRLATMA_TURLERI.find((oge) => oge.deger === tur);
  return eslesen ? eslesen.etiket : 'Özel';
}

/**
 * Verilen belge türüne karşılık gelen Türkçe etiketi döndürür.
 * Ne yapar: BelgeTuru kodunu okunaklı etikete çevirir.
 * Neye bağlı: BELGE_TURLERI sabit listesine.
 * Nasıl çalışır: Eşleşen öğeyi bulur; bulunamazsa `Diğer` döndürür.
 */
export function belgeTuruEtiketiGetir(tur: BelgeTuru): string {
  const eslesen = BELGE_TURLERI.find((oge) => oge.deger === tur);
  return eslesen ? eslesen.etiket : 'Diğer';
}

/**
 * Verilen ekspertiz parça kodunun Türkçe adını döndürür.
 * Ne yapar: EkspertizParcaKodu değerini kullanıcıya gösterilecek parça adına çevirir.
 * Neye bağlı: EKSPERTIZ_PARCALARI sabit listesine.
 * Nasıl çalışır: Eşleşen parçayı bulur; yoksa ham kodu döndürür.
 */
export function ekspertizParcaAdiGetir(parca: EkspertizParcaKodu): string {
  const eslesen = EKSPERTIZ_PARCALARI.find((oge) => oge.deger === parca);
  return eslesen ? eslesen.etiket : parca;
}

/**
 * Verilen ekspertiz durum kodunun Türkçe etiketini döndürür.
 * Ne yapar: `orijinal`, `boyali`, `degisen` değerlerini okunaklı etikete çevirir.
 * Neye bağlı: EKSPERTIZ_DURUMLARI sabit listesine.
 * Nasıl çalışır: Eşleşen durumu bulur; yoksa `Orijinal` döndürür.
 */
export function ekspertizDurumEtiketiGetir(durum: EkspertizDurumu): string {
  const eslesen = EKSPERTIZ_DURUMLARI.find((oge) => oge.deger === durum);
  return eslesen ? eslesen.etiket : 'Orijinal';
}

/**
 * İzin verilen en yüksek model yılını hesaplar.
 * Ne yapar: Araç formu doğrulaması için dinamik üst yıl sınırını verir.
 * Neye bağlı: Sistem saatine ve DOGRULAMA_SINIRLARI.yilGelecekPayi sabitine.
 * Nasıl çalışır: Güncel yıla gelecek payını (1 yıl) ekleyerek döndürür.
 */
export function maksimumModelYiliGetir(
  referansYil: number = new Date().getFullYear(),
): number {
  return referansYil + DOGRULAMA_SINIRLARI.yilGelecekPayi;
}

/**
 * Uygulamanın rota yolları ve ana gezinme menüsü tanımları.
 * Ne yapar: Tüm sayfa rotalarını ve menü öğelerini tek kaynakta toplar.
 * Neye bağlı: src/core/tipler.ts içindeki NavigasyonOgesi tipine.
 * Nasıl çalışır: Sabit yol değerleri ve araç detay URL üretici fonksiyonu dışa aktarır.
 */

export const ROTALAR = {
  anaSayfa: '/',
  garajim: '/garajim',
  aracDetayKalip: '/garajim/:id',
  kayitlar: '/kayitlar',
  raporlar: '/raporlar',
  ayarlar: '/ayarlar',
} as const;

export const ANA_MENU_OGELERI: readonly NavigasyonOgesi[] = [
  { yol: ROTALAR.anaSayfa, etiket: 'Ana Sayfa', ikon: 'home' },
  { yol: ROTALAR.garajim, etiket: 'Garajım', ikon: 'car' },
  { yol: ROTALAR.kayitlar, etiket: 'Kayıtlar', ikon: 'file' },
  { yol: ROTALAR.raporlar, etiket: 'Raporlar', ikon: 'chart' },
] as const;

/**
 * Verilen araç kimliği için detay sayfası rota yolunu üretir.
 * Ne yapar: Dinamik araç detay bağlantısını güvenli biçimde oluşturur.
 * Neye bağlı: ROTALAR.garajim sabitine ve sayısal araç kimliğine.
 * Nasıl çalışır: `/garajim/${id}` formatında rota metni döndürür.
 */
export function aracDetayYolu(aracId: number): string {
  return `${ROTALAR.garajim}/${aracId}`;
}
