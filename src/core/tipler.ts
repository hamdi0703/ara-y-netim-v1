/**
 * Uygulama genelinde kullanılan tüm çekirdek TypeScript tip tanımları.
 * Ne yapar: Veritabanı tabloları (Dexie v2 dahil), sabit türler, tema, navigasyon, tüketim, hatırlatma, belge, ekspertiz, yedek ve rapor sözleşmelerini tanımlar.
 * Neye bağlı: Yalnızca standart TypeScript / DOM tiplerine (Blob).
 * Nasıl çalışır: Diğer tüm katmanlar (src/data, src/calc, src/features, src/components) tipleri buradan alır.
 */

export type YakitTuru =
  | 'benzin'
  | 'dizel'
  | 'lpg'
  | 'benzin_lpg'
  | 'hibrit'
  | 'elektrikli';

export type MasrafKategorisi =
  | 'bakim'
  | 'yag'
  | 'lastik'
  | 'tamir'
  | 'sigorta'
  | 'diger';

export type HatirlatmaTuru =
  | 'sigorta'
  | 'kasko'
  | 'muayene'
  | 'yag_degisimi'
  | 'ozel';

export type BelgeTuru = 'police' | 'fis' | 'ruhsat' | 'diger';

export type EkspertizDurumu = 'orijinal' | 'boyali' | 'degisen';

export type EkspertizParcaKodu =
  | 'on_tampon'
  | 'kaput'
  | 'tavan'
  | 'bagaj'
  | 'arka_tampon'
  | 'sol_on_camurluk'
  | 'sag_on_camurluk'
  | 'sol_on_kapi'
  | 'sag_on_kapi'
  | 'sol_arka_kapi'
  | 'sag_arka_kapi'
  | 'sol_arka_camurluk'
  | 'sag_arka_camurluk';

export type TemaModu = 'sistem' | 'acik' | 'koyu';

export type EtkinTema = 'acik' | 'koyu';

export interface SecenekOgesi<T extends string> {
  readonly deger: T;
  readonly etiket: string;
}

export interface RenkliSecenekOgesi<T extends string> extends SecenekOgesi<T> {
  readonly renkAcik: string;
  readonly renkKoyu: string;
}

export interface TemaSecenegi extends SecenekOgesi<TemaModu> {
  readonly aciklama: string;
}

/** Dexie `araclar` tablosu kaydı. */
export interface Arac {
  id: number;
  marka: string;
  model: string;
  yil: number;
  plaka: string;
  yakit_turu: YakitTuru;
  guncel_km: number;
}

/** Yeni araç oluşturma veya güncelleme için kimliksiz veri modeli. */
export type YeniAracVerisi = Omit<Arac, 'id'>;

/** Dexie `yakit_kayitlari` tablosu kaydı. */
export interface YakitKaydi {
  id: number;
  arac_id: number;
  tarih: string;
  km: number;
  litre: number;
  tutar: number;
  tam_depo: boolean;
}

export type YeniYakitKaydiVerisi = Omit<YakitKaydi, 'id'>;

/** Dexie `masraflar` tablosu kaydı. */
export interface Masraf {
  id: number;
  arac_id: number;
  tarih: string;
  km: number;
  kategori: MasrafKategorisi;
  tutar: number;
  not: string;
}

export type YeniMasrafVerisi = Omit<Masraf, 'id'>;

/** Dexie `hatirlatmalar` tablosu kaydı. */
export interface Hatirlatma {
  id: number;
  arac_id: number;
  tur: HatirlatmaTuru;
  hedef_tarih: string;
  hedef_km: number | null;
  tamamlandi: boolean;
  aciklama?: string;
}

export type YeniHatirlatmaVerisi = Omit<Hatirlatma, 'id'>;

/** Dexie `belgeler` tablosu kaydı. */
export interface Belge {
  id: number;
  arac_id: number;
  tur: BelgeTuru;
  ad: string;
  dosya: Blob;
  eklenme_tarihi: string;
}

export type YeniBelgeVerisi = Omit<Belge, 'id'>;

/** Dexie sürüm 2 `ekspertiz` tablosu kaydı. */
export interface EkspertizKaydi {
  id: number;
  arac_id: number;
  parca: EkspertizParcaKodu;
  durum: EkspertizDurumu;
}

export type YeniEkspertizVerisi = Omit<EkspertizKaydi, 'id'>;

/** Bir araca bağlı alt tablolardaki kayıt sayıları. */
export interface AracBagliSayilar {
  yakitSayisi: number;
  masrafSayisi: number;
  hatirlatmaSayisi: number;
  belgeSayisi: number;
}

/** Reaktif veri sorgularının standart durum sözleşmesi. */
export interface VeriSorguDurumu<T> {
  veri: T;
  yukleniyor: boolean;
  hata: string | null;
}

