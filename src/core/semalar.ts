import { z } from 'zod';
import { ARAC_KASA_TIPLERI, ARAC_RENKLERI, BELGE_TURLERI, DOGRULAMA_SINIRLARI, EKSPERTIZ_DURUMLARI, EKSPERTIZ_KONTROL_DURUMLARI, EKSPERTIZ_PARCALARI, HATIRLATMA_TURLERI, MASRAF_KATEGORILERI, YAKIT_TURLERI, YEDEK_AYARLARI, maksimumModelYiliGetir } from '@/core/sabitler';
import type { AracKasaTipi, AracRenkKodu, BelgeTuru, EkspertizDurumu, EkspertizKontrolDurumu, EkspertizParcaKodu, HatirlatmaTuru, MasrafKategorisi, YakitTuru } from '@/core/tipler';

const YAKIT_DEGERLERI = YAKIT_TURLERI.map((oge) => oge.deger) as [
  YakitTuru,
  ...YakitTuru[],
];

const KASA_TIPI_DEGERLERI = ARAC_KASA_TIPLERI.map((oge) => oge.deger) as [
  AracKasaTipi,
  ...AracKasaTipi[],
];

const ARAC_RENK_DEGERLERI = ARAC_RENKLERI.map((oge) => oge.deger) as [
  AracRenkKodu,
  ...AracRenkKodu[],
];

const MASRAF_DEGERLERI = MASRAF_KATEGORILERI.map((oge) => oge.deger) as [
  MasrafKategorisi,
  ...MasrafKategorisi[],
];

const HATIRLATMA_DEGERLERI = HATIRLATMA_TURLERI.map((oge) => oge.deger) as [
  HatirlatmaTuru,
  ...HatirlatmaTuru[],
];

const BELGE_DEGERLERI = BELGE_TURLERI.map((oge) => oge.deger) as [
  BelgeTuru,
  ...BelgeTuru[],
];

const EKSPERTIZ_PARCA_DEGERLERI = EKSPERTIZ_PARCALARI.map(
  (oge) => oge.deger,
) as [EkspertizParcaKodu, ...EkspertizParcaKodu[]];

const EKSPERTIZ_DURUM_DEGERLERI = EKSPERTIZ_DURUMLARI.map(
  (oge) => oge.deger,
) as [EkspertizDurumu, ...EkspertizDurumu[]];

const EKSPERTIZ_KONTROL_DURUM_DEGERLERI = EKSPERTIZ_KONTROL_DURUMLARI.map(
  (oge) => oge.deger,
) as [EkspertizKontrolDurumu, ...EkspertizKontrolDurumu[]];

/** Esnek Türk plaka biçimi: 01-81 il kodu + 1-3 harf + 2-4 rakam (boşluklar opsiyonel). */
export const TR_PLAKA_DESENI =
  /^(0[1-9]|[1-7][0-9]|8[01])\s?[A-Z]{1,3}\s?[0-9]{2,4}$/;

/** ISO tarih formatı: YYYY-AA-GG. */
export const ISO_TARIH_DESENI = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Verilen ISO tarih metninin takvimde gerçekten var olan bir tarih olup olmadığını doğrular.
 * Ne yapar: Örneğin `2026-02-31` gibi geçersiz tarihleri reddeder.
 * Neye bağlı: ISO_TARIH_DESENI sabit ifadesine ve Date API'sine.
 * Nasıl çalışır: Yıl, ay ve gün bileşenlerini ayırıp UTC Date ile geri doğrular.
 */
export function gecerliIsoTarihMi(tarih: string): boolean {
  if (!ISO_TARIH_DESENI.test(tarih)) {
    return false;
  }
  const parcalar = tarih.split('-');
  const yil = Number(parcalar[0]);
  const ay = Number(parcalar[1]);
  const gun = Number(parcalar[2]);
  const kontrol = new Date(Date.UTC(yil, ay - 1, gun));
  return (
    kontrol.getUTCFullYear() === yil &&
    kontrol.getUTCMonth() === ay - 1 &&
    kontrol.getUTCDate() === gun
  );
}

