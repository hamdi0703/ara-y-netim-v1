import type { AracKasaTipi, AracRenkKodu, AracRenkSecenegi, BelgeTuru, EkspertizDurumu, EkspertizKontrolDurumu, EkspertizKontrolKategorisi, EkspertizKontrolSablonu, EkspertizParcaKodu, EtkinTema, HatirlatmaTuru, HizliIslemOgesi, KayitDonemFiltresi, MasrafKategorisi, RenkliSecenekOgesi, SecenekOgesi, TemaSecenegi, YakitTuru, NavigasyonOgesi } from '@/core/tipler';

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
  yanMenuDaraltildi: 'ototakip_yan_menu_daraltildi',
  garajGorunumModu: 'ototakip_garaj_gorunum_modu',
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
  maxMikron: 3_000,
  maxEkspertizNotUzunlugu: 200,
  maxEkspertizFirmaUzunlugu: 100,
} as const;

/** Araç fotoğrafı yükleme ve sıkıştırma sınırları. */
export const ARAC_FOTOGRAF_SINIRLARI = {
  maxGirisBoyutMb: 12,
  maxGirisBoyutBayt: 12 * 1024 * 1024,
  maxPikselBoyut: 1200,
  sikistirmaKalitesi: 0.82,
  izinliMimeTipleri: [
    'image/jpeg',
    'image/png',
    'image/webp',
  ] as readonly string[],
  kabulNiteligi: 'image/jpeg,image/png,image/webp',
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
  semaSurumu: 3,
  desteklenenSemaSurumleri: [1, 2, 3] as readonly number[],
  hatirlatmaGun: 30,
  yedekJsonDosyaAdi: 'yedek.json',
  dosyalarKlasoru: 'dosyalar',
  aracFotograflariKlasoru: 'arac_fotograflari',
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

export const ARAC_KASA_TIPLERI: readonly SecenekOgesi<AracKasaTipi>[] = [
  { deger: 'sedan', etiket: 'Sedan' },
  { deger: 'hatchback', etiket: 'Hatchback' },
  { deger: 'suv', etiket: 'SUV / Crossover' },
  { deger: 'pickup', etiket: 'Pickup' },
  { deger: 'ticari', etiket: 'Ticari / Panelvan' },
  { deger: 'coupe', etiket: 'Coupe / Cabrio' },
] as const;

export const ARAC_RENKLERI: readonly AracRenkSecenegi[] = [
  { deger: 'beyaz', etiket: 'Beyaz', hex: '#f8fafc', kenarlikGerekli: true },
  { deger: 'siyah', etiket: 'Siyah', hex: '#1e293b' },
  { deger: 'gri', etiket: 'Gri / Füme', hex: '#64748b' },
  { deger: 'gumus', etiket: 'Gümüş', hex: '#cbd5e1', kenarlikGerekli: true },
  { deger: 'lacivert', etiket: 'Lacivert', hex: '#1e3a8a' },
  { deger: 'mavi', etiket: 'Mavi', hex: '#0284c7' },
  { deger: 'kirmizi', etiket: 'Kırmızı', hex: '#dc2626' },
  { deger: 'yesil', etiket: 'Yeşil', hex: '#15803d' },
  { deger: 'kahverengi', etiket: 'Kahverengi', hex: '#78350f' },
  { deger: 'turuncu', etiket: 'Turuncu', hex: '#ea580c' },
  { deger: 'sari', etiket: 'Sarı', hex: '#eab308' },
  { deger: 'diger', etiket: 'Diğer', hex: '#94a3b8' },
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

export const EKSPERTIZ_DURUMLARI: readonly (RenkliSecenekOgesi<EkspertizDurumu> & {
  readonly kisaKod: string;
  readonly aciklama: string;
})[] = [
  {
    deger: 'orijinal',
    etiket: 'Orijinal',
    kisaKod: 'O',
    aciklama: 'Fabrika çıkışı orijinal boya ve parça.',
    renkAcik: '#e2e8f0',
    renkKoyu: '#334155',
  },
  {
    deger: 'lokal_boyali',
    etiket: 'Lokal Boyalı',
    kisaKod: 'LB',
    aciklama: 'Parçanın yalnızca belirli bir bölgesinde boya işlemi var.',
    renkAcik: '#38bdf8',
    renkKoyu: '#0284c7',
  },
  {
    deger: 'boyali',
    etiket: 'Boyalı',
    kisaKod: 'B',
    aciklama: 'Parçanın tamamı yeniden boyanmış.',
    renkAcik: '#f59e0b',
    renkKoyu: '#d97706',
  },
  {
    deger: 'sok_tak',
    etiket: 'Sök-Tak / İşlemli',
    kisaKod: 'ST',
    aciklama: 'Parça sökülüp takılmış, ayarlanmış veya düzeltme görmüş.',
    renkAcik: '#8b5cf6',
    renkKoyu: '#7c3aed',
  },
  {
    deger: 'degisen',
    etiket: 'Değişen',
    kisaKod: 'D',
    aciklama: 'Parça tamamen yenisi ile değiştirilmiş.',
    renkAcik: '#ef4444',
    renkKoyu: '#dc2626',
  },
] as const;

export const EKSPERTIZ_KONTROL_DURUMLARI: readonly SecenekOgesi<EkspertizKontrolDurumu>[] =
  [
    { deger: 'kontrol_edilmedi', etiket: 'Kontrol Edilmedi' },
    { deger: 'sorunsuz', etiket: 'Sorunsuz' },
    { deger: 'gozlem', etiket: 'Gözlem / Bakım' },
    { deger: 'kusurlu', etiket: 'Kusurlu / Onarım' },
  ] as const;

export const EKSPERTIZ_KONTROL_KATEGORILERI: readonly (SecenekOgesi<EkspertizKontrolKategorisi> & {
  readonly aciklama: string;
})[] = [
  {
    deger: 'motor_mekanik',
    etiket: 'Motor & Mekanik',
    aciklama: 'Motor sağlığı, şanzıman, soğutma ve aktarma organları kontrolleri.',
  },
  {
    deger: 'sasi_podye_direk',
    etiket: 'Şasi, Podye & Direkler',
    aciklama: 'Ana taşıyıcı şasi uçları, podyeler, marşpiyeller ve tavan direkleri.',
  },
  {
    deger: 'alt_takim_elektronik',
    etiket: 'Alt Takım & Elektronik',
    aciklama: 'Süspansiyon, fren, direksiyon, akü, klima ve arıza lambası kontrolleri.',
  },
] as const;

export const EKSPERTIZ_KONTROL_SABLONLARI: readonly EkspertizKontrolSablonu[] = [
  {
    kod: 'motor_performans',
    etiket: 'Motor Performansı ve Çalışma Sesi',
    aciklama: 'Rölanti dengesi, üfleme, çekiş ve anormal ses kontrolü.',
    kategori: 'motor_mekanik',
  },
  {
    kod: 'motor_yag_kacak',
    etiket: 'Motor Yağ ve Sıvı Kaçakları',
    aciklama: 'Karter, külbütör kapağı, keçe ve conta sızdırmazlığı.',
    kategori: 'motor_mekanik',
  },
  {
    kod: 'sanziman_kavrama',
    etiket: 'Şanzıman ve Kavrama',
    aciklama: 'Vites geçişleri, debriyaj/kavrama tepkisi ve vuruntu kontrolü.',
    kategori: 'motor_mekanik',
  },
  {
    kod: 'sogutma_sistemi',
    etiket: 'Soğutma Sistemi ve Radyatör',
    aciklama: 'Antifriz durumu, hortumlar, termostat ve fan çalışması.',
    kategori: 'motor_mekanik',
  },
  {
    kod: 'triger_kayis',
    etiket: 'Triger, V Kayışı ve Kasnaklar',
    aciklama: 'Kayış aşınması, gergi rulman sesi ve bakım periyodu.',
    kategori: 'motor_mekanik',
  },
  {
    kod: 'egzoz_emisyon',
    etiket: 'Egzoz, Katalizör ve DPF',
    aciklama: 'Egzoz kaçakları, duman rengi ve partikül filtresi durumu.',
    kategori: 'motor_mekanik',
  },
  {
    kod: 'on_sasi_uclari',
    etiket: 'Ön Şasi Uçları',
    aciklama: 'Ön şasi kollarında ezilme, düzeltme veya kaynak izi kontrolü.',
    kategori: 'sasi_podye_direk',
  },
  {
    kod: 'arka_sasi_havuz',
    etiket: 'Arka Şasi ve Bagaj Havuzu',
    aciklama: 'Stepne havuzu, arka panel ve taşıyıcı sac bütünlüğü.',
    kategori: 'sasi_podye_direk',
  },
  {
    kod: 'on_podyeler',
    etiket: 'Ön Sağ ve Sol Podyeler',
    aciklama: 'Amortisör kuleleri ve podye saclarında işlem veya boya kontrolü.',
    kategori: 'sasi_podye_direk',
  },
  {
    kod: 'sol_marspiyel',
    etiket: 'Sol Marşpiyel',
    aciklama: 'Sol alt eşik hattında ezik, boya veya düzeltme kontrolü.',
    kategori: 'sasi_podye_direk',
  },
  {
    kod: 'sag_marspiyel',
    etiket: 'Sağ Marşpiyel',
    aciklama: 'Sağ alt eşik hattında ezik, boya veya düzeltme kontrolü.',
    kategori: 'sasi_podye_direk',
  },
  {
    kod: 'direkler_abc',
    etiket: 'A / B / C Direkleri ve Tavan Puntaları',
    aciklama: 'Kapı iç direkleri, fabrika puntaları ve güvenlik direkleri.',
    kategori: 'sasi_podye_direk',
  },
  {
    kod: 'suspansiyon_amortisor',
    etiket: 'Süspansiyon, Amortisör ve Salıncaklar',
    aciklama: 'Amortisör yağ kaçağı, burç boşlukları ve alt takım sesi.',
    kategori: 'alt_takim_elektronik',
  },
  {
    kod: 'fren_sistemi',
    etiket: 'Ön / Arka Fren Disk ve Balataları',
    aciklama: 'Disk aşınması, balata kalınlığı, el freni ve fren hidroliği.',
    kategori: 'alt_takim_elektronik',
  },
  {
    kod: 'direksiyon_rot',
    etiket: 'Direksiyon Kutusu, Rot ve Akslar',
    aciklama: 'Direksiyon boşluğu, körük yırtığı ve aks kafası kontrolü.',
    kategori: 'alt_takim_elektronik',
  },
  {
    kod: 'aku_sarj',
    etiket: 'Akü ve Şarj Dinamosu',
    aciklama: 'Akü voltajı, marş basma gücü ve şarj regülasyonu.',
    kategori: 'alt_takim_elektronik',
  },
  {
    kod: 'klima_isitma',
    etiket: 'Klima ve Kalorifer Sistemi',
    aciklama: 'Soğutma verimi, kompresör sesi ve iç sirkülasyon kontrolü.',
    kategori: 'alt_takim_elektronik',
  },
  {
    kod: 'gosterge_elektronik',
    etiket: 'Gösterge, Arıza Lambaları ve Multimedya',
    aciklama: 'Hava yastığı, ABS/ESP ikazları, cam/ayna ve iç donanım.',
    kategori: 'alt_takim_elektronik',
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
 * Ne yapar: Ekspertiz durum kodlarını okunaklı etikete çevirir.
 * Neye bağlı: EKSPERTIZ_DURUMLARI sabit listesine.
 * Nasıl çalışır: Eşleşen durumu bulur; yoksa `Orijinal` döndürür.
 */
export function ekspertizDurumEtiketiGetir(durum: EkspertizDurumu): string {
  const eslesen = EKSPERTIZ_DURUMLARI.find((oge) => oge.deger === durum);
  return eslesen ? eslesen.etiket : 'Orijinal';
}

/**
 * Verilen ekspertiz durumunun kısa rozet kodunu döndürür.
 * Ne yapar: SVG şema üzerinde erişilebilir metin kısaltması (`O`, `LB`, `B`, `ST`, `D`) verir.
 * Neye bağlı: EKSPERTIZ_DURUMLARI sabit listesine.
 * Nasıl çalışır: Eşleşen durumun `kisaKod` alanını döndürür.
 */
export function ekspertizDurumKisaKodGetir(durum: EkspertizDurumu): string {
  const eslesen = EKSPERTIZ_DURUMLARI.find((oge) => oge.deger === durum);
  return eslesen ? eslesen.kisaKod : 'O';
}

/**
 * Verilen araç kasa tipinin Türkçe etiketini döndürür.
 * Ne yapar: `AracKasaTipi` kodunu kullanıcı dostu kasa adına çevirir.
 * Neye bağlı: ARAC_KASA_TIPLERI sabit listesine.
 * Nasıl çalışır: Eşleşen kasa tipini bulur; tanımsızsa `Sedan` döndürür.
 */
export function kasaTipiEtiketiGetir(kasaTipi?: AracKasaTipi): string {
  if (!kasaTipi) {
    return 'Sedan';
  }
  const eslesen = ARAC_KASA_TIPLERI.find((oge) => oge.deger === kasaTipi);
  return eslesen ? eslesen.etiket : 'Sedan';
}

/**
 * Verilen araç renk koduna ait etiket ve HEX renk bilgisini döndürür.
 * Ne yapar: Kart ve formlarda araç renginin görsel noktasını ve adını sağlar.
 * Neye bağlı: ARAC_RENKLERI sabit listesine.
 * Nasıl çalışır: Eşleşen renk nesnesini bulur; tanımsızsa nötr gri varsayılanı döndürür.
 */
export function aracRengiBilgisiGetir(
  renk?: AracRenkKodu,
): AracRenkSecenegi | null {
  if (!renk) {
    return null;
  }
  return ARAC_RENKLERI.find((oge) => oge.deger === renk) ?? null;
}

/**
 * Verilen kaporta dışı ekspertiz kontrol durumunun Türkçe etiketini döndürür.
 * Ne yapar: Kontrol kalemi durum kodunu arayüz metnine çevirir.
 * Neye bağlı: EKSPERTIZ_KONTROL_DURUMLARI sabit listesine.
 * Nasıl çalışır: Eşleşen etiketi bulur; yoksa `Kontrol Edilmedi` döndürür.
 */
export function ekspertizKontrolDurumEtiketiGetir(
  durum: EkspertizKontrolDurumu,
): string {
  const eslesen = EKSPERTIZ_KONTROL_DURUMLARI.find((oge) => oge.deger === durum);
  return eslesen ? eslesen.etiket : 'Kontrol Edilmedi';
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