export type IkonAnahtari =
  | 'home'
  | 'car'
  | 'fuel'
  | 'wrench'
  | 'bell'
  | 'chart'
  | 'file'
  | 'settings';

export interface NavigasyonOgesi {
  readonly yol: string;
  readonly etiket: string;
  readonly ikon: IkonAnahtari;
}

export interface HizliIslemOgesi {
  readonly id: 'arac_ekle' | 'yakit_ekle' | 'masraf_ekle' | 'hatirlatma_ekle';
  readonly baslik: string;
  readonly aciklama: string;
  readonly ikon: IkonAnahtari;
  readonly aktif: boolean;
  readonly rozet?: string;
}

/** İki tam dolum arasındaki geçerli yakıt tüketim aralığı. */
export interface TuketimAraligi {
  baslangicKayitId: number;
  bitisKayitId: number;
  baslangicTarih: string;
  bitisTarih: string;
  baslangicKm: number;
  bitisKm: number;
  gidilenKm: number;
  toplamLitre: number;
  toplamTutar: number;
  yarimDolumSayisi: number;
  tuketim100Km: number;
  kmBasiMaliyet: number;
}

export type TuketimHataNedeni =
  | 'yetersiz_veri'
  | 'sifir_km'
  | 'geriye_giden_km';

export interface TuketimAnalizi {
  gecerli: boolean;
  hataNedeni: TuketimHataNedeni | null;
  nedenMesaji: string | null;
  genelOrtalamaTuketim: number | null;
  genelKmBasiMaliyet: number | null;
  sonAralik: TuketimAraligi | null;
  araliklar: TuketimAraligi[];
  toplamGidilenKm: number;
  toplamLitre: number;
  toplamTutar: number;
  uyarilar: string[];
}

export type HatirlatmaDurumKodu =
  | 'gecikti'
  | 'acil'
  | 'yaklasiyor'
  | 'planlandi'
  | 'tamamlandi';

export interface HatirlatmaDurumBilgisi {
  kod: HatirlatmaDurumKodu;
  etiket: string;
  detayMetni: string;
  kalanGun: number | null;
  kalanKm: number | null;
  oncelikSirasi: number;
}

export interface AylikHarcamaNoktasi {
  ayIndeks: number;
  ayEtiketi: string;
  toplamTutar: number;
  kayitSayisi: number;
}

export interface YillikHarcamaNoktasi {
  yil: number;
  yilEtiketi: string;
  toplamTutar: number;
  kayitSayisi: number;
}

export interface KategoriDagilimOgesi {
  kategori: MasrafKategorisi;
  etiket: string;
  tutar: number;
  yuzde: number;
  kayitSayisi: number;
  renkAcik: string;
  renkKoyu: string;
}

export type KayitDonemFiltresi = 'tumu' | 'bu_ay' | 'son_3_ay' | 'bu_yil';

export type BirlesikKayitOgesi =
  | { tur: 'yakit'; tarih: string; id: number; kayit: YakitKaydi }
  | { tur: 'masraf'; tarih: string; id: number; kayit: Masraf };

/** ZIP yedeğindeki belge üst verisi (binary içerik `dosyalar/` altında saklanır). */
export interface YedekBelgeMeta {
  id: number;
  arac_id: number;
  tur: BelgeTuru;
  ad: string;
  eklenme_tarihi: string;
  dosyaYolu: string;
  mimeTipi: string;
}

/** ZIP yedeğindeki `yedek.json` yapısı. */
export interface YedekJsonVerisi {
  uygulama: 'OtoTakip';
  semaSurumu: number;
  olusturulmaTarihi: string;
  tablolar: {
    araclar: Arac[];
    yakit_kayitlari: YakitKaydi[];
    masraflar: Masraf[];
    hatirlatmalar: Hatirlatma[];
    belgeler: YedekBelgeMeta[];
    ekspertiz: EkspertizKaydi[];
  };
}

/** Geri yükleme öncesi bellekte doğrulanmış ve Blob'ları hazırlanmış tam yedek. */
export interface DogrulanmisYedek {
  semaSurumu: number;
  olusturulmaTarihi: string;
  araclar: Arac[];
  yakit_kayitlari: YakitKaydi[];
  masraflar: Masraf[];
  hatirlatmalar: Hatirlatma[];
  belgeler: Belge[];
  ekspertiz: EkspertizKaydi[];
}

/** Tarayıcı kalıcı depolama ve kota tahmini durumu. */
export interface DepolamaDurumu {
  destekleniyor: boolean;
  kaliciMi: boolean;
  kullanilanBayt: number | null;
  kotaBayt: number | null;
}

export interface EkspertizOzeti {
  orijinalSayisi: number;
  boyaliSayisi: number;
  degisenSayisi: number;
  boyaliParcalar: EkspertizParcaKodu[];
  degisenParcalar: EkspertizParcaKodu[];
}