/**
 * Ham plaka girdisini doğrulama ve saklama için normalize eder.
 * Ne yapar: Baştaki/sondaki boşlukları siler, fazla boşlukları tek boşluğa indirir ve büyük harfe çevirir.
 * Neye bağlı: Yalnızca standart String işlemlerine.
 * Nasıl çalışır: Boş veya boşluktan oluşan metni boş dize olarak döndürür.
 */
export function plakaNormalizeEt(ham: string): string {
  return ham
    .trim()
    .replace(/\s+/g, ' ')
    .toLocaleUpperCase('tr-TR');
}

/**
 * Araç ekleme ve düzenleme formu için Zod doğrulama şeması.
 * Ne yapar: Marka, model, yıl, yakıt türü, güncel km ve isteğe bağlı plaka alanlarını doğrular.
 * Neye bağlı: DOGRULAMA_SINIRLARI, YAKIT_TURLERI ve TR_PLAKA_DESENI sabitlerine.
 * Nasıl çalışır: Form alanlarını dönüştürür ve Türkçe doğrulama hata mesajları üretir.
 */
export const aracFormSemasi = z.object({
  marka: z
    .string()
    .trim()
    .min(DOGRULAMA_SINIRLARI.minMetinUzunlugu, 'Marka alanı zorunludur.')
    .max(
      DOGRULAMA_SINIRLARI.maxMarkaUzunlugu,
      `Marka en fazla ${DOGRULAMA_SINIRLARI.maxMarkaUzunlugu} karakter olabilir.`,
    ),
  model: z
    .string()
    .trim()
    .min(DOGRULAMA_SINIRLARI.minMetinUzunlugu, 'Model alanı zorunludur.')
    .max(
      DOGRULAMA_SINIRLARI.maxModelUzunlugu,
      `Model en fazla ${DOGRULAMA_SINIRLARI.maxModelUzunlugu} karakter olabilir.`,
    ),
  yil: z
    .number({
      required_error: 'Model yılı zorunludur.',
      invalid_type_error: 'Geçerli bir model yılı girin.',
    })
    .int('Model yılı tam sayı olmalıdır.')
    .min(
      DOGRULAMA_SINIRLARI.minYil,
      `Model yılı en az ${DOGRULAMA_SINIRLARI.minYil} olabilir.`,
    )
    .refine(
      (deger) => deger <= maksimumModelYiliGetir(),
      () => ({
        message: `Model yılı en fazla ${maksimumModelYiliGetir()} olabilir.`,
      }),
    ),
  plaka: z
    .string()
    .transform((deger) => plakaNormalizeEt(deger))
    .refine(
      (deger) => deger.length <= DOGRULAMA_SINIRLARI.maxPlakaUzunlugu,
      `Plaka en fazla ${DOGRULAMA_SINIRLARI.maxPlakaUzunlugu} karakter olabilir.`,
    )
    .refine(
      (deger) => deger === '' || TR_PLAKA_DESENI.test(deger),
      'Geçerli bir plaka biçimi girin (ör. 34 ABC 123).',
    ),
  yakit_turu: z.enum(YAKIT_DEGERLERI, {
    required_error: 'Yakıt türü seçimi zorunludur.',
    invalid_type_error: 'Geçerli bir yakıt türü seçin.',
  }),
  guncel_km: z
    .number({
      required_error: 'Güncel kilometre zorunludur.',
      invalid_type_error: 'Geçerli bir kilometre değeri girin.',
    })
    .int('Kilometre tam sayı olmalıdır.')
    .min(DOGRULAMA_SINIRLARI.minKm, 'Kilometre sıfırdan küçük olamaz.')
    .max(
      DOGRULAMA_SINIRLARI.maxKm,
      'Girilen kilometre değeri geçerli sınırın üzerinde.',
    ),
  kasa_tipi: z.enum(KASA_TIPI_DEGERLERI).optional(),
  renk: z.enum(ARAC_RENK_DEGERLERI).optional(),
});

export type AracFormDegerleri = z.infer<typeof aracFormSemasi>;

/**
 * Ekspertiz parça detayı (durum, mikron boya kalınlığı ve not) doğrulama şeması.
 * Ne yapar: Parça başına girilen mikron ölçümünün ve açıklama notunun geçerli sınırda olmasını sağlar.
 * Neye bağlı: EKSPERTIZ_DURUMLARI ve DOGRULAMA_SINIRLARI sabitlerine.
 * Nasıl çalışır: Mikron değerini 0–3000 µm arasında tam sayı olarak doğrular.
 */
export const ekspertizParcaDetaySemasi = z.object({
  durum: z.enum(EKSPERTIZ_DURUM_DEGERLERI),
  mikron: z
    .number({
      invalid_type_error: 'Geçerli bir boya kalınlığı (mikron) girin.',
    })
    .int('Boya kalınlığı tam sayı olmalıdır.')
    .min(0, 'Boya kalınlığı sıfırdan küçük olamaz.')
    .max(
      DOGRULAMA_SINIRLARI.maxMikron,
      `Boya kalınlığı en fazla ${DOGRULAMA_SINIRLARI.maxMikron} µm olabilir.`,
    )
    .nullable()
    .optional(),
  not: z
    .string()
    .trim()
    .max(
      DOGRULAMA_SINIRLARI.maxEkspertizNotUzunlugu,
      `Parça notu en fazla ${DOGRULAMA_SINIRLARI.maxEkspertizNotUzunlugu} karakter olabilir.`,
    )
    .optional(),
});

/**
 * Araç ekspertiz rapor üst bilgileri (tarih, firma, km, Tramer tutarı, genel not) doğrulama şeması.
 * Ne yapar: Ekspertiz rapor başlık formundaki verileri doğrular.
 * Neye bağlı: DOGRULAMA_SINIRLARI ve gecerliIsoTarihMi fonksiyonuna.
 * Nasıl çalışır: İsteğe bağlı alanları boş bırakılabilir şekilde kabul eder, girildiyse biçimini doğrular.
 */
export const ekspertizRaporUstBilgiSemasi = z.object({
  tarih: z
    .string()
    .trim()
    .refine(
      (deger) => deger === '' || gecerliIsoTarihMi(deger),
      'Geçerli bir ekspertiz tarihi seçin.',
    ),
  firma: z
    .string()
    .trim()
    .max(
      DOGRULAMA_SINIRLARI.maxEkspertizFirmaUzunlugu,
      `Firma adı en fazla ${DOGRULAMA_SINIRLARI.maxEkspertizFirmaUzunlugu} karakter olabilir.`,
    ),
  km: z
    .number({ invalid_type_error: 'Geçerli bir kilometre değeri girin.' })
    .int('Kilometre tam sayı olmalıdır.')
    .min(DOGRULAMA_SINIRLARI.minKm, 'Kilometre sıfırdan küçük olamaz.')
    .max(
      DOGRULAMA_SINIRLARI.maxKm,
      'Girilen kilometre değeri geçerli sınırın üzerinde.',
    )
    .nullable(),
  tramer_tutari: z
    .number({ invalid_type_error: 'Geçerli bir Tramer tutarı girin.' })
    .min(0, 'Tramer tutarı sıfırdan küçük olamaz.')
    .max(
      DOGRULAMA_SINIRLARI.maxTutar,
      'Girilen Tramer tutarı geçerli sınırın üzerinde.',
    )
    .nullable(),
  genel_not: z
    .string()
    .trim()
    .max(
      DOGRULAMA_SINIRLARI.maxNotUzunlugu,
      `Genel not en fazla ${DOGRULAMA_SINIRLARI.maxNotUzunlugu} karakter olabilir.`,
    ),
});

export type EkspertizRaporUstBilgiFormDegerleri = z.infer<
  typeof ekspertizRaporUstBilgiSemasi
>;

/**
 * Yakıt kaydı ekleme ve düzenleme formu için Zod doğrulama şeması.
 * Ne yapar: Araç, tarih, kilometre, litre, tutar ve tam depo alanlarını doğrular.
 * Neye bağlı: DOGRULAMA_SINIRLARI ve gecerliIsoTarihMi fonksiyonuna.
 * Nasıl çalışır: Sıfır veya negatif litre/tutar ile geçersiz tarihleri Türkçe hata mesajıyla reddeder.
 */
export const yakitFormSemasi = z.object({
  arac_id: z
    .number({
      required_error: 'Araç seçimi zorunludur.',
      invalid_type_error: 'Geçerli bir araç seçin.',
    })
    .int()
    .positive('Geçerli bir araç seçin.'),
  tarih: z
    .string()
    .trim()
    .min(1, 'Tarih alanı zorunludur.')
    .refine(gecerliIsoTarihMi, 'Geçerli bir tarih seçin.'),
  km: z
    .number({
      required_error: 'Kilometre alanı zorunludur.',
      invalid_type_error: 'Geçerli bir kilometre değeri girin.',
    })
    .int('Kilometre tam sayı olmalıdır.')
    .min(DOGRULAMA_SINIRLARI.minKm, 'Kilometre sıfırdan küçük olamaz.')
    .max(
      DOGRULAMA_SINIRLARI.maxKm,
      'Girilen kilometre değeri geçerli sınırın üzerinde.',
    ),
  litre: z
    .number({
      required_error: 'Litre alanı zorunludur.',
      invalid_type_error: 'Geçerli bir litre değeri girin.',
    })
    .positive('Litre sıfırdan büyük olmalıdır.')
    .max(
      DOGRULAMA_SINIRLARI.maxLitre,
      `Litre en fazla ${DOGRULAMA_SINIRLARI.maxLitre} olabilir.`,
    ),
  tutar: z
    .number({
      required_error: 'Tutar alanı zorunludur.',
      invalid_type_error: 'Geçerli bir tutar girin.',
    })
    .positive('Tutar sıfırdan büyük olmalıdır.')
    .max(
      DOGRULAMA_SINIRLARI.maxTutar,
      'Girilen tutar geçerli sınırın üzerinde.',
    ),
  tam_depo: z.boolean(),
});

export type YakitFormDegerleri = z.infer<typeof yakitFormSemasi>;

/**
 * Masraf kaydı ekleme ve düzenleme formu için Zod doğrulama şeması.
 * Ne yapar: Araç, tarih, km, kategori, tutar ve isteğe bağlı not alanlarını doğrular.
 * Neye bağlı: MASRAF_KATEGORILERI, DOGRULAMA_SINIRLARI ve gecerliIsoTarihMi fonksiyonuna.
 * Nasıl çalışır: Masraf kategorisinin tek kaynak listeye uygunluğunu ve tutar geçerliliğini kontrol eder.
 */
export const masrafFormSemasi = z.object({
  arac_id: z
    .number({
      required_error: 'Araç seçimi zorunludur.',
      invalid_type_error: 'Geçerli bir araç seçin.',
    })
    .int()
    .positive('Geçerli bir araç seçin.'),
  tarih: z
    .string()
    .trim()
    .min(1, 'Tarih alanı zorunludur.')
    .refine(gecerliIsoTarihMi, 'Geçerli bir tarih seçin.'),
  km: z
    .number({
      required_error: 'Kilometre alanı zorunludur.',
      invalid_type_error: 'Geçerli bir kilometre değeri girin.',
    })
    .int('Kilometre tam sayı olmalıdır.')
    .min(DOGRULAMA_SINIRLARI.minKm, 'Kilometre sıfırdan küçük olamaz.')
    .max(
      DOGRULAMA_SINIRLARI.maxKm,
      'Girilen kilometre değeri geçerli sınırın üzerinde.',
    ),
  kategori: z.enum(MASRAF_DEGERLERI, {
    required_error: 'Kategori seçimi zorunludur.',
    invalid_type_error: 'Geçerli bir kategori seçin.',
  }),
  tutar: z
    .number({
      required_error: 'Tutar alanı zorunludur.',
      invalid_type_error: 'Geçerli bir tutar girin.',
    })
    .positive('Tutar sıfırdan büyük olmalıdır.')
    .max(
      DOGRULAMA_SINIRLARI.maxTutar,
      'Girilen tutar geçerli sınırın üzerinde.',
    ),
  not: z
    .string()
    .trim()
    .max(
      DOGRULAMA_SINIRLARI.maxNotUzunlugu,
      `Not en fazla ${DOGRULAMA_SINIRLARI.maxNotUzunlugu} karakter olabilir.`,
    ),
});

export type MasrafFormDegerleri = z.infer<typeof masrafFormSemasi>;

/**
 * Hatırlatma ekleme ve düzenleme formu için Zod doğrulama şeması.
 * Ne yapar: Araç, tür, hedef tarih, hedef km, açıklama ve tamamlanma durumunu doğrular.
 * Neye bağlı: HATIRLATMA_TURLERI, DOGRULAMA_SINIRLARI ve gecerliIsoTarihMi fonksiyonuna.
 * Nasıl çalışır: Hedef tarih veya hedef km alanlarından en az birinin doldurulmasını zorunlu kılar.
 */
export const hatirlatmaFormSemasi = z
  .object({
    arac_id: z
      .number({
        required_error: 'Araç seçimi zorunludur.',
        invalid_type_error: 'Geçerli bir araç seçin.',
      })
      .int()
      .positive('Geçerli bir araç seçin.'),
    tur: z.enum(HATIRLATMA_DEGERLERI, {
      required_error: 'Hatırlatma türü zorunludur.',
      invalid_type_error: 'Geçerli bir hatırlatma türü seçin.',
    }),
    hedef_tarih: z
      .string()
      .trim()
      .refine(
        (deger) => deger === '' || gecerliIsoTarihMi(deger),
        'Geçerli bir hedef tarih seçin.',
      ),
    hedef_km: z
      .number({
        invalid_type_error: 'Geçerli bir hedef kilometre girin.',
      })
      .int('Hedef kilometre tam sayı olmalıdır.')
      .positive('Hedef kilometre sıfırdan büyük olmalıdır.')
      .max(
        DOGRULAMA_SINIRLARI.maxKm,
        'Girilen kilometre değeri geçerli sınırın üzerinde.',
      )
      .nullable(),
    aciklama: z
      .string()
      .trim()
      .max(
        DOGRULAMA_SINIRLARI.maxHatirlatmaAciklama,
        `Açıklama en fazla ${DOGRULAMA_SINIRLARI.maxHatirlatmaAciklama} karakter olabilir.`,
      ),
    tamamlandi: z.boolean(),
  })
  .refine((veri) => veri.hedef_tarih !== '' || veri.hedef_km !== null, {
    message:
      'Hedef tarih veya hedef kilometre alanlarından en az biri girilmelidir.',
    path: ['hedef_tarih'],
  });

export type HatirlatmaFormDegerleri = z.infer<typeof hatirlatmaFormSemasi>;

/**
 * Belge yükleme formu üst veri doğrulama şeması.
 * Ne yapar: Belge türü ve belge adını doğrular.
 * Neye bağlı: BELGE_TURLERI ve DOGRULAMA_SINIRLARI sabitlerine.
 * Nasıl çalışır: Boş belge adını ve geçersiz türleri reddeder.
 */
export const belgeFormSemasi = z.object({
  tur: z.enum(BELGE_DEGERLERI, {
    required_error: 'Belge türü seçimi zorunludur.',
    invalid_type_error: 'Geçerli bir belge türü seçin.',
  }),
  ad: z
    .string()
    .trim()
    .min(1, 'Belge adı zorunludur.')
    .max(
      DOGRULAMA_SINIRLARI.maxBelgeAdUzunlugu,
      `Belge adı en fazla ${DOGRULAMA_SINIRLARI.maxBelgeAdUzunlugu} karakter olabilir.`,
    ),
});

export type BelgeFormDegerleri = z.infer<typeof belgeFormSemasi>;

/**
 * ZIP yedek dosyası içindeki `yedek.json` yapısını geri yükleme öncesinde doğrulayan Zod şeması.
 * Ne yapar: Bozuk veya eksik alanlı yedeklerin veritabanına yazılmasını engeller.
 * Neye bağlı: YEDEK_AYARLARI, YAKIT_DEGERLERI, MASRAF_DEGERLERI, HATIRLATMA_DEGERLERI, BELGE_DEGERLERI ve ekspertiz sabitlerine.
 * Nasıl çalışır: Şema sürümünü ve her tablodaki kayıt yapısını kontrol eder; v1 yedeklerinde ekspertiz dizisini boş varsayar.
 */
export const yedekJsonSemasi = z.object({
  uygulama: z.literal('OtoTakip'),
  semaSurumu: z
    .number()
    .int()
    .refine(
      (surum) => YEDEK_AYARLARI.desteklenenSemaSurumleri.includes(surum),
      'Desteklenmeyen yedek şema sürümü.',
    ),
  olusturulmaTarihi: z.string().min(1),
  tablolar: z.object({
    araclar: z.array(
      z.object({
        id: z.number().int().positive(),
        marka: z.string().min(1),
        model: z.string().min(1),
        yil: z.number().int(),
        plaka: z.string(),
        yakit_turu: z.enum(YAKIT_DEGERLERI),
        guncel_km: z.number().int().min(0),
        kasa_tipi: z.enum(KASA_TIPI_DEGERLERI).optional(),
        renk: z.enum(ARAC_RENK_DEGERLERI).optional(),
        fotografYolu: z.string().min(1).optional(),
        fotografMimeTipi: z.string().optional(),
      }),
    ),
    yakit_kayitlari: z.array(
      z.object({
        id: z.number().int().positive(),
        arac_id: z.number().int().positive(),
        tarih: z.string().min(1),
        km: z.number().int().min(0),
        litre: z.number().positive(),
        tutar: z.number().positive(),
        tam_depo: z.boolean(),
      }),
    ),
    masraflar: z.array(
      z.object({
        id: z.number().int().positive(),
        arac_id: z.number().int().positive(),
        tarih: z.string().min(1),
        km: z.number().int().min(0),
        kategori: z.enum(MASRAF_DEGERLERI),
        tutar: z.number().positive(),
        not: z.string(),
      }),
    ),
    hatirlatmalar: z.array(
      z.object({
        id: z.number().int().positive(),
        arac_id: z.number().int().positive(),
        tur: z.enum(HATIRLATMA_DEGERLERI),
        hedef_tarih: z.string(),
        hedef_km: z.number().int().positive().nullable(),
        tamamlandi: z.boolean(),
        aciklama: z.string().optional(),
      }),
    ),
    belgeler: z.array(
      z.object({
        id: z.number().int().positive(),
        arac_id: z.number().int().positive(),
        tur: z.enum(BELGE_DEGERLERI),
        ad: z.string().min(1),
        eklenme_tarihi: z.string().min(1),
        dosyaYolu: z.string().min(1),
        mimeTipi: z.string(),
      }),
    ),
    ekspertiz: z
      .array(
        z.object({
          id: z.number().int().positive(),
          arac_id: z.number().int().positive(),
          parca: z.enum(EKSPERTIZ_PARCA_DEGERLERI),
          durum: z.enum(EKSPERTIZ_DURUM_DEGERLERI),
          mikron: z.number().int().min(0).max(DOGRULAMA_SINIRLARI.maxMikron).nullable().optional(),
          not: z.string().optional(),
        }),
      )
      .default([]),
    ekspertiz_raporlari: z
      .array(
        z.object({
          id: z.number().int().positive(),
          arac_id: z.number().int().positive(),
          tarih: z.string(),
          firma: z.string(),
          km: z.number().int().min(0).nullable(),
          tramer_tutari: z.number().min(0).nullable(),
          genel_not: z.string(),
          kontroller: z
            .record(
              z.string(),
              z.object({
                kod: z.string().min(1),
                durum: z.enum(EKSPERTIZ_KONTROL_DURUM_DEGERLERI),
                not: z.string().optional(),
              }),
            )
            .default({}),
        }),
      )
      .default([]),
  }),
});
